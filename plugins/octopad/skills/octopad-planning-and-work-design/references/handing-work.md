# Handing work to another session

When you hand work to another session that a person can answer, such as with a handoff prompt the user pastes there or a session you start or propose:

- When no task holds the work yet, agree its **Why**, **What** and **Done when** with the user and create the task before the handoff, as the kernel's "1. Find or create the task" says.
- Before you give the handoff, set a `status_line` on each task you hand over that says which session takes it over, and set it `todo` if it is `in_progress`: that session sets it `in_progress` when it starts the work.
- Open the handoff by asking that session to write the user, before its first call, what it understood, what it will do and leave out, the choices it makes itself and the result it expects. Say that it then starts, unless Octopad asks it to confirm.
- Then name the task by its title, id and workspace, or the stream by its name and workspace, and where that session works, such as the folder or branch. Restate nothing the task holds: anything that session needs and the task lacks goes on the task first.
- When the tool that starts the session asks for a goal, files or what done looks like, fill it with this handoff, never with the task's content.
- An Octoplan executor gets the brief the `octoplan` skill gives instead, and its task stays `in_progress`.
- A sub-agent, which no person can answer, follows the kernel's "Delegating to a sub-agent" instead.
