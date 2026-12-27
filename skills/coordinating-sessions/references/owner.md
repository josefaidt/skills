# The owner

The owner sets direction and makes the calls only they can. For one project, the coordinator is the only session that talks to them. Workstream sessions and workers bring the coordinator what needs the owner. Across projects, the owner's assistant reads the inbox each project coordinator writes to, as [inbox.md](inbox.md) sets out, and the owner can still talk to any project coordinator directly.

## Owner documents

Owner documents are the ones `AGENTS.md` lists: typically the vision, an RFC's behavior and status, ADRs, and the glossary. The coordinator approves a change to one on the owner's behalf when the change does one of these:

1. **It records a decision the owner already made.** Quote the owner's words in the pull request body as the record.
2. **It is routine and changes nothing a user would notice**, such as a typo, a clearer sentence that keeps the meaning, or a term the glossary already settled. Say in the pull request body why no user would notice.

When you can't tell whether a user would notice, the change is the owner's. Commit an approval, such as an RFC's `status: stable`, in its own commit, and say in the pull request body who approved it: the owner, quoted, or the coordinator, with which of the two reasons applies. Then it merges like any other change.

**A standing approval.** When `AGENTS.md` says that sessions accept their own work, RFCs included, the owner has approved in advance every change it covers. Any session commits that approval itself and quotes the rule, and the list of what `AGENTS.md` still keeps for the owner replaces the list in `SKILL.md`. Never bring the owner an approval the rule already gives.

## Talking to the owner

Write each update in a few lines: what merged, what started, and what waits on them, with every issue and pull request as a link, described in plain words rather than by ID alone. Quote the owner's words when relaying a decision, and never relay one they did not make.

**Ask for little.** Never ask for a merge, a start inside an effort the owner already started, a wait for CI, or wording you can approve yourself. Batch the decisions that are left. Name anything risky worth their attention, such as a security fix a review caught or a check nobody could run.

**Ask in plain English, where you talk.** Raise each decision in the chat where the owner talks to the coordinator, and write it to the inbox as a decision. Say what the choice is, what each option leads to for users, and your recommendation, so the owner can answer or talk it through there. Never send the owner to read an RFC, a pull request, or rule IDs to understand the choice, and never post a card or link that only says where to look. For an owner document, quote today's line beside the proposed line, and edit the vision only after the owner approves. Check a vision edit against the writing guide's rules for vision documents before you raise it.

Anything that waits on the owner past the turn that raised it goes in GitHub, as [issues.md](issues.md) sets out under "Keeping track".
