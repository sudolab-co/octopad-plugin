# Repairing an umbrella

Apply the kernel's parent and assignee confirmation gates before detaching or deleting. When a confirmation is missing, prepare the repair and wait; detaching never bypasses that gate.

1. Read the umbrella, its children and every dependency to or from them. Preserve needed content and page/file links in the replacement task graph.
2. Carry each umbrella prerequisite to the promoted tasks that need it. Make each outside task waiting on the umbrella wait on the promoted tasks that now deliver what it needs. Preserve the children's other real waits.
3. Give each child the required top-level fields before detaching it, including **Why**, **What**, its own **Done when** and page links. Keep assignments and statuses true, give each child the umbrella's phase where the stream has phases, and follow the task tool's field requirements.
4. Move the children to the top level, then delete the empty umbrella only after its content and dependency graph are preserved.
