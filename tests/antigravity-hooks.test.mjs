// Tests for plugins/octopad/hooks/antigravity-hooks.mjs, the Antigravity hooks for sub-agent rules, pull request
// recall and local Desktop activity reporting. Node built-ins only:
//   node --test tests/antigravity-hooks.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PLUGIN } from './shell.mjs';
import {
  PR_REMINDER,
  SUBAGENT_START_TEXT,
  batchOf,
  commandSucceeded,
  endOf,
  extractSpawnedId,
  forWorker,
  invokesPrCreate,
  isMain,
  isOwnOctopadCall,
  isSubagent,
  keyOf,
  ownServer,
  readMeta,
  rootIdOf,
  signalsOf,
  stateFolder,
  unwrapCommandResult,
} from '../plugins/octopad/hooks/antigravity-hooks.mjs';
import * as mod from '../plugins/octopad/hooks/register.ts';

const NOW = 1_796_130_427_950;
const ROOT_CONV = '0cbb2694-d43a-49e3-8393-ba42caed22c2';
const SUB_CONV = 'ae992b75-80dd-4a22-860f-3f99b87b3cbf';
const KEY = '11111111-2222-8333-9444-555555555555';
const ORG = '56de32f3-76d0-4c65-a922-606e583c7164';
const LINK = `Desktop link: https://octopad.app/org/${ORG}/desktop?session=${KEY}`;
const fake = (...parts) => parts.join('');

const base = (over = {}) => ({
  hookEventName: 'PostToolUse',
  conversationId: ROOT_CONV,
  rootConversationId: ROOT_CONV,
  cwd: '/Users/dev/shop',
  error: '',
  ...over,
});

const toolCall = (name, args, result = '', over = {}) => ({
  ...base(over),
  result,
  toolCall: { id: 'call_12345', name, args },
});

test('isSubagent and isMain require strict non-empty ids and fail safe when rootConversationId is absent', () => {
  assert.equal(isSubagent({ conversationId: SUB_CONV, rootConversationId: ROOT_CONV }), true);
  assert.equal(isSubagent({ conversationId: ROOT_CONV, rootConversationId: ROOT_CONV }), false);
  assert.equal(isSubagent({ conversationId: ROOT_CONV }), false);
  assert.equal(isSubagent({ conversationId: '', rootConversationId: ROOT_CONV }), false);
  assert.equal(isMain({ conversationId: ROOT_CONV, rootConversationId: ROOT_CONV }), true);
  assert.equal(isMain({ conversationId: ROOT_CONV }), true);
  assert.equal(isMain({ conversationId: SUB_CONV, rootConversationId: ROOT_CONV }), false);
  assert.equal(isMain({ conversationId: '' }), false);
});

test('invokesPrCreate matches real gh pr create invocations and ignores quoted strings, comments and verified heredoc bodies', () => {
  assert.equal(invokesPrCreate('gh pr create --title "Fix" --body "hi"'), true);
  assert.equal(invokesPrCreate('cd /repo && /opt/homebrew/bin/gh pr create --fill'), true);
  assert.equal(invokesPrCreate('echo "cat <<EOF"\ngh pr create --title "x"'), true);
  assert.equal(invokesPrCreate('gh \\\n pr create --fill'), true);
  assert.equal(invokesPrCreate('echo "gh pr create --title x"'), false);
  assert.equal(invokesPrCreate("grep 'gh pr create' src/file.ts"), false);
  assert.equal(invokesPrCreate("cat <<'EOF'\ngh pr create --title x\nEOF"), false);
  assert.equal(invokesPrCreate('cat <<EOF1 <<EOF2\ngh pr create\nEOF1\ngh pr create\nEOF2'), false);
  assert.equal(invokesPrCreate('# gh pr create\ngit status'), false);
  assert.equal(invokesPrCreate('git status'), false);
});

test('PR_REMINDER stays word-for-word identical to codex-pr-create.sh', () => {
  const sh = readFileSync(join(PLUGIN, 'hooks', 'codex-pr-create.sh'), 'utf8');
  const line = sh.split('\n').find((l) => l.startsWith('{"hookSpecificOutput":'));
  assert.ok(line, 'expected JSON output line in codex-pr-create.sh');
  assert.equal(PR_REMINDER, JSON.parse(line).hookSpecificOutput.additionalContext);
});

test('unwrapCommandResult strips Antigravity exit-code envelope so single-word secrets are masked', () => {
  assert.deepEqual(unwrapCommandResult('Command exited with code 0.\n\nCommand output:\nabcd1234efgh\r\n'), { exitCode: 0, body: 'abcd1234efgh\r\n' });
  assert.deepEqual(unwrapCommandResult('Command exited with code 1.\n\nCommand output:\nfailed\n'), { exitCode: 1, body: 'failed\n' });
  assert.deepEqual(unwrapCommandResult('plain output'), { exitCode: null, body: 'plain output' });

  const [printed] = signalsOf(toolCall('run_command', { CommandLine: 'gh auth token' }, 'Command exited with code 0.\n\nCommand output:\nabcd1234efgh\n'), mod, NOW);
  assert.ok(!JSON.stringify(printed).includes('abcd1234efgh'), JSON.stringify(printed));
});

