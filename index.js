/**
 * dsh-awesome-gamedev-agent-skills — DeepSeek Harness host plugin entry.
 *
 * Registers the repository's 82 skills plus the router as one bundled
 * `ctx.skills` provider, adds the upstream routing hint to the system prompt,
 * and exposes a small read-only mount probe. The plugin does not modify
 * skill files, user settings, or project files.
 */
import { readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import {
  PLUGIN_NAME,
  PLUGIN_ROOT,
  PROVIDER_NAME,
  createSkillsProvider,
} from './lib/skills.js'

export const name = PLUGIN_NAME
export const inject = ['skills', 'tools', 'systemPrompt']

const TAG = '[awesome-gamedev]'
const PLUGIN_VERSION = JSON.parse(
  readFileSync(join(PLUGIN_ROOT, 'package.json'), 'utf8'),
).version
const ROUTING_SECTION_NAME = 'awesome-gamedev:routing'
const ROUTING_HINT = 'For any game-development task, load the `router` skill first and follow the skill it points to.'
const PROBE_TOOL_NAME = 'awesome_gamedev_probe'

const PROBE_OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    ok: { type: 'boolean' },
    plugin: { type: 'string' },
    version: { type: 'string' },
    provider: { type: 'string' },
    providerMounted: { type: 'boolean' },
    routingHintRegistered: { type: 'boolean' },
    bundleRoot: { type: 'string' },
    skillsCount: { type: 'integer' },
    skillsByCategory: {
      type: 'object',
      additionalProperties: false,
      properties: {
        disciplines: { type: 'integer' },
        'other-engines': { type: 'integer' },
        genres: { type: 'integer' },
        ebitengine: { type: 'integer' },
        workflows: { type: 'integer' },
        godot: { type: 'integer' },
        'web-engines': { type: 'integer' },
        router: { type: 'integer' },
        unity: { type: 'integer' },
        unreal: { type: 'integer' },
      },
    },
    skillNames: {
      type: 'array',
      items: { type: 'string' },
    },
    listError: { type: 'string' },
    echo: { type: 'string' },
  },
  required: [
    'ok',
    'plugin',
    'version',
    'provider',
    'providerMounted',
    'routingHintRegistered',
    'bundleRoot',
    'skillsCount',
    'skillsByCategory',
    'skillNames',
  ],
}

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error)
}

function countByCategory(candidates) {
  const counts = {}
  for (const candidate of candidates) {
    if (typeof candidate.path !== 'string') continue
    const relativePath = relative(PLUGIN_ROOT, candidate.path).split(sep).join('/')
    const category = relativePath.startsWith('skills/')
      ? relativePath.split('/')[1]
      : relativePath.startsWith('router/')
        ? 'router'
        : 'other'
    counts[category] = (counts[category] ?? 0) + 1
  }
  return Object.fromEntries(
    Object.entries(counts).sort(([left], [right]) => left.localeCompare(right)),
  )
}

function renderProbe(value) {
  const categories = Object.entries(value.skillsByCategory)
    .map(([category, count]) => `${category} ${count}`)
    .join(', ')
  const lines = [
    `Awesome GameDev Agent Skills ${value.version} (${value.plugin})`,
    `Status: ${value.ok ? 'ready' : `error: ${value.listError ?? 'unknown'}`}`,
    `Skills provider: ${value.provider} (${value.providerMounted ? 'mounted' : 'not mounted'})`,
    `Routing hint: ${value.routingHintRegistered ? 'registered' : 'not registered'}`,
    `Bundle root: ${value.bundleRoot}`,
    `Skills: ${value.skillsCount}${categories ? ` (${categories})` : ''}`,
    `Names: ${value.skillNames.join(', ')}`,
  ]
  if (value.echo !== undefined) lines.push(`Echo: ${value.echo}`)
  return lines.join('\n')
}

function createProbeTool({ provider, state }) {
  return {
    name: PROBE_TOOL_NAME,
    description:
      'Report whether the Awesome GameDev Agent Skills DSH plugin is mounted: bundled skill count, categories, names, skills provider registration, and routing hint. Read-only.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        echo: {
          type: 'string',
          description: 'Optional text echoed back verbatim to confirm argument passthrough.',
        },
      },
    },
    output: {
      schema: PROBE_OUTPUT_SCHEMA,
      render: (_args, value) => [{ type: 'text', text: renderProbe(value) }],
    },
    async execute(args = {}) {
      let candidates = []
      let listError
      try {
        candidates = await provider.list({})
      } catch (error) {
        listError = errorMessage(error)
      }
      const value = {
        ok: listError === undefined,
        plugin: PLUGIN_NAME,
        version: PLUGIN_VERSION,
        provider: PROVIDER_NAME,
        providerMounted: state.providerMounted,
        routingHintRegistered: state.routingHintRegistered,
        bundleRoot: PLUGIN_ROOT,
        skillsCount: candidates.length,
        skillsByCategory: countByCategory(candidates),
        skillNames: candidates.map((candidate) => candidate.name).sort(),
      }
      if (listError !== undefined) value.listError = listError
      if (args?.echo !== undefined) value.echo = String(args.echo)
      return value
    },
  }
}

/**
 * Mount the skills provider, the routing hint, and the diagnostic tool.
 * @param {object} ctx - Cordis host plugin context with the skills, tools, and
 *   system-prompt services declared by `inject`.
 * @param {{ routingHint?: boolean }} [config]
 */
export function apply(ctx, config = {}) {
  const provider = createSkillsProvider()
  const state = {
    providerMounted: false,
    routingHintRegistered: false,
  }

  ctx.skills.registerProvider(() => {
    state.providerMounted = true
    return provider
  })

  if (config?.routingHint !== false) {
    ctx.systemPrompt.section({
      name: ROUTING_SECTION_NAME,
      order: 850,
      text: ROUTING_HINT,
    })
    state.routingHintRegistered = true
  }

  ctx.tools.register(createProbeTool({ provider, state }))

  ctx.logger?.info?.(`${TAG} loaded v${PLUGIN_VERSION}`)
}
