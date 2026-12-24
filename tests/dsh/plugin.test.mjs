import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import test from 'node:test'

import { apply, inject, name as pluginName } from '../../index.js'
import {
  PLUGIN_NAME,
  PLUGIN_ROOT,
  PLUGIN_VERSION,
  PROVIDER_NAME,
  SKILL_RANK,
  SKILL_SOURCE,
  createSkillsProvider,
  discoverSkills,
  parseSkillText,
} from '../../lib/skills.js'

const EXPECTED_CATEGORIES = {
  disciplines: 16,
  'other-engines': 12,
  genres: 9,
  ebitengine: 1,
  workflows: 6,
  godot: 16,
  'web-engines': 7,
  router: 1,
  unity: 9,
  unreal: 6,
}

function createHost() {
  const host = {
    providers: [],
    tools: new Map(),
    sections: new Map(),
    logs: [],
  }
  const ctx = {
    skills: {
      registerProvider(create) {
        host.providers.push(create({ invalidate() {} }))
        return () => {}
      },
    },
    tools: {
      register(tool) {
        host.tools.set(tool.name, tool)
        return () => host.tools.delete(tool.name)
      },
    },
    systemPrompt: {
      section(section) {
        host.sections.set(section.name, section)
        return () => host.sections.delete(section.name)
      },
    },
    logger: {
      info(message) {
        host.logs.push(String(message))
      },
    },
  }
  return { host, ctx }
}

function markdownImageTargets(text) {
  return [...text.matchAll(/!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)].map((match) => match[1])
}

test('discoverSkills finds all 83 bundled entries without duplicates', () => {
  const catalog = discoverSkills()
  assert.equal(catalog.length, 83)
  assert.equal(new Set(catalog.map((entry) => entry.name)).size, 83)

  const counts = {}
  for (const entry of catalog) counts[entry.category] = (counts[entry.category] ?? 0) + 1
  assert.deepEqual(counts, EXPECTED_CATEGORIES)

  for (const entry of catalog) {
    assert.equal(entry.name, basename(entry.directory))
    assert.ok(existsSync(entry.path) && statSync(entry.path).isFile())
    assert.ok(entry.description.length > 0)
    assert.equal(entry.invocation.modelInvocable, true)
    assert.equal(entry.invocation.userInvocable, true)
    assert.match(entry.relativePath, /^(skills\/[^/]+\/[^/]+|router)\/SKILL\.md$/)
  }

  const router = catalog.find((entry) => entry.name === 'router')
  assert.equal(router.relativePath, 'router/SKILL.md')
  assert.equal(router.directory, resolve(PLUGIN_ROOT, 'router'))
  assert.equal(catalog.find((entry) => entry.name === 'game-loop').category, 'workflows')
})

test('parseSkillText reads folded descriptions and invocation switches', () => {
  const text = [
    '---',
    'name: demo-skill',
    'description: >',
    '  First line',
    '  second line.',
    '',
    '  New paragraph.',
    'disable-model-invocation: true',
    'user-invocable: false',
    '---',
    '',
    '# Demo',
    '',
    'Use this body.',
    '',
  ].join('\n')
  const parsed = parseSkillText(text, 'demo/SKILL.md')
  assert.equal(parsed.name, 'demo-skill')
  assert.equal(parsed.description, 'First line second line.\nNew paragraph.')
  assert.equal(parsed.content, '# Demo\n\nUse this body.')
  assert.deepEqual(parsed.invocation, { modelInvocable: false, userInvocable: false })

  const withCrlf = `\uFEFF${text.replace(/\n/g, '\r\n')}`
  assert.equal(parseSkillText(withCrlf, 'demo/SKILL.md').name, 'demo-skill')
  assert.throws(
    () => parseSkillText('---\nname: Bad_Name\ndescription: x\n---\nbody', 'bad'),
    /kebab-case/,
  )
  assert.throws(
    () => parseSkillText('---\nname: demo\ndescription: ""\n---\nbody', 'bad'),
    /description.*empty/,
  )
})

