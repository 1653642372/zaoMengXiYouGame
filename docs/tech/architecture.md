# 技术架构：从 V0.2 到 V1.0

> 状态：已批准 · 实施中（**M2 内容地基全部完成；M3 三角色 CHAR-01~05 + QLT-02 验收完成并已推送 `origin/main` `1c7c0f0`；M4 CH1-01~05 完成并已推送；M5 CH2-01 第二章数据/文案切片完成并已推送 `origin/main` `a66c7d2`；CH2-02 三类敌人正式 AI/美术/预警完成并已推送 `origin/main` `afe39c4`；CH2-03 哪吒 3 阶段 Boss 完成并已推送 `origin/main` `e36858a`（代码/测试 `859f6e7` + 状态文档）；CH2-04 星雾松月主题背景/配乐完成并已推送 `origin/main` `07b016e`；CH2-05 第二章内容/通关/移动/性能测试与记录完成（M5 收口）；CH3-01 第三章天庭数据/文案切片完成（本地代码/测试 `abe066b`；3-1 可进、3-2/3-3 顺序解锁）；CH3-02 南天兵/御剑仙官/金甲天将正式 AI、预警、飞剑弹道与专属美术完成（本地代码/测试 `e0164ca`）；STORY-01 序章剧情对话与立绘遮挡修复已推送 `origin/main` `8631d09`**；下一步 CH3-03）
> 最后更新：2026-12-31
> 关联任务：DATA-01 ~ DATA-04、SAVE-01/02、UI-01、CHAR-01~05、CH1~CH5
> 配套阅读：[data-schema.md](data-schema.md)、[performance.md](performance.md)、[testing.md](testing.md)

## 1. 约束与原则

- 保持 V0.2 的工程形态：**原生 `<script>` 标签、`window.ZMXY` 命名空间、无打包、无 ESM、无 fetch、无第三方运行时库**。`index.html` 双击可用，测试用 `puppeteer-core` 仅开发依赖。
- 逻辑层（player/enemies/game/content）不读 DOM；渲染与 UI 分离沿用现状。
- 逻辑确定性优先：1/60s 固定步长，随机只影响掉落/AI 选招；阶段、判定、计时可被测试直接驱动。
- 新内容通过**注册表 + 数据**接入，不在 `game.js`、`renderer.js` 写章节/角色 `if` 分支。
- 所有数值可调参：只改 `js/content/*.js` 或对应类里的配置常量，文档同步更新（见 [../process/README.md](../process/README.md)）。
- 性能是架构约束：热路径禁止逐帧 `ctx.filter`、逐粒子 `shadowBlur`/渐变对象，具体见 [performance.md](performance.md)。

## 2. V0.2 现状（代码事实）

| 模块 | 现在负责 | V1.0 的痛点 |
| --- | --- | --- |
| `js/core.js` | 常量/数学、`Z.Storage`（设置 `zmxy.settings.v1`、进度 `zmxy.progress.v2`、旧 `records.v1` 只读迁移/兼容适配；SAVE-01/02：未知版本锁定、损坏/旧档边界、原型键拒绝、`isProgressLocked()`、`getResumeStage()`） | UI-01 已改用 `getProgress/isStageUnlocked/getStageRecord/getResumeStage` |
| `js/main.js` | boot、rAF 主循环、错误兜底；`Game.update` 返回执行步数，仅执行步后 `input.endFrame()`（SAVE-02 修复慢帧/高刷新率输入丢失） | 已接 `Z.validateContent()`；校验失败显示 `bootNotice` 且不创建 Game（DATA-01） |
| `js/player.js` | 移动/连击/技能/闪避/受击；从 `Z.HEROES[game.heroId]` 读 stats/attacks/skill/dodge；CHAR-01：`heroState/heroHooks`、`reset/update/beforeTakeHit/afterPerfectDodge` 分派；CHAR-02：`attackSerial/skillSerial` 起手序号；CHAR-03：音频调用透传 `heroId`；CHAR-04：`beforeTakeHit` 龙鳞格挡分派；静态别名已移除 | 三英雄战斗钩子/美术/音效已接入 |
| `js/enemies.js` + `js/bossbase.js` + `js/bosses/chiyan.js` | DATA-04 后：`Enemy` + 三小妖/精英在 `enemies.js`；`BossEnemyBase` 在 `bossbase.js`；赤魇状态机在 `bosses/chiyan.js`（`ChiyanBoss`）；CH1-02/03 已接入石甲猴/灵桃精/巨灵神；CHAR-02：`Enemy.takeHit` 统一公式含 `flat`/`extraMul`/`wetMul`；CHAR-04：`wetTime`/`moveSpeed` 潮湿状态 | 后续 Boss 按 Base 扩展 |
| `js/game.js` | 战斗流程、碰撞、通用 `director` 读 `stage.waves`、Boss 阶段/结算/`Storage` 写入；UI-01：`setStage/setHero`、`finish` 当前关卡；CHAR-01：`playerMeleeHit` 调 `prepareHit/afterHitLanded`；CHAR-02：`hit.stage` 供第 4 段斗势判定；CHAR-04：`hit.applyStatus` 供潮湿钩子 | 后续角色/章节扩展 |
| `js/backdrop.js` | 落霞谷写死场景与动态环境；CH1-04 已按 `themeId` 分派：`prologue` 原场景不变，`huaguoshan` 朝霞/祥云/远山/水帘洞崖壁+瀑布/桃林/石阶/18 桃花瓣/水帘流光薄雾（静态背景缓存） | 后续主题（xianyue/tianting/lingshan/yuxugong）按主题扩展 |
| `js/actors.js` `js/heroart-wukong.js` `js/heroart-bailong.js` `js/enemyart.js` `js/bossart.js` + `js/chapters/huaguoshan.js` `js/chapters/xianyue.js` | 玄猿/小妖/赤魇的 Canvas 程序化绘制；CHAR-01：玄猿绘制注册 `Z.HERO_ART.xuanyuan`，`Actors.drawPlayer` 按 heroId 分派/回退；CHAR-03：`HERO_ART.wukong` 全套悟空姿态/残影/头像；CHAR-05：`HERO_ART.bailong` 全套小白龙姿态/残影/头像；CH1-02/03：石甲猴/灵桃精/巨灵神专属美术注册；CH2-02：三星道童/观星灵鹤/镇洞石狮专属 `drawFull`/`telegraph` | 三英雄专属美术均已注册；后续章节内容待 M5+ |
| `js/fx.js` `js/renderer.js` `js/hud.js` | 粒子/绘制/HUD；CHAR-01：HUD 头像/名称/称号/配色/技能栏按 heroId 动态并缓存，新增被动区；CHAR-02：斗势 3 pips/计时条接真实 `heroState`；CHAR-03：HUD 头像读取 `HERO_ART.wukong.portrait`；CHAR-04：龙鳞护盾/倒计时 HUD 与 `_drawWetStatus`；CHAR-05：HUD 头像读取 `HERO_ART.bailong.portrait` | 性能热点；QLT-02 统一验收 |
| `js/ui.js` + `index.html` + `js/worldmap.js` | 屏幕/焦点/触控；UI-01 已接 v2 大地图/动态简报/结算/下一关/角色卡/返回大地图；CHAR-01 新增 `screen-heroes` 三卡选人、主菜单「角色」/地图角色卡入口、行者行；CHAR-03/05：选人卡头像 canvas 按 `HERO_ART.portrait` 绘制，三英雄均有程序化头像 | 三英雄选人卡头像均已接入 |
| `js/dialogue.js` + `js/content/dialogues.js` | STORY-01：序章 `0-1` 战前/战后两段式剧情对话（`Z.Dialogue`：立绘/逐字/两阶段输入/跳过确认/章节卡）；`Game.state='dialogue'` 与 `storyRequest/cinematic/endStory`；`Renderer` 对话态镜头/氛围/花果山显影；`audio.js` 增 story/omen/hope 与合成提示音 | 目前仅 `prologue-0-1` 绑定剧情；1-1/1-2/2-1~2-3 暂无脚本 |
| `tests/*.mjs` | smoke（19）、content（7）、progression（11）、story（14）、heroes（11）、chapters（23）、worldmap（10）、mobile（6）、chapter1-mobile（1）、playthrough（3：三角色）、chapter1（2）、chapter2-mobile（1）、chapter2（3）、perf（含 D-wukong/D-bailong/E-nezha） | `test:all` 已统一运行（QLT-01/02、CHAR-01~05、CH1-05、CH2-01~05、STORY-01）；perf 仍独立 |

