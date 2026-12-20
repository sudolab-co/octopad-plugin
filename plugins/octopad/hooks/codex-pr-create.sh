# Octopad: recall the pull request rules when the AI creates a pull request in Codex.
# Codex only; POSIX sh, run as `/bin/sh <this file>` by the plugin's PreToolUse hook on Bash.
#
# Why a local script: Codex's hooks have no filter on the command, so a hook that asked
# Octopad would call it before every shell command. This script reads the hook input on
# stdin and answers by itself: nothing, unless the command line holds the words of a pull request creation with `gh`, in the main
# conversation, and then the two rules as added context. It never refuses a command, sends
# nothing anywhere and writes no file. In Claude Code, Octopad itself answers this moment
# (its `turn_reminder` tool), reads the body and can refuse it.
#
# Always exits 0 with empty stderr, so it can never block or break a command.

PATH=/usr/bin:/bin:/usr/sbin:/sbin
LC_ALL=C
export PATH LC_ALL

# The rest of a longer input is read and dropped, so Codex never writes to a closed pipe.
input=$(head -c 262144 2>/dev/null)
cat >/dev/null 2>&1

case "$input" in
  *'"agent_id"'*) exit 0 ;;
esac
case "$input" in
  *gh\ pr\ create*) ;;
  *) exit 0 ;;
esac

cat <<'EOF'
{"hookSpecificOutput":{"hookEventName":"PreToolUse","additionalContext":"Octopad: if this pull request delivers work tracked in Octopad:\n- Once it is open, check that its body holds exactly one `Octopad-Task:` line, on its own line, outside comments, code blocks and quotations, and fix it with `gh pr edit` if not.\n- When it targets the repository's default branch, set its task `pending_review` once it is open and ready for review: where the repository is linked through Octopad's GitHub App, merging it closes the task, so get acceptance before the merge."}}
EOF
exit 0
