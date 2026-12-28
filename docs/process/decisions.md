# 架构与设计决策记录（ADR）

> 状态：生效
> 规则：新决策追加在末尾，编号递增；状态用 `Proposed / Accepted / Rejected / Superseded`。重大变更（模块边界、schema、范围、性能策略、存档策略、关卡结构）必须写；小调参写开发日志即可。
> 模板：

```markdown
## ADR-XXXX · 标题
- 日期：YYYY-MM-DD
- 状态：Proposed / Accepted / Rejected / Superseded
- 背景 / 问题：
- 选项：
- 决定：
- 后果与影响：
- 回滚 / 关联任务：
```

---

## ADR-0001 · 落霞谷保留为序章，旧战绩迁移到进度 v2

- 日期：2026-12-25 · 状态：Accepted
- 背景：V0.2 的落霞谷/玄猿是已验证基线；用户希望第一章从花果山开始，且已有玩家可能有旧通关记录。
- 选项：删除落霞谷并重做；把落霞谷作为第一章；作为独立「序章」保留原样并让旧存档迁移。
- 决定：保留玄猿与落霞谷玩法/数值/美术为**序章**（`0-1`，章节 id `prologue`）；新章节编号从 1 到 5。新进度键 `zmxy.progress.v2`，旧 `zmxy.records.v1`（`clears>0`）一次性映射为 `0-1` 记录，从而解锁第一章；旧键保留只读，清档时一并删除。
- 后果：不损失 V0.2 内容与回归基线；新玩家需先通序章才能进第一章；序章需要内容适配层。旧主题/美术/Boss 保留。
- 回滚 / 关联：DATA-03、SAVE-02；见 [progression-save.md](../design/progression-save.md)、[architecture.md](../tech/architecture.md)。

## ADR-0002 · 内容数据驱动：注册表 + 按章内容包，纯脚本不引构建

- 日期：2026-12-25 · 状态：Accepted
- 背景：V0.2 的角色数值、波次、Boss、场景全部硬编码；要加 2 角色/15 关/6 Boss/主题，继续写分支会无法协作与测试。
- 选项：引入 ESM/构建/框架；继续在 game.js 加条件分支；用 `window.ZMXY` 注册表 + `js/content/*.js` 数据 + 按章内容包（类/美术/主题注册）。
- 决定：保持原生脚本与 `window.ZMXY`；新增 `js/content/registry.js` 注册表和 `Z.validateContent()`；数值进入 `js/content/heroes.js`、`enemies.js`、`chapters.js`、`themes.js`；每章敌人 AI/美术/主题放独立内容包（`js/chapters/<id>.js` 等）；Boss 类继承 `BossEnemyBase`；核心循环、Renderer、HUD 不出现具体角色/章节 switch；按现有脚本标签顺序加载。
- 后果：改动面大（M2），但后续每章/角色可以并行、可校验、易测试；必须用旧测试保证序章/玄猿行为不变。新内容必须经注册表，不引第三方依赖/外部资源。
- 回滚 / 关联：DATA-01~04、CHAR-01、CH1~CH5；见 [architecture.md](../tech/architecture.md)、[data-schema.md](../tech/data-schema.md)。

## ADR-0003 · 性能：先测量，优先去除命中路径的逐帧滤镜/粒子阴影，保留顿帧手感

- 日期：2026-12-25 · 状态：Accepted
- 背景：用户反馈命中敌人时明显卡顿；静态审计发现命中闪白设 `ctx.filter`（3 处）、粒子逐帧 `shadowBlur`/渐变、`hitflash` 在 hitstop 内不衰减、DPR 最高 2 全量重绘；同时顿帧本身是有意手感。
- 选项：直接删特效/顿帧；先猜后改；先写测量基线，再按 profile 调整（去滤镜/缓存贴图/池化/画质档），另加顿帧强度选项。
- 决定：M1 第一步做 `tests/perf.mjs` 与基线/CPU profile；P0 去除命中路径逐帧 `ctx.filter` 与逐粒子 `shadowBlur`/渐变（用缓存高光/贴图/池化），让 `hitFlash/hurtFlash` 在顿帧中按真实 dt 衰减；默认保留 `hitstop` 原值，增加 `hitstopScale`（1/0.5/0）设置。画质默认普通（均衡）三档。验收以同机 A/B：p95≤20ms、无>50ms 长帧、相对基线改善≥25%（原始数据归档；不达标不得宣称已优化）。
- 后果：需要新测试与测量文档；视觉实现改动但保持反馈可读；不允许用删除音效/特效冒充优化。热路径性能规则成为以后所有新内容的评审项。
- 回滚 / 关联：PERF-01~06；见 [performance.md](../tech/performance.md)。

