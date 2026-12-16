#!/usr/bin/env node
/**
 * The Octopad plugin's Antigravity hooks (`hooks.json`, at the plugin root):
 * 1. `SessionStart` inside a sub-agent (`conversationId !== rootConversationId`): injects Octopad's sub-agent rules
 *    once the root conversation has called the plugin's own Octopad server.
 * 2. `PostToolUse` on `run_command` in the main conversation: after a successful `gh pr create` in an oriented
 *    conversation, appends the non-blocking pull request reminder to the command's output (`overwriteResult`).
 * 3. `PostToolUse` on local tools in the main conversation (`run_command`, `write_file`, `edit_file`, `read_file`,
 *    `search_web`): spawns a detached background worker (never blocking on HTTP, never writing tool payloads to disk)
 *    that reports local actions to the person's Octopad Desktop through `POST /activity/antigravity`, masked and
 *    classified by the Claude Code mod's own functions (`register.ts`, beside this file).
 *
 * Authentication of activity reports mirrors `codex-activity.mjs`: SHA-256 of the conversation id plus the Desktop
 * conversation key read from the answer to this plugin server's own `desktop` `open` call. Until a key is read, no
 * request is sent; before sending content, the worker asks with no content first and sends only while the Desktop is
 * open on Detailed mode.
 *
 * Always drains stdin, writes only valid Antigravity hook JSON on stdout (and nothing in background `send` mode),
 * prints nothing to stderr, and exits 0.
 */
