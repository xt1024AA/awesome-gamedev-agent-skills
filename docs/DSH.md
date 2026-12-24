# DeepSeek Harness plugin

This repository is also a self-contained DeepSeek Harness (DSH) plugin bundle. It turns the upstream skill library into native DSH capabilities instead of asking each project to copy files or edit its own `AGENTS.md`.

The bundle lives on the `DSH-awesome-gamedev-agent-skills` branch. Upstream skill content is unchanged.

## Install

1. In DSH, open **Plugins** > **Add plugin** and choose this repository folder as the local bundle. The folder itself is the bundle: [package.json](../package.json) carries the DSH bundle metadata and [cordis.patch.yml](../cordis.patch.yml) adds the host plugin.
2. Make sure the **Awesome GameDev Agent Skills** bundle and plugin entries are enabled.
3. Start a new session. The built-in `skill` tool can now see all 83 entries; `/router` and `/game-loop` load directly.

The manifest targets DSH `^0.3.0-rc.5` and Node 22 or newer. The plugin's skills-provider, prompt-section, and tool calls were checked against the 0.3.0-rc.5 API, and the local test suite runs on Node 24. This branch currently bundles upstream 3.1.0.

Adding the bundle uses DSH's normal local-bundle mechanism. The skill files are read from this repository, so keep the checkout in place (or install from a copy you intend to keep).

## Use it

```text
/router
/game-loop
```

`/router` loads the routing skill; ask it a game-development question and it selects the right skill. `/game-loop` enters the end-to-end studio workflow. Every other skill is also available by its upstream name through the built-in `skill` tool and the skill catalog.

The plugin adds this prompt hint once per session:

> For any game-development task, load the `router` skill first and follow the skill it points to.

It is a tiny system-prompt section (`awesome-gamedev:routing`, order 850), not a project file change. It helps when a user describes a game task without typing a slash command.

After installation, you can confirm the mount from any new session by asking the agent to run `awesome_gamedev_probe`. Its report includes the version, bundle root, skill count (83), category counts, every skill name, and whether the provider and routing hint are registered.

## What gets registered

### Skills provider

| Item | Value |
| --- | --- |
| Provider name | `awesome-gamedev-agent-skills` |
| Source | `bundled` |
| Rank | `600` |
| Entries | 82 skills + `router` |
| Resource base | each skill's own directory |

`index.js` registers one provider with `ctx.skills.registerProvider` and does not register another `skill` tool. DSH's native skill registry merges the candidates, exposes them in `<available_skills>`, and loads their bodies on demand through the built-in tool. Relative references resolve from the candidate's `resourceBase`: `skills/<category>/<name>/` for a skill and `router/` for the router.

[lib/skills.js](../lib/skills.js) discovers `skills/<category>/<skill>/SKILL.md` and `router/SKILL.md`, parses the upstream frontmatter (`name`, folded `description`, and the optional invocation booleans), and checks again that every name matches its folder and is unique. A body is read from the original file when DSH loads that skill; no generated copy can go stale.

### Prompt section

| Item | Value |
| --- | --- |
| Section name | `awesome-gamedev:routing` |
| Order | `850` |
| Default | enabled |

### Diagnostic tool

`awesome_gamedev_probe` is read-only. It takes an optional `echo` string and returns the version, provider state, routing hint state, bundle root, skill count, category counts, and names. Example request: "Run awesome_gamedev_probe with echo set to smoke-test."

## Same-name skills

DSH skill names share one namespace within a scope, so this repository was checked before writing the provider. On 2026-12-20, all 83 names (82 skills plus `router`) were compared with the skills installed in the active DSH profiles, the user-level DSH and agent skill folders, the Game Studios bundle, and the skills shipped with DSH. **No collisions were found.** No skill was renamed and no old-to-new mapping is needed.

The check covered active profiles, installed bundles, and built-in skills on the build machine. It cannot account for skills installed later or on another machine. The policy for a future clash:

