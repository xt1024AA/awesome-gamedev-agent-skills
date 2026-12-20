/**
 * Skill discovery and the DeepSeek Harness skills provider for the
 * awesome-gamedev-agent-skills bundle.
 *
 * The bundle reads the upstream skill files in place:
 *   - `skills/<category>/<skill>/SKILL.md`
 *   - `router/SKILL.md`
 *
 * Nothing is copied or rewritten. Each skill's directory is its DSH
 * `resourceBase`, so relative references such as `references/...` and
 * `scripts/...` resolve exactly as they do in the repository.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { basename, dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))

export const PLUGIN_ROOT = resolve(HERE, '..')
export const SKILLS_DIR = join(PLUGIN_ROOT, 'skills')
export const ROUTER_DIR = join(PLUGIN_ROOT, 'router')
export const ROUTER_SKILL_FILE = join(ROUTER_DIR, 'SKILL.md')

export const PLUGIN_NAME = 'dsh-awesome-gamedev-agent-skills'
export const PROVIDER_NAME = 'awesome-gamedev-agent-skills'
export const SKILL_SOURCE = 'bundled'
/** Standard rank for packaged skill providers (`BUNDLED_SKILL_RANK` in dsh-skill). */
export const SKILL_RANK = 600

const SKILL_NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const MAX_SKILL_NAME_LENGTH = 64

const packageJson = JSON.parse(readFileSync(join(PLUGIN_ROOT, 'package.json'), 'utf8'))
export const PLUGIN_VERSION = String(packageJson.version ?? '0.0.0')

function normalizeText(text) {
  return String(text).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
}

/**
 * Split a SKILL.md into its YAML frontmatter and Markdown body.
 * @param {string} text
 * @returns {{ frontmatter: string, body: string }}
 */
export function splitFrontmatter(text) {
  const normalized = normalizeText(text)
  const lines = normalized.split('\n')
  if (lines[0] !== '---') throw new Error('missing opening "---" frontmatter marker')
  const closing = lines.indexOf('---', 1)
  if (closing === -1) throw new Error('missing closing "---" frontmatter marker')
  return {
    frontmatter: lines.slice(1, closing).join('\n'),
    body: lines.slice(closing + 1).join('\n'),
  }
}

function unquoteScalar(value) {
  if (value.length >= 2 && value.startsWith('"') && value.endsWith('"')) {
    try {
      return JSON.parse(value)
    } catch {
      return value.slice(1, -1)
    }
  }
  if (value.length >= 2 && value.startsWith("'") && value.endsWith("'")) {
    return value.slice(1, -1).replaceAll("''", "'")
  }
  return value
}

function foldBlock(lines) {
  const paragraphs = []
  let current = []
  for (const line of lines) {
    if (line.trim() === '') {
      if (current.length > 0) {
        paragraphs.push(current.join(' '))
        current = []
      }
    } else {
      current.push(line.trim())
    }
  }
  if (current.length > 0) paragraphs.push(current.join(' '))
  return paragraphs.join('\n')
}

/**
 * Parse the small YAML subset these skills use: top-level scalars and
 * block scalars (`>` / `|`). The upstream validator rejects any other
 * frontmatter keys, so full YAML support would be dead weight.
 * @param {string} source
 * @returns {Record<string, string>}
 */
export function parseFrontmatter(source) {
  const fields = {}
  const lines = normalizeText(source).split('\n')
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    if (line.trim() === '' || line.trimStart().startsWith('#')) continue
    if (/^[ \t]/.test(line)) continue
    const match = /^([A-Za-z0-9_-]+):(?:\s*(.*))?$/.exec(line)
    if (!match) throw new Error(`unsupported frontmatter line: ${line}`)
    const key = match[1]
    const rawValue = (match[2] ?? '').trim()

    if (/^[>|][+-]?$/.test(rawValue)) {
      const block = []
      let next = index + 1
      while (next < lines.length) {
        const candidate = lines[next]
        if (candidate.trim() === '') {
          block.push('')
          next += 1
          continue
        }
        if (!/^[ \t]/.test(candidate)) break
        block.push(candidate)
        next += 1
      }
      index = next - 1
      const contentLines = block.filter((entry) => entry.trim() !== '')
      const indent = contentLines.length === 0
        ? 0
        : Math.min(...contentLines.map((entry) => /^[ \t]*/.exec(entry)[0].length))
      const unindented = block.map((entry) => (entry.trim() === '' ? '' : entry.slice(indent)))
      fields[key] = rawValue[0] === '>' ? foldBlock(unindented) : unindented.join('\n').trimEnd()
      continue
    }

    fields[key] = unquoteScalar(rawValue)
  }
  return fields
}

function readBooleanField(fields, key, defaultValue, filePath) {
  if (!(key in fields) || fields[key] === '') return defaultValue
  if (fields[key] === 'true') return true
  if (fields[key] === 'false') return false
  throw new Error(`${filePath}: frontmatter "${key}" must be true or false`)
}

/**
 * Parse one SKILL.md into the fields DSH needs.
 * @param {string} text
 * @param {string} [filePath] - Used in error messages only.
 */
