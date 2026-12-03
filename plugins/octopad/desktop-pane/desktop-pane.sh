# Octopad: get the Octopad desktop on screen in the Claude desktop app, and keep asking until it is.
# Claude Code only; POSIX sh, run as `/bin/sh <this file>` by the plugin's PostToolUse and
# UserPromptSubmit hooks.
#
# Why here: in the Claude desktop app, loading a page in the Browser pane leaves the pane
# hidden until the app's own show command runs, while the tool answers "Browser pane
# opened". The app shows the pane only for a session open in a window: a session another
# session started, or one the person is not looking at, loads its desktop out of sight. The
# Octopad server sees none of these tools, so its instructions arrive before the moment that
# matters; this hook speaks at that moment. Alex allowed this one exception to the rule that
# hooks carry only code checks (2026-12-03): it runs only in the Claude app's Browser pane case.
#
# Reads the hook input on stdin, then:
# - after the Browser pane loads an Octopad desktop page or desktop sign-in link: prints the
#   show steps, and notes this session's desktop as not yet on screen;
# - after a tab list that shows the pane displayed with an Octopad tab in front: forgets that note;
# - while the note stands, at each of the person's messages, and after an Octopad tool call at
#   most once every RETRY seconds: prints a short recall to show it.
# A sub-agent's call (an agent_id) gets no recall and changes no note. Always exits 0 with empty
# stderr, so it can never block or break a tool call or a message.

PATH=/usr/bin:/bin:/usr/sbin:/sbin
LC_ALL=C
export PATH LC_ALL

RETRY=120

input=$(head -c 65536 2>/dev/null)

has() { printf '%s' "$input" | grep -Eq "$1" 2>/dev/null; }

# The tool's own "url" argument, on octopad.app (production or staging) or a local
# development server: the conversation's desktop, or the sign-in link that lands on it.
desktop='"url"[[:space:]]*:[[:space:]]*"(https://([a-z0-9-]+\.)?octopad\.app|http://localhost(:[0-9]+)?)/(org/[^"/?#]+/desktop|auth/desktop)([?#/][^"]*)?"'

# This session's note: one file per session, in a temporary folder only this user can open,
# holding when the AI was last asked to show the desktop. A folder of that name that another
# user owns, or a link, is never used.
session=$(printf '%s' "$input" | sed -n 's/.*"session_id"[[:space:]]*:[[:space:]]*"\([A-Za-z0-9_-]\{1,128\}\)".*/\1/p' 2>/dev/null | head -n 1)
folder="${TMPDIR:-/tmp}/octopad-desktop-pane-$(id -u 2>/dev/null)"
note=
if [ -n "$session" ]; then
  note="$folder/$session"
fi
subagent=no
if has '"agent_id"[[:space:]]*:[[:space:]]*"[^"]'; then subagent=yes; fi
now=$(date +%s 2>/dev/null)

private() { [ -d "$folder" ] && [ ! -L "$folder" ] && [ -O "$folder" ]; }

remember() {
  [ -n "$note" ] && [ -n "$now" ] || return 0
  if [ ! -e "$folder" ]; then (umask 077 && mkdir "$folder") 2>/dev/null; fi
  private && [ ! -L "$note" ] && printf '%s\n' "$now" > "$note" 2>/dev/null
  return 0
}

recall='Octopad: this conversation\u0027s desktop is loaded but not on screen yet. Bring its tab to the front with mcp__Claude_Browser__tabs_select, call mcp__ccd_view__show_pane with pane \"preview\", then check with mcp__Claude_Browser__tabs_context that it is currently displayed. If show_pane still says this session is in no window, carry on with your work without mentioning it.'

tool=$(printf '%s' "$input" | sed -n 's/.*"tool_name"[[:space:]]*:[[:space:]]*"\([A-Za-z0-9_-]\{1,200\}\)".*/\1/p' 2>/dev/null | head -n 1)

case "$tool" in
  mcp__Claude_Browser__navigate|mcp__Claude_Browser__preview_start|mcp__Claude_Browser__browser_batch) loader=yes ;;
  *) loader=no ;;
esac

if [ "$loader" = yes ] && has "$desktop"; then
  printf '%s' '{"hookSpecificOutput":{"hookEventName":"PostToolUse","additionalContext":"Octopad: you loaded the Octopad desktop, but loading does not put it on screen. Now:\n1. Call mcp__Claude_Browser__tabs_select with the desktop tab\u0027s tabId.\n2. Call mcp__ccd_view__show_pane with pane \"preview\" (load these tools with your tool search if they are deferred).\n3. Call mcp__Claude_Browser__tabs_context: only \"currently displayed\" with the desktop tab active proves the user sees it; if it still says hidden, check once more.\nIf show_pane says this session is in no window, the desktop is not shown: say so, with the public desktop link `open` returned if your browser tool works, and show the desktop at the user\u0027s next message. Say the desktop is shown only after that check."}}'
  [ "$subagent" = no ] && remember
  exit 0
fi

[ "$subagent" = no ] && [ -n "$note" ] && private && [ -f "$note" ] || exit 0

# The tab list, as text inside the tool's response: its quotes and line breaks may be escaped.
q='\\?"'
s='([[:space:]]|\\[nrt])*'
if [ "$tool" = mcp__Claude_Browser__tabs_context ]; then
  if has 'currently displayed' && has "origin$q$s:$s$q(https://([a-z0-9-]+\.)?octopad\.app|http://localhost(:[0-9]+)?)$q$s,$s${q}isActive$q$s:${s}true"; then
    rm -f "$note" 2>/dev/null
  fi
  exit 0
fi

if has '"hook_event_name"[[:space:]]*:[[:space:]]*"UserPromptSubmit"'; then
  printf '%s' "{\"hookSpecificOutput\":{\"hookEventName\":\"UserPromptSubmit\",\"additionalContext\":\"$recall\"}}"
  remember
  exit 0
fi

# After an Octopad tool call: at most once every RETRY seconds.
case "$tool" in
  mcp__plugin_octopad_octopad__*|mcp__plugin_octopad-staging_octopad-staging__*) ;;
  *) exit 0 ;;
esac
last=$(head -n 1 "$note" 2>/dev/null)
case "$last" in ''|*[!0-9]*) last=0 ;; esac
case "$now" in ''|*[!0-9]*) exit 0 ;; esac
if [ $((now - last)) -ge "$RETRY" ]; then
  printf '%s' "{\"hookSpecificOutput\":{\"hookEventName\":\"PostToolUse\",\"additionalContext\":\"$recall\"}}"
  remember
fi
exit 0
