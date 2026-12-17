# Running a lesson checkpoint

A lesson learned in one pod is learned in a silo. It can be right for that task and wrong for the rest of the effort, so it climbs two layers before anything changes. Workers report, supervisors filter within their lane, and the coordinator reconciles across lanes and against the core workflow. The owner approves one batch and never runs a checkpoint.

## 1. Workers reflect

After its pod merges, and before either worker is archived, the supervisor asks both workers to reflect on their own work while its corrections are still in their context. Send both the same message at once, starting with the lane's recurring lessons as focus topics, then:

> The supervisor is collecting lessons for a checkpoint. Report each lesson with the file it would change and the exact wording, and say what it cost you this time. Edit nothing, file nothing, and ask no questions.

When the harness has a reflection command, start the message with it. A worker that is archived or gone can't reflect, so name it in the supervisor's list.

## 2. The supervisor filters

The supervisor sees its whole lane, so it checks what one worker couldn't:

1. **Merge duplicates.** The same lesson from the author and the review worker, or from several pods, becomes one entry, with how many times it came up.
2. **Drop one-offs.** A lesson that held for one task only, such as a typo in one brief, is dropped with a line saying why.
3. **Mark the scope.** Each lesson kept is local to the lane, such as a quirk of one module, or possibly general. The supervisor never decides a lesson is general, since it saw one lane.
4. **Note conflicts.** When two workers proposed different fixes for one problem, list both.

Send the list to the coordinator when the lane finishes, or after about three pods, whichever comes first.

## 3. The coordinator reconciles

After about six merges across all lanes, and when the effort's last task merges, the coordinator takes every supervisor's list and checks each lesson against the whole effort. A lesson that fails a check is dropped, rewritten until it passes, or brought to the owner as a choice.

| Check | How |
| :-- | :-- |
| Other lanes agree | A lesson marked general that another lane contradicts, or that only one lane raised, stays local or is dropped. One that several lanes raised independently is the strongest kind |
| It isn't said already | Read the destination file whole. When a rule exists and a worker broke it, the finding is why the worker never read it or why nothing enforced it, and a second copy of the rule fixes neither |
| It fits the core workflow | Search the repository's `AGENTS.md`, contributing guide, standards, design documents, decision records, and skills for the same topic. A line that disagrees with any of them, or with a decision the owner made, is rewritten to agree or dropped |
| It goes with the grain | A lesson that pulls toward a pattern the project rejected on purpose is dropped, however well it worked in one lane |
| It breaks nothing | Run a proposed check or lint rule against the whole tree, and a proposed hook once. A check that flags existing code ships with those fixes in the same change |
| It lands in the right place | A lesson one lane needs goes in the brief for that lane's next pods, not in a shared file. A lesson one repository needs goes in that repository's docs. A change to a shared skill goes to the skill's source repository, with nothing private from this one |
| It earns its place | Weigh what the miss cost and how often it will recur against what the change costs to keep. A line in a file every session loads costs every session |

Add the coordinator's own lessons, such as a brief or a lane split that went wrong, and check them the same way.

## 4. Bring the owner one batch

Write one message in the chat where the owner talks to the coordinator, in plain English. For each proposal, give:

1. Take or skip, as your recommendation.
2. The problem, which lanes hit it, and what it cost.
3. The file, and the exact wording or check.
4. What could go wrong, and what you checked to rule it out.

Then list each lesson dropped at either layer, in a line each with its reason, so the owner can bring one back. A checkpoint whose lessons all read "none" says so in a line.

## 5. Apply what the owner approves

The coordinator makes the approved changes itself, since lessons from several lanes often touch one file. Changes to this repository go in one pull request, which merges like any other. A change to a shared skill goes in a pull request to the skill's source repository, and any repository that vendors the skill re-vendors it once that merges. Approving the wording approves the merge.