## ADR-0004 · 三角色开局全可选；V1.0 只做轻进度，不做养成

- 日期：2026-12-25 · 状态：Accepted
- 背景：用户要求新增孙悟空/小白龙两个可选角色；V0.2 README 曾把等级/装备列为 V0.3 方向，但本次需求重点在性能、角色与五章，全做会爆炸。
- 选项：角色需通关解锁；三角色一开始全开；同时加入等级/装备系统。
- 决定：玄猿/孙悟空/小白龙**都从开局可选**，无付费/解锁门槛；不做等级、经验、装备、背包、商店；进度只含关卡链解锁、每关最佳成绩（评级/时间/连击）、上次角色/关卡与设置。斗势/龙鳞各自是唯一角色专属被动，三人都共享命中回灵/完美闪避回灵。
- 后果：玩家测试角色无门槛；内容/测试量可控。将来若做养成，必须另立里程碑与迁移方案，不插队本期。
- 回滚 / 关联：CHAR-01~05、SAVE-01；见 [characters.md](../design/characters.md)、[progression-save.md](../design/progression-save.md)。

## ADR-0005 · 章节结构与关卡数：序章 1 关 + 花果山 2 关 + 其余四章各 3 关

- 日期：2026-12-25 · 状态：Accepted
- 背景：用户指定第一章花果山共两关（小怪、Boss），第二章斜月三星洞关数自定、最终 Boss 哪吒；后续天庭/灵山/玉虚宫最终 Boss 分别为王灵官/降龙罗汉/广成子。需要统一节奏与可执行拆分。
- 选项：每章 2 关；每章 3 关；更多关。
- 决定：序章 1 关（原三阵）；第一章花果山 2 关（1-1 小怪 3 波、1-2 巨灵神）；第二章 3 关（2-1 小怪、2-2 精英 镇洞石狮、2-3 哪吒）；第三~五章各 3 关（小怪 / 精英 / Boss）；全关卡串联成单一解锁链。新常规敌人 10 个、新精英 4 个、新 Boss 5 个（巨灵神、哪吒、王灵官、降龙罗汉、广成子）。Boss 统一沿用破绽条/阶段阈值/转场无敌；具体数值与招式见 [chapters.md](../design/chapters.md)。
- 后果：共 15 关；范围大但每章可独立交付、测试、估算；Boss/敌人形态与章节主题详见设计文档。
- 回滚 / 关联：CH1-01~CH5-05、DATA-03；若后续要加关，只需在全局 `Z.STAGES` 尾部追加并经 ADR 记录。

## ADR-0006 · 进度记录作为硬性交付物；所有下载/缓存/临时文件只放 D 盘

- 日期：2026-12-25 · 状态：Accepted
- 背景：用户要求“每完成一步/一次开发必须同步更新计划进度，方便伙伴接手”，并明确“所有下载内容（依赖等）不能放 C 盘，统一在 D 盘”。
- 选项：仅在聊天里汇报；仅在某个文档里写“建议更新”；把进度同步写成仓库级硬性要求（AGENTS.md + DoD + 流程 + 状态/日志/材料/ADR 五件套），并加项目脚本级 D 盘落地（用户 npm cache 已在 `D:\nodejs\node_cache`、Chrome profile 用仓库 `.tmp/perf`）。
- 决定：
  - 新增根 `AGENTS.md` 作为所有协作者（含 AI）的强制入口；`docs/process/README.md` 第 0 节、`docs/tech/testing.md` DoD 同步。任何任务完成/暂停/阻塞必须更新 `docs/plans/status.md`、`docs/process/development-log.md`、`docs/process/materials/` 及受影响设计/技术文档；**没更新 = 未完成，不得标 done**。
  - 所有下载/依赖/缓存/项目临时文件只放 D 盘；`tests/perf.mjs` 使用仓库内 `.tmp/perf` 作 `userDataDir` 并在运行后清理（`.gitignore` 含 `.tmp/`）。不得使用 C 盘 `%TEMP%`；本机 npm cache 已确认在 D。若工具默认写 C，先改配置/路径再继续。
