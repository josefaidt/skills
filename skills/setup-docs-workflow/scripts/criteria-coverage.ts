#!/usr/bin/env bun
/*
  Lists the behaviors in a repository's RFCs and PRDs that no test names, and the IDs tests name that
  no document defines or that a document has struck. Exits 1 only when a required behavior in an
  implemented document, one with `stage: implemented`, has no test, so an approved document waiting
  on its code never fails CI.

  A document is a markdown file with a `key` in its frontmatter and a `type` of `RFC` or `PRD`, or,
  without `type`, a `kind` of `rfc` or `prd` or a first H1 that ends in "RFC" or "PRD". An H1 inside
  a fenced code block is an example, not the title, so it never counts. Each behavior is a bullet
  that opens with its bold ID, such as `- **RESET-3.2** A used link MUST be rejected.`, and one
  struck through with `~~` is removed and skipped.

  Only a document whose OKF status is `stable` counts toward coverage, though a test may name the
  IDs of a draft. A document with no status counts as `stable`. The statuses this workflow used
  before it adopted OKF still count: `accepted`, `approved`, and `implemented` as `stable`, with
  `implemented` also marking the document implemented.

  - In an RFC, behaviors sit under `## Behavior`, and the keyword sets the tier: `MUST` is required,
    `SHOULD` expected, and `MAY` optional. Every `## Behavior` heading counts, read the same way
    behavior-guard.ts reads it, and one inside a fenced code block is an example, so it never
    counts.
  - In a PRD, behaviors are the criteria under `### Story N: Title - P0` headings, and the story's
    priority sets the tier: P0 is required, P1 expected, and P2 optional.

  A TypeScript or JavaScript test names a behavior by its ID anywhere in a `.test.`, `.spec.`, or
  `.e2e.` file, usually the test's title. `.e2e.` covers end-to-end suites such as
  `tests/e2e/checkout.e2e.ts`.

  A Rust test is a function marked `#[test]` or by a path ending in `::test`, such as
  `#[tokio::test]`, in any `.rs` file, so inline `#[cfg(test)] mod tests` blocks count along with
  `tests/`. Rust test names are snake_case, so a test names a behavior as the prefix of its name:
  `fn reset_3_2_rejects_a_used_link()` covers `RESET-3.2`. The prefix counts only when its key
  belongs to a document, so an ordinary name like `parse_1_0_header` is never read as an ID. A test
  that covers more names the extra IDs in its own doc comment, in their usual form:
  `/// Also covers RESET-3.3.` Functions that are not tests never count.

  Usage: bun criteria-coverage.ts [--root <dir>] [--json]
*/
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { parseArgs } from "node:util"

type Tier = (typeof TIERS)[number]

type Behavior = {
  // `<key>-<group>.<number>`, such as `RESET-3.2`.
  id: string
  tier: Tier
  // The keyword or priority the document gave it, such as `MUST` or `P0`.
  label: string
  // Repository-relative path of the document that defines it.
  doc: string
  // The behavior's text, without its ID.
  text: string
  // Whether its document is implemented, so a missing test fails the check.
  shipped: boolean
}

type Parsed = {
  // The document's `key`, when it is an RFC or PRD that the scripts read.
  key?: string
  // Behaviors that count toward coverage.
  counted: Behavior[]
  // Every ID the document defines and has not struck, counted or not.
  defined: string[]
}

type Coverage = {
  untested: Behavior[]
  // IDs a test names that no document defines or that a document has struck, mapped to the test
  // files that name them.
  unknown: Record<string, string[]>
  tested: number
}

const TIERS = ["required", "expected", "optional"] as const

