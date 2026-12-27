# Tasklist

The tasklist turns a milestone's open issues into a worklist for the coordinator: what to start, in what order, which workstreams run side by side, and which tier each change's worker runs on. Each workstream gets one session.

## Procedure

1. Run the `tasklist` script in place from this skill's folder, from the repository's root: `bun <this skill's folder>/scripts/tasklist.ts [milestone] [--assignee <login>]`. It needs Bun, `gh`, and git, uses only the GitHub REST API, and prints one line per open issue. Never copy it into the repository, so it updates with the skill. With no argument it takes the lowest-numbered open milestone that still has open issues.
2. Read the bucket each line starts with.
   - `in-flight` has an open pull request that closes it, or the repository's assignee. Leave it alone and list it.
   - `ready` is a task, bug, or security fix with no open blockers.
   - `needs-you` is a `status:needs-human` issue with no open blockers.
   - `blocked` waits on the issues in its `blockedBy` column. List what each waits on.
   - `tracker` and `parent` are containers, not work.
3. Read the body of each ready task and check that it is ready to build: no open question, a link to each requirement and design section it builds, and a `Done when` that someone can confirm from the diff or by running the code. A task that fails goes to the largest model at the highest effort, and the note says why. Size any task that has no size label before going on, as `md` unless its design settles every choice or it is plainly large.
4. Order the ready tasks by priority, then by how many issues each unblocks through chains in the blocked bucket, then smaller first.
5. Group the ready tasks into workstreams. Two tasks share a workstream when they carry the same area label, when both change the same files on `origin/main`, judged from the design sections each cites, or when one waits on the other. Workstreams run in parallel, up to the cap in `SKILL.md`, and the workstream session orders the tasks inside one. A blocked issue joins the workstream of its blocker, after it. A small task that moves or deletes code goes before the tasks that would otherwise edit that code.
6. Move `priority:3` tasks that unblock nothing into a tail list for spare capacity.
7. Report in the format below.

## Report format

```markdown
| Workstream | Order | Issue | Size | Tier | Effort | Note |
| :-- | :-- | :-- | :-- | :-- | :-- | :-- |
| Tokens | 1 | [#4](https://github.com/<owner>/<repo>/issues/4) Move token workers into their own module | sm | Small | medium | Moves code #5 would otherwise edit |
| Tokens | 2 | [#5](https://github.com/<owner>/<repo>/issues/5) Expire reset links after 30 minutes | md | Mid-size | high |  |
| Limits | 1 | [#7](https://github.com/<owner>/<repo>/issues/7) Rate-limit reset requests | md | Mid-size | high | Concurrent requests per account |
| Keys | 1 | [#11](https://github.com/<owner>/<repo>/issues/11) Sign reset tokens with rotating keys | lg | Largest | highest | New trust boundary: signing keys |
```

Write every issue and pull request as a markdown link to its full URL. After the table, list **Needs you**, **Blocked, next up**, **In flight**, and **Tail**, then any `size:lg` task whose body covers more than one pull request, to split before it starts.

## Reading the output

Each line is tab-separated: bucket, issue, priority, size, areas, open blockers, open issues it blocks, and title. A missing label prints `priority:?` or `--`, which is the cue to label the issue before planning it.
