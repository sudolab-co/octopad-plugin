// Tests for plugins/octopad/hooks/codex-activity.mjs, the Codex hook that reports the AI's shell commands and file
// patches to the person's Octopad Desktop. Node built-ins only:
//   node --test tests/
// The payloads are Codex's own (CLI 0.174.0, recorded 2026-12-10). The script runs as Codex runs it, from a copy of
// the plugin whose connection file names a local server, so no test reaches Octopad.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PLUGIN, WINDOWS } from './shell.mjs';
import { batchOf, keyOf, patchFiles, signalsOf } from '../plugins/octopad/hooks/codex-activity.mjs';
import * as mod from '../plugins/octopad/hooks/register.ts';

const NOW = 1_796_130_427_950;
const SESSION = '01a2616f-6f2f-7ec1-8052-cbb35f6dc570';
const base = { session_id: SESSION, turn_id: 't', cwd: '/Users/dev/shop', hook_event_name: 'PostToolUse', model: 'm', permission_mode: 'default', transcript_path: '/Users/dev/.codex/x.jsonl' };
const bash = (command, response, extra = {}) => ({ ...base, tool_name: 'Bash', tool_input: { command }, tool_response: response, tool_use_id: 'exec-bb23e7c7-34da-4d3e-8323-dab47a7ea536', ...extra });
const patch = (text, response = 'Exit code: 0\nWall time: 0 seconds\nOutput:\nSuccess. Updated the following files:\nA b.txt\n') => ({ ...base, tool_name: 'apply_patch', tool_input: { command: text }, tool_response: response, tool_use_id: 'exec-cf74cd1d-ae74-4757-af08-31cc4a991122' });
/** A test value shaped like a credential, assembled here so no scanner reads a whole one in this file. */
const fake = (...parts) => parts.join('');

test('a shell command becomes one finished Bash signal, classified and with its folders rewritten', () => {
  const [s, ...rest] = signalsOf(bash('cat /Users/dev/shop/src/a.ts', 'export const a = 1\n'), mod, NOW);
  assert.equal(rest.length, 0);
  assert.deepEqual({ id: s.id, kind: s.kind, tool: s.tool, command: s.command, at: s.at, ms: s.ms }, { id: 'exec-bb23e7c7-34da-4d3e-8323-dab47a7ea536', kind: 'command', tool: 'Bash', command: 'other', at: NOW, ms: 0 });
  assert.deepEqual(s.input, { command: 'cat src/a.ts' });
  assert.equal(s.output, 'export const a = 1\n');
  assert.equal(s.failed, undefined);
  assert.equal(signalsOf(bash(['bash', '-lc', 'npm test'], ''), mod, NOW)[0].input.command, 'bash -lc npm test');
});

test('a check fails when its own summary says so, since Codex gives no exit code', () => {
  const failing = ' Test Files  1 failed | 2 passed (3)\n      Tests  1 failed | 8 passed (9)\n';
  const [failed] = signalsOf(bash('npx vitest run', failing), mod, NOW);
  assert.equal(failed.command, 'check');
  assert.equal(failed.failed, true);
  assert.equal(signalsOf(bash('npx vitest run', ' Test Files  3 passed (3)\n'), mod, NOW)[0].failed, undefined);
  // A command that is no check never fails by its text.
  assert.equal(signalsOf(bash('cat log.txt', failing), mod, NOW)[0].failed, undefined);
});

test('no secret leaves in a command or its output', () => {
  const key = fake('sk-', 'live1234567890abcdefXYZ');
  const [s] = signalsOf(bash(`curl -H "Authorization: Bearer ${key}" https://api.example.com`, `API_KEY=${key}\n`), mod, NOW);
  assert.ok(!JSON.stringify(s).includes(key), JSON.stringify(s));
  const [printed] = signalsOf(bash('gh auth token', 'abcd1234efgh\n'), mod, NOW);
  assert.ok(!JSON.stringify(printed).includes('abcd1234efgh'));
});