const BULLET = /^\s*-\s+\*\*([A-Z][A-Z0-9]*-\d+\.\d+)\*\*\s*(.*)$/
const STORY = /^###\s+Story\s+\d+:.*-\s*(P[012])\s*$/
const KEYWORD = /\b(MUST|SHOULD|MAY)\b/
const ID = /\b[A-Z][A-Z0-9]*-\d+\.\d+\b/g
const TEST_FILE = /\.(test|spec|e2e)\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/
const RUST_FILE = /\.rs$/
// `#[test]`, or an attribute whose path ends in `::test`, with or without arguments. `#[cfg(test)]`
// and `#[test_case]` do not match.
const RUST_TEST_ATTRIBUTE = /^#\[\s*(?:[A-Za-z_]\w*\s*::\s*)*test\s*[(\]]/
const RUST_FN = /^(?:pub(?:\([^)]*\))?\s+)?(?:(?:const|async|unsafe)\s+)*fn\s+(?:r#)?([A-Za-z_]\w*)/
const RUST_DOC_COMMENT = /^\/\/\/(?!\/)(.*)$/
// A snake_case ID prefix, such as `reset_3_2_` for `RESET-3.2`.
const RUST_NAME_ID = /^([a-z][a-z0-9]*)_(\d+)_(\d+)(?:_|$)/

const TIER_OF: Record<string, Tier> = {
  MUST: "required",
  SHOULD: "expected",
  MAY: "optional",
  P0: "required",
  P1: "expected",
  P2: "optional",
}

const listFiles = (root: string): string[] => {
  const result = Bun.spawnSync(["git", "ls-files", "--cached", "--others", "--exclude-standard"], {
    cwd: root,
  })
  if (result.exitCode !== 0) {
    throw new Error(`git ls-files failed in ${root}. Run this from inside a git repository.`)
  }
  return result.stdout.toString().split("\n").filter(Boolean)
}

const frontmatterField = (source: string, field: string): string | undefined => {
  const frontmatter = /^---\n([\s\S]*?)\n---/.exec(source)?.[1] ?? ""
  return new RegExp(`^${field}:\\s*["']?([^"'\\n]+?)["']?\\s*$`, "m").exec(frontmatter)?.[1]
}

// The text of the document's first H1, skipping the frontmatter and fenced code blocks, so an
// example heading inside a fence is never read as the document's title.
const documentTitle = (source: string): string | undefined => {
  let fence = ""
  for (const line of source.replace(/^---\n[\s\S]*?\n---/, "").split("\n")) {
    const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1]
    if (fence) {
      if (marker !== undefined && marker[0] === fence[0] && marker.length >= fence.length) {
        fence = ""
      }
    } else if (marker) {
      fence = marker
    } else {
      const heading = /^ {0,3}#\s+(.*)$/.exec(line)?.[1]
      if (heading !== undefined) return heading.trim()
    }
  }
  return undefined
}

// The OKF status a document's frontmatter gives: `draft`, `stable`, or `deprecated`. A document with
// no status is `stable`, as OKF reads it. The values this workflow used before it adopted OKF map
// onto it, so repositories that have not migrated keep passing.
const LEGACY_STATUS: Record<string, string> = {
  review: "draft",
  accepted: "stable",
  approved: "stable",
  implemented: "stable",
  withdrawn: "deprecated",
  superseded: "deprecated",
}

const okfStatus = (source: string): string => {
  const value = frontmatterField(source, "status") ?? "stable"
  return LEGACY_STATUS[value] ?? value
}

// The text of every H2 section with this title, each running from its heading up to the next H2,
// joined in order with trailing whitespace trimmed. Each section after the first keeps its heading,
// so splitting a section in two is a change too. The frontmatter is skipped, and an H2 inside a
// fenced code block is an example, so it neither starts nor ends a section. behavior-guard.ts
// compares Behavior sections with the same function, so coverage counts exactly what it protects.
const section = (source: string, title: string): string => {
  const parts: string[][] = []
  let current: string[] | undefined
  let fence = ""
  for (const line of source.replace(/^---\n[\s\S]*?\n---/, "").split("\n")) {
    const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1]
    if (fence) {
      if (marker !== undefined && marker[0] === fence[0] && marker.length >= fence.length) {
        fence = ""
      }
    } else if (marker) {
      fence = marker
    } else if (/^##\s/.test(line)) {
      current = new RegExp(`^##\\s+${title}\\s*$`).test(line) ? [] : undefined
      if (current) parts.push(current)
      continue
    }
    current?.push(line)
  }
  return parts.map((part) => part.join("\n").trimEnd()).join(`\n## ${title}\n`)
}

