/*
  Keeps one version across this repository's own plugins. Plugins read from an upstream repository
  are pinned to a commit and carry no version here.

  Claude Code updates an installed plugin only when its version changes, so a change that ships
  without a bump reaches nobody.

  Usage:
    bun scripts/version.ts bump <major|minor|patch>
    bun scripts/version.ts check [base ref]
    bun scripts/version.ts print

  `check` with a base ref fails when the branch changes what the plugins ship and the version is not
  above the base's.
*/
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { $, semver } from "bun"
import { z } from "zod"

type Manifests = { marketplace: string; bundle: string }

const MARKETPLACE = ".claude-plugin/marketplace.json"
const BUNDLE = "plugins/all/.claude-plugin/plugin.json"
const SHIPPED = ["skills", "plugins", ".claude-plugin", ":!skills/README.md"] as const
/* The folder this repository's own plugins are read from. */
const SOURCE = "./skills"

const Version = z.string().regex(/^\d+\.\d+\.\d+$/, "must be three numbers, such as 2.0.0")
const Marketplace = z.object({
  plugins: z.array(
    z.object({ name: z.string(), source: z.unknown(), version: z.string().optional() }),
  ),
})
const Bundle = z.object({ version: z.string().optional() })
const Part = z.enum(["major", "minor", "patch"])

const root = join(import.meta.dirname, "..")

function fail(message: string): never {
  console.error(message)
  process.exit(1)
}

function readVersions(manifests: Manifests): { name: string; version: string | undefined }[] {
  const { plugins } = Marketplace.parse(JSON.parse(manifests.marketplace))
  const own = plugins.filter((plugin) => plugin.source === SOURCE)
  return [...own, { name: "all", ...Bundle.parse(JSON.parse(manifests.bundle)) }].map(
    ({ name, version }) => ({ name, version }),
  )
}

function readCurrent(): Manifests {
  return {
    marketplace: readFileSync(join(root, MARKETPLACE), "utf8"),
    bundle: readFileSync(join(root, BUNDLE), "utf8"),
  }
}

async function readAt(ref: string): Promise<Manifests> {
  return {
    marketplace: await $`git show ${ref}:${MARKETPLACE}`.cwd(root).text(),
    bundle: await $`git show ${ref}:${BUNDLE}`.cwd(root).text(),
  }
}

function readOneVersion(): string {
  const versions = readVersions(readCurrent())
  const [first] = versions
  for (const { name, version } of versions) {
    if (version === undefined) {
      fail(`${name}: has no version`)
    }
    if (version !== first?.version) {
      fail(`${name}: is at ${version}, and ${first?.name} is at ${first?.version}`)
    }
  }
  const parsed = Version.safeParse(first?.version)
  return parsed.success ? parsed.data : fail(z.prettifyError(parsed.error))
}

function bump(part: string | undefined): void {
  const parsed = Part.safeParse(part)
  if (!parsed.success) {
    fail("Say which part to raise: major, minor, or patch")
  }
  const current = readOneVersion()
  const [major = 0, minor = 0, patch = 0] = current.split(".").map(Number)
  const next = {
    major: `${major + 1}.0.0`,
    minor: `${major}.${minor + 1}.0`,
    patch: `${major}.${minor}.${patch + 1}`,
  }[parsed.data]
  for (const path of [MARKETPLACE, BUNDLE]) {
    const text = readFileSync(join(root, path), "utf8")
    writeFileSync(
      join(root, path),
      text.replaceAll(`"version": "${current}"`, `"version": "${next}"`),
    )
  }
  console.log(`${current} -> ${next}`)
}

async function check(base: string | undefined): Promise<void> {
  const current = readOneVersion()
  if (base === undefined) {
    console.log(current)
    return
  }
  const changed = await $`git diff --name-only ${base}...HEAD -- ${SHIPPED}`.cwd(root).text()
  const before = readVersions(await readAt(base)).at(0)?.version
  if (changed.trim() !== "" && before !== undefined && semver.order(current, before) !== 1) {
    fail(
      `The plugins changed and the version is still ${current}. Run \`bun run bump patch\`, \`minor\`, or \`major\`.`,
    )
  }
  console.log(`${before ?? "no version"} -> ${current}`)
}

const [command, argument] = process.argv.slice(2)
switch (command) {
  case "bump":
    bump(argument)
    break
  case "check":
    await check(argument)
    break
  case "print":
    console.log(readOneVersion())
    break
  default:
    fail("Say what to do: bump, check, or print")
}
