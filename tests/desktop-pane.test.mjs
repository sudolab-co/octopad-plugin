// Tests for plugins/octopad/desktop-pane/desktop-pane.sh (the Claude Code PostToolUse hook
// that reminds the AI to put the Octopad desktop on screen). Node built-ins only:
//   node --test tests/
// The manifest's command runs as Claude Code runs it (tests/shell.mjs: /bin/sh, or Git Bash on
// Windows) in a cleared environment, without its trailing `; exit 0` so the script's own exit
// code shows. Every run must exit 0 with empty stderr.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DESKTOP_HOOK, PLUGIN, WINDOWS, cleanEnv, hookArgv, withRoot } from './shell.mjs';

const ORG = '56de32f3-76d0-4c65-a922-606e583c7164';
assert.ok(DESKTOP_HOOK.endsWith('; exit 0'));
const [PROGRAM, ARGS, OPTIONS] = hookArgv(withRoot(DESKTOP_HOOK, PLUGIN).slice(0, -'; exit 0'.length));

function run(stdin) {
  const tmp = mkdtempSync(join(tmpdir(), 'pane-'));
  const out = spawnSync(PROGRAM, ARGS, { ...OPTIONS, input: stdin, env: cleanEnv(tmp), encoding: 'utf8' });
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
  assert.match(text, /4\. Say the desktop is shown only after that check\. Otherwise, say you could not show it, with the public desktop link `open` returned in that sentence if your browser tool works\. If show_pane says this session is in no window, try showing it again at the user's next message\./);
  assert.doesNotMatch(text, /On a later recall/);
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
// messages, and after Octopad calls once a gap of 2 to 10 minutes has passed, until show_pane
// opens the preview pane or a tab list shows it on screen.
const RECALL = /^Octopad: this conversation's desktop is loaded in a hidden pane\. Call mcp__ccd_view__show_pane with pane "preview" now\. On a later recall, if show_pane says this session is in no window, skip `open`'s step 4 failure line and carry on without mentioning it\.$/;

function runIn(tmp, event, extra = {}) {
  const out = spawnSync(PROGRAM, ARGS, { ...OPTIONS, input: JSON.stringify(event), env: cleanEnv(tmp, extra), encoding: 'utf8' });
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
const agePrompt = (note, delta = 5) => {
  const lines = readFileSync(note, 'utf8').split('\n');
  if (lines[3]?.startsWith('prompt:')) lines[3] = `prompt:${nowSeconds() - delta}`;
  writeFileSync(note, lines.join('\n'));
};
const showPane = (pane, text, extra = {}) => ({
  session_id: SESSION, hook_event_name: 'PostToolUse', tool_name: 'mcp__ccd_view__show_pane',
  tool_input: pane ? { pane } : {}, tool_response: [{ type: 'text', text }], ...extra,
});
function runInAsync(tmp, event) {
  return new Promise((resolve, reject) => {
    const child = spawn(PROGRAM, ARGS, { ...OPTIONS, env: cleanEnv(tmp) });
    let stdout = '', stderr = '';
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });
    child.on('error', reject);
    child.on('close', (status) => {
      assert.equal(status, 0, 'exit code');
      assert.equal(stderr, '', 'stderr');
      resolve(stdout);
    });
    child.stdin.end(JSON.stringify(event));
  });
}

test('a desktop loaded out of sight is recalled at each message, and after Octopad calls with a gap from 2 to 10 minutes', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'pane-'));
  reminds(runIn(tmp, load()));
  const note = noteOf(tmp);
  assert.equal(readNote(note)[1], 120);
  // Just shown the steps: an Octopad call right after gets nothing.
  assert.equal(runIn(tmp, octopadCall()), '');
  recalls(runIn(tmp, prompt()), 'UserPromptSubmit');
  agePrompt(note);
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
  for (let i = 0; i < 4; i++) {
    agePrompt(note);
    recalls(runIn(tmp, prompt()), 'UserPromptSubmit');
  }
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

