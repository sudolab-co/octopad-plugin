// Test fixture: a fake claude process. It runs the steps given as JSON in argv[2] with itself
// as the owner (the claude process above the hook's or the helper's shells) and prints one JSON
// result per `hook` or `header` step on stdout. A hook runs the manifest's SessionStart command,
// a header the .mcp.json headersHelper, both as Claude Code runs them (tests/shell.mjs).
//   { "run": "hook" | "header", "root": plugin root, "stdin": string, "env": {...},
//     "delayMs": n, "background": bool, "cmdSwitches": [...] (Windows, a header: added cmd.exe switches) }
//   { "writeRecord": { "dir": path, "start": string, "value": string } }
//   { "holdRecord": { "dir": path, "ms": n, "ext": "json" | "void" } }   Windows: holds this
//       process's record (or its void) open as a reader that shares no deletion, then n ms more
//       (150 by default) after the moment a hook needs it: for the record, when the hook's
//       temporary file appears beside it; for the void, when the hook has replaced the record
//   { "wait": true }   waits for every background step
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { HELPER, SESSION_HOOK, helperArgv, hookArgv, withRoot } from './shell.mjs';

const steps = JSON.parse(process.argv[2]);
const results = [];
const background = [];
const holders = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Resolves once the record is held.
function holdRecord(dir, ms = 150, ext = 'json') {
  const q = (text) => `'${text.replaceAll("'", "''")}'`;
  const needed = ext === 'json'
    ? `Get-ChildItem -LiteralPath ${q(dir)} -Force -Filter '*.tmp'`
    : `(Get-Item -LiteralPath ${q(join(dir, `${process.pid}.json`))} -Force -ErrorAction SilentlyContinue).LastWriteTimeUtc -gt $since`;
  const script = `$s = [IO.File]::Open(${q(join(dir, `${process.pid}.${ext}`))}, 'Open', 'Read', 'Read'); $since = [DateTime]::UtcNow; [Console]::Out.WriteLine('held')
    $end = $since.AddSeconds(20)
    while (-not (${needed}) -and [DateTime]::UtcNow -lt $end) { Start-Sleep -Milliseconds 10 }
    Start-Sleep -Milliseconds ${Number(ms)}; $s.Dispose()`;
  const powershell = join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const child = spawn(powershell, ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command', script], { stdio: ['ignore', 'pipe', 'inherit'] });
  holders.push(new Promise((resolve) => child.on('close', resolve)));
  return new Promise((resolve) => child.stdout.on('data', (d) => String(d).includes('held') && resolve()));
}

function run(step) {
  return new Promise((resolve) => {
    const [program, args, options] = step.run === 'hook' ? hookArgv(withRoot(SESSION_HOOK, step.root)) : helperArgv(withRoot(HELPER, step.root), step.cmdSwitches);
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
    // A run may end before reading its input (a helper that fails closed at once): EPIPE then.
    child.stdin.on('error', () => {});
    child.stdin.end(step.stdin ?? '');
  });
}

for (const step of steps) {
  if (step.writeRecord) {
    const { dir, start, value } = step.writeRecord;
    writeFileSync(join(dir, `${process.pid}.json`), JSON.stringify({ pid: process.pid, start, value }) + '\n', { mode: 0o600 });
    continue;
  }
  if (step.holdRecord) {
    await holdRecord(step.holdRecord.dir, step.holdRecord.ms, step.holdRecord.ext);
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
await Promise.all(holders);
process.stdout.write(JSON.stringify({ pid: process.pid, results }));
