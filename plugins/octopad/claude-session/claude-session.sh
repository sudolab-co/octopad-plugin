# Octopad: let the Octopad server recognize a Claude Code conversation that resumes
# in a new process. Claude Code only; POSIX sh, run as `/bin/sh <this file> <mode>`.
#
#   hook    SessionStart hook. Reads the hook input on stdin and, for a valid
#           session_id, records a SHA-256 digest of it for the claude process that
#           runs this script. Prints nothing.
#   header  headersHelper of the Octopad MCP server. Prints the recorded digest of
#           the claude process that runs it as {"x-octopad-claude-session": ...},
#           or {} when there is none.
#
# Records: ${TMPDIR:-/tmp}/octopad-claude-<uid>/<pid>.json, one per claude process,
# holding {"pid","start","value"}; the folder is private (0700) and refused when it
# is a symlink, someone else's, or open to group or others. The raw session id never
# leaves this script. Any failure means no header; both modes always exit 0 with
# empty stderr, so they can never block or break the Octopad connection.
#
# Windows: Claude Code runs the hook through Git Bash, whose MSYS layer cannot see the
# claude process (a Windows program) nor give a folder real permissions. There this
# script still reads and digests the hook input, then hands only the digest to
# claude-session.ps1 (Windows PowerShell), which keeps the records in the user's temp
# folder under the same rules. Claude Code runs the headersHelper through cmd.exe,
# which runs claude-session.cmd, the first command of the helper in .mcp.json, and
# never this script; claude-session.cmd runs claude-session.ps1. Any other system
# fails closed.

PATH=/usr/bin:/bin:/usr/sbin:/sbin
LC_ALL=C
TZ=UTC
export PATH LC_ALL TZ
umask 077

# posix (macOS, Linux), windows (Git Bash, MSYS, Cygwin: a uname of the *_NT-* form) or none.
octopad_system() {
  case "$(uname -s 2>/dev/null)" in
    Darwin | Linux) echo posix ;;
    *_NT-*) echo windows ;;
    *) echo none ;;
  esac
}

# Windows: the first line of /proc/<pid>/<name> in $line. A read, not $(cat ...): under MSYS
# each fork costs about 0.1 s, and more on a busy machine, within the hook's 10 s.
octopad_proc() {
  line=
  { IFS= read -r line <"/proc/$1/$2"; } 2>/dev/null || [ -n "$line" ]
}

# Windows: the Windows process id of the outermost MSYS shell that runs this script, whose
# parent is a Windows program (Git Bash's launcher, then claude). Windows cannot follow this
# script's own parents: an MSYS exec replaces the Windows process and ends the old one, so
# claude-session.ps1 starts from that shell. Every MSYS ancestor must be a shell, at most 8.
octopad_windows_root() {
  pid=$$
  hops=0
  while :; do
    octopad_proc "$pid" exename || return 1
    case "${line##*/}" in
      sh | bash | dash | zsh | sh.exe | bash.exe | dash.exe | zsh.exe) ;;
      *) return 1 ;;
    esac
    octopad_proc "$pid" ppid || return 1
    ppid=$line
    case "$ppid" in
      '' | *[!0-9]*) return 1 ;;
    esac
    [ "$ppid" -gt 1 ] || break
    hops=$((hops + 1))
    [ "$hops" -le 8 ] || return 1
    pid=$ppid
  done
  octopad_proc "$pid" winpid || return 1
  case "$line" in
    '' | *[!0-9]*) return 1 ;;
  esac
  printf '%s\n' "$line"
}

# Runs claude-session.ps1, beside this script, in Windows PowerShell: mode, then the shell to
# start from (octopad_windows_root). MSYS converts Windows paths and arguments in the locale's
# character set, and the C locale cuts a path at its first letter beyond Latin-1, so a profile
# folder named in another script would break it: these conversions use UTF-8.
octopad_windows() {
  LC_ALL=C.UTF-8
  export LC_ALL
  system32=$(cygpath -S 2>/dev/null) || return 1
  powershell="$system32/WindowsPowerShell/v1.0/powershell.exe"
  [ -f "$powershell" ] || return 1
  case "$0" in
    */*) here=${0%/*} ;;
    *\\*) here=${0%\\*} ;;
    *) here=. ;;
  esac
  script=$(cygpath -w "$here/claude-session.ps1" 2>/dev/null) || return 1
  [ -n "$script" ] || return 1
  "$powershell" -NoLogo -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "$script" "$1" "$2"
}

octopad_is_pid() {
  case "$1" in
    '' | *[!0-9]*) return 1 ;;
  esac
  [ "$1" -gt 1 ]
}

# The claude process that runs this script: its parent, or, when Claude Code ran
# the command through a shell, the first ancestor that is not a shell. Never
# CLAUDE_PID or another inherited variable: a process started from a session's
# shell inherits those.
octopad_owner() {
  p=$PPID
  hops=0
  while octopad_is_pid "$p"; do
    c=$(ps -o comm= -p "$p" 2>/dev/null) || return 1
    case "${c##*/}" in
      '') return 1 ;;
      sh | bash | dash | zsh | ksh | ash)
        [ "$hops" -lt 2 ] || return 1
        hops=$((hops + 1))
        p=$(ps -o ppid= -p "$p" 2>/dev/null | tr -d ' ') || return 1
        ;;
      *)
        printf '%s\n' "$p"
        return 0
        ;;
    esac
  done
  return 1
}

