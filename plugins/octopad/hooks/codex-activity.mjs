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
 * `/mcp` replaced by `/activity/codex`), with no sign-in. It names the conversation by two things only this machine
 * and Octopad pair with the person: the SHA-256 of Codex's session id, and the conversation key of the Desktop link,
 * which it reads from the answer to the AI's own `desktop` `open` call to that same server (the third tool it runs
 * after, for that alone). Codex gives the session id to every MCP server, so the key is what shows the report comes
 * from the person's own machine. Octopad says yes only while that person's Octopad Desktop is open for the
 * conversation, on Detailed.
 * - Until it has read a key, it sends nothing at all.
 * - With no yes in hand, it first asks, with no content. After a no it sends nothing and asks again only once the
 *   answer's `retry_ms` passed, 30 s at the soonest; a request that fails counts as a no.
 * - A yes holds 30 s; each report's answer renews it.
 * - The key and the last answer are kept in one small file per conversation, in the plugin's data folder
 *   (`PLUGIN_DATA`); files a day old are removed. Nothing else is written, and without that folder it does nothing.
 * `activity-report.mjs`, beside this file, holds that state and these requests, the Antigravity hook's too.
 * It prints nothing and always ends with success: its output would reach the AI's context.
 *
 * It needs a Node that runs TypeScript files as they are (22.18 or later): `register.ts` is imported, never copied.
 * On an older Node it ends at once, and the Desktop shows only the AI's Octopad calls.
 */
import { readFileSync, realpathSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { canImportMod, conversationOf, keepKey, linkKey, privateFolder, report } from './activity-report.mjs'

export { batchOf } from './activity-report.mjs'

const FILES_MAX = 20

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

/** The conversation key in the answer to a `desktop` `open` call; null for any other call or answer (linkKey). */
export function keyOf(payload) {
  return payload?.tool_input?.action === 'open' ? linkKey(payload.tool_response) : null
}

/** The plugin's own Octopad server, from the Codex connection file: its report address, and its `desktop` tool as
 *  Codex names it to a hook (`mcp__<server>__desktop`, the server's name with `_` for any other character). */
function ownServer(root) {
  const [name, server] = Object.entries(JSON.parse(readFileSync(join(root, '.mcp.codex.json'), 'utf8')).mcpServers)[0]
  const url = new URL(server.url)
  if (url.protocol !== 'https:' && url.hostname !== '127.0.0.1') throw new Error('not a secure address')
  url.pathname = url.pathname.replace(/\/mcp\/?$/, '/activity/codex')
  return { address: url.href, desktop: `mcp__${name.replace(/[^A-Za-z0-9_]/g, '_')}__desktop` }
}

async function main() {
  // The whole input is read first, so Codex never writes to a closed pipe.
  let text = ''
  for await (const chunk of process.stdin) text += chunk
  if (!canImportMod()) return
  const payload = JSON.parse(text)
  if (payload.hook_event_name !== 'PostToolUse' || typeof payload.session_id !== 'string' || !payload.session_id || payload.agent_id) return
  const own = ownServer(dirname(dirname(fileURLToPath(import.meta.url))))
  const reported = payload.tool_name === 'Bash' || payload.tool_name === 'apply_patch'
  if (!reported && payload.tool_name !== own.desktop) return
  if (!process.env.PLUGIN_DATA) return
  const folder = privateFolder(join(process.env.PLUGIN_DATA, 'codex-activity'), Date.now())
  if (!folder) return
  const conversation = conversationOf(folder, payload.session_id)
  if (reported) return report(conversation, own.address, (mod, now) => signalsOf(payload, mod, now))
  const key = keyOf(payload)
  if (key) keepKey(conversation.file, key)
}

const ran = (() => { try { return realpathSync(process.argv[1]) === fileURLToPath(import.meta.url) } catch { return false } })()
if (ran) main().catch(() => {}).finally(() => { process.exitCode = 0 })
