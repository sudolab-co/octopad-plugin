#!/usr/bin/env node
/**
 * The Octopad plugin's Codex hook: it shows the person's Octopad Desktop what their AI does on this machine in Codex,
 * as the Claude Code mod (`register.ts`, beside this file) does in Claude Code.
 *
 * Codex runs it in the background after each tool call (`PostToolUse`, `async` in `hooks.codex.json`), so the AI never
 * waits on it. It reports the main conversation's shell commands and file patches, in the mod's signal shape and
 * through the mod's own functions: the secrets they recognize masked, the working and home folders rewritten, each
 * text cut. A sub-agent's calls and every other tool are not reported.
 *
 * It sends only after Octopad said yes, to the plugin's own Octopad server (the address of `.mcp.codex.json`, its
 * `/mcp` replaced by `/activity/codex`), with no sign-in: Octopad knows the conversation by the SHA-256 of Codex's
 * session id, which only it and this machine can pair with the person, and says yes only while that person's Octopad
 * Desktop is open for the conversation, on Detailed.
 * - With no yes in hand, it first asks, with no content. After a no it sends nothing and asks again only once the
 *   answer's `retry_ms` passed, 30 s at the soonest; a request that fails counts as a no.
 * - A yes holds 30 s; each report's answer renews it.
 * - The last answer is kept in one small file per conversation, in the plugin's data folder (`PLUGIN_DATA`), else in
 *   a temporary folder only this person can open; files a day old are removed. Nothing else is written.
 * It prints nothing and always ends with success: its output would reach the AI's context.
 *
 * It needs a Node that runs TypeScript files as they are (22.18 or later): `register.ts` is imported, never copied.
 * On an older Node it ends at once, and the Desktop shows only the AI's Octopad calls.
 */
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir, userInfo } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const UNTIL_MS = 30_000
const REQUEST_MS = 5_000
const BATCH_MAX = 60_000
const FILES_MAX = 20
const STALE_MS = 24 * 60 * 60_000

/**
 * The files a Codex patch changes, in its own format (`*** Add File:`, `*** Update File:`, `*** Delete File:`): an
 * added file with its content, an updated one with the lines its hunks hold before and after. A deleted file is left
 * out: the Desktop has no line for one.
 */
export function patchFiles(patch) {
  const files = []
  let file = null
  for (const line of String(patch).split('\n')) {
    const head = /^\*\*\* (Add|Update|Delete) File: (.+)$/.exec(line)
    if (head) {
      file = head[1] === 'Delete' ? null : { path: head[2].trim(), added: head[1] === 'Add', before: [], after: [] }
      if (file) files.push(file)
      continue
    }
    if (!file || line.startsWith('***') || line.startsWith('@@')) continue
    if (line.startsWith('+')) file.after.push(line.slice(1))
    else if (line.startsWith('-')) file.before.push(line.slice(1))
    else { file.before.push(line.slice(1)); file.after.push(line.slice(1)) }
  }
  return files.map(one => (one.added
    ? { path: one.path, added: true, content: one.after.join('\n') }
    : { path: one.path, added: false, before: one.before.join('\n'), after: one.after.join('\n') }))
}

/**
 * The signals of one Codex tool call, in the mod's shape and with the tool names the server reads (Bash, Edit,
 * Write); none for a sub-agent's call or a tool this hook does not report. `mod` is `register.ts`.
 */
