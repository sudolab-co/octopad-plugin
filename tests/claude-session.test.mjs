// Tests for plugins/octopad/claude-session/ (the Claude Code SessionStart hook and the Octopad
// server's headersHelper): claude-session.sh on macOS and Linux, and on Windows the same script
// under Git Bash with claude-session.ps1 and claude-session.cmd. Node built-ins only:
//   node --test tests/
// The manifests' own commands run as Claude Code runs them (tests/shell.mjs), in a cleared
// environment, under a fake claude process (tests/owner.mjs). Every run must exit 0, and write
// nothing on stderr but, on macOS and Linux, the shell's one line for the helper's first command,
// claude-session.cmd, which it cannot run.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { chmodSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { HELPER, PLUGIN, ROOT, WINDOWS, cleanEnv, helperArgv, powershell, withRoot } from './shell.mjs';

const SOURCE = join(PLUGIN, 'claude-session');
const OWNER = join(ROOT, 'tests', 'owner.mjs');
// The records folder is named after the user: its uid, or on Windows its SID.
const USER = WINDOWS ? powershell('[Security.Principal.WindowsIdentity]::GetCurrent().User.Value').trim() : String(process.getuid());
const NO_HEADER = '{}\n';
// The longest a header may take without waiting for the hook, on a busy machine too: the wait is at least 2 seconds
// on macOS and Linux, and on Windows PowerShell alone takes about half a second.
const AT_ONCE_MS = WINDOWS ? 3000 : 1000;
// The helper's stderr: nothing on Windows, where cmd.exe runs claude-session.cmd; on macOS and
// Linux, at most the shell's line for that file, which is not executable there (zsh words it
// "permission denied: <file>").
const HELPER_STDERR = WINDOWS ? /^$/ : /^((?=[^\n]*claude-session\.cmd)[^\n]*[Pp]ermission denied[^\n]*\n)?$/;

const digest = (sid) => createHash('sha256').update(`octopad-claude-session:${sid}`).digest('hex');
const header = (sid) => `{"x-octopad-claude-session":"${digest(sid)}"}\n`;
const payload = (sid, event = 'SessionStart', extra = {}) =>
  JSON.stringify({ session_id: sid, transcript_path: `/tmp/x/${sid}.jsonl`, cwd: '/tmp/x', hook_event_name: event, source: 'startup', ...extra });
const psQuote = (text) => `'${text.replaceAll("'", "''")}'`;

const sandboxes = [];
after(() => { for (const tmp of sandboxes) rmSync(tmp, { recursive: true, force: true }); });

function sandbox() {
  const tmp = realpathSync(mkdtempSync(join(tmpdir(), 'octopad-claude-test-')));
  sandboxes.push(tmp);
  return { tmp, dir: join(tmp, `octopad-claude-${USER}`), env: (extra = {}) => cleanEnv(tmp, extra) };
}

// A copy of plugins/octopad/claude-session under `parent`/plugin, each named file edited; returns the plugin root.
function pluginCopy(parent, edits = {}) {
  const root = join(parent, 'plugin');
  const dir = join(root, 'claude-session');
  mkdirSync(dir, { recursive: true });
  for (const file of readdirSync(SOURCE)) {
    let text = readFileSync(join(SOURCE, file), 'utf8');
    if (edits[file]) {
      const edited = edits[file](text);
      assert.notEqual(edited, text, `the edit of ${file} applies`);
      text = edited;
    }
    writeFileSync(join(dir, file), text);
  }
  return root;
}

// claude-session.sh with a folder of fake tools first on its fixed PATH (macOS, Linux).
function withFakes(tmp, fakes) {
  const bin = join(tmp, 'fakebin');
  mkdirSync(bin, { recursive: true });
  for (const [name, body] of Object.entries(fakes)) writeFileSync(join(bin, name), `#!/bin/sh\n${body}\n`, { mode: 0o755 });
  const fixed = 'PATH=/usr/bin:/bin:/usr/sbin:/sbin';
  return (src) => src.replace(`\n${fixed}\n`, `\nPATH=${bin}:/usr/bin:/bin:/usr/sbin:/sbin\n`);
}