test('signalsOf maps run_command, write_file, edit_file (single and Edits array), read_file (meta only) and search_web', () => {
  const [cmd] = signalsOf(toolCall('run_command', { CommandLine: 'npx vitest run', toolSummary: 'Run vitest' }, 'Command exited with code 1.\n\nCommand output:\n1 failed\n'), mod, NOW);
  assert.equal(cmd.tool, 'Bash');
  assert.equal(cmd.command, 'check');
  assert.equal(cmd.failed, true);
  assert.deepEqual(cmd.input, { command: 'npx vitest run', description: 'Run vitest' });

  const [written] = signalsOf(toolCall('write_file', { Path: '/Users/dev/shop/a.ts', Content: 'a\nb\nc' }), mod, NOW);
  assert.equal(written.tool, 'Write');
  assert.equal(written.lines, 3);
  assert.equal(written.input.file_path, 'a.ts');

  const [writtenTrailing] = signalsOf(toolCall('write_file', { Path: '/Users/dev/shop/b.ts', Content: 'a\nb\n' }), mod, NOW);
  assert.equal(writtenTrailing.lines, 2);

  const secret = fake('sk-', 'live1234567890abcdefXYZ');
  const [writtenSecret] = signalsOf(toolCall('write_file', { Path: '/Users/dev/shop/s.ts', Content: `const k = "${secret}"\n` }), mod, NOW);
  assert.ok(!JSON.stringify(writtenSecret).includes(secret), 'write_file secret must be masked');

  const multi = signalsOf(toolCall('edit_file', {
    Path: '/Users/dev/shop/a.ts',
    Edits: [
      { Target: 'old1', Replacement: `new1 ${secret}` },
      { Target: 'old2', Replacement: 'new2' },
    ],
  }), mod, NOW);
  assert.equal(multi.length, 2);
  assert.equal(multi[0].id, 'call_12345-0');
  assert.equal(multi[1].id, 'call_12345-1');
  assert.equal(multi[0].tool, 'Edit');
  assert.ok(!JSON.stringify(multi[0]).includes(secret), 'edit_file Edits secret must be masked');
  assert.equal(multi[1].input.new_string, 'new2');

  const [read] = signalsOf(toolCall('read_file', { Path: '/Users/dev/shop/.env', StartLine: 11, EndLine: 20 }, `Showing lines 11-15 of 20\n11: SECRET=${secret}\n`), mod, NOW);
  assert.equal(read.tool, 'Read');
  assert.equal(read.input.offset, 11);
  assert.equal(read.input.limit, 10);
  assert.equal(read.output, '{"numLines":5,"startLine":11}');
  assert.ok(!JSON.stringify(read).includes(secret), 'read_file content must never leave the machine');

  // A JSON file containing numLines plus a secret must never pass through as read_file metadata.
  const [readJsonSecret] = signalsOf(toolCall('read_file', { Path: '/Users/dev/shop/secret.json' }, `{"numLines":1,"token":"${secret}"}`), mod, NOW);
  assert.equal(readJsonSecret.output, undefined);
  assert.ok(!JSON.stringify(readJsonSecret).includes(secret));

  const [web] = signalsOf(toolCall('search_web', { query: `octopad ${secret}` }), mod, NOW);
  assert.equal(web.tool, 'WebSearch');
  assert.ok(!JSON.stringify(web).includes(secret), 'search_web query secret must be masked');

  // Sub-agent tool calls produce sub-tagged activity signals with agentId = sub-agent conversationId.
  const [subCmd] = signalsOf(toolCall('run_command', { CommandLine: 'ls' }, 'ok', { conversationId: SUB_CONV, rootConversationId: ROOT_CONV }), mod, NOW);
  assert.equal(subCmd.tool, 'Bash');
  assert.equal(subCmd.sub, true);
  assert.equal(subCmd.agentId, SUB_CONV);
  assert.equal(subCmd.ms, 0);

  // PreToolUse produces in-flight signals for long-running tools (run_command, search_web) and skips fast disk tools.
  const [preMain] = signalsOf(toolCall('run_command', { CommandLine: 'npx vitest run', toolSummary: 'Run tests' }, 'ignored', { hookEventName: 'PreToolUse', _agAt: NOW - 2_000 }), mod, NOW);
  assert.equal(preMain.tool, 'Bash');
  assert.equal(preMain.at, NOW - 2_000);
  assert.equal(preMain.ms, undefined);
  assert.equal(preMain.output, undefined);
  assert.equal(preMain.failed, undefined);
  assert.equal(preMain.sub, undefined);

  const [preSub] = signalsOf(toolCall('search_web', { query: 'octopad' }, 'ignored', { hookEventName: 'PreToolUse', conversationId: SUB_CONV, rootConversationId: ROOT_CONV }), mod, NOW);
  assert.equal(preSub.tool, 'WebSearch');
  assert.equal(preSub.ms, undefined);
  assert.equal(preSub.sub, true);
  assert.equal(preSub.agentId, SUB_CONV);

  assert.equal(forWorker(toolCall('read_file', { Path: '/a.ts' }, '', { hookEventName: 'PreToolUse' })), null);
  assert.deepEqual(signalsOf(toolCall('read_file', { Path: '/a.ts' }, '', { hookEventName: 'PreToolUse' }), mod, NOW), []);
  assert.equal(forWorker(toolCall('invoke_subagent', { Role: 'R', TypeName: 'T' }, '', { hookEventName: 'PreToolUse' })), null);

  // invoke_subagent produces a deterministic Agent launch signal with Role + TypeName only (never Prompt), and failed launches keep failed: true.
  const invokeResult = `Created the following subagent:\n{\n  "conversationId": "${SUB_CONV}",\n  "logAbsoluteUri": "file:///tmp/secret.jsonl"\n}`;
  assert.equal(extractSpawnedId(invokeResult), SUB_CONV);
  const workerInvoke = forWorker(toolCall('invoke_subagent', { Role: `Reviewer ${secret}`, TypeName: 'research', Prompt: `TOP SECRET PROMPT ${secret}` }, invokeResult));
  assert.equal(workerInvoke.toolCall.args.Prompt, undefined);
  assert.ok(!JSON.stringify(workerInvoke).includes('TOP SECRET PROMPT'));
  assert.ok(!JSON.stringify(workerInvoke).includes('secret.jsonl'));
  const [launch] = signalsOf(workerInvoke, mod, NOW);
  assert.equal(launch.id, `ag-sub-${SUB_CONV}`);
  assert.equal(launch.kind, 'agent');
  assert.equal(launch.tool, 'Agent');
  assert.equal(launch.spawned, SUB_CONV);
  assert.equal(launch.output, '{"status":"async_launched"}');
  assert.ok(!JSON.stringify(launch).includes(secret), 'Role secret must be masked');

  const [failedLaunch] = signalsOf(forWorker(toolCall('invoke_subagent', { Role: 'Broken', TypeName: 'research' }, '', { error: 'quota exceeded' })), mod, NOW);
  assert.equal(failedLaunch.failed, true);
  assert.equal(failedLaunch.spawned, undefined);
  assert.equal(failedLaunch.output, undefined);
});

