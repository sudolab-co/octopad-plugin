// Keeps the Claude, Codex, Cursor and Antigravity distributions of plugins/octopad in step.
// Node built-ins only: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PLUGIN = join(ROOT, 'plugins', 'octopad');
const json = (path) => JSON.parse(readFileSync(path, 'utf8'));

const manifests = {
  claude: json(join(PLUGIN, '.claude-plugin', 'plugin.json')),
  codex: json(join(PLUGIN, '.codex-plugin', 'plugin.json')),
  cursor: json(join(PLUGIN, '.cursor-plugin', 'plugin.json')),
  antigravity: json(join(PLUGIN, '.antigravity-plugin', 'plugin.json')),
};
// Claude Code reads its hooks here, beside the mod (see "Claude Code's hooks sit in hooks/hooks.json").
const claudeHooks = json(join(PLUGIN, 'hooks', 'hooks.json')).hooks;

test('every manifest and octopad-session carry one version', () => {
  const session = readFileSync(join(PLUGIN, 'skills', 'octopad-session', 'SKILL.md'), 'utf8');
  const sessionVersion = session.match(/^Version: (\S+)\r?$/m)?.[1];
  assert.ok(sessionVersion, 'octopad-session has no Version: line');
  for (const [host, manifest] of Object.entries(manifests)) {
    assert.equal(manifest.version, sessionVersion, `${host} manifest version`);
  }
});

test('the manifests share name, description, author and repository', () => {
  for (const field of ['name', 'description', 'repository', 'license']) {
    assert.deepEqual(manifests.cursor[field], manifests.claude[field], `cursor ${field}`);
    assert.deepEqual(manifests.codex[field], manifests.claude[field], `codex ${field}`);
  }
  for (const field of ['name', 'description', 'author', 'homepage', 'repository', 'license', 'keywords']) {
    assert.deepEqual(manifests.antigravity[field], manifests.claude[field], `antigravity ${field}`);
  }
  assert.deepEqual(manifests.codex.author, manifests.claude.author, 'codex author');
  assert.equal(manifests.antigravity.author?.url, 'https://octopad.ai');
  // Cursor's manifest schema sets additionalProperties: false on author (allowing only name and email).
  assert.equal(manifests.cursor.author?.name, manifests.claude.author.name, 'cursor author.name');
  assert.equal(manifests.cursor.author?.url, undefined, 'cursor author.url must be omitted');
});

test('each marketplace points at plugins/octopad', () => {
  const sources = [
    json(join(ROOT, '.claude-plugin', 'marketplace.json')).plugins[0].source,
    json(join(ROOT, '.cursor-plugin', 'marketplace.json')).plugins[0].source,
    json(join(ROOT, '.agents', 'plugins', 'marketplace.json')).plugins[0].source.path,
  ];
  for (const source of sources) assert.equal(source, './plugins/octopad');
});

// Claude Code loads the hooks of the manifest and of hooks/hooks.json together, so one kept in both runs twice, and
// the Claude desktop app copies no plugin whose manifest sets hooks to an SSH machine.
test('Claude Code\'s hooks sit in hooks/hooks.json beside the mod, and none in its manifest', () => {
  const document = json(join(PLUGIN, 'hooks', 'hooks.json'));
  assert.deepEqual(Object.keys(document), ['modules', 'hooks']);
  assert.deepEqual(document.modules, ['./register.ts']);
  assert.equal(manifests.claude.hooks, undefined);
  // Codex reads hooks/hooks.json too when its manifest names no hooks file.
  assert.equal(manifests.codex.hooks, './hooks.codex.json');
});