**当前启动顺序**（`index.html`）：`core → content/registry → content/heroes → content/enemies → content/chapters → content/dialogues → content/themes → heroes/wukong → heroes/bailong → audio → input → fx → player → enemies → bossbase → bosses/chiyan → bosses/juling → bosses/nezha → backdrop → actors → heroart-wukong → heroart-bailong → enemyart → bossart → chapters/huaguoshan → chapters/xianyue → hud → renderer → game → worldmap-art → worldmap → dialogue → ui → main`。`main.js` 先校验内容，再创建 Storage / SoundSystem / Input / Game / Renderer / UI（UI 末尾创建 `Z.Dialogue`），并把引用挂到 `window.ZMXY_APP`（调试与测试用，保留）。

### 2.1 大地图先行切片与视觉重构（UI-MAP-01/02，2026-12-26 已落地）

- 新文件 `js/worldmap-art.js`（`Z.buildWorldMapArt()`，纯字符串生成内联 SVG，无外部资源）与 `js/worldmap.js`（`Z.WORLD_CHAPTERS` + `Z.WorldMap`，只负责地图 DOM、浮窗、焦点与触控，不进入战斗逻辑层）。
- `index.html` 新增 `#screen-world`；`UI.screens` 加 `world`。主菜单 `#btnStart` 现在调用 `UI.openWorld()`，不再直接 `game.enterIntro()`；旧 `screen-intro/result` 与战斗数值未重写。
- `#worldCq` 是 1600×900 设计画布，`WorldMap.fit()` 等比适配到舞台。桌面/粗指针横屏用完整地图；手机竖屏用 16:9 地图缩略全览 + 6 张通栏玉牌章节卡（UI-MAP-02 起）；粗指针横屏与竖屏的章节浮卷使用不缩放的底部浮卷，保证触控尺寸。
- 展示元数据：`Z.WORLD_CHAPTERS`（字段见 [data-schema.md](data-schema.md) §10）保留六章旧志/地貌/人物与未注册章节的关卡名；UI-01 起状态源改 v2 进度与 `Z.CHAPTERS`/`Z.STAGES`，未注册章节仍显示「待开放/试炼筹备中」且不可进入。无 `fetch`、无 ESM、无新依赖。
- **UI-01（2026-12-27 已落地）**：大地图接 `getProgress/isStageUnlocked/getStageRecord/getResumeStage`；关卡 chip/主按钮可选关；桌面/手机角色卡（`Z.HEROES[game.heroId]`）；动态简报 `_renderIntro`、动态结算 `_fillResult`（序章保留 V0.2 文案兼容）、下一关 `#btnNextStage`（跨章「解锁第X章 · 章名」）、简报/结算返回大地图与 Esc 逐层返回；`UI.openWorld()` 非 menu 先 `game.toMenu()`。当前正式内容仍只有序章 0-1；下一关/跨章用测试内临时合成 1-1/1-2 验证。详见 [decisions.md](../process/decisions.md) ADR-0009/0011、[UI-01 材料](../process/materials/2026-12-27-UI-01-v2-map-intro-result.md)。
- **UI-MAP-02 视觉重构**：`Z.buildWorldMapArt()` 重写为深色云海长卷（约 1895 个内联 SVG 节点、6 个 `data-zone` 分组，按天庭→斜月→花果山→灵山→玉虚→落霞谷分层叠放）；`Z.WorldMap` 节点锚点更新，天庭/玉虚宫用 `tagUnder` 下悬玉牌。面板 HTML 增补卷轴杆、卷扣、章节大字水印等装饰子元素（CSS 绝对定位）；`tests/worldmap.mjs` 的内容越界断言检查 `.world-dossier-inner` 的标题/情报/按钮边界，不把卷轴杆等装饰性溢出当作截断。手机竖屏的 6 张章节卡改为单列通栏玉牌（仍 6 张同屏）；横屏仍是 1600×900 长卷等比缩放 + 不缩放底部浮卷。见 [decisions.md](../process/decisions.md) ADR-0013。

## 3. 目标结构

```text
js/
├── core.js                    常量、数学、Z.Storage（设置 + 进度）
├── content/
│   ├── registry.js            注册表：Z.registerXxx / Z.CONTENT / Z.validateContent
│   ├── heroes.js              Z.HEROES 三人数据（含攻击帧表、技能、被动描述）
│   ├── enemies.js             Z.ENEMY_DEFS：老 3 小妖 + 赤魇 + 10 新常规敌 + 4 新精英 + 5 新 Boss 元数据
│   ├── chapters.js            Z.CHAPTERS + 由它派生的 Z.STAGES（15 关/波次）
│   └── themes.js              Z.THEMES：6 个主题的调色板/氛围/音乐参数
├── audio.js                   增加新 SFX 与按主题的配乐配置
├── input.js                   不变
├── fx.js                      +缓存贴图资源（粒子/光环），去逐帧渐变
├── player.js                  通用 Player：从 HEROES 读数据 + 钩子
├── bossbase.js                BossEnemyBase（从旧 BossEnemy 抽公共：破绽/阶段/转场）
├── enemies.js                 Enemy 基类 + 通用小怪 AI；移除具体 Boss 状态机
├── bosses/
│   ├── chiyan.js              原赤魇妖王（从 enemies.js 拆出，行为不变）
│   ├── juling.js / nezha.js / wanglingguan.js / xianglong.js / guangchengzi.js
├── chapters/
│   ├── huaguoshan.js          本章敌人 AI 类、敌人/Boss 美术注册、主题绘制
│   ├── xianyue.js / tianting.js / lingshan.js / yuxugong.js
├── heroes/
│   ├── wukong.js              孙悟空战斗钩子（CHAR-02：斗势/千钧一棒；CHAR-03 美术另见 heroart-wukong.js）
│   └── bailong.js             小白龙战斗钩子（CHAR-04：潮湿/龙鳞）
├── heroart-wukong.js          孙悟空程序化美术/残影/HUD 头像/选人卡（CHAR-03）
├── heroart-bailong.js         小白龙程序化美术/残影/HUD 头像/选人卡（CHAR-05）
├── actors.js                  玄猿绘制 + Z.Actors.drawPlayer 分派
├── enemyart.js / bossart.js   序章旧美术（保留）
├── backdrop.js                按主题 build/draw；旧落霞谷主题保留
├── hud.js                     通用 HUD + 角色被动指示
├── renderer.js                按 stage.theme 取 backdrop；性能优化
├── game.js                    关卡导演、技能/被动钩子调用、结算记录
├── ui.js                      新屏幕、动态内容、焦点/触控
└── main.js                    boot（含内容校验）、主循环
```

> 文件按职责拆；上表是实现目标。若实现时改名，必须在 `architecture.md` 与 `data-schema.md` 同步更新并在开发日志说明，禁止悄悄换路径。

### 3.1 脚本加载顺序（目标）

`index.html` 的 `<script>` 必须按依赖加载（无模块系统）：