test('forWorker keeps each text whole, and drops unused results and read_file contents', () => {
  const long = Array.from({ length: 500 }, (_, i) => `line ${i} ${'x'.repeat(40)}`).join('\n');
  const written = forWorker(toolCall('write_file', { Path: '/a.ts', Content: long }, 'unused result'));
  assert.equal(written.toolCall.args.Content, long);
  assert.equal(written.result, '');
  assert.equal(signalsOf(written, mod, NOW)[0].lines, 500);
  assert.equal(forWorker(toolCall('run_command', { CommandLine: 'cat a.txt' }, long)).result, long);
  assert.equal(forWorker(toolCall('search_web', { query: 'octopad' }, 'unused web result')).result, '');

  const secret = fake('ghp_', '1234567890abcdefghijklmnopqrstuvwx');
  const read = forWorker(toolCall('read_file', { Path: '/secret.txt' }, `Showing lines 1-2 of 2\n1: ${secret}\n2: end`));
  assert.equal(read.result, '{"numLines":2,"startLine":1}');
  assert.ok(!JSON.stringify(read).includes(secret));

  assert.equal(forWorker(toolCall('call_mcp_tool', {}, 'x')), null);
});

test('a long list of edits goes whole in one batch, each text cut to its ends with the mark the server reads as not whole', () => {
  const edits = Array.from({ length: 20 }, () => ({ Target: 'a'.repeat(3000), Replacement: `${'b'.repeat(1500)}${'c'.repeat(1500)}` }));
  const signals = signalsOf(toolCall('edit_file', { Path: '/b.ts', Edits: edits }), mod, NOW);
  assert.equal(JSON.parse(batchOf(signals)).signals.length, 20);
  assert.equal(signals[0].input.new_string, `${'b'.repeat(250)}\n…\n${'c'.repeat(250)}`);
});

test('no part of a secret leaves, wherever a cut falls on it', () => {
  const value = 'Zq7Wm4Xv9Rt2Kd8Lp3Ns6B';
  const secrets = {
    'environment password': `DB_PASSWORD=${value}`,
    'JSON password': `{"password": "${value} two words"}`,
    'URL password': `postgres://app:${value}@db.example.com/app`,
    'GitHub token': fake('ghp_', value),
    'flag password': `deploy --password ${value}`,
    'bearer token': `Authorization: Bearer ${value}`,
  };
  const fields = {
    'command output': (text) => toolCall('run_command', { CommandLine: 'cat notes.txt' }, text),
    command: (text) => toolCall('run_command', { CommandLine: text }),
    summary: (text) => toolCall('run_command', { CommandLine: 'ls', toolSummary: text }),
    'written file': (text) => toolCall('write_file', { Path: '/a.txt', Content: text }),
    'edited text': (text) => toolCall('edit_file', { Path: '/a.txt', Target: text, Replacement: text }),
    'listed edit': (text) => toolCall('edit_file', { Path: '/a.txt', Edits: [{ Target: text, Replacement: text }] }),
    'web search': (text) => toolCall('search_web', { query: text }),
    'subagent role': (text) => toolCall('invoke_subagent', { Role: text, TypeName: 'research' }, `{"conversationId":"${SUB_CONV}"}`),
    'subagent type': (text) => toolCall('invoke_subagent', { Role: 'Reviewer', TypeName: text }, `{"conversationId":"${SUB_CONV}"}`),
  };
  const pieces = Array.from({ length: value.length - 4 }, (_, i) => value.slice(i, i + 5));
  const filler = 'a line of ordinary text\n'.repeat(1000);
  // Where a text is or was cut, from its start or from its end: a listed edit, an output, an input, a text before its
  // masking, or subagent Role/TypeName (60 and 120 char cuts).
  const size = 20_000;
  for (const cut of [60, 120, 250, 500, 2_000, 4_000, 8_000, size - 8_000, size - 2_000, size - 250]) {
    for (const [kind, secret] of Object.entries(secrets)) {
      for (let at = cut - secret.length - 1; at <= cut + 1; at += 4) {
        const text = `${filler.slice(0, at - 1)}\n${secret}\n${filler.slice(0, size - at - secret.length - 1)}`;
        for (const [field, call] of Object.entries(fields)) {
          const signals = signalsOf(forWorker(call(text)), mod, NOW);
          assert.equal(signals.length, 1);
          const sent = JSON.stringify(signals);
          assert.ok(!pieces.some((piece) => sent.includes(piece)), `${kind} in a ${field}, at ${at}, cut at ${cut}`);
        }
      }
    }
  }
});

