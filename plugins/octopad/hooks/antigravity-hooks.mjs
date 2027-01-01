#!/usr/bin/env node
/**
 * The Octopad plugin's Antigravity hooks (`hooks.json`, at the plugin root):
 * 1. `SessionStart` inside a sub-agent (`conversationId !== rootConversationId`): injects Octopad's sub-agent rules
 *    once the root conversation has called the plugin's own Octopad server, and spawns a fallback sub-agent launch
 *    report when the Desktop is active and `invoke_subagent` has not yet recorded the sub-agent.
 * 2. `PreToolUse` on the two tools that can run long (`run_command`, `search_web`), in both the main conversation and
 *    sub-agents: spawns a detached background worker reporting an in-flight signal (`ms` omitted)
 *    without ever blocking the tool call.
 * 3. `PostToolUse` on `run_command` in the main conversation: after a successful `gh pr create` in an oriented
 *    conversation, appends the non-blocking pull request reminder to the command's output (`overwriteResult`).
 * 4. `PostToolUse` on `invoke_subagent` and local tools (`run_command`, `write_file`, `edit_file`, `read_file`,
 *    `search_web`), in both main and sub-agents: spawns a detached background worker reporting completed actions and
 *    sub-agent launches (only `Role`, `TypeName` and spawned `conversationId`, never `Prompt`) to `POST /activity/antigravity`.
 * 5. `Stop` inside a sub-agent that has nothing left running: spawns a detached background worker reporting how the
 *    sub-agent ended. No later call says it again, so that worker waits out a server's no, for END_PATIENCE_MS.
 *
 * Activity reports go as the Codex hook's do (`activity-report.mjs`, beside this file): SHA-256 of the root
 * conversation id plus the Desktop conversation key read from the answer to this plugin server's own `desktop` `open`
 * call. Until a key is read, no request is sent; before sending content, the worker asks with no content first and
 * sends only while the Desktop is open on Detailed mode.
 *
 * Always drains stdin, writes only valid Antigravity hook JSON on stdout (and nothing in background `send` mode),
 * prints nothing to stderr, and exits 0.
 */
