# 2026-12-26 · DATA-03 · 章节/关卡/波次数据 + 通用导演 + 序章适配

> 任务：DATA-03 · 状态：done（依赖 DATA-02）
> 关联：[architecture.md](../../tech/architecture.md) 5.2/5.4、[data-schema.md](../../tech/data-schema.md) 3/4、[chapters.md](../../design/chapters.md) 3、[status.md](../../plans/status.md)、[development-log.md](../development-log.md)

## 1. 做了什么

- 新增 `js/content/enemies.js`：注册序章 4 个敌人 def（`scout/archer/brute/chiyan`），hp/attack/defense/speed/尺寸/poiseMax/armor/elite/boss/dropChance/removal/death/idle 与旧 `DEFS` 逐项一致；`chiyan` 带 `phaseThresholds [0.60,0.30]`、`phaseNames ['赤魇','焚渊','烬灭']`、`classId/artId='chiyan'`。旧 `boss` id 不保留。
- 新增 `js/content/chapters.js`：`prologue` 章节 + `0-1`（`kind:'trial'`、`parTime:160`）三波：
  - 第 1 波 scout@905/1080，banner「第一阵 · 妖卒拦路」/「破军四式，连按成势」/gold/2.15s，clearHeal 18/18，clearBanner「一阵已破」/1.9s；
  - 第 2 波 scout@840/brute@1030/archer@1142，banner「第二阵 · 藤甲与赤羽」/…/gold/2.35s，clearHeal 22/24，clearBanner 保持旧 V0.2 文案「一阵已破」/1.9s；
  - 第 3 波 chiyan@1118，banner「妖王降世」/「赤魇 · 镇守落霞谷」/danger/2.35s。
- 新增 `js/content/themes.js`：`prologue` 主题占位（palette/ambient；实际画面仍走现有 Backdrop，后续主题任务替换）。
- `js/enemies.js`：删除本地 `DEFS`，`Enemy` 的 `type` 改读 `def.id`；四个类的构造改为 `(game, def, x)`，`BossEnemy` 读 `Z.ENEMY_DEFS.chiyan`；`spawnEnemy(game,type,x)` 查 `Z.ENEMY_DEFS[type]` → `Z.CONTENT.enemyClasses[def.classId]` 以 `(game,def,x)` 调用，未知类型/行为类抛错；类在文件末尾注册到 `Z.CONTENT.enemyClasses`。
- `js/enemyart.js`/`bossart.js`：把现有绘制函数注册到 `enemyArt`/`bossArt`（`scout/archer/brute/chiyan`），满足 `artId` 引用；`A.drawEnemy` 旧 type 分派暂时保留（美术注册表后续任务）。
- `js/game.js`：`Game` 默认 `stageId='0-1'`、`chapterId='prologue'`；`_startBattle` 从 `Z.STAGE_BY_ID[stageId]` 初始化 `director`（`stageId/chapterId/waveIndex/waveSpawned/phase/delay/bossId/clearDelay`）；`_updateDirector` 完全读 `stage.waves`；新增通用 `_spawnWave(wave,waveIndex)`（banner/生成/清场/回息/boss 音乐与震屏），删除 `_spawnBoss`；`phase` 新枚举 `wave|boss|intermission|clear`（非战斗 `idle`），`waveIndex` 0-based；最终波清空 `clearDelay=1.38`；`finish()` 结果加 `stageId/chapterId/heroId/waveIndex`。
- `js/hud.js`/`js/ui.js`：阶段标题/波次点、手机竖屏信息板、暂停摘要、失败提示改读 `director.phase + waveIndex`；保留 V0.2 序章文案与图标顺序。
- `js/content/registry.js`：校验新增可选 `banner.duration` 与 `waves[].clearBanner`（title/sub/style/duration）；保留 `clearHeal` 校验。
- 测试迁移：`tests/smoke.mjs` 流程断言改为 `phase='wave' + waveIndex=0/1`、Boss `phase='boss' + waveIndex=2`、最终 `phase='clear'`；`tests/perf.mjs` fixture B 改为从 `STAGE_BY_ID['0-1']` 找 Boss 波并调用 `_spawnWave`（不再用 `_spawnBoss`）；`tests/content.mjs` 初始计数改为 DATA-03 后的 1 英雄/1 章/1 关/4 敌人/1 主题，并新增 DATA-03 组（7 项）。

## 2. 验证

- `npm run test:content`：**7/7 通过**（初始内容、DATA-02、DATA-03 数据/波次/回息/横幅/chiyan、错误定位、full 缺阵容、boot 失败提示）。
- `npm run test:all`（rebase 到 UI-MAP-01 之后）：**桌面 19/19、大地图 6/6、移动 6/6、输入闭环 1/1**（47.3s、甲、最高连击 31、承伤 15、命中 63、技能 8、拾取 3）；旧的 19/22/28/44、28/5s、0.22s 等断言全部保持。
- `npm run test:perf -- --runs=1 --scenarios=B --measure-ms=1500` 仅作 fixture 冒烟：无页面错误，p50 16.7ms（短窗非验收）。
- `node --check` 全通过。
- 逐项等价：两小怪波/三敌人波/Boss 波类型与 x、18/18 与 22/24 回息、2.15/2.35/1.9s 横幅、0.68/1.18/0.48/1.38s 节奏、Boss 音乐/尘土/震屏、`clearDelay=1.38` 均由数据/新导演复现；Boss id 按 schema 改为 `chiyan`，不保留 `boss` 别名。

## 3. 结论与下一步

- DATA-03 验收“序章逐项等价；director 新阶段枚举；旧断言等价迁移”满足；新增关卡只需填 `chapters.js`/`enemies.js` 数据并注册类/美术。
- 风险/后续：`A.drawEnemy`/`A.drawBoss` 仍按 type 分派（美术注册表未迁）；Boss 类仍叫 `BossEnemy`（DATA-04 拆 Base + chiyan）；`game.setStage`/`setHero` 与选关/选角未做（CHAR-01/UI-01）；其它英雄/章节数据尚未搬入。
- 下一步：**DATA-04 BossEnemyBase + chiyan 拆分迁移**（从旧 `BossEnemy` 抽公共破绽/阶段/转场；赤魇行为/数值不变；新 Boss 可继承 Base）。