test('keyOf and isOwnOctopadCall match exact <pluginName>_<serverKey> and reject multi-session answers', () => {
  const open = (result, ServerName = 'octopad_octopad', Arguments = { action: 'open' }) =>
    toolCall('call_mcp_tool', { ServerName, ToolName: 'desktop', Arguments }, result);

  assert.equal(keyOf(open(LINK), 'octopad_octopad'), KEY);
  assert.equal(keyOf(open(LINK, 'octopad_octopad', '{"action":"open"}'), 'octopad_octopad'), KEY);
  assert.equal(keyOf(open(LINK, 'octopad-staging_octopad-staging'), 'octopad_octopad'), null);
  assert.equal(keyOf(open(LINK, 'octopad_octopad', { action: 'writing' }), 'octopad_octopad'), null);
  const OTHER = 'ffffffff-1111-4222-8333-444444444444';
  assert.equal(keyOf(open(`${LINK}\nhttps://octopad.app/desktop?session=${OTHER}`), 'octopad_octopad'), null);

  assert.equal(isOwnOctopadCall(toolCall('call_mcp_tool', { ServerName: 'octopad_octopad', ToolName: 'start_session', Arguments: {} }), 'octopad_octopad'), true);
  assert.equal(isOwnOctopadCall(toolCall('call_mcp_tool', { ServerName: 'octopad-staging_octopad-staging', ToolName: 'start_session', Arguments: {} }), 'octopad_octopad'), false);
  assert.equal(isOwnOctopadCall(toolCall('call_mcp_tool', { ServerName: 'octopad_octopad', ToolName: 'start_session', Arguments: {} }, '', { error: 'failed' }), 'octopad_octopad'), false);
});

test('readMeta and commandSucceeded handle edge cases', () => {
  assert.equal(readMeta('Showing lines 10-19 of 50\n10: hi', {}), '{"numLines":10,"startLine":10}');
  assert.equal(readMeta('Partial read (lines 1-50 of 200)\n1: hi', {}), '{"numLines":50,"startLine":1}');
  assert.equal(readMeta('binary file', { StartLine: 5, EndLine: 14 }), '{"numLines":10,"startLine":5}');
  assert.equal(readMeta('empty', {}), '');
  assert.equal(commandSucceeded(toolCall('run_command', { CommandLine: 'gh pr create' }, 'Command exited with code 0.\n\nCommand output:\nhttps://github.com/a/b/pull/1\n')), true);
  assert.equal(commandSucceeded(toolCall('run_command', { CommandLine: 'gh pr create' }, 'Command exited with code 1.\n\nCommand output:\nerr\n')), false);
  assert.equal(commandSucceeded(toolCall('run_command', { CommandLine: 'gh pr create' }, '', { error: 'boom' })), false);
  assert.equal(batchOf([]), null);
});

function pluginAt(address, name = 'octopad') {
  const root = mkdtempSync(join(tmpdir(), 'octopad-ag-hook-'));
  mkdirSync(join(root, '.antigravity-plugin'), { recursive: true });
  mkdirSync(join(root, 'hooks'), { recursive: true });
  for (const name of ['antigravity-hooks.mjs', 'activity-report.mjs', 'register.ts']) cpSync(join(PLUGIN, 'hooks', name), join(root, 'hooks', name));
  writeFileSync(join(root, '.antigravity-plugin', 'plugin.json'), JSON.stringify({ name, version: '47.0.0' }));
  writeFileSync(join(root, 'mcp_config.json'), JSON.stringify({ mcpServers: { [name]: { url: `${address}/mcp` } } }));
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

function runHook(root, data, mode, payload) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, ['--no-warnings', join(root, 'hooks', 'antigravity-hooks.mjs'), mode], {
      cwd: root,
      env: { PATH: process.env.PATH, HOME: '/Users/dev', PLUGIN_ROOT: root, PLUGIN_DATA: data },
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('close', (code) => resolve({ code, stdout, stderr }));
    child.stdin.end(typeof payload === 'string' ? payload : JSON.stringify(payload));
  });
}

async function waitFor(fn, timeoutMs = 4000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (fn()) return;
    await new Promise((r) => setTimeout(r, 40));
  }
  throw new Error('timed out waiting for background worker');
}

test('ownServer builds exact <pluginName>_<serverKey>, accepts root plugin.json fallback, and rejects insecure URLs', () => {
  const root = pluginAt('https://mcp-staging.octopad.app', 'octopad-staging');
  assert.deepEqual(ownServer(root), {
    pluginName: 'octopad-staging',
    serverName: 'octopad-staging_octopad-staging',
    address: 'https://mcp-staging.octopad.app/activity/antigravity',
  });

  // Root plugin.json fallback
  const fallback = mkdtempSync(join(tmpdir(), 'octopad-ag-root-'));
  writeFileSync(join(fallback, 'plugin.json'), JSON.stringify({ name: 'octopad', version: '47.0.0' }));
  writeFileSync(join(fallback, 'mcp_config.json'), JSON.stringify({ mcpServers: { octopad: { url: 'https://mcp.octopad.app/mcp' } } }));
  assert.deepEqual(ownServer(fallback), {
    pluginName: 'octopad',
    serverName: 'octopad_octopad',
    address: 'https://mcp.octopad.app/activity/antigravity',
  });

  // Reject insecure remote HTTP and non-HTTP schemes
  assert.throws(() => ownServer(pluginAt('http://example.com', 'octopad')), /not a secure address/);
  assert.throws(() => ownServer(pluginAt('ftp://127.0.0.1', 'octopad')), /not a secure address/);
});

