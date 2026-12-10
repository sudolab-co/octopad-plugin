// The Codex pull request hook (plugins/octopad/hooks/codex-pr-create.sh): what it prints for a hook input.
// Node built-ins only: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { PLUGIN, WINDOWS } from './shell.mjs';

const SCRIPT = join(PLUGIN, 'hooks', 'codex-pr-create.sh');
const run = (payload) => spawnSync('/bin/sh', [SCRIPT], { input: typeof payload === 'string' ? payload : JSON.stringify(payload), encoding: 'utf8', env: {} });
const bash = (command, extra = {}) => ({ hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command }, ...extra });
const silent = (result) => assert.deepEqual([result.status, result.stdout, result.stderr], [0, '', '']);

test('before gh pr create in the main conversation, it adds the two rules as context and refuses nothing', { skip: WINDOWS }, () => {
  const result = run(bash('gh pr create --title "Fix" --body "Octopad-Task: none: test"'));
  assert.equal(result.status, 0);
  assert.equal(result.stderr, '');
  const out = JSON.parse(result.stdout).hookSpecificOutput;
  assert.deepEqual(Object.keys(out), ['hookEventName', 'additionalContext']);
  assert.equal(out.hookEventName, 'PreToolUse');
  assert.match(out.additionalContext, /^Octopad: if this pull request delivers work tracked in Octopad:\n- .*`Octopad-Task:` line.*\n- .*`pending_review`/);
});

test("it says nothing for any other command, a sub-agent's call, or an input it cannot read", { skip: WINDOWS }, () => {
  silent(run(bash('git push origin HEAD')));
  silent(run(bash('gh pr view 12')));
  silent(run(bash('gh pr create --fill', { agent_id: 'a1b2' })));
  silent(run(''));
  silent(run('{"tool_input":'));
  // An input longer than what it keeps is read to its end: the writer never meets a closed pipe.
  silent(run(bash(`cat > notes.txt <<EOF\n${'x'.repeat(600000)}\nEOF`)));
});