export function signalsOf(payload, mod, now) {
  if (!payload || payload.hook_event_name !== 'PostToolUse' || payload.agent_id) return []
  const input = payload.tool_input && typeof payload.tool_input === 'object' ? payload.tool_input : {}
  const response = payload.tool_response
  const id = typeof payload.tool_use_id === 'string' && /^[A-Za-z0-9_-]{1,56}$/.test(payload.tool_use_id) ? payload.tool_use_id : `cx-${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`
  mod.setFolders(payload.cwd, [process.env.HOME, process.env.USERPROFILE])
  // Codex gives a call no duration: `ms: 0` says it ended.
  const signal = (one, e, result) => {
    const s = { ...one, at: now, ms: 0, input: mod.forCall(e, () => mod.inputOf(e)) }
    try { const output = mod.forCall(e, () => mod.outputOf(mod.secretPrinted(e, result), e.tool)); if (output) s.output = output } catch { /* the call goes without its output */ }
    return s
  }
  if (payload.tool_name === 'Bash') {
    const command = Array.isArray(input.command) ? input.command.join(' ') : typeof input.command === 'string' ? input.command : ''
    if (!command) return []
    const e = { tool: 'Bash', command }
    const s = signal({ id, kind: 'command', tool: 'Bash', command: mod.classify(command) }, e, response)
    // Codex says neither a command's exit code nor that it failed: a check failed when its own summary says so.
    if (s.command === 'check' && mod.checkFailed(mod.shellText(response))) s.failed = true
    return [s]
  }
  if (payload.tool_name === 'apply_patch') {
    const patch = typeof input.command === 'string' ? input.command : typeof input.input === 'string' ? input.input : typeof input.patch === 'string' ? input.patch : ''
    const text = typeof response === 'string' ? response : JSON.stringify(response ?? '')
    const failed = !/^Exit code: 0\b/m.test(text) && !/\bSuccess\b/.test(text)
    return patchFiles(patch).slice(0, FILES_MAX).map((file, n) => {
      const e = file.added ? { tool: 'Write', file_path: file.path, content: file.content } : { tool: 'Edit', file_path: file.path, old_string: file.before, new_string: file.after }
      const s = signal({ id: `${id}-${n}`, kind: 'edit', tool: e.tool }, e, text)
      if (file.added) s.lines = file.content ? file.content.split('\n').length : 0
      if (failed) s.failed = true
      return s
    })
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

/** What the last answer leaves: a yes that holds until `until`, or a no until `next`. An unreadable file says nothing. */
function readState(file) {
  try {
    const state = JSON.parse(readFileSync(file, 'utf8'))
    return { until: Number(state.until) || 0, next: Number(state.next) || 0 }
  } catch { return { until: 0, next: 0 } }
}

function writeState(file, state) {
  const part = `${file}.${process.pid}.tmp`
  writeFileSync(part, JSON.stringify(state), { mode: 0o600 })
  renameSync(part, file)
}

/** The folder of the answers kept, private to this person, cleared of files a day old. */
function stateFolder(now) {
  let user = 'user'
  try { user = String(userInfo().uid) } catch { /* a system without user ids */ }
  const folder = process.env.PLUGIN_DATA ? join(process.env.PLUGIN_DATA, 'codex-activity') : join(tmpdir(), `octopad-codex-activity-${user}`)
  mkdirSync(folder, { recursive: true, mode: 0o700 })
  for (const name of readdirSync(folder)) {
    try { if (now - statSync(join(folder, name)).mtimeMs > STALE_MS) unlinkSync(join(folder, name)) } catch { /* another run removed it */ }
  }
  return folder
}

/** The plugin's own Octopad server, from the Codex connection file: its report address. */
function reportAddress(root) {
  const servers = JSON.parse(readFileSync(join(root, '.mcp.codex.json'), 'utf8')).mcpServers
  const url = new URL(Object.values(servers)[0].url)
  if (url.protocol !== 'https:' && url.hostname !== '127.0.0.1') throw new Error('not a secure address')
  url.pathname = url.pathname.replace(/\/mcp\/?$/, '/activity/codex')
  return url.href
}

/** One request; the answer as the next state, a failure as a no for UNTIL_MS. */
async function ask(address, body, now) {
  try {
    const answer = await fetch(address, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(REQUEST_MS) })
    const said = await answer.json()
    if (answer.ok && said.send === true) return { until: now + UNTIL_MS, next: 0 }
    const retry = Number(said.retry_ms)
    return { until: 0, next: now + (Number.isFinite(retry) && retry > UNTIL_MS ? retry : UNTIL_MS) }
  } catch { return { until: 0, next: now + UNTIL_MS } }
}

async function main() {
  let text = ''
  for await (const chunk of process.stdin) text += chunk
  const payload = JSON.parse(text)
  if (typeof payload.session_id !== 'string' || !payload.session_id) return
  if (payload.agent_id || (payload.tool_name !== 'Bash' && payload.tool_name !== 'apply_patch')) return
  const now = Date.now()
  const session = createHash('sha256').update(payload.session_id).digest('hex')
  const file = join(stateFolder(now), `${session.slice(0, 32)}.json`)
  let state = readState(file)
  if (now < state.next) return
  const here = dirname(fileURLToPath(import.meta.url))
  const address = reportAddress(dirname(here))
  if (now >= state.until) {
    state = await ask(address, { session }, now)
    writeState(file, state)
    if (now >= state.until) return
  }
  const mod = await import('./register.ts')
  const batch = batchOf(signalsOf(payload, mod, now))
  if (!batch) return
  writeState(file, await ask(address, { session, batch }, Date.now()))
}

const ran = (() => { try { return realpathSync(process.argv[1]) === fileURLToPath(import.meta.url) } catch { return false } })()
if (ran) main().catch(() => {}).finally(() => { process.exitCode = 0 })
