// How Claude Code runs the plugin's command hooks and the Octopad server's headersHelper, for the
// tests. The commands are the manifests' own, with ${CLAUDE_PLUGIN_ROOT} replaced by a plugin root.
//   macOS, Linux: `/bin/sh -c <command>` for both.
//   Windows: a hook through Git Bash (`bash.exe -c <command>`), the helper through cmd.exe
//   (`cmd.exe /d /s /c "<command>"`, as Node's shell option runs it). The Windows tests need Git
//   Bash, as the plugin's hooks do.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const WINDOWS = process.platform === 'win32';
export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const PLUGIN = join(ROOT, 'plugins', 'octopad');

const json = (path) => JSON.parse(readFileSync(path, 'utf8'));
const hooks = json(join(PLUGIN, 'hooks', 'hooks.json')).hooks;
const commandOf = (entries, file) =>
  entries.flatMap((entry) => entry.hooks).find((hook) => hook.type === 'command' && hook.command.includes(file)).command;

export const HELPER = json(join(PLUGIN, '.mcp.json')).mcpServers.octopad.headersHelper;
export const SESSION_HOOK = commandOf(hooks.SessionStart, 'claude-session.sh');
export const DESKTOP_HOOK = commandOf(hooks.PostToolUse, 'desktop-pane.sh');

export const withRoot = (command, root) => command.replaceAll('${CLAUDE_PLUGIN_ROOT}', root);

const SYSTEM_ROOT = process.env.SystemRoot ?? 'C:\\Windows';

// Git Bash's bash.exe, found as Claude Code finds it: CLAUDE_CODE_GIT_BASH_PATH, else beside git.exe.
function gitBash() {
  const candidates = [process.env.CLAUDE_CODE_GIT_BASH_PATH];
  const where = spawnSync(join(SYSTEM_ROOT, 'System32', 'where.exe'), ['git.exe'], { encoding: 'utf8' });
  for (const git of (where.stdout ?? '').split(/\r?\n/).filter(Boolean)) candidates.push(join(dirname(git), '..', 'bin', 'bash.exe'));
  candidates.push('C:\\Program Files\\Git\\bin\\bash.exe');
  return candidates.find((path) => path && existsSync(path));
}

export const GIT_BASH = WINDOWS ? gitBash() : null;

// [program, args, extra spawn options] for a command hook.
export function hookArgv(command) {
  if (!WINDOWS) return ['/bin/sh', ['-c', command], {}];
  if (!GIT_BASH) throw new Error('Git Bash not found: the Windows tests need it, as the plugin hooks do');
  return [GIT_BASH, ['-c', command], {}];
}

// [program, args, extra spawn options] for the headersHelper. On Windows, `switches` adds cmd.exe
// switches that a user's settings can also impose, such as /e:off (no command extensions) or
// /v:on (delayed expansion).
export function helperArgv(command, switches = []) {
  if (!WINDOWS) return ['/bin/sh', ['-c', command], {}];
  return [join(SYSTEM_ROOT, 'System32', 'cmd.exe'), ['/d', ...switches, '/s', '/c', `"${command}"`], { windowsVerbatimArguments: true }];
}

// A cleared environment whose temporary folder is `tmp`. On Windows, TMP and TEMP reach PowerShell,
// but Git Bash sets its /tmp once for all its running processes, from the first one: while another
// Git Bash runs, only TMPDIR moves a script that writes under ${TMPDIR:-/tmp}. It keeps the
// machine's PowerShell module cache where one is set, as on GitHub's Windows runners: without it,
// Windows PowerShell analyzes every installed module again at its first command, 11 s or more there.
export function cleanEnv(tmp, extra = {}) {
  if (!WINDOWS) return { PATH: '/usr/bin:/bin', TMPDIR: tmp, ...extra };
  const system32 = join(SYSTEM_ROOT, 'System32');
  const cache = process.env.PSModuleAnalysisCachePath;
  return {
    SystemRoot: SYSTEM_ROOT,
    WINDIR: SYSTEM_ROOT,
    PATH: [system32, SYSTEM_ROOT, join(system32, 'WindowsPowerShell', 'v1.0')].join(';'),
    TMP: tmp,
    TEMP: tmp,
    TMPDIR: tmp,
    ...(cache ? { PSModuleAnalysisCachePath: cache } : {}),
    ...extra,
  };
}

// Runs a Windows PowerShell snippet and returns its stdout; throws on failure.
export function powershell(script) {
  const exe = join(SYSTEM_ROOT, 'System32', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
  const r = spawnSync(exe, ['-NoLogo', '-NoProfile', '-NonInteractive', '-Command', script], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`powershell failed: ${r.stderr}`);
  return r.stdout;
}
