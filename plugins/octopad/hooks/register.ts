// @ts-nocheck: a Claude Code mod, checked by `claude plugin validate` and `claude plugin test` rather than by tsc.
import type { Register } from 'claude-code'

/**
 * The Octopad plugin's Claude Code mod: it shows the person's Octopad Desktop what their AI does on this machine.
 *
 * It notes each tool call of the session as a signal, in memory only (at most KEEP of them; it writes no file): the
 * tool's input and the ends of its output, the secrets it recognizes masked, the session's working folder and the
 * person's home folder rewritten, each text cut to a bounded length. Only while the person's Octopad Desktop is open
 * for this conversation, and only after Octopad said yes, it sends them to the plugin's own Octopad server (see
 * "Sending" below). No hook waits on a send: a timer sends.
 *
 * Apart from that, it asks Octopad about each `gh pr create` the AI runs, before it runs (see pullRequestAnswer).
 *
 * The server reads this shape as it is: a new version adds fields, never renames or removes one.
 *
 * The plugin's Codex hook (`codex-activity.mjs`, beside this file) builds its signals with this file's own functions,
 * so the two mask and classify alike: it imports this file under plain Node, whose type stripping takes no `enum`,
 * `namespace` or parameter property.
 */

type Kind = 'octopad' | 'edit' | 'read' | 'command' | 'agent' | 'web' | 'browser' | 'database' | 'other'
type Signal = {
  id: string
  kind: Kind
  /** The tool's name: Edit, Bash, or the Octopad tool's short name. */
  tool: string
  /** An Octopad call's action (a closed word such as "update"), nothing else of its input. */
  action?: string
  /** A shell command, classified here by the programs it runs. */
  command?: 'check' | 'review' | 'other'
  /** Made by a sub-agent rather than the main conversation. */
  sub?: boolean
  /** The sub-agent that made it, as its launch's `spawned` names it. */
  agentId?: string
  at: number
  /** Set once the tool returned. */
  ms?: number
  /** The tool reported an error, a check's output shows a failure, or a page answered an error status. */
  failed?: boolean
  /** The tool's input, secrets masked and each text cut. */
  input?: Record<string, unknown>
  /** What the tool returned, secrets masked: JSON kept valid by cutting its long texts, else its start and end. */
  output?: string
  /** A written file's line count, counted before its content was cut. */
  lines?: number
  /** A web search's result count, counted before its output was cut. */
  results?: number
  /** The rows a SQL query returned, counted before its output was cut. */
  rows?: number
  /** A sub-agent launch: the started sub-agent's id, which its own calls carry as `agentId`. */
  spawned?: string
  /** A sub-agent launch: when the sub-agent's run ended, foreground or background. */
  endedAt?: number
  /** A sub-agent launch: how the sub-agent's run ended. */
  endStatus?: 'completed' | 'failed' | 'stopped'
  /** A call to the mod's own Octopad server: Claude Code's `tool_use_id`, which the server sees as `_meta['claudecode/toolUseId']`. */
  useId?: string
}

const KEEP = 200
const TEXT = 4000
const TAIL = 4000
const FLUSH_MS = 500
const REVIEW = /\b(claude\s+-p|codex\s+exec|gh\s+pr\s+(review|checks|diff))\b/

let run = ''
let seq = 0
/** The signals kept, at most KEEP: a sub-agent's launch is found again here when its sub-agent ends. */
const signals: Signal[] = []
/** Sub-agent launches still kept, by their tool call and by the sub-agent they started. */
const launchByCall = new Map<string, Signal>()
const launchByAgent = new Map<string, Signal>()

/** Octopad's MCP tools by their short name, for a server whose name does not say Octopad. */
const OCTOPAD_TOOLS = new Set(['start_session', 'end_session', 'build_context', 'search', 'batch_search', 'tasks', 'batch_tasks', 'bulk_tasks', 'aggregate_tasks', 'task_comments', 'task_comment_redact', 'task_statuses', 'task_status_merge', 'pages', 'page_folders', 'page_folder_delete', 'knowledge', 'files', 'goals', 'work_streams', 'followup', 'notifications', 'pad', 'pad_notes_purge', 'priorities', 'priorities_notes_purge', 'desktop', 'manage_tags', 'tag_merge', 'list_workspaces', 'list_organizations', 'list_members', 'list_sessions', 'feedback', 'announcements', 'github', 'github_pull_requests', 'webhooks', 'turn_reminder'])
/** Tools whose server is Octopad by its address, learned as the session lists its tools. */
const octopadServed = new Set<string>()
/** Servers that list Octopad's `turn_reminder`, learned the same way: `mcp__<server>__`. Every Octopad connection lists it. */
const octopadServers = new Set<string>()
// Read part by part rather than with one pattern for the whole address: the Claude plugin directory's scan reads such a
// pattern as an address the mod could send to. The mod sends to none: it reaches its own server through `$.mcp.call`.
const OCTOPAD_DOMAIN = 'octopad.app'
export const isOctopadHost = (origin: unknown) => {
  // ASCII only: lowercasing turns the Kelvin sign into a plain k.
  if (typeof origin !== 'string' || /[^\x00-\x7f]/.test(origin)) return false
  const [scheme, host, ...more] = origin.toLowerCase().split('://')
  if (scheme !== 'https' || host === undefined || more.length > 0 || !host.endsWith(OCTOPAD_DOMAIN)) return false
  return /^([a-z0-9-]+\.)*$/.test(host.slice(0, -OCTOPAD_DOMAIN.length))
}
/** The built-in browser pane, its remote form, and Claude in Chrome. */
const BROWSER = /^mcp__(remote-devices__)?(Claude_Browser|claude-in-chrome)__/
/** Supabase's database tools, for a server whose name does not say Supabase. */
const DATABASE_TOOLS = new Set(['execute_sql', 'apply_migration', 'list_tables', 'list_migrations', 'list_extensions', 'get_advisors', 'get_logs', 'query_logs', 'generate_typescript_types'])

const shortName = (tool: string) => tool.slice(tool.lastIndexOf('__') + 2)
const serverOf = (tool: string) => tool.slice(0, tool.lastIndexOf('__') + 2)

/**
 * An Octopad call: a server named for Octopad (the plugin's), one at Octopad's address, one that lists Octopad's
 * `turn_reminder` (a desktop app's connector is named by an id, and claude.ai may withhold its address), or, when
 * none is known, one of Octopad's tools called with Octopad's own fields.
 */
function isOctopad(tool: string, e: Record<string, unknown>): boolean {
  if (!tool.startsWith('mcp__')) return false
  if (/octopad/i.test(tool) || octopadServed.has(tool) || octopadServers.has(serverOf(tool))) return true
  return OCTOPAD_TOOLS.has(shortName(tool)) && ['workspace_id', 'workspace_name', 'brief_code', 'desktop_code', 'plugin_version'].some(key => typeof e[key] === 'string')
}

/** A Supabase database call: one of its database tools on a server named for Supabase, or called with a project id. */
function isDatabase(tool: string, e: Record<string, unknown>): boolean {
  if (!tool.startsWith('mcp__') || !DATABASE_TOOLS.has(shortName(tool))) return false
  return /supabase/i.test(tool) || typeof e.project_id === 'string'
}

function kindOf(tool: string, e: Record<string, unknown> = {}): Kind {
  if (isOctopad(tool, e)) return 'octopad'
  if (['Edit', 'Write', 'MultiEdit', 'NotebookEdit'].includes(tool)) return 'edit'
  if (['Read', 'Grep', 'Glob', 'LS'].includes(tool)) return 'read'
  // Windows sessions run shell commands through the PowerShell tool.
  if (tool === 'Bash' || tool === 'PowerShell') return 'command'
  if (tool === 'Agent' || tool === 'Task') return 'agent'
  if (tool === 'WebSearch' || tool === 'WebFetch') return 'web'
  if (BROWSER.test(tool)) return 'browser'
  if (isDatabase(tool, e)) return 'database'
  return 'other'
}

// A check is a command that runs a test runner, a type checker, a linter or a build: known by the program each
// part of the command runs, never by a word anywhere in it (`grep test src` reads files, it checks nothing).
const RUNNERS = new Set(['vitest', 'jest', 'mocha', 'ava', 'pytest', 'py.test', 'unittest', 'tox', 'nox', 'tsc', 'vue-tsc', 'eslint', 'mypy', 'pyright', 'phpunit', 'rspec'])
/** Tools that run a check when given one of these subcommands. */
const RUNNER_VERBS: Record<string, RegExp> = {
  go: /^(test|vet|build)$/,
  cargo: /^(test|check|clippy|build)$/,
  deno: /^(test|check|lint)$/,
  dotnet: /^(test|build)$/,
  make: /^(test|tests|check|lint|build|typecheck)$/,
  next: /^(build|lint)$/,
  vite: /^build$/,
  gradle: /^(test|check|build)$/,
  gradlew: /^(test|check|build)$/,
  mvn: /^(test|verify|package)$/,
  playwright: /^test$/,
  cypress: /^run$/,
  biome: /^(check|lint|ci|format)$/,
  ruff: /^check$/,
}
/** A package script that names a check: test, test:unit, lint, typecheck, build... */
const CHECK_SCRIPT = /^(test|tests|lint|build|typecheck|type-check|check|checks|verify|ci)([:.-]\S*)?$/
/** A script named like a check that does something else: `ci:deploy`, `test-data-seed`, `verify-email`. */
const NOT_A_CHECK = /[:.-](deploy|release|publish|upload|seed|data|e?mail|clean|results|reports?|serve|start|dev|setup|install|fixtures?)\b/
const checkScript = (name: string) => CHECK_SCRIPT.test(name) && !NOT_A_CHECK.test(name)
/** Arguments that make a runner do something other than check: print its version or help, list, set up. */
const NOT_A_RUN = /^(--version|-V|--help|-h|--init|--collect-only|--co|--showconfig|--print-config|--list-tests|--listTests)$/
/**
 * Words that wrap the program a part of a command runs, each with its options that take a value (`npx -p typescript
 * tsc`, `env -u X`, `timeout -s KILL 60`); PowerShell's `&` calls a program, and a shell loop's keywords lead one.
 */
