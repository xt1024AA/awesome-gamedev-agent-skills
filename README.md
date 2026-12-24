<!-- markdownlint-disable MD033 MD041 -->

<a href="#game-loop">
  <picture>
    <source media="(max-width: 600px)" srcset="docs/assets/awesome-gamedev-mobile.jpg">
    <img src="docs/assets/awesome-gamedev.jpg" width="100%" alt="Awesome GameDev Agent Skills for Claude Code, Codex and Cursor. 82 skills, 12 engines, one install. Game Loop mockups of a lunar expedition, a downhill race and snowboarding.">
  </picture>
</a>

# awesome-gamedev-agent-skills

**Make games with your AI coding agent.** Describe a whole game or just how a jump should
feel. The [router](#how-the-router-picks-skills) picks what your project needs from
[82 skills across 12 engines](#catalog): Godot, Unity, Unreal, Bevy, Phaser, three.js,
Roblox and more. The skills work in Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI
and [other agents](#agent-compatibility).

**[Game Loop](#game-loop) is new in 3.0.** Start with a rough idea. Your agent can
choose an engine, build a playable game and refine it through playtests. In an
existing project, it keeps your engine and version.

Run this in your project folder.

```bash
npx skills add gamedev-skills/awesome-gamedev-agent-skills -y
```

Then add this line to your project's `AGENTS.md` so your agent picks the right skill
without being told. Claude Code reads `CLAUDE.md` instead when the project has one, and
Gemini CLI reads `GEMINI.md`.

```text
For any game-development task, load the `router` skill first and follow the skill it points to.
```

<details>
<summary>Or paste this to your coding agent to do both</summary>

```text
Run `npx skills add gamedev-skills/awesome-gamedev-agent-skills -y` in this project. Then
add the line below to the instruction file you read: CLAUDE.md if you are Claude Code and
the project has one, GEMINI.md if you are Gemini CLI, otherwise AGENTS.md. Skip it if the
line is already there:
For any game-development task, load the `router` skill first and follow the skill it points to.
```

Then start a new chat.

</details>

[Quick start](#quick-start) · [How Game Loop works](#game-loop) ·
[Browse the skills](https://gamedev-skills.github.io/awesome-gamedev-agent-skills/) ·
[Start without a terminal](docs/INSTALLATION.md#new-project-no-terminal)

Open-source game development skills for AI coding agents. Created and maintained by
[Abhishek Barali](https://github.com/AbhishekBarali).

[![Latest release](https://img.shields.io/github/v/release/gamedev-skills/awesome-gamedev-agent-skills)](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/releases/latest)
[![skills.sh installs](https://skills.sh/b/gamedev-skills/awesome-gamedev-agent-skills)](https://skills.sh/gamedev-skills/awesome-gamedev-agent-skills)
[![Engines checked](https://img.shields.io/badge/engines%20checked-2026--12--16-brightgreen)](docs/VERSION-SUPPORT.md)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](LICENSE)
[![Skills](https://img.shields.io/badge/skills-82%20%2B%20router-brightgreen)](skills/)
[![Format](https://img.shields.io/badge/format-Agent%20Skills-informational)](docs/SKILL-FORMAT.md)
[![Last commit](https://img.shields.io/github/last-commit/gamedev-skills/awesome-gamedev-agent-skills)](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/commits/main)
[![Sponsor](https://img.shields.io/badge/sponsor-this%20project-ea4aaa)](#sponsors)

## Sponsors

<!-- Featured sponsor first: one full-width banner (2:1 PNG, shown at width 820), not side by side
     with anything. Below it, centred: a small open slot (sponsor-slot.svg, shown at width 420)
     linking to the sponsor email. When standard sponsors sign, they go in a two-per-row table of
     960x480 PNGs shown at width 380. All banners live in docs/assets/sponsors/. -->
<p align="center">
  <a href="https://mable.gg/mcp?utm_source=agds&amp;utm_medium=sponsorship&amp;utm_campaign=agds_readme_2612&amp;utm_content=banner_h&amp;ref=agds-sponsor">
    <img src="docs/assets/sponsors/mable.png" width="820"
         alt="Your AI codes it. Mable makes it look like this. 3D characters, animation, sound and music in one MCP. 500 free credits a week.">
  </a>
  <br>
  <sub>Sponsored · <a href="https://mable.gg/mcp?utm_source=agds&amp;utm_medium=sponsorship&amp;utm_campaign=agds_readme_2612&amp;utm_content=banner_h&amp;ref=agds-sponsor">Mable</a></sub>
</p>

<p align="center">
  <a href="mailto:abhishekbarali6969@gmail.com?subject=Sponsoring%20awesome-gamedev-agent-skills">
    <img src="docs/assets/sponsors/sponsor-slot.svg" width="420"
         alt="Sponsor slot open. Get in touch to sponsor this repo.">
  </a>
  <br>
  <sub><a href="mailto:abhishekbarali6969@gmail.com?subject=Sponsoring%20awesome-gamedev-agent-skills">abhishekbarali6969@gmail.com</a> · Sponsors don't affect which skills the router picks.</sub>
</p>

## Contents

- [Quick start](#quick-start)
- [Game Loop](#game-loop)
- [What you can ask](#what-you-can-ask)
- [How the router picks skills](#how-the-router-picks-skills)
- [Catalog](#catalog)
- [Agent compatibility](#agent-compatibility)
- [DeepSeek Harness plugin](#deepseek-harness-plugin)
- [Contributing](#contributing)

## Quick start

Run this in your project folder:

```bash
npx skills add gamedev-skills/awesome-gamedev-agent-skills -y
```

Then add this line to your project's `AGENTS.md` (Claude Code reads `CLAUDE.md` instead
when there is one, Gemini CLI reads `GEMINI.md`):

```text
For any game-development task, load the `router` skill first and follow the skill it points to.
```

Open the folder in your agent and describe what you want. You don't need to name a
skill. If your agent doesn't pick one up, type `/router` (or `/game-loop` for a whole
game) in Claude Code or Cursor, or `$router` in Codex.

**Starting from scratch?**

> I want a platformer where I can jump between the shadows of moving clouds.
> You decide how it works.

**Already building something?**

> My jump feels right on the way up. I want a faster fall and a little puff
> of dust when I land.

The first idea gives [Game Loop](#game-loop) room to experiment. For the second,
the agent can use [game feel](skills/disciplines/game-feel/SKILL.md) and your
engine’s movement tools to adjust the landing without changing the way up.

[Installation guide](docs/INSTALLATION.md) · [Supported agents](docs/COMPATIBILITY.md)

## Game Loop

> Make me a downhill racer in a seaside town. I play on PC with a controller.
>
> Put me in a little yellow hatchback. I want to drift around hairpins and race
> the ghost of my best run. Give me a shortcut through the market that saves a
> second if I nail it. If I lose by half a second, let me restart with one button.
>
> You pick the engine, art style and music. Play it, tune the steering until I can
> catch a slide, then give me a build I can open.

![Downhill racing game mockup. A yellow hatchback enters a left turn at 108 km/h. The map shows the next hairpins.](docs/assets/game-loop-concept.jpg)

*Gameplay mockup · Checkpoint 3 of 6. You’re 0.42 seconds ahead of your best run.*

### How Game Loop works

**If riding the wall is faster than a clean drift, why learn to drift?**

That’s a question [Game Loop](skills/workflows/game-loop/SKILL.md) can answer
by replaying the same corner. Here’s how the agent could approach this prompt.

1. **Choose an engine.** The agent checks which tools it can run, then picks one
   that fits a 3D track, a PC build and [controller input](skills/disciplines/input-systems/SKILL.md).
2. **Build one timed descent.** It sets up the car, camera, checkpoints and instant
   restart. It saves the fastest run so you have a ghost to chase.
3. **Race the corner three ways.** It brakes early, drifts through the bend, then
   rides the wall. It compares exit speeds and split times, tunes the grip and
   checks that a good line pays off without making a late turn impossible to save.
4. **Try to break the race.** Can the shortcut skip a checkpoint? Does restarting
   erase the best time? The agent fixes what it finds, replays the better build
   from a fresh start and hands it over with the controls and what it tested.

You can direct the details in your own words. **“I want to hear when the tires
start to slip”** gives the agent a cue for [sound design](skills/disciplines/audio-design/SKILL.md).
**“Make the sun glint off the back window as I turn”** points
[Game Visuals](skills/disciplines/game-visuals/SKILL.md) toward moving reflections.

<details>
<summary>Two more game prompts</summary>

**Lunar rescue** — I’ve got 32% oxygen left and the airlock is 46 meters away.
I can hear another explorer on the radio. Give me just enough air to turn back
for them if I’m clever with my jumps. Let me hear my breathing change.

**Rooftop courier** — I have until the last lantern goes out to deliver a letter.
Each roof crumbles behind me. Give me one button to jump and a second tap to
dash. Place the coins so I can read the fastest route without slowing down.

</details>

### How far should it go?

A pass is one change the agent tries and replays after the first playable build.
Changes it throws away count too. Name a setting (“use Overdrive”) or give a limit
in your own words.

| Effort | Improvement passes | What to spend them on |
|---|---|---|
| **Quick Play** | Up to 3 | Get the controls and retry right. |
| **Arcade** (default) | Up to 8 | Tune the challenge, art and sound. |
| **Overdrive** | Up to 16 | Compare routes, camera angles and pacing. |
| **Insane** | Up to 32 | Refine late play and performance in demanding scenes. |
| **Ultra** | No fixed count | Work across playable milestones and pick up where it left off. |

> Use Game Loop on my racing game. Make the last hairpin easier to read without
> changing the controls. Keep my times and save files. Stop after four passes or
> one hour, whichever comes first.

Your own limits always win. **Ultra** has no fixed pass count, so it can run for hours
and use many more tokens. Add a time or pass limit if you want one. Ultra is a Game Loop
setting. It isn't Codex's Ultra mode or your app's effort setting, and “ultra graphics”
only changes the look.

For a long run in Claude Code or Codex, start with `/goal` so the agent keeps going
between turns, for example
`/goal Game Loop has handed over a tested build of my racer, or stop after 3 hours`.
If the agent keeps its optional [journal](skills/workflows/game-loop/references/checkpoints.md),
it picks up from the last good build when you reopen the project (or tell it where the journal is).

[Start a game](#quick-start) · [How the agent chooses an engine](skills/workflows/game-loop/references/direction.md) ·
[Long sessions](docs/INSTALLATION.md#long-sessions) · [Browser playtests](skills/web-engines/web-game-playtest/SKILL.md)

## What you can ask

Describe the task in plain words. The agent usually starts with the skills in the
right column.

| You say | Where the agent starts |
|---------|-------------------------|
| "make me a game, surprise me" | `game-loop` |
| "make the water sparkle under the bridge" | `game-visuals` |
| "play my browser game on a phone and test restart" | `web-game-playtest` |
| "add a double jump to my Godot player" | `godot-2d-movement` + `platformer` |
| "make an inventory for my Unity RPG" | `unity-scriptableobjects` + `rpg` + `save-systems` |
| "build a 2D puzzle in Go with Ebitengine" | `game-loop` → `ebitengine-game` + `puzzle` |
| "add player movement to my Defold game" | `defold-core` + `input-systems` |
| "procedural dungeon roguelike in Godot" | `godot-tilemap` + `procedural-gen` + `roguelike` |
| "make a cohesive pixel-art player, enemies, and tiles" | `create-game-assets` + the detected engine importer |
| "how should I design save slots?" | `save-systems` |
| "publish my game on itch with butler" | `itch-publish` |

## How the router picks skills

The [router](router/SKILL.md) does three things on each request:

1. **Finds your engine** from files like `project.godot` or `*.uproject`, and keeps the
   version your project pins. In an empty folder it picks a stack it can run and test.
   A small browser game often needs no engine.
2. **Reads the request.** A whole game starts with Game Loop. A double-jump fix goes
   straight to movement and platformer guidance.
3. **Loads only what the step needs**, and reads more guides as the work calls for them.
   It uses connected editor tools or your project's tests when they're there.

[Routing table](router/references/routing-table.md) · [Trigger tests](evals/README.md)

### How we checked skill selection

We gave **410 requests** to three separate model sessions. Each one saw only the
skill names and descriptions and worked through the requests in batches. **96.85%**
of the skills they picked were the expected ones, and they found **99.21%** of the
skills each request needed. This tested the 3.0.0 descriptions, which were tuned on
most of these requests. Whether your app loads a skill without being asked depends on
the app.

Browser tests replay keyboard, mouse and touch input and catch runtime errors.
Journal tests check that a resumed run can recover its best build. We didn't run
tests inside the Unity Editor, Unreal Editor or Roblox Studio.

[Methods and results](evals/GAME-LOOP.md#routing-review) ·
[Design references from OpenAI, Anthropic and others](evals/GAME-LOOP.md#design-references) ·
[v2.0 results](evals/RESULTS.md) (a different method, so the numbers don't compare)

## Catalog

82 skills across 9 categories — each links to its `SKILL.md` below. Engine versions
are in the [version guide](docs/VERSION-SUPPORT.md). The **中文说明** column gives a
one-line Chinese description of each skill.

### Engines

#### Godot — 16 ([`skills/godot/`](skills/godot/)) · Godot 4.8

| Skill | Scope | 中文说明 |
|-------|-------|---------|
| [`godot-gdscript`](skills/godot/godot-gdscript/SKILL.md) | GDScript 2.0: static typing, `@export`/`@onready`, `await`, porting 3.x code | GDScript 2.0 写法：静态类型、`@export`/`@onready`、`await` 协程，以及把 3.x 代码迁到 4.x。 |
| [`godot-nodes-scenes`](skills/godot/godot-nodes-scenes/SKILL.md) | Scene tree, instancing, autoloads, checker for broken `res://` paths and uids | 场景树与实例化、Autoload 单例，附检查器排查失效的 `res://` 路径和 uid。 |
| [`godot-signals-groups`](skills/godot/godot-signals-groups/SKILL.md) | Typed signals, `connect()` with Callables, event buses, groups | 类型化信号、用 Callable 连接 `connect()`、事件总线与分组。 |
| [`godot-2d-movement`](skills/godot/godot-2d-movement/SKILL.md) | `CharacterBody2D` platformer and top-down movement, slopes, one-way platforms, headless landing test | `CharacterBody2D` 平台跳跃与俯视角移动：斜坡、单向平台，含无头模式的落地测试。 |
| [`godot-tilemap`](skills/godot/godot-tilemap/SKILL.md) | `TileMapLayer`/`TileSet`: atlases, data layers, terrain autotiling, runtime `set_cell` | `TileMapLayer`/`TileSet`：图集、数据层、地形自动拼接，运行时用 `set_cell` 改格子。 |
| [`godot-physics`](skills/godot/godot-physics/SKILL.md) | Body and Area types (2D+3D), collision layers/masks, raycasts, Jolt | 2D/3D 的 Body 与 Area 类型、碰撞层与掩码、射线检测，以及 Jolt 物理引擎。 |
| [`godot-ui-control`](skills/godot/godot-ui-control/SKILL.md) | `Control` nodes: anchors, containers, themes, focus, headless layout check | `Control` 界面节点：锚点、容器、主题、焦点，附无头布局检查。 |
| [`godot-animation`](skills/godot/godot-animation/SKILL.md) | `AnimationPlayer`, `AnimationTree` state machines, `AnimatedSprite2D`, `Tween` | `AnimationPlayer`、`AnimationTree` 状态机、`AnimatedSprite2D` 与 `Tween`。 |
| [`godot-shaders`](skills/godot/godot-shaders/SKILL.md) | Godot shading language: `canvas_item`, `spatial` and particle shaders, headless compile check | Godot 着色器语言：`canvas_item`、`spatial` 与粒子着色器，含无头编译检查。 |
| [`godot-3d-essentials`](skills/godot/godot-3d-essentials/SKILL.md) | 3D cameras, lights, `WorldEnvironment`, materials, `GridMap`, headless scene check | 3D 摄像机、灯光、`WorldEnvironment`、材质与 `GridMap`，含无头场景检查。 |
| [`godot-resources`](skills/godot/godot-resources/SKILL.md) | Custom `Resource` data, `.tres`, shared vs `duplicate_deep()`, threaded loading | 自定义 `Resource` 数据、`.tres` 文件、共享与 `duplicate_deep()` 的区别，以及线程加载。 |
| [`godot-audio`](skills/godot/godot-audio/SKILL.md) | `AudioStreamPlayer` 2D/3D, buses, volume, looping, playback position for beat sync | `AudioStreamPlayer` 的 2D/3D 用法：音频总线、音量、循环，以及靠播放位置做节拍同步。 |
| [`godot-multiplayer`](skills/godot/godot-multiplayer/SKILL.md) | ENet, `@rpc`, `MultiplayerSpawner`/`MultiplayerSynchronizer`, two-instance headless test | ENet 联机、`@rpc`、`MultiplayerSpawner`/`MultiplayerSynchronizer`，附双实例无头测试。 |
| [`godot-export`](skills/godot/godot-export/SKILL.md) | Export templates and presets, command-line export, web COOP/COEP headers | 导出模板与预设、命令行导出，以及 Web 导出需要的 COOP/COEP 响应头。 |
| [`godot-csharp`](skills/godot/godot-csharp/SKILL.md) | C#/.NET in Godot: partial classes, `[Export]`/`[Signal]`, signals as events, GDScript interop | 在 Godot 里用 C#/.NET：partial 类、`[Export]`/`[Signal]`、把信号当事件，与 GDScript 互调。 |
| [`godot-gdscript-headless-testing`](skills/godot/godot-gdscript-headless-testing/SKILL.md) | GDScript tests with `godot --headless`, non-zero exit on failure, CI jobs | 用 `godot --headless` 跑 GDScript 测试：失败返回非零退出码，可直接接进 CI。 |

#### Unity — 9 ([`skills/unity/`](skills/unity/)) · Unity 6.7 LTS and 6.3 LTS

| Skill | Scope | 中文说明 |
|-------|-------|---------|
| [`unity-csharp-scripting`](skills/unity/unity-csharp-scripting/SKILL.md) | `MonoBehaviour` lifecycle, serialization, `.meta`/GUID discipline, command-line compile and test checks | `MonoBehaviour` 生命周期、序列化、`.meta`/GUID 管理规范，含命令行编译与测试校验。 |
| [`unity-input-system`](skills/unity/unity-input-system/SKILL.md) | Input System: `.inputactions`, action maps, `PlayerInput`, control schemes | Unity Input System：`.inputactions`、动作映射、`PlayerInput` 与操控方案。 |
| [`unity-physics`](skills/unity/unity-physics/SKILL.md) | 3D and 2D physics: Rigidbody and Rigidbody2D, collisions, layers, raycasts, joints | 3D 与 2D 物理：`Rigidbody`/`Rigidbody2D`、碰撞、层、射线与关节。 |
| [`unity-animation`](skills/unity/unity-animation/SKILL.md) | Animator: states and transitions, blend trees, Avatar Masks, root motion, humanoid IK | `Animator`：状态与过渡、混合树、Avatar 遮罩、根运动与人形 IK。 |
| [`unity-scriptableobjects`](skills/unity/unity-scriptableobjects/SKILL.md) | `ScriptableObject` config assets, shared runtime variables, event channels | `ScriptableObject` 配置资产、跨场景共享的运行时变量与事件通道。 |
| [`unity-tilemap-2d`](skills/unity/unity-tilemap-2d/SKILL.md) | Tile Palette, Tilemap Collider 2D with a Composite Collider, Rule Tiles, runtime `SetTile` | Tile Palette、配合 Composite Collider 的 Tilemap Collider 2D、Rule Tile，以及运行时 `SetTile`。 |
| [`unity-navmesh`](skills/unity/unity-navmesh/SKILL.md) | AI Navigation: `NavMeshSurface` baking, `NavMeshAgent`, `NavMeshLink`, runtime rebakes | AI Navigation：烘焙 `NavMeshSurface`、`NavMeshAgent`、`NavMeshLink`，以及运行时重新烘焙。 |
| [`unity-build-pipeline`](skills/unity/unity-build-pipeline/SKILL.md) | Build and player settings, IL2CPP vs Mono, code stripping, scripted and CI builds, Addressables | 构建与 Player 设置、IL2CPP 和 Mono 的取舍、代码裁剪、脚本化与 CI 构建、Addressables。 |
| [`unity-build-size`](skills/unity/unity-build-size/SKILL.md) | Build Report triage, uncompressed glTF/GLB textures, texture/audio import budgets, per-platform size levers (Web, Android, iOS, desktop, Steam) | 用 Build Report 找出体积来源：未压缩贴图、glTFast 模型、PCM 音频，以及各平台的压缩与减重开关。 |

#### Unreal — 6 ([`skills/unreal/`](skills/unreal/)) · Unreal Engine 5.9

| Skill | Scope | 中文说明 |
|-------|-------|---------|
| [`unreal-blueprints`](skills/unreal/unreal-blueprints/SKILL.md) | Blueprint Classes vs the Level Blueprint, Event Graph, Cast, Interfaces, Event Dispatchers | 蓝图类与关卡蓝图的区别、事件图、Cast、接口与事件分发器。 |
| [`unreal-cpp-gameplay`](skills/unreal/unreal-cpp-gameplay/SKILL.md) | C++ reflection (`UCLASS`/`UPROPERTY`), Gameplay Framework, GC-safe pointers, command-line builds | C++ 反射（`UCLASS`/`UPROPERTY`）、Gameplay 框架、GC 安全的指针，以及命令行构建。 |
| [`unreal-enhanced-input`](skills/unreal/unreal-enhanced-input/SKILL.md) | Input Actions, Mapping Contexts, `ETriggerEvent` bindings, remappable keys | 增强输入：Input Action、Mapping Context、`ETriggerEvent` 绑定与可重映射按键。 |
| [`unreal-behavior-trees`](skills/unreal/unreal-behavior-trees/SKILL.md) | Behavior Trees, Blackboards, EQS and StateTree: Observer Aborts, C++ `BTTask` nodes | 行为树、黑板、EQS 与 StateTree：Observer Aborts，以及用 C++ 写 `BTTask` 节点。 |
| [`unreal-niagara`](skills/unreal/unreal-niagara/SKILL.md) | Niagara systems, emitters, User parameters, spawning, bounds, GPU vs CPU sim | Niagara 粒子系统、发射器、User 参数、生成与边界，GPU 与 CPU 模拟的取舍。 |
| [`unreal-packaging`](skills/unreal/unreal-packaging/SKILL.md) | Shipping builds, cooking, pak/IoStore, `RunUAT BuildCookRun`, reading UAT and cook logs | 发布构建：cook、pak/IoStore、`RunUAT BuildCookRun`，以及怎么读 UAT 和 cook 日志。 |

#### Ebitengine — 1 ([`skills/ebitengine/`](skills/ebitengine/)) · Ebitengine v2.10.7 · Go 1.25+

| Skill | Scope | 中文说明 |
|-------|-------|---------|
| [`ebitengine-game`](skills/ebitengine/ebitengine-game/SKILL.md) | Go 2D games: play-and-retry loop, input, pixel-art scaling, text, audio, tests, desktop, WASM and mobile builds | 用 Go 写 2D 游戏：跑起来再改的循环、输入、像素画缩放、文字、音频、测试，以及桌面/WASM/移动端构建。 |

#### Web engines — 7 ([`skills/web-engines/`](skills/web-engines/)) · Phaser 4.3 · PixiJS 8.23 · three.js r187

| Skill | Scope | 中文说明 |
|-------|-------|---------|
| [`web-game-playtest`](skills/web-engines/web-game-playtest/SKILL.md) | Play a browser game with real inputs, assert results and capture screenshots on desktop and touch | 用真实的键鼠与触摸输入试玩浏览器游戏，断言结果并截图，覆盖桌面与移动端。 |
| [`phaser-core`](skills/web-engines/phaser-core/SKILL.md) | Phaser 4.3 (and pinned 3.90): Game config, Scene lifecycle, loader, Phaser 3 to 4 migration | Phaser 4.3（兼容固定 3.90）：游戏配置、Scene 生命周期、资源加载，以及 Phaser 3 升 4 的迁移。 |
| [`phaser-arcade-physics`](skills/web-engines/phaser-arcade-physics/SKILL.md) | Arcade Physics: bodies, velocity, gravity, colliders vs overlaps, groups, bullet pools | Arcade Physics：物体、速度、重力、collider 与 overlap 的区别、分组与子弹池。 |
| [`pixijs-rendering`](skills/web-engines/pixijs-rendering/SKILL.md) | PixiJS 8.23 for games: async init, `Assets`, `Container`/`Sprite` scene graph, pointer drag, v7 to v8 | 用 PixiJS 8.23 做游戏：异步初始化、`Assets`、`Container`/`Sprite` 场景图、指针拖拽，以及 v7 升 v8。 |
| [`threejs-scene-setup`](skills/web-engines/threejs-scene-setup/SKILL.md) | three.js r187 scene, camera, renderer, `setAnimationLoop`, resize, `OrbitControls`, `WebGPURenderer` | three.js r187 场景搭建：相机、渲染器、`setAnimationLoop`、自适应尺寸、`OrbitControls` 与 `WebGPURenderer`。 |
| [`threejs-gltf-loading`](skills/web-engines/threejs-gltf-loading/SKILL.md) | glTF/GLB loading with DRACO, Meshopt and KTX2, `AnimationMixer` cross-fades, `SkeletonUtils` clones | 加载 glTF/GLB（DRACO、Meshopt、KTX2）、用 `AnimationMixer` 做交叉淡入，以及用 `SkeletonUtils` 复制骨骼模型。 |
| [`threejs-materials-lighting`](skills/web-engines/threejs-materials-lighting/SKILL.md) | Standard, physical and unlit materials, lights, shadows, HDR environments, tone mapping | Standard/Physical/无光照材质、灯光、阴影、HDR 环境与色调映射。 |

#### Other engines — 12 ([`skills/other-engines/`](skills/other-engines/)) · Bevy · pygame · LÖVE · Defold · Roblox

| Skill | Scope | 中文说明 |
|-------|-------|---------|
| [`bevy-ecs`](skills/other-engines/bevy-ecs/SKILL.md) | Bevy ECS: components, `Query`/`Commands` systems, schedules, States, observers, headless tests (Bevy 0.20) | Bevy ECS：组件、`Query`/`Commands` 系统、调度、States、observer，附无头测试（Bevy 0.20）。 |
| [`pygame-core`](skills/other-engines/pygame-core/SKILL.md) | pygame-ce event-update-draw loop, delta time, `Surface`/`Rect`, sprite groups, headless tests (pygame-ce 2.5.8) | pygame-ce 的事件→更新→绘制主循环、delta time、`Surface`/`Rect`、精灵组与无头测试（pygame-ce 2.5.8）。 |
| [`love2d-core`](skills/other-engines/love2d-core/SKILL.md) | LÖVE callbacks, `conf.lua`, fixed steps, crisp pixel-art scaling, `love.filesystem` saves (LÖVE 11.5) | LÖVE 回调、`conf.lua`、固定步长、像素画整数缩放，以及用 `love.filesystem` 存档（LÖVE 11.5）。 |
| [`defold-core`](skills/other-engines/defold-core/SKILL.md) | Defold collections, game objects, input focus, `msg.post`, factories, collection proxies, Bob builds (Defold 1.14.2) | Defold 集合、游戏对象、输入焦点、`msg.post`、工厂、集合代理与 Bob 构建（Defold 1.14.2）。 |
| [`roblox-luau`](skills/other-engines/roblox-luau/SKILL.md) | Luau services, Instances, Script vs LocalScript vs ModuleScript, `task` library, typed Luau, selene and luau-lsp checks | Luau 服务与 Instance、Script/LocalScript/ModuleScript 的分工、`task` 库、类型标注，以及 selene 与 luau-lsp 检查。 |
| [`roblox-datastores`](skills/other-engines/roblox-datastores/SKILL.md) | `DataStoreService`: load on join, save on leave and `BindToClose`, `UpdateAsync`, session locking, ordered leaderboards | `DataStoreService`：进服加载、离服与 `BindToClose` 时保存、`UpdateAsync`、会话锁与有序排行榜。 |
| [`roblox-ui`](skills/other-engines/roblox-ui/SKILL.md) | `ScreenGui`/`PlayerGui`, `UDim2` scaling, layouts, safe areas, StyleSheet, gamepad selection, touch controls | `ScreenGui`/`PlayerGui`、`UDim2` 缩放、布局、安全区、StyleSheet、手柄选择与触摸操作。 |
| [`roblox-networking`](skills/other-engines/roblox-networking/SKILL.md) | Remote contracts, server authority, rate limits, hit validation, replication | Remote 事件约定、服务器权威、频率限制、命中校验与同步复制。 |
| [`roblox-characters`](skills/other-engines/roblox-characters/SKILL.md) | `CharacterAdded` lifecycle, `Humanoid`, R6/R15/custom rigs, respawn, Tools | `CharacterAdded` 生命周期、`Humanoid`、R6/R15/自定义骨架、重生与 Tool 道具。 |
| [`roblox-physics`](skills/other-engines/roblox-physics/SKILL.md) | Assemblies, constraints, collision groups, `Raycast`/`Shapecast`, network ownership | 装配体、约束、碰撞组、`Raycast`/`Shapecast` 与网络所有权。 |
| [`roblox-studio-workflow`](skills/other-engines/roblox-studio-workflow/SKILL.md) | Safe edits to an existing place or Rojo project, proven with the right test mode or Studio MCP | 安全地修改已有的 place 或 Rojo 工程，并用合适的测试模式或 Studio MCP 验证。 |
| [`roblox-simulator-economy`](skills/other-engines/roblox-simulator-economy/SKILL.md) | Simulator/tycoon/idle economy: cost curves, income per second, rebirth pacing, big numbers, paid-egg odds (Lune 0.11.2 calculator) | 模拟经营/放置类经济：成本曲线、每秒收益、转生节奏、大数处理，以及付费蛋概率（附 Lune 0.11.2 计算器）。 |

### Disciplines — 16 ([`skills/disciplines/`](skills/disciplines/))

Cross-engine techniques for design and implementation.

| Skill | Scope | 中文说明 |
|-------|-------|---------|
| [`create-game-assets`](skills/disciplines/create-game-assets/SKILL.md) | Consistent game art: style guides, sprites, pixel art, tilesets, icons, textures, QA and licence records | 风格统一的美术资产：风格指南、精灵图、像素画、图集、图标、贴图，以及质检与授权记录。 |
| [`game-visuals`](skills/disciplines/game-visuals/SKILL.md) | Plain-language art direction turned into lighting, reflections, particles and effects that suit the device | 把大白话的美术要求落成灯光、反射、粒子与特效，并按目标设备性能取舍。 |
| [`game-ai`](skills/disciplines/game-ai/SKILL.md) | Enemy and NPC AI: choosing FSM, BT, utility or GOAP; perception, steering, A* pathfinding | 敌人与 NPC AI：在 FSM、行为树、效用 AI、GOAP 之间选型，含感知、转向与 A* 寻路。 |
| [`ai-behavior-trees-utility-ai`](skills/disciplines/ai-behavior-trees-utility-ai/SKILL.md) | Engine-neutral behavior tree and utility AI code: Blackboard, reactive composites, decorators, response curves | 引擎无关的行为树与效用 AI 代码：黑板、响应式组合节点、装饰器与响应曲线。 |
| [`procedural-gen`](skills/disciplines/procedural-gen/SKILL.md) | Seeded RNG, dungeon layouts, wave function collapse, noise terrain, loot tables | 带种子的随机、地牢布局、波函数坍缩、噪声地形与掉落表。 |
| [`dialogue-systems`](skills/disciplines/dialogue-systems/SKILL.md) | Branching dialogue with Ink, Yarn Spinner or a JSON graph: choices, conditions, variables, localization IDs | 分支对话：用 Ink、Yarn Spinner 或 JSON 图实现选项、条件、变量与本地化 ID。 |
| [`save-systems`](skills/disciplines/save-systems/SKILL.md) | What to serialize, slots and autosave, atomic writes, versioned migration | 存档设计：存什么、存档位与自动存档、原子写入，以及带版本的迁移。 |
| [`audio-design`](skills/disciplines/audio-design/SKILL.md) | Bus layout, decibel volume sliders, loudness, ducking, adaptive music, SFX variation | 音频设计：总线布局、分贝滑杆、响度、ducking 压低背景声、自适应音乐与音效变化。 |
| [`shader-programming`](skills/disciplines/shader-programming/SKILL.md) | How effects work (dissolve, outline, fresnel rim, post) in GLSL with HLSL equivalents | 特效的原理与写法（溶解、描边、菲涅尔边缘、后处理）：以 GLSL 为主，附 HLSL 对照。 |
| [`physics-tuning`](skills/disciplines/physics-tuning/SKILL.md) | Fixed timestep and interpolation, CCD against tunnelling, damping, solver iterations, layer matrices | 物理调参：固定步长与插值、用 CCD 防穿透、阻尼、求解迭代次数与层矩阵。 |
| [`level-design`](skills/disciplines/level-design/SKILL.md) | Player metrics, key and ability gating with a soft-lock check, blockouts, pacing | 关卡设计：玩家尺度、用钥匙与能力解锁区域（含软锁检查）、白模与节奏。 |
| [`input-systems`](skills/disciplines/input-systems/SKILL.md) | Named actions, stick deadzones, buffered presses, rebinding with conflict checks | 输入系统：命名动作、摇杆死区、按键缓冲，以及带冲突检测的改键。 |
| [`game-feel`](skills/disciplines/game-feel/SKILL.md) | Juice: trauma-based screen shake, hit-stop, eased tweens, squash & stretch, knockback | 手感（juice）：基于 trauma 的震屏、顿帧、缓动补间、挤压拉伸与击退。 |
| [`game-ui-ux`](skills/disciplines/game-ui-ux/SKILL.md) | HUD and menu rules: anchors, scaling, safe areas, gamepad focus, event-driven HUDs, accessibility minimums | HUD 与菜单规范：锚点、缩放、安全区、手柄焦点、事件驱动 HUD，以及无障碍最低要求。 |
| [`camera-systems`](skills/disciplines/camera-systems/SKILL.md) | 2D follow with deadzone and look-ahead, third-person orbit, first-person look, split-screen | 相机系统：带死区与前瞻的 2D 跟随、第三人称环绕、第一人称视角与分屏。 |
| [`performance-optimization`](skills/disciplines/performance-optimization/SKILL.md) | Measure first: CPU- vs GPU-bound, then the biggest fix (draw calls, pooling, GC spikes) | 性能优化先测量：先分清 CPU 还是 GPU 受限，再挑收益最大的改法（合批、对象池、GC 峰值）。 |

### Genres — 9 ([`skills/genres/`](skills/genres/))

Genre guides that build on the engine and discipline skills instead of repeating them.

| Skill | Scope | 中文说明 |
|-------|-------|---------|
| [`platformer`](skills/genres/platformer/SKILL.md) | Jump feel (coyote time, jump buffer, variable height, fall gravity), wall jumps, hazards, checkpoints, jump calculator | 平台跳跃手感：土狼时间、跳跃缓冲、可变跳跃高度、下落重力、蹬墙跳、陷阱、检查点，附跳跃计算器。 |
| [`roguelike`](skills/genres/roguelike/SKILL.md) | Run structure, permadeath, meta-progression, seeded and daily runs, turn order, field of view | Roguelike：单局结构、永久死亡、跨局成长、种子局与每日挑战、回合顺序与视野。 |
| [`rpg`](skills/genres/rpg/SKILL.md) | Stats with a modifier stack, XP curves, damage formulas, items and equipment, quests | RPG：带修正堆叠的属性、经验曲线、伤害公式、物品与装备、任务。 |
| [`fps-shooter`](skills/genres/fps-shooter/SKILL.md) | Hitscan vs projectiles, time-to-kill, damage falloff, recoil, ADS sensitivity, lag-compensated hits | FPS 射击：即时命中与弹道、击杀耗时、伤害衰减、后坐力、开镜灵敏度与延迟补偿。 |
| [`tower-defense`](skills/genres/tower-defense/SKILL.md) | Lane and maze pathing, wave pacing, targeting, armoured and flying counters, gold economy, wave-curve checker | 塔防：直线与迷宫寻路、波次节奏、索敌、护甲与飞行单位克制、金币经济，附波次曲线检查器。 |
| [`card-game`](skills/genres/card-game/SKILL.md) | Cards as data with one effect interpreter, deck zones, trigger stack, seeded shuffles, roguelike deckbuilders | 卡牌游戏：卡牌即数据 + 单一效果解释器、牌堆区域、触发栈、带种子洗牌，以及 roguelike 构筑玩法。 |
| [`visual-novel`](skills/genres/visual-novel/SKILL.md) | Routes and endings, save-anywhere, backlog, skip-read-only, typewriter text (Ren'Py or any engine) | 视觉小说：路线与结局、任意存档、历史回看、跳过已读、打字机文本（Ren'Py 或任意引擎）。 |
| [`survival-crafting`](skills/genres/survival-crafting/SKILL.md) | Gathering, recipes and tech trees, carry weight, spoilage, needs, base building | 生存建造：采集、配方与科技树、负重、腐坏、生理需求与基地建造。 |
| [`puzzle`](skills/genres/puzzle/SKILL.md) | Match-3 cascades, Sokoban, unique-solution grids, exact undo, solver-checked levels | 解谜：三消连锁、推箱子、唯一解网格、精确撤销，以及用求解器校验关卡。 |

### Workflows — 6 ([`skills/workflows/`](skills/workflows/))

| Skill | Scope | 中文说明 |
|-------|-------|---------|
| [`game-loop`](skills/workflows/game-loop/SKILL.md) | Turn an idea into a playable game, test and refine it, then replay the finished build. Can resume after a break. | 把一个想法做成可玩的游戏：试玩、迭代，最后回放成品；中断后能接着做。 |
| [`game-jam`](skills/workflows/game-jam/SKILL.md) | Read the jam rules, scope to the clock, keep a cut list, check the build before submitting | Game Jam：读懂规则、按剩余时间砍范围、维护待删清单，提交前先验一遍构建。 |
| [`prototype-fast`](skills/workflows/prototype-fast/SKILL.md) | Test a mechanic, decide what to keep, or scope a pitch slice | 快速做出用完即弃的原型，回答一个问题（比如这个机制好不好玩），或为对外提案圈出垂直切片。 |
| [`steam-publish`](skills/workflows/steam-publish/SKILL.md) | SteamPipe: depots, `app_build` scripts, `steamcmd` uploads, beta branches, SetLive, store review | Steam 发布：SteamPipe 的 depot、`app_build` 脚本、`steamcmd` 上传、beta 分支、SetLive 与商店审核。 |
| [`itch-publish`](skills/workflows/itch-publish/SKILL.md) | `butler push` to channels, platform tags, HTML5 builds, `--userversion`, CI uploads | itch.io 发布：用 `butler push` 传到 channel、平台标签、HTML5 构建、`--userversion` 与 CI 上传。 |
| [`game-docs`](skills/workflows/game-docs/SKILL.md) | One-page GDD with a feature index and short per-feature notes, kept in sync with the code | 游戏文档：一页式 GDD，含功能索引与每个功能的短说明，并保持与代码同步。 |

## Agent compatibility

Each skill is a folder with a `SKILL.md` file of instructions in the open
[Agent Skills](https://agentskills.io) format. Your agent lists the skills up front and
opens the full instructions only when a request needs them. The same skills work across
Codex, Claude Code, Cursor, GitHub Copilot, Gemini CLI, OpenCode and
[other supported agents](docs/COMPATIBILITY.md). Each app provides its own editing,
build and playtest tools.

Agent Skills is the format Anthropic launched as Claude Skills, and Windsurf (now Devin
Desktop), Cline, Kiro and Antigravity read it too. In Claude Code you can also install
everything as a [Claude Code plugin](docs/INSTALLATION.md#claude-code-plugin).

[Installation options](docs/INSTALLATION.md) · [Project folders and shortcuts](docs/COMPATIBILITY.md#where-each-agent-looks-for-skills)

## DeepSeek Harness plugin

This repository is also a self-contained [DeepSeek Harness (DSH) plugin](docs/DSH.md). It
registers all 82 skills and the router through DSH's native skills provider, so you can
install the bundle once instead of copying skill folders into each project. In DSH, use
**Plugins** > **Add plugin** to install this repository folder as a local bundle, start a
new session, and type `/router` (or `/game-loop`). The plugin also tells the agent to load
`router` first for game-development work and ships `awesome_gamedev_probe` to check that
all 83 entries are mounted. See the [plugin guide](docs/DSH.md) for installation,
configuration, and the same-name audit.

## A focused change in an existing project

Here’s how a request in an existing project can use two skills. This is example output.
Your agent's wording will differ.

```text
> add a double jump to my player

Detected Godot (project.godot). Loading godot-2d-movement for the controller
and platformer for jump feel.
```

```gdscript
extends CharacterBody2D

@export var speed := 220.0
@export var jump_velocity := -380.0
@export var max_jumps := 2

var _jumps_left := max_jumps

func _physics_process(delta: float) -> void:
    if not is_on_floor():
        velocity += get_gravity() * delta   # Godot 4.8 baseline
    else:
        _jumps_left = max_jumps

    if Input.is_action_just_pressed("ui_accept") and _jumps_left > 0:
        velocity.y = jump_velocity
        _jumps_left -= 1

    velocity.x = Input.get_axis("ui_left", "ui_right") * speed
    move_and_slide()
```

## Repository layout

```
skills/        82 specialized skills, grouped by engine / discipline / genre / workflow
router/        the master router skill (+ references/)
docs/          authoring standard, installation, compatibility
evals/         routing tests and results
templates/     SKILL.md template
scripts/       validate-skills.py, generate-site.py and tooling
tests/         regression tests for skills, code examples, tools and site
```

## Contributing

Contributions are welcome. Read [`CONTRIBUTING.md`](CONTRIBUTING.md) and the authoring standard
in [`docs/SKILL-FORMAT.md`](docs/SKILL-FORMAT.md). Every skill must pass the validator and the
[PR checklist](CONTRIBUTING.md#pr-checklist-the-rubric) before merge:

```bash
python scripts/validate-skills.py --strict
python scripts/run-trigger-evals.py --check
```

## Maintainer

[awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills)
was created and is maintained by [Abhishek Barali](https://github.com/AbhishekBarali).

## License

[Apache-2.0](LICENSE). See [`NOTICE`](NOTICE) for attribution and trademark notes.