test('the reminder hook calls turn_reminder on the plugin\'s own server, in Claude Code and Codex', () => {
  const server = Object.keys(json(join(PLUGIN, '.mcp.json')).mcpServers)[0];
  const handlers = (hooks) => (hooks.UserPromptSubmit ?? []).flatMap((entry) => entry.hooks);
  const claude = handlers(claudeHooks);
  assert.deepEqual(claude, [
    { type: 'mcp_tool', server: `plugin:${manifests.claude.name}:${server}`, tool: 'turn_reminder', timeout: 6 },
    // The desktop pane hook's recall at the person's message (tests/desktop-pane.test.mjs).
    { type: 'command', command: '/bin/sh "${CLAUDE_PLUGIN_ROOT}/desktop-pane/desktop-pane.sh"; exit 0', shell: 'bash', timeout: 10 },
  ]);
  const codex = handlers(json(join(PLUGIN, 'hooks.codex.json')).hooks);
  assert.deepEqual(codex, [{ type: 'mcp_tool', server, tool: 'turn_reminder', timeout: 2 }]);
});

test('the ChatGPT app matcher takes the production app\'s Octopad tools and nothing else', () => {
  const entry = json(join(PLUGIN, 'hooks.codex.json')).hooks.PreToolUse.find((e) => e.matcher.includes('codex_apps'));
  const matcher = new RegExp(entry.matcher);
  for (const tool of ['start_session', 'tasks', 'aggregate_tasks', 'crm_outreach_send']) {
    assert.ok(matcher.test(`mcp__codex_apps__octopad__${tool}`), tool);
    assert.ok(!matcher.test(`mcp__codex_apps__octopad__staging__octopad_staging_${tool}`), tool);
  }
  for (const other of ['mcp__octopad__tasks', 'mcp__codex_apps__notion__search', 'Bash']) assert.ok(!matcher.test(other), other);
});