test('show_pane preview success clears the note; other panes and errors keep it', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'pane-'));
  const note = noteOf(tmp);
  for (const successText of [
    'Showing the preview pane.\n{"views":[{"placement":"primary"}],"open_panes":["preview"],"transcript_view":"normal"}',
    'The preview pane is shown.',
  ]) {
    runIn(tmp, load());
    assert.ok(existsSync(note));
    assert.equal(runIn(tmp, showPane('preview', successText, { tool_use_id: 'toolu_ok1' })), '');
    assert.ok(!existsSync(note), successText);
    assert.equal(runIn(tmp, prompt()), '');
    assert.equal(runIn(tmp, octopadCall()), '');
  }
  // Other panes, error flags, empty/non-preview open_panes, or errors leave the note intact.
  runIn(tmp, load());
  for (const ev of [
    showPane('terminal', 'Showing the terminal pane.\n{"views":[{"placement":"primary"}],"open_panes":["terminal"],"transcript_view":"normal"}'),
    showPane('preview', 'There is nothing to show right now.\n{"views":[{"placement":"primary"}],"open_panes":[],"transcript_view":"normal"}'),
    showPane(undefined, 'MCP error -32602: Input validation error'),
    showPane('preview', 'Showing the preview pane.', { tool_response: { is_error: true, content: [{ type: 'text', text: 'failed' }] } }),
    showPane('preview', 'Showing the preview pane.', { tool_response: { isError: true, content: [{ type: 'text', text: 'failed' }] } }),
    showPane('preview', 'Pane could not be focused right now.\n{"views":[{"placement":"primary"}],"open_panes":[],"transcript_view":"normal"}'),
    showPane('preview', 'Showing the terminal pane.\n{"views":[{"placement":"primary"}],"open_panes":["terminal"],"transcript_view":"normal"}'),
  ]) {
    assert.equal(runIn(tmp, ev), '');
    assert.ok(existsSync(note));
  }
});

const browser = (tool, input, text = 'ok') => ({ session_id: SESSION, hook_event_name: 'PostToolUse', tool_name: `mcp__Claude_Browser__${tool}`, tool_input: input, tool_response: [{ type: 'text', text }] });
const SHOWN = 'Showing the preview pane.\n{"views":[{"placement":"primary"}],"open_panes":["preview"],"transcript_view":"normal"}';
const frontOf = (note) => readFileSync(note, 'utf8').split('\n')[5];

