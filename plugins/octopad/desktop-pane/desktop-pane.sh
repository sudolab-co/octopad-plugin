# Octopad: get the Octopad desktop on screen in the Claude desktop app, and keep asking until it is.
# Claude Code only; POSIX sh, run as `/bin/sh <this file>` by the plugin's PostToolUse and
# UserPromptSubmit hooks.
#
# Why here: in the Claude desktop app, loading a page in the Browser pane leaves the pane
# hidden until the app's own show command runs, while the tool answers "Browser pane
# opened". The app shows the pane only for a session open in a window: a session another
# session started, or one the person is not looking at, loads its desktop out of sight. The
# Octopad server sees none of these tools, and a hidden pane's page believes itself visible, so
# only this hook can speak at the moments that matter. It is one of the recorded exceptions to the rule that
# hooks carry only code checks, for the Claude app's Browser pane alone (approved 2026-12-03).
#
# Reads the hook input on stdin, then:
# - after the Browser pane loads an Octopad desktop page or desktop sign-in link: prints the
#   show steps, and notes this session's desktop as not yet on screen;
# - after show_pane puts the preview pane on screen while no other page is known to be in its
#   front tab, reports that the built-in browser has no page open, or a tab list (alone or in a
#   batch) shows the pane displayed with the desktop's tab active: forgets that note;
# - while the note stands, after a call that puts another page in the pane's front tab (a page
#   loaded there, a tab opened in front) or one that may put the desktop back (a tab selected, a
#   tab list): notes which, so show_pane on another page leaves the note as it is;
# - after show_pane reports the session is in no window: marks in_no_window without counting
#   against MAX_RECALLS and suppresses PostToolUse recalls until the person sends a message;
# - while the note stands: at each of the person's messages (ignoring background/system payloads
#   such as <task-notification>, <system-reminder>, <cross-session-message>, <agent-message>, and
#   <ci-monitor-event> when no user text accompanies them), clears in_no_window and prints a
#   short recall to show it; after an Octopad tool call (when not in_no_window), prints it once
#   the gap since the last recall has passed. The gap starts at 2 minutes and doubles after each
#   such recall, up to 10 minutes, so a session that stays out of sight costs the AI little.
#   After 5 recalls the note is forgotten: a person who hid the pane or closed the desktop on
#   purpose is not asked again for the rest of the session.
# A lock file and a per-event id deduplicate parallel invocations when two Octopad plugins
# are installed together. A sub-agent's call (an agent_id) gets no recall and changes no note.
# Without a note folder, the hook exits after reading its input. Always exits 0 with empty
# stderr, so it can never block or break a tool call or a message.
# The Claude plugin directory's scan reads a shell variable named `key` as a credential: this
# script names none so.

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

# Last occurrence of a field (for tool_use_id, which Claude Code writes after tool_response).
field_last() {
  case "$input" in
    *"\"$1\":\""*) v=${input##*\"$1\":\"} ;;
    *"\"$1\": \""*) v=${input##*\"$1\": \"} ;;
    *) v= ; return ;;
  esac
  v=${v%%\"*}
}