# Start time of a process, so a record of an earlier process that had the same
# PID never matches.
octopad_start() {
  s=$(ps -o lstart= -p "$1" 2>/dev/null) || return 1
  s=$(printf '%s\n' "$s" | sed 's/^ *//; s/ *$//')
  case "$s" in
    '' | *[!A-Za-z0-9:\ ]*) return 1 ;;
  esac
  printf '%s\n' "$s"
}

octopad_dir() {
  base=${TMPDIR:-/tmp}
  case "$base" in
    /*) ;;
    *) return 1 ;;
  esac
  uid=$(id -u 2>/dev/null) || return 1
  case "$uid" in
    '' | *[!0-9]*) return 1 ;;
  esac
  printf '%s/octopad-claude-%s\n' "${base%/}" "$uid"
}

# The records folder is used only when it is a real directory owned by this user
# and closed to group and others.
octopad_dir_safe() {
  [ -d "$1" ] && [ ! -L "$1" ] || return 1
  info=$(ls -ldn "$1" 2>/dev/null) || return 1
  set -f
  set -- $info
  set +f
  [ "$3" = "$(id -u)" ] || return 1
  case "$1" in
    drwx------ | drwx------@ | drwx------.) return 0 ;;
  esac
  return 1
}

octopad_hex64() {
  case "$1" in
    *[!0-9a-f]*) return 1 ;;
  esac
  [ "${#1}" -eq 64 ]
}

octopad_sha256() {
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum
  elif command -v shasum >/dev/null 2>&1; then
    shasum -a 256
  elif command -v openssl >/dev/null 2>&1; then
    openssl dgst -sha256 -r
  else
    return 1
  fi
}

octopad_hook() {
  system=$(octopad_system)
  [ "$system" != none ] || return 0
  input=$(head -c 65536 2>/dev/null)
  printf '%s\n' "$input" | grep -q '"hook_event_name"[[:space:]]*:[[:space:]]*"SessionStart"' || return 0
  sid=$(printf '%s\n' "$input" | sed -n 's/.*"session_id"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p')
  case "$sid" in
    *[!0-9a-fA-F-]*) return 0 ;;
    ????????-????-????-????-????????????) ;;
    *) return 0 ;;
  esac
  value=$(printf 'octopad-claude-session:%s' "$sid" | octopad_sha256 | cut -c1-64)
  octopad_hex64 "$value" || return 0
  if [ "$system" = windows ]; then
    root=$(octopad_windows_root) || return 0
    printf '%s\n' "$value" | octopad_windows hook "$root"
    return 0
  fi
  pid=$(octopad_owner) || return 0
  start=$(octopad_start "$pid") || return 0
  dir=$(octopad_dir) || return 0
  [ -e "$dir" ] || [ -L "$dir" ] || mkdir -m 700 "$dir" 2>/dev/null
  octopad_dir_safe "$dir" || return 0
  find "$dir/." ! -name . -prune -type f -mtime +6 -exec rm -f {} + 2>/dev/null
  tmp="$dir/.$pid.$$.tmp"
  if printf '{"pid":%s,"start":"%s","value":"%s"}\n' "$pid" "$start" "$value" >"$tmp"; then
    mv -f "$tmp" "$dir/$pid.json" || rm -f "$tmp"
  else
    rm -f "$tmp"
  fi
}

# Prints the header JSON or nothing. Waits for the hook (which Claude Code may run
# after this helper) only when the folder holds a record from the last 7 days, so a
# machine whose hooks never run pays no wait.
octopad_header() {
  case "$(octopad_system)" in
    posix) ;;
    windows)
      root=$(octopad_windows_root) || return 0
      octopad_windows header "$root" </dev/null
      return 0
      ;;
    *) return 0 ;;
  esac
  pid=$(octopad_owner) || return 0
  start=$(octopad_start "$pid") || return 0
  dir=$(octopad_dir) || return 0
  octopad_dir_safe "$dir" || return 0
  recent=$(find "$dir/." ! -name . -prune -type f -name '*.json' -mtime -7 2>/dev/null | head -n 1)
  [ -n "$recent" ] || return 0
  file="$dir/$pid.json"
  want="{\"pid\":$pid,\"start\":\"$start\",\"value\":\""
  tries=0
  while [ "$tries" -lt 40 ]; do
    if [ -f "$file" ] && [ ! -L "$file" ]; then
      rec=$(cat "$file" 2>/dev/null)
      case "$rec" in
        "$want"*'"}')
          value=${rec#"$want"}
          value=${value%'"}'}
          if octopad_hex64 "$value"; then
            touch "$file" 2>/dev/null
            printf '{"x-octopad-claude-session":"%s"}' "$value"
            return 0
          fi
          ;;
      esac
    fi
    sleep 0.05 2>/dev/null || return 0
    tries=$((tries + 1))
  done
}

case "$1" in
  hook)
    octopad_hook >/dev/null 2>&1
    ;;
  header)
    out=$(octopad_header 2>/dev/null)
    [ -n "$out" ] || out='{}'
    printf '%s\n' "$out"
    ;;
esac
exit 0