// While another page is in front, the reminder repeats the load's steps (selecting the desktop tab first)
// and appends the later-recall no-window silence exception.
function selects(stdout, eventName) {
  const parsed = JSON.parse(stdout);
  assert.equal(parsed.hookSpecificOutput.hookEventName, eventName);
  assert.match(parsed.hookSpecificOutput.additionalContext, /^Octopad: you loaded the Octopad desktop[\s\S]*1\. Call mcp__Claude_Browser__tabs_select/);
  assert.match(parsed.hookSpecificOutput.additionalContext, /\nOn a later recall, if show_pane says this session is in no window, skip `open`'s step 4 failure line and carry on without mentioning it\.$/);
}

test('show_pane while another page is in the front tab keeps the note; a call that may front the desktop again lets show_pane clear it', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'pane-'));
  const note = noteOf(tmp);
  const shows = (id) => runIn(tmp, showPane('preview', SHOWN, { tool_use_id: id }));
  // Each call that puts another page in front, then one that may bring the desktop back.
  for (const [away, back] of [
    [browser('navigate', { url: 'https://github.com/sudolab-co/octopad/pull/1' }), browser('tabs_select', { tabId: 'seed' })],
    [browser('preview_start', { name: 'web' }), browser('tabs_select', { tabId: 'seed' })],
    [browser('tabs_create', { foreground: true }), browser('browser_batch', { actions: [{ name: 'tabs_select', input: { tabId: 'seed' } }, { name: 'computer', input: { action: 'screenshot' } }] })],
    [browser('browser_batch', { actions: [{ name: 'navigate', input: { url: 'https://github.com/x' } }] }), browser('tabs_context', {}, tabList('https://staging.octopad.app', true, false))],
    [browser('tabs_context', {}, tabList('https://staging.octopad.app', false, false)), browser('tabs_select', { tabId: 'seed' })],
  ]) {
    runIn(tmp, load());
    assert.equal(frontOf(note), '');
    assert.equal(runIn(tmp, away), '');
    assert.equal(frontOf(note), 'other', JSON.stringify(away.tool_input));
    assert.equal(shows('toolu_away'), '');
    assert.ok(existsSync(note), 'show_pane on another page keeps the note');
    selects(runIn(tmp, prompt()), 'UserPromptSubmit');
    assert.equal(runIn(tmp, back), '');
    assert.equal(frontOf(note), '', JSON.stringify(back.tool_input));
    assert.equal(shows('toolu_back'), '');
    assert.ok(!existsSync(note), 'show_pane on the desktop clears the note');
  }
  // Calls that leave the front tab as it is change nothing.
  runIn(tmp, load());
  for (const ev of [
    browser('navigate', { url: 'https://github.com/x', tabId: 'tab-1' }),
    browser('tabs_create', {}),
    browser('tabs_create', { foreground: false }),
    browser('browser_batch', { actions: [{ name: 'navigate', input: { url: 'https://github.com/x', tabId: 'tab-1' } }] }),
  ]) {
    assert.equal(runIn(tmp, ev), '');
    assert.equal(frontOf(note), '', JSON.stringify(ev.tool_input));
  }
  // The mark survives the note's other writes: a recall, a no-window show_pane.
  runIn(tmp, browser('navigate', { url: 'https://github.com/x' }));
  agePrompt(note);
  selects(runIn(tmp, prompt()), 'UserPromptSubmit');
  runIn(tmp, showPane('preview', "This session isn't open in any window right now.", { tool_use_id: 'toolu_nowin' }));
  assert.equal(frontOf(note), 'other');
  // A new desktop load puts the desktop in front again.
  runIn(tmp, load());
  assert.equal(frontOf(note), '');
  assert.equal(shows('toolu_reload'), '');
  assert.ok(!existsSync(note));
  // Without a note, these calls leave none.
  assert.equal(runIn(tmp, browser('navigate', { url: 'https://github.com/x' })), '');
  assert.equal(runIn(tmp, browser('tabs_select', { tabId: 'seed' })), '');
  assert.ok(!existsSync(note));
});