1. `js/core.js`
2. `js/content/registry.js`（必须最先建立注册表）
3. `js/content/heroes.js` → `enemies.js` → `chapters.js` → `dialogues.js` → `themes.js`（纯数据，依赖 registry；dialogues 校验时章节已注册）
4. `js/heroes/wukong.js` → `js/heroes/bailong.js` → `js/audio.js` → `js/input.js` → `js/fx.js`
5. `js/player.js` → `js/enemies.js` → `js/bossbase.js` → `js/bosses/chiyan.js` → `js/bosses/juling.js` → `js/bosses/nezha.js`（Player 与 Enemy/Boss 类；Boss 必须在 Enemy 之后）
6. `js/backdrop.js` → `js/actors.js` → `js/heroart-wukong.js` → `js/heroart-bailong.js` → `js/enemyart.js` → `js/bossart.js` → `js/chapters/huaguoshan.js` → `js/chapters/xianyue.js`
7. `js/hud.js` → `js/renderer.js` → `js/game.js` → `js/worldmap-art.js` → `js/worldmap.js` → `js/dialogue.js`（STORY-01 对话导演，需在 UI 前）
8. `js/ui.js` → `js/main.js`

- 用 `Z.registerXxx` 注册的内容必须在 `main.boot()` 前完成；`boot()` 先调用 `Z.validateContent()`，返回错误时用现有 `bootNotice` 显示「未能启动游戏：内容数据不完整 …」，不进入白屏。
- 加载顺序变动需在 `index.html` 与本文档同步；任何文件缺失都应经由 `Z.validateContent()` 或 boot 的 `typeof` 检查报出。

## 4. 注册表与数据访问

```js
// js/content/registry.js（DATA-01 已实现；语义如下）
Z.CONTENT = {
  heroes: {}, chapters: {}, enemyDefs: {}, themes: {},
  enemyClasses: {}, enemyArt: {}, bossArt: {}, heroArt: {}, heroHooks: {}
};
Z.registerHero(def);
Z.registerEnemyType(def);              // def.id / def.classId / def.artId
Z.registerEnemyClass(classId, Ctor);   // 行为类
Z.registerChapter(def);                // 章节 + stages 顺序
Z.registerTheme(def);                  // 主题数据
Z.registerEnemyArt(id, artFns);        // 绘制/预警函数
Z.registerBossArt(id, artFns);
Z.registerHeroArt(id, artFns);
Z.registerHeroHooks(id, hooks);

// 派生索引（registry 完成后构建，可缓存）：
Z.HEROES    // 同 Z.CONTENT.heroes
Z.CHAPTERS  // 按 order 排序的数组
Z.STAGES    // 扁平、全局有序的 stage 数组（每项带 chapterId）
Z.STAGE_BY_ID / Z.CHAPTER_BY_ID
Z.ENEMY_DEFS
Z.validateContent()            // 默认：校验当前已注册内容 + 引用/唯一性/范围；缺目标阵容只进 warnings
Z.validateContent({ full:true }) // 最终验收：还要求完整 3 英雄/6 章/15 关/6 主题/6 Boss、heroArt、顺序链
Z.resetContent()               // 测试/热重载：清空注册表与派生索引
Z.CONTENT_TARGETS              // 最终 id 表（heroes/chapters/enemies/bosses/themes/stages/stageChapter）
```

- `registerChapter(def)` 接收的数据包含 `stages[]`，每项必须有 `id`（如 `1-1`）、`chapterId`、`index`、`kind`、`waves`；`Z.STAGES` 按 `chapter.order` 再按 `stage.index`（或数组顺序）展开并断言全表 id 唯一。
- **分阶段校验口径（DATA-01）**：默认模式检查已注册条目的字段/范围/唯一性/引用闭合（hero 4 段 AttackDef/技能/闪避/被动；敌人 classId/artId；章节主题/波次/敌人 type；stage id/kind/parTime/波数等），未注册的目标阵容只进 `warnings`，让 M2 可以逐项搬数据且 boot 仍可启动。`{full:true}` 额外要求 3 英雄、6 章、15 关、6 主题、6 Boss、英雄美术与章节/关卡顺序；最终验收必须跑 full 模式。错误列出具体 id/字段（如 `stages.0-1.waves[0].enemies[0].type`），不能静默。
- `Z.resetContent()` 只供测试/热重载；`Z.register*` 的重复 key 进入注册错误，`validateContent()` 会把它们带出。
- 测试 `tests/content.mjs`（现 7 组）直接验证注册表、初始 DATA-02/03 内容默认 ok + 覆盖度 warnings、DATA-02 玄猿/Player、DATA-03 序章数据、最小合法内容、错误定位、full 缺阵容、boot 失败显示 bootNotice；`npm run test:content` 可单独跑，已由 QLT-01 纳入 `test:all`。
- 旧代码使用 `Z.spawnEnemy(game, type, x)`——保留签名与 `Z.Actors.drawEnemy` 等入口，内部改为查表。

## 5. 游戏流程与数据流

### 5.1 状态与选择

- 游戏状态 `game.state ∈ {menu,intro,dialogue,playing,paused,victory,defeat}`（`dialogue` 为 STORY-01 新增；UI 屏幕另由 `UI.current` 管理：`menu/intro/guide/settings/pause/result/world/heroes/dialogue`）。
- 新增/约定字段：

```js
game.heroId = 'xuanyuan';          // 当前角色
game.stageId = null;               // 当前选择/上一关（null=未选择）
game.setHero(id) -> boolean        // 校验 id；仅非 playing/paused 时可切；重置玩家配置
game.setStage(id) -> boolean       // 校验 stage 存在；仅非 playing/paused 时允许
game.enterIntro()                 // 依据 stageId 进入试炼简报（无则用 lastStageId/默认）
game.beginBattle()                // 从 intro/menu/defeat/victory 开始当前 stageId
game.restartBattle()              // 同一关重开
game.storyRequest                 // STORY-01：{dialogueId,stageId,chapterId,phase:'before'|'after'} | null
game.cinematic                    // STORY-01：{phase,beatIndex,shot,mood,fx,showHero,chapter} | null（供 Renderer/Dialogue 读）
game.endStory(phase, skipped)     // STORY-01：对话结束/跳过后 before→_enterBattleNow / after→_settle(true)
```

- **UI-01 已实现** `game.setHero(id)` 与 `game.setStage(id)`（校验存在、仅非 playing/paused/dialogue 允许、setHero 重置玩家配置）；`UI` 启动 `_syncFromProgress()` 从 `getProgress()` 同步 `lastHeroId/lastStageId`。
- **UI 层负责“是否解锁”**（`storage.isStageUnlocked`）；`game.setStage` 只校验 stageId 存在（测试可直接选任意关）。`game` 不读 DOM/LocalStorage 之外的 UI 状态。
- 选角/选关持久化由 UI 调 `storage.setLastHero/setLastStage`；`Game` 只接收 `setHero`。启动时 UI 从进度填入 `game.heroId`（默认玄猿）与 `lastStageId`。
- 战斗中不能 `setHero`/`setStage`；`restartBattle()`/重试保留 stageId、heroId。

### 5.2 关卡导演（替代 `_spawnWave/_spawnBoss` 硬编码）

> DATA-03 已实现：`director` 使用 `stageId/chapterId/waveIndex`（0-based）/`phase`（`wave|boss|intermission|clear`，非战斗 `idle`）/`waveSpawned`/`delay`/`bossId`/`clearDelay`；`_updateDirector` 读取 `stage.waves`，通用 `_spawnWave(wave, waveIndex)` 按 `enemies[{type,x}]` 生成，`_spawnBoss` 已删除；旧 smoke 的 `wave1/wave2/cleared` 断言迁移为 `phase + waveIndex`。`chapters.js`/`enemies.js`/`themes.js` 已提供序章数据，`chiyan` 取代旧 `boss` id。

```js
game.director = {
  stageId, chapterId,
  waveIndex,        // 当前波在 stage.waves 中的索引
  phase,            // 'wave' | 'boss' | 'intermission' | 'clear'
  waveSpawned,      // 当前波是否已生成
  delay,            // 波前/波间等待计时
  bossId            // 当前 Boss 的 enemy id/null（供 HUD 找 Boss）
};
```