field tool_name; tool=$v
field hook_event_name; event=$v
field session_id; session=$v
case "$session" in *[!A-Za-z0-9_-]*) session= ;; esac
[ ${#session} -le 128 ] || session=
field_last tool_use_id; call_id=$v
case "$call_id" in *[!A-Za-z0-9_-]*) call_id= ;; esac
[ ${#call_id} -le 128 ] || call_id=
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
# Octopad call; line 3: how many recalls it has had; line 4: last_event for deduplication
# (tool:<tool_use_id>, load:<epoch>, or prompt:<epoch>); line 5: in_no_window (1 while show_pane reported no
# window, cleared on UserPromptSubmit); line 6: front, `other` while a page other than the
# desktop is in the Browser pane's front tab, else empty; line 7: home, the origin the desktop was
# loaded from; line 8: tab, the id of the tab that holds it. Once a page of another origin took that
# tab, line 8 is `-` and its id: the tab back on home's origin means the desktop is back. Once a page
# of home's own origin took it, line 8 is `-` alone: a tab list cannot tell the two apart. Lines 7
# and 8 are empty when not known, as in an older plugin's note. A folder of that name that another
# user owns, or a link, is never used.
# When the call that loads the desktop also shows it on screen, no note stays, only `<session>.shown`
# with that call's last_event: a second plugin copy then stays silent, and nothing recalls the AI.
folder="${TMPDIR:-/tmp}/octopad-desktop-pane-$(id -u 2>/dev/null)"
note=
lock=
seen=
if [ -n "$session" ]; then
  note="$folder/$session"
  lock="$note.lock"
  seen="$note.shown"
fi

private() { [ -d "$folder" ] && [ ! -L "$folder" ] && [ -O "$folder" ]; }

locked=no
unlock() { [ "$locked" = yes ] && rm -f "$lock" 2>/dev/null; locked=no; }
trap 'unlock' EXIT
trap 'unlock; exit 0' HUP INT TERM

# Portable mtime in epoch seconds (GNU/Linux/Git Bash stat -c %Y first, then BSD/macOS stat -f %m).
lock_mtime() {
  m=$(stat -c %Y "$1" 2>/dev/null)
  case "$m" in ''|*[!0-9]*) m=$(stat -f %m "$1" 2>/dev/null) ;; esac
  case "$m" in ''|*[!0-9]*) m= ;; esac
}

# Atomic lock file, with stale-lock eviction (>5s). The shell creates it itself: the mkdir of
# recent Ubuntu versions (uutils) can succeed for two callers at once. An older plugin's lock is a folder.
acquire_lock() {
  [ -n "$lock" ] && private && [ ! -L "$lock" ] || return 1
  tries=0
  while [ "$tries" -lt 40 ]; do
    if (umask 077 && set -C && : > "$lock") 2>/dev/null; then
      locked=yes
      return 0
    fi
    [ ! -L "$lock" ] || return 1
    lock_mtime "$lock"
    if [ -n "$m" ]; then
      lnow=$(date +%s 2>/dev/null)
      case "$lnow" in
        ''|*[!0-9]*) ;;
        *)
          if [ $((lnow - m)) -gt 5 ]; then
            tries=$((tries + 1))
            if rmdir "$lock" 2>/dev/null || rm -f "$lock" 2>/dev/null; then
              continue
            fi
          fi
          ;;
      esac
    fi
    tries=$((tries + 1))
    sleep 0.05 2>/dev/null || sleep 1 2>/dev/null
  done
  return 1
}

read_note() {
  last= ; gap= ; count= ; last_event= ; in_no_window= ; front= ; home= ; tab=
  if [ -f "$note" ] && [ ! -L "$note" ]; then
    {
      IFS= read -r last
      IFS= read -r gap
      IFS= read -r count
      IFS= read -r last_event
      IFS= read -r in_no_window
      IFS= read -r front
      IFS= read -r home
      IFS= read -r tab
    } < "$note" 2>/dev/null
  fi
  case "$last" in ''|*[!0-9]*) last=0 ;; esac
  case "$gap" in ''|*[!0-9]*) gap=$FIRST_GAP ;; esac
  case "$count" in ''|*[!0-9]*) count=0 ;; esac
  case "$in_no_window" in 1) ;; *) in_no_window=0 ;; esac
  case "$front" in other) ;; *) front= ;; esac
  case "$home" in *[!a-z0-9.:/-]*) home= ;; esac
  case "$tab" in *[!A-Za-z0-9_-]*) tab= ;; esac
}