// A list of pairs, not an object: the Claude plugin directory's scan reads an object with a `then` key as a promise.
const WRAPPERS: Record<string, ReadonlySet<string>> = Object.fromEntries(([
  ['npx', ['-p', '--package']], ['bunx', ['-p', '--package']], ['pnpx', ['-p', '--package']], ['exec', []], ['time', []],
  ['sudo', ['-u', '-g']], ['env', ['-u', '--unset', '-C', '--chdir']], ['cross-env', []], ['dotenv', ['-e', '-c', '-v']],
  ['nice', ['-n']], ['command', []], ['&', []], ['timeout', ['-s', '--signal', '-k', '--kill-after']], ['nohup', []],
  ['stdbuf', ['-i', '-o', '-e']], ['xargs', ['-a', '-d', '-E', '-I', '-L', '-n', '-P', '-s']], ['do', []], ['then', []],
  ['else', []],
] as [string, string[]][]).map(([word, options]) => [word, new Set(options)]))
/** A package manager's options that take a value, before its script (`npm --prefix web run lint`, `pnpm -C web test`). */
const MANAGER_VALUE = new Set(['--prefix', '-C', '--dir', '--cwd', '--filter', '-F', '-w', '--workspace'])
const SHELLS = new Set(['bash', 'sh', 'zsh', 'pwsh', 'powershell'])