- 进入战斗：`_clearBattle()`（沿用，清净化所有每场状态）；`director` 设为首个波，延迟约 0.68s；`input.setEnabled(true)`；音乐切到关卡/战斗主题。
- `step` 的导演循环：到点 → 按 `stage.waves[waveIndex].enemies` 全部生成；全部死亡 → 非最终波：治疗/横幅/`intermission` 延迟（约 1.18s）→ 下一波；最终波：`phase='clear'`、等待 `clearDelay`（Boss 关 1.38s；普通关可同值）→ `finish(true)`。
- 波次数据支持 `banner`、`clearHeal`（缺省 `{hp:16,mp:16}`）、`enemies[{type,x}]`；序章用适配数据复刻现有：两小怪波 + 1 boss 波、18/18 与 22/24 回息、横幅。
- 不再有 `_spawnWave(wave)` / `_spawnBoss()` 的章节 switch。现有 smoke 中依赖 `director.phase` 的断言在 M2 同步迁移到新枚举并保持覆盖不减少。
- Boss 关卡本身也走通用波次；`kind:'boss'` 只影响 UI 文案/评分/banner，不写特判。Boss 被击败时 `registerHit` 已有的死亡反馈保留；最终波清空 → clear → finish。
- 关卡结束写入：

```js
var base = { win, elapsed, kills, maxCombo, damageTaken, perfectDodges, ...,
             stageId: game.stageId, chapterId: stage.chapterId, heroId: game.heroId };
if (win) {
  var info = game.storage.submitStageResult(game.stageId, base);
  base.firstClear = info.firstClear; base.records = info.progress.stages[game.stageId];
  base.nextStageId = info.nextStageId; base.unlockedStageId = info.unlockedStageId;
  base.unlockedChapterId = info.unlockedChapterId; base.newRecord = ...
}
game.result = base;  // UI 读此渲染
```

- 失败不写进度；重试调用 `restartBattle` 重置所有临时状态并重新计数。

### 5.3 玩家/角色

- `Player` 构造由 `Game` 持有；**DATA-02/CHAR-01 已实现**：`Game` 默认 `heroId='xuanyuan'`，`Player.reset()` 依据 `Z.HEROES[game.heroId]` 设置 `maxHp/maxMp/mpStart/mpRegen/speed/jumpVel`、`attacks`、`skill`、`dodge`、`passive`，初始化 `heroState` 并读取 `Z.HERO_HOOKS[def.id]`；`Player.ATTACKS/SKILL/DODGE` 静态别名已在 CHAR-01 删除，actors/hud 改读 `p.skill`/`p.dodge`/`Z.HERO_ART`。
- `js/content/heroes.js` 已注册 `xuanyuan/wukong/bailong` 三人数据（`comboName` 为可选展示字段）；玄猿数值/时序保持 V0.2。
- 攻击/技能定义结构沿用现有字段名（`name,duration,cancelAt,hitStart,hitEnd,damage,poise,reach,back,height,knockX,lift,hitstop,heavy,lunge,slash` + 技能 `cost,cooldown`）；`hit` 可额外带 `applyStatus`、`extraMul`、`isSkill`（见 characters 第 5 节）。
- **角色钩子**（`Z.HERO_HOOKS[heroId]`，均可选；核心循环不做 `if(heroId)`）：

| 钩子 | 调用时机 | 返回/用途 |
| --- | --- | --- |
| `reset(player)` | `Player.reset` 末 | 初始化 `player.heroState`（斗势：`{stacks:0,stackTimer:0,attackSerial,attackStacks,skillSerial,skillStacks,stage4Serial}`；龙鳞：`{shield:1,shieldRecharge:0}`） |
| `prepareHit(player, hit, def, opts)` | 生成 `hit` 之后、遍历敌人前 | 可改 `hit.damage`/`hit.flat`/`hit.extraMul`：CHAR-02 悟空按起手层数写入 `extraMul=1+0.04×层数`，技能另写 `flat=8×层数`；同一次攻击/技能跨帧多目标使用起手快照 |
| `afterHitLanded(player, hit, enemy, result, game)` | `e.takeHit` 成功结算后（每个目标一次） | 悟空第 4 段按 `attackSerial` 去重 +1；技能首次成功命中清层（多目标仍按旧层数）；小白龙技能命中挂潮湿（本次伤害之后，`wetTime=max(wetTime,4.0)`） |
| `afterPerfectDodge(player, game)` | 完美闪避成功时（在共通 +6 灵之后） | 悟空 +1 斗势 |
| `beforeTakeHit(player, amount, opts, game)` → `{blocked:true}` 或 falsy | `Player.takeHit` 通过死亡/无敌判定后、扣血前 | 小白龙：有盾则挡下（无 HP 损、无 hurt、不写承伤、不打断动作；0.35s 无敌；清盾、冷却 18s；飘字/音效） |
| `update(player, dt)` | `Player.update` 开头计时 | 斗势 8s 倒计时/到期清层；龙鳞 18s 充能（有盾时不累计，归零恢复 1 层） |
| `hud(ctx, player, ...)`（或由 HUD 读取 heroState） | HUD 绘制 | 斗势 pips / 龙鳞图标与冷却；实现于 HUD 或角色美术注册表 |

- **CHAR-01/02/03/04 已接入分派**：`Player.reset` 末调 `reset`；`Game.playerMeleeHit` 调 `prepareHit` 与每个命中后的 `afterHitLanded`；`Player.onDodgeSuccess` 调 `afterPerfectDodge`；`Player.takeHit` 在死亡/无敌判定后调 `beforeTakeHit`（返回 `{blocked:true}` 时设 0.35s 无敌、不扣血、返回 `'blocked'`）；`Player.update` 开头计时调 `update`。`HERO_HOOKS.wukong` 由 `js/heroes/wukong.js`、`HERO_HOOKS.bailong` 由 `js/heroes/bailong.js` 注册。
- 共通规则（命中回灵 1.2、完美闪避 +6 灵、增益/计时）留在 `Game/Player`，不回退为每个角色重复代码。伤害公式唯一实现在 `Enemy.takeHit`：`max(1, round((hit.damage + hit.flat) × breakMul × wetMul × hit.extraMul − defense))`；角色钩子只提供参数。
- 新角色美术：`Z.registerHeroArt(id, { draw(ctx, player, opts), portrait?, card? })`；CHAR-01 已把玄猿原绘制包成 `Z.HERO_ART.xuanyuan`（`draw`+`portrait`）；CHAR-03 已注册 `Z.HERO_ART.wukong`（`js/heroart-wukong.js`）；CHAR-05 已注册 `Z.HERO_ART.bailong`（`js/heroart-bailong.js`）；`Actors.drawPlayer` 按 `p.heroId` 查表，未注册角色回退玄猿绘制；`fx.afterimage` snapshot 已带 `heroId`。三英雄美术/头像/选人卡均已接入。
- **CHAR-03 音效路由**：`SoundSystem.play(name, opts)` 接受可选 `opts.heroId`；`Player`/`Game` 在攻击/闪避/跳跃/落地/技能/完美闪避/命中时透传 `heroId`。悟空在 `audio.js` 内使用更重的棍击/下砸/筋斗风声/金铃清音，并新增 `doushiUp`/`doushiConsume`（由悟空钩子触发）；未传 `heroId` 的旧调用保持原音色。
- **CHAR-03/05 选人卡头像**：`UI._renderHeroes` 对存在 `HERO_ART[heroId].portrait` 的英雄输出 84×84 canvas，并在 `_paintHeroPortraits` 绘制；玄猿/悟空/小白龙三张卡均为程序化头像。HUD 圆形头像仍由 `Hud._panel` 调 `portrait`。
- 每名角色 `heroId` 进入：`game.result.heroId`、存档 `lastHeroId`、UI 显示、afterimage/死亡等。

### 5.4 敌人与 Boss

