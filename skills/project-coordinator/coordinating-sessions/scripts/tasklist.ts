#!/usr/bin/env bun
/*
  Prints one tab-separated line per open issue in a milestone, sorted by bucket: bucket, issue,
  priority, size, areas, open blockers, open issues it blocks, and title. The buckets are tracker,
  parent, in-flight, blocked, needs-you, and ready.

  It reads the repository from the `origin` remote of the current checkout. With no milestone it
  takes the lowest-numbered open milestone that still has open issues. An issue is in flight when
  an open pull request's body closes it, or when `--assignee` names an account assigned to it.

  Usage: bun <coordinating-sessions skill folder>/scripts/tasklist.ts [milestone] [--assignee <login>]

  It depends on nothing but Bun, git, and an authenticated `gh`, and calls only GitHub's REST API
  through `gh api`, so it runs in sessions that refuse GraphQL and `gh issue`.
*/
import { parseArgs } from "node:util"
import { $ } from "bun"

type Linked = { number: number; state: string }[]

type Issue = {
  number: number
  title: string
  labels: { name: string }[]
  assignees: { login: string }[]
  pull_request?: unknown
  sub_issues_summary?: { total: number } | null
  issue_dependencies_summary?: { blocked_by: number; blocking: number } | null
}

type Pull = { body: string | null }

type Row = {
  issue: Issue
  blockedBy: Linked
  blocking: Linked
  isClosedByPull: boolean
}

const PAGE = 100

async function gh(args: readonly string[]): Promise<string> {
  const result = await $`gh ${args}`.nothrow().quiet()
  if (result.exitCode !== 0) {
    throw new Error(`gh ${args.join(" ")} failed: ${result.stderr.toString().trim()}`)
  }
  return result.text()
}

async function getAll<T>(path: string): Promise<T[]> {
  const items: T[] = []
  for (let page = 1; ; page += 1) {
    const separator = path.includes("?") ? "&" : "?"
    const batch = JSON.parse(
      await gh(["api", `${path}${separator}per_page=${PAGE}&page=${page}`]),
    ) as T[]
    items.push(...batch)
    if (batch.length < PAGE) return items
  }
}

async function findRepository(): Promise<string> {
  const result = await $`git remote get-url origin`.nothrow().quiet()
  const url = result.text().trim()
  const match = /github\.com[:/]([^/]+)\/([^/]+?)(?:\.git)?\/?$/.exec(url)
  if (result.exitCode !== 0 || match === null) {
    throw new Error(`origin is not a GitHub repository: ${url}`)
  }
  return `${match[1]}/${match[2]}`
}

async function findDefaultMilestone(repo: string): Promise<number> {
  const milestones = await getAll<{ number: number; open_issues: number }>(
    `repos/${repo}/milestones?state=open`,
  )
  const first = milestones
    .filter((milestone) => milestone.open_issues > 0)
    .toSorted((a, b) => a.number - b.number)[0]
  if (first === undefined) throw new Error("no open milestone has open issues")
  return first.number
}

/* Matches what GitHub reads as closing an issue: a keyword, then the number, outside code. */
function closesIssue(body: string, issue: number): boolean {
  const prose = body.replaceAll(/```[\s\S]*?```/g, "").replaceAll(/`[^`]*`/g, "")
  return new RegExp(`\\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?):?\\s+#${issue}\\b`, "i").test(
    prose,
  )
}

async function fetchRows(repo: string, milestone: number): Promise<Row[]> {
  const issues = (
    await getAll<Issue>(`repos/${repo}/issues?milestone=${milestone}&state=open`)
  ).filter((issue) => issue.pull_request === undefined)
  const pullBodies = (await getAll<Pull>(`repos/${repo}/pulls?state=open`)).map(
    (pull) => pull.body ?? "",
  )
  const linked = async (issue: Issue, kind: "blocked_by" | "blocking"): Promise<Linked> => {
    const count = issue.issue_dependencies_summary?.[kind]
    if (count === 0) return []
    return getAll<{ number: number; state: string }>(
      `repos/${repo}/issues/${issue.number}/dependencies/${kind}`,
    )
  }
  return Promise.all(
    issues.map(async (issue) => ({
      issue,
      blockedBy: await linked(issue, "blocked_by"),
      blocking: await linked(issue, "blocking"),
      isClosedByPull: pullBodies.some((body) => closesIssue(body, issue.number)),
    })),
  )
}

function openNumbers(linked: Linked): number[] {
  return linked.filter((issue) => issue.state === "open").map((issue) => issue.number)
}

function escapeField(field: string): string {
  return field
    .replaceAll("\\", String.raw`\\`)
    .replaceAll("\t", String.raw`\t`)
    .replaceAll("\n", String.raw`\n`)
}

function pickBucket(row: Row, labels: string[], blockers: number[], assignee?: string): string {
  if (labels.includes("kind:tracker")) return "tracker"
  if ((row.issue.sub_issues_summary?.total ?? 0) > 0) return "parent"
  const isAssigned =
    assignee !== undefined && row.issue.assignees.some((account) => account.login === assignee)
  if (row.isClosedByPull || isAssigned) return "in-flight"
  if (blockers.length > 0) return "blocked"
  if (labels.includes("status:needs-human")) return "needs-you"
  return "ready"
}

export function formatIssue(row: Row, assignee?: string): string {
  const labels = row.issue.labels.map((label) => label.name)
  const blockers = openNumbers(row.blockedBy)
  const fields = [
    pickBucket(row, labels, blockers, assignee),
    `#${row.issue.number}`,
    labels.find((label) => /^priority:[0-3]$/.test(label)) ?? "priority:?",
    labels.find((label) => /^size:(?:sm|md|lg)$/.test(label)) ?? "--",
    `areas=${labels
      .filter((label) => label.startsWith("area:"))
      .map((label) => label.slice("area:".length))
      .join(",")}`,
    `blockedBy=${blockers.join(",")}`,
    `unblocks=${openNumbers(row.blocking).join(",")}`,
    row.issue.title,
  ]
  return fields.map(escapeField).join("\t")
}

if (import.meta.main) {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2),
    options: { assignee: { type: "string" } },
    allowPositionals: true,
  })
  const arg = positionals[0]
  if (arg !== undefined && !/^\d+$/.test(arg)) {
    process.stderr.write(`tasklist: ${arg} is not a milestone number\n`)
    process.exit(2)
  }
  try {
    const repo = await findRepository()
    const milestone = arg === undefined ? await findDefaultMilestone(repo) : Number(arg)
    const lines = (await fetchRows(repo, milestone))
      .map((row) => formatIssue(row, values.assignee))
      .toSorted()
    if (lines.length > 0) process.stdout.write(`${lines.join("\n")}\n`)
  } catch (error) {
    process.stderr.write(`tasklist: ${error instanceof Error ? error.message : String(error)}\n`)
    process.exit(1)
  }
}