export function parseSkillText(text, filePath = '<skill>') {
  let parts
  let fields
  try {
    parts = splitFrontmatter(text)
    fields = parseFrontmatter(parts.frontmatter)
  } catch (error) {
    throw new Error(`${filePath}: ${error instanceof Error ? error.message : String(error)}`)
  }

  const name = typeof fields.name === 'string' ? fields.name.trim() : ''
  if (!SKILL_NAME_PATTERN.test(name)) {
    throw new Error(`${filePath}: frontmatter "name" must be a kebab-case skill name`)
  }
  if (name.length > MAX_SKILL_NAME_LENGTH) {
    throw new Error(`${filePath}: frontmatter "name" is longer than ${MAX_SKILL_NAME_LENGTH} characters`)
  }
  const description = typeof fields.description === 'string' ? fields.description.trim() : ''
  if (description === '') {
    throw new Error(`${filePath}: frontmatter "description" is empty`)
  }
  const content = parts.body.trim()
  if (content === '') {
    throw new Error(`${filePath}: the Markdown body is empty`)
  }
  const disableModelInvocation = readBooleanField(fields, 'disable-model-invocation', false, filePath)
  const userInvocable = readBooleanField(fields, 'user-invocable', true, filePath)
  return {
    name,
    description,
    invocation: {
      modelInvocable: !disableModelInvocation,
      userInvocable,
    },
    content,
  }
}

function listDirectories(directory) {
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right))
}

function requireSkillFile(filePath) {
  if (!existsSync(filePath) || !statSync(filePath).isFile()) {
    throw new Error(`missing skill file: ${filePath}`)
  }
  return filePath
}

/**
 * Read the complete bundled catalog without loading any skill body.
 * @param {string} [root] - Bundle root containing `skills/` and `router/`.
 * @returns {Array<{
 *   name: string,
 *   description: string,
 *   invocation: { modelInvocable: boolean, userInvocable: boolean },
 *   category: string,
 *   path: string,
 *   directory: string,
 *   relativePath: string,
 * }>}
 */
export function discoverSkills(root = PLUGIN_ROOT) {
  const base = resolve(root)
  const skillsRoot = join(base, 'skills')
  const routerRoot = join(base, 'router')
  if (!existsSync(skillsRoot) || !statSync(skillsRoot).isDirectory()) {
    throw new Error(`missing skills directory: ${skillsRoot}`)
  }

  const catalog = []
  const seen = new Map()
  const add = (filePath, category) => {
    requireSkillFile(filePath)
    const parsed = parseSkillText(readFileSync(filePath, 'utf8'), filePath)
    const expectedFolder = basename(dirname(filePath))
    if (parsed.name !== expectedFolder) {
      throw new Error(`${filePath}: frontmatter name "${parsed.name}" does not match its folder "${expectedFolder}"`)
    }
    const previous = seen.get(parsed.name)
    if (previous !== undefined) {
      throw new Error(`duplicate skill name "${parsed.name}" in ${previous} and ${filePath}`)
    }
    seen.set(parsed.name, filePath)
    const absolutePath = resolve(filePath)
    catalog.push({
      ...parsed,
      category,
      path: absolutePath,
      directory: dirname(absolutePath),
      relativePath: relative(base, absolutePath).split(sep).join('/'),
    })
  }

  for (const category of listDirectories(skillsRoot)) {
    const categoryDirectory = join(skillsRoot, category)
    for (const skillDirectory of listDirectories(categoryDirectory)) {
      add(join(categoryDirectory, skillDirectory, 'SKILL.md'), category)
    }
  }
  add(requireSkillFile(join(routerRoot, 'SKILL.md')), 'router')
  catalog.sort((left, right) => left.name.localeCompare(right.name))
  return catalog
}

function assertActive(signal) {
  if (!signal?.aborted) return
  if (typeof signal.throwIfAborted === 'function') signal.throwIfAborted()
  const error = new Error('skill lookup aborted')
  error.name = 'AbortError'
  throw error
}

function toCandidate(entry, providerName) {
  return {
    name: entry.name,
    description: entry.description,
    invocation: entry.invocation,
    source: SKILL_SOURCE,
    provider: providerName,
    resourceBase: { kind: 'directory', path: entry.directory },
    path: entry.path,
    rank: SKILL_RANK,
    locator: { path: entry.path },
  }
}

/**
 * Build a DSH skills provider over the bundled catalog. Bodies are read on
 * demand and always come from the original SKILL.md.
 * @param {{ root?: string, providerName?: string }} [options]
 */
export function createSkillsProvider(options = {}) {
  const root = options.root ?? PLUGIN_ROOT
  const providerName = options.providerName ?? PROVIDER_NAME
  let catalogPromise

  const loadCatalog = () => {
    if (catalogPromise === undefined) {
      const pending = Promise.resolve().then(() => discoverSkills(root))
      catalogPromise = pending
      pending.catch(() => {
        if (catalogPromise === pending) catalogPromise = undefined
      })
    }
    return catalogPromise
  }

  return {
    name: providerName,
    async list(lookupOptions = {}) {
      assertActive(lookupOptions?.signal)
      const catalog = await loadCatalog()
      assertActive(lookupOptions?.signal)
      return catalog.map((entry) => toCandidate(entry, providerName))
    },
    async get(candidate, lookupOptions = {}) {
      assertActive(lookupOptions?.signal)
      const catalog = await loadCatalog()
      const entry = catalog.find((item) => item.name === candidate?.name)
      if (entry === undefined) return undefined
      let raw
      try {
        raw = await readFile(entry.path, 'utf8')
      } catch (error) {
        if (error?.code === 'ENOENT') return undefined
        throw error
      }
      assertActive(lookupOptions?.signal)
      const parsed = parseSkillText(raw, entry.path)
      return {
        name: parsed.name,
        description: parsed.description,
        invocation: parsed.invocation,
        source: SKILL_SOURCE,
        provider: providerName,
        resourceBase: { kind: 'directory', path: dirname(entry.path) },
        path: entry.path,
        content: parsed.content,
      }
    },
  }
}