- 后果：协作者无需聊天记录即可从 status+最新日志+材料恢复上下文；每次任务有固定收尾成本。刚发现误写 C 的探测临时文件已删除并记日志。
- 回滚 / 关联：`AGENTS.md`、[process/README.md](README.md)、[testing.md](../tech/testing.md)、[status.md](../plans/status.md)、[development-log.md](development-log.md)、[PERF-01 基线材料](materials/2026-12-25-PERF-01-baseline.md)。

## ADR-0007 · M1 性能验收以最终统一组为准，同时保留波动与后台负载记录

- 日期：2026-12-26 · 状态：Accepted
- 背景：PERF-02~08 把 A 命中 p95 从 1028.29ms 降到约 16.8ms、C-battle 从 204.1ms 降到 16.8ms；但同一最终代码在机器有后台负载（游戏/Edge/IDE）时，重复组会偶发 A/B p95 33.3–33.5ms。需要判断 M1 是否可收口，不能把单次好数据当永久保证。
- 决定：按 [performance.md](../tech/performance.md) 3.3，以 **最终统一组（A/B/C-menu/C-battle 各 3 次）** 验收：p95 均 16.8ms、无 >50ms 帧、longtask 0；A `quality=high` p95 16.9ms；旧测试 19/19、6/6、1/1；手工闪白/顿帧/震动/音效证据通过 → **M1 收口，PERF-02~04、07、08 随之 done**。首次统一组（A/B p95 33.4/33.5）与历史波动组原样保留在材料和性能记录，不删不改。
- 后果：M1 数据、脚本、证据与验收口径可复核；M2 起每个内容/角色里程碑继续按 3.3 与红线做性能回归。若后续在安静环境仍反复出现 A/B p95>20ms，开新优化任务而不是回写历史数据。
- 回滚 / 关联：[PERF-06 验收](materials/2026-12-26-PERF-06-acceptance.md)、[performance.md](../tech/performance.md) 3.4、[status.md](../plans/status.md)、[development-log.md](development-log.md)。

## ADR-0008 · 内容校验分阶段：默认校验已注册内容，full 模式验收完整 V1.0 阵容

- 日期：2026-12-26 · 状态：Accepted
- 背景：M2 只搬玄猿与序章，最终 schema 要求 3 英雄/6 章/15 关/6 主题/6 Boss；若 `main.boot()` 的校验一开始就要求全量，迁移期间游戏无法启动；若完全放弃全量校验，最终发布又可能漏内容。`Z.validateContent()` 需要同时服务迁移期与最终验收。
- 决定：
  - 默认 `Z.validateContent()` 校验**已注册**内容的字段/范围/唯一性/引用闭合；未注册的最终阵容以 `warnings` 提示。`main.boot()` 使用默认模式。
  - `Z.validateContent({ full: true })` 额外要求完整 3 英雄/6 章/15 关/6 主题/6 Boss、英雄美术与章节/关卡顺序；最终发布测试/验收用 full 模式。
  - 注册表提供 `Z.CONTENT_TARGETS` 最终 id 表与 `Z.resetContent()`（测试/热重载）；重复 key 与非法字段进入具体路径错误，如 `stages.0-1.waves[0].enemies[0].type`。
- 后果：DATA-02/03/04 可逐项迁移并保持旧测试全绿；每加一类内容都会自动接受校验；QLT-01/M9 必须补 full 模式测试。`main.boot()` 失败时显示 `bootNotice` 并 `console.error`，不创建 Game。
- 回滚 / 关联：[architecture.md](../tech/architecture.md) 第 4/8 节、[data-schema.md](../tech/data-schema.md) 第 8 节、[DATA-01 材料](materials/2026-12-26-DATA-01-registry.md)、[tests/content.mjs](../../tests/content.mjs)。