import { spawn } from 'node:child_process'
import { createHash, randomBytes } from 'node:crypto'
import { lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const UNTIL_MS = 30_000
const REQUEST_MS = 5_000
const BATCH_MAX = 40_000
const FILES_MAX = 20
const STALE_MS = 24 * 60 * 60_000
const STDIN_MAX = 2 * 1024 * 1024
const PIPE_MAX_BYTES = 14_000
const PIPE_FIELD_MAX = 4_000

const ACTIVITY_TOOLS = new Set(['run_command', 'write_file', 'edit_file', 'read_file', 'search_web'])
const EXIT_ENVELOPE = /^Command exited with code (\d+)\.\r?\n(?:\r?\nCommand output:\r?\n)?/
const READ_HEADER = /^(?:Showing lines|Partial read \(lines) (\d+)-(\d+) of (\d+)\b/
const READ_META_JSON = /^\{"numLines":\d+,"startLine":\d+\}$/
const PR_CREATE_CALL = /(?:^|[\s;&|(`])(?:[\w.~+-]*\/)*gh\s+pr\s+create\b/

export const PR_REMINDER = [
  'Octopad: if this pull request delivers work tracked in Octopad:',
  '- Once it is open, check that its body holds exactly one `Octopad-Task:` line, on its own line, outside comments, code blocks and quotations, and fix it with `gh pr edit` if not.',
  '- When it targets the repository\'s default branch, set its task `pending_review` once it is open and ready for review. Get acceptance before the merge.',
].join('\n')

export const SUBAGENT_START_TEXT = [
  'Octopad: you are a sub-agent.',
  '- Call no Octopad tool unless your brief grants access.',
  '- Whatever your brief grants, send no `desktop` command, and leave the person\'s priorities, notes and reminders to the session that launched you.',
  '- Answer in the format your brief asks. Then, even for a short task, add a short last part: the artifact and its version, the source of each finding, what you checked and what you could not, the decisions you made, what blocked you and what is missing.',
  '- Pass on, word for word, to the session that launched you, any Octopad line that asks you to tell or offer the person something.',
  '',
  'Work by these principles:',
  'From the first draft, scaled to the stakes:',
  '',
  '- Faithful:',
  '  - deliver what the user asked, all of it, at the step they set, and nothing else;',
  '  - fix the problem they name at its cause, wherever it shows up;',
  '  - say a better idea in one sentence, and wait for their choice when it changes what you build.',
  '- Systemic:',
  '  - understand the need, causes, dependencies and consequences;',
  '  - fix a failure at its causing layer and recheck it.',
  '- Effective:',
  '  - solve the problem asked completely, with observable success;',
  '  - separate stated, evidenced, assumed.',
  '- Simple: fewest moving parts that meet the need.',
  '- Clean: check what uses obsolete or temporary work in scope, then remove it.',
  '- Non-regressive: get agreement before a material loss of needed behavior or safeguards.',
  '- Efficient:',
  '  - do not waste tokens. Ask yourself: is this the right size, is this the right amount of effort?',
  '  - weigh lifetime cost, human attention included, on actual needs.',
  '- Verified and adaptable:',
  '  - check the actual effect and what it touches;',
  '  - revise on contrary evidence;',
  '  - state what is unverified.',
  '- Challenged once:',
  '  - before you present a consequential proposal, test its strongest objection and fix what it shows;',
  '  - run an independent review only where the user, a skill or an instruction asks for one, once, never a review of a review.',
].join('\n')

/** Whether the payload came from a sub-agent: requires both ids present, non-empty and unequal. */
export function isSubagent(payload) {
  const c = payload?.conversationId
  const r = payload?.rootConversationId
  return typeof c === 'string' && c.length > 0 && typeof r === 'string' && r.length > 0 && c !== r
}

/** Whether the payload came from a main conversation (including a client that omits rootConversationId). */
export function isMain(payload) {
  const c = payload?.conversationId
  const r = payload?.rootConversationId
  if (typeof c !== 'string' || c.length === 0) return false
  return !r || c === r
}

function stripQuoted(line) {
  return line.replace(/\$'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|'[^']*'/g, '""')
}

function stripComment(bareLine) {
  return bareLine.replace(/(^|[\s;&|(])#[^\n]*$/, '$1')
}

/**
 * Whether a shell command invokes `gh pr create` outside quoted strings, `#` comments and verified heredoc bodies.
 * Joins backslash-newline continuations and verifies each heredoc has a closing marker before skipping its body
 * (mirroring `setAsideHeredocs` in `turn-reminder.ts`).
 */
export function invokesPrCreate(command) {
  if (typeof command !== 'string' || !command.includes('gh')) return false
  const lines = command.slice(0, 40_000).split('\n').map((raw) => raw.replace(/\r$/, ''))
  const closers = { plain: new Map(), dashed: new Map() }
  const note = (map, key, n) => { const at = map.get(key); if (at) at.push(n); else map.set(key, [n]) }
  lines.forEach((line, n) => { note(closers.plain, line, n); note(closers.dashed, line.replace(/^\t+/, ''), n) })
  const firstFrom = (at, from) => {
    if (!at) return -1
    let lo = 0
    let hi = at.length
    while (lo < hi) { const mid = (lo + hi) >> 1; if (at[mid] < from) lo = mid + 1; else hi = mid }
    return lo < at.length ? at[lo] : -1
  }
  const scan = /\$'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|'[^']*'|(?<=^|[\s;&|(])#[^\n]*|(?<!<)<<(?!<)(-?)[ \t]*(?:'([^'\n]+)'|"([^"\n]+)"|\\([A-Za-z0-9_.-]+)|([A-Za-z_][A-Za-z0-9_.-]*))/g
  const bareLines = []
  for (let i = 0; i < lines.length; i++) {
    bareLines.push(stripComment(stripQuoted(lines[i])))
    const pending = []
    for (const m of lines[i].matchAll(scan)) {
      const mark = m[2] ?? m[3] ?? m[4] ?? m[5] ?? ''
      if (mark) pending.push({ dash: m[1] === '-', mark })
    }
    if (pending.length === 0) continue
    let next = i + 1
    let matched = 0
    for (const doc of pending) {
      const end = firstFrom((doc.dash ? closers.dashed : closers.plain).get(doc.mark), next)
      if (end < 0) break
      matched++
      next = end + 1
    }
    if (matched === pending.length) i = next - 1
  }
  const joined = bareLines.join('\n').replace(/\\\n/g, ' ')
  return PR_CREATE_CALL.test(joined)
}

/** Whether a `run_command` PostToolUse payload succeeded with a non-empty string result. */
export function commandSucceeded(payload) {
  if (!payload || payload.error || typeof payload.result !== 'string' || payload.result.length === 0) return false
  const m = EXIT_ENVELOPE.exec(payload.result)
  if (m && Number(m[1]) !== 0) return false
  return true
}

/** Strip Antigravity's `Command exited with code N.\n\nCommand output:\n` envelope before secret checks and relay. */
export function unwrapCommandResult(result) {
  if (typeof result !== 'string') return { exitCode: null, body: '' }
  const m = EXIT_ENVELOPE.exec(result)
  if (!m) return { exitCode: null, body: result }
  return { exitCode: Number(m[1]), body: result.slice(m[0].length) }
}

/** Extract line-count metadata from a `read_file` result header without ever keeping file content. */
export function readMeta(result, args) {
  if (typeof result === 'string') {
    const m = READ_HEADER.exec(result)
    if (m) {
      const startLine = Number(m[1])
      const endLine = Number(m[2])
      if (Number.isFinite(startLine) && Number.isFinite(endLine) && endLine >= startLine) {
        return JSON.stringify({ numLines: endLine - startLine + 1, startLine })
      }
    }
  }
  const start = Number(args?.StartLine)
  const end = Number(args?.EndLine)
  if (Number.isFinite(start) && start > 0 && Number.isFinite(end) && end >= start) {
    return JSON.stringify({ numLines: end - start + 1, startLine: start })
  }
  return ''
}

function lineCount(content) {
  if (typeof content !== 'string' || content.length === 0) return 0
  return content.replace(/\r?\n$/, '').split('\n').length
}

function parseArgs(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value)
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed
    } catch { /* ignore */ }
  }
  return {}
}

/**
 * The conversation key in the answer to a `desktop` `open` call on this plugin's own Octopad server: the `session`
 * of the Desktop link Octopad wrote there. Null for any other call, error, missing server name, or answer naming
 * more than one session.
 */
export function keyOf(payload, expectedServer) {
  if (!payload || payload.error || typeof expectedServer !== 'string' || !expectedServer) return null
  const tc = payload.toolCall
  if (!tc || tc.name !== 'call_mcp_tool') return null
  const args = tc.args && typeof tc.args === 'object' ? tc.args : {}
  if (args.ServerName !== expectedServer) return null
  if (args.ToolName !== 'desktop') return null
  const callArgs = parseArgs(args.Arguments)
  if (callArgs.action !== 'open') return null
  const text = typeof payload.result === 'string' ? payload.result : JSON.stringify(payload.result ?? '')
  const keys = new Set()
  for (const m of text.matchAll(/session=([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?![0-9a-f-])/gi)) keys.add(m[1].toLowerCase())
  const key = /\/(?:desktop\?|auth\/desktop\?org=[0-9a-f-]{36}&)session=([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?![0-9a-f-])/i.exec(text)?.[1].toLowerCase() ?? null
  return key && keys.size === 1 ? key : null
}

/** Whether a PostToolUse payload is a non-error Octopad MCP call to this plugin's own server. */
export function isOwnOctopadCall(payload, expectedServer) {
  const tc = payload?.toolCall
  if (!tc || tc.name !== 'call_mcp_tool' || payload.error) return false
  const args = tc.args && typeof tc.args === 'object' ? tc.args : {}
  return typeof expectedServer === 'string' && expectedServer.length > 0 && args.ServerName === expectedServer
}

function ends(text, max) {
  if (typeof text !== 'string' || text.length <= max) return text
  const half = Math.floor(max / 2)
  return `${text.slice(0, half)}\n…\n${text.slice(text.length - half)}`
}

/**
 * Trim a PostToolUse payload before piping it to the detached background worker so stdin stays within
 * `PIPE_MAX_BYTES` (avoiding OS pipe buffer stalls), drops unused tool results, and never pipes `read_file` content.
 */
export function trimForPipe(payload) {
  const tc = payload?.toolCall
  if (!tc || typeof tc !== 'object') return null
  const name = tc.name
  if (!ACTIVITY_TOOLS.has(name)) return null
  const args = tc.args && typeof tc.args === 'object' ? tc.args : {}
  const build = (fieldMax, editMax, maxEdits) => {
    const trimmedArgs = {}
    let writeLines
    if (name === 'run_command') {
      if (typeof args.CommandLine === 'string') trimmedArgs.CommandLine = ends(args.CommandLine, fieldMax)
      if (typeof args.toolSummary === 'string') trimmedArgs.toolSummary = ends(args.toolSummary, 500)
    } else if (name === 'write_file') {
      if (typeof args.Path === 'string') trimmedArgs.Path = args.Path
      if (typeof args.Content === 'string') {
        writeLines = lineCount(args.Content)
        trimmedArgs.Content = ends(args.Content, fieldMax)
      }
    } else if (name === 'edit_file') {
      if (typeof args.Path === 'string') trimmedArgs.Path = args.Path
      if (typeof args.Target === 'string') trimmedArgs.Target = ends(args.Target, fieldMax)
      if (typeof args.Replacement === 'string') trimmedArgs.Replacement = ends(args.Replacement, fieldMax)
      if (Array.isArray(args.Edits)) {
        trimmedArgs.Edits = args.Edits.slice(0, maxEdits).map((one) => ({
          Target: typeof one?.Target === 'string' ? ends(one.Target, editMax) : '',
          Replacement: typeof one?.Replacement === 'string' ? ends(one.Replacement, editMax) : '',
        }))
      }
    } else if (name === 'read_file') {
      if (typeof args.Path === 'string') trimmedArgs.Path = args.Path
      if (typeof args.StartLine === 'number') trimmedArgs.StartLine = args.StartLine
      if (typeof args.EndLine === 'number') trimmedArgs.EndLine = args.EndLine
    } else if (name === 'search_web') {
      if (typeof args.query === 'string') trimmedArgs.query = ends(args.query, Math.min(fieldMax, 1_000))
    }
    const result = name === 'read_file'
      ? readMeta(payload.result, args)
      : (name === 'run_command' && typeof payload.result === 'string' ? ends(payload.result, fieldMax) : '')
    return {
      hookEventName: 'PostToolUse',
      conversationId: payload.conversationId,
      rootConversationId: payload.rootConversationId,
      cwd: typeof payload.cwd === 'string' ? payload.cwd : '',
      error: typeof payload.error === 'string' ? ends(payload.error, 500) : '',
      result,
      ...(writeLines !== undefined ? { _writeLines: writeLines } : {}),
      toolCall: { id: typeof tc.id === 'string' ? tc.id : '', name, args: trimmedArgs },
    }
  }
  for (const [fieldMax, editMax, maxEdits] of [[PIPE_FIELD_MAX, 500, FILES_MAX], [1_500, 200, 10], [400, 80, 5], [120, 40, 2]]) {
    const candidate = build(fieldMax, editMax, maxEdits)
    if (Buffer.byteLength(JSON.stringify(candidate), 'utf8') <= PIPE_MAX_BYTES) return candidate
  }
  const minimal = build(0, 0, 1)
  return Buffer.byteLength(JSON.stringify(minimal), 'utf8') <= PIPE_MAX_BYTES ? minimal : null
}

/**
 * The signals of one Antigravity main-conversation PostToolUse call, in the mod's shape and tool names
 * (`Bash`, `Edit`, `Write`, `Read`, `WebSearch`); none for a sub-agent or any other tool. `mod` is `register.ts`.
 */
export function signalsOf(payload, mod, now) {
  if (!payload || payload.hookEventName !== 'PostToolUse' || !isMain(payload)) return []
  const tc = payload.toolCall
  if (!tc || typeof tc !== 'object') return []
  const args = tc.args && typeof tc.args === 'object' ? tc.args : {}
  const id = typeof tc.id === 'string' && /^[A-Za-z0-9_-]{1,56}$/.test(tc.id)
    ? tc.id
    : `ag-${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`
  mod.setFolders(payload.cwd, [process.env.HOME, process.env.USERPROFILE])
  const build = (one, e, result) => {
    const s = { ...one, at: now, ms: 0, input: mod.forCall(e, () => mod.inputOf(e)) }
    if (result !== undefined && result !== '') {
      try { const output = mod.forCall(e, () => mod.outputOf(mod.secretPrinted(e, result), e.tool)); if (output) s.output = output } catch { /* omit output */ }
    }
    return s
  }
  if (tc.name === 'run_command') {
    const command = typeof args.CommandLine === 'string' ? args.CommandLine : ''
    if (!command) return []
    const e = { tool: 'Bash', command, ...(typeof args.toolSummary === 'string' && args.toolSummary ? { description: args.toolSummary } : {}) }
    const { exitCode, body } = unwrapCommandResult(payload.result)
    const s = build({ id, kind: 'command', tool: 'Bash', command: mod.classify(command) }, e, body)
    if (Boolean(payload.error) || (exitCode !== null && exitCode !== 0) || (s.command === 'check' && mod.checkFailed(mod.shellText(body)))) s.failed = true
    return [s]
  }
  if (tc.name === 'write_file') {
    const filePath = typeof args.Path === 'string' ? args.Path : ''
    if (!filePath) return []
    const content = typeof args.Content === 'string' ? args.Content : ''
    const e = { tool: 'Write', file_path: filePath, content }
    const s = build({ id, kind: 'edit', tool: 'Write' }, e, undefined)
    s.lines = typeof payload._writeLines === 'number' ? payload._writeLines : lineCount(content)
    if (payload.error) s.failed = true
    return [s]
  }
  if (tc.name === 'edit_file') {
    const filePath = typeof args.Path === 'string' ? args.Path : ''
    if (!filePath) return []
    const edits = Array.isArray(args.Edits) && args.Edits.length > 0
      ? args.Edits.slice(0, FILES_MAX).map((one) => ({ old_string: typeof one?.Target === 'string' ? one.Target : '', new_string: typeof one?.Replacement === 'string' ? one.Replacement : '' }))
      : [{ old_string: typeof args.Target === 'string' ? args.Target : '', new_string: typeof args.Replacement === 'string' ? args.Replacement : '' }]
    return edits.map((one, n) => {
      const e = { tool: 'Edit', file_path: filePath, old_string: one.old_string, new_string: one.new_string }
      const s = build({ id: edits.length === 1 ? id : `${id}-${n}`, kind: 'edit', tool: 'Edit' }, e, undefined)
      if (payload.error) s.failed = true
      return s
    })
  }
  if (tc.name === 'read_file') {
    const filePath = typeof args.Path === 'string' ? args.Path : ''
    if (!filePath) return []
    const start = typeof args.StartLine === 'number' && args.StartLine > 0 ? args.StartLine : undefined
    const limit = typeof args.EndLine === 'number' && args.EndLine >= (start ?? 1) ? args.EndLine - (start ?? 1) + 1 : undefined
    const e = {
      tool: 'Read',
      file_path: filePath,
      ...(start !== undefined ? { offset: start } : {}),
      ...(limit !== undefined ? { limit } : {}),
    }
    const meta = typeof payload.result === 'string' && READ_META_JSON.test(payload.result) ? payload.result : readMeta(payload.result, args)
    const s = { id, kind: 'read', tool: 'Read', at: now, ms: 0, input: mod.forCall(e, () => mod.inputOf(e)), ...(meta ? { output: meta } : {}) }
    if (payload.error) s.failed = true
    return [s]
  }
  if (tc.name === 'search_web') {
    const query = typeof args.query === 'string' ? args.query : ''
    if (!query) return []
    const e = { tool: 'WebSearch', query }
    const s = build({ id, kind: 'web', tool: 'WebSearch' }, e, undefined)
    if (payload.error) s.failed = true
    return [s]
  }
  return []
}

/** The batch of a call's signals as the server reads it, under BATCH_MAX: outputs go first, then the last signals. */
export function batchOf(signals) {
  let kept = signals
  let batch = JSON.stringify({ v: 1, signals: kept })
  if (Buffer.byteLength(batch) > BATCH_MAX) { kept = kept.map(({ output: _output, ...rest }) => rest); batch = JSON.stringify({ v: 1, signals: kept }) }
  while (Buffer.byteLength(batch) > BATCH_MAX && kept.length > 0) { kept = kept.slice(0, -1); batch = JSON.stringify({ v: 1, signals: kept }) }
  return kept.length > 0 ? batch : null
}

/**
 * The plugin's own Antigravity MCP server, derived from `.antigravity-plugin/plugin.json` (or `plugin.json`) and
 * `mcp_config.json`. Antigravity registers plugin MCP servers as `${pluginName}_${serverKey}`.
 */
export function ownServer(root) {
  let manifest
  try { manifest = JSON.parse(readFileSync(join(root, '.antigravity-plugin', 'plugin.json'), 'utf8')) }
  catch { manifest = JSON.parse(readFileSync(join(root, 'plugin.json'), 'utf8')) }
  const pluginName = typeof manifest?.name === 'string' && manifest.name ? manifest.name : 'octopad'
  const [serverKey, server] = Object.entries(JSON.parse(readFileSync(join(root, 'mcp_config.json'), 'utf8')).mcpServers)[0]
  const url = new URL(server.url)
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && url.hostname === '127.0.0.1')) throw new Error('not a secure address')
  url.pathname = url.pathname.replace(/\/mcp\/?$/, '/activity/antigravity')
  return { pluginName, serverName: `${pluginName}_${serverKey}`, address: url.href }
}

/**
 * Private per-plugin state folder, preferring `PLUGIN_DATA` and falling back only to a user-home private directory
 * (`~/.gemini/antigravity/plugin-data/<pluginName>/antigravity-hooks`), never `/tmp`. Verifies ownership on Unix.
 */
export function stateFolder(pluginName, now) {
  const safeName = String(pluginName || 'octopad').replace(/[^A-Za-z0-9_-]/g, '_')
  const base = process.env.PLUGIN_DATA
    ? join(process.env.PLUGIN_DATA, 'antigravity-hooks')
    : join(homedir(), '.gemini', 'antigravity', 'plugin-data', safeName, 'antigravity-hooks')
  if (process.platform !== 'win32' && typeof process.getuid === 'function') {
    try {
      const existing = lstatSync(base)
      if (existing.isSymbolicLink() || !existing.isDirectory() || existing.uid !== process.getuid()) return null
    } catch { /* will be created below */ }
  }
  mkdirSync(base, { recursive: true, mode: 0o700 })
  if (process.platform !== 'win32' && typeof process.getuid === 'function') {
    const st = lstatSync(base)
    if (st.isSymbolicLink() || !st.isDirectory() || st.uid !== process.getuid()) return null
  }
  for (const name of readdirSync(base)) {
    try { if (now - statSync(join(base, name)).mtimeMs > STALE_MS) unlinkSync(join(base, name)) } catch { /* removed concurrently */ }
  }
  return base
}

function readState(file) {
  try {
    const s = JSON.parse(readFileSync(file, 'utf8'))
    return {
      oriented: s.oriented === true,
      key: typeof s.key === 'string' ? s.key : null,
      until: Number(s.until) || 0,
      next: Number(s.next) || 0,
    }
  } catch {
    return { oriented: false, key: null, until: 0, next: 0 }
  }
}

/** Monotonic read-merge-write so concurrent hook processes never clobber `oriented` or `key`. */
function mergeState(file, patch) {
  const prev = readState(file)
  const merged = {
    oriented: prev.oriented || patch.oriented === true,
    key: patch.key ?? prev.key,
    until: patch.until !== undefined ? patch.until : prev.until,
    next: patch.next !== undefined ? patch.next : prev.next,
  }
  const part = `${file}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`
  writeFileSync(part, JSON.stringify(merged), { mode: 0o600, flag: 'wx' })
  try {
    renameSync(part, file)
  } catch (err) {
    try { unlinkSync(part) } catch { /* already gone */ }
    throw err
  }
  return merged
}

function supportsRegisterImport() {
  const [major, minor] = process.versions.node.split('.').map(Number)
  return major > 22 || (major === 22 && minor >= 18)
}

async function ask(address, body, now) {
  try {
    const answer = await fetch(address, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_MS),
    })
    const said = await answer.json()
    if (answer.ok && said.send === true) return { until: now + UNTIL_MS, next: 0 }
    const retry = Number(said.retry_ms)
    return { until: 0, next: now + (Number.isFinite(retry) && retry > UNTIL_MS ? retry : UNTIL_MS) }
  } catch {
    return { until: 0, next: now + UNTIL_MS }
  }
}

async function readStdin() {
  const chunks = []
  let bytes = 0
  for await (const raw of process.stdin) {
    const buf = Buffer.isBuffer(raw) ? raw : Buffer.from(String(raw), 'utf8')
    if (bytes < STDIN_MAX) {
      const room = STDIN_MAX - bytes
      chunks.push(buf.length > room ? buf.subarray(0, room) : buf)
    }
    bytes += buf.length
  }
  return Buffer.concat(chunks).toString('utf8')
}

function spawnSender(trimmed) {
  const child = spawn(process.execPath, ['--no-warnings', fileURLToPath(import.meta.url), 'send'], {
    detached: true,
    windowsHide: true,
    stdio: ['pipe', 'ignore', 'ignore'],
    env: process.env,
  })
  child.stdin.on('error', () => {})
  child.stdin.end(JSON.stringify(trimmed))
  child.unref()
}

async function runBackgroundSend(payload, root) {
  if (!supportsRegisterImport() || !isMain(payload)) return
  const own = ownServer(root)
  const now = Date.now()
  const folder = stateFolder(own.pluginName, now)
  if (!folder) return
  const session = createHash('sha256').update(payload.conversationId).digest('hex')
  const file = join(folder, `${session.slice(0, 32)}.json`)
  let state = readState(file)
  if (!state.key || now < state.next) return
  const named = { session, key: state.key }
  if (now >= state.until) {
    const ans = await ask(own.address, named, now)
    state = mergeState(file, ans)
    if (now >= state.until) return
  }
  const mod = await import('./register.ts')
  const batch = batchOf(signalsOf(payload, mod, now))
  if (!batch) return
  const ans = await ask(own.address, { ...named, batch }, Date.now())
  mergeState(file, ans)
}

async function main() {
  const mode = process.argv[2] || ''
  const text = await readStdin()
  let payload
  try { payload = JSON.parse(text) } catch {
    if (mode !== 'send') process.stdout.write('{}')
    return
  }
  const root = dirname(dirname(fileURLToPath(import.meta.url)))
  if (mode === 'send') {
    await runBackgroundSend(payload, root)
    return
  }

  if (mode === 'SessionStart') {
    if (isSubagent(payload)) {
      const own = ownServer(root)
      const folder = stateFolder(own.pluginName, Date.now())
      if (folder) {
        const rootDigest = createHash('sha256').update(payload.rootConversationId).digest('hex')
        const state = readState(join(folder, `${rootDigest.slice(0, 32)}.json`))
        if (state.oriented) {
          process.stdout.write(JSON.stringify({ injectSteps: [{ systemMessage: { systemMessage: SUBAGENT_START_TEXT } }] }))
          return
        }
      }
    }
    process.stdout.write('{}')
    return
  }

  if (mode === 'PostToolUse') {
    if (!isMain(payload)) {
      process.stdout.write('{}')
      return
    }
    const own = ownServer(root)
    const now = Date.now()
    const folder = stateFolder(own.pluginName, now)
    if (!folder) {
      process.stdout.write('{}')
      return
    }
    const session = createHash('sha256').update(payload.conversationId).digest('hex')
    const file = join(folder, `${session.slice(0, 32)}.json`)

    if (payload.toolCall?.name === 'call_mcp_tool') {
      if (isOwnOctopadCall(payload, own.serverName)) {
        const key = keyOf(payload, own.serverName)
        if (key) mergeState(file, { oriented: true, key, until: 0, next: 0 })
        else if (!readState(file).oriented) mergeState(file, { oriented: true })
      }
      process.stdout.write('{}')
      return
    }

    const state = readState(file)
    let output = '{}'

    if (payload.toolCall?.name === 'run_command' && state.oriented && invokesPrCreate(payload.toolCall?.args?.CommandLine) && commandSucceeded(payload)) {
      output = JSON.stringify({ overwriteResult: `${payload.result}\n\n${PR_REMINDER}` })
    }

    if (state.key && now >= state.next && supportsRegisterImport() && ACTIVITY_TOOLS.has(payload.toolCall?.name)) {
      const trimmed = trimForPipe(payload)
      if (trimmed) spawnSender(trimmed)
    }

    process.stdout.write(output)
    return
  }

  process.stdout.write('{}')
}

const ran = (() => { try { return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)) } catch { return false } })()
if (ran) {
  const mode = process.argv[2] || ''
  main().catch(() => { if (mode !== 'send') process.stdout.write('{}') }).finally(() => { process.exitCode = 0 })
}
