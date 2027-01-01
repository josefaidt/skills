# AGENTS.md

Guidance for coding agents working in this repository. `CLAUDE.md` is a symlink to this file, so Claude Code, Codex, and anything else reading `AGENTS.md` all get the same instructions. Edit this file, never the symlink.

## What this is

Josef's agent skills, one folder each under `skills/` or under a role folder such as `skills/project-coordinator/`, which other repositories install with the skills CLI and pin in their own `skills-lock.json`. `plugins/writing/` holds the one plugin, which ships only the Simplified English output style. [`README.md`](README.md) and [`skills/README.md`](skills/README.md) describe the layout and every skill.

## Writing a skill

The skills in `skills/` are this repository's product, not its tooling, so a session here does not load them. Before writing or revising one, read `skills/writing-prose/SKILL.md` and its `references/agent-instructions.md`, and follow them as if the skill had loaded.

A skill that holds in any language states its rules without naming one language's tools, and routes each language to a reference file through a Language and Reference table, as `writing-tests` does. `LANGUAGE_SKILLS` in `scripts/check-skills.ts` lists the skills written for one language.

Put a rule as high as it can go. A pattern a tool can match belongs in a lint rule or script the skill tells the repository to install, and the skill names that check instead of restating it. Prose is for judgment calls.

`bun run check-skills` checks what a skill must satisfy: its name matches its folder, its description fits 250 characters, its `SKILL.md` fits 200 lines, it has a row in `skills/README.md`, its links resolve and stay inside its folder, it names no other skill, a skill not written for one language keeps that language's tools and code out of its `SKILL.md` except in a Language table, no Claude Code command shares its name, it names no repository that installs the skills, and every `gh pr`, `gh issue`, or `gh run` command sits beside the `gh api` call for the same step. Don't check these by hand; run the script.

A skill that calls GitHub uses `gh api` and REST, since cloud sessions refuse `gh pr`, `gh issue`, and GraphQL. For the few steps REST can't do, it names the cloud session's route and the `gh` command to use elsewhere.

## Commands

This repository uses `bun`, at the version in `.bun-version`. Run commands from the root.

- `bun run fmt` and `bun run fmt:check` format with oxfmt.
- `bun run lint` lints the scripts with oxlint.
- `bun run check-skills` runs `scripts/check-skills.ts`.

The `pre-commit` hook in `.git-hooks/` formats and lints staged files. `bun install` turns it on.

## Issues and sessions

- Repository: `josefaidt/skills`. Issues use GitHub's default labels; the `kind:`, `priority:`, and `size:` set is not created here.
- Checks, in order: `fmt`: `bun run fmt:check`, `lint`: `bun run lint`, `skills`: `bun run check-skills`.
- CI: the `CI` job in `.github/workflows/ci.yml` runs these checks on each pull request and push to `main`, and a ruleset on `main` requires it.
- Merging: every pull request squash-merges once CI passes, without waiting for Josef's approval.
- Commits and pull request titles follow Conventional Commits, `type(scope): summary`, with the skill's name as the scope.
- Owner documents: none. A change to what a skill tells agents to do is reviewed by its diff.