test('skills provider follows the DSH list/get contract', async () => {
  const provider = createSkillsProvider()
  assert.equal(provider.name, PROVIDER_NAME)

  const candidates = await provider.list()
  assert.equal(candidates.length, 83)
  for (const candidate of candidates) {
    assert.equal(candidate.source, SKILL_SOURCE)
    assert.equal(candidate.provider, PROVIDER_NAME)
    assert.equal(candidate.rank, SKILL_RANK)
    assert.equal(candidate.resourceBase.kind, 'directory')
    assert.equal(candidate.resourceBase.path, dirname(candidate.path))
    assert.ok(existsSync(candidate.path))
    assert.equal(candidate.locator.path, candidate.path)
  }

  const routerCandidate = candidates.find((candidate) => candidate.name === 'router')
  const routerDefinition = await provider.get(routerCandidate)
  assert.equal(routerDefinition.name, 'router')
  assert.equal(routerDefinition.provider, PROVIDER_NAME)
  assert.equal(routerDefinition.resourceBase.path, resolve(PLUGIN_ROOT, 'router'))
  assert.ok(routerDefinition.content.length > 1000)
  assert.ok(!routerDefinition.content.startsWith('---'))
  assert.equal(routerDefinition.content, routerDefinition.content.trim())

  const gameLoopCandidate = candidates.find((candidate) => candidate.name === 'game-loop')
  const gameLoopDefinition = await provider.get(gameLoopCandidate)
  assert.equal(gameLoopDefinition.resourceBase.path, resolve(PLUGIN_ROOT, 'skills', 'workflows', 'game-loop'))
  assert.equal(gameLoopDefinition.name, 'game-loop')
  assert.equal(await provider.get({ name: 'not-a-real-skill' }), undefined)

  const controller = new AbortController()
  controller.abort()
  await assert.rejects(provider.list({ signal: controller.signal }), { name: 'AbortError' })
  await assert.rejects(provider.get(routerCandidate, { signal: controller.signal }), { name: 'AbortError' })
})

