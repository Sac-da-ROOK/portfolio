---
title: "💻 How Git Actually Works"
description: "A reflection and explanation of how git actually works based on the way I think about science, engineering, and learning in practice."

category: "Coding & Computer Science"

format: "Article"

accent: "from-amber-200 to-yellow-100"

published: true

notes:

  - Research

  - Learning

date: "2026-09-24"
time: "08:58"
---
**💻 How Git Actually Works**

Git is distributed version control that records snapshots called commits and the relationships among them.

**How It Works**

Changes move from the working tree to the index with git add, and from the index to history with git commit. A branch is a movable name for a commit.

**Example**

After editing two files, stage one, inspect the cached diff, and commit it. The remaining file can become a separate commit.

**Common Errors and Limitations**

Git commit is local; git push is remote. Merge conflicts need deliberate resolution and testing. Do not commit secrets or generated files.

**Takeaway**

Understanding How Git Actually Works starts with a clear definition, a concrete step-by-step example, and careful testing of boundaries. Use small examples to verify behavior, distinguish the symptom from the cause, and keep the explanation connected to the actual system.

**Following a Change Through Git**

Git's basic unit is a snapshot in a commit. The working tree contains editable files, the index or staging area contains the next snapshot's selected changes, and commit history contains snapshots linked to one or more parents. Branch names point to commits rather than storing whole copies of the project.

To add a fix, edit one file and run git status. git diff shows unstaged text. git add stages that text, and git diff --cached shows exactly what the next commit will contain. git commit creates a local snapshot. git push asks a remote to advance a branch to that commit.

**A Practical Merge Workflow**

1. Start with a clean, understandable working tree.
2. Create a branch for one goal.
3. Commit small changes with messages that state intent.
4. Fetch or pull team changes and merge or rebase according to policy.
5. Resolve overlapping edits, run tests, inspect the diff, and push.

Git can recover much history, but it is not a cloud backup unless a remote copy is maintained. It cannot automatically determine which conflicting edit is correct. Large binary files and secrets also create limitations that normal text merges do not solve.

**Takeaway**

The staging area lets a developer define a snapshot precisely. Branches organize work, while commits preserve reviewable evidence of what changed.