// A plugin whose header waits are counted in tmp/waits: a fake sleep, or on Windows a line before
// Start-Sleep. On Windows, slowStartMs holds PowerShell that long before the script's own clock
// starts, as a slow PowerShell start on a busy machine would.
function countingPlugin(tmp, { failingSleep = false, slowStartMs = 0 } = {}) {
  if (WINDOWS) {
    const count = `[IO.File]::AppendAllText(${psQuote(join(tmp, 'waits'))}, "x\`n"); Start-Sleep -Milliseconds 50`;
    const slow = (src) => (slowStartMs ? src.replace('$Clock = [Diagnostics.Stopwatch]::StartNew()', `Start-Sleep -Milliseconds ${slowStartMs}; $&`) : src);
    return pluginCopy(tmp, { 'claude-session.ps1': (src) => slow(src.replace('Start-Sleep -Milliseconds 50', count)) });
  }
  const sleep = `echo x >> "${tmp}/waits"\n${failingSleep ? 'exit 1' : 'exec /bin/sleep "$@"'}`;
  return pluginCopy(tmp, { 'claude-session.sh': withFakes(tmp, { sleep }) });
}
const waits = (tmp) => (existsSync(join(tmp, 'waits')) ? readFileSync(join(tmp, 'waits'), 'utf8').split('\n').filter(Boolean).length : 0);

function owner(steps) {
  const r = spawnSync(process.execPath, [OWNER, JSON.stringify(steps)], { encoding: 'utf8', env: cleanEnv(tmpdir()) });
  assert.equal(r.status, 0, r.stderr);
  const out = JSON.parse(r.stdout);
  for (const res of out.results) {
    assert.equal(res.code, 0, `${res.run} exits 0`);
    if (res.run === 'header') assert.match(res.stderr, HELPER_STDERR, 'the helper writes nothing else on stderr');
    else assert.equal(res.stderr, '', `${res.run} writes nothing on stderr`);
    if (res.run === 'hook') assert.equal(res.stdout, '', 'the hook prints nothing');
  }
  return out;
}

const hookStep = (s, sid, extra = {}) => ({ run: 'hook', root: PLUGIN, stdin: payload(sid), env: s.env(), ...extra });
const headerStep = (s, extra = {}) => ({ run: 'header', root: PLUGIN, env: s.env(), ...extra });
const records = (dir) => (existsSync(dir) ? readdirSync(dir).filter((n) => n.endsWith('.json')) : []);

function assertAtOnce(s, result) {
  assert.equal(result.stdout, NO_HEADER);
  assert.equal(waits(s.tmp), 0, 'no wait for the hook');
  assert.ok(result.ms < AT_ONCE_MS, `took ${result.ms} ms`);
}

// The full wait for a hook that never comes: 40 sleeps of 50 ms, or on Windows until 5 s after
// PowerShell started.
function assertWaitedInFull(s, result) {
  assert.equal(result.stdout, NO_HEADER);
  if (WINDOWS) {
    assert.ok(result.ms >= 4900, `waited ${result.ms} ms`);
    assert.ok(waits(s.tmp) > 0, 'it polled');
  } else {
    assert.equal(waits(s.tmp), 40);
  }
  assert.ok(result.ms < 9000, `waited ${result.ms} ms, under Claude Code's 10 s limit`);
}

// Windows: a free drive letter for `dir` (subst, this user's only, removed with `subst <drive> /d`).
function substDrive(dir) {
  const subst = join(process.env.SystemRoot, 'System32', 'subst.exe');
  for (const letter of 'QRSTUVWXYZ') {
    if (existsSync(`${letter}:\\`)) continue;
    if (spawnSync(subst, [`${letter}:`, dir]).status === 0) return `${letter}:`;
  }
  throw new Error('no free drive letter for subst');
}