1. Prefer a distinct name in this plugin. Rename only the skill's `name` and folder in this repository; leave its instructions and the upstream project unchanged. Use an `awesome-gamedev-` prefix (for example `awesome-gamedev-router`), rename the skill folder to match the new `name`, and update the router's All skills table, routing table, `router/SKILL.md` routing notes, and any cross-skill references in the same change.
2. Record every rename in this section as `old-name → new-name` with the reason. Do not add a rename table now: there are no renamed skills.
3. Keep the upstream name as the old name when that helps users search. If the old name must remain callable for compatibility, mention the new name in the same line rather than adding a second skill.

DSH resolves same-name skills across layers by rank: project and user skills rank above this bundle's `600`, so a local skill with the same name wins. Other bundled providers also use rank `600`, where registration order decides. Neither case renames anything silently. When two skills must coexist, give the one in this plugin a distinct name using the policy above.

## Configuration

The bundle's [cordis.patch.yml](../cordis.patch.yml) inserts the plugin with an empty `config`. It reads one optional host-side setting from that plugin row:

| Key | Type | Default | Effect |
| --- | --- | --- | --- |
| `routingHint` | boolean | `true` | Add the one-sentence routing hint as a system-prompt section. Set `false` to keep all skills but omit the hint. |

This is an advanced row setting, not a settings-screen toggle: the bundle deliberately ships no Config schema or extra runtime dependency. Everything else, including the skills provider and `awesome_gamedev_probe`, stays active when `routingHint` is `false`.

## Local checks

The plugin has no install-time dependencies. From the repository root:

```text
npm test
python scripts/validate-skills.py --strict
```

`npm test` runs the Node test file in `tests/dsh/`; see [tests/dsh/plugin.test.mjs](../tests/dsh/plugin.test.mjs). The tests build a fake DSH host, mount the plugin, and check the provider contract, `/router` and `/game-loop` lookup, resource bases, the prompt section, the probe tool, the routing-hint switch, and the package manifest. The Python validator remains the source of truth for the upstream skill files, and the regular CI keeps running it. The local suite does not mount the plugin in a real DSH process; the install smoke check under [Use it](#use-it) is the final confirmation for a DSH build.

To inspect what a packed bundle would ship, run `npm pack --dry-run --json`; the manifest keeps the runtime files, locales, detail documents and artwork, and the DSH tests in that list.

## Layout

| Path | Purpose |
| --- | --- |
| [package.json](../package.json) | DSH bundle manifest, exports, and runtime version range |
| [cordis.patch.yml](../cordis.patch.yml) | Inserts the host plugin row |
| [index.js](../index.js) | Host entry: provider, prompt section, probe tool |
| [lib/skills.js](../lib/skills.js) | Skill discovery, frontmatter parsing, skills provider |
| [locale/en.json](../locale/en.json), [locale/zh.json](../locale/zh.json) | Plugin Manager title, description, and detail page |
| [icon.svg](../icon.svg), [docs/dsh-preview.svg](dsh-preview.svg) | Plugin icon and detail artwork |
| `tests/dsh/` | Node test suite (see [tests/dsh/plugin.test.mjs](../tests/dsh/plugin.test.mjs)) |

The `skills/`, `router/`, and upstream documentation are left in their original locations. Engine toolchains, compilers, asset packs, and package installations are not bundled; the affected skills state their own prerequisites.

## Troubleshooting

- **A skill is missing from the catalog:** confirm the bundle is enabled, start a new session, and run `awesome_gamedev_probe`. If `ok` is false, read `listError`; the discovery error names the malformed or missing `SKILL.md`.
- **`/router` is not recognized as a skill:** confirm the plugin logged `[awesome-gamedev] loaded v3.1.0-dsh.2` and that the session started after installation. Skills installed into a profile are not retroactively added to sessions that were already open.
- **Editing a skill:** edit the original `SKILL.md`; loading a skill always reads the current body. The catalog (names and descriptions) is built once per plugin instance, so reload the plugin or open a new session after changing frontmatter.
- **Uninstalling:** remove the bundle from Plugins. No project files or user settings were changed by installing it.

## Provenance

The skill library comes from [xt1024AA/awesome-gamedev-agent-skills](https://github.com/xt1024AA/awesome-gamedev-agent-skills) and remains under its existing license; see [LICENSE](../LICENSE) and [NOTICE](../NOTICE). The DSH packaging is part of this branch.