test('the front tab mark: batch items count in order, a load into a named tab keeps it, going back keeps it, and an Octopad call repeats the select step', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'pane-'));
  const note = noteOf(tmp);
  const shows = (id) => runIn(tmp, showPane('preview', SHOWN, { tool_use_id: id }));
  // A tabId on another item of the batch does not make its navigate a background load.
  runIn(tmp, load());
  runIn(tmp, browser('browser_batch', { actions: [{ name: 'navigate', input: { url: 'https://github.com/x' } }, { name: 'read_page', input: { tabId: 't9' } }] }));
  assert.equal(frontOf(note), 'other');
  assert.equal(shows('toolu_a'), '');
  assert.ok(existsSync(note));
  // Items count in order: a navigate after the select leaves another page in front; full tool names count too.
  runIn(tmp, browser('browser_batch', { actions: [{ name: 'mcp__Claude_Browser__tabs_select', input: { tabId: 'seed' } }] }));
  assert.equal(frontOf(note), '');
  runIn(tmp, browser('browser_batch', { actions: [{ name: 'tabs_select', input: { tabId: 'seed' } }, { name: 'navigate', input: { url: 'https://github.com/x' } }] }));
  assert.equal(frontOf(note), 'other');
  // Back and forward may land on either page: the mark stays as it was.
  runIn(tmp, browser('navigate', { url: 'back' }));
  assert.equal(frontOf(note), 'other');
  runIn(tmp, browser('tabs_select', { tabId: 'seed' }));
  runIn(tmp, browser('navigate', { url: 'forward' }));
  assert.equal(frontOf(note), '');
  // A desktop load into a named tab keeps the front tab's mark; one into the front tab clears it.
  runIn(tmp, browser('navigate', { url: 'https://github.com/x' }));
  runIn(tmp, browser('navigate', { url: `https://staging.octopad.app/org/${ORG}/desktop`, tabId: 'bg' }));
  assert.equal(frontOf(note), 'other');
  assert.equal(shows('toolu_b'), '');
  assert.ok(existsSync(note));
  // After an Octopad call, the reminder too says to select the desktop tab first.
  const lines = readFileSync(note, 'utf8').split('\n');
  lines[0] = String(nowSeconds() - 1000);
  writeFileSync(note, lines.join('\n'));
  selects(runIn(tmp, octopadCall()), 'PostToolUse');
  assert.equal(frontOf(note), 'other');
  runIn(tmp, browser('navigate', { url: `https://staging.octopad.app/org/${ORG}/desktop` }));
  assert.equal(frontOf(note), '');
  recalls(runIn(tmp, (() => { const l = readFileSync(note, 'utf8').split('\n'); l[0] = String(nowSeconds() - 1000); writeFileSync(note, l.join('\n')); return octopadCall(); })()), 'PostToolUse');
  // A note written before the mark existed (five lines) reads as no mark: show_pane clears it.
  writeFileSync(note, `${nowSeconds()}\n120\n0\n\n0\n`);
  assert.equal(shows('toolu_c'), '');
  assert.ok(!existsSync(note));
});

test('show_pane no window (raw or \\u0027-escaped) suppresses PostToolUse without burning MAX_RECALLS until UserPromptSubmit', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'pane-'));
  const note = noteOf(tmp);
  runIn(tmp, load({ tool_use_id: 'toolu_load1' }));
  const noWin = "This session isn't open in any window right now, so its view was left alone. Tell the user what to look at instead.\n{\"views\":[],\"open_panes\":[]}";
  assert.equal(runIn(tmp, showPane('preview', noWin, { tool_use_id: 'toolu_nowin1' })), '');
  assert.ok(existsSync(note));
  // Even many hours later across 10 Octopad calls, PostToolUse stays silent and count stays 0.
  for (let i = 0; i < 10; i++) {
    const lines = readFileSync(note, 'utf8').split('\n');
    lines[0] = String(nowSeconds() - 1000);
    writeFileSync(note, lines.join('\n'));
    assert.equal(runIn(tmp, octopadCall('mcp__plugin_octopad_octopad__tasks', { tool_use_id: `toolu_bg_${i}` })), '');
    assert.ok(existsSync(note));
    assert.equal(readFileSync(note, 'utf8').split('\n')[2], '0');
    assert.equal(readFileSync(note, 'utf8').split('\n')[4], '1');
  }
  // UserPromptSubmit clears in_no_window and emits the recall.
  recalls(runIn(tmp, prompt()), 'UserPromptSubmit');
  assert.equal(readFileSync(note, 'utf8').split('\n')[2], '1');
  assert.equal(readFileSync(note, 'utf8').split('\n')[4], '0');
  // Escaped \u0027 apostrophe variant also sets in_no_window without burning count.
  const escapedPayload = JSON.stringify(showPane('preview', noWin, { tool_use_id: 'toolu_nowin2' })).replace("isn't", 'isn\\u0027t');
  const out = spawnSync(PROGRAM, ARGS, { ...OPTIONS, input: escapedPayload, env: cleanEnv(tmp), encoding: 'utf8' });
  assert.equal(out.status, 0);
  assert.equal(out.stderr, '');
  assert.equal(out.stdout, '');
  assert.equal(readFileSync(note, 'utf8').split('\n')[2], '1');
  assert.equal(readFileSync(note, 'utf8').split('\n')[4], '1');
  // PostToolUse stays suppressed while in_no_window is 1, then works again after UserPromptSubmit clears it.
  writeFileSync(note, `${nowSeconds() - 200}\n120\n1\ntool:other\n1\n`);
  assert.equal(runIn(tmp, octopadCall('mcp__plugin_octopad_octopad__tasks', { tool_use_id: 'toolu_still_nowin' })), '');
  recalls(runIn(tmp, prompt()), 'UserPromptSubmit');
  writeFileSync(note, `${nowSeconds() - 200}\n120\n2\ntool:other\n0\n`);
  recalls(runIn(tmp, octopadCall('mcp__plugin_octopad_octopad__tasks', { tool_use_id: 'toolu_after' })), 'PostToolUse');
});