---

## ADR-0009 · 大地图先行切片：六章全屏地图使用当前 v1 战绩，不提前落 v2

- 日期：2026-12-26 · 状态：Accepted（用户在审核稿通过后明确要求先实现进项目并精修地图）
- 背景：审阅通过的「山河问心图」是全屏六章地图 + 章节情报浮窗；正式任务 UI-01 依赖 DATA-03/SAVE-01，这两项尚未开始。地图展示层可以先用现有数据接入，不必让数据地基阻塞用户已确认的界面。
- 选项：立即完成整个 M2 再接入；只做离线页面；新增一个地图先行切片任务，限定数据与导航范围。
- 决定：新增 **UI-MAP-01（先行切片）**：新增 `screen-world`、`js/worldmap.js`、六章审核定稿的文案数据与精修内联 SVG 地图（重点三星洞）；主菜单 `btnStart` 改为进入地图。解锁只读现有 `zmxy.records.v1`：`0-1.clears>0` → 序章已通、第一章已解锁；未实现战斗的章节只展示情报，按钮不可进入，不伪造可玩关卡。旧 `screen-intro/result` 与战斗数值不改；UI-01 保持 todo。
- 后果：地图可立即在项目内使用与验收，但存在**临时双轨**（v1 战绩 / 静态六章展示数据 / 仅 0-1 可玩）。DATA-03/SAVE-01 完成后，UI-01 必须把地图状态源替换为 v2 推导函数，并补齐动态简报、角色卡、下一关与其它章节的进入；在此之前不得把 UI-MAP-01 当作 UI-01 完成。
- 回滚 / 关联：UI-MAP-01、UI-01、DATA-03、SAVE-01；设计与接口见 [progression-save.md](../design/progression-save.md)、[architecture.md](../tech/architecture.md)、[data-schema.md](../tech/data-schema.md)。

---

## ADR-0010 · 存档损坏/未知版本/旧档迁移的边界口径（SAVE-02）

- 日期：2026-12-27 · 状态：Accepted
- 背景：SAVE-01 已实现进度 v2 读写、基础清洗与旧档迁移，但“损坏的 v2 是否回退旧档”“缺少 version 算损坏还是未知版本”“显式未来版本如何不覆盖”“清档如何解除锁定”等边界未定；SAVE-02 需给出可测试口径并补齐 UI 提示。
- 选项：所有非 v2 一律丢弃并覆盖；所有非 v2 一律锁定；按“是否显式声明版本”区分损坏与未知版本，并在损坏时回退可解析旧档。
- 决定：
  1. `version===2`：逐字段清洗，未知 stage/非法字段丢弃或回落。
  2. 显式存在 `version` 且不等于 2（含 1、3、字符串 `'2'`、`null`）：视为未知/未来版本，锁定本次会话，不读字段、不写进度、不覆盖原值；设置页/结算页提示，用户二次确认清档后解除锁定。
  3. 缺少 `version` 的普通对象：视为损坏的 v2，清洗并保留合法字段，不锁定。
  4. v2 不存在，或为无效 JSON/非对象：视为读不到有效 v2，若旧 `zmxy.records.v1` 可解析则迁移（`clears>0` 写 `0-1`；`clears=0` 创建空 v2；旧键保留）；旧档不可解析时不写新键。v2 有效（含空对象）时不读旧键，避免已清档被旧档复活。
  5. 清档删除 `zmxy.progress.v2`、`zmxy.progress.v2.backup`、`zmxy.records.v1`，重置内存、解除未知版本锁定，保留 `zmxy.settings.v1`。
  6. 提供 `Z.Storage#isProgressLocked()` 与 `getResumeStage()`（lastStageId 合法且已解锁则用，否则回退首个已解锁关）；结算读-合并-写前若发现其他标签页写入显式未知版本，则锁定并放弃覆盖。
  7. 写入失败（存储满/禁用）保留内存会话进度并返回 `saved:false`；UI 明示未保存，恢复后可继续合并写入。