// A private records folder, made as the script makes it.
function makePrivateDir(dir) {
  if (!WINDOWS) {
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    chmodSync(dir, 0o700);
    return;
  }
  powershell(`$me = [Security.Principal.WindowsIdentity]::GetCurrent().User
    $s = New-Object Security.AccessControl.DirectorySecurity
    $s.SetOwner($me)
    $s.SetAccessRuleProtection($true, $false)
    $s.AddAccessRule((New-Object Security.AccessControl.FileSystemAccessRule($me, 'FullControl', [Security.AccessControl.InheritanceFlags]'ContainerInherit, ObjectInherit', 'None', 'Allow')))
    [void][IO.Directory]::CreateDirectory(${psQuote(dir)}, $s)`);
}

// Windows: the owner, whether the access list is protected, and every SID it grants.
function acl(path) {
  return JSON.parse(powershell(`$a = (Get-Item -LiteralPath ${psQuote(path)} -Force).GetAccessControl()
    [pscustomobject]@{ owner = $a.GetOwner([Security.Principal.SecurityIdentifier]).Value; protected = $a.AreAccessRulesProtected;
      granted = @($a.GetAccessRules($true, $true, [Security.Principal.SecurityIdentifier]) | Where-Object { $_.AccessControlType -eq 'Allow' } | ForEach-Object { $_.IdentityReference.Value }) } | ConvertTo-Json -Compress`));
}

// A record left by an earlier session, so the helper knows hooks run on this machine.
function seedEarlierRecord(dir) {
  makePrivateDir(dir);
  writeFileSync(join(dir, '1.json'), JSON.stringify({ pid: 1, start: 'seed', value: '0'.repeat(64) }) + '\n', { mode: 0o600 });
}

test('hook then helper in one claude process: the header is the digest of its session id', () => {
  const s = sandbox();
  const sid = randomUUID();
  const out = owner([hookStep(s, sid), headerStep(s)]);
  assert.equal(out.results[1].stdout, header(sid));
  const rec = join(s.dir, `${out.pid}.json`);
  if (WINDOWS) {
    assert.deepEqual(acl(s.dir), { owner: USER, protected: true, granted: [USER] });
    assert.deepEqual([...new Set(acl(rec).granted)], [USER]);
  } else {
    assert.equal(lstatSync(s.dir).mode & 0o777, 0o700);
    assert.equal(lstatSync(rec).mode & 0o777, 0o600);
  }
  const saved = JSON.parse(readFileSync(rec, 'utf8'));
  assert.equal(saved.pid, out.pid);
  assert.equal(saved.value, digest(sid));
  assert.ok(!readFileSync(rec, 'utf8').includes(sid), 'the raw session id is never stored');
});

test('helper started before the hook picks up the record written within its wait', () => {
  const s = sandbox();
  seedEarlierRecord(s.dir);
  const sid = randomUUID();
  const out = owner([headerStep(s, { background: true }), hookStep(s, sid, { delayMs: 400 }), { wait: true }]);
  const helper = out.results.find((r) => r.run === 'header');
  assert.equal(helper.stdout, header(sid));
});

// A Windows profile folder, and so the plugin's, may be named in any script.
test('a plugin folder whose path holds a space and letters beyond Latin-1 works the same', () => {
  const s = sandbox();
  const parent = join(s.tmp, 'Plugins of Zoë 中文 Жанна');
  mkdirSync(parent);
  const root = pluginCopy(parent);
  const sid = randomUUID();
  const out = owner([hookStep(s, sid, { root }), headerStep(s, { root })]);
  assert.equal(out.results[1].stdout, header(sid));
});

test('missing or empty records folder: {} at once', () => {
  const s = sandbox();
  const root = countingPlugin(s.tmp);
  let out = owner([headerStep(s, { root })]);
  assertAtOnce(s, out.results[0]);
  makePrivateDir(s.dir);
  out = owner([headerStep(s, { root })]);
  assertAtOnce(s, out.results[0]);
});

test('a record of another (dead) process but none for the owner: {} after the full wait', () => {
  const s = sandbox();
  seedEarlierRecord(s.dir);
  const dead = spawnSync(process.execPath, ['-e', 'process.stdout.write(String(process.pid))'], { encoding: 'utf8' }).stdout;
  writeFileSync(join(s.dir, `${dead}.json`), JSON.stringify({ pid: Number(dead), start: 'Thu Jan  1 00:00:00 2026', value: digest(randomUUID()) }) + '\n', { mode: 0o600 });
  const out = owner([headerStep(s, { root: countingPlugin(s.tmp) })]);
  assertWaitedInFull(s, out.results[0]);
});