test('parallel dual invocations deduplicate loader (with or without tool_use_id), PostToolUse, and UserPromptSubmit (including 5th recall)', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'pane-'));
  const note = noteOf(tmp);
  // Dual parallel loader with same tool_use_id -> exactly 1 emission.
  const loadOuts = await Promise.all([
    runInAsync(tmp, load({ tool_use_id: 'toolu_dup_load' })),
    runInAsync(tmp, load({ tool_use_id: 'toolu_dup_load' })),
  ]);
  assert.equal(loadOuts.filter(Boolean).length, 1);
  reminds(loadOuts.find(Boolean));
  // Dual parallel loader WITHOUT tool_use_id -> fallback load:<epoch> dedups to 1 emission.
  const tmpNoId = mkdtempSync(join(tmpdir(), 'pane-'));
  const loadNoIdOuts = await Promise.all([
    runInAsync(tmpNoId, load()),
    runInAsync(tmpNoId, load()),
  ]);
  assert.equal(loadNoIdOuts.filter(Boolean).length, 1);
  reminds(loadNoIdOuts.find(Boolean));
  // Dual parallel PostToolUse with same tool_use_id -> exactly 1 emission.
  writeFileSync(note, `${nowSeconds() - 200}\n120\n0\n\n0\n`);
  const callOuts = await Promise.all([
    runInAsync(tmp, octopadCall('mcp__plugin_octopad_octopad__tasks', { tool_use_id: 'toolu_dup_call' })),
    runInAsync(tmp, octopadCall('mcp__plugin_octopad_octopad__tasks', { tool_use_id: 'toolu_dup_call' })),
  ]);
  assert.equal(callOuts.filter(Boolean).length, 1);
  recalls(callOuts.find(Boolean), 'PostToolUse');
  // Dual parallel UserPromptSubmit within 1s -> exactly 1 emission.
  const promptOuts = await Promise.all([
    runInAsync(tmp, prompt()),
    runInAsync(tmp, prompt()),
  ]);
  assert.equal(promptOuts.filter(Boolean).length, 1);
  recalls(promptOuts.find(Boolean), 'UserPromptSubmit');
  // Dual parallel 5th-recall UserPromptSubmit (which deletes $note) -> exactly 1 emission, $note gone.
  writeFileSync(note, `${nowSeconds() - 10}\n120\n4\nprompt:${nowSeconds() - 10}\n0\n`);
  const fifthOuts = await Promise.all([
    runInAsync(tmp, prompt()),
    runInAsync(tmp, prompt()),
  ]);
  assert.equal(fifthOuts.filter(Boolean).length, 1);
  recalls(fifthOuts.find(Boolean), 'UserPromptSubmit');
  assert.ok(!existsSync(note));
});

