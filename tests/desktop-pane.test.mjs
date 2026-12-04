// Tests for plugins/octopad/desktop-pane/desktop-pane.sh (the Claude Code PostToolUse hook
// that reminds the AI to put the Octopad desktop on screen). Node built-ins only:
//   node --test tests/
// The manifest's command runs as Claude Code runs it (tests/shell.mjs: /bin/sh, or Git Bash on
// Windows) in a cleared environment, without its trailing `; exit 0` so the script's own exit
// code shows. Every run must exit 0 with empty stderr.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DESKTOP_HOOK, PLUGIN, WINDOWS, cleanEnv, hookArgv, withRoot } from './shell.mjs';

const ORG = '56de32f3-76d0-4c65-a922-606e583c7164';
assert.ok(DESKTOP_HOOK.endsWith('; exit 0'));
const [PROGRAM, ARGS, OPTIONS] = hookArgv(withRoot(DESKTOP_HOOK, PLUGIN).slice(0, -'; exit 0'.length));

function run(stdin) {
  const out = spawnSync(PROGRAM, ARGS, { ...OPTIONS, input: stdin, env: cleanEnv(tmpdir()), encoding: 'utf8' });
  assert.equal(out.status, 0, 'exit code');
  assert.equal(out.stderr, '', 'stderr');
  return out.stdout;
}

const navigate = (url, tool = 'mcp__Claude_Browser__navigate') => JSON.stringify({
  session_id: 'abc', hook_event_name: 'PostToolUse', tool_name: tool,
  tool_input: { url }, tool_response: [{ type: 'text', text: '{"tabId":"seed","navOk":true}\nBrowser pane opened.' }],
});