- `Z.ENEMY_DEFS[id]` 描述数值（旧 `DEFS` 的字段 + `classId`/`artId`/`moves` 引用）。`Z.spawnEnemy(game, type, x)` → 查 def → `new Z.CONTENT.enemyClasses[def.classId](game, def, x)` → 返回实例（接口与原 `Enemy` 相同：`update(dt,game)`、`takeHit(hit,dir,game)`、`box`、`isAlive()`、`remove` 等）。
- `enemies.js` 保留基类 `Enemy`、通用小怪类（`ScoutEnemy` 等，改造成可参数化 move 配置）与工厂；不再包含 Boss 具体攻击状态机。
- Boss：`bossbase.js` 的 `BossEnemyBase extends Enemy` 负责破绽/阶段阈值/转场无敌/名称/血条/破绽加成等公共逻辑（从 `BossEnemy` 抽离，原赤魇逻辑迁到 `bosses/chiyan.js extends BossEnemyBase`，数值/行为不变）。新 Boss 各自 `extends BossEnemyBase`，在构造中读 `Z.ENEMY_DEFS[id]` 的 `phaseThresholds/phaseNames` 等。`checkPhase()`、`breakPoise()` 的调用保持。
- **DATA-04 已实现**：`Z.BossEnemyBase` 提供 `checkPhase/startRoar/breakPoise/updateBroken/displayName` 与 `_onPhaseChanged/_onBroken` 钩子；`ChiyanBoss` 保留赤魇专属状态机/数值/时序并注册为 `chiyan` 类；`Z.BossEnemy` 暂作兼容别名；`index.html` 顺序为 `enemies → bossbase → bosses/chiyan`。
- `Enemy` 新增：`wetTime`（秒，`_tick` 递减；速度查询乘 0.8；`takeHit` 乘 1.08）；`hit.extraMul` 通用增伤；这些变化只作用于新角色且默认 1，玄猿回归不变。
- CH1-02 已实现注册表分支：`Z.ENEMY_ART[artId]` 可提供 `drawFull(ctx,e,time)` 与 `telegraph(ctx,e,time,renderer)`；`A.drawEnemy` / `Renderer._drawTelegraphs` 优先调用它们，未注册时保留旧 `artId`/type 分派。石甲猴/灵桃精的预警由 `js/chapters/huaguoshan.js` 提供；旧的 scout/brute/archer 预警保持原像素级绘制。
- 所有新类/art 在章节内容包中注册；`game.js`、`renderer.js`、`hud.js` 不出现新 boss 名称/id switch。

### 5.5 主题、背景、音频

- `Z.THEMES[themeId]` 描述调色板、背景层类型/参数、氛围粒子类型/数量、配乐 `{tempo, scale, melody, bass}` 等（字段详见 data-schema）。**CH1-04 已实现**：`Backdrop.build(ctx, themeId)` 按主题构建并缓存；`Renderer.resize()`/`draw()` 检测 `game.themeId` 变化重建背景；`drawAmbient` 按 `themeId` 分派（`huaguoshan` 水帘流光/薄雾/18 桃花瓣，`prologue` 旧场景逐行保留）。
- 主题切换：`Game.themeId`（默认 `prologue`）+ `stageThemeId(stageId)`；`setStage`/`enterIntro`/`_startBattle` 切当前章主题，`toMenu` 回 `prologue` 并调用 `audio.setTheme`。`huaguoshan` palette 增加 `ridge/water/petal/blossom`、`music.battle tempo104`/`music.boss tempo124`（16 步旋律/低音）；旧序章画面/菜单曲未改。
- `SoundSystem`：保留 `play(name, {heavy,stage})`；`musicMode` 仍 `menu|battle|boss`；CH1-04 增 `themeId/setTheme/_patternFor`，battle/boss 读主题 `music`，未配置主题回退旧 `_patterns`；不加载音频文件。
- HUD：角色名牌/头像/被动区根据 `heroId` 与 `heroState` 绘制；Boss 血条/阶段名从当前 Boss 的 `name/phase` 读取（现有 `hud.js` 的 `赤魇妖王` 硬编码需去除）；关卡名/波次从 `director/chapter` 数据读。

### 5.6 UI（新增屏幕）

- `index.html` 已增加 `screen-world`（UI-MAP-01/UI-01）与 `screen-heroes`（CHAR-01）；章节卡、关卡节点、角色卡**由 UI 从数据动态生成**。现有 `screen-intro/result` 保留结构，文字节点由 JS 填（UI-01 已实现动态简报/结算/下一关）。
- `UI.screens` 加 `world`、`heroes`；复用 `showScreen(name, focusId)`、focus trap、`_onKeyDown`、触屏绑定。事件用 `data-action`/委托，节点创建用 `textContent`/`createElement` 或 `Z.escapeHtml`，不拼接未转义数据。
- 主菜单主按钮打开大地图；主菜单「角色」按钮与大地图角色卡打开 `screen-heroes`（CHAR-01 已实现）；返回来源屏沿用 `returnTo` 机制（`heroesReturn` 回主菜单/大地图并归还焦点）。
- 动态简报/结算（UI-01 已实现）：`UI._renderIntro(stageId)`、`_fillResult(result)`；数据来自 `Z.STAGE_BY_ID`/`Z.CHAPTER_BY_ID`/`Z.ENEMY_DEFS`/`Z.HEROES` + `game.result`。序章 0-1 的胜利/失败标题、丝带与提示保留 V0.2 兼容覆盖；新关卡用通用/首领模板。返回大地图/下一关见 ADR-0011。
- 无障碍：新按钮 `type="button"`、`aria-label`、`aria-pressed/checked`（角色卡）、焦点回到触发按钮/当前节点；锁定态用 `disabled` 或 `aria-disabled` 且可读；触屏竖/横屏用现有 CSS 类与 media query，不穿透到画布。
- CSS：沿用 `css/game.css` 的颜色/字体变量和卡片样式；新增样式在同一文件，先桌面后 `@media` 手机适配；不引外部字体/图片。

### 5.7 关卡内剧情对话（STORY-01，2026-12-28；2026-12-31 合入 `07b016e`）

