// Test fixture: a fake claude process. It runs the steps given as JSON in argv[2] with itself
// as the owner (the claude process above the hook's or the helper's shells) and prints one JSON
// result per `hook` or `header` step on stdout. A hook runs the manifest's SessionStart command,
// a header the .mcp.json headersHelper, both as Claude Code runs them (tests/shell.mjs).
//   { "run": "hook" | "header", "root": plugin root, "stdin": string, "env": {...},
//     "delayMs": n, "background": bool }
//   { "writeRecord": { "dir": path, "start": string, "value": string } }
//   { "wait": true }   waits for every background step
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { HELPER, SESSION_HOOK, helperArgv, hookArgv, withRoot } from './shell.mjs';

const steps = JSON.parse(process.argv[2]);
const results = [];
const background = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function run(step) {
  return new Promise((resolve) => {
    const [program, args, options] = step.run === 'hook' ? hookArgv(withRoot(SESSION_HOOK, step.root)) : helperArgv(withRoot(HELPER, step.root));
    const t0 = process.hrtime.bigint();
    const child = spawn(program, args, { ...options, env: step.env, stdio: ['pipe', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => (stdout += d));
    child.stderr.on('data', (d) => (stderr += d));
    child.on('close', (code) => {
      const ms = Number(process.hrtime.bigint() - t0) / 1e6;
      resolve({ run: step.run, code, stdout, stderr, ms });
    });
    child.stdin.end(step.stdin ?? '');
  });
}

for (const step of steps) {
  if (step.writeRecord) {
    const { dir, start, value } = step.writeRecord;
    writeFileSync(join(dir, `${process.pid}.json`), JSON.stringify({ pid: process.pid, start, value }) + '\n', { mode: 0o600 });
    continue;
  }
  if (step.wait) {
    results.push(...(await Promise.all(background.splice(0))));
    continue;
  }
  if (step.delayMs) await sleep(step.delayMs);
  if (step.background) background.push(run(step));
  else results.push(await run(step));
}
results.push(...(await Promise.all(background)));
process.stdout.write(JSON.stringify({ pid: process.pid, results }));