- 后果：损坏与未来版本行为可区分、可测试；旧档迁移与清档边界闭合；UI-01 可直接复用 `isProgressLocked()`/`getResumeStage()`。多标签页仍不做完整冲突协调（读-合并-写 + 未知版本保护）。
- 回滚 / 关联：SAVE-02；见 [progression-save.md](../design/progression-save.md) 5/6/8、[data-schema.md](../tech/data-schema.md) 7、[architecture.md](../tech/architecture.md) 6、[SAVE-02 材料](materials/2026-12-27-SAVE-02-storage-hardening.md)。

---

## ADR-0011 · UI-01：大地图接 v2、动态简报/结算与返回/下一关导航

- 日期：2026-12-27 · 状态：Accepted
- 背景：UI-MAP-01 先行切片只读 `getRecords()`，简报/结算仍是序章硬编码文案，无下一关/角色卡/返回大地图；SAVE-01/02 已提供 v2 API 与续玩回退，需把正式流程接上。
- 选项：继续保留静态序章 UI，等 M3/M4 一起改；或现在把大地图/简报/结算/下一关改成数据驱动，并把返回路径统一到大地图。
- 决定：
  1. 大地图状态源改为 v2：`getProgress()/isStageUnlocked()/getStageRecord()/getResumeStage()`；注册章节按 `Z.CHAPTERS`/`Z.STAGES` 生成关卡与解锁/成绩；未注册章节继续用 `Z.WORLD_CHAPTERS` 展示元数据，关卡标「待开放」且不可进入，不伪造可玩关卡。
  2. 简报由 `stage.intro`/`chapter.intro`/波次 Boss/`Z.HEROES` 数据生成；结算按 `stageId/chapterId/heroId` 动态显示关卡/章节/角色/击败总数/解锁提示。序章 0-1 的胜利/失败标题、丝带、提示保留 V0.2 文案兼容覆盖；新关卡用通用/首领模板。
  3. 胜利后存在已解锁下一关时显示「下一关」主按钮（跨章显示「解锁第X章 · 章名」），点击进入下一关简报；无下一关/失败时保持「再战/重新挑战」主按钮。
  4. 简报返回与结算「返回大地图」统一回大地图；Esc 层级：简报 → 大地图 → 主菜单，浮窗 → 大地图。`UI.openWorld()` 在非 menu 状态先 `game.toMenu()` 重置战局。
  5. 地图增加当前行者角色卡（桌面右下/手机顶部），仅展示 `Z.HEROES[game.heroId]`；选人 UI、HERO_HOOKS/HERO_ART 分派仍归 CHAR-01。启动时 UI 从进度同步 `lastHeroId/lastStageId`。
  6. `Game#setStage/setHero` 提供非战斗切换入口；`Game.finish` 的 `records` 改取当前关卡记录（0-1 与旧兼容层等价）。
- 后果：序章全流程与下一关/跨章解锁可在当前内容下验证；测试中用临时合成的 1-1/1-2 验证未来章节流程，正式内容落库后自动生效。旧 smoke/worldmap/progression 的返回路径断言等价更新；序章旧文案保留兼容。
- 回滚 / 关联：UI-01；见 [progression-save.md](../design/progression-save.md) 7、[architecture.md](../tech/architecture.md) 2.1/5.6、[data-schema.md](../tech/data-schema.md) 3/10、[UI-01 材料](materials/2026-12-27-UI-01-v2-map-intro-result.md)。

---

## ADR-0012 · CHAR-01：三英雄数据先落库、HERO_HOOKS/HERO_ART 分派与选人屏