test('stateFolder rejects Unix symlinks, cleans stale files after 24 h, and falls back when PLUGIN_DATA is unset', () => {
  const prevData = process.env.PLUGIN_DATA;
  const prevHome = process.env.HOME;
  try {
    // 24 h stale cleanup
    const dir = mkdtempSync(join(tmpdir(), 'octopad-ag-state-'));
    process.env.PLUGIN_DATA = dir;
    const folder = stateFolder('octopad', NOW);
    assert.equal(folder, join(dir, 'antigravity-hooks'));
    const stale = join(folder, 'old.json');
    const fresh = join(folder, 'new.json');
    writeFileSync(stale, '{}');
    writeFileSync(fresh, '{}');
    const oldSec = (NOW - 25 * 60 * 60_000) / 1000;
    utimesSync(stale, oldSec, oldSec);
    utimesSync(fresh, NOW / 1000, NOW / 1000);
    stateFolder('octopad', NOW);
    assert.equal(existsSync(stale), false);
    assert.equal(existsSync(fresh), true);

    // Unix symlink rejection
    if (process.platform !== 'win32') {
      const linkParent = mkdtempSync(join(tmpdir(), 'octopad-ag-link-'));
      const target = mkdtempSync(join(tmpdir(), 'octopad-ag-target-'));
      symlinkSync(target, join(linkParent, 'antigravity-hooks'));
      process.env.PLUGIN_DATA = linkParent;
      assert.equal(stateFolder('octopad', NOW), null);
    }

    // Fallback when PLUGIN_DATA is unset
    delete process.env.PLUGIN_DATA;
    const fakeHome = mkdtempSync(join(tmpdir(), 'octopad-ag-home-'));
    process.env.HOME = fakeHome;
    const fb = stateFolder('octopad-staging', NOW);
    assert.ok(fb && fb.endsWith(join('.gemini', 'antigravity', 'plugin-data', 'octopad-staging', 'antigravity-hooks')), fb);
  } finally {
    if (prevData === undefined) delete process.env.PLUGIN_DATA;
    else process.env.PLUGIN_DATA = prevData;
    if (prevHome === undefined) delete process.env.HOME;
    else process.env.HOME = prevHome;
  }
});

test('end-to-end: sub-agent rules, PR reminder overwriteResult, and detached activity relay', async () => {
  const YES = { send: true, until: 1, retry_ms: 0 };
  const server = await serverOf([YES, YES]);
  const root = pluginAt(server.address);
  const data = mkdtempSync(join(tmpdir(), 'octopad-ag-data-'));
  try {
    // 1. Before any Octopad call, sub-agent SessionStart and gh pr create both stay silent.
    const subBefore = await runHook(root, data, 'SessionStart', { hookEventName: 'SessionStart', conversationId: SUB_CONV, rootConversationId: ROOT_CONV });
    assert.deepEqual(subBefore, { code: 0, stdout: '{}', stderr: '' });
    const prBefore = await runHook(root, data, 'PostToolUse', toolCall('run_command', { CommandLine: 'gh pr create --title x --body y' }, 'Command exited with code 0.\n\nCommand output:\nhttps://github.com/a/b/pull/1\n'));
    assert.deepEqual(prBefore, { code: 0, stdout: '{}', stderr: '' });
    assert.equal(server.requests.length, 0);

    // 2. Main calls start_session on own server (marks oriented, still no Desktop key).
    const started = await runHook(root, data, 'PostToolUse', toolCall('call_mcp_tool', { ServerName: 'octopad_octopad', ToolName: 'start_session', Arguments: {} }, 'Session started.'));
    assert.deepEqual(started, { code: 0, stdout: '{}', stderr: '' });

    // 3. Sub-agent SessionStart now injects SUBAGENT_START_TEXT; main SessionStart stays silent.
    assert.ok(SUBAGENT_START_TEXT.includes("Skip that last part when your brief's report already covers these items."));
    const subAfter = await runHook(root, data, 'SessionStart', { hookEventName: 'SessionStart', conversationId: SUB_CONV, rootConversationId: ROOT_CONV });
    assert.equal(subAfter.code, 0);
    assert.equal(subAfter.stderr, '');
    assert.deepEqual(JSON.parse(subAfter.stdout), { injectSteps: [{ systemMessage: { systemMessage: SUBAGENT_START_TEXT } }] });
    const mainStart = await runHook(root, data, 'SessionStart', { hookEventName: 'SessionStart', conversationId: ROOT_CONV, rootConversationId: ROOT_CONV });
    assert.deepEqual(mainStart, { code: 0, stdout: '{}', stderr: '' });

    // 4. Main opens Desktop -> stores key (no HTTP sent yet).
    const opened = await runHook(root, data, 'PostToolUse', toolCall('call_mcp_tool', { ServerName: 'octopad_octopad', ToolName: 'desktop', Arguments: { action: 'open' } }, LINK));
    assert.deepEqual(opened, { code: 0, stdout: '{}', stderr: '' });
    assert.equal(server.requests.length, 0);

    // 5. Successful gh pr create appends PR_REMINDER via overwriteResult AND spawns detached activity sender (probe + batch).
    const prOut = 'Command exited with code 0.\n\nCommand output:\nhttps://github.com/a/b/pull/1\n';
    const prAfter = await runHook(root, data, 'PostToolUse', toolCall('run_command', { CommandLine: 'gh pr create --title x --body y', toolSummary: 'Open PR' }, prOut));
    assert.equal(prAfter.code, 0);
    assert.equal(prAfter.stderr, '');
    assert.deepEqual(JSON.parse(prAfter.stdout), { overwriteResult: `${prOut}\n\n${PR_REMINDER}` });

    await waitFor(() => server.requests.length >= 2);
    const digest = createHash('sha256').update(ROOT_CONV).digest('hex');
    assert.equal(server.requests[0].url, '/activity/antigravity');
    assert.deepEqual(server.requests[0].body, { session: digest, key: KEY });
    assert.equal(server.requests[1].url, '/activity/antigravity');
    assert.equal(server.requests[1].body.session, digest);
    assert.equal(server.requests[1].body.key, KEY);
    const sent = JSON.parse(server.requests[1].body.batch);
    assert.equal(sent.v, 1);
    assert.equal(sent.signals.length, 1);
    assert.equal(sent.signals[0].tool, 'Bash');
    assert.equal(sent.signals[0].input.description, 'Open PR');

    // 6. Second call within 30 s skips the probe and posts the batch directly (`until` cache).
    const second = await runHook(root, data, 'PostToolUse', toolCall('search_web', { query: 'octopad' }));
    assert.deepEqual(second, { code: 0, stdout: '{}', stderr: '' });
    await waitFor(() => server.requests.length >= 3);
    assert.ok(server.requests[2].body.batch, 'expected direct batch send without a second probe');

    // 7. Sub-agent PostToolUse exits 0 with `{}` (no PR reminder), reports sub-tagged activity to root's Desktop,
    //    and malformed stdin exits 0 with `{}` and silent stderr.
    const subPost = await runHook(root, data, 'PostToolUse', toolCall('run_command', { CommandLine: 'gh pr create' }, prOut, { conversationId: SUB_CONV, rootConversationId: ROOT_CONV }));
    assert.deepEqual(subPost, { code: 0, stdout: '{}', stderr: '' });
    await waitFor(() => server.requests.length >= 4);
    const subSent = JSON.parse(server.requests[3].body.batch);
    assert.equal(server.requests[3].body.session, digest);
    assert.equal(server.requests[3].body.key, KEY);
    assert.equal(subSent.signals[0].sub, true);
    assert.equal(subSent.signals[0].agentId, SUB_CONV);

    const badJson = await runHook(root, data, 'PostToolUse', '{not valid json');
    assert.deepEqual(badJson, { code: 0, stdout: '{}', stderr: '' });
  } finally {
    await server.close();
  }
});

