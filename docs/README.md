# 《造梦西游》开发文档入口

> 最后更新：2026-12-31
> 进度：**M0 文档完成；M1 性能优化完成；M2 内容地基完成（v0.3.0）；M4 第一章 CH1-01~05 完成（已推送 `origin/main`）；M3 三角色 CHAR-01~05 与 QLT-02 验收完成（已推送 `origin/main` `1c7c0f0`）；M5 CH2-01 第二章数据/文案切片完成并已推送 `origin/main` `a66c7d2`；CH2-02 三星道童/观星灵鹤/镇洞石狮正式 AI/美术/预警完成并已推送 `origin/main` `afe39c4`；CH2-03 哪吒 3 阶段 Boss 完成并已推送 `origin/main` `859f6e7`；CH2-04 星雾松月背景与配乐完成并已推送 `origin/main` `07b016e`；CH2-05 第二章内容/通关/移动/性能测试与记录完成并已推送 `origin/main` `5266472`（代码/测试 `0b37566`；M5 斜月三星洞收口）；CH3-01 第三章天庭数据/文案切片完成并已推送 `origin/main` `226dc12`（代码/测试 `abe066b`；3-1 可进、3-2/3-3 顺序解锁）；CH3-02 南天兵/御剑仙官/金甲天将正式 AI、预警、飞剑弹道与专属美术完成并已推送 `origin/main` `af87d84`（代码/测试 `e0164ca`）；STORY-01 序章关卡内剧情对话与立绘遮挡修复完成并已推送 `origin/main` `8631d09`**。`npm run test:all`（2026-12-31 CH3-02 后）：桌面 19/19、内容 7/7、进度 11/11、剧情 14/14、角色 11/11、章节 23/23、大地图 10/10、手机 6/6、第一章移动 1/1、序章通关 3/3、第一章通关 2/2、第二章移动 1/1、第二章通关 3/3；`test:perf` 本轮未重跑（性能验收留 CH3-05）；M1 最终统一组 p95 16.8ms 与 CH1-05/QLT-02 残余风险记录保留在 performance.md；下一步 **M6 CH3-03 王灵官三阶段 Boss**。当前可进关：序章 0-1（含战前/战后剧情对话与章节卡）、第一章 1-1/1-2、第二章 2-1/2-2/2-3、第三章 3-1 南天门/3-2 通明殿/3-3 灵霄殿外（CH3-01 数据/文案 + CH3-02 南天兵/御剑仙官/金甲天将正式 AI/美术；3-2/3-3 顺序解锁；王灵官正式 Boss 与主题待 CH3-03/04）；第二章敌人、哪吒 Boss、星雾松月背景/96·126 配乐与 CH2-05 自动通关/移动端/性能验收均已完成；第一章正式小怪/Boss、花果山背景与主题配乐已接入；三英雄斗势/潮湿/龙鳞与专属美术音效均已实现。
> **开工前必读 [AGENTS.md](../AGENTS.md)**：每一步完成必须同步进度，下载/缓存只放 D 盘。日常只看 [status.md](plans/status.md) + [最新日志](process/development-log.md) 就够；不必通读全部设计。

## 文档地图（按需查，不必全读）

| 目的 | 文档 |
| --- | --- |
| 进度 / 接手 | [plans/status.md](plans/status.md) · [process/development-log.md](process/development-log.md) |
| 总计划与任务卡 | [plans/v1.0-master-plan.md](plans/v1.0-master-plan.md) |
| 游戏设计总纲（精简） | [GDD.md](GDD.md) |
| 角色数值/技能/被动 | [design/characters.md](design/characters.md) |
| 六章十五关、敌人与 Boss | [design/chapters.md](design/chapters.md) |
| 进度/存档/设置 | [design/progression-save.md](design/progression-save.md) |
| 架构改造与接口 | [tech/architecture.md](tech/architecture.md) |
| 数据字段与校验 | [tech/data-schema.md](tech/data-schema.md) |
| 性能测量/结论/红线 | [tech/performance.md](tech/performance.md) |
| 测试命令/验收矩阵 | [tech/testing.md](tech/testing.md) |
| 协作流程/模板 | [process/README.md](process/README.md) |
| 决策记录（ADR） | [process/decisions.md](process/decisions.md) |
| 实测/试玩原始材料 | [process/materials/](process/materials/) |