- 数据：`js/content/dialogues.js` 在 `chapters.js` 之后、`themes.js` 之前加载，调用 `Z.registerDialogue`；`registry.js` 增加 `dialogues` map、`Z.DIALOGUES`/`Z.DIALOGUE_BY_STAGE`、`Z.registerDialogue(def)`、`validateDialogue`，`resetContent()` 同时清空。schema 见 [data-schema.md](data-schema.md) §3.2。
- 状态：`game.state` 新增 `dialogue`。`Game.beginBattle()/restartBattle()` 若当前关有 `segments.before`，先进入 `dialogue` 并填 `storyRequest.phase='before'`，结束/跳过后再执行原 `_startBattle()` → `playing`；`Game.finish(true)` 若存在 `segments.after`，先进入 `dialogue`（`phase='after'`，清空战场但保留本局 stats/battleTime，并把主角姿势复位为站立），结束/跳过后才 `_settle(true)` 写 `Storage` 并进入 `victory`。失败 `finish(false)` 不走剧情直接结算；无剧情的关卡（1-1/1-2/2-1~2-3）流程与旧版一致。`storySkipped` 只标记战后是否跳过。
- UI：`UI` 构造末尾创建 `Z.Dialogue`（`js/dialogue.js`）；`_onStateChange('dialogue')` 隐藏 `#overlay`/暂停键/触屏栏（`#stageShell.is-dialogue`），启动当前 segment；结束时调用 `game.endStory(phase, skipped)`。对话层 `#dialogueLayer` 位于 `#stage` 内、Canvas 之上，场景保持全屏；`dialogue.js` 只操作自己的 DOM 与输入，不进入 `Game.step`。主循环 `ui.tick(now)` 驱动打字机与镜头过渡。
- 布局（2026-12-28 修复）：`.dialogue-layer` 以 `--dlg-panel-bottom`/`--dlg-panel-h` 共享面板定位与高度（桌面 `max(23%,142px)`、竖屏 `188px`、横屏 `108px`）；立绘 `bottom: calc(panel-bottom + panel-h)` 与面板上沿齐平，面板不覆盖立绘；姓名牌按 `data-side`（当前说话人 left/right/none）避让——桌面/横屏主角在 `left:27%`，竖屏主角靠右、老人靠左，保证姓名牌不压当前立绘。
- 输入：点击对话层任意非按钮区域 / Enter / Space / E / ↓ 推进；同步两阶段，不设冷却，不等待 CSS 动画；一次有效输入只完成或推进一句；`e.repeat` 长按忽略。跳过按钮 `#dlgSkipBtn` 弹出层内确认 `#dlgConfirm`（继续观看/跳过），Esc 打开/关闭确认；跳过只结束当前段（战前→开战、战后→结算），不跳过整关；章节卡不显示跳过入口。
- 渲染：`Renderer.draw` 读取 `game.cinematic` 对 `bgCanvas`（CSS transform，GPU）与主画布（临时变换）做小幅缩放/平移（opening 缓推、hero 微左、elder 微右、omen 压暗+风线+掠影、settle 微近、ending 从 settle 拉回 1.0 + 花果山轮廓/瀑布渐显）；状态 `dialogue` 只画场景/主角/演出层，不画 HUD/敌人；`bgCanvas` 与主画布变换必须匹配，离开对话立即归位；resize 重建背景后重套当前镜头。兼容 CH1-04 花果山与 CH2-04 斜月三星洞主题背景（`game.themeId`）。全部为低开销路径，不引入 `ctx.filter`、`shadowBlur` 或逐帧渐变。
- 音频：`audio.js` 在主题配乐系统上扩展通用 `_patterns` 的 `story/omen/hope` 与 `storyText/storySwitch/wind/shadows/storyThreat/elderLeave/storyReveal/storyChapter/storySkip` 合成音效；对话期间 `setMusicMode` 随 `mood` 切换，战斗/主题/结算恢复既有模式；仍受设置音效开关控制。
- 测试：新增 `tests/story.mjs`（14 组），`test:all` 纳入 `test:story`，`tests/helpers.mjs` 增 `waitDialogue/skipDialogue/enterPrologueBattle/finishPrologue`；旧测试只把序章入口/战后流程改为真实跳过确认（含 QLT-02 三角色 `tests/playthrough.mjs` 与 CHAR-04 的 `tests/heroes.mjs` 入口、CH2-03 的 `tests/progression.mjs` `battleTime` 等待），不删除旧断言。

## 6. 进度/设置接入

- `Z.Storage` 在 `core.js` 扩展：`zmxy.progress.v2`、旧 `zmxy.records.v1` 迁移、设置新字段；接口与边界见 [../design/progression-save.md](../design/progression-save.md) 第 6/8 节。
- **SAVE-01 已实现**：`getProgress/getStageRecord/isStageUnlocked/getNextStage/submitStageResult/setLastHero/setLastStage/resetProgress`、读-合并-写、旧 records 基础只读迁移与 `getRecords/submitWin/clearRecords` 兼容层；`Game.finish` 已改调 `submitStageResult`；新增 `tests/progression.mjs`（4 组，`test:progression` 独立）。SAVE-02 继续补损坏/未知版本/存储不可用/清档/fuzz 用例与加固。
- **SAVE-02 已实现**：显式非 2 版本锁定不覆盖并提示；缺失 `version` 按损坏 v2 清洗；无效 v2 回退可解析旧档、旧档损坏不写新键；`validStageId/validHeroId` 拒绝原型键；`submitStageResult` 增加 `locked` 且快照发现并发未知版本即锁定；`isProgressLocked()`/`getResumeStage()` 供 UI-01；`resetProgress` 清 progress/backup/records、保留 settings、解除锁定；`Game.finish` 容错并输出 `saved/locked`；设置/结算页显示未知版本/写入失败/存储不可用提示。`tests/progression.mjs` 扩为 11 组（第 8 节 1–12 + 80 组 fuzz + 存储不可用/写入失败），`test:progression` 11/11；口径见 ADR-0010。
- `Game.finish(win)` 是**唯一**写胜利进度的入口；UI 只读 `game.result` 和 `storage.getProgress()` 来渲染。暂停/返回/重开不写进度。
- 胜利时 UI 的 `onStateChange` 展现结果；按下一关按钮 → `game.setStage(next)` + `enterIntro`（或直接 `beginBattle`，统一走简报）；返回大地图从 `storage` 重新读进度。

## 7. 从现状迁移的实施顺序（M2 关键，避免大爆炸）

1. **数据先搬、行为不变**：抽取玄猿数值到 `content/heroes.js`；抽取序章波次/Boss id/回息到 `content/chapters.js`；`Player`/`Game` 读数据后跑旧 smoke，数值逐项对比（19/22/28/44 等）。（DATA-02/03）
2. **Boss 基类拆分**：`BossEnemyBase` + `ChiyanBoss`；旧 `BossEnemy` 可由兼容别名过渡，测试阶段全部通过后删别名。（DATA-04 已实现，别名暂留）
3. **存档 v2**：读写 + 迁移 + 边界/fuzz 单测已完成（SAVE-01/02）；UI 已由 UI-01 接入 `getProgress/isStageUnlocked/getStageRecord/getResumeStage`。
4. **导演/加载链改造**：stages 走 `waves`，旧 `director.phase` 断言迁移；序章界面先保持原样可玩。
5. **新屏幕**：大地图/动态简报结算/下一关/角色卡（UI-01 已完成）；选人屏 `screen-heroes` 与三英雄数据/HUD 框架（CHAR-01 已完成）；当前只有序章可玩，作为流程回归。
6. **只加内容**：M3 英雄、M4+ 章节按包里注册，不再动引擎结构（除非 ADR）。

**旧测试与兼容**：`tests/smoke.mjs`/`mobile.mjs`/`playthrough.mjs` 在 M2 应更新到新 API/数据；不得删除断言换取通过；行为类断言（伤害/冷却/阶段/时间）保持等价或更强。`window.ZMXY_APP` 继续暴露 `game/renderer/ui/storage/audio/input`。

## 8. 校验与开发钩子

- `Z.validateContent()` 在 `main.boot()` 开头调用（DATA-01 已接）；失败显示 `bootNotice` 并 `console.error` 具体 errors；不创建半初始化的 Game。tests/content.mjs 用请求拦截注入非法 hero 验证了该路径。
- `tests/content.mjs`（现 7 组）验证注册表/三英雄数据/序章/第一章/第二章数据；`tests/progression.mjs`（现 11 组）验证存档；`tests/story.mjs`（现 14 组）验证 STORY-01 剧本/schema/逐字/连续输入/跳过/章节卡/手机全屏/立绘避让；`tests/heroes.mjs`（现 11 组）验证 CHAR-01 数据/钩子/切换/HUD/选人/移动端、CHAR-02 斗势/千钧一棒/伤害公式、CHAR-03 悟空美术/音效、CHAR-04 小白龙潮湿/龙鳞与 CHAR-05 小白龙美术/音效；`tests/chapters.mjs`（现 23 组）验证 CH1-02~04 与 CH2-02 三类敌人/弹道/破势、CH2-03 哪吒三阶段 Boss/乾坤圈/火区、CH2-04 星雾松月主题与 CH3-02 南天兵/御剑仙官/金甲天将；`tests/worldmap.mjs`（现 10 组）验证大地图/UI-01/CH2-01 与 CH3-01 跨章解锁；`tests/playthrough.mjs`（现 3 组）验证玄猿/悟空/小白龙各自序章输入闭环自动通关（QLT-02，含真实战前/战后对话）；`tests/chapter1-playthrough.mjs`（2 组）验证 1-1→1-2；`tests/chapter2-mobile.mjs`（1 组）验证手机章节卡→2-1 首波两只 `SanxingDaotongEnemy`；`tests/chapter2-playthrough.mjs`（3 组）验证 2-1 三星坪→2-2 听道崖（镇洞石狮）→2-3 三星殿前哪吒三阶段（只发输入，含解锁/记录/结算）；`npm run test:all` 已统一运行 smoke/content/progression/story/heroes/chapters/worldmap/mobile/chapter1-mobile/playthrough/chapter1/chapter2-mobile/chapter2；`tests/perf.mjs` 仍独立验证帧预算（CHAR-03/04 起含 D-wukong/D-bailong，CH2-05 起含 E-nezha）；测试清单见 [testing.md](testing.md)。
- 调试钩子仍用 `window.ZMXY_APP`；不要新增全局业务变量；性能统计/开关通过 `data-*`/查询参数（若加）并在文档说明。
- 任何改变数据 schema 的提交必须更新 `data-schema.md` 和本文件；任何改变模块划分的提交同理。

