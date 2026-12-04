/*
  Works out each plugin's next version after a merge, and keeps pull requests from setting one.

  Claude Code updates an installed plugin only when its version goes up. A pull request never changes
  a version. Once CI passes on main, the Release job runs `plan`, commits the versions it prints, and
  tags each one as <plugin>-v<version>. Each plugin has its own version, and only a plugin whose
  files changed since its tag gets a new one. Plugins read from an upstream repository are pinned to
  a commit and carry no version here.

  Usage:
    bun scripts/version.ts plan              print {"<plugin>": "<next version>"} for each plugin to release
    bun scripts/version.ts check <base ref>  fail when the branch changes a version
*/
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { $ } from "bun"
import { z } from "zod"

type Part = "major" | "minor" | "patch"

/* A plugin this repository versions, and the files that make up what it ships. */
type Plugin = {
  name: string
  version: string
  paths: string[]
  /** The plugin's marketplace entry without its version, compared to find changes to the entry. */
  entry: string
}

const MARKETPLACE = ".claude-plugin/marketplace.json"
const BUNDLE = "plugins/all/.claude-plugin/plugin.json"
/* The folder this repository's own plugins are read from, as each marketplace entry names it. */
const SOURCE = "./skills"

const Version = z.string().regex(/^\d+\.\d+\.\d+$/, "must be three numbers, such as 2.0.0")
const Entry = z.looseObject({
  name: z.string(),
  source: z.unknown(),
  version: Version.optional(),
  skills: z.array(z.string()).default([]),
  outputStyles: z.array(z.string()).default([]),
})
const Marketplace = z.object({ plugins: z.array(Entry) })
const Bundle = z.object({ version: Version })

const root = join(import.meta.dirname, "..")
const ORDER = ["patch", "minor", "major"] as const satisfies readonly Part[]

function fail(message: string): never {
  console.error(message)
  process.exit(1)
}

function describe(entry: z.infer<typeof Entry>): string {
  const { version: _version, ...rest } = entry
  return JSON.stringify(rest)
}

function readPlugins(files: { marketplace: string; bundle: string }): Plugin[] {
  const { plugins } = Marketplace.parse(JSON.parse(files.marketplace))
  const own = plugins.flatMap((entry): Plugin[] => {
    if (entry.source !== SOURCE) {
      return []
    }
    if (entry.version === undefined) {
      fail(`${MARKETPLACE}: ${entry.name} has no version`)
    }
    const listed = [...entry.skills, ...entry.outputStyles]
    const paths = listed.map((path) => join(SOURCE, path))
    return [{ name: entry.name, version: entry.version, paths, entry: describe(entry) }]
  })
  const bundle = plugins.find((entry) => entry.name === "all")
  if (bundle === undefined) {
    fail(`${MARKETPLACE}: has no plugin named all`)
  }
  const { version } = Bundle.parse(JSON.parse(files.bundle))
  return [...own, { name: "all", version, paths: ["plugins/all"], entry: describe(bundle) }]
}

async function readAt(ref: string): Promise<{ marketplace: string; bundle: string }> {
  return {
    marketplace: await $`git show ${ref}:${MARKETPLACE}`.cwd(root).quiet().text(),
    bundle: await $`git show ${ref}:${BUNDLE}`.cwd(root).quiet().text(),
  }
}

async function hasTag(tag: string): Promise<boolean> {
  const { exitCode } = await $`git rev-parse -q --verify refs/tags/${tag}`
    .cwd(root)
    .quiet()
    .nothrow()
  return exitCode === 0
}

/*
  The tag a plugin's current version was released at, or nothing for a plugin never released.
  Versions before each plugin had its own were tagged once for every plugin, as v<version>.
*/
async function findTag(plugin: Plugin): Promise<string | undefined> {
  for (const tag of [`${plugin.name}-v${plugin.version}`, `v${plugin.version}`]) {
    if (await hasTag(tag)) {
      return tag
    }
  }
  return undefined
}

/*
  Reads the part to raise from Conventional Commits subjects, which the squash merge of a pull
  request takes from its title: `!` or a BREAKING CHANGE footer is major, `feat` is minor, and
  anything else that ships is a patch.
*/
function partOf(message: string): Part {
  const [subject = "", ...body] = message.split("\n")
  if (
    /^\w+(?:\([^)]*\))?!:/.test(subject) ||
    body.some((line) => line.startsWith("BREAKING CHANGE:"))
  ) {
    return "major"
  }
  return /^feat(?:\([^)]*\))?:/.test(subject) ? "minor" : "patch"
}

function raise(version: string, part: Part): string {
  const [major = 0, minor = 0, patch = 0] = version.split(".").map(Number)
  switch (part) {
    case "major":
      return `${major + 1}.0.0`
    case "minor":
      return `${major}.${minor + 1}.0`
    case "patch":
      return `${major}.${minor}.${patch + 1}`
    default: {
      const unhandled: never = part
      return unhandled
    }
  }
}

/* The version to release a plugin at, or nothing when it has not changed since its tag. */
async function planOne(plugin: Plugin): Promise<string | undefined> {
  const tag = await findTag(plugin)
  if (tag === undefined) {
    return plugin.version
  }
  const before = readPlugins(await readAt(tag)).find(({ name }) => name === plugin.name)
  const entryChanged = before?.entry !== plugin.entry
  const unchanged = await $`git diff --quiet ${tag} HEAD -- ${plugin.paths}`
    .cwd(root)
    .quiet()
    .nothrow()
  if (unchanged.exitCode === 0 && !entryChanged) {
    return undefined
  }
  const paths = entryChanged ? [...plugin.paths, MARKETPLACE] : plugin.paths
  const log = await $`git log --format=%x1e%B ${tag}..HEAD -- ${paths}`.cwd(root).quiet().text()
  const part = log
    .split("\x1e")
    .filter((message) => message.trim() !== "")
    .map(partOf)
    .reduce<Part>(
      (highest, next) => (ORDER.indexOf(next) > ORDER.indexOf(highest) ? next : highest),
      "patch",
    )
  return raise(plugin.version, part)
}

async function plan(): Promise<void> {
  const plugins = readPlugins({
    marketplace: readFileSync(join(root, MARKETPLACE), "utf8"),
    bundle: readFileSync(join(root, BUNDLE), "utf8"),
  })
  const next: Record<string, string> = {}
  for (const plugin of plugins) {
    const version = await planOne(plugin)
    if (version !== undefined) {
      next[plugin.name] = version
    }
  }
  console.log(JSON.stringify(next))
}

async function check(base: string | undefined): Promise<void> {
  if (base === undefined) {
    fail("Say which ref to compare with, such as origin/main")
  }
  const current = readPlugins({
    marketplace: readFileSync(join(root, MARKETPLACE), "utf8"),
    bundle: readFileSync(join(root, BUNDLE), "utf8"),
  })
  const before = new Map(
    readPlugins(await readAt(base)).map(({ name, version }) => [name, version]),
  )
  const changed = current.filter(({ name, version }) => {
    const was = before.get(name)
    return was === undefined ? version !== "1.0.0" : was !== version
  })
  for (const { name, version } of changed) {
    console.error(`${name}: is ${version}, and ${base} has ${before.get(name) ?? "no such plugin"}`)
  }
  if (changed.length > 0) {
    fail(
      "Leave versions alone in a pull request. The Release job sets them after the merge. A new plugin starts at 1.0.0.",
    )
  }
  console.log("versions match")
}

const [command, argument] = process.argv.slice(2)
switch (command) {
  case "plan":
    await plan()
    break
  case "check":
    await check(argument)
    break
  default:
    fail("Say what to do: plan or check")
}