# remember <now> <gap> <recalls> <last_event> <in_no_window> <front> [new]: writes the note, with
# home and tab as they stand; without `new`, only while it still exists. Past MAX_RECALLS recalls,
# forgets it instead.
remember() {
  [ -n "$note" ] || return 0
  if [ "$7" = new ] && [ ! -e "$folder" ]; then (umask 077 && mkdir "$folder") 2>/dev/null; fi
  private && [ ! -L "$note" ] || return 0
  [ "$7" = new ] || [ -f "$note" ] || return 0
  if [ "$3" -ge "$MAX_RECALLS" ]; then rm -f "$note" 2>/dev/null; return 0; fi
  printf '%s\n%s\n%s\n%s\n%s\n%s\n%s\n%s\n' "$1" "$2" "$3" "$4" "$5" "$6" "$home" "$tab" > "$note" 2>/dev/null
  return 0
}

no_window_skip='On a later recall, if show_pane says this session is in no window, skip `open`\u0027s step 4 failure line and carry on without mentioning it.'
recall='Octopad: this conversation\u0027s desktop is loaded in a hidden pane. Call mcp__ccd_view__show_pane with pane \"preview\" now. '"$no_window_skip"
load_text='Octopad: you loaded the Octopad desktop, but loading does not put it on screen. Now:\n1. Call mcp__Claude_Browser__tabs_select with the desktop tab\u0027s tabId.\n2. Call mcp__ccd_view__show_pane with pane \"preview\" (load these tools with your tool search if they are deferred).\n3. Call mcp__Claude_Browser__tabs_context: only \"currently displayed\" with the desktop tab active proves the user sees it; check once more if it still says hidden.\n4. Say the desktop is shown only after that check. Otherwise, say you could not show it, with the public desktop link `open` returned in that sentence if your browser tool works. If show_pane says this session is in no window, try showing it again at the user\u0027s next message.'
load_msg='{"hookSpecificOutput":{"hookEventName":"PostToolUse","additionalContext":"'"$load_text"'"}}'

# The tool's own "url" argument, on octopad.app (production or staging) or a local
# development server: the conversation's desktop, or the sign-in link that lands on it.
site='(https://([a-z0-9-]+\.)?octopad\.app|http://localhost(:[0-9]+)?)'
address="$site"'/(org/[^"/?#]+/desktop|auth/desktop)([?#/][^"]*)?'
desktop='"url"[[:space:]]*:[[:space:]]*"'"$address"'"'