test('end-to-end: PreToolUse in-flight, invoke_subagent launch, SessionStart fallback, and Stop completion', async () => {
  const YES = { send: true, until: 1, retry_ms: 0 };
  const server = await serverOf([YES, YES]);
  const root = pluginAt(server.address);
  const data = mkdtempSync(join(tmpdir(), 'octopad-ag-sub-e2e-'));
  const FALLBACK_SUB = 'bbbbbbbb-1111-4222-8333-444444444444';
  try {
    await runHook(root, data, 'PostToolUse', toolCall('call_mcp_tool', { ServerName: 'octopad_octopad', ToolName: 'desktop', Arguments: { action: 'open' } }, LINK));
    const digest = createHash('sha256').update(ROOT_CONV).digest('hex');

    // 1. PreToolUse sends an in-flight signal (ms omitted) without blocking stdout.
    const pre = await runHook(root, data, 'PreToolUse', toolCall('run_command', { CommandLine: 'npm test', toolSummary: 'Run suite' }, '', { hookEventName: 'PreToolUse' }));
    assert.deepEqual(pre, { code: 0, stdout: '{}', stderr: '' });
    await waitFor(() => server.requests.length >= 2);
    const preBatch = JSON.parse(server.requests[1].body.batch);
    assert.equal(preBatch.signals[0].tool, 'Bash');
    assert.equal(preBatch.signals[0].ms, undefined);

    // 2. PostToolUse on invoke_subagent keeps ONLY when the sub-agent was launched (no plaintext Role/TypeName on disk)
    //    and sends Agent launch signal.
    const PARALLEL_SUB = 'cccccccc-1111-4222-8333-444444444444';
    const invokeRes = `Created the following subagent:\n{"conversationId": "${SUB_CONV}"}`;
    const inv = await runHook(root, data, 'PostToolUse', toolCall('invoke_subagent', { Role: 'Adversarial Reviewer', TypeName: 'research', Prompt: 'Never leak this prompt' }, invokeRes));
    assert.deepEqual(inv, { code: 0, stdout: '{}', stderr: '' });
    await runHook(root, data, 'PostToolUse', toolCall('invoke_subagent', { Role: 'Second Agent', TypeName: 'research' }, `{"conversationId": "${PARALLEL_SUB}"}`));
    await waitFor(() => server.requests.length >= 4);
    const invBatch = JSON.parse(server.requests[2].body.batch);
    assert.equal(invBatch.signals[0].id, `ag-sub-${SUB_CONV}`);
    assert.equal(invBatch.signals[0].spawned, SUB_CONV);
    assert.equal(invBatch.signals[0].input.description, 'Adversarial Reviewer');
    assert.equal(invBatch.signals[0].input.subagent_type, 'research');
    assert.ok(!JSON.stringify(invBatch).includes('Never leak this prompt'));
    // Each launch has its own file, which holds only when it was first seen and names no id, Role or TypeName.
    const folder = join(data, 'antigravity-hooks');
    const stateFile = join(folder, `${digest.slice(0, 32)}.json`);
    const subFile = (id) => join(folder, `${digest.slice(0, 32)}.sub-${createHash('sha256').update(id).digest('hex').slice(0, 32)}.json`);
    await waitFor(() => existsSync(subFile(SUB_CONV)) && existsSync(subFile(PARALLEL_SUB)));
    const launched = JSON.parse(readFileSync(subFile(SUB_CONV), 'utf8'));
    assert.deepEqual(Object.keys(launched), ['at']);
    assert.equal(typeof launched.at, 'number');
    const onDisk = readdirSync(folder).map((name) => name + readFileSync(join(folder, name), 'utf8')).join('\n');
    for (const text of ['Adversarial Reviewer', 'research', SUB_CONV, ROOT_CONV]) assert.ok(!onDisk.includes(text), text);

    // 3. SessionStart for SUB_CONV injects rules and skips redundant fallback launch (already recorded).
    const beforeKnownStart = server.requests.length;
    const knownStart = await runHook(root, data, 'SessionStart', { hookEventName: 'SessionStart', conversationId: SUB_CONV, rootConversationId: ROOT_CONV });
    assert.deepEqual(JSON.parse(knownStart.stdout), { injectSteps: [{ systemMessage: { systemMessage: SUBAGENT_START_TEXT } }] });
    await new Promise((r) => setTimeout(r, 150));
    assert.equal(server.requests.length, beforeKnownStart);

    // 4. SessionStart for an unrecorded sub-agent spawns a fallback launch under ag-sub-<convId>.
    const fbStart = await runHook(root, data, 'SessionStart', { hookEventName: 'SessionStart', conversationId: FALLBACK_SUB, rootConversationId: ROOT_CONV });
    assert.deepEqual(JSON.parse(fbStart.stdout), { injectSteps: [{ systemMessage: { systemMessage: SUBAGENT_START_TEXT } }] });
    await waitFor(() => server.requests.length >= beforeKnownStart + 1);
    const fbBatch = JSON.parse(server.requests[beforeKnownStart].body.batch);
    assert.equal(fbBatch.signals[0].id, `ag-sub-${FALLBACK_SUB}`);
    assert.equal(fbBatch.signals[0].spawned, FALLBACK_SUB);
    assert.equal(fbBatch.signals[0].input.description, 'Sub-agent');

    // 5. Stop inside SUB_CONV emits endedAt + endStatus with saved startedAt (server preserves masked Role from launch).
    const beforeStop = server.requests.length;
    const stopped = await runHook(root, data, 'Stop', { hookEventName: 'Stop', conversationId: SUB_CONV, rootConversationId: ROOT_CONV, terminationReason: 'COMPLETED' });
    assert.deepEqual(stopped, { code: 0, stdout: '{}', stderr: '' });
    await waitFor(() => server.requests.length >= beforeStop + 1);
    const stopBatch = JSON.parse(server.requests[beforeStop].body.batch);
    assert.equal(server.requests[beforeStop].body.session, digest);
    assert.equal(stopBatch.signals[0].id, `ag-sub-${SUB_CONV}`);
    assert.equal(stopBatch.signals[0].spawned, SUB_CONV);
    assert.equal(stopBatch.signals[0].at, launched.at);
    assert.equal(stopBatch.signals[0].endStatus, 'completed');
    assert.equal(typeof stopBatch.signals[0].endedAt, 'number');

    // 6. Stop with USER_CANCELED -> 'stopped', and Stop with error -> 'failed'.
    const beforeCancel = server.requests.length;
    const canceled = await runHook(root, data, 'Stop', { hookEventName: 'Stop', conversationId: FALLBACK_SUB, rootConversationId: ROOT_CONV, terminationReason: 'USER_CANCELED' });
    assert.deepEqual(canceled, { code: 0, stdout: '{}', stderr: '' });
    await waitFor(() => server.requests.length >= beforeCancel + 1);
    assert.equal(JSON.parse(server.requests[beforeCancel].body.batch).signals[0].endStatus, 'stopped');

    const beforeFailStop = server.requests.length;
    await runHook(root, data, 'Stop', { hookEventName: 'Stop', conversationId: PARALLEL_SUB, rootConversationId: ROOT_CONV, error: 'crashed' });
    await waitFor(() => server.requests.length >= beforeFailStop + 1);
    assert.equal(JSON.parse(server.requests[beforeFailStop].body.batch).signals[0].endStatus, 'failed');

    // 7. Sub-agent call_mcp_tool cannot overwrite root Desktop key or oriented flag, and main Stop sends nothing.
    const OTHER_KEY = '99999999-2222-8333-9444-555555555555';
    await runHook(root, data, 'PostToolUse', toolCall('call_mcp_tool', { ServerName: 'octopad_octopad', ToolName: 'desktop', Arguments: { action: 'open' } }, LINK.replace(KEY, OTHER_KEY), { conversationId: SUB_CONV, rootConversationId: ROOT_CONV }));
    assert.equal(JSON.parse(readFileSync(stateFile, 'utf8')).key, KEY);
    const beforeMainStop = server.requests.length;
    const mainStop = await runHook(root, data, 'Stop', { hookEventName: 'Stop', conversationId: ROOT_CONV, rootConversationId: ROOT_CONV });
    assert.deepEqual(mainStop, { code: 0, stdout: '{}', stderr: '' });
    await new Promise((r) => setTimeout(r, 150));
    assert.equal(server.requests.length, beforeMainStop);
    assert.equal(rootIdOf({ conversationId: SUB_CONV, rootConversationId: ROOT_CONV }), ROOT_CONV);
  } finally {
    await server.close();
  }
});