// cmd.exe would look for a /bin/sh at the root of the current drive, where any local user can put
// one: the helper runs claude-session.cmd first, which exits 0, and the command for macOS and
// Linux begins with set -f, which cmd.exe fails on, so cmd.exe never looks for a program there.
test('the session hook runs claude-session.sh; the headersHelper runs claude-session.cmd, then claude-session.sh where that cannot run', () => {
  const entries = (claudeHooks.SessionStart ?? []).filter((entry) => entry.matcher === undefined);
  assert.deepEqual(entries, [{ hooks: [{ type: 'command', command: '/bin/sh "${CLAUDE_PLUGIN_ROOT}/claude-session/claude-session.sh" hook; exit 0', shell: 'bash', timeout: 10 }] }]);
  const server = json(join(PLUGIN, '.mcp.json')).mcpServers.octopad;
  assert.equal(server.headersHelper, '"${CLAUDE_PLUGIN_ROOT}/claude-session/claude-session.cmd" header || ( set -f && cd -P -- "${CLAUDE_PLUGIN_ROOT}/claude-session" && /bin/sh ./claude-session.sh header )');
  for (const file of ['claude-session.sh', 'claude-session.ps1', 'claude-session.cmd']) {
    assert.ok(existsSync(join(PLUGIN, 'claude-session', file)), `missing ${file}`);
  }
  // A shell that runs the .cmd stops at once; cmd.exe reads that line as a label.
  assert.match(readFileSync(join(PLUGIN, 'claude-session', 'claude-session.cmd'), 'utf8'), /^:; exit 1 #\r?\n@echo off\r?\n/);
  // Only Claude Code runs the helper: Codex, Cursor and Antigravity connect without it.
  assert.equal(json(join(PLUGIN, 'mcp.json')).mcpServers.octopad.headersHelper, undefined);
  assert.equal(json(join(PLUGIN, '.mcp.codex.json')).mcpServers.octopad.headersHelper, undefined);
  assert.equal(json(join(PLUGIN, 'mcp_config.json')).mcpServers.octopad.headersHelper, undefined);
});

// Without Git Bash, Claude Code on Windows runs a command hook that names no shell in PowerShell,
// in the project folder, and PowerShell reads /bin/sh as \bin\sh at the root of that folder's drive,
// where another user of the machine can put a program (sh.cmd, sh.bat, sh.exe). A hook that names
// "shell": "bash" never runs there: Claude Code refuses it before it starts any program.
test('every command hook asks for bash, so Claude Code never runs it in PowerShell', () => {
  const commands = Object.values(claudeHooks)
    .flatMap((entries) => entries.flatMap((entry) => entry.hooks))
    .filter((hook) => hook.type === 'command');
  assert.equal(commands.length, 3);
  for (const hook of commands) {
    assert.equal(hook.shell, 'bash', hook.command);
    // The exec form (`args`) spawns `command` directly and skips `shell`.
    assert.equal(hook.args, undefined, hook.command);
  }
});

test('the desktop pane hook runs after the Claude app Browser pane loads a page, lists, selects or opens its tabs, after show_pane, and after Octopad calls, in Claude Code only', () => {
  const entries = claudeHooks.PostToolUse ?? [];
  const matcher = 'mcp__Claude_Browser__navigate|mcp__Claude_Browser__preview_start|mcp__Claude_Browser__browser_batch|mcp__Claude_Browser__tabs_context|mcp__Claude_Browser__tabs_select|mcp__Claude_Browser__tabs_create|mcp__ccd_view__show_pane|mcp__plugin_octopad_octopad__.*';
  // The other PostToolUse entry reports a skill opening (matcher `Skill`).
  assert.deepEqual(entries.map((entry) => entry.matcher).sort(), ['Skill', matcher]);
  // Claude Code tests this matcher as an unanchored regular expression: it reaches the Browser pane
  // tools the hook needs, show_pane, and this plugin's own Octopad tools (not another Octopad
  // plugin's server).
  const pattern = new RegExp(matcher);
  for (const tool of ['mcp__Claude_Browser__navigate', 'mcp__Claude_Browser__tabs_context', 'mcp__Claude_Browser__tabs_select', 'mcp__Claude_Browser__tabs_create', 'mcp__ccd_view__show_pane', 'mcp__plugin_octopad_octopad__tasks']) assert.match(tool, pattern);
  for (const tool of ['Bash', 'mcp__Claude_Browser__computer', 'mcp__github__get_issue', 'mcp__plugin_octopad-staging_octopad-staging__desktop']) assert.doesNotMatch(tool, pattern);
  assert.deepEqual(entries.find((entry) => entry.matcher !== 'Skill'), {
    matcher,
    hooks: [{ type: 'command', command: '/bin/sh "${CLAUDE_PLUGIN_ROOT}/desktop-pane/desktop-pane.sh"; exit 0', shell: 'bash', timeout: 10 }],
  });
  assert.ok(existsSync(join(PLUGIN, 'desktop-pane', 'desktop-pane.sh')));
  // Codex's own PostToolUse hook is the activity report (tests/codex-activity.test.mjs), never the pane reminder.
  assert.deepEqual(json(join(PLUGIN, 'hooks.codex.json')).hooks.PostToolUse, [{
    // The `desktop` tool of the plugin's own server, whatever its name (octopad, or the staging copy's): the script
    // keeps only its own server's (tests/codex-activity.test.mjs).
    matcher: 'Bash|apply_patch|mcp__octopad.*__desktop',
    // On Windows the hook does nothing: how Codex runs a plugin's command there is not checked yet.
    hooks: [{ type: 'command', command: 'node --no-warnings "${PLUGIN_ROOT}/hooks/codex-activity.mjs"', commandWindows: 'exit 0', async: true, timeout: 15 }],
  }]);
  assert.ok(existsSync(join(PLUGIN, 'hooks', 'codex-activity.mjs')));
});

test('the moment hooks call turn_reminder with their event; Codex runs the compact call and the sub-agent start', () => {
  const server = `plugin:${manifests.claude.name}:${Object.keys(json(join(PLUGIN, '.mcp.json')).mcpServers)[0]}`;
  const call = (input, timeout = 10) => ({ type: 'mcp_tool', server, tool: 'turn_reminder', timeout, input });
  const agent = { agent_id: '${agent_id}' };
  const expected = {
    SubagentStart: [{ hooks: [call({ event: 'subagent_start', ...agent })] }],
    // Octopad answers nothing when a sub-agent ends, a skill opens or a message comes: the call only has to reach it.
    SubagentStop: [{ hooks: [call({ event: 'subagent_stop', ...agent }, 6)] }],
    PreCompact: [{ hooks: [call({ event: 'pre_compact', ...agent })] }],
  };
  for (const [event, entries] of Object.entries(expected)) assert.deepEqual(claudeHooks[event], entries, event);
  // No hook sends a shell command: Claude Code's `if` filter runs a hook on commands it cannot split, whatever they
  // run. The mod reads the command on the machine and asks Octopad only about a pull request (register.test.ts).
  assert.equal(claudeHooks.PreToolUse, undefined);
  // No hook runs at the end of a turn, and none before a sub-agent launch.
  assert.equal(claudeHooks.Stop, undefined);
  const compact = (claudeHooks.SessionStart ?? []).filter((entry) => entry.matcher === 'compact');
  assert.deepEqual(compact, [{ matcher: 'compact', hooks: [call({ event: 'session_compact', ...agent })] }]);
  const skill = (claudeHooks.PostToolUse ?? []).filter((entry) => entry.matcher === 'Skill');
  assert.deepEqual(skill, [{ matcher: 'Skill', hooks: [call({ event: 'skill_opened', skill: '${tool_input.skill}', ...agent }, 2)] }]);
  // Codex's SessionStart event carries no agent_id, and a placeholder Codex cannot fill fails the
  // hook, so that entry sends the event alone; its SubagentStart event carries one, and its
  // session_id, which names the root conversation, since that hook's call names only the sub-agent's thread.
  const codex = json(join(PLUGIN, 'hooks.codex.json')).hooks;
  // PostToolUse is the activity report, a command hook that asks Octopad for no reminder (tests/codex-activity.test.mjs).
  assert.deepEqual(Object.keys(codex), ['UserPromptSubmit', 'SessionStart', 'PostToolUse', 'PreToolUse', 'SubagentStart']);
  const codexServer = Object.keys(json(join(PLUGIN, '.mcp.codex.json')).mcpServers)[0];
  assert.deepEqual(codex.SessionStart, [{ matcher: 'compact', hooks: [{ type: 'mcp_tool', server: codexServer, tool: 'turn_reminder', timeout: 2, input: { event: 'session_compact' } }] }]);
  assert.deepEqual(codex.SubagentStart, [{ hooks: [{ type: 'mcp_tool', server: codexServer, tool: 'turn_reminder', timeout: 10, input: { event: 'subagent_start', ...agent, session_id: '${session_id}' } }] }]);
  // Codex has no filter on the command: a local script answers before a shell command, and asks Octopad nothing (tests/codex-pr-create.test.mjs).
  // The second entry asks the plugin's server before a call to the ChatGPT app's Octopad tools, whose names
  // Codex gives as mcp__codex_apps__octopad__<tool>; it refuses the call and names the plugin's tool once that server is up.
  assert.deepEqual(codex.PreToolUse, [
    { matcher: 'Bash', hooks: [{ type: 'command', command: '/bin/sh "${PLUGIN_ROOT}/hooks/codex-pr-create.sh"', commandWindows: 'exit 0', timeout: 5 }] },
    { matcher: '^mcp__codex_apps__octopad__[a-z]+(_[a-z]+)*$', hooks: [{ type: 'mcp_tool', server: codexServer, tool: 'turn_reminder', timeout: 10, input: { event: 'connector_call', tool_name: '${tool_name}' } }] },
  ]);
});

test('the Cursor manifest references files that exist', () => {
  const { logo, skills, agents, mcpServers } = manifests.cursor;
  for (const path of [logo, skills, agents, mcpServers]) {
    assert.ok(existsSync(join(PLUGIN, path)), `missing ${path}`);
  }
  // Without its own `hooks`, Cursor reads hooks/hooks.json, which holds Claude Code's.
  assert.deepEqual(manifests.cursor.hooks, { version: 1, hooks: {} });
});

test('the Antigravity manifest uses only documented fields and references files that exist', () => {
  const allowed = new Set([
    '$schema', 'name', 'displayName', 'version', 'description', 'logo', 'suggestedPrompts',
    'author', 'homepage', 'repository', 'license', 'keywords', 'skills', 'extensions', 'disabled',
  ]);
  for (const key of Object.keys(manifests.antigravity)) {
    assert.ok(allowed.has(key), `unexpected Antigravity manifest field: ${key}`);
  }
  assert.equal(manifests.antigravity.$schema, 'https://antigravity.google/schemas/v1/plugin.json');
  assert.equal(manifests.antigravity.displayName, manifests.cursor.displayName);
  assert.ok(existsSync(join(PLUGIN, manifests.antigravity.logo)), `missing ${manifests.antigravity.logo}`);
  assert.ok(Array.isArray(manifests.antigravity.suggestedPrompts), 'suggestedPrompts must be an array');
  assert.ok(manifests.antigravity.suggestedPrompts.length >= 1 && manifests.antigravity.suggestedPrompts.length <= 3, 'suggestedPrompts must hold 1 to 3 entries');
  for (const prompt of manifests.antigravity.suggestedPrompts) {
    assert.equal(typeof prompt, 'string');
    assert.ok(prompt.trim().length > 0, 'suggestedPrompts entry must be non-empty');
  }
  assert.deepEqual(json(join(PLUGIN, 'mcp_config.json')), { mcpServers: { octopad: { url: 'https://mcp.octopad.app/mcp' } } });
  const agHooks = json(join(PLUGIN, 'hooks.json'));
  assert.deepEqual(Object.keys(agHooks), ['octopad']);
  assert.deepEqual(agHooks.octopad.SessionStart, [{ type: 'command', command: 'node --no-warnings ./hooks/antigravity-hooks.mjs SessionStart', timeout: 5 }]);
  assert.deepEqual(agHooks.octopad.PreToolUse, [{
    matcher: '^(run_command|write_file|edit_file|read_file|search_web)$',
    hooks: [{ type: 'command', command: 'node --no-warnings ./hooks/antigravity-hooks.mjs PreToolUse', timeout: 5 }],
  }]);
  assert.deepEqual(agHooks.octopad.PostToolUse, [{
    matcher: '^(run_command|write_file|edit_file|read_file|call_mcp_tool|search_web|invoke_subagent)$',
    hooks: [{ type: 'command', command: 'node --no-warnings ./hooks/antigravity-hooks.mjs PostToolUse', timeout: 5 }],
  }]);
  assert.deepEqual(agHooks.octopad.Stop, [{ type: 'command', command: 'node --no-warnings ./hooks/antigravity-hooks.mjs Stop', timeout: 5 }]);
  assert.ok(existsSync(join(PLUGIN, 'hooks', 'antigravity-hooks.mjs')));
});

test('the Cursor lane agents match the Claude lane agents, and agents/ stays absent for Antigravity', () => {
  const field = (text, name) => text.match(new RegExp(`^${name}: (.+?)\r?$`, 'm'))?.[1];
  const lanes = (dir) => readdirSync(join(PLUGIN, dir)).filter((file) => file.endsWith('.md')).sort();
  assert.equal(existsSync(join(PLUGIN, 'agents')), false, 'plugins/octopad/agents/ must not exist: Antigravity loads it unconditionally and fails on Claude model tiers');
  const claudeLanes = lanes('claude-agents');
  assert.deepEqual(manifests.claude.agents, claudeLanes.map((file) => `./claude-agents/${file}`));
  for (const rel of manifests.claude.agents) {
    assert.ok(existsSync(join(PLUGIN, rel)), `missing ${rel}`);
  }
  // `octoplan-fable-xhigh.md` stays absent from `cursor-agents/` while every saved route names Fable 5.2 and its
  // Cursor model slug is unverified, so Cursor cannot silently dispatch an older `claude-fable-5-1` lane (OPW-6).
  const expectedCursorLanes = claudeLanes.filter((file) => file !== 'octoplan-fable-xhigh.md');
  assert.deepEqual(lanes('cursor-agents'), expectedCursorLanes);
  for (const file of expectedCursorLanes) {
    const claude = readFileSync(join(PLUGIN, 'claude-agents', file), 'utf8');
    const cursor = readFileSync(join(PLUGIN, 'cursor-agents', file), 'utf8');
    for (const name of ['name', 'description']) {
      assert.equal(field(cursor, name), field(claude, name), `${file} ${name}`);
    }
    assert.match(field(cursor, 'model') ?? '', /^claude-[a-z0-9-]+\[effort=[a-z]+\]$/, `${file} model`);
    assert.match(cursor, /say so in your report to the session that launched you\./, `${file} mismatch target`);
    assert.doesNotMatch(cursor, /report to the supervisor/, `${file} stale supervisor target`);
  }
});

// Codex drops every parameter description of a tool whose input schema passes its limit, 5,000 bytes unless the
// server's configuration raises it; Octopad's largest schemas pass 30,000 bytes. The server repository's
// client-delivery test checks every Octopad schema against this value.
test('the Codex configuration raises the input schema limit past 5,000 bytes', () => {
  const limit = json(join(PLUGIN, '.mcp.codex.json')).mcpServers.octopad.tool_input_schema_max_bytes;
  assert.ok(Number.isSafeInteger(limit) && limit > 5000, `tool_input_schema_max_bytes is ${limit}`);
  // Claude Code refuses fields it does not know, and Cursor and Antigravity have no such limit: the field stays in the Codex file.
  for (const file of ['.mcp.json', 'mcp.json', 'mcp_config.json']) {
    assert.equal(json(join(PLUGIN, file)).mcpServers.octopad.tool_input_schema_max_bytes, undefined, file);
  }
});

test('the MCP configurations reach the same server', () => {
  const url = (file) => json(join(PLUGIN, file)).mcpServers.octopad.url;
  assert.equal(url('mcp.json'), url('.mcp.json'));
  assert.equal(url('.mcp.codex.json'), url('.mcp.json'));
  assert.equal(url('mcp_config.json'), url('.mcp.json'));
});

// Claude's skill format caps a description at 1,024 characters: past it, a client cuts the end or refuses the skill.
// Each description is one line in double quotes, so its length is read whole.
test('every skill has name and description frontmatter, the description within 1,024 characters, and a body Version: line', () => {
  const dir = join(PLUGIN, 'skills');
  for (const skill of readdirSync(dir)) {
    const text = readFileSync(join(dir, skill, 'SKILL.md'), 'utf8');
    assert.match(text, new RegExp(`^---\\r?\\nname: ${skill}\\r?\\n`), `${skill} name`);
    const description = text.match(/^description: "(.+)"\r?$/m)?.[1];
    assert.ok(description, `${skill} description, one line in double quotes`);
    assert.ok(description.length <= 1024, `${skill} description is ${description.length} characters`);
    const body = text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
    assert.match(body, /^Version: \S+\r?$/m, `${skill} body Version: line`);
  }
});

// The Claude Code mod reports only to the plugin's own server, named as its hooks name it; the staging copy's
// generator rewrites this one line, as it rewrites the hooks' server.
test("the Claude Code mod names the plugin's own server on one line", () => {
  const server = `plugin:${manifests.claude.name}:${Object.keys(json(join(PLUGIN, '.mcp.json')).mcpServers)[0]}`;
  const mod = readFileSync(join(PLUGIN, 'hooks', 'register.ts'), 'utf8');
  assert.deepEqual(mod.match(/^export const OWN_SERVER = .*$/gm), [`export const OWN_SERVER = '${server}'`]);
});
