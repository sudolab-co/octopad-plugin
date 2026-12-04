# Octopad: get the Octopad desktop on screen in the Claude desktop app, and keep asking until it is.
# Claude Code only; POSIX sh, run as `/bin/sh <this file>` by the plugin's PostToolUse and
# UserPromptSubmit hooks.
#
# Why here: in the Claude desktop app, loading a page in the Browser pane leaves the pane
# hidden until the app's own show command runs, while the tool answers "Browser pane
# opened". The app shows the pane only for a session open in a window: a session another
# session started, or one the person is not looking at, loads its desktop out of sight. The
# Octopad server sees none of these tools, and a hidden pane's page believes itself visible, so
# only this hook can speak at the moments that matter. It is the one exception to the rule that
# hooks carry only code checks, for the Claude app's Browser pane alone.
#
# Reads the hook input on stdin, then:
# - after the Browser pane loads an Octopad desktop page or desktop sign-in link: prints the
#   show steps, and notes this session's desktop as not yet on screen;
# - after a tab list (alone or in a batch) that shows the pane displayed with an Octopad tab
#   active: forgets that note;
# - while the note stands: at each of the person's messages, prints a short recall to show it;
#   after an Octopad tool call, prints it once the gap since the last recall has passed. The gap
#   starts at 2 minutes and doubles after each such recall, up to 10 minutes, so a session that
#   stays out of sight costs the AI little. After 5 recalls the note is forgotten: a person who
#   hid the pane or closed the desktop on purpose is not asked again for the rest of the session.
# A sub-agent's call (an agent_id) gets no recall and changes no note. Without a note folder,
# the hook exits after reading its input. Always exits 0 with empty stderr, so it can never
# block or break a tool call or a message.

PATH=/usr/bin:/bin:/usr/sbin:/sbin
LC_ALL=C
export PATH LC_ALL

FIRST_GAP=120
MAX_GAP=600
MAX_RECALLS=5

input=$(head -c 65536 2>/dev/null)

# A top-level field of the input: its first occurrence, which Claude Code writes before the
# tool's own input and output.
field() {
  case "$input" in
    *"\"$1\":\""*) v=${input#*\"$1\":\"} ;;
    *"\"$1\": \""*) v=${input#*\"$1\": \"} ;;
    *) v= ; return ;;
  esac
  v=${v%%\"*}
}