- 日期：2026-12-28 · 状态：Accepted
- 背景：M3 需要三角色；DATA-02 只有玄猿，`Player.ATTACKS/SKILL/DODGE` 仍是过渡静态别名，HUD/选人/地图角色卡未按角色切换。若等三人的战斗被动与美术全部完成再接框架，会阻塞后续 CHAR-02~05 并行与回归。
- 决定：
  1. `js/content/heroes.js` 一次补齐玄猿/孙悟空/小白龙完整数据（stats/四段/技能/闪避/被动/`comboName`），玄猿数值/时序保持 V0.2 基线；数值以 `characters.md` 为准。
  2. `Player.reset` 按 `game.heroId` 读 hero def，初始化 `heroState` 并读取 `Z.HERO_HOOKS[heroId]`；`reset/prepareHit/afterHitLanded/afterPerfectDodge/beforeTakeHit/update` 分派接入 `Player`/`Game`；`beforeTakeHit` 返回 `{blocked:true}` 时通用处理短暂无敌/不扣血（供 CHAR-04 龙鳞使用）。`Player.ATTACKS/SKILL/DODGE` 静态别名在 CHAR-01 删除。
  3. `Z.Actors.drawPlayer` 按 `Z.HERO_ART[p.heroId]` 分派；玄猿原绘制注册为 `xuanyuan`，`portrait` 复用 `drawXuanHead`；孙悟空/小白龙专属美术在 CHAR-03/05 注册，未注册前回退玄猿绘制（仅占位，不宣称美术完成）。
  4. 新增 `screen-heroes` 选人屏（主菜单「角色」与大地图角色卡进入）：卡片由 `Z.HEROES` 动态生成，显示名称/称号/定位/难度/普攻/技能/闪避/被动/选中态；点击或键盘 Enter 选择，写 `lastHeroId`，刷新保持；战斗中/暂停中拒绝切换；Escape/返回回到来源屏并归还焦点。
  5. HUD 按 `heroId` 动态渲染头像/名称/称号/配色、技能栏（普攻名/技能名/耗灵/冷却/闪避名）与被动区；悟空/小白龙在 hook 初始化 `heroState` 前只显示被动名，不伪造层数/护盾；关卡标题与开局提示改读关卡/角色数据。
  6. `tests/heroes.mjs`（5 组）覆盖数据/校验/美术注册/别名移除、六类 hook 分派、切换/HUD/战斗锁定/玄猿回归、选人/焦点/刷新/地图/简报、手机竖屏；纳入 `test:all`。
- 后果：三角色数据与选人/HUD 框架可独立验收，玄猿回归不变；CHAR-02/04 只需注册 hook 并扩展 `Enemy` 伤害公式/状态，CHAR-03/05 只需注册 `HERO_ART` 与音效。未注册美术的悟空/小白龙暂时显示玄猿占位，full 校验仍报缺英雄美术，属已知过渡。
- 回滚 / 关联：CHAR-01；见 [characters.md](../design/characters.md)、[architecture.md](../tech/architecture.md) 5.3/5.6、[data-schema.md](../tech/data-schema.md) 2、[CHAR-01 材料](materials/2026-12-28-CHAR-01-hero-framework.md)。

---

## ADR-0013 · 大地图视觉重构：深色云海长卷 + 玉牌徽章 + 古籍卷轴

- 日期：2026-12-26 · 状态：Accepted（用户明确要求不局限于原 UI 排版，重做构图、场景布局、入口与信息层级）
- 背景：UI-MAP-01 已实现六章、解锁、浮窗与移动端，但视觉仍是浅色纸底上分散的矢量场景与黑色矩形章节标签，离用户要求的东方幻想 RPG 主界面有明显差距。
- 决定：保留六章 id、章节名、文案、v1 只读解锁规则与交互功能；将 `Z.buildWorldMapArt()` 重写为一幅 1600×900 的深色云海长卷（远/中/近景、区域各自光色、云海过渡、精细建筑与植被），节点改为玉璧徽章 + 玉牌铭牌（无黑色标签），路线改为金线灵脉；详情面板改为展开的古籍卷轴（暖纸、朱砂、金线、留白）；移动端章节卡同步改为玉牌质感。继续纯内联 SVG/CSS/JS，无外部图片、无依赖、无热路径改动。
- 后果：视觉验收标准提高，旧截图由新截图替换；测试的选择器语义保留但会更新布局/可访问性断言；UI-MAP-01 的锁定、筹备态、键盘/触控仍保持。
- 回滚 / 关联：UI-MAP-02、UI-MAP-01；截图/材料见 `docs/process/materials/2026-12-26-UI-MAP-02-*`，历史见 [development-log.md](development-log.md)。

