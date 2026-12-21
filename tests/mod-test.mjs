// Runs the mod's tests (tests/register.test.ts) with `claude plugin test`, which reads a test only beside the mod it
// names in hooks/hooks.json. The test lives outside plugins/octopad so it does not ship: its sample commands hold
// made-up keys, which the Claude plugin directory's scan reads as credentials. So this copies the plugin to a temporary
// folder, puts the test beside the mod there, and runs it.
//   node tests/mod-test.mjs
import { spawnSync } from 'node:child_process'
import { cpSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const tests = dirname(fileURLToPath(import.meta.url))
const copy = mkdtempSync(join(tmpdir(), 'octopad-mod-test-'))
let status = 1
try {
  cpSync(join(tests, '..', 'plugins', 'octopad'), copy, { recursive: true })
  cpSync(join(tests, 'register.test.ts'), join(copy, 'hooks', 'register.test.ts'))
  // Through a shell, where Windows finds the `claude` command, and from inside the copy, so no path is passed to it.
  const ran = spawnSync('claude plugin test .', { cwd: copy, stdio: 'inherit', shell: true })
  if (ran.error) console.error(ran.error.message)
  status = ran.status ?? 1
} finally {
  rmSync(copy, { recursive: true, force: true, maxRetries: 5 })
}
process.exit(status)