- V0.2 的实机截图在 [screenshots/](screenshots/)；入口/操作说明以根 [README.md](../README.md) 为准。
- 六章大地图「山河问心图」（UI-MAP-01 先行切片 + UI-MAP-02 视觉重构，2026-12-26）：实现说明与截图见 [chapters.md §11](design/chapters.md) 与 [UI-MAP-02 材料](process/materials/2026-12-26-UI-MAP-02-world-map.md)（旧版见 [UI-MAP-01 材料](process/materials/2026-12-26-UI-MAP-01-world-map.md)）。
- 序章关卡内剧情对话（STORY-01，2026-12-28）：剧本/立绘/逐字/跳过确认/章节卡/对话镜头与手机全屏见 [STORY-01 材料](process/materials/2026-12-28-STORY-01-prologue-dialogue.md)、[data-schema.md §3.2](tech/data-schema.md)、[architecture.md §5.7](tech/architecture.md)。
- 历史流水都在 [development-log.md](process/development-log.md)；已完成的旧审计/模板已合并进本文件集，不单独保留。

## 文档精简约定（2026-12-26 DOC-06）

- **一个主题一个来源**：进度只认 `status.md`；历史在日志；决策在 ADR；数值只认测试与数据文件；其他处链接它，不复制内容。
- 不为一次性报告、重复模板、过时审计新建文件；结论并入 performance/testing/decisions/日志即可。模板统一放 [process/README.md](process/README.md) 第 6 节。
- 写新内容前先问“能否并入现有文档”。新增文档的条件是长期可复用、职责独立。
- 设计/技术文档是意图，数据是数值唯一真相，测试是事实；冲突时先改文档/数据再改代码，改 schema/API/结构要加 ADR。
- 未实测不写“已优化/已通过”；`review` 不算完成。提交/任务 ID 规则见 AGENTS.md 与 process README。
- 设计细节（角色/章节/schema/架构）保留完整，因为直接指导后续 M2–M8；流程与索引做精简。

## 怎么开始一项任务

1. 读 AGENTS.md；在 [status.md](plans/status.md) 找依赖已满足的 `todo`，读 master-plan 任务卡 + 相关设计/ADR/schema。
2. 状态改 `doing`、填负责人/分支；行为改变先写/改测试。
3. 实现→测试（桌面/手机，性能相关加 `test:perf`）→ 手工验收 → 更新 status → 顶部追加日志 → 材料进 `process/materials/` → 同步设计/schema/性能表。
4. 完成条件：任务卡验收全过、旧测试等价迁移且全过、文档/材料齐全、无外部依赖、D 盘落文件。
5. 做不完：写“交接模板”（process README 第 6 节），状态 `doing`/`blocked`；未提交要写明。

## 里程碑