test('apply mounts the skills provider, routing hint, and probe tool', async () => {
  const { host, ctx } = createHost()
  apply(ctx)

  assert.equal(pluginName, PLUGIN_NAME)
  assert.deepEqual(inject, ['skills', 'tools', 'systemPrompt'])
  assert.equal('inject' in ctx, false)
  assert.equal(host.providers.length, 1)
  assert.equal(host.providers[0].name, PROVIDER_NAME)
  assert.ok(host.logs.some((line) => line.includes(`[awesome-gamedev] loaded v${PLUGIN_VERSION}`)))

  const section = host.sections.get('awesome-gamedev:routing')
  assert.ok(section)
  assert.equal(section.order, 850)
  assert.match(section.text, /load the `router` skill first and follow the skill it points to/)

  const probe = host.tools.get('awesome_gamedev_probe')
  assert.ok(probe)
  assert.equal(probe.parameters.additionalProperties, false)
  const report = await probe.execute({ echo: 'probe-test' })
  assert.equal(report.ok, true)
  assert.equal(report.plugin, PLUGIN_NAME)
  assert.equal(report.version, PLUGIN_VERSION)
  assert.equal(report.provider, PROVIDER_NAME)
  assert.equal(report.providerMounted, true)
  assert.equal(report.routingHintRegistered, true)
  assert.equal(report.skillsCount, 83)
  assert.deepEqual(report.skillsByCategory, EXPECTED_CATEGORIES)
  assert.equal(report.skillNames.length, 83)
  assert.ok(report.skillNames.includes('router'))
  assert.ok(report.skillNames.includes('game-loop'))
  assert.equal(report.echo, 'probe-test')
  assert.equal(report.listError, undefined)

  for (const key of probe.output.schema.required) assert.ok(key in report, `probe result has ${key}`)
  const rendered = probe.output.render({}, report)
  assert.equal(rendered.length, 1)
  assert.equal(rendered[0].type, 'text')
  assert.match(rendered[0].text, /Status: ready/)
  assert.match(rendered[0].text, /Skills provider: awesome-gamedev-agent-skills \(mounted\)/)
  assert.match(rendered[0].text, /Skills: 83 \(/)
  assert.match(rendered[0].text, /Echo: probe-test/)

  const plainReport = await probe.execute()
  assert.equal(plainReport.echo, undefined)
})

test('routingHint: false keeps the provider and probe but omits the prompt section', async () => {
  const { host, ctx } = createHost()
  apply(ctx, { routingHint: false })

  assert.equal(host.providers.length, 1)
  assert.equal(host.sections.size, 0)
  const probe = host.tools.get('awesome_gamedev_probe')
  const report = await probe.execute()
  assert.equal(report.ok, true)
  assert.equal(report.providerMounted, true)
  assert.equal(report.routingHintRegistered, false)
  assert.equal(report.skillsCount, 83)
  assert.equal((await host.providers[0].list()).length, 83)
})

test('probe output schema stays inside the DSH enforced JSON-schema subset', () => {
  const { host, ctx } = createHost()
  apply(ctx)

  const schema = host.tools.get('awesome_gamedev_probe').output.schema
  const allowedKeywords = new Set([
    'type',
    'oneOf',
    'properties',
    'required',
    'additionalProperties',
    'items',
    'enum',
    'const',
    'description',
    'title',
    'default',
    'examples',
  ])
  const visit = (node, path) => {
    for (const key of Object.keys(node)) assert.ok(allowedKeywords.has(key), `${path}.${key} is supported`)
    if ('additionalProperties' in node) {
      assert.equal(typeof node.additionalProperties, 'boolean', `${path}.additionalProperties is boolean`)
    }
    for (const [key, child] of Object.entries(node.properties ?? {})) visit(child, `${path}.properties.${key}`)
    for (const [index, child] of (node.oneOf ?? []).entries()) visit(child, `${path}.oneOf[${index}]`)
    if (node.items !== undefined) visit(node.items, `${path}.items`)
  }
  visit(schema, 'output.schema')

  const categories = schema.properties.skillsByCategory
  assert.equal(categories.additionalProperties, false)
  assert.deepEqual(Object.keys(categories.properties).sort(), Object.keys(EXPECTED_CATEGORIES).sort())
  for (const category of Object.keys(EXPECTED_CATEGORIES)) {
    assert.equal(categories.properties[category].type, 'integer')
  }
})

test('the bundle manifest describes a local DSH plugin with the shipped files', () => {
  const pkg = JSON.parse(readFileSync(join(PLUGIN_ROOT, 'package.json'), 'utf8'))
  assert.equal(pkg.name, PLUGIN_NAME)
  assert.equal(pkg.version, PLUGIN_VERSION)
  assert.equal(pkg.type, 'module')
  assert.equal(pkg.private, true)
  assert.equal(pkg.main, './index.js')
  assert.equal(pkg.exports['.'], './index.js')
  assert.equal(pkg.exports['./icon'], './icon.svg')
  assert.equal(pkg.exports['./locale/*.json'], './locale/*.json')
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(pkg.engines.dsh, '^0.3.0-rc.5')
  assert.match(pkg.engines.node, /^>=22/)
  for (const file of ['index.js', 'lib', 'skills', 'router', 'locale', 'icon.svg', 'cordis.patch.yml', 'docs/*.md', 'docs/assets', 'docs/dsh-preview.svg', 'tests/dsh']) {
    assert.ok(pkg.files.includes(file), `package files includes ${file}`)
  }
  assert.equal(pkg.dependencies, undefined)

  const patch = readFileSync(join(PLUGIN_ROOT, 'cordis.patch.yml'), 'utf8')
  assert.match(patch, /^- insert:/m)
  assert.match(patch, /id: dsh-awesome-gamedev-agent-skills/)
  assert.match(patch, /name: dsh-awesome-gamedev-agent-skills/)
})

test('locales, detail pages, and artwork satisfy the bundle UI contract', () => {
  const locales = {}
  for (const language of ['en', 'zh']) {
    const locale = JSON.parse(readFileSync(join(PLUGIN_ROOT, 'locale', `${language}.json`), 'utf8'))
    locales[language] = locale
    assert.ok(locale.meta.title.length > 0)
    assert.ok(locale.meta.description.length > 0)
    assert.ok(locale.meta.detail.startsWith('docs/'))
    assert.ok(!locale.meta.detail.startsWith('/'))
    const detailPath = join(PLUGIN_ROOT, locale.meta.detail)
    assert.ok(existsSync(detailPath) && statSync(detailPath).isFile())
    const detail = readFileSync(detailPath, 'utf8')
    const images = markdownImageTargets(detail)
    assert.equal(images.length, 1, `${locale.meta.detail} has exactly one image line`)
    assert.equal(
      detail.split(/\r?\n/).filter((line) => line.trim() !== '').length,
      1,
      `${locale.meta.detail} contains only the image line`,
    )
    assert.equal(resolve(dirname(detailPath), images[0]), join(PLUGIN_ROOT, 'docs', 'dsh-preview.svg'))
  }

  const icon = readFileSync(join(PLUGIN_ROOT, 'icon.svg'), 'utf8')
  assert.match(icon, /<svg[^>]*width="36"[^>]*height="36"[^>]*viewBox="0 0 36 36"/)
  assert.ok(!/<rect[^>]*width="36"[^>]*height="36"/.test(icon), 'icon has no background tile')
  assert.ok(Buffer.byteLength(icon) <= 256 * 1024)

  const preview = readFileSync(join(PLUGIN_ROOT, 'docs', 'dsh-preview.svg'), 'utf8')
  assert.match(preview, /<svg[^>]*width="640"[^>]*height="300"[^>]*viewBox="0 0 640 300"/)
  assert.ok(Buffer.byteLength(preview) < 32 * 1024)

  for (const svg of [icon, preview]) {
    assert.doesNotMatch(svg, /<(script|style|text|image|foreignObject)\b/i)
    assert.doesNotMatch(svg, /\bhref\s*=|\bonload\s*=|\bonclick\s*=/i)
  }
})