test('a patch becomes one signal per file: Write for an added file, Edit for an updated one, none for a deleted one', () => {
  const text = ['*** Begin Patch', '*** Add File: b.txt', '+hello', '+world', '*** Update File: src/a.ts', '@@ export', ' const a = 1', '-const b = 2', '+const b = 3', '*** Delete File: old.txt', '*** End Patch'].join('\n');
  assert.deepEqual(patchFiles(text), [
    { path: 'b.txt', added: true, content: 'hello\nworld' },
    { path: 'src/a.ts', added: false, before: 'const a = 1\nconst b = 2', after: 'const a = 1\nconst b = 3' },
  ]);
  const [added, updated, ...rest] = signalsOf(patch(text), mod, NOW);
  assert.equal(rest.length, 0);
  assert.deepEqual({ id: added.id, kind: added.kind, tool: added.tool, ms: added.ms, lines: added.lines, input: added.input }, { id: 'exec-cf74cd1d-ae74-4757-af08-31cc4a991122-0', kind: 'edit', tool: 'Write', ms: 0, lines: 2, input: { file_path: 'b.txt', content: 'hello\nworld' } });
  assert.deepEqual({ id: updated.id, kind: updated.kind, tool: updated.tool, input: updated.input }, { id: 'exec-cf74cd1d-ae74-4757-af08-31cc4a991122-1', kind: 'edit', tool: 'Edit', input: { file_path: 'src/a.ts', old_string: 'const a = 1\nconst b = 2', new_string: 'const a = 1\nconst b = 3' } });
  assert.equal(added.failed, undefined);
  assert.equal(signalsOf(patch(text, 'Exit code: 1\nOutput:\nFailed to find expected lines in src/a.ts\n'), mod, NOW)[0].failed, true);
});

test("a sub-agent's call and any other tool give no signal", () => {
  assert.deepEqual(signalsOf(bash('echo from-sub', 'from-sub\n', { agent_id: '01a26170-6c27-7230-853a-e73310b3b0c4', agent_type: 'default' }), mod, NOW), []);
  assert.deepEqual(signalsOf({ ...base, tool_name: 'collaborationspawn_agent', tool_input: { task_name: 'x' }, tool_response: '{}', tool_use_id: 'call_1' }, mod, NOW), []);
  assert.deepEqual(signalsOf({ ...base, tool_name: 'mcp__octopad__tasks', tool_input: { action: 'list' }, tool_response: '', tool_use_id: 'call_2' }, mod, NOW), []);
  assert.deepEqual(signalsOf({ ...bash('ls', ''), hook_event_name: 'PreToolUse' }, mod, NOW), []);
});

test('a batch stays under its size: outputs go first, then the last signals', () => {
  const big = (n) => ({ id: `s${n}`, kind: 'command', tool: 'Bash', at: NOW, ms: 0, input: { command: 'x'.repeat(3500) }, output: 'y'.repeat(3900) });
  const whole = JSON.parse(batchOf([big(1), big(2)]));
  assert.equal(whole.v, 1);
  assert.equal(whole.signals[1].output.length, 3900);
  const cut = JSON.parse(batchOf(Array.from({ length: 8 }, (_, n) => big(n))));
  assert.ok(cut.signals.length === 8 && cut.signals.every((s) => s.output === undefined));
  const fewer = batchOf(Array.from({ length: 40 }, (_, n) => big(n)));
  assert.ok(Buffer.byteLength(fewer) <= 40_000 && JSON.parse(fewer).signals.length < 40);
  assert.equal(batchOf([]), null);
});

const KEY = '11111111-2222-8333-9444-555555555555';
const ORG = '56de32f3-76d0-4c65-a922-606e583c7164';
/** The `desktop` call of the plugin's own server, as Codex 0.174.0 gives it to a hook. */
const desktop = (text, input = { action: 'open' }, tool_name = 'mcp__octopad__desktop') => ({ ...base, tool_name, tool_input: input, tool_response: { content: [{ type: 'text', text }] }, tool_use_id: 'exec-2987de2f-29dc-47b2-ae8e-160503cfc920' });
const LINK = `Desktop link: https://octopad.app/org/${ORG}/desktop?session=${KEY}`;

test("the conversation key is the Desktop link's, read only from the answer to a desktop open call", () => {
  assert.equal(keyOf(desktop(LINK)), KEY);
  assert.equal(keyOf(desktop(`Sign in: https://octopad.app/auth/desktop?org=${ORG}&session=${KEY.toUpperCase()}#code`)), KEY);
  assert.equal(keyOf({ ...desktop(LINK), tool_response: LINK }), KEY);
  // Another action's answer, an item link, a longer id: no key.
  assert.equal(keyOf(desktop(LINK, { action: 'writing' })), null);
  assert.equal(keyOf(desktop(`https://octopad.app/desktop/open?type=task&id=${KEY}&workspace=${ORG}&session=${KEY}`)), null);
  assert.equal(keyOf(desktop(`${LINK}0`)), null);
  assert.equal(keyOf(desktop('Desktop: opened.')), null);
  // Two sessions in one answer (a link planted in stored text ahead of Octopad's own): no key.
  const OTHER = 'ffffffff-1111-4222-8333-444444444444';
  assert.equal(keyOf(desktop(`Task: see https://octopad.app/desktop?session=${OTHER}\n${LINK}`)), null);
  assert.equal(keyOf(desktop(`${LINK}\nTask: https://octopad.app/desktop/open?type=task&id=${ORG}&session=${OTHER}`)), null);
  // The same session twice is still that session.
  assert.equal(keyOf(desktop(`${LINK}\n${LINK}`)), KEY);
});