`M0 文档` → **`M1 性能`（完成）** → **`M2 内容地基/存档/大地图`（完成）** → **`M3 三角色`（完成：CHAR-01~05 + QLT-02）** → **`M4 花果山`（完成：CH1-01~05）** → **`M5 斜月三星洞`（完成：CH2-01~05；CH2-05 已推送 `origin/main` `5266472`）** → **`M6 天庭`（进行中：CH3-01 已推送 `origin/main` `226dc12`、CH3-02 已推送 `origin/main` `af87d84`；下一步 CH3-03）** → `M7 灵山` → `M8 玉虚宫` → `M9 v1.0 发布`。DATA-01~04、SAVE-01/02、UI-MAP-01/02、UI-01、QLT-01/02、CHAR-01~05、**CH1-01~05 花果山数据/文案/正式小怪/巨灵神 Boss/主题背景与配乐/自动通关与测试**、**CH2-01 第二章章节/关卡/波次/敌人数值与文案**、**CH2-02 三星道童/观星灵鹤/镇洞石狮正式 AI/预警/弹道/美术**、**CH2-03 哪吒三阶段 Boss**、**CH2-04 斜月三星洞星雾松月背景与 96/126 配乐**、**CH2-05 第二章自动通关/移动端/性能测试与记录**、**CH3-02 南天兵/御剑仙官/金甲天将正式 AI/预警/弹道/专属美术**、**STORY-01 序章关卡内剧情对话与立绘遮挡修复**已完成（`npm run test:all`：19/7/11/14/11/23/10/6/1/3/2/1/3；A/E-nezha p95 均 16.7ms）；下一步 **M6 CH3-03 王灵官三阶段 Boss**。M1 最终统一组 A/B/C-menu/C-battle p95 16.8ms 的记录保留在 performance.md；CH1-05 性能复测 p95 33.4ms 残余风险见 [CH1-05 材料](process/materials/2026-12-28-CH1-05-testing.md)；CHAR-03 D-wukong 复测 p95 33.4ms 见 [CHAR-03 材料](process/materials/2026-12-28-CHAR-03-wukong-art-audio.md)；CHAR-04/05 D-bailong 复测 p95 16.8ms 见 [CHAR-05 材料](process/materials/2026-12-29-CHAR-05-bailong-art-audio.md)；QLT-02 统一性能残余风险见 [QLT-02 材料](process/materials/2026-12-29-QLT-02-three-heroes.md)；CH2-01 材料见 [CH2-01 材料](process/materials/2026-12-29-CH2-01-xianyue-data.md)；STORY-01 材料见 [STORY-01 材料](process/materials/2026-12-28-STORY-01-prologue-dialogue.md)。

## 变更记录