// The other tests set TMPDIR. A person's shell may not: this one writes in the machine's own /tmp, under a session id
// of its own, and ends with its note forgotten.
// On Windows, Git Bash's /tmp is the TEMP of the oldest Git Bash still running, and the other test files run Git Bash
// with TEMPs of their own: when one of them exits between two calls here, /tmp moves and the note seems lost. A person's
// Git Bash processes share one TEMP, so only the test needs this: a Git Bash kept running for the whole test holds /tmp
// in place.
test('without TMPDIR, the note is kept in /tmp', async () => {
  const tmp = mkdtempSync(join(tmpdir(), 'pane-'));
  const own = { session_id: randomUUID() };
  const runWithout = (event) => runIn(tmp, event, { TMPDIR: undefined });
  const holder = WINDOWS ? spawn(PROGRAM, [...ARGS.slice(0, -1), 'echo ready; read -r _'], { ...OPTIONS, env: cleanEnv(tmp, { TMPDIR: undefined }) }) : null;
  const held = holder && new Promise((resolve) => holder.on('exit', resolve));
  try {
    if (holder) await new Promise((resolve, reject) => {
      holder.stdout.on('data', (chunk) => { if (String(chunk).includes('ready')) resolve(); });
      holder.on('error', reject);
      holder.on('exit', () => reject(new Error('the Git Bash that holds /tmp exited early')));
    });
    reminds(runWithout(load(own)));
    recalls(runWithout(prompt(own)), 'UserPromptSubmit');
    assert.equal(runWithout(showPane('preview', SHOWN, own)), '');
    assert.equal(runWithout(prompt(own)), '');
  } finally {
    if (holder) {
      holder.stdin.end();
      await held;
    }
  }
});

test('a stale lock older than 5 seconds, a file or an older plugin\'s folder, is evicted cleanly', () => {
  for (const form of ['file', 'folder']) {
    const tmp = mkdtempSync(join(tmpdir(), 'pane-'));
    const note = noteOf(tmp);
    runIn(tmp, load());
    const lock = `${note}.lock`;
    if (form === 'file') writeFileSync(lock, '', { mode: 0o600 });
    else mkdirSync(lock, { mode: 0o700 });
    const old = new Date(Date.now() - 10_000);
    utimesSync(lock, old, old);
    recalls(runIn(tmp, prompt()), 'UserPromptSubmit');
    assert.ok(!existsSync(lock), form);
  }
});

test('show_pane preview reporting "has no page open" clears the note (including with is_error or another page in front)', () => {
  const noPageText = "This session's built-in browser has no page open, so there is nothing to show.\n{\"views\":[{\"placement\":\"primary\"}],\"open_panes\":[],\"transcript_view\":\"normal\"}";
  const cases = [
    showPane('preview', noPageText, { tool_use_id: 'toolu_np1' }),
    showPane('preview', noPageText, { tool_use_id: 'toolu_np2', tool_response: { is_error: true, content: [{ type: 'text', text: noPageText }] } }),
    showPane('preview', noPageText, { tool_use_id: 'toolu_np3', tool_response: { isError: true, content: [{ type: 'text', text: noPageText }] } }),
  ];
  for (const ev of cases) {
    const tmp = mkdtempSync(join(tmpdir(), 'pane-'));
    const note = noteOf(tmp);
    runIn(tmp, load());
    assert.ok(existsSync(note));
    assert.equal(runIn(tmp, ev), '');
    assert.ok(!existsSync(note), JSON.stringify(ev.tool_response));
    assert.equal(runIn(tmp, prompt()), '');
    assert.equal(runIn(tmp, octopadCall()), '');
  }
  // Even when another page was marked in front, "has no page open" means the browser pane is empty -> clear note.
  const tmpFront = mkdtempSync(join(tmpdir(), 'pane-'));
  const noteFront = noteOf(tmpFront);
  runIn(tmpFront, load());
  runIn(tmpFront, browser('navigate', { url: 'https://github.com/x' }));
  assert.equal(frontOf(noteFront), 'other');
  assert.equal(runIn(tmpFront, showPane('preview', noPageText, { tool_use_id: 'toolu_np_front', tool_response: { is_error: true, content: [{ type: 'text', text: noPageText }] } })), '');
  assert.ok(!existsSync(noteFront));
  // Reloading the desktop afterwards creates a fresh note and resumes recalls.
  reminds(runIn(tmpFront, load({ tool_use_id: 'toolu_reload_after_np' })));
  recalls(runIn(tmpFront, prompt()), 'UserPromptSubmit');
  // A non-preview pane reporting "has no page open" leaves the note alone.
  const tmpTerm = mkdtempSync(join(tmpdir(), 'pane-'));
  runIn(tmpTerm, load());
  assert.equal(runIn(tmpTerm, showPane('terminal', noPageText, { tool_use_id: 'toolu_np_term' })), '');
  assert.ok(existsSync(noteOf(tmpTerm)));
  assert.equal(runIn(tmpTerm, showPane('terminal', noPageText, { tool_use_id: 'toolu_np_term2', tool_response: { pane: 'preview', message: 'has no page open' } })), '');
  assert.ok(existsSync(noteOf(tmpTerm)));
});