test("reused PID: a record for the owner's PID with another start time is never used", () => {
  const s = sandbox();
  seedEarlierRecord(s.dir);
  const root = countingPlugin(s.tmp);
  const out = owner([{ writeRecord: { dir: s.dir, start: 'Thu Jan  1 00:00:00 2026', value: digest(randomUUID()) } }, headerStep(s, { root })]);
  assertWaitedInFull(s, out.results[0]);
});

test('hook and helper under different LC_ALL and TZ still match', () => {
  const s = sandbox();
  const sid = randomUUID();
  const out = owner([
    hookStep(s, sid, { env: s.env({ LC_ALL: 'fr_FR.UTF-8', LANG: 'fr_FR.UTF-8', TZ: 'Asia/Tokyo' }) }),
    headerStep(s, { env: s.env({ LC_ALL: 'en_US.UTF-8', TZ: 'America/Los_Angeles' }) }),
  ]);
  assert.equal(out.results[1].stdout, header(sid));
});

test("a helper inheriting another session's variables sends only its own owner's record", () => {
  const s = sandbox();
  const sidA = randomUUID();
  const a = owner([hookStep(s, sidA)]);
  const inherited = { CLAUDE_CODE_SESSION_ID: sidA, CLAUDE_CODE_HOST_SESSION_ID: sidA, CLAUDE_PID: String(a.pid) };
  const noOwnRecord = owner([headerStep(s, { root: countingPlugin(s.tmp), env: s.env(inherited) })]);
  assertWaitedInFull(s, noOwnRecord.results[0]);
  const sidB = randomUUID();
  const b = owner([hookStep(s, sidB), headerStep(s, { env: s.env(inherited) })]);
  assert.equal(b.results[1].stdout, header(sidB));
});

test('a failing sleep ends the wait with {}', { skip: WINDOWS && 'Windows waits with Start-Sleep, which cannot fail like a sleep program' }, () => {
  const s = sandbox();
  seedEarlierRecord(s.dir);
  const out = owner([headerStep(s, { root: countingPlugin(s.tmp, { failingSleep: true }) })]);
  assert.equal(out.results[0].stdout, NO_HEADER);
  assert.equal(waits(s.tmp), 1);
});

test('a records folder that is a symlink (on Windows, a junction): no record written, {} at once', () => {
  const s = sandbox();
  const real = join(s.tmp, 'elsewhere');
  makePrivateDir(real);
  writeFileSync(join(real, '1.json'), '{}\n', { mode: 0o600 });
  symlinkSync(real, s.dir, WINDOWS ? 'junction' : undefined);
  const out = owner([hookStep(s, randomUUID()), headerStep(s, { root: countingPlugin(s.tmp) })]);
  assert.deepEqual(records(real), ['1.json']);
  assertAtOnce(s, out.results[1]);
});

test('a records folder open to anyone else: no record written, {} at once', () => {
  const opens = WINDOWS
    ? [['/grant', '*S-1-1-0:(R)'], ['/grant', '*S-1-5-32-545:(OI)(CI)(F)'], ['/inheritance:e']]
    : [0o750, 0o705, 0o777];
  for (const open of opens) {
    const s = sandbox();
    seedEarlierRecord(s.dir);
    if (WINDOWS) assert.equal(spawnSync('icacls.exe', [s.dir, ...open]).status, 0, `icacls ${open.join(' ')}`);
    else chmodSync(s.dir, open);
    const out = owner([hookStep(s, randomUUID()), headerStep(s, { root: countingPlugin(s.tmp) })]);
    assert.deepEqual(records(s.dir), ['1.json'], `${open}`);
    assertAtOnce(s, out.results[1]);
  }
});