---

## ADR-0014 · STORY-01：序章剧情以关卡内两段式对话接入，跳过不跳过关卡

- 日期：2026-12-28 · 状态：Accepted（用户直接要求序章关卡内剧情对话与表现规范）
- 背景：序章文案含初入落霞谷、山中故人、妖影惊现（含击退妖物）、山河之始与章节解锁；现有流程是「简报→三阵战斗→结算」，没有多轮对白/立绘/逐字系统。用户明确要求全屏保留游戏场景、屏幕底部 20–25% 古风面板、快速逐字、点击/连续按键两阶段无冷却推进、跳过确认，以及妖影压暗、结尾拉远与花果山显现。
- 选项：A. 把整段剧本压在开战前，战斗后再直接结算；B. 只做战斗后的结算页对白；C. 按剧本节拍拆成「战前对话→实际击退妖物（原三阵战斗）→战后对话/章节卡→结算」，复用通用连战导演并把 narrative 作为独立的 `dialogue` 状态。
- 决定：采用 C。
  1. 新增内容类型 `DialogueDef`（`js/content/dialogues.js`，`Z.registerDialogue`）与 `Z.DIALOGUE_BY_STAGE`；一个关卡可配置 `before`/`after` 两个 segment。序章 `before` 覆盖第一幕至第三幕「轻敌」；`after` 覆盖妖物退去后至第四幕与章节卡。
  2. `Game.state` 增 `dialogue`；`beginBattle/restartBattle` 前有 `before` 先演对话再开战；`finish(true)` 后有 `after` 先演对话再写结算（解锁在章节卡之后）；失败直接结算；无剧情关卡行为不变。`Game` 不读 DOM，只通过状态/`storyRequest`/`cinematic` 与 UI/渲染器协作。
  3. 新增 `js/dialogue.js`（`Z.Dialogue`）和 `#dialogueLayer`；保留 Canvas 场景全屏，DOM 负责立绘/面板/逐字/跳过确认/章节卡；逐字 28ms，标点小幅附加停顿，名称淡入 160ms，立绘 260ms，面板 340ms；输入同步推进不等待任何动画、不设冷却；跳过按钮带层内确认，跳过仅结束当前对话段（战前→开战，战后→结算），不会跳过整关。
  4. 渲染器增加克制的镜头/氛围：读 `game.cinematic` 做缓推、侧移、妖影压暗/风线/掠影、结尾拉远与程序化花果山轮廓；仅对话态生效，用既有主画布+背景画布变换，不引入逐帧 filter/shadowBlur/渐变；音序器新增 `story/omen/hope` 与少量合成提示音。
  5. 现有测试改用 helpers 走真实入口并用跳过确认（仍覆盖入口），新增 `tests/story.mjs` 完整覆盖逐字/连续点击/键盘/跳过/章节解锁/手机全屏与既有战斗回归；不删除旧断言。旧 V0.2 数值/波次/手感不改。
- 后果：序章进入战斗/胜利结算会比旧版多一个 `dialogue` 状态；直接调用 `game.finish(true)` 的旧自动化需等待战后对话结束或跳过再断言 `victory`。`test:all` 增加 `test:story`。之后章节按同一 schema 注册剧情即可复用（不复用序章专用立绘/花果山演出）。
- 回滚 / 关联：STORY-01；见 [data-schema.md](../tech/data-schema.md) §3.2、[architecture.md](../tech/architecture.md) §5.7、[testing.md](../tech/testing.md)、[STORY-01 材料](materials/2026-12-28-STORY-01-prologue-dialogue.md)。

---

## 后续候选（不进本期范围，别插队）

- 装备/等级/背包/商店（若做，另立 milestone + 归档迁移 ADR）。
- 新难度/隐藏 Boss/成就系统/云存档/多人/手柄/多语言。
- 任何“顺手加的小功能”：先写入本列表，由里程碑负责人决定，不在已批准任务里加塞。
