# Running a lesson checkpoint

A lesson learned in one workstream is learned in a silo. It can be right for that change and wrong for the rest of the effort, so it climbs two layers before anything changes. Workers report, workstream sessions filter within their workstream, and the coordinator reconciles across workstreams and against the core workflow. The owner approves one batch and never runs a checkpoint.

## 1. Workers reflect

Each worker's report ends with its lessons, written while its corrections are still in its context. When a workstream session wants more, it asks a worker before the worker ends:

> Report each lesson with the file it would change and the exact wording, and say what it cost you this time. Edit nothing, file nothing, and ask no questions.

When the harness has a reflection command, start the message with it.

## 2. The workstream session filters

The workstream session sees its whole workstream, so it checks what one worker couldn't:

1. **Merge duplicates.** The same lesson from the author and the review worker, or from several changes, becomes one entry, with how many times it came up.
2. **Drop one-offs.** A lesson that held for one change only, such as a typo in one brief, is dropped with a line saying why.
3. **Mark the scope.** Each lesson kept is local to the workstream, such as a quirk of one module, or possibly general. The workstream session never decides a lesson is general, since it saw one workstream.
4. **Note conflicts.** When two workers proposed different fixes for one problem, list both.
5. **Add its own.** A lesson about the workstream session's own planning or briefs goes on the list the same way.

The workstream session sends its list in each report, as [prompts/workstream.md](prompts/workstream.md) sets out.

## 3. The coordinator reconciles

After about six merges across all workstreams, and when the effort's last change merges, the coordinator takes every workstream session's list and checks each lesson against the whole effort. A lesson that fails a check is dropped, rewritten until it passes, or brought to the owner as a choice.

| Check | How |
| :-- | :-- |
| Other workstreams agree | A lesson marked general that another workstream contradicts, or that only one workstream raised, stays local or is dropped. One that several workstreams raised independently is the strongest kind |
| It isn't said already | Read the destination file whole. When a rule exists and a worker broke it, the finding is why the worker never read it or why nothing enforced it, and a second copy of the rule fixes neither |
| It fits the core workflow | Search the repository's `AGENTS.md`, contributing guide, standards, design documents, decision records, and skills for the same topic. A line that disagrees with any of them, or with a decision the owner made, is rewritten to agree or dropped |
| It goes with the grain | A lesson that pulls toward a pattern the project rejected on purpose is dropped, however well it worked in one workstream |
| It breaks nothing | Run a proposed check or lint rule against the whole tree, and a proposed hook once. A check that flags existing code ships with those fixes in the same change |
| It lands in the right place | A lesson one workstream needs goes in that workstream session's next briefs, not in a shared file. A lesson one repository needs goes in that repository's docs. A lesson that holds beyond this project goes to the inbox as a shared-context lesson, as [inbox.md](inbox.md) sets out, with nothing private from this one |
| It earns its place | Weigh what the miss cost and how often it will recur against what the change costs to keep. A line in a file every session loads costs every session |

Add the coordinator's own lessons, such as a brief or a workstream cut that went wrong, and check them the same way.

## 4. Bring the owner one batch

Write one message in the chat where the owner talks to the coordinator, in plain English, and one inbox decision that sums up the batch. For each proposal, give:

1. Take or skip, as your recommendation.
2. The problem, which workstreams hit it, and what it cost.
3. The file, and the exact wording or check.
4. What could go wrong, and what you checked to rule it out.

Then list each lesson dropped at either layer, in a line each with its reason, so the owner can bring one back. A checkpoint whose lessons all read "none" says so in a line.

## 5. Apply what the owner approves

The coordinator makes the approved changes itself, since lessons from several workstreams often touch one file. Changes to this repository go in one pull request, which merges like any other. A shared-context change goes through the inbox, and any repository that vendors a changed skill re-vendors it once that change merges. Approving the wording approves the merge.