# The tool's own input, without its response.
tool_input=${input#*\"tool_input\"}
tool_input=${tool_input%%\"tool_response\"*}
in_input() { printf '%s' "$tool_input" | grep -Eq "$1" 2>/dev/null; }

# What a Browser pane call does to the front tab and to the desktop's tab: `follow` updates mark
# (line 6 of the note), home and tab, and sets shown=yes when a tab list shows the desktop on
# screen. A batch runs its items in order: each item, from its "name" to the next, counts in turn,
# as the same call alone would.

# The value of a string field of a call's input.
value() {
  case "$2" in *"\"$1\""*) v=${2#*\"$1\"}; v=${v#*\"}; v=${v%%\"*} ;; *) v= ;; esac
}

# results <navigate|tabs_context>: what the tool's response says of each such call, one line per
# call, in order, `?` for what it does not say.
# - navigate (preview_start too): the address asked for, the tab it ran in, the address it ended on.
# - tabs_context: the active tab's id, its origin, and `yes` when the pane is displayed.
# In a batch, an item's result starts a line with its label, "[navigate] ", and ends at the next
# label; a label followed by other words than that tool's is a page's own text, but a page that
# copies a whole result line passes for one. With no label at all, or in a single call, the whole
# response is one result.
results() {
  case "$input" in *'"tool_response"'*) ;; *) return ;; esac
  batch=0
  [ "$tool" != mcp__Claude_Browser__browser_batch ] || batch=1
  printf '%s' "${input#*\"tool_response\"}" | awk -v want="$1" -v batch="$batch" '
    function say(x) { return x == "" ? "?" : x }
    function reset() { asked = ""; ran = ""; ended = ""; text = "" }
    function flush(    n, part, k, id, origin) {
      if (want == "navigate") { print say(asked) " " say(ran) " " say(ended); return }
      id = ""; origin = ""
      k = text
      gsub(/[ \t]/, "", k)
      # The path of a local file may hold a brace, which would end the tab too early.
      while (match(k, /"origin":"[^"]*[}]/)) k = substr(k, 1, RSTART + RLENGTH - 2) "%7D" substr(k, RSTART + RLENGTH)
      n = split(k, part, "}")
      for (k = 1; k <= n; k++) if (part[k] ~ /"isActive":true/) {
        id = ""; origin = ""
        if (match(part[k], /"tabId":"[^"]*"/)) id = substr(part[k], RSTART + 9, RLENGTH - 10)
        if (match(part[k], /"origin":"[^"]*"/)) origin = substr(part[k], RSTART + 10, RLENGTH - 11)
      }
      print say(id) " " say(origin) " " (text ~ /currently displayed/ ? "yes" : "?")
    }
    function take(l) {
      if (want != "navigate") { text = text l; return }
      if (asked == "" && l ~ /^navigated /) {
        asked = l
        sub(/^navigated (to )?/, "", asked)
        sub(/[ "].*/, "", asked)
      }
      if (ran == "" && match(l, /^- Executed on tabId: [A-Za-z0-9_-]+/)) ran = substr(l, 22, RLENGTH - 21)
      if (ran == "" && match(l, /"tabId": *"[A-Za-z0-9_-]+"/)) {
        ran = substr(l, RSTART, RLENGTH - 1)
        sub(/.*"/, "", ran)
      }
      if (ran != "" && ended == "" && index(l, " tabId " ran ": ") && l ~ /\)$/) {
        ended = l
        sub(/.*" \("?/, "", ended)
        sub(/"?\)$/, "", ended)
        if (ended !~ /^[a-z-]+:\/\/[^ ]+$/) ended = ""
      }
    }
    { s = s $0 }
    END {
      gsub(/\\"/, "\001", s)
      gsub(/"text"[ ]*:[ ]*"/, "&\n", s)
      gsub(/"}/, "\n&", s)
      gsub(/\\[nr]/, "\n", s)
      gsub(/\\t/, " ", s)
      gsub("\001", "\"", s)
      count = split(s, line, "\n")
      found = 0
      open = 0
      reset()
      for (i = 1; batch && i <= count; i++) {
        l = line[i]
        if (match(l, /^\[[a-z_]+(:[a-z_]+)?\] /)) {
          name = substr(l, 2, RLENGTH - 3)
          rest = substr(l, RLENGTH + 1)
          if (name == "navigate" && rest !~ /^(navigated |opened |[{])/) name = ""
          if (name == "tabs_context" && rest !~ /^[{]/) name = ""
          if (name != "") {
            if (open) flush()
            reset()
            open = (name == want)
            found += open
            l = rest
          }
        }
        if (open) take(l)
      }
      if (open) flush()
      if (!found) {
        reset()
        for (i = 1; i <= count; i++) if (!batch || want != "navigate") take(line[i])
        flush()
      }
    }' 2>/dev/null
}

# The next line of `navs` or `lists`, as its three words, empty for what is not known.
words() {
  one=${1%% *}; three=${1#* }; two=${three%% *}; three=${three#* }
  [ "$one" != '?' ] || one=
  [ "$two" != '?' ] || two=
  [ "$three" != '?' ] || three=
}
nl='
'
after_first() {
  case "$1" in *"$nl"*) v=${1#*"$nl"} ;; *) v= ;; esac
}

is_desktop() {
  case "$1" in */desktop*) printf '%s' "$1" | grep -Eq "^$address\$" 2>/dev/null ;; *) return 1 ;; esac
}

# The origin of an address. www.octopad.app only sends on to octopad.app.
origin_of() {
  v=${1#*://}
  v=${1%%://*}://${v%%[/?#]*}
  [ "$v" != https://www.octopad.app ] || v=https://octopad.app
}

# An address without what a response may write another way: scheme, query, fragment, last slash.
bare() {
  v=${1#https://}; v=${v%%[?#]*}; v=${v%/}
}

# Another page is in the tab `$1`: when it is the desktop's, `$2`, the page's address, says whether
# a tab list can later tell the desktop from it. A server started by name has no address: it is local.
taken() {
  [ -n "$1" ] && [ "$1" = "${tab#-}" ] || return 0
  if [ -n "$2" ]; then v=${2#*://}; v=${v%%[/?#]*}; v=${v#www.}
  else case "$home" in http://localhost*) v=${home#*://} ;; *) v= ;; esac
  fi
  if [ "$v" = "${home#*://}" ]; then tab=- ; else tab=-$1; fi
}

step() {
  case "$1" in
    navigate|preview_start)
      value tabId "$2"; named=$v
      value url "$2"; url=$v
      words "${navs%%"$nl"*}"; asked=$one; ran=$two; ended=$three
      after_first "$navs"; navs=$v
      # In a batch, a result for another address or another tab is not this item's.
      bare "$asked"; asked=$v
      bare "$url"
      if [ "$tool" = mcp__Claude_Browser__browser_batch ] && [ -n "$asked" ] && [ "$asked" != "$v" ]; then ran= ; ended= ; fi
      if [ -n "$named" ]; then
        [ "$ran" = "$named" ] || ended=
        ran=$named
      fi
      if ! is_desktop "$url" && is_desktop "$ended" && [ -n "$named" ] && [ "$tab" != "$named" ] && [ "$tab" = "${tab#-}" ]; then
        # An address that only sends on to the desktop, in a tab beside the one that holds it: nothing moves.
        :
      elif is_desktop "$ended" || is_desktop "$url"; then
        # A load into a named tab leaves the front tab as it was, unless the desktop was in another one.
        if [ -z "$named" ]; then mark=
        elif [ -n "$tab" ] && [ "$tab" != "$named" ]; then mark=other
        fi
        if is_desktop "$ended"; then origin_of "$ended"; else origin_of "$url"; fi
        home=$v
        tab=$ran
        shown=no
      elif [ -z "$ended" ] && { [ "$url" = back ] || [ "$url" = forward ]; }; then
        # Either page may come back: the mark stays, and a tab that lost the desktop may hold it again.
        case "$tab" in -|"-$ran") tab=${tab#-} ;; -*) [ -n "$ran" ] || tab=${tab#-} ;; esac
      else
        [ -z "$ended" ] || url=$ended
        if [ -n "$named" ]; then
          # Another page in a named tab matters only when that tab held the desktop.
          [ "$named" != "$tab" ] || mark=other
        else
          # Another page in the front tab: it took the desktop's place if the desktop was there.
          [ -n "$ran$mark" ] || ran=$tab
          mark=other
        fi
        taken "$ran" "$url"
      fi ;;
    tabs_create)
      ! printf '%s' "$2" | grep -Eq '"foreground"[[:space:]]*:[[:space:]]*true' 2>/dev/null || mark=other ;;
    tabs_select)
      # The desktop's tab, or any tab while that one is not known, may bring the desktop back.
      value tabId "$2"
      if [ -z "$tab" ] || [ "$v" = "$tab" ]; then mark= ; else mark=other; fi ;;
    tabs_context)
      # The active tab holds the desktop when it is the desktop's tab, on the origin it was loaded
      # from. An older note without them takes any octopad.app or local page for the desktop. A
      # blank tab has an empty origin: it is another page.
      words "${lists%%"$nl"*}"
      after_first "$lists"; lists=$v
      if [ -n "$one$two" ]; then
        mark=other
        if [ -n "$home" ]; then
          [ "$two" != "$home" ] || mark=
        else
          ! printf '%s' "$two" | grep -Eq "^$site\$" 2>/dev/null || mark=
        fi
        [ -z "$tab" ] || [ "$one" = "${tab#-}" ] || mark=other
        [ "$tab" != - ] || mark=other
        if [ -z "$mark" ]; then
          tab=${tab#-}
          [ "$three" != yes ] || shown=yes
        fi
      fi ;;
  esac
}
follow() {
  shown=no
  navs=
  lists=
  case "$tool" in
    mcp__Claude_Browser__browser_batch)
      items=$(printf '%s' "$tool_input" | awk '{ gsub(/"name"[[:space:]]*:[[:space:]]*"/, "\n&"); print }' 2>/dev/null)
      case "$items" in *navigate*) navs=$(results navigate) ;; esac
      case "$items" in
        *tabs_context*)
          lists=$(results tabs_context)
          # More results than lists asked for: a page's text holds one, so only the last counts.
          asked=$(printf '%s\n' "$items" | grep -Ec '^"name"[[:space:]]*:[[:space:]]*"(mcp__Claude_Browser__)?tabs_context"' 2>/dev/null)
          got=$(printf '%s\n' "$lists" | grep -c . 2>/dev/null)
          [ "$got" -le "$asked" ] 2>/dev/null || {
            last_list=${lists##*"$nl"}
            lists=
            while [ "$asked" -gt 0 ]; do lists="$last_list$nl$lists"; asked=$((asked - 1)); done
          } ;;
      esac
      while IFS= read -r item; do
        case "$item" in \"name\"*) value name "$item"; step "${v#mcp__Claude_Browser__}" "$item" ;; esac
      done <<ITEMS
$items
ITEMS
      ;;
    *)
      case "$tool" in
        *__tabs_context) lists=$(results tabs_context) ;;
        *__navigate|*__preview_start) navs=$(results navigate) ;;
      esac
      step "${tool#mcp__Claude_Browser__}" "$tool_input" ;;
  esac
}

if [ "$loader" = yes ] && has "$desktop"; then
  if [ "$subagent" = no ] && [ -n "$note" ]; then
    [ -e "$folder" ] || (umask 077 && mkdir "$folder") 2>/dev/null
    if private && [ ! -L "$note" ] && [ ! -L "$lock" ]; then
      acquire_lock || exit 0
      now=$(date +%s 2>/dev/null)
      read_note
      if [ ! -f "$note" ] && [ -f "$seen" ] && [ ! -L "$seen" ]; then
        IFS= read -r last_event 2>/dev/null < "$seen"
      fi
      if [ -n "$call_id" ]; then
        [ "$last_event" = "tool:$call_id" ] && exit 0
        event_id="tool:$call_id"
      else
        case "$last_event" in
          load:*)
            prev=${last_event#load:}
            case "$prev" in
              ''|*[!0-9]*) ;;
              *)
                case "$now" in
                  ''|*[!0-9]*) ;;
                  *)
                    diff=$((now - prev))
                    [ "$diff" -ge 0 ] && [ "$diff" -le 2 ] && exit 0
                    ;;
                esac
                ;;
            esac
            ;;
        esac
        event_id=
        case "$now" in ''|*[!0-9]*) ;; *) event_id="load:$now" ;; esac
      fi
      printf '%s' "$load_msg"
      case "$now" in
        ''|*[!0-9]*) ;;
        *)
          # Without a note, no tab is known to hold the desktop, so another page may be in front.
          mark=$front
          [ -f "$note" ] || { mark=other; tab=-; }
          follow
          if [ "$shown" = yes ]; then
            rm -f "$note" 2>/dev/null
            [ -L "$seen" ] || (umask 077 && printf '%s\n' "$event_id" > "$seen") 2>/dev/null
          else
            rm -f "$seen" 2>/dev/null
            remember "$now" "$FIRST_GAP" 0 "$event_id" 0 "$mark" new
          fi ;;
      esac
      exit 0
    fi
  fi
  printf '%s' "$load_msg"
  exit 0