import { spawn } from 'node:child_process'
import { readFileSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { canImportMod, conversationOf, keepKey, linkKey, mergeState, privateFolder, readState, rememberSubagent, report, subagentSince } from './activity-report.mjs'

export { batchOf } from './activity-report.mjs'

const FILES_MAX = 20
const EDIT_MAX = 500
const STDIN_MAX = 2 * 1024 * 1024
/** How long a sub-agent's end waits for the server to take it: three of its shortest noes. */
const END_PATIENCE_MS = 100_000

const ACTIVITY_TOOLS = new Set(['run_command', 'write_file', 'edit_file', 'read_file', 'search_web'])
/** Long-running tools that benefit from an in-flight `PreToolUse` signal without doubling HTTP calls on fast disk bursts. */
const PRE_ACTIVITY_TOOLS = new Set(['run_command', 'search_web'])
const EXIT_ENVELOPE = /^Command exited with code (\d+)\.\r?\n(?:\r?\nCommand output:\r?\n)?/
const READ_HEADER = /^(?:Showing lines|Partial read \(lines) (\d+)-(\d+) of (\d+)\b/
const READ_META_JSON = /^\{"numLines":\d+,"startLine":\d+\}$/
const PR_CREATE_CALL = /(?:^|[\s;&|(`])(?:[\w.~+-]*\/)*gh\s+pr\s+create\b/
const UUID_EXACT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const SPAWNED_CONV_RE = /"conversationId"\s*:\s*"([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})"/i

export const PR_REMINDER = [
  'Octopad: if this pull request delivers work tracked in Octopad:',
  '- Once it is open, check that its body holds exactly one `Octopad-Task:` line, on its own line, outside comments, code blocks and quotations, and fix it with `gh pr edit` if not.',
  '- When it targets the repository\'s default branch, set its task `pending_review` once it is open and ready for review: where the repository is linked through Octopad\'s GitHub App, merging it closes the task, so get acceptance before the merge.',
].join('\n')

export const SUBAGENT_START_TEXT = [
  'Octopad: you are a sub-agent.',
  '- Call no Octopad tool unless your brief grants access.',
  '- Whatever your brief grants, send no `desktop` command, and leave the person\'s priorities, notes and reminders to the session that launched you.',
  '- Answer in the format your brief asks. Then, even for a short task, add a short last part: the artifact and its version, the source of each finding, what you checked and what you could not, the decisions you made, what blocked you and what is missing. Skip that last part when your brief\'s report already covers these items.',
  '- Pass on, word for word, to the session that launched you, any Octopad line that asks you to tell or offer the person something.',
  '',
  'Work by these principles:',
  'From the first draft, scaled to the stakes:',
  '',
  '- Scope and fidelity:',
  '  - deliver all of what the user asked, at the step they set, and nothing else; build nothing before their go when asked to plan or agree first.',
  '  - keep the user\'s terms, and treat any example they give as a test case, never as the design\'s boundary.',
  '  - get the user\'s yes before dropping part of the ask or causing a material loss of needed behavior or safeguards.',
  '  - put a better idea or risk in one sentence, and wait for the user\'s choice when it changes what you build.',
  '- Root cause and single system:',
  '  - fix problems at their causing layer and wherever they show up, never on a symptom. When the user reports a failure, name the causing layer and recheck the same case.',
  '  - never add a parallel copy of an existing system, convention or rule; instead extend the source of truth or propose replacing it cleanly.',
  '  - check what uses obsolete or temporary work in scope, then remove it.',
  '- Autonomy without friction:',
  '  - check unknowns with available tools and sources before asking the user.',
  '  - finish authorized work without unnecessary check-ins: pause only for a required confirmation, a material choice or a fact only the user has.',
  '  - on a fixable access error, give the one step that clears it and continue any unblocked work.',
  '- Grounded claims only:',
  '  - never claim a result works, a fact holds or a check passed without reading its source or running it in this session; instead check it first or state what stays unverified.',
  '  - revise on contrary evidence.',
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
 * The conversation key in the answer to a `desktop` `open` call on this plugin's own Octopad server. Null for any
 * other call, error, missing server name or answer (linkKey).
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
  return linkKey(payload.result)
}

/** Whether a PostToolUse payload is a non-error Octopad MCP call to this plugin's own server. */
export function isOwnOctopadCall(payload, expectedServer) {
  const tc = payload?.toolCall
  if (!tc || tc.name !== 'call_mcp_tool' || payload.error) return false
  const args = tc.args && typeof tc.args === 'object' ? tc.args : {}
  return typeof expectedServer === 'string' && expectedServer.length > 0 && args.ServerName === expectedServer
}

/** The root conversation id a payload belongs to (main's own id, or rootConversationId for a sub-agent). */
export function rootIdOf(payload) {
  if (isSubagent(payload)) return payload.rootConversationId
  if (isMain(payload)) return payload.conversationId
  return null
}

/** Extract the spawned sub-agent conversation UUID from an `invoke_subagent` result (string or object). */
export function extractSpawnedId(result) {
  if (result && typeof result === 'object' && typeof result.conversationId === 'string' && UUID_EXACT.test(result.conversationId)) {
    return result.conversationId
  }
  if (typeof result === 'string') {
    const m = SPAWNED_CONV_RE.exec(result)
    if (m) return m[1]
  }
  return null
}

function trimMeta(value, max) {
  if (typeof value !== 'string') return ''
  const clean = value.replace(/\s+/g, ' ').trim()
  return clean.length > max ? clean.slice(0, max) : clean
}

/** How a sub-agent's `Stop` says it ended: `failed`, `stopped` or `completed`. Null while it still has work running. */
export function endOf(payload) {
  if (payload?.fullyIdle === false) return null
  const reason = typeof payload?.terminationReason === 'string' ? payload.terminationReason.toUpperCase() : ''
  if (payload?.error || reason.includes('ERROR')) return 'failed'
  // `USER_CANCELED`, and the limits `MAX_INVOCATIONS` and `MAX_TOKEN_BUDGET_EXCEEDED`.
  if (reason.includes('CANCEL') || reason.includes('MAX_')) return 'stopped'
  return 'completed'
}

/**
 * What the background worker needs of a PreToolUse, PostToolUse or synthetic sub-agent lifecycle payload: each text
 * whole, never cut here. What marks a secret stands around it (its name, its quotes, its first letters), so the worker
 * masks a text first and cuts it after, in the mod's own order (`mask` in `register.ts`). A file read keeps only its
 * line counts, and `invoke_subagent` keeps only `Role`, `TypeName` and the spawned `conversationId` (never `Prompt`).
 */
export function forWorker(payload) {
  if (!payload || typeof payload !== 'object') return null
  if (payload._agEvent === 'subagent_start' || payload._agEvent === 'subagent_stop') return payload
  const tc = payload.toolCall
  if (!tc || typeof tc !== 'object') return null
  const event = payload.hookEventName === 'PreToolUse' ? 'PreToolUse' : 'PostToolUse'
  if (tc.name === 'invoke_subagent') {
    if (event !== 'PostToolUse') return null
    const args = tc.args && typeof tc.args === 'object' ? tc.args : {}
    const spawned = extractSpawnedId(payload.result)
    if (!spawned && !payload.error) return null
    return {
      hookEventName: 'PostToolUse',
      conversationId: payload.conversationId,
      rootConversationId: payload.rootConversationId,
      cwd: payload.cwd,
      error: payload.error ? String(payload.error).slice(0, 200) : '',
      spawned: spawned ?? undefined,
      ...(typeof payload._agAt === 'number' && Number.isFinite(payload._agAt) ? { _agAt: payload._agAt } : {}),
      toolCall: {
        id: tc.id,
        name: 'invoke_subagent',
        args: {
          ...(typeof args.Role === 'string' ? { Role: args.Role } : {}),
          ...(typeof args.TypeName === 'string' ? { TypeName: args.TypeName } : {}),
        },
      },
    }
  }
  if (event === 'PreToolUse') {
    if (!PRE_ACTIVITY_TOOLS.has(tc.name)) return null
    return { ...payload, hookEventName: 'PreToolUse', result: '', error: '' }
  }
  if (!ACTIVITY_TOOLS.has(tc.name)) return null
  const result = tc.name === 'read_file' ? readMeta(payload.result, tc.args) : tc.name === 'run_command' ? payload.result : ''
  return { ...payload, hookEventName: 'PostToolUse', result }
}

/**
 * The signals of one Antigravity hook event (main or sub-agent `PreToolUse` / `PostToolUse`, `invoke_subagent` launch,
 * or sub-agent `SessionStart` / `Stop`), in the mod's shape and tool names (`Bash`, `Edit`, `Write`, `Read`,
 * `WebSearch`, `Agent`). `mod` is `register.ts`.
 */
export function signalsOf(payload, mod, clockNow) {
  if (!payload || typeof payload !== 'object' || !rootIdOf(payload)) return []
  const now = typeof payload._agAt === 'number' && Number.isFinite(payload._agAt) ? payload._agAt : clockNow
  mod.setFolders(payload.cwd, [process.env.HOME, process.env.USERPROFILE])

  const buildAgent = (id, role, typeName, at, extra) => {
    // Mask full raw Role/TypeName FIRST, then truncate after masking so a secret crossing the cut boundary never leaks.
    const rawRole = typeof role === 'string' && role.trim() ? role : 'Sub-agent'
    const rawType = typeof typeName === 'string' && typeName.trim() ? typeName : ''
    const e = {
      tool: 'Agent',
      description: rawRole,
      ...(rawType ? { subagent_type: rawType } : {}),
      run_in_background: true,
    }
    const masked = mod.forCall(e, () => mod.inputOf(e))
    const description = trimMeta(masked.description, 120) || 'Sub-agent'
    const subagentType = trimMeta(masked.subagent_type, 60)
    return {
      id,
      kind: 'agent',
      tool: 'Agent',
      at,
      ms: 0,
      input: {
        ...masked,
        description,
        ...(subagentType ? { subagent_type: subagentType } : {}),
      },
      ...extra,
    }
  }

  if (payload._agEvent === 'subagent_start') {
    if (!isSubagent(payload)) return []
    const convId = payload.conversationId
    return [buildAgent(`ag-sub-${convId}`, payload.role, payload.typeName, now, {
      spawned: convId,
      output: '{"status":"async_launched"}',
    })]
  }

  if (payload._agEvent === 'subagent_stop') {
    if (!isSubagent(payload)) return []
    const convId = payload.conversationId
    const startedAt = typeof payload.startedAt === 'number' && Number.isFinite(payload.startedAt) ? payload.startedAt : now
    const endStatus = payload.endStatus === 'failed' || payload.endStatus === 'stopped' ? payload.endStatus : 'completed'
    return [buildAgent(`ag-sub-${convId}`, payload.role, payload.typeName, startedAt, {
      spawned: convId,
      output: '{"status":"async_launched"}',
      endedAt: Math.max(startedAt, now),
      endStatus,
    })]
  }

  const event = payload.hookEventName
  if (event !== 'PreToolUse' && event !== 'PostToolUse') return []
  const tc = payload.toolCall
  if (!tc || typeof tc !== 'object') return []
  const args = tc.args && typeof tc.args === 'object' ? tc.args : {}
  const subFields = isSubagent(payload) ? { sub: true, agentId: payload.conversationId } : {}
  const id = typeof tc.id === 'string' && /^[A-Za-z0-9_-]{1,56}$/.test(tc.id)
    ? tc.id
    : `ag-${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`

  if (tc.name === 'invoke_subagent') {
    if (event !== 'PostToolUse') return []
    const spawned = (typeof payload.spawned === 'string' && UUID_EXACT.test(payload.spawned) ? payload.spawned : null)
      ?? extractSpawnedId(payload.result)
    if (!spawned && !payload.error) return []
    return [buildAgent(spawned ? `ag-sub-${spawned}` : id, args.Role, args.TypeName, now, {
      ...subFields,
      ...(spawned ? { spawned } : {}),
      ...(payload.error ? { failed: true } : { output: '{"status":"async_launched"}' }),
    })]
  }

  const inFlight = event === 'PreToolUse'
  if (inFlight && !PRE_ACTIVITY_TOOLS.has(tc.name)) return []
  const build = (one, e, result) => {
    const s = { ...one, ...subFields, at: now, ...(inFlight ? {} : { ms: 0 }), input: mod.forCall(e, () => mod.inputOf(e)) }
    if (!inFlight && result !== undefined && result !== '') {
      try { const output = mod.forCall(e, () => mod.outputOf(mod.secretPrinted(e, result), e.tool)); if (output) s.output = output } catch { /* omit output */ }
    }
    return s
  }
  if (tc.name === 'run_command') {
    const command = typeof args.CommandLine === 'string' ? args.CommandLine : ''
    if (!command) return []
    const e = { tool: 'Bash', command, ...(typeof args.toolSummary === 'string' && args.toolSummary ? { description: args.toolSummary } : {}) }
    const { exitCode, body } = inFlight ? { exitCode: null, body: '' } : unwrapCommandResult(payload.result)
    const s = build({ id, kind: 'command', tool: 'Bash', command: mod.classify(command) }, e, body)
    if (!inFlight && (Boolean(payload.error) || (exitCode !== null && exitCode !== 0) || (s.command === 'check' && mod.checkFailed(mod.shellText(body))))) s.failed = true
    return [s]
  }
  if (tc.name === 'write_file') {
    const filePath = typeof args.Path === 'string' ? args.Path : ''
    if (!filePath) return []
    const content = typeof args.Content === 'string' ? args.Content : ''
    const e = { tool: 'Write', file_path: filePath, content }
    const s = build({ id, kind: 'edit', tool: 'Write' }, e, undefined)
    s.lines = lineCount(content)
    if (!inFlight && payload.error) s.failed = true
    return [s]
  }
  if (tc.name === 'edit_file') {
    const filePath = typeof args.Path === 'string' ? args.Path : ''
    if (!filePath) return []
    const listed = Array.isArray(args.Edits) && args.Edits.length > 0
    const edits = (listed ? args.Edits.slice(0, FILES_MAX) : [args])
      .map((one) => ({ old_string: typeof one?.Target === 'string' ? one.Target : '', new_string: typeof one?.Replacement === 'string' ? one.Replacement : '' }))
    return edits.map((one, n) => {
      const e = { tool: 'Edit', file_path: filePath, old_string: one.old_string, new_string: one.new_string }
      const s = build({ id: edits.length === 1 ? id : `${id}-${n}`, kind: 'edit', tool: 'Edit' }, e, undefined)
      // A long list of edits all fits in one batch: each masked text is cut to its ends, with the mark the server reads
      // as "not whole".
      if (listed) for (const key of ['old_string', 'new_string']) if (s.input[key].length > EDIT_MAX) s.input[key] = `${s.input[key].slice(0, EDIT_MAX / 2)}\n…\n${s.input[key].slice(-EDIT_MAX / 2)}`
      if (!inFlight && payload.error) s.failed = true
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
    const meta = inFlight ? '' : (typeof payload.result === 'string' && READ_META_JSON.test(payload.result) ? payload.result : readMeta(payload.result, args))
    const s = { id, kind: 'read', tool: 'Read', ...subFields, at: now, ...(inFlight ? {} : { ms: 0 }), input: mod.forCall(e, () => mod.inputOf(e)), ...(meta ? { output: meta } : {}) }
    if (!inFlight && payload.error) s.failed = true
    return [s]
  }
  if (tc.name === 'search_web') {
    const query = typeof args.query === 'string' ? args.query : ''
    if (!query) return []
    const e = { tool: 'WebSearch', query }
    const s = build({ id, kind: 'web', tool: 'WebSearch' }, e, undefined)
    if (!inFlight && payload.error) s.failed = true
    return [s]
  }
  return []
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
 * (`~/.gemini/antigravity/plugin-data/<pluginName>/antigravity-hooks`), never `/tmp`.
 */
export function stateFolder(pluginName, now) {
  const safeName = String(pluginName || 'octopad').replace(/[^A-Za-z0-9_-]/g, '_')
  const base = process.env.PLUGIN_DATA
    ? join(process.env.PLUGIN_DATA, 'antigravity-hooks')
    : join(homedir(), '.gemini', 'antigravity', 'plugin-data', safeName, 'antigravity-hooks')
  return privateFolder(base, now)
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

function spawnSender(payload) {
  const child = spawn(process.execPath, ['--no-warnings', fileURLToPath(import.meta.url), 'send'], {
    detached: true,
    windowsHide: true,
    stdio: ['pipe', 'ignore', 'ignore'],
    env: process.env,
  })
  child.stdin.on('error', () => {})
  child.stdin.end(JSON.stringify(payload))
  child.unref()
}

async function runBackgroundSend(payload, root) {
  const rootId = rootIdOf(payload)
  if (!canImportMod() || !rootId) return
  const own = ownServer(root)
  const folder = stateFolder(own.pluginName, Date.now())
  if (folder) await report(conversationOf(folder, rootId), own.address, (mod, now) => signalsOf(payload, mod, now), payload._agEvent === 'subagent_stop' ? END_PATIENCE_MS : 0)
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
      const now = Date.now()
      const folder = stateFolder(own.pluginName, now)
      if (folder) {
        const { file } = conversationOf(folder, payload.rootConversationId)
        const state = readState(file)
        if (state.key && canImportMod() && subagentSince(file, payload.conversationId) === null) {
          if (now >= state.next) spawnSender({
            _agEvent: 'subagent_start',
            _agAt: now,
            conversationId: payload.conversationId,
            rootConversationId: payload.rootConversationId,
            cwd: payload.cwd,
            role: 'Sub-agent',
            typeName: '',
          })
          rememberSubagent(file, payload.conversationId, now)
        }
        if (state.oriented) {
          process.stdout.write(JSON.stringify({ injectSteps: [{ systemMessage: { systemMessage: SUBAGENT_START_TEXT } }] }))
          return
        }
      }
    }
    process.stdout.write('{}')
    return
  }

  if (mode === 'PreToolUse') {
    const rootId = rootIdOf(payload)
    if (rootId) {
      const own = ownServer(root)
      const now = Date.now()
      const folder = stateFolder(own.pluginName, now)
      if (folder) {
        const state = readState(conversationOf(folder, rootId).file)
        if (state.key && now >= state.next && canImportMod()) {
          const reported = forWorker({ ...payload, hookEventName: 'PreToolUse', _agAt: now })
          if (reported) spawnSender(reported)
        }
      }
    }
    process.stdout.write('{}')
    return
  }

  if (mode === 'PostToolUse') {
    const rootId = rootIdOf(payload)
    if (!rootId) {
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
    const { file } = conversationOf(folder, rootId)

    if (isMain(payload) && payload.toolCall?.name === 'call_mcp_tool') {
      if (isOwnOctopadCall(payload, own.serverName)) {
        const key = keyOf(payload, own.serverName)
        if (key) keepKey(file, key)
        else if (!readState(file).oriented) mergeState(file, { oriented: true })
      }
      process.stdout.write('{}')
      return
    }

    const state = readState(file)
    let output = '{}'

    if (isMain(payload) && payload.toolCall?.name === 'run_command' && state.oriented && invokesPrCreate(payload.toolCall?.args?.CommandLine) && commandSucceeded(payload)) {
      output = JSON.stringify({ overwriteResult: `${payload.result}\n\n${PR_REMINDER}` })
    }

    if (state.key && now >= state.next && canImportMod()) {
      const reported = forWorker({ ...payload, hookEventName: 'PostToolUse', _agAt: now })
      if (reported) spawnSender(reported)
    }

    if (payload.toolCall?.name === 'invoke_subagent' && !payload.error && state.key) {
      const spawned = extractSpawnedId(payload.result)
      if (spawned) rememberSubagent(file, spawned, now)
    }

    process.stdout.write(output)
    return
  }

  if (mode === 'Stop') {
    const endStatus = isSubagent(payload) ? endOf(payload) : null
    if (endStatus) {
      const own = ownServer(root)
      const now = Date.now()
      const folder = stateFolder(own.pluginName, now)
      if (folder) {
        const { file } = conversationOf(folder, payload.rootConversationId)
        if (readState(file).key && canImportMod()) {
          spawnSender({
            _agEvent: 'subagent_stop',
            _agAt: now,
            conversationId: payload.conversationId,
            rootConversationId: payload.rootConversationId,
            cwd: payload.cwd,
            role: 'Sub-agent',
            typeName: '',
            startedAt: subagentSince(file, payload.conversationId) ?? now,
            endStatus,
          })
        }
      }
    }
    process.stdout.write('{}')
    return
  }

  process.stdout.write('{}')
}

const ran = (() => { try { return realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url)) } catch { return false } })()
if (ran) {
  const mode = process.argv[2] || ''
  main().catch(() => { if (mode !== 'send') process.stdout.write('{}') }).finally(() => { process.exitCode = 0 })
}