function programOf(word: string): string {
  return word.replace(/^["']|["']$/g, '').split(/[\\/]/).pop()!.replace(/\.(cmd|exe|ps1|bat|sh|js|mjs)$/i, '').toLowerCase()
}

/** A project's own check script: `tools/check.sh`, `./test.sh`, `scripts/lint`. */
const isCheckScript = (word: string) => /[\\/]|\.(sh|ps1|bat|cmd)$/i.test(word) && checkScript(programOf(word))

/** Where a command's program stands among its words, past what leads it. */
function programAt(words: string[]): number {
  let i = 0
  let wrapper: string | undefined
  for (;;) {
    const word = words[i]
    if (word === undefined) break
    // An environment assignment, a wrapper, a wrapper's option and its value, `timeout`'s duration.
    if (/^-/.test(word)) { i += wrapper && WRAPPERS[wrapper]!.has(word) ? 2 : 1; continue }
    if (/^[A-Za-z_][A-Za-z0-9_]*=/.test(word)) { i++; continue }
    if (wrapper === 'timeout' && /^\d/.test(word)) { i++; wrapper = undefined; continue }
    if (Object.hasOwn(WRAPPERS, programOf(word))) { wrapper = programOf(word); i++; continue }
    break
  }
  return i
}

/** Whether one part of a command (no `&&`, `;` or `|` in it) runs a check. */
function partChecks(part: string): boolean {
  const words = part.trim().replace(/^[({\s]+/, '').split(/\s+/).filter(Boolean)
  const i = programAt(words)
  const program = words[i] === undefined ? '' : programOf(words[i]!)
  const rest = words.slice(i + 1).map(word => word.replace(/^["']|["']$/g, ''))
  if (rest.some(word => NOT_A_RUN.test(word))) return false
  // `-v` prints the version of these runners; pytest's is its verbose output.
  if (['tsc', 'eslint', 'vitest', 'jest'].includes(program) && rest.includes('-v')) return false
  // The words that are not options, a package manager's option values left out.
  const args: string[] = []
  for (let k = 0; k < rest.length; k++) {
    if (MANAGER_VALUE.has(rest[k]!)) { k++; continue }
    if (!rest[k]!.startsWith('-')) args.push(rest[k]!)
  }
  const firstArg = args[0] ?? ''
  const after = (word: string) => args[args.indexOf(word) + 1] ?? ''
  if (RUNNERS.has(program)) return true
  // `ruff format --check`, `prettier --check .`, `cargo fmt --check`: a formatter that only checks.
  if ((program === 'ruff' && firstArg === 'format') || program === 'prettier' || (program === 'cargo' && firstArg === 'fmt')) return rest.includes('--check') || (program === 'prettier' && (rest.includes('-c') || rest.includes('--list-different')))
  // `biome format --write` formats; `biome format` alone reports what it would change.
  if (program === 'biome' && firstArg === 'format' && rest.some(word => word === '--write' || word === '--fix' || word === '--apply')) return false
  if (program === 'deno' && firstArg === 'task') return checkScript(after('task'))
  if (Object.hasOwn(RUNNER_VERBS, program)) return RUNNER_VERBS[program]!.test(firstArg)
  if (['node', 'bun', 'deno', 'tsx'].includes(program)) {
    if (rest.includes('--test') || (program === 'bun' && firstArg === 'test')) return true
  }
  // `bundle exec rspec`, `python manage.py test`, `php artisan test`.
  if (program === 'bundle' && firstArg === 'exec') return partChecks(rest.slice(rest.indexOf('exec') + 1).join(' '))
  if (['python', 'python3', 'py'].includes(program) && programOf(firstArg) === 'manage.py' && args[1] === 'test') return true
  if (program === 'php' && programOf(firstArg) === 'artisan') return args[1] === 'test'
  // `python -m pytest`, `python -m unittest`, `uv run pytest`, `poetry run mypy`.
  if (['python', 'python3', 'py'].includes(program) && rest[0] === '-m') return RUNNERS.has(programOf(rest[1] ?? ''))
  if (['uv', 'poetry', 'pipenv', 'hatch'].includes(program) && firstArg === 'run') return partChecks(rest.slice(rest.indexOf('run') + 1).join(' '))
  if (['npm', 'pnpm', 'yarn', 'bun'].includes(program)) {
    if (firstArg === 'test' || firstArg === 't') return true
    // `yarn workspace web test`, `yarn workspace web run lint`.
    if (firstArg === 'workspace') return args[2] === 'run' ? checkScript(args[3] ?? '') : args[2] === 'test' || checkScript(args[2] ?? '')
    if (firstArg === 'run' || firstArg === 'run-script') return checkScript(after(firstArg))
    if (firstArg === 'exec' || firstArg === 'dlx') return partChecks(rest.slice(rest.indexOf(firstArg) + 1).join(' '))
    // `pnpm lint`, `yarn build`: a script named directly (not `npm build`, which is not a script).
    return program !== 'npm' && checkScript(firstArg)
  }
  // `turbo run test lint`, `turbo build`; `nx test web`, `nx run web:lint`, `nx run-many -t test`.
  if (program === 'turbo') return (firstArg === 'run' ? args.slice(1) : [firstArg]).some(checkScript)
  if (program === 'nx') {
    if (firstArg === 'run') return checkScript(after('run').split(':')[1] ?? '')
    if (firstArg === 'run-many' || firstArg === 'affected') {
      const k = rest.findIndex(word => /^(-t|--targets?)$/.test(word))
      return k >= 0 && (rest[k + 1] ?? '').split(',').some(checkScript)
    }
    return checkScript(firstArg)
  }
  // `cmd /c npm test`; `sh scripts/test.sh` (a shell's quoted `-c` script is read before quotes go).
  if (program === 'cmd' && /^\/c$/i.test(rest[0] ?? '')) return partChecks(rest.slice(1).join(' '))
  if (SHELLS.has(program)) return isCheckScript(firstArg)
  // `claude plugin test`, `claude plugin validate`.
  if (program === 'claude' && rest[0] === 'plugin') return /^(test|validate)$/.test(rest[1] ?? '')
  // A headless Godot run of a test suite (GUT, a tests folder): the word itself, not a part of one (`latest`).
  if (program.startsWith('godot')) return rest.includes('--headless') && rest.some(word => /(^|[\\/:=_.-])(gut|tests?)([\\/:=_.-]|$)/i.test(word))
  return isCheckScript(words[i] ?? '')
}

/** The scripts a shell is given to run as one quoted argument: `bash -c "npm test"`, `pwsh -Command '…'`. */
const SHELL_SCRIPT = /(?:^|[\s;&|(])(?:(?:bash|sh|zsh|pwsh|powershell)(?:\.exe)?\s+(?:-\w+\s+)*-(?:[a-z]*c|Command)|cmd(?:\.exe)?\s+\/c)\s+("(?:[^"\\]|\\.)*"|'[^']*')/gi

export function classify(command: unknown): 'check' | 'review' | 'other' {
  if (typeof command !== 'string') return 'other'
  // A command past this length is a script pasted whole: its start says what it runs, and reading all of it for
  // heredocs would take time that grows with its square.
  command = command.slice(0, 20_000)
  // Text the command passes on runs nothing: a heredoc's body (a commit message), a quoted string.
  const unquoted = command.replace(/<<-?\s*(['"]?)(\w+)\1[^\n]*\n[\s\S]*?\n\s*\2(?=\s|$)/g, '')
  const scripts = [...unquoted.matchAll(SHELL_SCRIPT)].map(([, quoted]) => quoted!.slice(1, -1).replace(/\\(["\\])/g, '$1'))
  const bare = unquoted.replace(/"(?:[^"\\]|\\.)*"|'[^']*'/g, '""')
  if (REVIEW.test(bare)) return 'review'
  // Each part a shell runs on its own: chained, piped, grouped or in a PowerShell block.
  if (bare.split(/&&|\|\||[;|\n(){}]/).some(partChecks)) return 'check'
  for (const script of scripts) { const inner = classify(script); if (inner !== 'other') return inner }
  return 'other'
}

/** Whether these words only lead a command: a negation, a condition's keyword, then what a program may follow. */
function leads(text: string): boolean {
  const words = text.replace(/^(?:[\s{!]|(?:if|elif|while|until)\s)+/, '').split(/\s+/).filter(Boolean)
  return programAt([...words, 'gh']) === words.length
}

/** `gh pr create`, `gh` named bare or by its path, as Octopad's server reads it. */
const GH_PR_CREATE = /(?:[\w.~+-]*\/)*gh[ \t]+pr[ \t]+create(?![\w-])/y
const HEREDOC = /<<(-?)[ \t]*(?:'([^'\n]+)'|"([^"\n]+)"|\\?([A-Za-z_][\w.-]*))/y
const ANSI_QUOTED = /\$'(?:[^'\\]|\\[^])*'/y
/** A shell about to be given its script: `bash -lc`. */
const SCRIPT_SHELL = /(?:^|\s)(?:[\w.~+-]*\/)*(?:bash|sh|zsh)(?:\.exe)?(?:\s+-\w+)*\s+-\w*c\s+$/

/**
 * The `gh pr create` command a shell line runs, cut out of it with its here-documents, or undefined when the line
 * runs none: one only named in a quoted text, a comment, a here-document or another command's words is not run. The
 * line is read as a shell splits it, in one pass, and so is a script it gives to a shell (`bash -c "…"`); one that
 * cannot be read to its end gives undefined.
 */
export function prCreateOf(line: unknown): string | undefined {
  if (typeof line !== 'string' || !/\bgh[ \t]+pr[ \t]+create\b/.test(line)) return undefined
  let found: string | undefined
  /** The here-documents the current line opened: their text follows it. */
  const docs: { mark: string; tabs: boolean; own: boolean }[] = []
  const at = (pattern: RegExp, i: number) => { pattern.lastIndex = i; return pattern.exec(line) }
  const unread = () => new Error('unread')

  /** Read past a double-quoted text, whose substitutions run commands. */
  const quoted = (i: number): number => {
    for (; i < line.length; i++) {
      if (line[i] === '\\') i++
      else if (line[i] === '"') return i
      else if (line[i] === '`') i = commands(i + 1, '`')
      else if (line.startsWith('$(', i)) i = commands(i + 2, ')')
    }
    throw unread()
  }

  /** Read commands up to `close`, whose place it returns. */
  const commands = (i: number, close: string): number => {
    /** The current command so far, its quoted texts and substitutions blanked, and whether a word starts here. */
    let words = ''
    let fresh = true
    /** Where its `gh pr create` starts, and whether it named one, run or not: only its first can be run. */
    let from = -1
    let named = false
    const add = (text: string) => { words += text; fresh = /\s/.test(text) }
    const end = () => {
      if (from >= 0) found = line.slice(from, i)
      from = -1
      named = false
      words = ''
      fresh = true
    }
    for (; i < line.length; i++) {
      const c = line[i]!
      let doc: RegExpExecArray | null
      let run: RegExpExecArray | null
      if (c === close) { end(); return i }
      if (c === '\\') add(line[++i] === '\n' ? ' ' : '_')
      else if (c === "'" || c === '"') {
        const open = i + 1
        i = c === '"' ? quoted(open) : line.indexOf("'", open)
        if (i < 0) throw unread()
        // A shell and its options are short: past that, these words hold something else.
        const shell = found === undefined && words.length < 200 ? SCRIPT_SHELL.exec(words) : null
        if (shell && leads(words.slice(0, shell.index))) {
          const script = line.slice(open, i)
          found = prCreateOf(c === '"' ? script.replace(/\\(["\\$`])/g, '$1') : script)
        }
        add('_')
      }
      else if (c === '`') { i = commands(i + 1, '`'); add('_') }
      else if (c === '$' && at(ANSI_QUOTED, i)) { i = ANSI_QUOTED.lastIndex - 1; add('_') }
      else if (line.startsWith('$(', i)) { i = commands(i + 2, ')'); add('_') }
      else if (c === '(') { i = commands(i + 1, ')'); words = ''; fresh = true }
      else if (c === '#' && fresh) { end(); i = line.indexOf('\n', i) - 1; if (i < 0) i = line.length }
      else if (line.startsWith('<<<', i)) { i += 2; add(' ') }
      else if (c === '<' && (doc = at(HEREDOC, i))) {
        docs.push({ mark: (doc[2] ?? doc[3] ?? doc[4])!, tabs: doc[1] === '-', own: from >= 0 })
        i += doc[0].length - 1
        add(' ')
      }
      else if (c === '\n') {
        end()
        for (const { mark, tabs, own } of docs.splice(0)) {
          const start = i
          let text: string
          do {
            if (i >= line.length) throw unread()
            const next = line.indexOf('\n', i + 1)
            text = line.slice(i + 1, next < 0 ? line.length : next).replace(/\r$/, '')
            i = next < 0 ? line.length : next
          } while ((tabs ? text.replace(/^\t+/, '') : text) !== mark)
          if (own) found += line.slice(start, i)
        }
      }
      // `2>&1` and `&>file` redirect; any other `&` ends the command.
      else if (c === ';' || c === '|' || c === ')' || (c === '&' && !/[<>]/.test(line[i - 1] ?? '') && line[i + 1] !== '>')) end()
      else if (fresh && found === undefined && !named && (run = at(GH_PR_CREATE, i))) {
        named = true
        if (leads(words)) { from = i; i += run[0].length - 1 }
        add('_')
      }
      else add(c)
    }
    if (close) throw unread()
    end()
    return i
  }
  try { commands(0, '') } catch { return undefined }
  return found
}

// The summary a check prints when something in it failed, though the command may still exit 0 (its output piped
// through `tail`, say): vitest, jest, pytest, node --test, tsc, eslint, npm and pnpm, a build. Each is a whole line
// in the runner's own form, so a test that logs the words, or a commit title that holds them, fails nothing. A
// count of 0 is no failure.
const CHECK_FAILED = [
  /^[ \t]*Tests?[ \t]{2,}.*\b[1-9]\d* failed\b.*\(\d+\)[ \t]*$/m,
  /^[ \t]*Test Files[ \t]{2,}[1-9]\d* failed\b.*\(\d+\)[ \t]*$/m,
  /^[ \t]*Errors[ \t]{2,}[1-9]\d* errors?\b/m,
  /^Tests:[ \t]+[1-9]\d* failed, .*\d+ total[ \t]*$/m,
  /^Test Suites:[ \t]+[1-9]\d* failed, .*\d+ total[ \t]*$/m,
  /^=+ .*\b[1-9]\d* (failed|errors?)\b.* =+[ \t]*$/m,
  /^[1-9]\d* (failed|errors?)\b[^\n]* in [\d.]+s[ \t]*$/m,
  /^ℹ fail [1-9]\d*[ \t]*$/m,
  /^\S.*\(\d+,\d+\): error TS\d+: /m,
  /^\S.*:\d+:\d+ - error TS\d+: /m,
  /^Found [1-9]\d* errors? in /m,
  /^✖ \d+ problems? \([1-9]\d* errors?, \d+ warnings?\)[ \t]*$/m,
  /^Failed to compile\.?[ \t]*$/m,
  /^> Build error occurred[ \t]*$/m,
  /^error during build:[ \t]*$/m,
  /^npm (ERR!|error) code ELIFECYCLE[ \t]*$/m,
  /^[ \t]*ELIFECYCLE[ \t]+(Test|Command) failed with exit code [1-9]\d*\.?[ \t]*$/m,
  /^[ \t]*ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL\b/m,
]

/** Whether a check's output says something in it failed. */
export const checkFailed = (text: string) => CHECK_FAILED.some(re => re.test(text))

/** A shell result's text: its standard output and error, else the result as text; colours and carriage returns removed. */
export function shellText(result: unknown): string {
  let text = JSON.stringify(result) ?? ''
  if (typeof result === 'string') text = result
  else if (result && typeof result === 'object') {
    const r = result as Record<string, unknown>
    if (typeof r.stdout === 'string' || typeof r.stderr === 'string') text = `${r.stdout ?? ''}\n${r.stderr ?? ''}`
  }
  return text.replace(/\u001b\[[0-9;]*m/g, '').replace(/\r/g, '')
}

// Values that look like credentials: assignments to secret-named variables, bearer
// tokens and the common key prefixes. What matches is replaced, never kept.
const MASK_ASSIGNED = /\b([A-Z0-9_]*(?:KEY|TOKEN|SECRET|PASSWORD|PASSWD|PWD|CREDENTIAL)[A-Z0-9_]*)\s*[=:]\s*("[^"]*"|'[^']*'|\S+)/gi
const TOKENS = [
  /\b(Bearer|Basic)\s+[A-Za-z0-9._~+/=-]{8,}/g,
  /\b(sk|pk|rk)-[A-Za-z0-9_-]{16,}/g,
  /\b(sk|pk|rk|whsec)_(live|test)_[A-Za-z0-9]{8,}/g,
  /\b(ghp|gho|ghs|ghu|github_pat|xox[abposr]|AKIA|eyJ)[A-Za-z0-9._-]{12,}/g,
  /\b(sb_secret|sb_publishable)_[A-Za-z0-9_-]{8,}/g,
  /\bwhsec_[A-Za-z0-9+/=]{16,}/g,
  /\bAIza[0-9A-Za-z_-]{30,}/g,
  /\bnpm_[A-Za-z0-9]{30,}/g,
]
// A secret whose place says it is one: a URL's password (`postgres://user:pw@host`), a command's
// `--password`/`--token` value, curl's `-u user:pw`. The place is kept, the value replaced.
const PLACED = [
  /\b([a-z][\w+.-]*:\/\/[^\s:@/'"]*:)[^\s@/'"]+(?=@)/gi,
  /(--(?:password|passwd|pass|token|api-key|apikey|secret|client-secret|passphrase)(?:=|\s+))("[^"]*"|'[^']*'|\S+)/gi,
  /((?:^|\s)(?:-u|--user)\s+[^\s:]+:)\S+/g,
  /(\bAuthorization["']?\s*[:=]\s*["']?(?:Bearer|Basic|Token|Bot)\s+)[A-Za-z0-9._~+/=-]{8,}/gi,
  /(\bAuthorization["']?\s*[:=]\s*["']?)(?![•*])(?=[0-9A-Fa-f-]{0,100}\d)(?=[0-9A-Fa-f-]{0,100}[A-Fa-f])[0-9A-Fa-f-]{16,}(?![\w.])/gi,
  /(\b(?:X-[A-Za-z0-9-]{0,40}(?:auth|token|secret|password|signature|api-?key|access-?key)[A-Za-z0-9-]{0,40}|Api-Key|Private-Token)["']?\s*:\s*["']?)[A-Za-z0-9._~+/=-]{12,}/gi,
  /(\bredis-cli\b[^\n]{0,200}?\s-a[ \t]+)("[^"\n]*"|'[^'\n]*'|[^\s"']+)/g,
  /("auth"\s*:\s*")(?=[A-Za-z0-9+/]{0,500}[A-Z])(?=[A-Za-z0-9+/]{0,500}[a-z])[A-Za-z0-9+/]{12,}={0,2}(?=")/g,
]
// The same as QUOTED in single quotes (a Python dict, a JS object): `'password': '…'`.
const SINGLE_QUOTED = /'([A-Za-z0-9_-]{1,80})'(\s*:\s*)'(?:[^'\\]|\\.)*'/g
// A JSON field whose name says it holds a secret: `"password": "…"`, `"api_key":"…"`.
const QUOTED = /"([A-Za-z0-9_-]{1,80})"(\s*:\s*)"(?:[^"\\]|\\.)*"/g
/** A field name that says its value is a secret (`api_key`, `password`, `refresh_token`), never `key_info_title`. */
const SECRET_FIELD = /(?:^|[_-])(?:api[_-]?key|access[_-]?key|private[_-]?key|(?:service[_-]?)?role[_-]?key|signing[_-]?key|secret(?:[_-]?key)?|client[_-]?secret|token|access[_-]?token|refresh[_-]?token|password|passwd|pwd|credentials?)$/i
// A text is cut to this before it is masked, at line breaks (`linesAtEnds`): masking a long run of key-like words takes
// time that grows with its square. Only the ends of a text are kept anyway, and they lie well inside this.
const BEFORE_MASK = 16_000
// ── The shared secret check, copied byte for byte from the Octopad server's ──
// The server checks what the mod sends with the same patterns and drops any field they still match: a test in the
// server's repository fails when this copy and the server's differ.
/** A value that says it is a placeholder, a reference or an already masked secret, never the secret itself. */
const PLACEHOLDER = /^(?:[•*xX.\s_-]*|<[^>]*>|\$\{?[A-Za-z_][\w.]*\}?|%[A-Za-z_]\w*%|\{\{[^}]*\}\}|(?:process\.env|import\.meta\.env|os\.environ|os\.getenv|Deno\.env|env)\b.*|(?:REDACTED|redacted|null|undefined|none|None|true|false|changeme)\b.*)$/;
/** A value that looks like a key or a token: no blank, letters and digits, long enough to be one. */
const KEY_LIKE = (value: string) => value.length >= 12 && !/\s/.test(value) && /[A-Za-z]/.test(value) && /\d/.test(value);

/** A name ending in a secret's word, in any case, run together or not: `apikey`, `DB_PASSWORD`, `stripeApiKey`. */
const SECRET_END = /(?:key|secret|token|passphrase|password|passwd|pwd|credentials?)$/i;
/** The same, for the words whose value is the secret even when short; a key or a token must also look like one. */
const ANY_VALUE_END = /(?:secret|passphrase|password|passwd|pwd|credentials?)$/i;
/** Secret words as a whole part of a name, anywhere in it: `SECRET_KEY_BASE`, `OPENAI_API_KEY_PROD`, `DB_PASS`. */
const SECRET_PARTS = new Set(["key", "keys", "secret", "secrets", "token", "tokens", "pass", "password", "passwd", "pwd", "passphrase", "credential", "credentials", "private"]);
const ANY_VALUE_PARTS = new Set(["secret", "secrets", "pass", "password", "passwd", "pwd", "passphrase", "credential", "credentials"]);
/** A name's parts, cut at `_`, `-`, `.` and a camel-case hump: `openaiApiKey_PROD` gives openai, api, key, prod. */
const nameParts = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, "$1_$2").toLowerCase().split(/[_.-]+/);
/** A cheap first look, so a text of many short names (a table of `A|A|…`) is not cut name by name. */
const SECRET_WORD = /key|secret|token|pass|pwd|credential|private/i;
const secretName = (name: string) => SECRET_WORD.test(name) && (SECRET_END.test(name) || nameParts(name).some(part => SECRET_PARTS.has(part)));
const anyValueName = (name: string) => ANY_VALUE_END.test(name) || nameParts(name).some(part => ANY_VALUE_PARTS.has(part));
/** The shell's working folders, whose names end like a password's: `PWD=/home/dev/shop`. */
const WORKING_FOLDER = /^(?:OLD)?PWD$/i;
/** A name made of words with a dot or a colon between them, a storage key or a message key: `octopad.layout.v2`,
 *  `admin.contributions.range7d`. A key or a token has a part that is no word, or no part of letters alone. */
function dottedName(value: string): boolean {
  if (!/[.:]/.test(value)) return false;
  const pieces = value.split(/[.:_/-]/);
  return pieces.every(piece => piece !== "" && WORDLIKE.test(piece)) && pieces.some(piece => /^[A-Za-z]+$/.test(piece));
}
/** A value given to a secret's name. In code, a bare value is mostly a type, a call or a variable (`password: string`,
 *  `token = read()`): there, a password counts only when it holds a digit and nothing of an expression, and a key or a
 *  token only when it looks like one. A quoted value, or one given to an environment variable, counts whole. */
function secretAssignment(name: string, raw: string, quoted: boolean): boolean {
  if (!secretName(name) || WORKING_FOLDER.test(name)) return false;
  const value = raw.trim().replace(/^(["'`])([\s\S]*)\1$/, "$2").trim();
  if (value.length < 4 || PLACEHOLDER.test(value)) return false;
  const literal = quoted || /^[A-Z][A-Z0-9_]*$/.test(name);
  if (anyValueName(name)) {
    if (literal) return value.length >= 4;
    return value.length >= 4 && /\d/.test(value) && !/[()[\]{}]/.test(value) && !/^[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)+$/.test(value);
  }
  return KEY_LIKE(value) && !dottedName(value);
}

/** `"name": "value"` and `'name': 'value'`, in JSON, a JavaScript object, a Python dict. The value's closing quote is
 *  left unread: unescaped, a JSON text in a string closes one value with the quote that opens the next name. */
const QUOTED_FIELD = /(["'])([A-Za-z0-9_.-]{1,80})\1\s*:\s*(["'])((?:(?!\3)[^\\\n]|\\.){0,2000})(?=\3)/g;
/** `NAME=value` or `name: value`, in a shell, an env file, YAML or code. */
const ASSIGNED = /\b([A-Za-z_][A-Za-z0-9_]{0,80})\s*[=:]\s*("[^"\n]{0,2000}"|'[^'\n]{0,2000}'|[^\s;&|,)]{1,2000})/g;
/** A row of a table printed by a command line, such as `railway variables`: `│ NAME │ value │` or `| NAME | value |`.
 *  The value is read ahead, not taken: a cell is the value of the cell before it and the name of the next one. */
const TABLED = /\b([A-Za-z_][A-Za-z0-9_]{0,80})[ \t]*[│|┃][ \t]*(?=([^\s│|┃]{1,2000}))/g;
/** The keyword form a command line takes: `--password=…`, `--token …`. */
const FLAGGED = /--(?:password|passwd|pass|token|api-key|apikey|secret|client-secret|passphrase)(?:=|\s+)("[^"\n]*"|'[^'\n]*'|\S+)/gi;
/** A value a command line stores under a name: `aws configure set aws_secret_access_key …`, or a registry
 *  token stored under a path name such as `//host/:_authToken`. The name's last part says whether it is a secret. */
const CONFIG_SET = /\bconfig(?:ure)?[ \t]+(?:-{1,2}[\w-]{1,40}(?:[ \t]+[^\s-]\S{0,80})?[ \t]+){0,4}set[ \t]+(?:-{1,2}[\w-]{1,40}[ \t]+){0,4}([\w.:/@-]{1,120})[ \t]+("[^"\n]{0,2000}"|'[^'\n]{0,2000}'|[^\s;&|]{1,2000})/g;
const lastNamePart = (name: string) => name.slice(Math.max(name.lastIndexOf("."), name.lastIndexOf(":"), name.lastIndexOf("/")) + 1);
/** A `.netrc` file's text: a `machine <host>` entry (a host with a dot, or localhost) followed by one of its keywords on
 *  the same line or the next, or a `default login <user> password` line. Only there is a bare `password <value>` a
 *  secret: elsewhere it is code (`password string`, a column `password text`) or prose. */
const NETRC_ENTRY = /\bmachine[ \t]+(?:localhost|[^\s.]{1,253}\.\S{1,253})(?:[ \t]+|[ \t]*\r?\n[ \t]*)(?:login|password|account)[ \t]|\bdefault[ \t]+login[ \t]+\S{1,253}[ \t]+(?:password|account)[ \t]/;
const NETRC_PASSWORD = /(?:^|[ \t])password[ \t]+(?![•*]|\$|<)\S{3,}/m;
const netrcSecret = (text: string) => NETRC_ENTRY.test(text) && NETRC_PASSWORD.test(text);

/** Long values a secret holds whatever their place: letters of both cases and digits, spread like random text. */
const LONG = /[A-Za-z0-9+/_-]{32,}={0,2}/g;
/** A bare run of 48 hex digits or more, letters and digits mixed: `openssl rand -hex 32` prints 64. A git commit id
 *  (40) and a uuid's parts stay below it. Plain lowercase hex never looks random to randomLooking(), hence this rule. */
const HEX_RUN = /(?<![A-Za-z0-9])[0-9a-fA-F]{48,}(?![A-Za-z0-9])/g;
/** A digest named as one (`sha256:…`, a Docker image's or a file's checksum) is public, not a secret. */
const DIGEST_LABEL = /sha(?:224|256|384|512)[:=-]$/i;
function secretHex(text: string): boolean {
  for (const match of text.matchAll(HEX_RUN)) {
    const run = match[0];
    if (!/\d/.test(run) || !/[a-f]/i.test(run)) continue;
    if (DIGEST_LABEL.test(text.slice(Math.max(0, match.index - 8), match.index))) continue;
    return true;
  }
  return false;
}
/** A piece of a path or a name made of words: `octopad`, `Desktop`, `useAgentPlayer`, `README`, `4ae5ba`, `2026`. */
const WORDLIKE = /^(?:[a-z0-9]+|[A-Z0-9]+|[A-Z]?[a-z]+(?:[A-Z][a-z]+)*[0-9]{0,4})$/;
/** How many of a long run's characters are not words: a path or a file name is words, a key is noise. */
const NOISE = 24;
function randomLooking(token: string): boolean {
  if ((token.match(/\d/g) ?? []).length < 2) return false;
  const noise = token.split(/[-_./+=]/).filter(piece => piece && !WORDLIKE.test(piece)).join("");
  if (noise.length < NOISE || !/[a-z]/.test(noise) || !/[A-Z]/.test(noise)) return false;
  const counts = new Map<string, number>();
  for (const char of noise) counts.set(char, (counts.get(char) ?? 0) + 1);
  let entropy = 0;
  for (const n of counts.values()) entropy -= (n / noise.length) * Math.log2(n / noise.length);
  return entropy >= 4;
}

/** A webhook address whose path is its secret: Slack's, Discord's, and any `/hooks/` or `/webhook(s)/` path with a
 *  long random part. */
function secretWebhook(text: string): boolean {
  if (/\bhooks\.slack\.com\/(?:services|workflows|triggers)\/[A-Za-z0-9/_-]{8,}/i.test(text)) return true;
  if (/\bdiscord(?:app)?\.com\/api\/webhooks\/\d+\/[A-Za-z0-9_-]{16,}/i.test(text)) return true;
  for (const match of text.matchAll(/\/(?:webhooks?|hooks)\/([^\s"'<>?#]{1,500})/gi)) {
    if (match[1].split("/").some(part => part.length >= 20 && /^[A-Za-z0-9_-]+$/.test(part) && /\d/.test(part) && /[A-Za-z]/.test(part))) return true;
  }
  return false;
}

/** Secrets known by their own shape, wherever they stand. */
const SHAPES: readonly RegExp[] = [
  /-----BEGIN[A-Z0-9 ]{0,40} PRIVATE KEY(?: BLOCK)?-----/,
  /\bsbp_[A-Za-z0-9]{20,}/, /\bsb_secret_[A-Za-z0-9_-]{8,}/,
  /\bglpat-[A-Za-z0-9_-]{20,}/, /\bgl(?:dt|rt|soat|ptt)-[A-Za-z0-9_-]{20,}/,
  /\bhf_[A-Za-z0-9]{30,}/,
  /\bSG\.[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}/,
  /\bya29\.[A-Za-z0-9_-]{20,}/, /\b1\/\/0[A-Za-z0-9_-]{30,}/,
  /\bgh[pousr]_[A-Za-z0-9]{30,}/, /\bgithub_pat_[A-Za-z0-9_]{30,}/,
  /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{20,}/, /\b(?:sk|rk|pk)_(?:live|test)_[A-Za-z0-9]{16,}/, /\bwhsec_[A-Za-z0-9+/=]{16,}/,
  /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/,
  /\bxox[abposr]-[A-Za-z0-9-]{10,}/, /\bxapp-[A-Za-z0-9-]{10,}/,
  /\bAIza[0-9A-Za-z_-]{30,}/,
  /\bnpm_[A-Za-z0-9]{30,}/,
  /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}/,
  // A credential in its usual place: a header, a database client's `-p<password>`, an address's password.
  /\b(?:Set-)?Cookie:\s*[^\s=;:"']{1,100}=[^\s;"']{6,}/i,
  /\bAuthorization["']?\s*[:=]\s*["']?(?:(?:Bearer|Basic|Token|Bot)\s+(?![•*]|\$|<)[A-Za-z0-9._~+/=-]{8,}|(?![•*]|\$|<)(?=[0-9A-Fa-f-]{0,100}\d)(?=[0-9A-Fa-f-]{0,100}[A-Fa-f])[0-9A-Fa-f-]{16,}(?![\w.]))/i,
  /\b(?:X-[A-Za-z0-9-]{0,40}(?:auth|token|secret|password|signature|api-?key|access-?key)[A-Za-z0-9-]{0,40}|Api-Key|Private-Token)["']?\s*:\s*["']?(?![•*]|\$|<)(?=[A-Za-z0-9._~+/=-]{0,500}\d)(?=[A-Za-z0-9._~+/=-]{0,500}[A-Za-z])[A-Za-z0-9._~+/=-]{12,}/i,
  /\bBearer\s+[A-Za-z0-9._~+/-]{20,}=*/,
  /\b(?:mysql|mysqldump|mysqladmin|mariadb)\b[^\n]{0,200}?\s-p(?![\s-])\S+/,
  /\bsshpass\s+-p\s*\S+/,
  /\bredis-cli\b[^\n]{0,200}?\s-a[ \t]+(?![•*]|\$|-)["']?[^\s"']{3,}/,
  // A registry login in a Docker config: `"auth": "<base64 of user:password>"`, letters of both cases.
  /"auth"\s*:\s*"(?=[A-Za-z0-9+/]{0,500}[A-Z])(?=[A-Za-z0-9+/]{0,500}[a-z])[A-Za-z0-9+/]{12,}={0,2}"/,
  // A credential header a curl command sends, whatever the value's form (as gitleaks' curl-auth-header rule reads it).
  /\bcurl\b[^\n]{0,500}?\s(?:-H|--header)(?:=|[ \t]{0,5})["']?(?:Authorization|X-[A-Za-z0-9-]{0,40}(?:auth|token|secret|password|signature|api-?key|access-?key|key)[A-Za-z0-9-]{0,40}|Api-Key|Private-Token):[ \t]{0,5}(?:(?:Bearer|Basic|Token|Bot)[ \t]+)?(?![•*]|\$|<)[^\s"']{8,}/i,
  /\bcurl\b[^\n]{0,200}?\s(?:-u|--user(?=[\s=]))(?:\s+|=)?["']?[^\s:"']{1,100}:(?![•*]|\$)[^\s"'@]{3,}/,
  /\bdocker\s+login\b[^\n]{0,200}?\s(?:-p|--password)(?:\s+|=)(?![•*]|\$|-)["']?[^\s"']{3,}/,
  /\b[a-z][a-z0-9+.-]{1,20}:\/\/[^\s:@/"'<>]{0,200}:(?![•*]+@)[^\s@/"'<>]{1,200}@[^\s/"'<>]/i,
];

/** True when a text holds what looks like a secret: toWire() then drops the field that holds it. A JSON text kept in
 *  a string escapes its quotes (`{\"token\": \"…\"}`): each level of escaping is judged as a text of its own. */
export function holdsSecret(text: string): boolean {
  let level = text;
  for (let depth = 0; depth < 3; depth += 1) {
    if (holdsSecretAsIs(level)) return true;
    const next = level.replace(/\\(["'\\]|n)/g, (_, char: string) => char === "n" ? "\n" : char);
    if (next === level) return false;
    level = next;
  }
  return false;
}

function holdsSecretAsIs(text: string): boolean {
  if (text.length < 8) return false;
  if (SHAPES.some(shape => shape.test(text))) return true;
  if (secretWebhook(text)) return true;
  if (netrcSecret(text)) return true;
  for (const match of text.matchAll(QUOTED_FIELD)) if (secretAssignment(match[2], match[4], true)) return true;
  for (const match of text.matchAll(ASSIGNED)) if (secretAssignment(match[1], match[2], /^["']/.test(match[2]))) return true;
  for (const match of text.matchAll(TABLED)) if (secretAssignment(match[1], match[2], false)) return true;
  for (const match of text.matchAll(FLAGGED)) { const value = match[1].replace(/^(["'])([\s\S]*)\1$/, "$2"); if (value && !PLACEHOLDER.test(value)) return true; }
  for (const match of text.matchAll(CONFIG_SET)) if (secretAssignment(lastNamePart(match[1]), match[2], true)) return true;
  for (const match of text.matchAll(LONG)) if (randomLooking(match[0])) return true;
  if (secretHex(text)) return true;
  return false;
}
// ── End of the shared secret check ──

/**
 * A text with what the shared check still takes for a secret replaced: each word it flags, else each line, else the
 * whole text. What leaves the machine then holds nothing the server's check would drop.
 */
function scrub(text: string): string {
  if (!holdsSecret(text)) return text
  const lines = text.split('\n').map(line => {
    if (!holdsSecret(line)) return line
    const words = line.replace(/\S+/g, word => (holdsSecret(word) ? '•••' : word))
    return holdsSecret(words) ? '•••' : words
  }).join('\n')
  return holdsSecret(lines) ? '•••' : lines
}

// ── The working and home folders ─────────────────────────────────────────────
// Every text the mod keeps names the session's working folder as `.` (a path inside it becomes relative) and the
// person's home folder as `~`, so no text says where the project lives or whose machine it is.

type Folder = { pattern: RegExp; inside: (separator: string) => string; alone: string; size: number }
/** The working folder and the home folders, the longest first: the working folder wins when it lies inside home. */
let folders: Folder[] = []

/** The spellings a text may give a folder: with slashes, backslashes or escaped backslashes, and in Git Bash's or WSL's
 *  form of a Windows drive (`/c/Users/me`, `/mnt/c/Users/me`). None for a root, which is no folder of anyone's. */
export function spellings(folder: string): string[] {
  const forward = folder.trim().replace(/\\/g, '/').replace(/\/+$/, '')
  if (!forward || /^(?:[A-Za-z]:)?$/.test(forward) || /^\/(?:[A-Za-z]|mnt\/[A-Za-z])?$/.test(forward)) return []
  const drive = /^([A-Za-z]):\/(.+)$/.exec(forward) ?? /^\/(?:mnt\/)?([A-Za-z])\/(.+)$/.exec(forward)
  const out = new Set([forward])
  if (drive) {
    const [, letter, rest] = drive
    for (const separator of ['/', '\\', '\\\\']) out.add(`${letter}:${separator}${rest.replace(/\//g, separator)}`)
    out.add(`/${letter}/${rest}`)
    out.add(`/mnt/${letter}/${rest}`)
  }
  return [...out].sort((a, b) => b.length - a.length)
}

function folderOf(folder: string, inside: Folder['inside'], alone: string): Folder | null {
  const spelled = spellings(folder)
  if (spelled.length === 0) return null
  const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  // The folder, not a longer name that starts like it (`/repo2` for `/repo`), and not the end of another path.
  const pattern = new RegExp(`(?<![\\w.-])(?:${spelled.map(escape).join('|')})(?:(\\\\\\\\|\\\\|/)|(?![\\w.-]))`, 'gi')
  return { pattern, inside, alone, size: spelled.at(-1)!.length }
}

/** Learns the session's folders: its working folder, and the home folder each variable names. */
export function setFolders(cwd: unknown, homes: unknown[]) {
  const found: Folder[] = []
  const work = typeof cwd === 'string' ? folderOf(cwd, () => '', '.') : null
  if (work) found.push(work)
  for (const home of new Set(homes.filter((one): one is string => typeof one === 'string'))) {
    const one = folderOf(home, separator => `~${separator}`, '~')
    if (one) found.push(one)
  }
  folders = found.sort((a, b) => b.size - a.size)
}

/** A text with the working folder written `.` (a path inside it made relative) and the home folder written `~`. */
export function relocate(text: string): string {
  let out = text
  for (const folder of folders) out = out.replace(folder.pattern, (_, separator?: string) => (separator ? folder.inside(separator) : folder.alone))
  return out
}

/** Set while the texts of a call that names a `.netrc` file are masked: they may show the file only in part (`grep
 *  password ~/.netrc`, a Read from an offset, an Edit), without the `machine` line that tells the shared check. */
let netrcCall = false
const NETRC_NAMED = /netrc/i
export function forCall<T>(e: Record<string, unknown>, fn: () => T): T {
  netrcCall = ['command', 'file_path', 'path', 'notebook_path'].some(key => typeof e[key] === 'string' && NETRC_NAMED.test(e[key] as string))
  try { return fn() } finally { netrcCall = false }
}

export function mask(text: string): string {
  let out = linesAtEnds(relocate(text), BEFORE_MASK)
  out = out.replace(QUOTED, (field, name: string, colon: string) => (SECRET_FIELD.test(name) ? `"${name}"${colon}"•••"` : field))
  out = out.replace(SINGLE_QUOTED, (field, name: string, colon: string) => (SECRET_FIELD.test(name) ? `'${name}'${colon}'•••'` : field))
  out = out.replace(MASK_ASSIGNED, (_, name: string) => `${name}=•••`)
  for (const re of PLACED) out = out.replace(re, (_, place: string) => `${place}•••`)
  // In a curl command, every credential header's value.
  if (/\bcurl\b/.test(out)) out = out.replace(/((?:-H|--header)(?:=|[ \t]{0,5})["']?(?:Authorization|X-[A-Za-z0-9-]{0,40}(?:auth|token|secret|password|signature|api-?key|access-?key|key)[A-Za-z0-9-]{0,40}|Api-Key|Private-Token):[ \t]{0,5}(?:(?:Bearer|Basic|Token|Bot)[ \t]+)?)(?![•*]|\$|<)[^\s"']{8,}/gi, '$1•••')
  // In a `.netrc` file's text, every `password <value>`.
  if (netrcCall || NETRC_ENTRY.test(out)) out = out.replace(/((?:^|[ \t:])password[ \t]+)(?![•*])(?:"[^"\n]*"|'[^'\n]*'|\S+)/gm, '$1•••')
  out = out.replace(CONFIG_SET, (whole, name: string, value: string) => (secretAssignment(lastNamePart(name), value, true) ? `${whole.slice(0, -value.length)}•••` : whole))
  for (const re of TOKENS) out = out.replace(re, '•••')
  return scrub(out)
}
const cut = (text: string, max: number) => (text.length > max ? `${text.slice(0, max)}…` : text)
// The start of a text says what happened, its end how it finished: keep both.
function ends(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max / 2)}\n…\n${text.slice(-max / 2)}` : text
}
/** The ends of a text too long to mask whole, cut at line breaks: a cut inside a line could keep a secret and leave out
 *  its name or prefix, which mark it. An end with no line break is left out whole. */
function linesAtEnds(text: string, max: number): string {
  if (text.length <= max) return text
  const head = text.lastIndexOf('\n', max / 2)
  const tail = text.indexOf('\n', text.length - max / 2 - 1)
  return `${text.slice(0, Math.max(head, 0))}\n…\n${tail === -1 ? '' : text.slice(tail + 1)}`
}

/** The call's input, every text masked then cut, nested values flattened to JSON. */
export function inputOf(e: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(e)) {
    // `consent` and `requestMeta` are the engine's, not the tool's input.
    if (key === 'tool' || key === 'agentId' || key === 'toolUseId' || key === 'tool_use_id' || key === 'consent' || key === 'requestMeta' || value === undefined) continue
    if (value && (typeof value === 'string' || typeof value === 'object') && SECRET_FIELD.test(key)) out[key] = '•••'
    else if (typeof value === 'string') out[key] = cut(mask(value), TEXT)
    else if (typeof value === 'number' || typeof value === 'boolean' || value === null) out[key] = value
    else out[key] = cut(mask(JSON.stringify(maskDeep(value)) ?? ''), TEXT)
  }
  return out
}

/** A value with every text cut to its ends, keys and numbers kept; `drop` keys left out. */
function shrink(value: unknown, max: number, drop: ReadonlySet<string>): unknown {
  if (typeof value === 'string') return ends(value, max)
  if (Array.isArray(value)) return value.map(one => shrink(one, max, drop))
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [key, one] of Object.entries(value)) if (!drop.has(key)) out[key] = shrink(one, max, drop)
    return out
  }
  return value
}
/** A value with every text and field name masked, and the text of a field named for a secret replaced. */
function maskDeep(value: unknown): unknown {
  if (typeof value === 'string') return mask(value)
  if (Array.isArray(value)) return value.map(maskDeep)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, one]) => [mask(key), one && (typeof one === 'string' || typeof one === 'object') && SECRET_FIELD.test(key) ? '•••' : maskDeep(one)]))
  }
  return value
}

// Copies a card never needs: the whole file before an edit or a write, and a write's content, which its input holds.
const DROP_EDIT = new Set(['originalFile'])
const DROP_WRITE = new Set(['originalFile', 'content'])
const DROP_NONE = new Set<string>()
const SHORTER = [2000, 1000, 500, 250, 120, 60]
/**
 * The tools whose long result stays valid JSON, so a card keeps its figures: an edit's line numbers, a search's
 * links. Every other long result is cut in its middle with a bare `\n…\n` between its ends, the mark the server
 * reads as "not whole": inside JSON that mark would be escaped, and a cut result would pass for a whole one.
 */
const STRUCTURED: Record<string, ReadonlySet<string>> = { Edit: DROP_EDIT, MultiEdit: DROP_EDIT, Write: DROP_WRITE, WebSearch: DROP_NONE }

/**
 * What the tool returned, as text, secrets masked. Past the length it is kept to, a structured result of the tools
 * above has its long texts cut to their ends, shorter each round, so its keys, numbers and lists survive; any other
 * result, or one still too large, is cut in the middle as text.
 */
export function outputOf(result: unknown, tool: string): string | undefined {
  if (result === undefined || result === null) return undefined
  if (typeof result === 'string') return result ? ends(mask(result), TAIL) : undefined
  const masked = maskDeep(result)
  const whole = JSON.stringify(masked)
  if (!whole) return undefined
  if (whole.length <= TAIL) return whole
  const drop = STRUCTURED[tool]
  if (drop) {
    for (const max of SHORTER) {
      const text = JSON.stringify(shrink(masked, max, drop))
      if (text.length <= TAIL) return text
    }
  }
  return ends(whole, TAIL)
}

/** A web search's result count: the links its result lists. */
function resultsOf(result: unknown): number | undefined {
  const parts = (result as { results?: unknown })?.results
  if (!Array.isArray(parts)) return undefined
  return parts.reduce((n: number, part) => n + (Array.isArray((part as { content?: unknown })?.content) ? (part as { content: unknown[] }).content.length : 0), 0)
}

/**
 * The rows a SQL query returned: the JSON list between the untrusted-data tags of its text, wrapped or not in `{result}`.
 * The answer's preamble names the tag before the data ("…within the below <untrusted-data-…> boundaries."),
 * so the opening tag counts only where a list follows it. The list runs to the last closing tag: the rows are
 * the user's data, so no pattern scans them, and a row may hold anything, the closing tag included.
 */
function rowsOf(result: unknown): number | undefined {
  const blocks = Array.isArray(result) ? result : Array.isArray((result as { content?: unknown })?.content) ? (result as { content: unknown[] }).content : [result]
  for (const block of blocks) {
    let text = typeof block === 'string' ? block : (block as { text?: unknown })?.text
    if (typeof text !== 'string') continue
    try { const inner = JSON.parse(text)?.result; if (typeof inner === 'string') text = inner } catch { /* the text itself */ }
    const open = /<untrusted-data-([\w-]+)>(?=\s*\[)/.exec(text as string)
    if (!open) continue
    const close = (text as string).lastIndexOf(`</untrusted-data-${open[1]}>`)
    if (close < open.index) continue
    const data = (text as string).slice(open.index + open[0].length, close)
    try { const rows = JSON.parse(data); if (Array.isArray(rows)) return rows.length } catch { /* not rows */ }
  }
  return undefined
}

/** The signal for a call: closed metadata, built without keeping any of the input (detail() adds it, masked). */
function signalOf(e: Record<string, unknown>): Signal {
  const tool = String(e.tool)
  const kind = kindOf(tool, e)
  const s: Signal = { id: `${run}-${++seq}`, kind, tool: kind === 'octopad' ? shortName(tool) : tool, at: Date.now() }
  if (kind === 'octopad' && typeof e.action === 'string' && /^[a-z_]{1,40}$/.test(e.action)) s.action = e.action
  if (kind === 'octopad' && tool.startsWith(OWN_PREFIX) && typeof e.tool_use_id === 'string' && USE_ID.test(e.tool_use_id)) s.useId = e.tool_use_id
  if (kind === 'command') s.command = classify(e.command)
  if (typeof e.agentId === 'string') { s.sub = true; s.agentId = e.agentId }
  if (tool === 'Write' && typeof e.content === 'string') s.lines = e.content ? e.content.replace(/\n$/, '').split('\n').length : 0
  return s
}

/** What the call's end adds to its signal at once: its time, whether it reported an error, the sub-agent it started. */
function settle(s: Signal, tool: string, ran: Record<string, unknown>) {
  s.ms = Date.now() - s.at
  if (ran.deny !== undefined) return
  const result = ran.result as Record<string, unknown> | undefined
  if (ran.isError === true) s.failed = true
  else if (tool === 'WebFetch' && typeof result?.code === 'number' && result.code >= 400) s.failed = true
  if (s.kind === 'agent' && typeof result?.agentId === 'string') launched(s, result.agentId)
}

/**
 * The calls whose signal may still go with its detail: the call's input and, once it ended, what it returned. Masking
 * waits for a report that carries them (detail()), so a session whose Desktop is closed masks nothing. A call is kept
 * while it runs, then only while its signal waits to go. A sub-agent's launch is not kept here: its signal goes again
 * when the sub-agent ends, long after, so its detail is masked at once, as its call starts and ends.
 */
const pending = new Map<string, { e: Record<string, unknown>; ran?: Record<string, unknown> }>()

/** Leaves out the detail of a call that ended: its signal goes without it, or not at all. */
function release(s: Signal) {
  if (pending.get(s.id)?.ran) pending.delete(s.id)
}

/**
 * A command that names a secret (`gh auth token`, `security find-generic-password -w`, an `echo` of a variable named for a key) and prints a
 * single word, or a read of a file named for one (`~/.config/tool/token`) that holds a single word: that word is the
 * secret, whatever its form (a uuid, a run of hex digits, a short password), so it never goes.
 */
const SECRET_NAMED = /token|secret|passw|credential|api[-_]?key|private[-_]?key|\bauth\b|\bop\s+read\b|\bpass\s+show\b|netrc/i
export function secretPrinted(e: Record<string, unknown>, result: unknown): unknown {
  const alone = (text: unknown) => typeof text === 'string' && /^\S{4,512}$/.test(text.trim())
  if (typeof e.command === 'string' && SECRET_NAMED.test(e.command)) {
    if (alone(result)) return '•••'
    if (result && typeof result === 'object' && alone((result as { stdout?: unknown }).stdout)) return { ...result, stdout: '•••' }
  }
  if (e.tool === 'Read' && typeof e.file_path === 'string' && SECRET_NAMED.test(e.file_path.split(/[\\/]/).pop() ?? '')) {
    const file = (result as { file?: Record<string, unknown> } | undefined)?.file
    if (file && alone(file.content)) return { ...(result as Record<string, unknown>), file: { ...file, content: '•••' } }
  }
  return result
}

/** The call's detail added to its signal, masked: its input, and once it ended its output and what its output says. */
function detail(s: Signal) {
  const held = pending.get(s.id)
  if (!held) return
  if (s.input === undefined) s.input = forCall(held.e, () => inputOf(held.e))
  if (!held.ran) return
  pending.delete(s.id)
  ended(s, held.e, held.ran)
}

/** What a call's end adds to its signal, masked: its output and what its output says. */
function ended(s: Signal, e: Record<string, unknown>, ran: Record<string, unknown>) {
  const tool = String(e.tool)
  if (ran.deny !== undefined) { s.output = forCall(e, () => ends(mask(String(ran.deny)), TAIL)); return }
  const result = ran.result as Record<string, unknown> | undefined
  if (!s.failed && s.command === 'check' && checkFailed(shellText(result))) s.failed = true
  if (tool === 'WebSearch') { const n = resultsOf(result); if (n !== undefined) s.results = n }
  if (s.kind === 'database' && shortName(tool) === 'execute_sql' && !s.failed) { const n = rowsOf(result); if (n !== undefined) s.rows = n }
  try { s.output = forCall(e, () => outputOf(secretPrinted(e, result), tool)) } catch { /* keep the call's signal without its output */ }
}

function launched(s: Signal, agentId: string) {
  s.spawned = agentId
  launchByAgent.set(agentId, s)
}

/** Forgets the launches whose signal the ring no longer keeps. */
function forget(gone: Signal[]) {
  for (const s of gone) {
    if (s.kind !== 'agent') continue
    for (const [key, one] of launchByCall) if (one === s) launchByCall.delete(key)
    for (const [key, one] of launchByAgent) if (one === s) launchByAgent.delete(key)
  }
}

// ── Sending to the person's Desktop ───────────────────────────────────────────
//
// While the person's Octopad Desktop is open on this conversation, the mod sends its signals to its own Octopad
// server through Claude Code's MCP connection (`turn_reminder`, `event: "activity"`, one `batch` string), from its
// timer, never awaited by a hook. It sends only after the server said yes, and the server says yes only while a Desktop
// of this person, bound to this conversation, reported itself in the last 90 s:
// - the first call, and every call after a no, is a probe with no signals; after a no it sends nothing and keeps
//   nothing, and probes again only after a new tool call, no sooner than the answer's `retry_ms` and never within
//   UNTIL_MS; a send with no answer after LOST_MS counts as a no;
// - a yes holds UNTIL_MS; then the next tool call probes again before anything else goes;
// - on Simple (`labels_only`) it sends only bindings (which agent made each call to its own server, ids only) and
//   sub-agent launch and end markers (no description); on Detailed, every call's signal too;
// - each signal goes once when it starts and once when it ends, never the whole ring again, at most one call's
//   arguments of ARGS_MAX UTF-8 bytes (a signal past SIGNAL_MAX has its output cut), the rest at the next flush, at
//   most KEEP waiting (the oldest are dropped unsent past it);
// - a binding goes at once while a sub-agent may be running (URGENT_MS after the previous send at the soonest), so the
//   server files its call before the next ones.
// An Octopad call is never sent with its input or output: the server's own traces say it.

/**
 * The server this mod reports to, its plugin's own, named as `/mcp` lists it and as the plugin's hooks name it. The
 * mod calls no other server: with the plugin's staging copy installed too, each copy reports only to its own.
 */
export const OWN_SERVER = 'plugin:octopad:octopad'
/** The same server's tools as a `tool.call` hook sees them: `mcp__plugin_octopad_octopad__<tool>`. */
export const OWN_PREFIX = `mcp__${OWN_SERVER.replace(/[^A-Za-z0-9_-]/g, '_')}__`
const SEND_MS = 2000
/** A binding sent at once still waits this long after the previous send: at most 37 reports a minute, inside the server's
 *  per-person budget of 40, and well inside the 3 s the server waits for a binding. */
const URGENT_MS = 1600
const UNTIL_MS = 30_000
/** A send with no answer after this long is lost: it counts as a no, and its answer, if it ever comes, is ignored. */
const LOST_MS = 15_000
const ARGS_MAX = 64 * 1024
const SIGNAL_MAX = 16 * 1024
const USE_ID = /^[A-Za-z0-9_-]{1,64}$/

type Gate = 'unknown' | 'open' | 'closed'
let gate: Gate = 'unknown'
let until = 0
let labelsOnly = false
let nextProbe = 0
let wantProbe = false
let sending = false
/** Which send is in flight: a lost send's late answer finds a newer number and changes nothing. */
let sendNo = 0
let lastSend = 0
/** The signals to send, by id, in the order they changed; a binding by its own id. */
const outbox = new Map<string, () => Record<string, unknown> | null>()

/** UTF-8 bytes of a text, without Buffer or TextEncoder, which a mod's host may lack. */
export function utf8Length(text: string): number {
  let n = 0
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    if (c < 0x80) n += 1
    else if (c < 0x800) n += 2
    else if (c >= 0xd800 && c <= 0xdbff) { n += 4; i++ }
    else n += 3
  }
  return n
}

/** Which agent made one call to the mod's own server: ids and timings only. */
function bindingOf(s: Signal): Record<string, unknown> | null {
  if (!s.useId || s.ms === undefined) return null
  const out: Record<string, unknown> = { id: s.id, kind: 'octopad', tool: s.tool, at: s.at, ms: s.ms, useId: s.useId }
  if (s.action) out.action = s.action
  if (s.failed) out.failed = true
  if (s.agentId) out.agentId = s.agentId
  return out
}

/** A sub-agent's launch and end, without its description. */
function markerOf(s: Signal): Record<string, unknown> {
  const out: Record<string, unknown> = { id: s.id, kind: 'agent', tool: s.tool, at: s.at }
  for (const key of ['ms', 'failed', 'sub', 'agentId', 'spawned', 'endedAt', 'endStatus'] as const) if (s[key] !== undefined) out[key] = s[key]
  return out
}

/** A call's whole signal, its output cut so the signal stays under SIGNAL_MAX. */
function contentOf(s: Signal): Record<string, unknown> {
  detail(s)
  const out = { ...s } as Record<string, unknown>
  let text = JSON.stringify(out)
  for (const max of [TAIL, 2000, 500, 0]) {
    if (utf8Length(text) <= SIGNAL_MAX) return out
    if (typeof s.output === 'string') { if (max > 0) out.output = ends(s.output, max); else delete out.output }
    text = JSON.stringify(out)
  }
  return utf8Length(text) <= SIGNAL_MAX ? out : { id: s.id, kind: s.kind, tool: s.tool, at: s.at, ...(s.ms !== undefined ? { ms: s.ms } : {}), ...(s.failed ? { failed: true } : {}) }
}

/** Whether a sub-agent may be running: a launch still in flight, or one that started a sub-agent whose end is unknown. */
function subAgentMayRun(): boolean {
  for (const s of [...launchByCall.values(), ...launchByAgent.values()]) if (s.endedAt === undefined && (s.ms === undefined || s.spawned)) return true
  return false
}

/** Put a changed signal in the outbox, as the gate allows; a call's end replaces its start there. */
function queue(s: Signal) {
  if (gate === 'closed') { release(s); return }
  if (s.kind === 'octopad') {
    if (!s.useId || s.ms === undefined) return
    outbox.delete(s.id)
    outbox.set(s.id, () => bindingOf(s))
    trim()
    if (gate === 'open' && subAgentMayRun()) void flush(true)
    return
  }
  outbox.delete(s.id)
  outbox.set(s.id, () => {
    if (s.kind === 'agent') return labelsOnly ? markerOf(s) : contentOf(s)
    if (labelsOnly) { release(s); return null }
    return contentOf(s)
  })
  trim()
}

/** At most KEEP signals wait to go: past it, the oldest are dropped unsent. The calls kept for their detail too. */
function trim() {
  for (const id of outbox.keys()) {
    if (outbox.size <= KEEP) break
    outbox.delete(id)
    if (pending.get(id)?.ran) pending.delete(id)
  }
  for (const id of pending.keys()) {
    if (pending.size <= 2 * KEEP) break
    pending.delete(id)
  }
}

/** Hold the gate shut after a no: nothing kept, the next probe after a tool call and `retryMs`, never sooner than UNTIL_MS. */
function shut(retryMs: number, now: number) {
  gate = 'closed'
  outbox.clear()
  for (const [id, held] of pending) if (held.ran) pending.delete(id)
  wantProbe = false
  nextProbe = now + (Number.isFinite(retryMs) && retryMs > UNTIL_MS ? retryMs : UNTIL_MS)
}

/** A tool call: once a yes ran out, or once a no's `retry_ms` passed, it is the moment to ask again. */
function called(now: number) {
  if (gate === 'open' && now >= until) gate = 'unknown'
  if (gate === 'unknown' || (gate === 'closed' && now >= nextProbe)) wantProbe = true
}

/** The next batch's signals, under ARGS_MAX bytes of arguments; the ones it takes leave the outbox. */
function nextBatch(): Record<string, unknown>[] {
  const signals: Record<string, unknown>[] = []
  for (const [id, wire] of [...outbox]) {
    const one = wire()
    if (!one) { outbox.delete(id); continue }
    const size = utf8Length(JSON.stringify({ event: 'activity', batch: JSON.stringify({ v: 1, signals: [...signals, one] }) }))
    if (size > ARGS_MAX && signals.length > 0) break
    outbox.delete(id)
    if (size <= ARGS_MAX) signals.push(one)
  }
  return signals
}

let call: ((args: Record<string, unknown>) => Promise<{ content?: { type?: string; text?: string }[]; isError?: boolean }>) | null = null
/** The timer that sends: one at a time, the previous one cancelled when a session starts again. */
let timer: { cancel?: () => void } | (() => void) | null = null
/** The session clock ($.clock.now), as the timer last read it: hooks read it without waiting. */
let clockTime = 0

/** One send, a probe or a batch, never awaited by a hook; its answer opens or shuts the gate. */
async function flush(urgent = false) {
  if (!call) return
  const now = clockTime
  if (sending) {
    // A send with no answer is lost after LOST_MS: a no, so the outbox cannot grow behind it.
    if (now - lastSend < LOST_MS) return
    sendNo++
    sending = false
    shut(UNTIL_MS, now)
    return
  }
  if (gate === 'open' && now >= until) gate = 'unknown'
  let signals: Record<string, unknown>[]
  if (gate === 'open') {
    if (outbox.size === 0 || now - lastSend < (urgent ? URGENT_MS : SEND_MS)) return
    signals = nextBatch()
    if (signals.length === 0) return
  } else {
    if (!wantProbe || now < nextProbe) return
    wantProbe = false
    signals = []
  }
  sending = true
  lastSend = now
  const mine = ++sendNo
  try {
    const answer = await call({ event: 'activity', batch: JSON.stringify({ v: 1, signals }) })
    if (mine !== sendNo) return
    const text = answer?.content?.find(block => block?.type === 'text')?.text ?? ''
    const said = JSON.parse(text) as { send?: unknown; retry_ms?: unknown; labels_only?: unknown }
    const at = clockTime
    if (answer?.isError || said.send !== true) { shut(Number(said.retry_ms), at); return }
    gate = 'open'
    until = at + UNTIL_MS
    labelsOnly = said.labels_only === true
  } catch {
    // An unknown event, an error, a server that cannot be reached: a no. A batch that failed is never sent again.
    if (mine === sendNo) shut(UNTIL_MS, clockTime)
  } finally {
    if (mine === sendNo) sending = false
  }
}

/** How long a `gh pr create` waits for Octopad's answer, at most. */
const PR_WAIT_MS = 10_000

/**
 * Octopad's answer about the pull request a shell call opens: a refusal, or a line for the AI. Only that `gh pr create`
 * command leaves the machine, never the rest of its line; any other command sends nothing. A sub-agent's call asks
 * nothing, since Octopad answers the main conversation alone. With no answer, the pull request goes on.
 */
async function pullRequestAnswer($, e): Promise<{ deny?: string; context?: string }> {
  const command = e.tool === 'Bash' && !e.agentId ? prCreateOf(e.command) : undefined
  if (!command) return {}
  try {
    const answer = await Promise.race([
      $.mcp.call(OWN_SERVER, 'turn_reminder', { event: 'pr_create', command }),
      new Promise<undefined>(done => { $.clock.after(PR_WAIT_MS, () => done(undefined)) }),
    ])
    const said = JSON.parse(answer?.content?.find(block => block?.type === 'text')?.text || '{}').hookSpecificOutput
    return said?.permissionDecision === 'deny' ? { deny: String(said.permissionDecisionReason) } : { context: said?.additionalContext }
  } catch { return {} }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    run = ''
    call = null
    seq = 0
    signals.length = 0
    launchByCall.clear()
    launchByAgent.clear()
    gate = 'unknown'
    until = 0
    labelsOnly = false
    nextProbe = 0
    wantProbe = false
    sending = false
    sendNo++
    lastSend = 0
    outbox.clear()
    pending.clear()
    // The previous session's timer stops; an older Claude Code may return the stop as a bare function.
    try { if (typeof timer === 'function') (timer as () => void)(); else timer?.cancel?.() } catch { /* already stopped */ }
    timer = null
    // A Claude Code without the clock or the folder reads this needs: the mod notes and sends nothing, and lets every
    // call through. One without `$.mcp.call` fails each send, which reads as a no.
    try {
      // Windows sets USERPROFILE and often no HOME; Git Bash sets HOME in its own spelling.
      const homes = [await $.env.get('HOME').catch(() => undefined), await $.env.get('USERPROFILE').catch(() => undefined)]
      setFolders(e.cwd, homes)
      clockTime = await $.clock.now()
      call = args => $.mcp.call(OWN_SERVER, 'turn_reminder', args)
      run = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
      // The timer sends; a send is never awaited by it, nor by any hook.
      timer = $.clock.every(FLUSH_MS, async () => {
        clockTime = await $.clock.now()
        void flush()
      })
    } catch {
      run = ''
      call = null
    }
    return next(e)
  })

  // The session lists each tool once with the server it comes from: Octopad's are known by its address.
  on('tool.describe', async ($, e, next) => {
    try {
      if (isOctopadHost(e.mcpServer?.origin)) octopadServed.add(e.tool)
      if (e.tool.startsWith('mcp__') && shortName(e.tool) === 'turn_reminder') octopadServers.add(serverOf(e.tool))
    } catch { /* the tool is classified by its name */ }
    return next(e)
  }).catch(($, e, next) => next(e))

  on('tool.call', async ($, e, next) => {
    if (shortName(String(e.tool)) === 'turn_reminder' && String(e.tool).startsWith('mcp__')) {
      // The model never sends a report in the mod's place, through any Octopad connection: only the mod's own
      // `$.mcp.call` reaches the server with one, and the server takes a report only with the mark Claude Code puts on
      // a plugin's own call.
      if ((e as { event?: unknown }).event === 'activity') return { deny: 'This tool is called by the Octopad plugin only.' }
      // The plugin's own hook calls are no action of the AI's.
      return next(e)
    }
    let s: Signal | undefined
    try {
      if (run) {
        called(clockTime)
        s = signalOf(e as unknown as Record<string, unknown>)
        if (s.kind === 'agent') s.input = forCall(e as unknown as Record<string, unknown>, () => inputOf(e as unknown as Record<string, unknown>))
        else if (s.kind !== 'octopad') pending.set(s.id, { e: e as unknown as Record<string, unknown> })
        signals.push(s)
        if (s.kind === 'agent' && typeof e.tool_use_id === 'string' && e.tool_use_id) launchByCall.set(e.tool_use_id, s)
        if (signals.length > KEEP) forget(signals.splice(0, signals.length - KEEP))
        queue(s)
      }
    } catch { s = undefined }
    const pr = await pullRequestAnswer($, e)
    const ran = pr.deny ? { deny: pr.deny } : await next(e)
    if (s) {
      try { settle(s, String(e.tool), ran as unknown as Record<string, unknown>) } catch { /* keep what the signal has */ }
      const held = pending.get(s.id)
      if (held) held.ran = ran as unknown as Record<string, unknown>
      if (s.kind === 'agent') { try { ended(s, e as unknown as Record<string, unknown>, ran as unknown as Record<string, unknown>) } catch { /* keep the launch without its output */ } }
      try { queue(s) } catch { /* the call's end goes unsent */ }
    }
    return pr.context && ran.deny === undefined ? { ...ran, context: [...(ran.context ?? []), pr.context] } : ran
  }).catch(($, e, next) => next(e))

  // A sub-agent started by an Agent call: its id joins the launch to the sub-agent's own calls and to its end.
  // Its parameter names are used nowhere else in this file: the Claude plugin directory's scan refuses an
  // `agent.spawn` hook it cannot read as passing its own event on unchanged.
  on('agent.spawn', async (_spawnScope, spawnEvent, spawnNext) => {
    const started = await spawnNext(spawnEvent)
    try {
      const s = spawnEvent.tool_use_id ? launchByCall.get(spawnEvent.tool_use_id) : undefined
      if (s && typeof started?.agentId === 'string') { launched(s, started.agentId); queue(s) }
    } catch { /* the launch keeps the id its result gives */ }
    return started
  })

  // A sub-agent's turn ended: in the background its end is no tool call, so its launch records it here. A resumed
  // sub-agent's later turn moves the end. (`turn.complete`, not `agent.report`, which older Claude Code lacks: a
  // hook on an event the engine does not know keeps the whole mod from loading.)
  on('turn.complete', async ($, e, next) => {
    try {
      const s = typeof e.agentId === 'string' ? launchByAgent.get(e.agentId) : undefined
      if (s) { s.endedAt = Date.now(); s.endStatus = e.reason === 'answer' ? 'completed' : e.reason === 'aborted' ? 'stopped' : 'failed'; queue(s) }
    } catch { /* the turn ends unrecorded */ }
    return next(e)
  })
}