fi

[ "$subagent" = no ] && [ -n "$note" ] && private && [ -f "$note" ] && [ ! -L "$note" ] || exit 0

# True when UserPromptSubmit's prompt holds only Claude Code background/system wrapper blocks
# (<task-notification>, <system-reminder>, <ci-monitor-event>, <agent-message>, or
# <cross-session-message> with its optional header) and no user text outside them. A human
# message prefixed by <system-reminder> (such as "Linked sessions now") keeps trailing text
# and returns non-zero.
is_synthetic_prompt() {
  case "$input" in
    *task-notification*|*system-reminder*|*ci-monitor-event*|*agent-message*|*cross-session-message*) ;;
    *) return 1 ;;
  esac
  printf '%s' "$input" | awk '
    function read_str(    out, k, ch, hex) {
      out = ""
      str_closed = 0
      while (length(r) > 0) {
        if (!match(r, /["\\]/)) {
          out = out r
          r = ""
          break
        }
        k = RSTART
        if (k > 1) out = out substr(r, 1, k - 1)
        ch = substr(r, k, 1)
        r = substr(r, k + 1)
        if (ch == "\"") {
          str_closed = 1
          break
        }
        if (length(r) == 0) break
        ch = substr(r, 1, 1)
        r = substr(r, 2)
        if (ch == "n") out = out "\n"
        else if (ch == "r") out = out "\r"
        else if (ch == "t") out = out "\t"
        else if (ch == "\"" || ch == "\\" || ch == "/") out = out ch
        else if (ch == "u" && length(r) >= 4) {
          hex = tolower(substr(r, 1, 4))
          if (hex == "003c") out = out "<"
          else if (hex == "003e") out = out ">"
          else if (hex == "002f") out = out "/"
          else if (hex == "0020") out = out " "
          else if (hex == "000a") out = out "\n"
          else if (hex == "000d") out = out "\r"
          else if (hex == "0009") out = out "\t"
          else out = out "\\u" substr(r, 1, 4)
          r = substr(r, 5)
        } else {
          out = out ch
        }
      }
      return out
    }
    { s = s (NR > 1 ? "\n" : "") $0 }
    END {
      r = s
      depth = 0
      found = 0
      p = ""
      p_closed = 0
      while (length(r) > 0) {
        if (!match(r, /[][{}"]/)) break
        ch = substr(r, RSTART, 1)
        r = substr(r, RSTART + 1)
        if (ch == "{" || ch == "[") { depth++; continue }
        if (ch == "}" || ch == "]") { depth--; continue }
        val = read_str()
        if (depth == 1 && val == "prompt") {
          sub(/^[ \t\r\n]+/, "", r)
          if (substr(r, 1, 1) == ":") {
            r = substr(r, 2)
            sub(/^[ \t\r\n]+/, "", r)
            if (substr(r, 1, 1) == "\"") {
              r = substr(r, 2)
              found = 1
              p = read_str()
              p_closed = str_closed
              break
            }
          }
        }
      }
      if (!found) exit 1
      stripped = 0
      while (1) {
        sub(/^[ \t\r\n]+/, "", p)
        if (match(p, /^Another Claude session sent a message:[ \t\r\n]*<cross-session-message[ \t\r\n>]/)) {
          sub(/^Another Claude session sent a message:[ \t\r\n]*/, "", p)
        }
        if (match(p, /^<(task-notification|system-reminder|ci-monitor-event|agent-message|cross-session-message)[ \t\r\n>]/)) {
          tag = substr(p, 2, RLENGTH - 2)
          close_tag = "</" tag ">"
          pos = index(p, close_tag)
          if (pos == 0) {
            if (!p_closed) { stripped++; p = "" }
            break
          }
          stripped++
          p = substr(p, pos + length(close_tag))
        } else {
          break
        }
      }
      sub(/^[ \t\r\n]+/, "", p)
      exit (stripped > 0 && p == "") ? 0 : 1
    }
  ' 2>/dev/null
}

if [ "$event" = UserPromptSubmit ]; then
  is_synthetic_prompt && exit 0
else
  case "$tool" in
    mcp__Claude_Browser__*|mcp__ccd_view__show_pane|mcp__plugin_octopad_octopad__*|mcp__plugin_octopad-staging_octopad-staging__*) ;;
    *) exit 0 ;;
  esac
fi

acquire_lock || exit 0
[ -f "$note" ] && [ ! -L "$note" ] || exit 0

case "$tool" in
  mcp__Claude_Browser__*)
    read_note
    mark=$front
    before="$mark $home $tab"
    follow
    if [ "$shown" = yes ]; then
      rm -f "$note" 2>/dev/null
    elif [ "$mark $home $tab" != "$before" ]; then
      remember "$last" "$gap" "$count" "$last_event" "$in_no_window" "$mark"
    fi
    exit 0 ;;
  mcp__ccd_view__show_pane)
    read_note
    [ -n "$call_id" ] && [ "$last_event" = "tool:$call_id" ] && exit 0
    q='\\?"'
    s='([[:space:]]|\\[nrt])*'
    if has "isn('|\\\\u0027)t open in any window|[Nn]o window"; then
      event_id=$last_event
      [ -n "$call_id" ] && event_id="tool:$call_id"
      remember "$last" "$gap" "$count" "$event_id" 1 "$front"
    elif in_input '"pane"[[:space:]]*:[[:space:]]*"preview"' && has 'has no page open'; then
      rm -f "$note" 2>/dev/null
    elif [ "$front" != other ] && in_input '"pane"[[:space:]]*:[[:space:]]*"preview"' \
      && ! has "${q}is(_e|E)rror${q}[[:space:]]*:[[:space:]]*true|MCP error|nothing to show|Invalid arguments" \
      && { ! has "${q}open_panes${q}${s}:" || has "${q}open_panes${q}${s}:${s}\[[^]]*${q}preview${q}"; }; then
      rm -f "$note" 2>/dev/null
    fi
    exit 0 ;;