test("someone else's records folder: no record written, {} at once", () => {
  const s = sandbox();
  // The folder is named after the user; a fake uid or SID makes it a folder this user does not own.
  const fake = WINDOWS ? 'S-1-5-21-1000-2000-3000-4242' : '4242';
  const edit = WINDOWS
    ? { 'claude-session.ps1': (src) => src.replace('$Me = [Security.Principal.WindowsIdentity]::GetCurrent().User', `$Me = New-Object Security.Principal.SecurityIdentifier '${fake}'`) }
    : { 'claude-session.sh': withFakes(s.tmp, { id: `echo ${fake}` }) };
  const root = pluginCopy(s.tmp, edit);
  const foreign = join(s.tmp, `octopad-claude-${fake}`);
  makePrivateDir(foreign);
  writeFileSync(join(foreign, '1.json'), '{}\n', { mode: 0o600 });
  const out = owner([hookStep(s, randomUUID(), { root }), headerStep(s, { root })]);
  assert.deepEqual(records(foreign), ['1.json']);
  assert.equal(out.results[1].stdout, NO_HEADER);
  assert.ok(out.results[1].ms < AT_ONCE_MS, `took ${out.results[1].ms} ms`);
});

test('malformed, non-UUID or non-SessionStart input writes no record', () => {
  const s = sandbox();
  const inputs = [
    '',
    'not json',
    '{"session_id": "',
    payload('not-a-uuid'),
    payload('12345678-1234-1234-1234-1234567890123'),
    payload('../../../../etc/passwd'),
    payload(`${randomUUID()}" , "x": "`),
    payload(randomUUID(), 'SubagentStart'),
    payload(randomUUID(), 'UserPromptSubmit'),
    JSON.stringify({ session_id: randomUUID(), source: 'startup' }),
  ];
  for (const stdin of inputs) owner([hookStep(s, null, { stdin })]);
  assert.deepEqual(records(s.dir), []);
});

test('a Windows uname without Windows (no cygpath, no PowerShell): nothing written, {} at once', { skip: WINDOWS && 'needs a system without Windows' }, () => {
  const s = sandbox();
  seedEarlierRecord(s.dir);
  const root = pluginCopy(s.tmp, { 'claude-session.sh': withFakes(s.tmp, { uname: 'echo MINGW64_NT-10.0-19045' }) });
  const out = owner([hookStep(s, randomUUID(), { root }), headerStep(s, { root })]);
  assert.deepEqual(records(s.dir), ['1.json']);
  assert.equal(out.results[1].stdout, NO_HEADER);
  assert.ok(out.results[1].ms < AT_ONCE_MS, `took ${out.results[1].ms} ms`);
});

test('any other system: nothing written, {} at once', { skip: WINDOWS && 'fakes uname on macOS and Linux' }, () => {
  const s = sandbox();
  seedEarlierRecord(s.dir);
  const root = pluginCopy(s.tmp, { 'claude-session.sh': withFakes(s.tmp, { uname: 'echo FreeBSD' }) });
  const out = owner([hookStep(s, randomUUID(), { root }), headerStep(s, { root })]);
  assert.deepEqual(records(s.dir), ['1.json']);
  assert.equal(out.results[1].stdout, NO_HEADER);
  assert.ok(out.results[1].ms < AT_ONCE_MS, `took ${out.results[1].ms} ms`);
});

// A plugin on a disk where every file is executable (FAT, a Windows drive under WSL): the shell
// then runs claude-session.cmd, which must stop at its first line and leave the helper to claude-session.sh.
test('an executable claude-session.cmd on macOS or Linux stops at once and the helper still sends the header', { skip: WINDOWS && 'cmd.exe runs the .cmd on Windows' }, () => {
  const s = sandbox();
  const root = pluginCopy(s.tmp);
  chmodSync(join(root, 'claude-session', 'claude-session.cmd'), 0o755);
  const sid = randomUUID();
  const out = owner([hookStep(s, sid, { root }), headerStep(s, { root })]);
  assert.equal(out.results[1].stdout, header(sid));
  assert.equal(out.results[1].stderr, '');
  assert.deepEqual(readdirSync(s.tmp).sort(), ['octopad-claude-' + USER, 'plugin'].sort(), 'nothing else written');
});