field tool_name; tool=$v
field hook_event_name; event=$v
field session_id; session=$v
case "$session" in *[!A-Za-z0-9_-]*) session= ;; esac
[ ${#session} -le 128 ] || session=
# Any agent_id at all, even inside the tool's input, counts as a sub-agent: at worst a recall
# is skipped.
subagent=no
case "$input" in *'"agent_id":"'[!\"]*|*'"agent_id": "'[!\"]*) subagent=yes ;; esac

has() { printf '%s' "$input" | grep -Eq "$1" 2>/dev/null; }

case "$tool" in
  mcp__Claude_Browser__navigate|mcp__Claude_Browser__preview_start|mcp__Claude_Browser__browser_batch) loader=yes ;;
  *) loader=no ;;
esac

# Fast path: no note folder of anyone's, and nothing loaded now, means nothing to do.
if [ "$loader" = no ]; then
  set -- "${TMPDIR:-/tmp}"/octopad-desktop-pane-*
  [ -e "$1" ] || exit 0
fi

# This session's note: one file per session, in a temporary folder only this user can open.
# Line 1: when the AI was last recalled; line 2: the gap before the next recall after an
# Octopad call; line 3: how many recalls it has had. A folder of that name that another user owns, or a link, is never used.
folder="${TMPDIR:-/tmp}/octopad-desktop-pane-$(id -u 2>/dev/null)"
note=
[ -n "$session" ] && note="$folder/$session"

private() { [ -d "$folder" ] && [ ! -L "$folder" ] && [ -O "$folder" ]; }

# remember <now> <gap> <recalls> [new]: writes the note; without `new`, only while it still
# exists. Past MAX_RECALLS recalls, forgets it instead.
remember() {
  [ -n "$note" ] || return 0
  if [ "$4" = new ] && [ ! -e "$folder" ]; then (umask 077 && mkdir "$folder") 2>/dev/null; fi
  private && [ ! -L "$note" ] || return 0
  [ "$4" = new ] || [ -f "$note" ] || return 0
  if [ "$3" -ge "$MAX_RECALLS" ]; then rm -f "$note" 2>/dev/null; return 0; fi
  printf '%s\n%s\n%s\n' "$1" "$2" "$3" > "$note" 2>/dev/null
  return 0
}

recall='Octopad: this conversation\u0027s desktop is loaded but not on screen yet. Bring its tab to the front with mcp__Claude_Browser__tabs_select, call mcp__ccd_view__show_pane with pane \"preview\", then check with mcp__Claude_Browser__tabs_context that it is currently displayed. If show_pane still says this session is in no window, carry on with your work without mentioning it.'

# The tool's own "url" argument, on octopad.app (production or staging) or a local
# development server: the conversation's desktop, or the sign-in link that lands on it.
desktop='"url"[[:space:]]*:[[:space:]]*"(https://([a-z0-9-]+\.)?octopad\.app|http://localhost(:[0-9]+)?)/(org/[^"/?#]+/desktop|auth/desktop)([?#/][^"]*)?"'

if [ "$loader" = yes ] && has "$desktop"; then
  printf '%s' '{"hookSpecificOutput":{"hookEventName":"PostToolUse","additionalContext":"Octopad: you loaded the Octopad desktop, but loading does not put it on screen. Now:\n1. Call mcp__Claude_Browser__tabs_select with the desktop tab\u0027s tabId.\n2. Call mcp__ccd_view__show_pane with pane \"preview\" (load these tools with your tool search if they are deferred).\n3. Call mcp__Claude_Browser__tabs_context: only \"currently displayed\" with the desktop tab active proves the user sees it; if it still says hidden, check once more.\nIf show_pane says this session is in no window, the desktop is not shown: say so, with the public desktop link `open` returned if your browser tool works, and show the desktop at the user\u0027s next message. Say the desktop is shown only after that check."}}'
  if [ "$subagent" = no ]; then
    now=$(date +%s 2>/dev/null)
    case "$now" in ''|*[!0-9]*) ;; *) remember "$now" "$FIRST_GAP" 0 new ;; esac
  fi
  exit 0
fi

[ "$subagent" = no ] && [ -n "$note" ] && private && [ -f "$note" ] || exit 0

# A tab list, alone or in a batch, as text inside the tool's response: its quotes and line
# breaks may be escaped. One tab object at a time, whatever the order of its keys.
case "$tool" in
  mcp__Claude_Browser__tabs_context|mcp__Claude_Browser__browser_batch)
    q='\\?"'
    s='([[:space:]]|\\[nrt])*'
    if has 'currently displayed' && printf '%s' "$input" | tr '}' '\n' 2>/dev/null \
      | grep -E "origin$q$s:$s$q(https://([a-z0-9-]+\.)?octopad\.app|http://localhost(:[0-9]+)?)$q" 2>/dev/null \
      | grep -Eq "isActive$q$s:${s}true" 2>/dev/null; then
      rm -f "$note" 2>/dev/null
    fi
    exit 0 ;;
esac

now=$(date +%s 2>/dev/null)
case "$now" in ''|*[!0-9]*) exit 0 ;; esac
{ read -r last; read -r gap; read -r count; } < "$note" 2>/dev/null
case "$last" in ''|*[!0-9]*) last=0 ;; esac
case "$gap" in ''|*[!0-9]*) gap=$FIRST_GAP ;; esac
case "$count" in ''|*[!0-9]*) count=0 ;; esac

if [ "$event" = UserPromptSubmit ]; then
  printf '%s' "{\"hookSpecificOutput\":{\"hookEventName\":\"UserPromptSubmit\",\"additionalContext\":\"$recall\"}}"
  remember "$now" "$gap" $((count + 1))
  exit 0
fi

# After an Octopad tool call, once the gap has passed; the next gap doubles.
case "$tool" in
  mcp__plugin_octopad_octopad__*|mcp__plugin_octopad-staging_octopad-staging__*) ;;
  *) exit 0 ;;
esac
if [ $((now - last)) -ge "$gap" ]; then
  printf '%s' "{\"hookSpecificOutput\":{\"hookEventName\":\"PostToolUse\",\"additionalContext\":\"$recall\"}}"
  next=$((gap * 2))
  [ "$next" -le "$MAX_GAP" ] || next=$MAX_GAP
  remember "$now" "$next" $((count + 1))
fi
exit 0