esac

now=$(date +%s 2>/dev/null)
case "$now" in ''|*[!0-9]*) exit 0 ;; esac
read_note
# Another page in the front tab: show_pane alone would show that page, so repeat the steps
# that select the desktop tab first, keeping the later-recall no-window silence exception.
[ "$front" = other ] && recall="${load_text}\\n${no_window_skip}"

if [ "$event" = UserPromptSubmit ]; then
  case "$last_event" in
    prompt:*)
      prev=${last_event#prompt:}
      case "$prev" in
        ''|*[!0-9]*) ;;
        *)
          diff=$((now - prev))
          if [ "$diff" -ge 0 ] && [ "$diff" -le 2 ]; then
            exit 0
          fi
          ;;
      esac
      ;;
  esac
  printf '%s' "{\"hookSpecificOutput\":{\"hookEventName\":\"UserPromptSubmit\",\"additionalContext\":\"$recall\"}}"
  remember "$now" "$gap" $((count + 1)) "prompt:$now" 0 "$front"
  exit 0
fi

# After an Octopad tool call, once the gap has passed; the next gap doubles.
# Suppressed while in_no_window is set (until UserPromptSubmit clears it).
[ "$in_no_window" = 1 ] && exit 0
[ -n "$call_id" ] && [ "$last_event" = "tool:$call_id" ] && exit 0
if [ $((now - last)) -ge "$gap" ]; then
  printf '%s' "{\"hookSpecificOutput\":{\"hookEventName\":\"PostToolUse\",\"additionalContext\":\"$recall\"}}"
  next=$((gap * 2))
  [ "$next" -le "$MAX_GAP" ] || next=$MAX_GAP
  remember "$now" "$next" $((count + 1)) "${call_id:+tool:$call_id}" 0 "$front"
fi
exit 0