test('endOf reads how a sub-agent ended, and says nothing while it still has work running', () => {
  assert.equal(endOf({ terminationReason: 'COMPLETED' }), 'completed');
  assert.equal(endOf({ terminationReason: 'COMPLETED', fullyIdle: true }), 'completed');
  assert.equal(endOf({}), 'completed');
  assert.equal(endOf({ terminationReason: 'ERROR' }), 'failed');
  assert.equal(endOf({ error: 'crashed' }), 'failed');
  for (const reason of ['USER_CANCELED', 'MAX_INVOCATIONS', 'MAX_TOKEN_BUDGET_EXCEEDED']) assert.equal(endOf({ terminationReason: reason }), 'stopped', reason);
  for (const reason of ['COMPLETED', 'ERROR']) assert.equal(endOf({ terminationReason: reason, fullyIdle: false }), null, reason);
});

test('sub-agents launched at the same moment are all reported and all kept', async () => {
  const server = await serverOf([{ send: true, until: 1, retry_ms: 0 }]);
  const root = pluginAt(server.address);
  const data = mkdtempSync(join(tmpdir(), 'octopad-ag-parallel-'));
  try {
    await runHook(root, data, 'PostToolUse', toolCall('call_mcp_tool', { ServerName: 'octopad_octopad', ToolName: 'desktop', Arguments: { action: 'open' } }, LINK));
    const ids = Array.from({ length: 8 }, (_, n) => `dddddddd-1111-4222-8333-44444444444${n}`);
    const runs = await Promise.all(ids.map((id) => runHook(root, data, 'PostToolUse', toolCall('invoke_subagent', { Role: 'Worker', TypeName: 'research' }, `{"conversationId": "${id}"}`))));
    for (const run of runs) assert.deepEqual(run, { code: 0, stdout: '{}', stderr: '' });
    const reported = () => new Set(server.requests.filter((r) => r.body.batch).map((r) => JSON.parse(r.body.batch).signals[0].spawned));
    await waitFor(() => reported().size === ids.length);
    assert.deepEqual([...reported()].sort(), ids);
    const folder = join(data, 'antigravity-hooks');
    assert.equal(readdirSync(folder).filter((name) => name.includes('.sub-')).length, ids.length);
    assert.equal(JSON.parse(readFileSync(join(folder, readdirSync(folder).find((name) => !name.includes('.sub-') && name.endsWith('.json'))), 'utf8')).key, KEY);
  } finally {
    await server.close();
  }
});