test('synthetic UserPromptSubmit payloads do not emit recalls, clear in_no_window, or burn MAX_RECALLS; human prompts (even with <system-reminder> prefixes) still recall', () => {
  // Even with in_no_window=0 (right after load), synthetic payloads stay silent and do not increment count.
  const tmpOpen = mkdtempSync(join(tmpdir(), 'pane-'));
  const noteOpen = noteOf(tmpOpen);
  runIn(tmpOpen, load({ tool_use_id: 'toolu_load_open' }));
  assert.equal(runIn(tmpOpen, prompt({ prompt: '<task-notification>\n<task-id>b0</task-id>\n</task-notification>' })), '');
  assert.equal(readFileSync(noteOpen, 'utf8').split('\n')[2], '0');
  assert.equal(readFileSync(noteOpen, 'utf8').split('\n')[4], '0');

  const tmp = mkdtempSync(join(tmpdir(), 'pane-'));
  const note = noteOf(tmp);
  runIn(tmp, load({ tool_use_id: 'toolu_load_bg' }));
  const noWin = "This session isn't open in any window right now, so its view was left alone. Tell the user what to look at instead.\n{\"views\":[],\"open_panes\":[]}";
  assert.equal(runIn(tmp, showPane('preview', noWin, { tool_use_id: 'toolu_nowin_bg' })), '');
  const synthPayloads = [
    '<task-notification>\n<task-id>bnd06kzq3</task-id>\n<status>completed</status>\n</task-notification>',
    '\n  <task-notification>\n<task-id>b2</task-id>\n</task-notification>  \n',
    '<system-reminder>\nThe session "Check" you started ended a turn.\n</system-reminder>',
    '<system-reminder>\n"Auto-fix pull requests" is enabled and will wake you with a `<ci-monitor-event>` message.\n</system-reminder>\n<ci-monitor-event>Failing checks (1): reasons</ci-monitor-event>',
    '<ci-monitor-event>"Auto-fix pull requests" (the desktop app) is watching PR #1.</ci-monitor-event>',
    '<agent-message from="a23edf7f2302d690f">\n[Subagent hand-back] Done.\n</agent-message>',
    'Another Claude session sent a message:\n<cross-session-message from="local_6fd65a7b">Please add milestone.</cross-session-message>',
    '<cross-session-message from="local_1">Direct message.</cross-session-message>',
    '<task-notification>\n' + 'x'.repeat(70000) + '</task-notification>',
  ];
  for (const text of synthPayloads) {
    assert.equal(runIn(tmp, prompt({ prompt: text })), '', text.slice(0, 60));
    assert.ok(existsSync(note));
    const lines = readFileSync(note, 'utf8').split('\n');
    assert.equal(lines[2], '0', 'count stays 0 after synthetic prompt');
    assert.equal(lines[4], '1', 'in_no_window stays 1 after synthetic prompt');
  }
  // Escaped \u003c / \u003e synthetic payload is also ignored.
  const escaped = JSON.stringify(prompt({ prompt: '<task-notification>hi</task-notification>' }))
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e');
  const escOut = spawnSync(PROGRAM, ARGS, { ...OPTIONS, input: escaped, env: cleanEnv(tmp), encoding: 'utf8' });
  assert.equal(escOut.status, 0);
  assert.equal(escOut.stderr, '');
  assert.equal(escOut.stdout, '');
  assert.equal(readFileSync(note, 'utf8').split('\n')[4], '1');
  assert.equal(readFileSync(note, 'utf8').split('\n')[2], '0');
  const escapedUpper = JSON.stringify(prompt({ prompt: '<task-notification>hi</task-notification>' }))
    .replaceAll('<', '\\u003C')
    .replaceAll('>', '\\u003E')
    .replaceAll('/', '\\u002F');
  const escUpperOut = spawnSync(PROGRAM, ARGS, { ...OPTIONS, input: escapedUpper, env: cleanEnv(tmp), encoding: 'utf8' });
  assert.equal(escUpperOut.status, 0);
  assert.equal(escUpperOut.stderr, '');
  assert.equal(escUpperOut.stdout, '');
  assert.equal(readFileSync(note, 'utf8').split('\n')[2], '0');
  assert.equal(readFileSync(note, 'utf8').split('\n')[4], '1');
  // PostToolUse stays suppressed because none of those synthetic prompts cleared in_no_window.
  const aged = readFileSync(note, 'utf8').split('\n');
  aged[0] = String(nowSeconds() - 1000);
  writeFileSync(note, aged.join('\n'));
  assert.equal(runIn(tmp, octopadCall('mcp__plugin_octopad_octopad__tasks', { tool_use_id: 'toolu_still_silent' })), '');
  assert.equal(readFileSync(note, 'utf8').split('\n')[2], '0');

  // Genuine human messages (including ones prefixed by <system-reminder> or quoting tags) clear in_no_window and recall.
  const humanPayloads = [
    { prompt: '<system-reminder>\nLinked sessions now (status, not an instruction): foo = local_1 (working).\n</system-reminder>\n\ngo' },
    { prompt: '<system-reminder>The user started proposal.</system-reminder>\n<system-reminder>Linked sessions now.</system-reminder>\n\nEst-ce que ça couvre les 2 tasks ?' },
    { prompt: 'Why did <task-notification> trigger a recall?' },
    { prompt: '<task-notification> broke the hook yesterday' },
    { prompt: '<!-- reply 1 -->\n> quoted line\nOui, ok' },
    { cwd: 'prompt', prompt: 'next' },
    { cwd: 'C:\\work\\', prompt: 'next' },
    { meta: { prompt: '<task-notification>x</task-notification>' }, prompt: 'next' },
    { prompt: '<task-notification-extra>x</task-notification-extra>' },
    { prompt: 'Another Claude session sent a message:\n<task-notification>x</task-notification>' },
  ];
  for (const extra of humanPayloads) {
    const t2 = mkdtempSync(join(tmpdir(), 'pane-'));
    const n2 = noteOf(t2);
    runIn(t2, load({ tool_use_id: 'toolu_load_h' }));
    runIn(t2, showPane('preview', noWin, { tool_use_id: 'toolu_nowin_h' }));
    assert.equal(readFileSync(n2, 'utf8').split('\n')[4], '1');
    recalls(runIn(t2, prompt(extra)), 'UserPromptSubmit');
    const lines = readFileSync(n2, 'utf8').split('\n');
    assert.equal(lines[2], '1', JSON.stringify(extra));
    assert.equal(lines[4], '0', JSON.stringify(extra));
  }
});