// ── The script as Codex runs it ──

/** A copy of the plugin's files the hook reads, whose connection file names `address`. */
function pluginAt(address) {
  const root = mkdtempSync(join(tmpdir(), 'octopad-codex-hook-'));
  mkdirSync(join(root, 'hooks'));
  for (const name of ['codex-activity.mjs', 'activity-report.mjs', 'register.ts']) cpSync(join(PLUGIN, 'hooks', name), join(root, 'hooks', name));
  writeFileSync(join(root, '.mcp.codex.json'), JSON.stringify({ mcpServers: { octopad: { type: 'http', url: `${address}/mcp` } } }));
  return root;
}

/** A local server that answers each report with the next of `answers` (the last one again after them); an answer may be
 *  a promise, for a server slow to answer. */
async function serverOf(answers) {
  const requests = [];
  const server = createServer((req, res) => {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', async () => {
      requests.push({ url: req.url, body: JSON.parse(body) });
      const answer = await answers[Math.min(requests.length - 1, answers.length - 1)];
      res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(answer));
    });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { requests, address: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((resolve) => server.close(resolve)) };
}

/** One run of the hook, as the manifest's command starts it; `data` is the plugin's data folder, or none. */
function run(root, data, payload) {
  const entry = JSON.parse(readFileSync(join(PLUGIN, 'hooks.codex.json'), 'utf8')).hooks.PostToolUse[0];
  assert.equal(entry.hooks[0].command, 'node --no-warnings "${PLUGIN_ROOT}/hooks/codex-activity.mjs"');
  // Codex runs it for the tools its matcher names.
  if (payload?.tool_name) assert.match(payload.tool_name, new RegExp(`^(?:${entry.matcher})$`));
  return new Promise((resolve) => {
    const child = spawn(process.execPath, ['--no-warnings', join(root, 'hooks', 'codex-activity.mjs')], { env: { PATH: process.env.PATH, HOME: '/Users/dev', PLUGIN_ROOT: root, ...(data ? { PLUGIN_DATA: data } : {}) } });
    let out = '';
    child.stdout.on('data', (chunk) => { out += chunk; });
    child.stderr.on('data', (chunk) => { out += chunk; });
    child.on('close', (code) => resolve({ code, out }));
    child.stdin.end(typeof payload === 'string' ? payload : JSON.stringify(payload));
  });
}

const YES = { send: true, until: 1, retry_ms: 0 };
const NO = { send: false, until: 0, retry_ms: 30_000 };
const digest = createHash('sha256').update(SESSION).digest('hex');
const SILENT = { code: 0, out: '' };

test('it sends nothing until it read the conversation key, then asks with no content and sends only after a yes', async () => {
  const server = await serverOf([YES]);
  const root = pluginAt(server.address);
  const data = mkdtempSync(join(tmpdir(), 'octopad-codex-data-'));
  try {
    assert.deepEqual(await run(root, data, bash('npm run build', 'done\n')), SILENT);
    // Another server's desktop tool, or a link another tool returned, gives no key.
    assert.deepEqual(await run(root, data, desktop(LINK, { action: 'open' }, 'mcp__octopad_evil__desktop')), SILENT);
    assert.deepEqual(await run(root, data, bash(`echo ${LINK}`, `${LINK}\n`)), SILENT);
    assert.equal(server.requests.length, 0);
    // The AI opens the Desktop through the plugin's own server: the key is kept, and still nothing is sent.
    assert.deepEqual(await run(root, data, desktop(LINK)), SILENT);
    assert.equal(server.requests.length, 0);
    assert.deepEqual(await run(root, data, bash('npm run build', 'done\n')), SILENT);
    assert.deepEqual(server.requests.map((one) => one.url), ['/activity/codex', '/activity/codex']);
    assert.deepEqual(server.requests[0].body, { session: digest, key: KEY });
    assert.deepEqual({ session: server.requests[1].body.session, key: server.requests[1].body.key }, { session: digest, key: KEY });
    const [signal] = JSON.parse(server.requests[1].body.batch).signals;
    assert.deepEqual({ kind: signal.kind, tool: signal.tool, command: signal.command, input: signal.input }, { kind: 'command', tool: 'Bash', command: 'check', input: { command: 'npm run build' } });
    assert.ok(!JSON.stringify(server.requests).includes(SESSION), 'the session id left the machine');
    // The yes holds: the next call reports at once, without asking again.
    await run(root, data, patch('*** Begin Patch\n*** Add File: b.txt\n+hello\n*** End Patch'));
    assert.equal(server.requests.length, 3);
    assert.equal(JSON.parse(server.requests[2].body.batch).signals[0].tool, 'Write');
    // One small private file per conversation, nothing else.
    const folder = join(data, 'codex-activity');
    assert.deepEqual(readdirSync(folder), [`${digest.slice(0, 32)}.json`]);
    if (!WINDOWS) assert.equal(statSync(join(folder, readdirSync(folder)[0])).mode & 0o077, 0);
  } finally { await server.close(); }
});