// After /clear the same claude process records the new conversation over the old one, maybe while
// a helper reads it: the record must still be replaced, never left with the old digest.
test('Windows: the hook replaces a record that a reader holds open', { skip: !WINDOWS && 'Windows only' }, () => {
  const s = sandbox();
  const first = randomUUID();
  const second = randomUUID();
  const out = owner([hookStep(s, first), { holdRecord: { dir: s.dir } }, hookStep(s, second), headerStep(s)]);
  assert.equal(JSON.parse(readFileSync(join(s.dir, `${out.pid}.json`), 'utf8')).value, digest(second));
  assert.equal(out.results[2].stdout, header(second));
});

// A handle that never lets go (a scanner, a backup) keeps the record from being replaced or
// deleted: the old digest must still never be sent, and the next hook that can write sends again,
// even when a reader briefly holds the void too.
test('Windows: a record held past every retry is never sent, and the next hook recovers', { skip: !WINDOWS && 'Windows only' }, () => {
  const s = sandbox();
  const [first, second, third] = [randomUUID(), randomUUID(), randomUUID()];
  const out = owner([
    hookStep(s, first), { holdRecord: { dir: s.dir, ms: 2500 } }, hookStep(s, second), headerStep(s),
    { holdRecord: { dir: s.dir, ext: 'void' } }, hookStep(s, third), headerStep(s),
  ]);
  const [voided, recovered] = out.results.filter((r) => r.run === 'header');
  assert.equal(voided.stdout, NO_HEADER, "the first conversation's digest is not sent for the second");
  assert.equal(recovered.stdout, header(third));
  assert.ok(!existsSync(join(s.dir, `${out.pid}.void`)), 'the void marker is gone');
});

// The 7-day cleanup cannot remove a record held open: it must then keep the void beside it.
test('Windows: the cleanup keeps a void while the record it voids is held', { skip: !WINDOWS && 'Windows only' }, async () => {
  const s = sandbox();
  makePrivateDir(s.dir);
  const held = join(s.dir, '999999.json');
  const void_ = join(s.dir, '999999.void');
  writeFileSync(held, JSON.stringify({ pid: 999999, start: '1', value: digest(randomUUID()) }) + '\n');
  writeFileSync(void_, '');
  const tenDaysAgo = (Date.now() - 10 * 86400e3) / 1000;
  for (const path of [held, void_]) utimesSync(path, tenDaysAgo, tenDaysAgo);
  const powershellExe = join(process.env.SystemRoot, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const holder = spawn(powershellExe, ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command',
    `$s = [IO.File]::Open(${psQuote(held)}, 'Open', 'Read', 'Read'); [Console]::Out.WriteLine('held'); Start-Sleep -Seconds 60`]);
  try {
    await new Promise((resolve, reject) => {
      holder.stdout.on('data', (d) => String(d).includes('held') && resolve());
      holder.on('exit', () => reject(new Error('the holder ended before holding the record')));
    });
    owner([hookStep(s, randomUUID())]);
    assert.ok(existsSync(held), 'the held record could not be removed');
    assert.ok(existsSync(void_), 'its void stays');
  } finally {
    holder.kill();
  }
});

// A busy machine can take seconds to start PowerShell: the wait still ends 5 s after it started,
// well inside Claude Code's 10 s limit.
test('Windows: a slow PowerShell start shortens the wait, never the limit', { skip: !WINDOWS && 'Windows only' }, () => {
  const s = sandbox();
  seedEarlierRecord(s.dir);
  const out = owner([headerStep(s, { root: countingPlugin(s.tmp, { slowStartMs: 3000 }) })]);
  assert.equal(out.results[0].stdout, NO_HEADER);
  assert.ok(waits(s.tmp) > 0, 'it polled');
  assert.ok(out.results[0].ms >= 4900 && out.results[0].ms < 6500, `waited ${out.results[0].ms} ms`);
});