const parseDocument = (path: string, source: string): Parsed => {
  const key = frontmatterField(source, "key")
  const kind = (
    frontmatterField(source, "type") ??
    frontmatterField(source, "kind") ??
    /\b(RFC|PRD)$/.exec(documentTitle(source) ?? "")?.[1]
  )?.toUpperCase()
  if (!key || (kind !== "RFC" && kind !== "PRD")) return { counted: [], defined: [] }
  const counts = okfStatus(source) === "stable"
  const shipped =
    frontmatterField(source, "stage") === "implemented" ||
    frontmatterField(source, "status") === "implemented"

  const counted: Behavior[] = []
  const defined: string[] = []
  // In an RFC, behaviors are read from its Behavior sections alone. In a PRD, every line is read,
  // and the current story's priority labels its criteria.
  let storyPriority: string | undefined
  const lines = (kind === "RFC" ? section(source, "Behavior") : source).split("\n")
  for (const line of lines) {
    if (kind === "PRD" && /^#{1,3}\s/.test(line)) storyPriority = STORY.exec(line)?.[1]

    const [, id, text = ""] = BULLET.exec(line) ?? []
    if (!id?.startsWith(`${key}-`) || text.startsWith("~~")) continue
    const label = kind === "RFC" ? KEYWORD.exec(text)?.[1] : storyPriority
    if (!label) continue

    defined.push(id)
    const tier = TIER_OF[label]
    if (counts && tier) counted.push({ id, tier, label, doc: path, text, shipped })
  }
  return { key, counted, defined }
}

// The index of the `]` that closes the attribute starting at the front of `text`, or -1 when the
// attribute continues on a later line.
const attributeEnd = (text: string): number => {
  let depth = 0
  for (let index = 1; index < text.length; index++) {
    if (text[index] === "[") depth++
    if (text[index] === "]" && --depth === 0) return index
  }
  return -1
}

// The behavior IDs the test functions in a Rust file name: from a function's name prefix when its
// key is one a document defines, and from uppercase IDs in the function's own doc comments.
const rustTestIds = (source: string, keys: Set<string>): string[] => {
  const ids: string[] = []
  let attributes: string[] = []
  let docs: string[] = []
  // An attribute that has not closed yet, because it continues on the next line.
  let open = ""
  for (const raw of source.split("\n")) {
    let line = open ? `${open} ${raw.trim()}` : raw.trim()
    open = ""
    while (line.startsWith("#[")) {
      const end = attributeEnd(line)
      if (end === -1) {
        open = line
        break
      }
      attributes.push(line.slice(0, end + 1))
      line = line.slice(end + 1).trim()
    }
    if (open || line === "") continue
    const doc = RUST_DOC_COMMENT.exec(line)
    if (doc) {
      docs.push(doc[1] ?? "")
      continue
    }
    if (line.startsWith("//")) continue

    const name = RUST_FN.exec(line)?.[1]
    if (name && attributes.some((attribute) => RUST_TEST_ATTRIBUTE.test(attribute))) {
      const [, prefix = "", group, number] = RUST_NAME_ID.exec(name) ?? []
      if (keys.has(prefix.toUpperCase())) ids.push(`${prefix.toUpperCase()}-${group}.${number}`)
      ids.push(...(docs.join("\n").match(ID) ?? []))
    }
    attributes = []
    docs = []
  }
  return ids
}

const coverage = (root: string): Coverage => {
  const files = listFiles(root)
  const parsed = files
    .filter((path) => path.endsWith(".md"))
    .map((path) => parseDocument(path, readFileSync(join(root, path), "utf8")))
  const behaviors = parsed.flatMap((doc) => doc.counted)
  const defined = new Set(parsed.flatMap((doc) => doc.defined))
  const keys = new Set(parsed.flatMap((doc) => (doc.key ? [doc.key] : [])))

  const named = new Map<string, string[]>()
  for (const path of files.filter((file) => TEST_FILE.test(file) || RUST_FILE.test(file))) {
    const source = readFileSync(join(root, path), "utf8")
    const ids = RUST_FILE.test(path) ? rustTestIds(source, keys) : (source.match(ID) ?? [])
    for (const id of new Set(ids)) named.set(id, [...(named.get(id) ?? []), path])
  }

  const untested = behaviors.filter((behavior) => !named.has(behavior.id))
  const unknown = Object.fromEntries([...named].filter(([id]) => !defined.has(id)))
  return { untested, unknown, tested: behaviors.length - untested.length }
}

const fails = (behavior: Behavior): boolean => behavior.shipped && behavior.tier === "required"

const HEADINGS: Record<Tier, string> = {
  required: "Required behaviors (MUST, P0) with no test yet, in documents not yet implemented:",
  expected: "Expected behaviors (SHOULD, P1) with no test:",
  optional: "Optional behaviors (MAY, P2) with no test:",
}

const report = ({ untested, unknown, tested }: Coverage): string => {
  const lines = [`${tested} of ${tested + untested.length} behaviors have a test.`]
  const failing = untested.filter((behavior) => fails(behavior))
  if (failing.length > 0) {
    lines.push(
      "",
      "Required behaviors (MUST, P0) with no test in an implemented document, which fail:",
    )
    for (const { id, text, doc } of failing) lines.push(`- ${id} (${doc}): ${text}`)
  }
  for (const tier of TIERS) {
    const missing = untested.filter((behavior) => behavior.tier === tier && !fails(behavior))
    if (missing.length === 0) continue
    lines.push("", HEADINGS[tier])
    for (const { id, text, doc } of missing) lines.push(`- ${id} (${doc}): ${text}`)
  }
  const stale = Object.entries(unknown)
  if (stale.length > 0) {
    lines.push("", "IDs named in tests that no document defines, or that a document has struck:")
    for (const [id, paths] of stale) lines.push(`- ${id}: ${paths.join(", ")}`)
  }
  return lines.join("\n")
}

const { values } = parseArgs({
  options: { root: { type: "string", default: "." }, json: { type: "boolean", default: false } },
})
const result = coverage(values.root)
console.log(values.json ? JSON.stringify(result, null, 2) : report(result))
process.exitCode = result.untested.some(fails) ? 1 : 0