function reminds(stdout) {
  const parsed = JSON.parse(stdout);
  assert.equal(parsed.hookSpecificOutput.hookEventName, 'PostToolUse');
  const text = parsed.hookSpecificOutput.additionalContext;
  assert.match(text, /mcp__ccd_view__show_pane with pane "preview"/);
  assert.match(text, /mcp__Claude_Browser__tabs_context/);
  assert.match(text, /tabs_select with the desktop tab's tabId/);
  assert.match(text, /in no window, the desktop is not shown: say so/);
  assert.match(text, /in no window, the desktop is not shown: say so, with the public desktop link `open` returned if your browser tool works, and show the desktop at the user's next message/);
  assert.doesNotMatch(text, /will show when they return/);
}

test('reminds after loading a desktop page or its sign-in link', () => {
  for (const url of [
    `https://octopad.app/org/${ORG}/desktop`,
    `https://staging.octopad.app/org/${ORG}/desktop?session=45b25633-fcf7-8c69-bd27-f038eb200e6a`,
    `https://staging.octopad.app/auth/desktop?org=${ORG}&session=45b25633#wdbnIufMJZprH9L1cI6F1A`,
    `http://localhost:3000/org/${ORG}/desktop`,
  ]) reminds(run(navigate(url)));
  reminds(run(navigate(`https://octopad.app/org/${ORG}/desktop`, 'mcp__Claude_Browser__preview_start')));
  // browser_batch nests navigate's input under actions[].input.
  reminds(run(JSON.stringify({
    tool_name: 'mcp__Claude_Browser__browser_batch',
    tool_input: { actions: [{ name: 'navigate', input: { url: `https://staging.octopad.app/auth/desktop?org=${ORG}#x` } }, { name: 'read_page', input: {} }] },
  })));
});

test('says nothing for any other address or input', () => {
  for (const stdin of [
    navigate('https://github.com/sudolab-co/octopad/pull/1'),
    navigate(`https://staging.octopad.app/workspace/${ORG}?task=1`),
    navigate(`https://octopad.app.evil.example/org/${ORG}/desktop`),
    navigate(`https://evil.example/?next=https://octopad.app/org/${ORG}/desktop`),
    navigate(`https://notoctopad.app/org/${ORG}/desktop`),
    navigate(`https://octopad-app/org/${ORG}/desktop`),
    navigate(`https://octopad.app/org/${ORG}/desktop-notes`),
    JSON.stringify({ tool_name: 'mcp__Claude_Browser__browser_batch', tool_input: { actions: [{ name: 'navigate', input: { url: 'https://github.com/x' } }] } }),
    JSON.stringify({ tool_name: 'mcp__Claude_Browser__navigate', tool_input: {} }),
    'not json',
    '',
  ]) assert.equal(run(stdin), '', stdin);
});

// The note and its recall: a desktop loaded out of sight is recalled at each of the person's
// messages, and after Octopad calls once a gap of 2 to 10 minutes has passed, until a tab list
// shows it on screen.
const RECALL = /^Octopad: this conversation's desktop is loaded but not on screen yet\. Bring its tab to the front with mcp__Claude_Browser__tabs_select, call mcp__ccd_view__show_pane with pane "preview", then check with mcp__Claude_Browser__tabs_context that it is currently displayed\. If show_pane still says this session is in no window, carry on with your work without mentioning it\.$/;

function runIn(tmp, event) {
  const out = spawnSync(PROGRAM, ARGS, { ...OPTIONS, input: JSON.stringify(event), env: cleanEnv(tmp), encoding: 'utf8' });
  assert.equal(out.status, 0, 'exit code');
  assert.equal(out.stderr, '', 'stderr');
  return out.stdout;
}

const SESSION = '3f1c9a2e-7b4d-4e8a-9c1f-2d6b8e0a5c47';
const load = (extra = {}) => ({ session_id: SESSION, hook_event_name: 'PostToolUse', tool_name: 'mcp__Claude_Browser__preview_start', tool_input: { url: `https://staging.octopad.app/auth/desktop?org=${ORG}#x` }, ...extra });
const prompt = (extra = {}) => ({ session_id: SESSION, hook_event_name: 'UserPromptSubmit', prompt: 'next', ...extra });
const octopadCall = (tool = 'mcp__plugin_octopad-staging_octopad-staging__tasks', extra = {}) => ({ session_id: SESSION, hook_event_name: 'PostToolUse', tool_name: tool, tool_input: { action: 'get' }, tool_response: [{ type: 'text', text: 'ok' }], ...extra });
const tabs = (text) => ({ session_id: SESSION, hook_event_name: 'PostToolUse', tool_name: 'mcp__Claude_Browser__tabs_context', tool_input: {}, tool_response: [{ type: 'text', text }] });
const tabList = (origin, active, shown) => `${JSON.stringify({ browserOpen: true, tabs: [{ tabId: 'seed', origin, isActive: active }, { tabId: 'tab-1', origin: 'http://127.0.0.1:4733', isActive: !active }] }, null, 2)}\nThe Browser pane is ${shown ? 'currently displayed' : 'currently hidden'}.`;
const folderOf = (tmp) => {
  const id = spawnSync(PROGRAM, [...ARGS.slice(0, -1), 'id -u'], { ...OPTIONS, env: cleanEnv(tmp), encoding: 'utf8' }).stdout.trim();
  return join(tmp, `octopad-desktop-pane-${id}`);
};
const noteOf = (tmp) => join(folderOf(tmp), SESSION);

function recalls(stdout, eventName) {
  const parsed = JSON.parse(stdout);
  assert.equal(parsed.hookSpecificOutput.hookEventName, eventName);
  assert.match(parsed.hookSpecificOutput.additionalContext, RECALL);
}

const nowSeconds = () => Math.floor(Date.now() / 1000);
const readNote = (note) => readFileSync(note, 'utf8').split('\n').slice(0, 2).map(Number);

test('a desktop loaded out of sight is recalled at each message, and after Octopad calls with a gap from 2 to 10 minutes', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'pane-'));
  reminds(runIn(tmp, load()));
  const note = noteOf(tmp);
  assert.equal(readNote(note)[1], 120);
  // Just shown the steps: an Octopad call right after gets nothing.
  assert.equal(runIn(tmp, octopadCall()), '');
  recalls(runIn(tmp, prompt()), 'UserPromptSubmit');
  recalls(runIn(tmp, prompt()), 'UserPromptSubmit');
  assert.equal(runIn(tmp, octopadCall()), '');
  // Each recall after an Octopad call doubles the gap, up to 600 s.
  for (const [gap, next] of [[120, 240], [240, 480], [480, 600], [600, 600]]) {
    writeFileSync(note, `${nowSeconds() - gap + 2}\n${gap}\n`);
    assert.equal(runIn(tmp, octopadCall()), '', `gap ${gap} not passed`);
    writeFileSync(note, `${nowSeconds() - gap - 1}\n${gap}\n`);
    recalls(runIn(tmp, octopadCall('mcp__plugin_octopad_octopad__pages')), 'PostToolUse');
    assert.equal(runIn(tmp, octopadCall()), '');
    const [last, kept] = readNote(note);
    assert.ok(last >= nowSeconds() - 5);
    assert.equal(kept, next);
  }
  // A note from before the gap was kept reads as a 120 s gap.
  writeFileSync(note, `${nowSeconds() - 121}\n`);
  recalls(runIn(tmp, octopadCall()), 'PostToolUse');
  // Other tools and other plugins never get the recall.
  writeFileSync(note, '0\n120\n');
  assert.equal(runIn(tmp, octopadCall('mcp__plugin_octopad-local-actions_local__run')), '');
  assert.equal(runIn(tmp, octopadCall('Bash')), '');
  assert.equal(runIn(tmp, load({ tool_input: { url: 'http://127.0.0.1:4733/project/Main.dc.html' } })), '');
  assert.ok(existsSync(note));
});

