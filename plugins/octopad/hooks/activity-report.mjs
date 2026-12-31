/**
 * What the plugin's two local activity hooks share, `codex-activity.mjs` and `antigravity-hooks.mjs`, beside this
 * file: each reads its own client's payloads, and this module keeps a conversation's state and sends its reports.
 *
 * A conversation's state is one small file: its key, and Octopad's last answer. Several runs of a hook write it at
 * once (one per tool call), so each write keeps what another run put there, and an answer counts only for the opening
 * of the Desktop it was asked under: a slow report that ends after the AI opened the Desktop again is dropped, whether
 * the key changed or not. Two runs that write within the same millisecond can still cross.
 */
import { createHash, randomBytes } from 'node:crypto'
import { lstatSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const UNTIL_MS = 30_000
const REQUEST_MS = 5_000
// A batch's JSON body stays under the server's 100 KB, whatever it escapes.
const BATCH_MAX = 40_000
const STALE_MS = 24 * 60 * 60_000

/** Whether this Node runs `register.ts` as it is (22.18 or later). */
export function canImportMod() {
  const [major, minor] = process.versions.node.split('.').map(Number)
  return major > 22 || (major === 22 && minor >= 18)
}

/**
 * The conversation key in Octopad's answer to a `desktop` `open` call: the `session` of the Desktop link it wrote
 * there. Null when the answer names more than one session: stored text another member wrote (a task title in an
 * orientation served before the answer) can hold a Desktop link of its own, and a hook must never send this
 * conversation's activity to a Desktop that link names.
 */
export function linkKey(answer) {
  const text = typeof answer === 'string' ? answer : JSON.stringify(answer ?? '')
  const keys = new Set()
  for (const m of text.matchAll(/session=([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?![0-9a-f-])/gi)) keys.add(m[1].toLowerCase())
  const key = /\/(?:desktop\?|auth\/desktop\?org=[0-9a-f-]{36}&)session=([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?![0-9a-f-])/i.exec(text)?.[1].toLowerCase() ?? null
  return key && keys.size === 1 ? key : null
}

/** The batch of a call's signals as the server reads it, under BATCH_MAX: outputs go first, then the last signals. */
export function batchOf(signals) {
  let kept = signals
  let batch = JSON.stringify({ v: 1, signals: kept })
  if (Buffer.byteLength(batch) > BATCH_MAX) { kept = kept.map(({ output: _output, ...rest }) => rest); batch = JSON.stringify({ v: 1, signals: kept }) }
  while (Buffer.byteLength(batch) > BATCH_MAX && kept.length > 0) { kept = kept.slice(0, -1); batch = JSON.stringify({ v: 1, signals: kept }) }
  return kept.length > 0 ? batch : null
}

/** A folder only this person can open, made when missing and cleared of files a day old. Null when, on Unix, it is a
 *  link or belongs to someone else. */
export function privateFolder(folder, now) {
  mkdirSync(folder, { recursive: true, mode: 0o700 })
  if (process.platform !== 'win32') {
    const found = lstatSync(folder)
    if (found.isSymbolicLink() || !found.isDirectory() || found.uid !== process.getuid()) return null
  }
  for (const name of readdirSync(folder)) {
    try { if (now - statSync(join(folder, name)).mtimeMs > STALE_MS) unlinkSync(join(folder, name)) } catch { /* another run removed it */ }
  }
  return folder
}

/** A conversation's name for Octopad, the SHA-256 of its id, and the file of its state, named by part of it. */
export function conversationOf(folder, id) {
  const session = createHash('sha256').update(id).digest('hex')
  return { session, file: join(folder, `${session.slice(0, 32)}.json`) }
}

/** A conversation's state: whether it called Octopad, its key, an id for the opening that gave the key, and the last
 *  answer, a yes until `until` or a no until `next`. An unreadable file says nothing. */
export function readState(file) {
  try {
    const state = JSON.parse(readFileSync(file, 'utf8'))
    const subagents = state.subagents && typeof state.subagents === 'object' && !Array.isArray(state.subagents)
      ? state.subagents
      : undefined
    return {
      oriented: state.oriented === true,
      key: typeof state.key === 'string' ? state.key : null,
      opening: typeof state.opening === 'string' ? state.opening : null,
      until: Number(state.until) || 0,
      next: Number(state.next) || 0,
      ...(subagents ? { subagents } : {}),
    }
  } catch { return { oriented: false, key: null, opening: null, until: 0, next: 0 } }
}

const SUBAGENTS_MAX = 32

/** Writes what `patch` names over the state read now, and keeps the rest; `oriented` never goes back. With `opening`, it
 *  writes only while that opening is still the last one. `subagents` merges per-id so parallel launches never clobber. */
export function mergeState(file, patch, opening) {
  const kept = readState(file)
  if (opening !== undefined && kept.opening !== opening) return
  let mergedSubagents = kept.subagents
  if (patch.subagents && typeof patch.subagents === 'object' && !Array.isArray(patch.subagents)) {
    const next = { ...(kept.subagents ?? {}) }
    for (const [id, entry] of Object.entries(patch.subagents)) {
      delete next[id]
      next[id] = entry
    }
    const keys = Object.keys(next)
    while (keys.length > SUBAGENTS_MAX) delete next[keys.shift()]
    mergedSubagents = next
  }
  const nextState = {
    ...kept,
    ...patch,
    oriented: kept.oriented || patch.oriented === true,
    ...(mergedSubagents ? { subagents: mergedSubagents } : {}),
  }
  const part = `${file}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`
  // `wx`: never through a file or a link someone left at that name.
  writeFileSync(part, JSON.stringify(nextState), { mode: 0o600, flag: 'wx' })
  try { renameSync(part, file) } catch (error) {
    try { unlinkSync(part) } catch { /* already gone */ }
    throw error
  }
}

/** The AI opened the Desktop: keeps its key, and forgets the last answer, so the next call asks again. */
export function keepKey(file, key) {
  mergeState(file, { oriented: true, key, opening: randomBytes(4).toString('hex'), until: 0, next: 0 })
}

/** One request; the answer as what to keep: a yes until `until`, or a no until `next`; a failure is a no for UNTIL_MS. */
async function ask(address, body) {
  const now = Date.now()
  try {
    const answer = await fetch(address, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(REQUEST_MS) })
    const said = await answer.json()
    if (answer.ok && said.send === true) return { until: now + UNTIL_MS, next: 0 }
    const retry = Number(said.retry_ms)
    return { until: 0, next: now + (Number.isFinite(retry) && retry > UNTIL_MS ? retry : UNTIL_MS) }
  } catch { return { until: 0, next: now + UNTIL_MS } }
}

/**
 * Reports one tool call. Nothing goes before the conversation has a key, nor while a no lasts; with no yes in hand, it
 * first asks with no content. `signalsOf(mod, now)` gives the call's signals, built only after a yes; `mod` is
 * `register.ts`.
 */
export async function report({ session, file }, address, signalsOf) {
  const now = Date.now()
  const { key, opening, until, next } = readState(file)
  if (!key || now < next) return
  const send = async (content) => {
    const answer = await ask(address, { session, key, ...content })
    mergeState(file, answer, opening)
    return answer.until > 0
  }
  if (now >= until && !await send({})) return
  const batch = batchOf(signalsOf(await import('./register.ts'), now))
  if (batch) await send({ batch })
}