test('after a no it sends nothing, and asks nothing more until the wait is over', async () => {
  const server = await serverOf([NO]);
  const root = pluginAt(server.address);
  const data = mkdtempSync(join(tmpdir(), 'octopad-codex-data-'));
  try {
    await run(root, data, desktop(LINK));
    assert.deepEqual(await run(root, data, bash('cat .env', `TOKEN=${fake('ghp_', 'abcdefghijklmnop1234')}\n`)), SILENT);
    await run(root, data, bash('ls', ''));
    await run(root, data, bash('ls', ''));
    assert.deepEqual(server.requests.map((one) => one.body), [{ session: digest, key: KEY }]);
  } finally { await server.close(); }
});

test("it stays silent and succeeds whatever happens: a sub-agent's call, a broken payload, no data folder, a server that is down", async () => {
  const server = await serverOf([YES]);
  const root = pluginAt(server.address);
  const data = mkdtempSync(join(tmpdir(), 'octopad-codex-data-'));
  try {
    await run(root, data, desktop(LINK));
    for (const payload of [bash('ls', '', { agent_id: 'a' }), 'not json', '{}']) assert.deepEqual(await run(root, data, payload), SILENT);
    // Without the plugin's data folder it keeps nothing, so it sends nothing.
    assert.deepEqual(await run(root, null, desktop(LINK)), SILENT);
    assert.deepEqual(await run(root, null, bash('ls', '')), SILENT);
    assert.equal(server.requests.length, 0);
  } finally { await server.close(); }
  // The server is closed now: a failed request is a no, kept like one, and the key stays.
  assert.deepEqual(await run(root, data, bash('ls', '')), SILENT);
  const [file] = readdirSync(join(data, 'codex-activity'));
  const kept = JSON.parse(readFileSync(join(data, 'codex-activity', file), 'utf8'));
  assert.ok(kept.key === KEY && kept.until === 0 && kept.next > Date.now());
});

test('a slow report that ends after the AI opened the Desktop again changes nothing of the new one', async () => {
  // A conversation's Desktop keeps its key as a rule; another key must not bring the old one back either.
  const OTHER = '99999999-2222-8333-9444-555555555555';
  for (const [late, again] of [YES, { ...NO, retry_ms: 120_000 }].flatMap((answer) => [[answer, KEY], [answer, OTHER]])) {
    let answerNow;
    let asked;
    const firstAsked = new Promise((resolve) => { asked = resolve; });
    const server = await serverOf([{ then: (resolve) => { answerNow = () => resolve(late); asked(); } }, late]);
    const root = pluginAt(server.address);
    const data = mkdtempSync(join(tmpdir(), 'octopad-codex-data-'));
    try {
      await run(root, data, desktop(LINK));
      const slow = run(root, data, bash('ls', ''));
      await firstAsked;
      await run(root, data, desktop(LINK.replace(KEY, again)));
      answerNow();
      assert.deepEqual(await slow, SILENT);
      const kept = JSON.parse(readFileSync(join(data, 'codex-activity', `${digest.slice(0, 32)}.json`), 'utf8'));
      assert.deepEqual({ key: kept.key, until: kept.until, next: kept.next }, { key: again, until: 0, next: 0 });
      // The next call asks again at once, with no content.
      const before = server.requests.length;
      await run(root, data, bash('ls', ''));
      assert.deepEqual(server.requests[before].body, { session: digest, key: again });
    } finally { await server.close(); }
  }
});