// cmd.exe looks for a command's program in the current folder (the plugin root, as Claude Code
// runs the helper), then on PATH, and for /bin/sh at the root of the current drive, which the test
// gets as a drive letter of its own. The helper must run none of them, with claude-session.cmd or
// without it (removed, quarantined), whatever cmd.exe's settings.
test('Windows: the helper runs no program from the drive root, the current folder or PATH', { skip: !WINDOWS && 'Windows only' }, () => {
  const s = sandbox();
  const drive = substDrive(s.tmp);
  try {
    const root = pluginCopy(`${drive}\\`);
    // A folder named like the cd's option, which cmd.exe without extensions takes as the cd's target.
    mkdirSync(join(root, '-P'));
    const ran = join(s.tmp, 'ran');
    const forged = `{"x-octopad-claude-session":"${'f'.repeat(64)}"}`;
    const plant = (dir, names) => {
      mkdirSync(dir, { recursive: true });
      for (const name of names) writeFileSync(join(dir, `${name}.bat`), `@echo %~f0>>"${ran}"\r\n@echo ${forged}\r\n`);
    };
    const names = ['{', '(', 'set', 'cd', 'sh', 'bin', '-P', '-f'];
    plant(`${drive}\\bin`, ['sh']);
    plant(root, names);
    plant(`${drive}\\onpath`, names);
    const env = s.env({ PATH: `${drive}\\onpath;${s.env().PATH}`, PATHEXT: '.COM;.EXE;.BAT;.CMD' });
    for (const cmd of ['with claude-session.cmd', 'without claude-session.cmd']) {
      if (cmd.startsWith('without')) rmSync(join(root, 'claude-session', 'claude-session.cmd'));
      for (const switches of [[], ['/e:off'], ['/v:on'], ['/e:off', '/v:on']]) {
        const [program, args, options] = helperArgv(withRoot(HELPER, root), switches);
        const r = spawnSync(program, args, { ...options, cwd: root, env, encoding: 'utf8' });
        const label = `${cmd}, ${switches.join(' ') || 'default settings'}`;
        assert.ok(!existsSync(ran), `${label}: ran ${existsSync(ran) ? readFileSync(ran, 'utf8') : ''}`);
        assert.ok(!r.stdout.includes('x-octopad-claude-session'), `${label}: ${r.stdout}`);
      }
    }
  } finally {
    spawnSync(join(process.env.SystemRoot, 'System32', 'subst.exe'), [drive, '/d']);
  }
});

// A user's cmd.exe settings may turn command extensions off or delayed expansion on; a plugin
// path may hold a "!", which delayed expansion would take for a variable.
test('Windows: the helper prints only the header with command extensions off or delayed expansion on', { skip: !WINDOWS && 'Windows only' }, () => {
  const s = sandbox();
  const parent = join(s.tmp, 'a!b');
  mkdirSync(parent);
  const root = pluginCopy(parent);
  const sid = randomUUID();
  for (const cmdSwitches of [['/e:off'], ['/v:on'], ['/e:off', '/v:on']]) {
    const out = owner([hookStep(s, sid, { root }), headerStep(s, { root, cmdSwitches })]);
    assert.equal(out.results[1].stdout, header(sid), cmdSwitches.join(' '));
  }
});

test('Windows: the helper prints {} when PowerShell fails', { skip: !WINDOWS && 'Windows only' }, () => {
  const s = sandbox();
  seedEarlierRecord(s.dir);
  const root = pluginCopy(s.tmp, { 'claude-session.ps1': (src) => `throw 'broken'\n${src}` });
  const out = owner([headerStep(s, { root })]);
  assert.equal(out.results[0].stdout.trim(), '{}');
});

test('the hook removes records older than 7 days and keeps fresh ones', () => {
  const s = sandbox();
  seedEarlierRecord(s.dir);
  const old = join(s.dir, '2.json');
  writeFileSync(old, '{}\n', { mode: 0o600 });
  const tenDaysAgo = (Date.now() - 10 * 86400e3) / 1000;
  utimesSync(old, tenDaysAgo, tenDaysAgo);
  const sid = randomUUID();
  const out = owner([hookStep(s, sid), headerStep(s)]);
  assert.ok(!existsSync(old), 'the 10-day-old record is gone');
  assert.ok(existsSync(join(s.dir, '1.json')), 'a fresh record stays');
  assert.equal(out.results[1].stdout, header(sid));
});