- 2026-12-25：建立文档集；AGENTS 硬性要求（进度同步、D 盘下载）；PERF-01 基线、PERF-02~04 实现与材料。
- 2026-12-26：DOC-06 精简——删除独立模板目录（并入 process README）与过时 v0.2 审计；压缩本索引、GDD、performance、testing 的重复叙述；链接/任务 ID 校验。
- 2026-12-26：PERF-05 完成——`hitstopScale` 1/.5/0 设置 + 即时缩放 + 持久化；smoke 19 项全部通过；详细/材料见 performance.md 与 materials。
- 2026-12-26：PERF-07（新增）去 HUD/敌/Boss 剩余逐帧 shadowBlur、火盆光晕缓存；A 复测 p50 16.7 / p95 33.3（首轮 17.0/49.9），C-battle 16.9/33.5；low 无额外帮助；仍未达 ≤20ms → review；下一步继续。
- 2026-12-26：PERF-08 HUD 静态层缓存 + 静态背景独立 canvas + 暗角贴图；最终 A 3×10s p50 16.7 / p95 16.8、C-battle 16.7/16.8；波动组 A 33.3、B/high 33.4 → review；下一步 PERF-06。
- 2026-12-26：PERF-06 验收通过：最终统一组 A/B/C p95 16.8ms、无 >50ms、longtask 0；A high 16.9ms；A 相对基线 −98.4%；旧测试 19/19、6/6、1/1；手工证据归档 → M1 收口，下一 M2 DATA-01。
- 2026-12-26：DATA-01 完成：`js/content/registry.js` 注册表/派生索引、分阶段 `validateContent`（默认/full）、boot 失败提示、`tests/content.mjs` 5 组；`test:content` 5/5，旧回归 19/19、6/6、1/1；下一步 DATA-02。
- 2026-12-26：DATA-02 完成：`js/content/heroes.js` 注册玄猿（stats/四段/流火棍/踏云步）；`Player.reset` 按 `game.heroId` 读 hero def，静态别名过渡；content 测试 6/6，旧回归 19/19、6/6、1/1（46.4s）；下一步 DATA-03。
- 2026-12-26：UI-MAP-01 六章大地图先行切片完成并与 DATA-01/02 合并——主菜单→山河问心图，六章一屏/五段道路/精修 SVG 地貌（重点三星洞），章节旧志浮窗与封存层级，v1 只读解锁（0-1 通关→第一章解锁，关卡待开放），手机竖/横屏与键盘/读屏；新增 6 项 worldmap 测试；下一步 DATA-03。
- 2026-12-26：DATA-03 完成：`js/content/enemies.js`/`chapters.js`/`themes.js`；序章三阵/回息/横幅/`chiyan`；`Game` 通用导演读 `stage.waves`（`wave|boss|intermission|clear` + waveIndex），旧 `_spawnBoss` 删除；content 7/7、大地图 6/6、旧回归 19/19、6/6、1/1；下一步 DATA-04。
- 2026-12-26：DATA-04 完成：`js/bossbase.js` 抽 `BossEnemyBase`；`js/bosses/chiyan.js` 迁 `ChiyanBoss` 状态机；`js/enemies.js` 移除 BossEnemy；content 7/7、大地图 6/6、旧回归 19/19、6/6、1/1（51.3s）；下一步 SAVE-01。
- 2026-12-26：SAVE-01 完成：`Z.Storage` 进度 v2 API（读/写/合并/解锁推导/最后角色关卡/基础旧档迁移/兼容层）、`Game.finish` 接 `submitStageResult`；新增 `tests/progression.mjs` 4 组、`test:progression`；progression 4/4、content 7/7、大地图 6/6、旧回归 19/19、6/6、1/1（47.9s）；下一步 SAVE-02。
- 2026-12-27：SAVE-02 完成：`Z.Storage` 未知版本锁定/损坏回退旧档/原型键拒绝/`isProgressLocked`/`getResumeStage`/并发快照保护；设置/结算未知版本与写入失败提示、清档文案改本地进度；`Game.finish` 容错、`Game.update` 返回步数修复输入丢失；`tests/progression.mjs` 11 组（第 8 节 1–12 + 80 组 fuzz + 存储不可用/写入失败）；移动端触控时序稳定化（基线对比确认非回归）；progression 11/11、content 7/7、旧回归 19/19、6/6、6/6、1/1（51.3s、甲、连击 34、承伤 20）；下一步 UI-01。
- 2026-12-27：UI-01 完成：大地图接 v2（解锁/记录/续玩回退/最佳成绩/角色卡）、动态简报/结算、下一关/跨章解锁、返回大地图与 Esc 层级；`tests/worldmap.mjs` 8 组（含合成 1-1/1-2 验证下一关），smoke/progression/mobile 导航断言等价更新；progression 11/11、content 7/7、旧回归 19/19、大地图 8/8、手机 6/6、通关 1/1（46.6s、甲、连击 39、承伤 0）；下一步 QLT-01。
- 2026-12-27：QLT-01 完成：`test:all` 纳入 content/progression；旧测试主流程迁 `submitStageResult/getStageRecord`（worldmap seedRecord 改 v2 API，兼容层断言保留）；统一回归 19/7/11/8/6/1（51.7s、甲、连击 19、承伤 10）；M2 内容地基收口；下一步 M3 CHAR-01。
- 2026-12-28：CHAR-01 完成：三英雄数据、HERO_HOOKS/HERO_ART 分派、移除静态别名、screen-heroes 三卡选人/持久化/焦点/移动端、HUD 动态化与被动区；`tests/heroes.mjs` 5 组纳入 `test:all`；统一回归 19/7/11/5/8/6/1（47.3s、甲、连击 31、承伤 15）；下一步 CHAR-02。
- 2026-12-28：CH1-01 先行切片完成（用户指定先做新地图）：`huaguoshan` 章节 + `1-1/1-2` 数据/文案/波次；shijiahou/lingtaojing/juling 数据与 `huaguoshan` 主题占位；`artId` 回退让 1-1/1-2 可进关占位，正式 AI/美术/主题留 CH1-02~04；`test:all` 19/7/11/5/8/6/1（46.5s）；下一步 CH1-02。
- 2026-12-28：CH1-02 工作区完成（**未提交，等待用户指令**）：`js/chapters/huaguoshan.js` 石甲猴/灵桃精正式 AI、专属美术与预警；`peachPit` 弹道；`content/enemies.js` 去占位；`tests/chapters.mjs` 3 组纳入 `test:all`；`test:all` 19/7/11/5/3/8/6/1（47.2s）；下一步 CH1-03。
- 2026-12-28：CH1-03 完成（已推送 `origin/main` `15c03cc`）：`js/bosses/juling.js` 巨灵神 4 招式/2 阶段/≤50% 转场；`js/chapters/huaguoshan.js` 专属美术/预警；`Game.onBossPhase` 泛化、`content/enemies.js` juling 去占位；`tests/chapters.mjs` 扩为 6 组；回归 19/7/11/5/6/8/6/1（50.0s、甲、连击 34、承伤 10）；下一步 CH1-04。
- 2026-12-28：CH1-04 完成（已推送 `origin/main` `15c03cc`）：`content/themes.js` 花果山 palette/music；`js/backdrop.js` 朝霞/水帘/桃林/石阶/桃花瓣背景；`Renderer` 主题切换重建背景；`Game` themeId/stageThemeId + `Audio` setTheme/_patternFor；`tests/chapters.mjs` 7 组；回归 19/7/11/5/7/8/6/1（47.5s、甲、连击 31、承伤 15）；下一步 CH1-05。
- 2026-12-28：CH1-05 完成并推送（`origin/main` `15c03cc`）：第一章自动通关（合并后 1-1 29.3s/甲/10 杀、1-2 26.9s/乙/1 杀）、第一章手机端 1/1、性能复测原始 JSON/截图；合并 origin/main UI-MAP-02 后最终回归 19/7/11/5/7/8/6/1/1/2（序章通关 50.8s/甲/连击 34/承伤 10）；M4 第一章功能完成、性能复测残余风险记录；下一步 CHAR-02。
- 2026-12-28：CHAR-02 完成并推送（`origin/main` `efafd04`）：孙悟空斗势/千钧一棒钩子、统一伤害公式 `flat/extraMul/wetMul`、HUD pips 接真实状态；`tests/heroes.mjs` 7 组；回归 19/7/11/7/7/8/6/1/1/2（序章 50.7s/甲/连击 34/承伤 10；1-1 28.3s/甲/10 杀、1-2 26.8s/乙/1 杀）；下一步 CHAR-03。
- 2026-12-28：CHAR-03 完成并推送（`origin/main` `8879780`）：孙悟空程序化美术/音效/选人卡头像、D-wukong 性能场景；`tests/heroes.mjs` 8 组；回归 19/7/11/8/7/8/6/1/1/2（序章 50.0s/甲/连击 34/承伤 10；1-1 32.9s/甲/10 杀、1-2 27.0s/乙/1 杀）；D-wukong p95 33.4ms；下一步 CHAR-04。
- 2026-12-29：CHAR-04 完成并推送（`origin/main` `9146dae`）：小白龙潮湿/龙鳞钩子、`Enemy.wetTime/moveSpeed`、`Renderer._drawWetStatus`、龙鳞/潮湿音效；`tests/heroes.mjs` 10 组；回归 19/7/11/10/7/8/6/1/1/2（序章 47.4s/甲/连击 31/承伤 15；1-1 30.5s/甲/10 杀、1-2 27.3s/乙/1 杀）；D-bailong p95 16.8ms；下一步 CHAR-05。
- 2026-12-29：CHAR-05 完成并推送（`origin/main` `3a0570a`）：小白龙程序化美术/音效/选人卡头像、真实美术 D-bailong 复测；`tests/heroes.mjs` 11 组；回归 19/7/11/11/7/8/6/1/1/2（序章 49.2s/甲/连击 27/承伤 10；1-1 30.1s/甲/10 杀、1-2 29.1s/乙/1 杀）；D-bailong p95 16.8ms；下一步 QLT-02。
- 2026-12-29：QLT-02 完成并推送（`origin/main` `1c7c0f0`）：三角色序章自动通关 3/3、手机/焦点三角色、统一性能复测与试玩记录；回归 19/7/11/11/7/8/6/1/3/2（玄猿 48.1s/甲、悟空 34.9s/甲、小白龙 48.3s/甲；1-1 27.9s/甲/10 杀、1-2 26.9s/乙/1 杀）；性能残余风险记录；下一步 CH2-01。
- 2026-12-29：CH2-01 完成并推送（`origin/main` `a66c7d2`）：`xianyue` 第二章与 2-1/2-2/2-3 波次/文案、四敌人与主题占位；`tests/content.mjs` 补第二章断言、`tests/worldmap.mjs` 扩为 9 组；回归 19/7/11/11/7/9/6/1/3/2；正式敌人/哪吒 Boss/主题背景与配乐留 CH2-02~04；下一步 CH2-02。
- 2026-12-29：CH2-02 完成并推送（`origin/main` `afe39c4`）：新增 `js/chapters/xianyue.js` 三类敌人正式 AI/预警/美术；`starFeather` 弹道；`tests/chapters.mjs` 扩为 12 组；回归 19/7/11/11/12/9/6/1/3/2；下一步 CH2-03。
- 2026-12-30：CH2-03 完成并推送（`origin/main` `859f6e7`）：哪吒三阶段 Boss `NezhaBoss`、专属三头六臂/业火红莲美术与预警、火区 DoT 与乾坤圈弹道；`tests/chapters.mjs` 扩为 17 组；回归 19/7/11/11/17/9/6/1/3/2；下一步 CH2-04。
- 2026-12-30：CH2-04 完成（**本地提交，不推送 GitHub**）：`xianyue` 星雾松月背景（弯月三星/星河/松海/三重檐三星殿/石阶/18 星屑）与 battle 96 / boss 126 配乐；`tests/chapters.mjs` 扩为 18 组；回归 19/7/11/11/18/9/6/1/3/2；下一步 CH2-05。
- 2026-12-31：拉取 `origin/main` 至 `07b016e`（含 CHAR-03~05、QLT-02、CH2-01~04），与本地 STORY-01 合并；代码/测试按“保留三角色/第二章新功能 + STORY-01 剧情流程”解决冲突，文档以远端最新为基补回 STORY-01 记录；`test:all` 19/7/11/14/11/18/9/6/1/3/2 通过；随后按用户指令推送 `07b016e..8631d09` 到 `origin/main`（未强推），工作区干净；下一步 CH2-05。
- 2026-12-31：CH2-05 完成并推送（`origin/main` `5266472`；代码/测试 `0b37566`）：新增第二章自动通关 3 组、手机端 1 组与 `E-nezha` 性能场景；`test:all` 19/7/11/14/11/18/9/6/1/3/2/1/3 通过，第二章自动通关另复跑 2 次均 3/3；A/E-nezha 各 3 轮 p95 均 16.7ms、>50ms 0、longtask 0；M5 斜月三星洞收口，下一步 CH3-01。
- 2026-12-31：CH3-02 完成并推送（`origin/main` `af87d84`；代码/测试 `e0164ca`）：新增 `js/chapters/tianting.js`（南天兵/御剑仙官/金甲天将正式 AI/预警/飞剑弹道/专属美术）、`flyingSword` 弹道渲染、三敌去占位；`tests/chapters.mjs` 扩为 23 组（新增 5 组），`test:all` 19/7/11/14/11/23/10/6/1/3/2/1/3 通过；下一步 CH3-03。
- 2026-12-31：CH3-01 完成并推送（`origin/main` `226dc12`；代码/测试 `abe066b`）：注册 `tianting` 章节与 3-1/3-2/3-3 波次文案、四敌人 `nantian_bing/yujian_xianguan/jinjia_tianjiang/wanglingguan` 与 `tianting` 主题占位；`tests/content.mjs` 计数 4 章/9 关/15 敌/4 主题并补断言，`tests/worldmap.mjs` 扩为 10 组（2-3 首通→天庭解锁/3-1 可进/3-2 简报）；`test:all` 19/7/11/14/11/18/10/6/1/3/2/1/3 通过；下一步 CH3-02。