test('after 5 recalls the note is forgotten, so a pane hidden on purpose is not asked for again', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'pane-'));
  reminds(runIn(tmp, load()));
  const note = noteOf(tmp);
  for (let i = 0; i < 4; i++) recalls(runIn(tmp, prompt()), 'UserPromptSubmit');
  assert.ok(existsSync(note));
  // The fifth recall, here after an Octopad call, is the last.
  writeFileSync(note, `${nowSeconds() - 700}\n600\n4\n`);
  recalls(runIn(tmp, octopadCall()), 'PostToolUse');
  assert.ok(!existsSync(note));
  assert.equal(runIn(tmp, prompt()), '');
  assert.equal(runIn(tmp, octopadCall()), '');
  // A new desktop load starts the count again.
  reminds(runIn(tmp, load()));
  recalls(runIn(tmp, prompt()), 'UserPromptSubmit');
});

test('a tab list that shows the pane with the desktop in front ends the recalls; anything less keeps them', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'pane-'));
  runIn(tmp, load());
  const note = noteOf(tmp);
  for (const text of [
    tabList('https://staging.octopad.app', true, false),
    tabList('https://staging.octopad.app', false, true),
    tabList('https://octopad.app.evil.example', true, true),
  ]) {
    assert.equal(runIn(tmp, tabs(text)), '');
    assert.ok(existsSync(note), text);
  }
  assert.equal(runIn(tmp, tabs(tabList('https://staging.octopad.app', true, true))), '');
  assert.ok(!existsSync(note));
  assert.equal(runIn(tmp, prompt()), '');
  assert.equal(runIn(tmp, octopadCall()), '');
  // Loaded again later: recalled again.
  runIn(tmp, load());
  recalls(runIn(tmp, prompt()), 'UserPromptSubmit');
  assert.equal(runIn(tmp, tabs(tabList('http://localhost:3000', true, true))), '');
  assert.ok(!existsSync(note));
  // Whatever the order of a tab's keys, compact or with more keys, and in a batch.
  const reorder = (tab) => `${JSON.stringify({ tabs: [{ isActive: false, origin: 'http://127.0.0.1:4733' }, tab] })}\nThe Browser pane is currently displayed.`;
  for (const text of [
    reorder({ isActive: true, tabId: 'seed', origin: 'https://staging.octopad.app' }),
    reorder({ tabId: 'seed', origin: 'https://octopad.app', title: 'Octopad', isActive: true }),
  ]) {
    runIn(tmp, load());
    assert.equal(runIn(tmp, tabs(text)), '');
    assert.ok(!existsSync(note), text);
  }
  runIn(tmp, load());
  assert.equal(runIn(tmp, tabs(reorder({ isActive: false, origin: 'https://staging.octopad.app' }))), '');
  assert.ok(existsSync(note));
  assert.equal(runIn(tmp, { ...tabs(tabList('https://staging.octopad.app', true, true)), tool_name: 'mcp__Claude_Browser__browser_batch', tool_input: { actions: [{ name: 'tabs_context', input: {} }] } }), '');
  assert.ok(!existsSync(note));
});

test('the session, tool and event are the input\'s own, not keys inside the tool\'s input', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'pane-'));
  runIn(tmp, load());
  writeFileSync(noteOf(tmp), '0\n120\n');
  recalls(runIn(tmp, octopadCall('mcp__plugin_octopad_octopad__end_session', { tool_input: { session_id: 'another-one', tool_name: 'Bash' } })), 'PostToolUse');
});

test('without a note folder, nothing but a desktop load does anything', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'pane-'));
  for (const event of [prompt(), octopadCall(), tabs(tabList('https://staging.octopad.app', true, true))]) assert.equal(runIn(tmp, event), '');
  assert.deepEqual(readdirSync(tmp), []);
});

test('a sub-agent, another session or a session with no id changes nothing and gets no recall', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'pane-'));
  reminds(runIn(tmp, load({ agent_id: 'a1b2' })));
  assert.ok(!existsSync(noteOf(tmp)));
  assert.equal(runIn(tmp, prompt()), '');
  runIn(tmp, load());
  assert.equal(runIn(tmp, prompt({ agent_id: 'a1b2' })), '');
  writeFileSync(noteOf(tmp), '0\n120\n');
  assert.equal(runIn(tmp, octopadCall(undefined, { agent_id: 'a1b2' })), '');
  assert.equal(runIn(tmp, prompt({ session_id: 'other-session' })), '');
  assert.equal(runIn(tmp, prompt({ session_id: '../../etc/passwd' })), '');
  reminds(runIn(tmp, load({ session_id: undefined })));
});

test('the note folder is private to the user, and a link in its place is never used', { skip: WINDOWS }, () => {
  const tmp = mkdtempSync(join(tmpdir(), 'pane-'));
  runIn(tmp, load());
  assert.equal(statSync(folderOf(tmp)).mode & 0o777, 0o700);
  const other = mkdtempSync(join(tmpdir(), 'pane-'));
  const elsewhere = mkdtempSync(join(tmpdir(), 'elsewhere-'));
  symlinkSync(elsewhere, folderOf(other));
  reminds(runIn(other, load()));
  assert.deepEqual(readdirSync(elsewhere), []);
  assert.equal(runIn(other, prompt()), '');
});