## 9. 命名与编码约定

- 命名：heroId `xuanyuan|wukong|bailong`；章节 id `prologue|huaguoshan|xianyue|tianting|lingshan|yuxugong`；stage id `0-1`、`1-1` … `5-3`；enemy/Boss id 见 [data-schema.md](data-schema.md) 的表格。
- 新文件继续 IIFE + `'use strict'` + `var Z = window.ZMXY`，挂到 `Z`/`Z.CONTENT`；可以继续用现有 `class` 语法（V0.2 的 enemies 已是 class）。不引 ESM。
- 所有数字使用 SI 秒，位置用逻辑像素（1280×720）；配置里不要出现“第几关”这类魔法分支。
- 提交信息建议 `feat(data): ... [DATA-03]`；任务完成后更新 status/log/docs。

## 10. 关联文档

- [data-schema.md](data-schema.md)：字段表/示例/不变量
- [performance.md](performance.md)：性能约束与测量
- [testing.md](testing.md)：测试矩阵/命令
- [../design/characters.md](../design/characters.md)、[../design/chapters.md](../design/chapters.md)：领域设计
- [../plans/v1.0-master-plan.md](../plans/v1.0-master-plan.md)：任务/估时

## 11. 变更记录

- 2026-12-25：创建目标架构、注册表/数据流/迁移方案；确定 D1（内容注册表）、D2（按章内容包）、D3（进度 v2）。
- 2026-12-26：DATA-01 实现 `js/content/registry.js` + 分阶段 `validateContent({full})` + `resetContent` + `tests/content.mjs`（5 组）；boot 已接校验失败提示；见 [DATA-01 材料](../process/materials/2026-12-26-DATA-01-registry.md)。
- 2026-12-26：DATA-02 实现 `js/content/heroes.js`（玄猿 stats/四段/流火棍/踏云步）+ `Player` 读 `Z.HEROES[game.heroId]` + `game.heroId='xuanyuan'`；旧静态别名过渡；content 测试 6 组；见 [DATA-02 材料](../process/materials/2026-12-26-DATA-02-xuanyuan-data.md)。
- 2026-12-26：DATA-03 实现 `js/content/enemies.js`（序章 4 敌人 + chiyan 元数据）、`chapters.js`（0-1 三波/回息/横幅）、`themes.js`（prologue 占位）；`Game` 通用导演读 `stage.waves`；Boss id `boss→chiyan`；敌人类/现有美术注册到 class/art map；见 [DATA-03 材料](../process/materials/2026-12-26-DATA-03-chapters-director.md)。
- 2026-12-26：DATA-04 拆分 `js/bossbase.js`（`BossEnemyBase`）与 `js/bosses/chiyan.js`（`ChiyanBoss`）；`js/enemies.js` 移除旧 BossEnemy；加载顺序改为 `enemies → bossbase → bosses/chiyan`；content/smoke 增加继承与等价断言；见 [DATA-04 材料](../process/materials/2026-12-26-DATA-04-boss-base.md)。
- 2026-12-26：SAVE-01 实现 `Z.Storage` 进度 v2 API（读/写/合并/解锁推导/最后角色关卡/基础旧档迁移/兼容层）、`Game.finish` 接 `submitStageResult`、设置旧数据默认；新增 `tests/progression.mjs` 4 组与 `test:progression`；见 [SAVE-01 材料](../process/materials/2026-12-26-SAVE-01-progress-v2.md)。
- 2026-12-27：SAVE-02 加固 `Z.Storage`（未知版本锁定/损坏回退旧档/原型键拒绝/`isProgressLocked`/`getResumeStage`/并发快照保护）、UI 未知版本与写入失败提示、`Game.finish` 容错、`Game.update` 返回步数修复输入丢失；`tests/progression.mjs` 11 组 + fuzz；`test:progression` 11/11、`test:content` 7/7、`test:all` 19/19、6/6、6/6、1/1；见 [SAVE-02 材料](../process/materials/2026-12-27-SAVE-02-storage-hardening.md)、ADR-0010。
- 2026-12-27：UI-01 大地图接 v2（解锁/记录/续玩回退/角色卡）、动态简报/结算、下一关与跨章解锁、返回大地图与 Esc 层级、`Game#setStage/setHero`、`finish` 当前关卡记录；`tests/worldmap.mjs` 扩为 8 组（合成 1-1/1-2 验证下一关），smoke/progression/mobile 导航断言等价更新；`test:all` 19/19、8/8、6/6、1/1（46.6s）；见 [UI-01 材料](../process/materials/2026-12-27-UI-01-v2-map-intro-result.md)、ADR-0011。
- 2026-12-27：QLT-01 将 `test:content`/`test:progression` 纳入 `test:all`，旧测试主流程迁 `submitStageResult/getStageRecord`（兼容层/旧档迁移断言保留）；`npm run test:all` 19/7/11/8/6/1（51.7s、甲、连击 19、承伤 10）；见 [QLT-01 材料](../process/materials/2026-12-27-QLT-01-test-scripts.md)。M2 内容地基收口。
- 2026-12-28：CHAR-01 补齐三英雄数据、`HERO_HOOKS`/`HERO_ART` 分派、移除静态别名、`screen-heroes` 三卡选人/持久化/焦点/移动端、HUD 动态化与被动区；`tests/heroes.mjs` 5 组纳入 `test:all`；`test:all` 19/7/11/5/8/6/1（47.3s、甲、连击 31、承伤 15）；见 [CHAR-01 材料](../process/materials/2026-12-28-CHAR-01-hero-framework.md)、ADR-0012。
- 2026-12-28：CHAR-02 孙悟空战斗：`js/heroes/wukong.js` 注册斗势钩子；`Player` 增 `attackSerial/skillSerial`；`Enemy.takeHit` 扩展统一公式 `flat/extraMul/wetMul`；`tests/heroes.mjs` 7 组（C-WK-01~03）；见 [CHAR-02 材料](../process/materials/2026-12-28-CHAR-02-wukong-doushi.md)。
- 2026-12-28：CHAR-03 孙悟空美术/音效：`js/heroart-wukong.js` 注册全套姿态/残影/头像/选人卡；`js/audio.js` 增悟空专属音效与 `doushiUp/doushiConsume`；`tests/heroes.mjs` 8 组；`tests/perf.mjs` 增 `D-wukong`；见 [CHAR-03 材料](../process/materials/2026-12-28-CHAR-03-wukong-art-audio.md)。
- 2026-12-29：CHAR-04 小白龙战斗：`js/heroes/bailong.js` 注册潮湿/龙鳞钩子；`Enemy` 增 `wetTime/moveSpeed`、`Renderer._drawWetStatus` 潮湿标记、`Enemy.takeHit` 的 `wetMul` 正式启用；`tests/heroes.mjs` 10 组；`tests/perf.mjs` 增 `D-bailong`；见 [CHAR-04 材料](../process/materials/2026-12-29-CHAR-04-bailong-wet-longlin.md)。
- 2026-12-29：CHAR-05 小白龙美术/音效：`js/heroart-bailong.js` 注册全套姿态/残影/头像/选人卡；`js/audio.js` 增小白龙专属音效；`tests/heroes.mjs` 11 组；`D-bailong` 使用真实美术复测 p95 16.8ms；见 [CHAR-05 材料](../process/materials/2026-12-29-CHAR-05-bailong-art-audio.md)。
- 2026-12-29：QLT-02 三角色回归：`tests/playthrough.mjs` 扩为三角色序章自动通关（3 组）；`tests/heroes.mjs` 手机组补选回玄猿；统一性能 A/B/D-wukong/D-bailong 复测（残余风险）；最终 `test:all` 19/7/11/11/7/8/6/1/3/2；见 [QLT-02 材料](../process/materials/2026-12-29-QLT-02-three-heroes.md)。
- 2026-12-29：CH2-01 第二章数据/文案切片：`js/content/chapters.js` 注册 `xianyue` 与 2-1/2-2/2-3 波次/文案，`enemies.js` 注册四敌人（暂映射 `scout/archer/brute/chiyan` 占位），`themes.js` 注册 `xianyue` 占位 palette/ambient；`tests/content.mjs` 补第二章断言、`tests/worldmap.mjs` 扩为 9 组（1-2 首通→第二章解锁→2-1 进关→2-2 简报）；最终 `test:all` 19/7/11/11/7/9/6/1/3/2；已推送 `origin/main` `a66c7d2`；见 [CH2-01 材料](../process/materials/2026-12-29-CH2-01-xianyue-data.md)。
- 2026-12-29：CH2-02 三星道童/观星灵鹤/镇洞石狮正式化：新增 `js/chapters/xianyue.js`（三专属类 + `drawFull`/`telegraph`，`starFeather` 弹道/青白尾迹）；`index.html` 在 `huaguoshan.js` 后加载；`content/enemies.js` 三类 `classId/artId` 去占位（哪吒仍 `chiyan`）；`tests/chapters.mjs` 扩为 12 组、`tests/content.mjs` 补去占位断言、`tests/worldmap.mjs` 2-1 首波改专属类；最终 `test:all` 19/7/11/11/12/9/6/1/3/2；已推送 `origin/main` `afe39c4`；见 [CH2-02 材料](../process/materials/2026-12-29-CH2-02-enemies.md)。
- 2026-12-30：CH2-03 哪吒三阶段 Boss：新增 `js/bosses/nezha.js`（`NezhaBoss extends BossEnemyBase`）与 `BOSS_ART.nezha`（在 `xianyue.js` 注册）；`index.html` 在 `bosses/juling.js` 后加载 `bosses/nezha.js`；`Player.takeHit` 增 `zoneDamage`/`invulnDuration` 分支（场地持续伤害不击退/不打断动作）；`Game` 增 `groundZones` 与 `spawnEnemyProjectile` 的 `range`/`onceOnly`（命中后 `q.hitPlayer=true`），`Renderer` 增 `_drawGroundZones` 与 `ringDisc` 绘制；哪吒 `classId/artId` 去占位；`tests/chapters.mjs` 扩为 17 组；已推送 `origin/main` `859f6e7`；见 [CH2-03 材料](../process/materials/2026-12-30-CH2-03-nezha-boss.md)。
- 2026-12-30：CH2-04 星雾松月主题：`Backdrop` 新增 `_buildXianyue`/`_xianyueHall` 静态层与 `_drawXianyueAmbient` 动态层（18 星屑），`build`/`drawAmbient` 支持 `xianyue`；`themes.js` `xianyue` 补 `music.battle`（96）/`music.boss`（126），menu 回退 66；`tests/chapters.mjs` 扩为 18 组；见 [CH2-04 材料](../process/materials/2026-12-30-CH2-04-xianyue-theme.md)。
- 2026-12-31：CH3-02 南天兵/御剑仙官/金甲天将：新增 `js/chapters/tianting.js`（三专属类 + `drawFull`/`telegraph`，`flyingSword` 弹道/尾迹）；`index.html` 在 `chapters/xianyue.js` 后加载；`content/enemies.js` 三敌 `classId/artId` 去占位（王灵官仍 `chiyan`）；`game.js`/`renderer.js` 接入 `flyingSword`；`tests/chapters.mjs` 扩为 23 组、`tests/content.mjs`/`tests/worldmap.mjs` 同步；`test:all` 19/7/11/14/11/23/10/6/1/3/2/1/3；见 [CH3-02 材料](../process/materials/2026-12-31-CH3-02-tianting-enemies.md)。
- 2026-12-31：CH3-01 天庭数据/文案切片：`content/chapters.js` 注册 `tianting` 与 3-1/3-2/3-3；`enemies.js` 注册 `nantian_bing/yujian_xianguan/jinjia_tianjiang/wanglingguan`（暂映射 `scout/archer/brute/chiyan` 占位）；`themes.js` 注册 `tianting` 占位 palette/feather；`tests/content.mjs` 初始计数 4 章/9 关/15 敌/4 主题并补断言，`tests/worldmap.mjs` 扩为 10 组（2-3 首通→天庭解锁→3-1 可进→3-2 简报）；`test:all` 19/7/11/14/11/18/10/6/1/3/2/1/3；见 [CH3-01 材料](../process/materials/2026-12-31-CH3-01-tianting-data.md)。
- 2026-12-31：CH2-05 新增 `tests/chapter2-playthrough.mjs`（3 组）与 `tests/chapter2-mobile.mjs`（1 组）并纳入 `test:all`；`tests/perf.mjs` 增 `E-nezha` 场景；`test:all` 19/7/11/14/11/18/9/6/1/3/2/1/3，A/E-nezha p95 均 16.7ms；见 [CH2-05 材料](../process/materials/2026-12-31-CH2-05-testing.md)。
- 2026-12-31：STORY-01 合入最新 `origin/main` `07b016e`：`index.html` 增 `content/dialogues.js`、`dialogue.js` 并保留 `heroes/wukong.js`/`heroes/bailong.js`；`Game.state` 增 `dialogue` 与 `storyRequest/cinematic/endStory`；`Renderer` 对话态镜头/氛围/花果山显影；`audio.js` 增 story/omen/hope 与合成提示音；新增 `tests/story.mjs` 14 组并纳入 `test:all`；立绘底边与面板上沿齐平、姓名牌按 `data-side` 避让；`test:all` 19/7/11/14/11/18/9/6/1/3/2；见 [STORY-01 材料](../process/materials/2026-12-28-STORY-01-prologue-dialogue.md)、ADR-0014。
- 2026-12-28：CH1-01 先行切片：`content/chapters.js` 注册 `huaguoshan`/1-1/1-2 数据与文案；`content/enemies.js` 落 `shijiahou/lingtaojing/juling` 数值（classId/artId 暂用 scout/archer/chiyan 占位）；`content/themes.js` 注册 `huaguoshan` 调色板占位；`Enemy.artId` 与 `enemyart/renderer` 回退分派；可进关占位，正式 AI/美术/主题留 CH1-02~04；见 [CH1-01 材料](../process/materials/2026-12-28-CH1-01-huaguoshan-slice.md)。
- 2026-12-28：CH1-02/03（本轮只本地提交，不推送 GitHub）：`js/chapters/huaguoshan.js` 石甲猴/灵桃精正式 AI/美术/预警 + 巨灵神美术/预警；`js/bosses/juling.js` 巨灵神 4 招式/2 阶段；`peachPit` 弹道；`Game.onBossPhase` 泛化；tests/chapters.mjs 6 组；见 [CH1-02 材料](../process/materials/2026-12-28-CH1-02-enemies.md)、[CH1-03 材料](../process/materials/2026-12-28-CH1-03-juling.md)。
- 2026-12-28：CH1-04（本轮只本地提交，不推送 GitHub）：`Backdrop` 主题化（huaguoshan 朝霞/水帘/桃林/石阶/18 桃花瓣）；`Renderer` 切主题重建背景；`Game.themeId/stageThemeId` + `Audio.themeId/setTheme/_patternFor`（battle104/boss124，未配置回退旧曲）；见 [CH1-04 材料](../process/materials/2026-12-28-CH1-04-huaguoshan-theme.md)。