test('a sub-agent end that falls in a no waits for it to pass; one with work still running sends nothing', async () => {
  const server = await serverOf([{ send: true, until: 1, retry_ms: 0 }]);
  const root = pluginAt(server.address);
  const data = mkdtempSync(join(tmpdir(), 'octopad-ag-end-'));
  const stop = (over) => runHook(root, data, 'Stop', { hookEventName: 'Stop', conversationId: SUB_CONV, rootConversationId: ROOT_CONV, ...over });
  try {
    await runHook(root, data, 'PostToolUse', toolCall('call_mcp_tool', { ServerName: 'octopad_octopad', ToolName: 'desktop', Arguments: { action: 'open' } }, LINK));
    const file = join(data, 'antigravity-hooks', `${createHash('sha256').update(ROOT_CONV).digest('hex').slice(0, 32)}.json`);
    await stop({ terminationReason: 'COMPLETED', fullyIdle: false });
    const next = Date.now() + 1_500;
    writeFileSync(file, JSON.stringify({ ...JSON.parse(readFileSync(file, 'utf8')), next }));
    await stop({ terminationReason: 'ERROR', fullyIdle: true });
    assert.equal(server.requests.length, 0);
    await waitFor(() => server.requests.some((r) => r.body.batch));
    assert.ok(Date.now() >= next, 'nothing leaves while the no lasts');
    const ends = server.requests.filter((r) => r.body.batch).flatMap((r) => JSON.parse(r.body.batch).signals);
    assert.equal(ends.length, 1);
    assert.equal(ends[0].endStatus, 'failed');
    assert.ok(ends[0].endedAt < next, 'the end keeps its own time');
  } finally {
    await server.close();
  }
});

test('background sender honors send:false backoff and fails silent on HTTP error or unreachable server', async () => {
  const server = await serverOf([{ send: false, retry_ms: 120_000 }]);
  const root = pluginAt(server.address);
  const data = mkdtempSync(join(tmpdir(), 'octopad-ag-backoff-'));
  try {
    await runHook(root, data, 'PostToolUse', toolCall('call_mcp_tool', { ServerName: 'octopad_octopad', ToolName: 'desktop', Arguments: { action: 'open' } }, LINK));
    // First call triggers probe -> server says send:false -> no batch sent.
    const first = await runHook(root, data, 'PostToolUse', toolCall('search_web', { query: 'one' }));
    assert.deepEqual(first, { code: 0, stdout: '{}', stderr: '' });
    await waitFor(() => server.requests.length >= 1);
    await new Promise((r) => setTimeout(r, 150));
    assert.equal(server.requests.length, 1);
    assert.equal(server.requests[0].body.batch, undefined);

    // Second call during retry_ms backoff sends nothing at all.
    const second = await runHook(root, data, 'PostToolUse', toolCall('search_web', { query: 'two' }));
    assert.deepEqual(second, { code: 0, stdout: '{}', stderr: '' });
    await new Promise((r) => setTimeout(r, 150));
    assert.equal(server.requests.length, 1);
  } finally {
    await server.close();
  }

  // Down server exits 0 with empty stdout/stderr in send mode.
  const downData = mkdtempSync(join(tmpdir(), 'octopad-ag-down-'));
  await runHook(root, downData, 'PostToolUse', toolCall('call_mcp_tool', { ServerName: 'octopad_octopad', ToolName: 'desktop', Arguments: { action: 'open' } }, LINK));
  const down = await runHook(root, downData, 'send', forWorker(toolCall('search_web', { query: 'down' })));
  assert.deepEqual(down, { code: 0, stdout: '', stderr: '' });
});

test('a slow report that ends after the AI opened the Desktop again changes nothing of the new one', async () => {
  // A conversation's Desktop keeps its key as a rule; another key must not bring the old one back either.
  const OTHER = '99999999-2222-8333-9444-555555555555';
  const open = (key) => toolCall('call_mcp_tool', { ServerName: 'octopad_octopad', ToolName: 'desktop', Arguments: { action: 'open' } }, LINK.replace(KEY, key));
  for (const [late, again] of [{ send: true }, { send: false, retry_ms: 120_000 }].flatMap((answer) => [[answer, KEY], [answer, OTHER]])) {
    let answerNow;
    const server = await serverOf([new Promise((resolve) => { answerNow = () => resolve(late); }), late]);
    const root = pluginAt(server.address);
    const data = mkdtempSync(join(tmpdir(), 'octopad-ag-late-'));
    try {
      await runHook(root, data, 'PostToolUse', open(KEY));
      const slow = runHook(root, data, 'send', forWorker(toolCall('search_web', { query: 'octopad' })));
      await waitFor(() => server.requests.length === 1);
      await runHook(root, data, 'PostToolUse', open(again));
      answerNow();
      await slow;
      const kept = join(data, 'antigravity-hooks', `${createHash('sha256').update(ROOT_CONV).digest('hex').slice(0, 32)}.json`);
      const { oriented, key, until, next } = JSON.parse(readFileSync(kept, 'utf8'));
      assert.deepEqual({ oriented, key, until, next }, { oriented: true, key: again, until: 0, next: 0 });
      // The next call asks again at once, with no content.
      const before = server.requests.length;
      await runHook(root, data, 'send', forWorker(toolCall('search_web', { query: 'octopad' })));
      assert.deepEqual(server.requests[before].body, { session: createHash('sha256').update(ROOT_CONV).digest('hex'), key: again });
    } finally {
      await server.close();
    }
  }
});
