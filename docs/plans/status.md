# 进度看板（唯一进度真相）

> 最后更新：2026-12-31（拉取 `origin/main` 至 `07b016e`：CHAR-03~05、QLT-02、CH2-01~04 已并入；本地 STORY-01 序章剧情对话与立绘遮挡修复已合入并推送 `origin/main` `8631d09`；下一项 CH2-05）
> 状态图例：`todo` 未开始 · `doing` 进行中 · `review` 待验收 · `done` 完成 · `blocked` 阻塞（必须写阻塞条件）
> 任务详细定义/验收在 [v1.0-master-plan.md](v1.0-master-plan.md)；流程见 [../process/README.md](../process/README.md)。
> **更新规则**：认领时改 `doing` 并填负责人/分支；完成时改 `done` 并附验证命令/材料链接；阻塞时写阻塞条件、卡点与解除条件；同时追加 [../process/development-log.md](../process/development-log.md)。不要在本表删除任务——废弃任务标 `blocked`/备注原因并在 decisions 记录。

## 当前焦点

- **M0 文档基线：完成**（2026-12-25）；commit `7d22680`
- **M1 性能优化：完成（v0.2.1）**（2026-12-26 PERF-06 验收）。最终统一组 **A / B / C-menu / C-battle p95 均 16.8ms**、无 >50ms 帧、longtask 0；A `quality=high` p95 16.9ms；A 相对基线 p95 1028.29→16.8ms（−98.4%）；旧测试 19/19、6/6、1/1 通过；手工闪白/顿帧/震动/音效证据已归档。材料：[PERF-06 验收](../process/materials/2026-12-26-PERF-06-acceptance.md)。
- **残余风险**：后台负载/调度下重复组仍偶发 A/B p95 33.3–33.5ms；不保证每次复测都 60fps。后续 M2 起按 [performance.md](../tech/performance.md) 红线做性能回归。
- **M2 内容地基：进行中**。**DATA-01 完成**（2026-12-26）：`js/content/registry.js` 注册表/派生索引、分阶段 `Z.validateContent()`、`Z.resetContent()`、`main.boot()` 校验失败 bootNotice、`tests/content.mjs`（现 7 组）。材料：[DATA-01](../process/materials/2026-12-26-DATA-01-registry.md)。
- **DATA-02 完成**（2026-12-26）：`js/content/heroes.js` 注册玄猿 stats/四段/流火棍/踏云步；`Player.reset` 按 `game.heroId` 读 hero def；`Player.ATTACKS/SKILL/DODGE` 过渡别名；V0.2 数值/时序不变；`test:content` 6/6、旧回归 19/19、6/6、1/1（46.4s）。材料：[DATA-02](../process/materials/2026-12-26-DATA-02-xuanyuan-data.md)。
- **UI-MAP-01 六章大地图先行切片：done（2026-12-26）**：主菜单→「山河问心图」；六章一屏 + 五段道路 + 精修内联 SVG 地貌（重点三星洞）；旧志/地貌/人物浮窗、未解锁问号封存、序章通关→第一章解锁并显示「试炼筹备中」。只读 `zmxy.records.v1`，仅 0-1 可进入旧简报；UI-01 已完成接 v2、角色卡、动态简报与下一关。已与 DATA-01/02 合并，见 [材料](../process/materials/2026-12-26-UI-MAP-01-world-map.md)、ADR-0009。
- **UI-MAP-02 山河问心图视觉重构：done（2026-12-26）**：按用户要求重做构图/场景/入口/信息层级——深色云海东方幻想长卷、六章场景重绘（星汉斜月三星洞/天宫/金塔/雪宫等）、玉璧徽章+玉牌铭牌（取消黑色矩形标签）、细金线灵脉、古籍卷轴面板、手机通栏玉牌。保留世界观、章名、文案、解锁与键盘/触屏/读屏。已与 DATA-03、UI-01、QLT-01、CHAR-01 合并；最终回归 19/7/11/5/8/6/1（48.9s、甲；已含 CH1-01）。见 [材料](../process/materials/2026-12-26-UI-MAP-02-world-map.md)、ADR-0013。
- **DATA-03 完成**（2026-12-26）：`js/content/enemies.js`（4 敌人 + `chiyan`）、`chapters.js`（0-1 三波/回息/横幅）、`themes.js`；`Game` 通用导演读 `stage.waves`（phase `wave|boss|intermission|clear` + `waveIndex` 0-based），旧 `_spawnBoss` 删除；旧 `boss` id 改 `chiyan`；旧断言等价迁移；`test:content` 7/7、旧回归 19/19、大地图 6/6、6/6、1/1（47.3s）。材料：[DATA-03](../process/materials/2026-12-26-DATA-03-chapters-director.md)。
- **DATA-04 完成**（2026-12-26）：`js/bossbase.js` 的 `BossEnemyBase`（阶段阈值/转场无敌/破绽/displayName/钩子）+ `js/bosses/chiyan.js` 的 `ChiyanBoss`；赤魇状态机原样迁移；`js/enemies.js` 移除 BossEnemy；`index.html` 顺序 `enemies → bossbase → bosses/chiyan`；`test:content` 7/7、旧回归 19/19、大地图 6/6、6/6、1/1（51.3s）。材料：[DATA-04](../process/materials/2026-12-26-DATA-04-boss-base.md)。
- **SAVE-01 完成**（2026-12-26）：`Z.Storage` 进度 v2 API（`getProgress/getStageRecord/isStageUnlocked/getNextStage/submitStageResult/setLastHero/setLastStage/resetProgress`）、读-合并-写、旧 records 基础迁移、`Game.finish` 接 `submitStageResult`；新增 `tests/progression.mjs` 4 组、`test:progression`；`test:content` 7/7、旧回归 19/19、大地图 6/6、6/6、1/1（47.9s）、progression 4/4。材料：[SAVE-01](../process/materials/2026-12-26-SAVE-01-progress-v2.md)。
- **SAVE-02 完成（2026-12-27）**：`Z.Storage` 加固（显式未知版本锁定不覆盖、缺失 version 按损坏 v2 清洗、损坏 v2 回退可解析旧档、旧档损坏不写新键、原型键拒绝、`isProgressLocked()`、`getResumeStage()`、并发快照未知版本保护）；`Game.finish` 标记 `saved/locked` 并容错，`Game.update` 返回步数修复慢帧/高刷新率输入丢失；设置/结算增加未知版本与写入失败提示，清档文案改为本地进度；`tests/progression.mjs` 扩为 11 组（第 8 节 1–12 + 80 组 fuzz + 存储不可用/写入失败）；`test:progression` 11/11、`test:content` 7/7、`test:all` 桌面 19/19、大地图 6/6、移动 6/6、自动通关 1/1（51.3s、甲、最高连击 34、承伤 20、命中 65、技能 8、拾取 2）。材料：[SAVE-02](../process/materials/2026-12-27-SAVE-02-storage-hardening.md)、ADR-0010。
- **UI-01 完成（2026-12-27）**：大地图接 v2 进度（`getProgress/isStageUnlocked/getStageRecord/getResumeStage`）、动态章节/关卡/最佳成绩与「待开放」诚实态；动态简报（`stage.intro`/章节/Boss/英雄数据）、动态结算（关卡/章节/角色/击败总数/解锁提示，序章保留 V0.2 文案兼容）、下一关与跨章「解锁第X章」、角色卡（桌面/手机）、简报/结算返回大地图与 Esc 逐层返回；`Game#setStage/setHero`、`Game.finish` 记录改当前关卡；`tests/worldmap.mjs` 扩为 8 组（含合成 1-1/1-2 验证下一关/跨章解锁）；smoke/progression/mobile 对应导航断言等价更新。验证：`test:progression` 11/11、`test:content` 7/7、`test:all` 桌面 19/19、大地图 8/8、移动 6/6、自动通关 1/1（46.6s、甲、连击 39、承伤 0、命中 63、技能 7、拾取 2）。材料：[UI-01](../process/materials/2026-12-27-UI-01-v2-map-intro-result.md)、ADR-0011。
- **QLT-01 完成（2026-12-27）**：`package.json` 的 `test:all` 纳入 `test:content`/`test:progression`；smoke/playthrough/worldmap/progression 主流程迁 `submitStageResult/getStageRecord`（worldmap 的 seedRecord 改 v2 API；兼容层断言保留在 progression 组 2/4/8）；`npm run test:all` 依次通过桌面 19/19、内容 7/7、进度 11/11、大地图 8/8、移动 6/6、自动通关 1/1（51.7s、甲、连击 19、承伤 10、命中 64、技能 8、拾取 4）；`node --check` 24 文件通过。材料：[QLT-01](../process/materials/2026-12-27-QLT-01-test-scripts.md)。**M2 内容地基（v0.3.0）全部任务收口。**
- **CHAR-01 完成（2026-12-28）**：`js/content/heroes.js` 补齐孙悟空/小白龙数据（玄猿 V0.2 不变）；`Player` 读 hero def、`heroState/heroHooks`、`HERO_HOOKS` 六类分派（reset/prepareHit/afterHitLanded/afterPerfectDodge/beforeTakeHit/update）、`beforeTakeHit` 通用格挡；`HERO_ART` 分派（玄猿原绘制注册，悟空/小白龙未注册前回退占位）；移除 `Player.ATTACKS/SKILL/DODGE` 静态别名；新增 `screen-heroes` 三卡选人（主菜单「角色」/大地图角色卡入口、键盘/触屏/Escape/焦点、`lastHeroId` 持久化、刷新保持、简报/地图同步）；HUD 按 heroId 动态名称/称号/配色/技能栏/被动区，提示与阶段名读数据；`tests/heroes.mjs` 5 组并纳入 `test:all`。验证：`npm run test:all` 桌面 19/19、内容 7/7、进度 11/11、角色 5/5、大地图 8/8、移动 6/6、自动通关 1/1（47.3s、甲、连击 31、承伤 15、命中 63、技能 8、拾取 3）；`node --check` 24 文件通过。材料：[CHAR-01](../process/materials/2026-12-28-CHAR-01-hero-framework.md)、ADR-0012。CHAR-02 已补斗势；潮湿/龙鳞与悟空/小白龙专属美术音效待 CHAR-03~05。
- **CHAR-02 完成（2026-12-28，已推送 `origin/main` `efafd04`）**：新增 `js/heroes/wukong.js` 注册 `Z.HERO_HOOKS.wukong`：斗势 0–3 层/8s/满层刷新、完美闪避 +1、第4段命中最多 +1、技能按命中前层数写 `hit.flat=8×层数` 与 `hit.extraMul=1+0.04×层数`、首次成功命中清层（多目标旧层数）、未命中不消耗、死亡/重置清零；`Player` 增 `attackSerial/skillSerial`；`Game.playerMeleeHit` 的 `hit` 增 `stage`；`Enemy.takeHit` 统一公式扩展 `flat/extraMul/wetMul`；`index.html` 加载 `js/heroes/wukong.js`；HUD 斗势 pips/计时条接真实 `heroState`。`tests/heroes.mjs` 扩为 7 组（C-WK-01~03、多目标/未命中/重置边界、HUD 绘制）。验证：`npm run test:heroes` 7/7；`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 7/7、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 1/1（50.7s、甲、连击 34、承伤 10、命中 64、技能 8、拾取 1）、第一章自动通关 2/2（1-1 28.3s/甲/10 杀、1-2 26.8s/乙/1 杀）**；`node --check` 通过。截图：斗势 3 pips 与千钧一棒 81 伤害。材料：[CHAR-02](../process/materials/2026-12-28-CHAR-02-wukong-doushi.md)。边界：专属美术/音效待 CHAR-03；潮湿/龙鳞待 CHAR-04；未重跑 `test:perf`。
- **CHAR-03 完成（2026-12-28，已推送 `origin/main` `8879780`）**：新增 `js/heroart-wukong.js` 注册 `HERO_ART.wukong`（全套姿态/残影/如意金箍棒/金箍翎羽/千钧一棒金白光效/HUD 头像/选人卡）；`index.html` 在 actors 后加载；`js/ui.js` 选人卡支持 canvas 头像（玄猿/悟空）；`js/audio.js` 增悟空专属棍击/命中/技能/闪避/完美闪避与 `doushiUp`/`doushiConsume`，`Player`/`Game` 透传 `heroId`；`js/heroes/wukong.js` 触发斗势提示音；`tests/heroes.mjs` 扩为 8 组（CHAR-03 美术/残影/头像/音效 + 选人卡 canvas 头像）；`tests/perf.mjs` 新增 `D-wukong` 场景。验证：`npm run test:heroes` **8/8**；`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 8/8、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 1/1（50.0s、甲、连击 34、承伤 10、命中 64、技能 8、拾取 1）、第一章自动通关 2/2（1-1 32.9s/甲/10 杀、1-2 27.0s/乙/1 杀）**；`node --check` 通过。性能：A/B p95 50.2/50.2、D-wukong 33.5；同窗口复测 A 50.0、D-wukong 33.4（>50ms 5、longtask 0、命中 52）；未复现 16.8ms 基线，未发现悟空美术额外退化。材料：[CHAR-03](../process/materials/2026-12-28-CHAR-03-wukong-art-audio.md)。边界：小白龙潮湿/龙鳞与专属美术音效待 CHAR-04/05；未做人工音频听感验收。
- **CHAR-04 完成（2026-12-29，已推送 `origin/main` `9146dae`）**：新增 `js/heroes/bailong.js` 注册 `Z.HERO_HOOKS.bailong`：技能命中后挂潮湿 4 秒（本次伤害之后）、潮湿目标 `moveSpeed×0.8`、受伤 `wetMul×1.08`、`Enemy._tick` 计时；龙鳞每场 1 层、格挡伤害/致死（无 hurt/承伤、不打断动作、0.35s 无敌、18s 充能、闪避不掉盾、重置回满、可循环破盾）。`Enemy` 增 `wetTime/moveSpeed`，`Renderer._drawWetStatus` 绘制水纹/水滴；`audio.js` 增 `longlinBreak/longlinReady/wetApply`；`tests/heroes.mjs` 扩为 10 组（C-BL-01~03）；`tests/perf.mjs` 增 `D-bailong`。验证：`npm run test:heroes` **10/10**；`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 10/10、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 1/1（47.4s、甲、连击 31、承伤 15、命中 63、技能 8、拾取 3）、第一章自动通关 2/2（1-1 30.5s/甲/10 杀、1-2 27.3s/乙/1 杀）**；`node --check` 通过。性能：A p95 33.5、D-bailong p95 16.8（>50ms 0、longtask 0、命中 48）；A 仍未复现统一 16.8ms 基线。材料：[CHAR-04](../process/materials/2026-12-29-CHAR-04-bailong-wet-longlin.md)。边界：小白龙专属美术/音效待 CHAR-05；当前模型/头像仍为玄猿占位。
- **CHAR-05 完成（2026-12-29，已推送 `origin/main` `3a0570a`）**：新增 `js/heroart-bailong.js` 注册 `HERO_ART.bailong`（全套姿态/残影/月白长发/龙角/青蓝长枪/潮生水浪/HUD 头像/选人卡）；`index.html` 在 actors 后加载；`js/audio.js` 增小白龙专属枪风/命中/潮生/游龙步/完美闪避音效；选人卡三张头像均接入程序化绘制；`tests/heroes.mjs` 扩为 11 组（CHAR-05 美术/残影/头像/音效 + 三张 canvas 头像）；`D-bailong` 使用真实小白龙美术复测。验证：`npm run test:heroes` **11/11**；`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 11/11、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 1/1（49.2s、甲、连击 27、承伤 10、命中 63、技能 8、拾取 2）、第一章自动通关 2/2（1-1 30.1s/甲/10 杀、1-2 29.1s/乙/1 杀）**；`node --check` 通过。性能：A p95 33.4、D-bailong p95 16.8（>50ms 0、longtask 0、命中 48）；A 仍未复现统一 16.8ms 基线。材料：[CHAR-05](../process/materials/2026-12-29-CHAR-05-bailong-art-audio.md)。边界：M3 三角色内容完成，待 QLT-02 统一回归/移动端/性能/试玩验收。
- **QLT-02 完成（2026-12-29，已推送 `origin/main` `1c7c0f0`）**：`tests/playthrough.mjs` 扩为三角色序章输入闭环自动通关（独立清档、`p.skill.cost` 动态技能判断；玄猿 48.1s/甲/连击 31/承伤 15；悟空 34.9s/甲/连击 31/承伤 0；小白龙 48.3s/甲/连击 46/承伤 0）；`tests/heroes.mjs` 手机组补选回玄猿并校验角色卡；`tests/mobile.mjs` 6/6、`tests/chapter1-mobile.mjs` 1/1；`tests/perf.mjs` A/B/D-wukong/D-bailong 统一复测（A p95 49.9、B 50.1、D-wukong 50.0、D-bailong 33.4；机器负载偏高，未达 M1 验收线，残余风险）；原始回归输出与材料归档。最终 `test:all`：**19/7/11/11/7/8/6/1/3/2**；`node --check` 通过。材料：[QLT-02](../process/materials/2026-12-29-QLT-02-three-heroes.md)。边界：M3 三角色内容与验收完成；性能残余风险保留；人工长时试玩/真机触控/音频听感未做。
- **CH1-01 先行切片完成（2026-12-28，用户指定先做新地图）**：`js/content/chapters.js` 注册 `huaguoshan`（order 1）与 `1-1 水帘洞外`/`1-2 花果山巅` 波次/文案；`js/content/enemies.js` 落 `shijiahou/lingtaojing/juling` 数据（数值按设计）；`themes.js` 注册 `huaguoshan` 调色板占位；`enemies.js` 增 `artId`，`enemyart/renderer` 按 `artId` 回退绘制，阵型/占位美术暂映射序章 `scout/archer/chiyan`。**可进关验证**：0-1 首通→1-1 可挑战→1-1 第一波石甲猴生成；1-2 生成 `juling` 900 血。正式敌人 AI/美术、巨灵神招式/美术、花果山背景/音乐仍待 **CH1-02~04**；剧情对话 UI 仍未实现（`chapter.intro`/`stage.intro` 已提供文案入口）。验证：`npm run test:all` 桌面 19/19、内容 7/7、进度 11/11、角色 5/5、大地图 8/8、移动 6/6、通关 1/1（46.5s、甲、连击 31、承伤 15）；`test:worldmap` 8/8。材料：[CH1-01](../process/materials/2026-12-28-CH1-01-huaguoshan-slice.md)。
- **CH1-02 完成（2026-12-28，已推送 `origin/main` `15c03cc`，含 `b25180f`）**：新增 `js/chapters/huaguoshan.js`：`ShijiahouEnemy`（chase→windup 0.42→attack 扇形 135/0.62、13 伤害/击退 200→recover 0.35）与 `LingtaojingEnemy`（蓄力 0.55、两枚 `peachPit` 间隔 0.14、420 速、12 半径、9 伤害/击退 120、recover 0.40）；专属程序化美术与 `telegraph`（楔形/虚线瞄准），注册 `Z.ENEMY_CLASSES/Z.ENEMY_ART`；`content/enemies.js` 的 `shijiahou/lingtaojing` classId/artId 改为专属（不再占位），`enemyart/renderer` 优先 `drawFull/telegraph`，新增 `peachPit` 弹道绘制；`tests/chapters.mjs` 3 组纳入 `test:all`（`test:chapters`）。验证：`test:all` 19/7/11/5/3/8/6/1（47.2s、甲、连击 31、承伤 15）；`test:chapters` 3/3、`test:worldmap` 8/8、`test:content` 7/7。材料：[CH1-02](../process/materials/2026-12-28-CH1-02-enemies.md)。
- **CH1-03 完成（2026-12-28，已推送 `origin/main` `15c03cc`，含 `b25180f`）**：新增 `js/bosses/juling.js` 的 `JulingBoss extends BossEnemyBase`：一阶段开山斧 18/210/0.80 与力拔山 22/170；二阶段开山斧 20、力拔山 24/180、双斧连扫 2×20/220、落石 5×16（0.18s 间隔/半径70）、≤50% 转场 `roar` invuln 1.10、速度 145、破绽 1.5s/+25%；`js/chapters/huaguoshan.js` 新增巨灵神专属美术/预警并注册 `Z.BOSS_ART.juling`；`content/enemies.js` juling classId/artId 正式去占位，`chiyan/juling` 加 `phaseHints`；`Game.onBossPhase` 泛化为 `phaseNames+phaseHints`（赤魇文案保持）；`enemyart/renderer` 支持 Boss `drawFull/telegraph`；`tests/chapters.mjs` 扩为 6 组。验证：`test:chapters` 6/6、`test:all` 19/7/11/5/6/8/6/1（50.0s、甲、连击 34、承伤 10）、`npm test` 19/19。材料：[CH1-03](../process/materials/2026-12-28-CH1-03-juling.md)。
- **CH1-04 完成（2026-12-28，已推送 `origin/main` `15c03cc`，含 `dd5fd1c`）**：`content/themes.js` `huaguoshan` 补 palette（ridge/water/petal/blossom）与 `music`（battle tempo104、boss tempo124，16 步旋律/低音；menu 回退旧曲）；`js/backdrop.js` 增 `themeId`/18 片桃花瓣与 `_buildHuaguoshan` 朝霞/祥云/远山/水帘洞崖壁+瀑布/桃林/石阶、`_drawHuaguoshanAmbient` 水帘流光/薄雾/桃花瓣（静态层缓存，不逐帧建渐变）；`Renderer` 按 `game.themeId` 重建背景；`Game` `themeId`/`stageThemeId` 在 setStage/enterIntro/beginBattle 切换、toMenu 回 prologue；`Audio` `themeId/setTheme/_patternFor` 读主题旋律、未配置回退旧 patterns；旧序章画面/配乐不变。`tests/chapters` 扩为 7 组（主题数据/切关切主题/回菜单/18 花瓣/104/124 tempo）；`smoke` P 恢复与 `heroes` HUD 切换等待改为 waitForFunction 稳定时序。视觉截图花果山朝霞水帘桃林石阶可见无错误。验证：`test:all` 19/7/11/5/7/8/6/1（47.5s、甲、连击 31、承伤 15）；`test:chapters` 7/7、`test:content` 7/7、`test:worldmap` 8/8。材料：[CH1-04](../process/materials/2026-12-28-CH1-04-huaguoshan-theme.md)。
- **CH1-05 完成（2026-12-28，已推送 `origin/main` `15c03cc`；已合入 UI-MAP-02）**：新增 `tests/chapter1-playthrough.mjs`（2 组：1-1 三波 29.3s/甲/10 杀、1-2 巨灵神 26.9s/乙/1 杀）与 `tests/chapter1-mobile.mjs`（1 组：手机竖屏章节卡→1-1 简报→战斗/六个触控按钮/首波两只石甲猴）；`package.json` `test:all` 追加 `test:chapter1-mobile`/`test:chapter1`；截图 `2026-12-28-CH1-05-huaguoshan.png`；性能 4 场景 3× 首测 + A/B 3× 复测原始 JSON 归档。合并 UI-MAP-02 后最终 `test:all`：**桌面 19/19、内容 7/7、进度 11/11、角色 5/5、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章通关 1/1（50.8s、甲、连击 34、承伤 10）、第一章通关 2/2**。性能复测 p95 33.4ms（A/B 复测、合并前 CH1-04 基线）、未复现 M1 16.8ms 基线，作为残余风险记录（未声称性能改善）。材料：[CH1-05](../process/materials/2026-12-28-CH1-05-testing.md)。
- **STORY-01 完成（2026-12-28，已推送 `origin/main` `8631d09`）**：新增 `js/content/dialogues.js`（`DialogueDef`，序章原文 36 句=战前 17+战后 19）、`js/dialogue.js`（全屏场景上叠古风对白层、主角/守谷老人内联 SVG 半身立绘与呼吸、姓名朱印 160ms 淡入、28ms/字逐字、点击/Enter/Space/E/↓ 同步两阶段推进无冷却、`e.repeat` 防误触、跳过确认、章节卡）；`Game.state` 增 `dialogue`，序章流程为「战前对话→原三阵战斗→战后对话/章节卡→结算解锁」，章节卡确认前不写进度，跳过只结束当前段不跳关；`Renderer` 增加缓推/侧移/妖影压暗+风线+掠影/结尾拉远+花果山显影（`dialogue` 态专用，战斗镜头立即归位，无逐帧 filter/shadowBlur，兼容花果山/斜月三星洞主题背景与配乐、三英雄与统一伤害公式）；`audio.js` 在主题配乐系统上增 `story/omen/hope` 与合成提示音；新增 `tests/story.mjs` 14 组，旧测试（含 QLT-02 三角色自动通关、CHAR-04 小白龙入口、CH2-03 progression 竞态加固）经 helpers 走真实战前/战后对话与跳过确认。**立绘遮挡修复**：面板与立绘共享 CSS 变量，立绘底边与面板上沿齐平，姓名牌按 `data-side` 避让，淡入不再下沉；`tests/story.mjs` 增桌面/竖屏/横屏立绘-面板-姓名牌不重叠断言。验证（2026-12-31 合入 `origin/main` `07b016e` 后）：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、剧情 14/14、角色 11/11、章节 18/18、大地图 9/9、移动 6/6、第一章移动 1/1、序章自动通关 3/3、第一章自动通关 2/2**；`node --check` 全部 JS/MJS 通过。材料：[STORY-01](../process/materials/2026-12-28-STORY-01-prologue-dialogue.md)、[ADR-0014](../process/decisions.md)。残余：headless 静音未做人耳听感验收；立绘为通用主角/守谷老人 SVG，不随三英雄切换；1-1/1-2/2-1~2-3 尚未配置对话脚本；本次合并未重跑性能，CH1-05/QLT-02 残余风险保留。
- **CH2-01 完成（2026-12-29，已推送 `origin/main` `a66c7d2`）**：`js/content/chapters.js` 注册第二章 `xianyue`（order 2）与 `2-1 三星坪`（小怪 3 波）/`2-2 听道崖`（精英 3 波）/`2-3 三星殿前`（Boss 1 波）的文案、波次、坐标、回息与横幅；`js/content/enemies.js` 注册 `sanxing_daotong`（108/15/2/176/48×100/破势 0/掉落 0.34）、`guanxing_linghe`（68/11/0/136/46×98/破势 0/掉落 0.36）、`zhendong_shishi`（320/24/5/90/92×148/破势 105/护甲/精英/掉落 0.82）、`nezha`（1350/20/4/150/112×176/破势 130/护甲/Boss/阈值 0.65,0.30/莲花化身·三头六臂·业火红莲）；`js/content/themes.js` 注册 `xianyue` 占位 palette 与 18 枚 `star`；`tests/content.mjs` 补第二章断言、`tests/worldmap.mjs` 扩为 9 组（1-2 首通→第二章解锁→2-1 可挑战→2-1 首波/胜利→2-2 简报）。验证：`npm run test:content` **7/7**、`npm run test:worldmap` **9/9**、`npm run test:all` **19/7/11/11/7/9/6/1/3/2**；`node --check` 通过。材料：[CH2-01](../process/materials/2026-12-29-CH2-01-xianyue-data.md)（含解锁/简报/首波截图）。边界：四敌人暂映射 `scout/archer/brute/chiyan` 占位类与美术，`xianyue` 背景/配乐仍回退序章；正式敌人 AI/美术/预警留 CH2-02、哪吒正式 Boss 留 CH2-03、星雾松月主题留 CH2-04、第二章自动通关/移动端/性能/试玩留 CH2-05。
- **CH2-02 完成（2026-12-29，已推送 `origin/main` `afe39c4`）**：新增 `js/chapters/xianyue.js` 注册 `SanxingDaotongEnemy`/`GuanxingLingheEnemy`/`ZhendongShishiEnemy` 与专属美术/预警；`index.html` 在 `huaguoshan.js` 后加载；`content/enemies.js` 三类敌人 `classId/artId` 去占位（哪吒仍 `chiyan` 占位）；`js/renderer.js` 新增 `starFeather` 星羽绘制，`js/game.js` 增加星羽青白尾迹/落地/命中粒子；`tests/chapters.mjs` 新增 5 组（注册/美术、三星道童、观星灵鹤、镇洞石狮两招式、破势硬直），`test:chapters` **12/12**；`tests/content.mjs` 补去占位断言、`tests/worldmap.mjs` 2-1 首波改为专属类。验证：`test:content` 7/7、`test:worldmap` 9/9、`test:all` **19/7/11/11/12/9/6/1/3/2**；`node --check` 通过。材料：[CH2-02](../process/materials/2026-12-29-CH2-02-enemies.md)（含 2-1 道童/灵鹤、2-2 石狮震地/石扑/硬直截图）。边界：哪吒正式 Boss 留 CH2-03，`xianyue` 背景/配乐留 CH2-04，第二章自动通关/移动端/性能/试玩留 CH2-05；未做性能复测。
- **CH2-03 完成（2026-12-30，已推送 `origin/main` `859f6e7`）**：新增 `js/bosses/nezha.js` 的 `NezhaBoss extends BossEnemyBase`（气血 1350/攻 20/防 4/破势 130，阈值 65%/30%，莲花化身→三头六臂→业火红莲，转场无敌 1.0s/1.1s 不重复）；9 招式池按阶段升级：火尖枪突刺（0.52s/260×72/20）、乾坤圈（0.58/0.60/0.55s，1→3→5 枚扇形，480 速/22 半径/560 射程，`onceOnly` 同目标只一次）、混天绫横扫（0.55s/扇形 190/半角 0.70/15）、三连刺（0.50s 起 3×14 间隔 0.16）、风火轮冲锋（0.60s 直线 600×90 预警/720 速/22）、业火红莲（0.80s 预警 3×100 火区/燃烧 2.0s/每 0.5s 6 伤害不击退、独立 0.45s 无敌、离开即停）、四连刺（0.45s 起 4×14 间隔 0.14）；冷却 0.75~1.0 / 0.6~0.8 / 0.45~0.65。`js/chapters/xianyue.js` 增加 `BOSS_ART.nezha` 专属三头六臂/红莲/风火轮/混天绫美术与预警；`Player.takeHit` 增 `zoneDamage` 持续场地伤害分支；`Game`/`Renderer` 接入 `ringDisc` 与 `groundZones` 并 Boss 死亡清理；`content/enemies.js` `nezha` 去占位；`tests/chapters.mjs` 扩为 **17/17**，`tests/content.mjs` 更新哪吒去占位断言；`tests/progression.mjs` 写入失败组将固定 `sleep(60)` 改为等待 `battleTime>0.05`（修复高负载下 0 秒 elapsed 的测试竞态，断言不变）。验证：`test:chapters` 17/17、`test:content` 7/7、`test:worldmap` 9/9；`test:all` **19/7/11/11/17/9/6/1/3/2**（最近一次序章玄猿 51.7s/甲、悟空 34.4s/甲、小白龙 50.4s/甲；第一章 1-1 31.7s/甲、1-2 27.2s/乙）。材料：[CH2-03](../process/materials/2026-12-30-CH2-03-nezha-boss.md)（含三阶段截图与“乾坤圈重复结算”缺陷修复记录）。边界：`xianyue` 背景/配乐留 CH2-04；第二章自动通关/移动端/性能/试玩与性能复测留 CH2-05。
- **CH2-04 完成（2026-12-30，已推送 `origin/main` `07b016e`）**：`content/themes.js` 的 `xianyue` 去占位——补正式冷青/月白 palette（`skyTop '#081228'`、`skyBottom '#23465e'`、`accent '#cfe8f5'`、`mist/star/pine/ridge` 等）、`ambient {kind:'star',count:18}` 与 `music.battle {tempo:96}`/`music.boss {tempo:126}`（menu 仍回退 66）；`js/backdrop.js` 新增 `_xianyueHall`/`_buildXianyue` 静态层（靛青星河、弯月与三星连珠、三层远山、听道崖峭壁、三星殿三重檐道宫与石阶、古松、石板地纹、青蓝星灯/旗幡替代火盆红幅）与 `_drawXianyueAmbient`（月晕呼吸、星灯辉光、松间薄雾、18 星屑飘落），`build`/`drawAmbient` 加 `xianyue` 分支；无逐帧 `ctx.filter`/`shadowBlur`/全屏渐变。`tests/chapters.mjs` 扩为 **18/18**（新增 palette/music/切关切背景配乐/回菜单恢复/静态背景像素采样断言），`tests/content.mjs` 同步主题正式值断言。验证：`test:chapters` **18/18**、`test:all` **19/7/11/11/18/9/6/1/3/2**（最近一次序章玄猿 52.2s/甲、悟空 34.6s/甲、小白龙 52.1s/甲；第一章 1-1 31.7s/甲、1-2 25.9s/甲）。视觉修正：`destination-out` 在独立背景画布挖黑洞与月牙角度反相问题，改双二次贝塞尔 C 形弯月置于 `(330,238)` 避开中央横幅。材料：[CH2-04](../process/materials/2026-12-30-CH2-04-xianyue-theme.md)。边界：第二章自动通关/移动端/统一性能复测/试玩留 **CH2-05**；人工音频听感未做。
- **下一步：CH2-05 第二章内容/通关/移动/性能测试与记录**（完成后 M5 斜月三星洞收口）；CH2-04 已推送 `origin/main` `07b016e`；STORY-01 已合入并推送 `origin/main` `8631d09`。
- 当前阻塞：无。

## M0 文档（已完成）

| ID | 任务 | 状态 | 负责人 | 分支/提交 | 证据 |
| --- | --- | --- | --- | --- | --- |
| DOC-01 | 文档索引/阅读路线/规范 | done | lead | 7d22680 | [docs/README.md](../README.md) |
| DOC-02 | GDD + 角色/章节/存档设计 | done | lead | 7d22680 | [GDD.md](../GDD.md)、[characters.md](../design/characters.md)、[chapters.md](../design/chapters.md)、[progression-save.md](../design/progression-save.md) |
| DOC-03 | 架构/schema/性能/测试文档 | done | lead | 7d22680 | [architecture.md](../tech/architecture.md)、[data-schema.md](../tech/data-schema.md)、[performance.md](../tech/performance.md)、[testing.md](../tech/testing.md) |
| DOC-04 | 计划/状态/日志/ADR/模板/审计材料 | done | lead | 7d22680 | [v1.0-master-plan.md](v1.0-master-plan.md)、[development-log.md](../process/development-log.md)、[decisions.md](../process/decisions.md)；原审计/模板已在 DOC-06 清理/合并 |
| DOC-05 | 根 README 文档入口/旧路线图替换 | done | lead | 7d22680 | [README.md](../../README.md)、[AGENTS.md](../../AGENTS.md) |
| DOC-06 | 2026-12-26 文档精简：删旧审计、模板并入 process README、压缩重复说明 | done | lead | main（2026-12-26 文档提交） | [docs/README.md](../README.md)、[process/README.md](../process/README.md)、[GDD.md](../GDD.md)、[performance.md](../tech/performance.md)、[testing.md](../tech/testing.md)；[日志](../process/development-log.md) |

## M1 性能优化（v0.2.1）

| ID | 任务 | 状态 | 负责人 | 分支/提交 | 证据 |
| --- | --- | --- | --- | --- | --- |
| PERF-01 | 基线测量工具 + 基线/CPU profile | done | lead | 87b1af9（已推送 origin/main） | `tests/perf.mjs`、`package.json` test:perf；[基线摘要](../process/materials/2026-12-25-PERF-01-baseline.md)、[JSON](../process/materials/2026-12-25-PERF-01-baseline.json)、[CPU profile](../process/materials/2026-12-25-PERF-01-baseline-A.cpuprofile)；[performance.md](../tech/performance.md) 3.4 |
| PERF-02 | 去命中逐帧 filter + hitFlash 实时衰减 | done | lead | 86c579a（已推送 origin/main） | [材料](../process/materials/2026-12-25-PERF-02-filter-removal.md)、[A JSON](../process/materials/2026-12-25-PERF-02-A.json)、[cpuprofile](../process/materials/2026-12-25-PERF-02-A.cpuprofile)、[截图](../process/materials/2026-12-25-PERF-02-hitflash.png)、smoke 组通过；实现完成但**单独未达目标**（p95 1070.75ms）→ 已由 PERF-06 整体验收（最终统一组通过） |
| PERF-03 | 粒子/环/裂缝贴图化与池化 | done | lead | 86c579a（已推送 origin/main） | [材料](../process/materials/2026-12-25-PERF-03-effects.md)、[A JSON](../process/materials/2026-12-25-PERF-03-A-high.json)；high/DPR2：p50 33.4ms、p95 50.1ms、longtask 0、命中 48；**仍超 20ms** → 已由 PERF-06 整体验收（最终统一组通过） |
| PERF-04 | 画质三档/DPR/帧预算/缓存 | done | lead | 86c579a（已推送 origin/main） | [材料](../process/materials/2026-12-25-PERF-04-quality.md)、[A JSON](../process/materials/2026-12-25-PERF-04-A-balanced.json)、[C-battle JSON](../process/materials/2026-12-25-PERF-04-C-battle.json)；功能/测试过关但 balanced p95 50.1ms 未达 ≤20ms，残余 C-battle 30fps |
| PERF-05 | 顿帧强度设置（hitstopScale） | done | lead | db6823c（已推送 origin/main） | [材料](../process/materials/2026-12-26-PERF-05-hitstop.md)；smoke 19/19、移动 6/6、通关 1/1（49.3s 甲、最高连击 34、承伤 0）；`hitstopScale` 1/.5/0 缩放、0 不冻结、冷却不变、持久化测试通过 |
| PERF-06 | 复测/回归/记录 | done | lead | 1b6a41d（已推送 origin/main） | [验收材料](../process/materials/2026-12-26-PERF-06-acceptance.md)；最终统一组 A/B/C-menu/C-battle p95 16.8ms、>50ms 0、longtask 0；A high 16.9ms；相对基线 A p95 1028.29→16.8（−98.4%）；测试 19/19、6/6、1/1；M1 收口 |
| PERF-07 | 残余每帧成本：去剩余逐帧 shadowBlur、火盆光晕缓存 | done | lead | 087a02a（已推送 origin/main） | [材料](../process/materials/2026-12-26-PERF-07-residual-frame-cost.md)、[A 复测](../process/materials/2026-12-26-PERF-07-A-rerun.json)、[C-battle](../process/materials/2026-12-26-PERF-07-C-battle.json)、[A low 对照](../process/materials/2026-12-26-PERF-07-A-low.json)；A 复测 p50 16.7 / p95 33.3（>20）、C-battle p50 16.9 / p95 33.5；由 PERF-08/PERF-06 完成 |
| PERF-08 | HUD 静态缓存、静态背景独立层、暗角贴图 | done | lead | 0b5d6a8（已推送 origin/main） | [材料](../process/materials/2026-12-26-PERF-08-hud-background.md)、[A 最终组](../process/materials/2026-12-26-PERF-08-A.json)、[A 波动组](../process/materials/2026-12-26-PERF-08-A-variance.json)、[C-battle](../process/materials/2026-12-26-PERF-08-C-battle.json)、[B](../process/materials/2026-12-26-PERF-08-B.json)、[A high](../process/materials/2026-12-26-PERF-08-A-high.json)、[截图](../process/materials/2026-12-26-PERF-08-hud.png)；最终 A p50 16.7/p95 16.8、C-battle 16.7/16.8；B/high 33.4、波动组 33.3 → 已由 PERF-06 验收通过 |

## M2 内容地基（v0.3.0）

| ID | 任务 | 状态 | 负责人 | 分支/提交 | 证据 |
| --- | --- | --- | --- | --- | --- |
| DATA-01 | 注册表 + 内容校验 + 测试骨架 | done | lead | 68a7ffd（已推送 origin/main） | [材料](../process/materials/2026-12-26-DATA-01-registry.md)；当时 `npm run test:content` 5/5；旧回归 19/19、6/6、1/1（49.0s）；boot 失败提示已测 |
| DATA-02 | 玄猿配置数据化（行为不变） | done | lead | 5fc0f23（已推送 origin/main） | [材料](../process/materials/2026-12-26-DATA-02-xuanyuan-data.md)；当时 `test:content` 6/6、旧回归 19/19、6/6、1/1（46.4s）；玄猿数据与 Player 绑定/过渡别名 |
| DATA-03 | 章节/关卡/波次数据 + 导演改造 + 序章适配 | done | lead | aec6c4b（已推送 origin/main） | [材料](../process/materials/2026-12-26-DATA-03-chapters-director.md)；`test:content` 7/7；旧回归 19/19、大地图 6/6、6/6、1/1（47.3s）；序章波次/回息/横幅/chiyan 等价 |
| DATA-04 | BossEnemyBase + chiyan 拆分迁移 | done | lead | 7eae9a7（已推送 origin/main） | [材料](../process/materials/2026-12-26-DATA-04-boss-base.md)；`test:content` 7/7；旧回归 19/19、大地图 6/6、6/6、1/1（51.3s）；ChiyanBoss 继承 Base、赤魇等价 |
| SAVE-01 | 进度 v2 存储 API + 设置新字段 | done | lead | 9e002d2（已推送 origin/main） | [材料](../process/materials/2026-12-26-SAVE-01-progress-v2.md)；`test:progression` 4/4、`test:content` 7/7、旧回归 19/19、大地图 6/6、6/6、1/1（47.9s）；v2 API/合并/迁移/设置默认 |
| SAVE-02 | 迁移/损坏/清档/存储不可用 + 测试 | done | lead | `dd1aeba` → `03d73b0`（已推送 origin/main） | [材料](../process/materials/2026-12-27-SAVE-02-storage-hardening.md)；`test:progression` 11/11（第 8 节 1–12 + 80 组 fuzz）、`test:content` 7/7、`test:all` 19/19、6/6、6/6、1/1（51.3s、甲、连击 34、承伤 20）；ADR-0010 |
| UI-01 | 大地图/选关/动态简报结算/导航/响应式 | done | lead | `ca59615`（已推送 origin/main） | [材料](../process/materials/2026-12-27-UI-01-v2-map-intro-result.md)；`test:worldmap` 8/8、`test:progression` 11/11、`test:content` 7/7、`test:all` 19/19、8/8、6/6、1/1（46.6s）；ADR-0011 |
| UI-MAP-01 | 先行切片：六章全屏「山河问心图」+ 情报浮窗 + 精修地图（重点三星洞）+ 主菜单入口 | done | lead | da4bcae → 99bcd56 → e07eb36（合并 DATA-01/02，已推送 origin/main） | [材料](../process/materials/2026-12-26-UI-MAP-01-world-map.md)；`tests/worldmap.mjs` 6/6；最终回归 19/19、6/6、6/6、1/1；截图 `docs/screenshots/09-world-map.png`、`10-world-map-xianyue.png` |
| UI-MAP-02 | 大地图视觉重构：东方幻想长卷构图、六章环境重绘、玉牌徽章/金线灵脉入口、古籍卷轴面板 | done | lead | `a2d5e21` → `db3e928`（main 已推送 origin/main） | [材料](../process/materials/2026-12-26-UI-MAP-02-world-map.md)；与 UI-01/CHAR-01/CH1-01 合并后最终回归 19/7/11/5/8/6/1（48.9s、甲）；截图 `docs/screenshots/09-world-map.png`、`10-world-map-xianyue.png`、`11-world-map-scroll.png` |
| QLT-01 | content/progression 测试与 npm scripts | done | lead | `3a1bc8c`（已推送 origin/main） | [材料](../process/materials/2026-12-27-QLT-01-test-scripts.md)；`test:all` 19/7/11/8/6/1；`node --check` 24 文件 |

## M3 三角色（v0.4.0）

| ID | 任务 | 状态 | 负责人 | 分支/提交 | 证据 |
| --- | --- | --- | --- | --- | --- |
| CHAR-01 | 角色框架/hook/注册/选人 UI/HUD | done | lead | `01c756c`（已推送 origin/main） | [材料](../process/materials/2026-12-28-CHAR-01-hero-framework.md)；`test:heroes` 5/5、`test:all` 19/7/11/5/8/6/1（47.3s）；ADR-0012 |
| CHAR-02 | 孙悟空战斗实现（斗势） | done | lead | 0c334ba + efafd04（已推送 origin/main） | [材料](../process/materials/2026-12-28-CHAR-02-wukong-doushi.md)；`test:heroes` 7/7、`test:all` 19/7/11/7/7/8/6/1/1/2；C-WK-01~03/多目标/未命中/重置边界；HUD pips 与 81 伤害截图 |
| CHAR-03 | 孙悟空程序化美术/音效 | done | lead | cdfa9fb + 8879780（已推送 origin/main） | [材料](../process/materials/2026-12-28-CHAR-03-wukong-art-audio.md)；`test:heroes` 8/8、`test:all` 19/7/11/8/7/8/6/1/1/2；D-wukong p95 33.4ms；4 张截图 |
| CHAR-04 | 小白龙战斗实现（潮湿/龙鳞） | done | lead | 30b5e7f + 9146dae（已推送 origin/main） | [材料](../process/materials/2026-12-29-CHAR-04-bailong-wet-longlin.md)；`test:heroes` 10/10、`test:all` 19/7/11/10/7/8/6/1/1/2；D-bailong p95 16.8ms；潮湿/龙鳞截图 |
| CHAR-05 | 小白龙程序化美术/音效 | done | lead | e01bff5 + 3a0570a（已推送 origin/main） | [材料](../process/materials/2026-12-29-CHAR-05-bailong-art-audio.md)；`test:heroes` 11/11、`test:all` 19/7/11/11/7/8/6/1/1/2；D-bailong p95 16.8ms；4 张截图 |
| QLT-02 | 三角色回归/移动端/性能/试玩 | done | lead | 55f3195 + 1c7c0f0（已推送 origin/main） | [材料](../process/materials/2026-12-29-QLT-02-three-heroes.md)；`test:all` 19/7/11/11/7/8/6/1/3/2；三角色自动通关 3/3；性能残余风险记录 |

## M4 第一章 · 花果山（v0.5.0）

| ID | 任务 | 状态 | 负责人 | 分支/提交 | 证据 |
| --- | --- | --- | --- | --- | --- |
| CH1-01 | 花果山 1-1/1-2 波次数据/文案 | done | lead | fdea046（已推送 origin/main） | [材料](../process/materials/2026-12-28-CH1-01-huaguoshan-slice.md)；波次/文案/地图入口/可进关占位；`test:worldmap` 8/8、`test:content` 7/7、`test:all` 19/7/11/5/8/6/1（46.5s）；正式 AI/美术/主题留 CH1-02~04 |
| CH1-02 | 石甲猴/灵桃精 AI/美术/预警 | done | lead | b25180f（已推送 origin/main，15c03cc 包含） | [材料](../process/materials/2026-12-28-CH1-02-enemies.md)；专属类/美术/预警、桃核弹；`test:chapters` 3/3、`test:all` 19/7/11/5/3/8/6/1（47.2s） |
| CH1-03 | 巨灵神 2 阶段 Boss | done | lead | b25180f（已推送 origin/main，15c03cc 包含） | [材料](../process/materials/2026-12-28-CH1-03-juling.md)；`test:chapters` 6/6、`test:all` 19/7/11/5/6/8/6/1（50.0s）；JulingBoss 4 招式/2 阶段/专属美术预警 |
| CH1-04 | 花果山主题背景/音乐 | done | lead | dd5fd1c（已推送 origin/main，15c03cc 包含） | [材料](../process/materials/2026-12-28-CH1-04-huaguoshan-theme.md)；`test:chapters` 7/7、`test:all` 19/7/11/5/7/8/6/1（47.5s）；花果山朝霞水帘桃林+104/124 tempo |
| CH1-05 | 内容/通关/移动/性能测试与记录 | done | lead | 80721a6 + 6385e1f + 15c03cc（已推送 origin/main） | [材料](../process/materials/2026-12-28-CH1-05-testing.md)；第一章自动通关 2/2、第一章移动 1/1、性能复测 JSON/截图；合并后 `test:all` 19/7/11/5/7/8/6/1/1/2 |

## 剧情对话先行切片（STORY-01）

| ID | 任务 | 状态 | 负责人 | 分支/提交 | 证据 |
| --- | --- | --- | --- | --- | --- |
| STORY-01 | 关卡内剧情对话系统 + 序章全剧本（数据/UI/镜头/音频/测试）+ 立绘遮挡修复 | done | lead | `397a437` + 回填 `8631d09`（已推送 origin/main；含 `35c3015`/`b85a240`/`eaf4e9e`/`fc7bc59` + 合入 `origin/main` `07b016e`） | [材料](../process/materials/2026-12-28-STORY-01-prologue-dialogue.md)；`test:all` 19/7/11/14/11/18/9/6/1/3/2；`test:story` 14/14；`test:perf` 旧基线 A p95 16.71、C-battle p95 16.8 |

## M5 第二章 · 斜月三星洞（v0.6.0）

| ID | 任务 | 状态 | 负责人 | 分支/提交 | 证据 |
| --- | --- | --- | --- | --- | --- |
| CH2-01 | 三星坪/听道崖/三星殿前波次数据 | done | lead | 5572fce + a66c7d2（已推送 origin/main） | [材料](../process/materials/2026-12-29-CH2-01-xianyue-data.md)；`test:content` 7/7、`test:worldmap` 9/9、`test:all` 19/7/11/11/7/9/6/1/3/2；2-1 可进入、2-2/2-3 顺序解锁 |
| CH2-02 | 三星道童/观星灵鹤/镇洞石狮 | done | lead | 1fb9768 + afe39c4（已推送 origin/main） | [材料](../process/materials/2026-12-29-CH2-02-enemies.md)；`test:chapters` 12/12、`test:content` 7/7、`test:worldmap` 9/9；`test:all` 19/7/11/11/12/9/6/1/3/2；三类敌人正式 AI/预警/弹道/美术 |
| CH2-03 | 哪吒 3 阶段 Boss | done | lead | b66c68f + 859f6e7（已推送 origin/main） | [材料](../process/materials/2026-12-30-CH2-03-nezha-boss.md)；`test:chapters` 17/17、`test:content` 7/7、`test:worldmap` 9/9；`test:all` 19/7/11/11/17/9/6/1/3/2；第二章四敌人全部去占位 |
| CH2-04 | 斜月三星洞主题背景/音乐 | done | lead | 66486e1 + 07b016e（已推送 origin/main） | [材料](../process/materials/2026-12-30-CH2-04-xianyue-theme.md)；`test:chapters` 18/18、`test:all` 19/7/11/11/18/9/6/1/3/2；星雾松月静态层 + 18 星屑 + battle 96 / boss 126 配乐 |
| CH2-05 | 内容/通关/移动/性能测试与记录 | todo | 待认领 | — | — |

## M6 第三章 · 天庭（v0.7.0）

| ID | 任务 | 状态 | 负责人 | 分支/提交 | 证据 |
| --- | --- | --- | --- | --- | --- |
| CH3-01 | 南天门/通明殿/灵霄殿外波次数据 | todo | 待认领 | — | — |
| CH3-02 | 南天兵/御剑仙官/金甲天将 | todo | 待认领 | — | — |
| CH3-03 | 王灵官 3 阶段 Boss | todo | 待认领 | — | — |
| CH3-04 | 天庭主题背景/音乐 | todo | 待认领 | — | — |
| CH3-05 | 内容/通关/移动/性能测试与记录 | todo | 待认领 | — | — |

## M7 第四章 · 灵山（v0.8.0）

| ID | 任务 | 状态 | 负责人 | 分支/提交 | 证据 |
| --- | --- | --- | --- | --- | --- |
| CH4-01 | 凌云渡/罗汉堂/大雷音寺前波次数据 | todo | 待认领 | — | — |
| CH4-02 | 护法沙弥/金翅鸟/伏虎罗汉 | todo | 待认领 | — | — |
| CH4-03 | 降龙罗汉 3 阶段 Boss | todo | 待认领 | — | — |
| CH4-04 | 灵山主题背景/音乐 | todo | 待认领 | — | — |
| CH4-05 | 内容/通关/移动/性能测试与记录 | todo | 待认领 | — | — |

## M8 第五章 · 玉虚宫（v0.9.0）

| ID | 任务 | 状态 | 负责人 | 分支/提交 | 证据 |
| --- | --- | --- | --- | --- | --- |
| CH5-01 | 麒麟崖/八卦台/玉虚宫波次数据 | todo | 待认领 | — | — |
| CH5-02 | 玉虚道童/白鹤童子/镇宫麒麟 | todo | 待认领 | — | — |
| CH5-03 | 广成子 3 阶段 Boss + 终局文案 | todo | 待认领 | — | — |
| CH5-04 | 玉虚宫主题背景/音乐 | todo | 待认领 | — | — |
| CH5-05 | 内容/通关/移动/性能测试与记录 | todo | 待认领 | — | — |

## M9 发布（v1.0.0）

| ID | 任务 | 状态 | 负责人 | 分支/提交 | 证据 |
| --- | --- | --- | --- | --- | --- |
| BAL-01 | 全流程平衡/难度/时长 | todo | 待认领 | — | — |
| QLT-10 | 全量回归/输入闭环/无障碍/发布验收 | todo | 待认领 | — | — |
| PERF-10 | 最终性能审计与数据归档 | todo | 待认领 | — | — |
| DOC-10 | 文档/README/截图最终收口 | todo | 待认领 | — | — |
| REL-01 | v1.0.0 版本号/zip/发布清单 | todo | 待认领 | — | — |

## 更新记录

| 日期 | 更新者 | 变更 |
| --- | --- | --- |
| 2026-12-25 | lead | 创建看板；DOC-01~05 标 done；其余 todo；下一项 PERF-01 |
| 2026-12-25 | lead | PERF-01 done：新增 perf 工具、3 次基线与 CPU profile，基线写入 performance 3.4 与 materials；下一项 PERF-02；新增 AGENTS.md 硬性要求（进度同步 + D 盘下载）；工作区未提交 |
| 2026-12-25 | lead | 已提交并推送 GitHub：`87b1af9 perf(PERF-01): 新增性能基线工具与进度同步硬性要求` → `origin/main`（github.com 有本地 DNS 污染，用 20.205.243.166 + 临时 CONNECT 隧道完成、已清理） |
| 2026-12-25 | lead | PERF-02~04 实现/回归完成，但整体 p95 未达 20ms（最终默认 balanced A p95 50.1ms；C-battle 30fps 残余）→ 三项均留 review；PERF-02 去 filter+闪白衰减（单独无改善）；PERF-03 粒子贴图化（A p95 1028→50.1ms、longtask 0、命中4→48）；PERF-04 画质/DPR/缓存功能+测试通过；smoke 16→18；下一步 PERF-05 + 残余优化；工作区未提交 |
| 2026-12-25 | lead | 已提交并推送 GitHub：`86c579a perf(PERF-02~04): 去除命中滤镜与粒子阴影并接入画质档缓存` → `origin/main`（同前用 20.205.243.166 临时 CONNECT 隧道、已清理）；本行及提交哈希随附文档提交。 |
| 2026-12-26 | lead | DOC-06 文档精简：删除 4 个独立模板文件与过时 v0.2 审计（模板并入 process README、结论并入 performance/log）；压缩 docs/README、GDD、performance、testing、process 的重复叙述；补精简约定；下一步仍为 PERF-05。 |
| 2026-12-26 | lead | PERF-05 done：新增 `hitstopScale`（1/.5/0）设置/UI/存储/即时缩放 + smoke 19 项；只缩放 hitstop，不改伤害/冷却/无敌帧；PERF-02~04 仍 review，残余 30fps 未变；下一步 PERF-06 + 残余优化。 |
| 2026-12-26 | lead | 已提交并推送 GitHub：`db6823c feat(PERF-05): 新增顿帧强度设置与回归测试` → origin/main；本记录随附文档提交；下一步 PERF-06 + 残余优化。 |
| 2026-12-26 | lead | 新增并实现 PERF-07 残余优化：去 HUD/敌/Boss 剩余逐帧 shadowBlur，火盆光晕改缓存贴图；A 复测 p50 16.7 / p95 33.3；C-battle p50 16.9 / p95 33.5；low 无进一步帮助；仍未达 ≤20ms → review；下一步继续降 HUD/角色/背景每帧成本，然后 PERF-06。 |
| 2026-12-26 | lead | 新增并实现 PERF-08：HUD 静态层 2× 缓存 + 静态背景独立 canvas + 暗角贴图；最终 A 3×10s p50 16.7/p95 16.8、C-battle 16.7/16.8、无>50ms；但波动组 33.3、B/high 33.4 → review；下一步 PERF-06 统一复测/回归/归档。 |
| 2026-12-26 | lead | 已提交并推送 GitHub：`0b5d6a8 perf(PERF-08): 缓存 HUD 静态层并拆分背景与暗角` → origin/main；本记录随附文档提交；下一步 PERF-06。 |
| 2026-12-26 | lead | PERF-06 验收通过：最终统一组 A/B/C-menu/C-battle p95 16.8ms、>50ms 0、longtask 0；A high 16.9ms；A 相对基线 p95 1028.29→16.8（−98.4%）；旧测试 19/19、6/6、1/1；手工闪白/顿帧/震动/音效证据归档；PERF-02~04/07/08 随之 done，M1 性能优化收口；下一项 M2 DATA-01。 |
| 2026-12-26 | lead | 已提交并推送 GitHub：`1b6a41d docs(PERF-06): 完成 M1 统一验收并归档证据` → origin/main；本记录随附文档提交；下一项 M2 DATA-01。 |
| 2026-12-26 | lead | DATA-01 done：新增 `js/content/registry.js` 注册表/派生索引/分阶段 `Z.validateContent({full})`/`resetContent`；`main.boot()` 接校验失败 bootNotice；新增 `tests/content.mjs` 5 组 + `test:content` 脚本；旧回归 19/19、6/6、1/1（49.0s）；下一步 DATA-02。 |
| 2026-12-26 | lead | 已提交并推送 GitHub：`68a7ffd feat(DATA-01): 新增内容注册表与分阶段校验` → origin/main；本记录随附文档提交；下一步 DATA-02。 |
| 2026-12-26 | lead | DATA-02 done：新增 `js/content/heroes.js` 注册玄猿 stats/四段/流火棍/踏云步；`Player.reset` 按 `game.heroId` 读 hero def，移除硬编码数据，保留 `Player.ATTACKS/SKILL/DODGE` 过渡别名；`test:content` 6/6；旧回归 19/19、6/6、1/1（46.4s）；mobile 闪避/技能等待改为 waitForFunction；下一步 DATA-03。 |
| 2026-12-26 | lead | 按用户补充要求：`AGENTS.md` 与 `docs/process/README.md` 增加“提交/推送前先 `git fetch origin` + `git pull --rebase` 同步 `origin/main`，有冲突先解决”的硬性规则。 |
| 2026-12-26 | lead | 已提交并推送 GitHub：`5fc0f23 feat(DATA-02): 将玄猿数据迁入 heroes.js 并由 Player 读取` → origin/main；本记录随附文档提交；下一步 DATA-03。 |
| 2026-12-26 | lead | UI-MAP-01 六章大地图先行切片与 origin/main 的 DATA-01/02 合并：解决 10 个文档/脚本冲突，保留双方功能与记录；合并提交 e07eb36 已推送 origin/main；最终回归 19/19、内容 6/6、大地图 6/6、手机 6/6、通关 1/1；下一步 DATA-03，UI-01 仍 todo。 |
| 2026-12-26 | lead | UI-MAP-02 大地图视觉重构 done：深色云海东方幻想长卷、六章场景重绘、玉璧徽章+玉牌铭牌、金线灵脉、古籍卷轴面板、手机通栏玉牌；保留六章/文案/解锁与键盘触屏；已与 DATA-03 合并，最终回归 19/19、内容 7/7、大地图 6/6、手机 6/6、通关 1/1（46.3s 甲、连击 34、承伤 15）；下一项 DATA-04。 |
| 2026-12-26 | lead | DATA-03 done：新增 `js/content/enemies.js`/`chapters.js`/`themes.js`；序章三阵/回息/横幅/chiyan 数据化；`Game` 通用导演读 `stage.waves`（wave/boss/intermission/clear + waveIndex），旧 `_spawnBoss` 删除；敌人类/美术注册；smoke/perf fixture 迁移；`test:content` 7/7、大地图 6/6、旧回归 19/19、6/6、1/1；下一步 DATA-04。 |
| 2026-12-26 | lead | 已提交并推送 GitHub：`aec6c4b feat(DATA-03): 迁移序章章节敌人数据并改造通用导演`（parent `e71d457` UI-MAP-01）→ origin/main；本记录随附文档提交；下一步 DATA-04。 |
| 2026-12-26 | lead | DATA-04 done：`js/bossbase.js` 抽 `BossEnemyBase`（阈值/转场/破绽/名称/钩子）；`js/bosses/chiyan.js` 迁 `ChiyanBoss` 全状态机；`js/enemies.js` 移除 BossEnemy；`index.html` 顺序更新；content/smoke 增加继承与等价断言；`test:content` 7/7、旧回归 19/19、大地图 6/6、6/6、1/1（51.3s）；下一步 SAVE-01。 |
| 2026-12-26 | lead | 已提交并推送 GitHub：`7eae9a7 feat(DATA-04): 拆分 BossEnemyBase 与 ChiyanBoss` → origin/main；本记录随附文档提交；下一步 SAVE-01。 |
| 2026-12-26 | lead | SAVE-01 done：`Z.Storage` 进度 v2 API（读/写/合并/解锁推导/最后角色关卡/基础旧档迁移/兼容层），`Game.finish` 接 `submitStageResult`；设置旧数据补默认；新增 `tests/progression.mjs` 4 组与 `test:progression`；`test:progression` 4/4、`test:content` 7/7、旧回归 19/19、大地图 6/6、6/6、1/1（47.9s）；下一步 SAVE-02。 |
| 2026-12-26 | lead | 已提交并推送 GitHub：`9e002d2 feat(SAVE-01): 实现进度 v2 存储 API` → origin/main；本记录随附文档提交；下一步 SAVE-02。 |
| 2026-12-27 | lead | 认领 SAVE-02：状态改 doing，分支 `feat/SAVE-02-storage-hardening`（未提交）；下一步实现存储加固、UI 提示与第 8 节 1–12/fuzz 测试。 |
| 2026-12-27 | lead | SAVE-02 done：`Z.Storage` 未知版本锁定/损坏回退旧档/原型键拒绝/`isProgressLocked`/`getResumeStage`/并发快照保护；UI 未知版本与写入失败提示、本地进度清档文案；`Game.finish` 容错、`Game.update` 返回步数修复输入丢失；`tests/progression.mjs` 11 组（第 8 节 1–12 + 80 组 fuzz + 存储不可用/写入失败）；移动端旧触控用例因无头时序失败经基线对比确认非回归并稳定化；`test:progression` 11/11、`test:content` 7/7、`test:all` 19/19、6/6、6/6、1/1（51.3s、甲、连击 34、承伤 20）；下一步 UI-01。 |
| 2026-12-27 | lead | 本地提交 SAVE-02：`dd1aeba feat(SAVE-02): 加固进度存档边界并修复慢帧输入丢失`；`git push` 因当前环境无 GitHub 凭证且 github.com:443 连接重置未成功，待配置凭证后推送并合并 origin/main；工作区文档回填待随下一提交。 |
| 2026-12-27 | lead | 已将 `feat/SAVE-02-storage-hardening` 快进合并到本地 `main`（`dd1aeba` → `221f577`，main ahead 2）；`git push origin main` 仍待 GitHub 凭证。 |
| 2026-12-27 | lead | 用户指定以后直接在 `main` 开发；更新 `AGENTS.md`/`docs/process/README.md` 分支约定并删除已合并的本地特性分支；SAVE-02 本地 main 提交仍待推送 GitHub。 |
| 2026-12-27 | lead | 用户手动 push 成功；`git fetch origin` 后 `origin/main=03d73b0` 与本地一致；SAVE-02 已推送 GitHub，工作区干净；下一步 UI-01。 |
| 2026-12-27 | lead | 认领 UI-01：状态改 doing，直接在 main 开发；下一步大地图接 v2 进度、动态简报/结算、角色卡、下一关与导航。 |
| 2026-12-27 | lead | UI-01 done：大地图接 v2 进度/最佳成绩/角色卡；动态简报/结算/下一关/跨章解锁/返回大地图；`Game#setStage/setHero`、`finish` 当前关卡记录；`tests/worldmap.mjs` 扩为 8 组（合成 1-1/1-2 验证下一关），smoke/progression/mobile 导航断言等价更新；`test:progression` 11/11、`test:content` 7/7、`test:all` 19/19、8/8、6/6、1/1（46.6s、甲、连击 39、承伤 0）；下一步 QLT-01。 |
| 2026-12-27 | lead | 已提交并推送 GitHub：`ca59615 feat(UI-01): 大地图接 v2 并实现动态简报结算与下一关` → origin/main；下一步 QLT-01。 |
| 2026-12-27 | lead | QLT-01 done：`test:all` 纳入 content/progression；旧测试主流程迁 `submitStageResult/getStageRecord`，兼容层断言保留；`npm run test:all` 通过 19/7/11/8/6/1（51.7s、甲、连击 19、承伤 10）；M2 内容地基收口；下一步 M3 CHAR-01。 |
| 2026-12-27 | lead | 已提交并推送 GitHub：`3a1bc8c test(QLT-01): 将 content/progression 纳入 test:all 并迁移旧测试到 v2 API` → origin/main；M2 内容地基全部收口。 |
| 2026-12-28 | lead | CHAR-01 done：三英雄数据、HERO_HOOKS/HERO_ART 分派、静态别名移除、screen-heroes 三卡选人/持久化/焦点/移动端、HUD 动态化与被动区；`tests/heroes.mjs` 5 组纳入 `test:all`；`test:all` 19/7/11/5/8/6/1（47.3s、甲、连击 31、承伤 15）；下一步 CHAR-02。 |
| 2026-12-28 | lead | 已提交并推送 GitHub：`01c756c feat(CHAR-01): 补齐三英雄数据并实现角色框架、选人屏与动态 HUD` → origin/main；下一步 CHAR-02 孙悟空战斗。 |
| 2026-12-28 | lead | CH1-01 先行切片 done（用户指定先做新地图）：`huaguoshan` 章节 + `1-1/1-2` 数据/文案/波次；`shijiahou/lingtaojing/juling` 数值与 `huaguoshan` 主题占位；`Enemy.artId` + 绘制/预警回退映射；1-1 可进关生成石甲猴、1-2 可生成 juling；正式 AI/美术/巨灵神招式/主题留 CH1-02~04；`test:all` 19/7/11/5/8/6/1（46.5s）；CHAR-02~05 顺延；下一步 CH1-02。 |
| 2026-12-28 | lead | 已提交并推送 GitHub：`fdea046 feat(CH1-01): 新增花果山 1-1/1-2 先行切片与文案` → origin/main；本记录随附文档提交；下一步 CH1-02。 |
| 2026-12-28 | lead | CH1-02 完成（**工作区未提交，等待用户指令**）：`js/chapters/huaguoshan.js` 正式 `ShijiahouEnemy`/`LingtaojingEnemy` AI、专属绘制、楔形/虚线预警、`peachPit` 弹道；`content/enemies.js` classId/artId 去占位；`tests/chapters.mjs` 3 组纳入 `test:all`；`test:all` 19/7/11/5/3/8/6/1（47.2s、甲、连击 31、承伤 15）；下一步 CH1-03 巨灵神。 |
| 2026-12-28 | lead | CH1-03 done（**本轮只本地提交，不推送 GitHub**）：`js/bosses/juling.js` 巨灵神 4 招式/2 阶段/50% 转场；`js/chapters/huaguoshan.js` 专属美术/预警；`Game.onBossPhase` 泛化、`content/enemies.js` juling 去占位；`tests/chapters.mjs` 6 组；`test:all` 19/7/11/5/6/8/6/1（50.0s、甲、连击 34、承伤 10）；`origin/main` 保持 `2c3aae8`；下一步 CH1-04。 |
| 2026-12-28 | lead | 已本地提交：`b25180f feat(CH1-02/CH1-03): 花果山小怪正式化与巨灵神 Boss`（CH1-02/03 合并本地提交；**未推送 GitHub**，`origin/main` 仍 `2c3aae8`）；下一步 CH1-04。 |
| 2026-12-28 | lead | 已本地提交：`dd5fd1c feat(CH1-04): 接入花果山主题背景与配乐`（**未推送 GitHub**，`origin/main` 仍 `2c3aae8`）；CH1-04 完成、`test:chapters` 7/7、`test:all` 19/7/11/5/7/8/6/1；下一步 CH1-05。 |
| 2026-12-28 | lead | CH1-05 done（**本轮只本地提交，不推送 GitHub**）：新增第一章输入闭环自动通关 2 组（1-1 29.1s/甲/10 杀、1-2 29.2s/乙/1 杀）与第一章手机端 1 组（章节卡→1-1/6 触控按钮/首波两只石甲猴）；`test:all` 追加 `test:chapter1-mobile`/`test:chapter1`；性能 4 场景首测 + A/B 复测原始 JSON 归档（p95 33.4ms、未复现 M1 16.8ms 基线，残余风险）；`test:all` 19/7/11/5/7/8/6/1/1/2；`origin/main` 保持 `2c3aae8`；下一步 CHAR-02。 |
| 2026-12-28 | lead | 已本地提交 `80721a6 feat(CH1-05): 增加第一章自动通关、移动端与性能复测记录`；fetch 发现 `origin/main` 已前进到 `0a4c231`（UI-MAP-02 视觉重构 + 三次合并 + 文档回填），按 AGENTS 以 `git merge origin/main` 本地合入，冲突仅 README/performance/testing 三份文档并保留双方记录；本地合并提交 `6385e1f merge: 合入 origin/main UI-MAP-02 视觉重构并保留 CH1-02~05`；**未推送 GitHub**。合并后 `npm run test:all` 通过：19/7/11/5/7/8/6/1/1/2，序章通关 50.8s/甲/连击 34/承伤 10，第一章 1-1 29.3s/甲/10 杀、1-2 26.9s/乙/1 杀；下一步 CHAR-02。 |
| 2026-12-28 | lead | 按用户指令推送 GitHub：`git push origin main` 将 `0a4c231..15c03cc`（7 个本地提交：CH1-02/03、CH1-04、CH1-05、UI-MAP-02 合并与文档回填）推送到 `origin/main`；未使用强推。代码推送后本地 `main` = `origin/main` = `15c03cc`；随后状态回填提交 `138a87e` 也已推送。工作区干净；`test:all` 合并后最终回归已通过（19/7/11/5/7/8/6/1/1/2）。下一步 CHAR-02。 |
| 2026-12-28 | lead | CHAR-02 done（**本轮只本地提交，不推送 GitHub**）：`js/heroes/wukong.js` 斗势/千钧一棒钩子、`Player` 起手序号、`Enemy.takeHit` 统一公式 `flat/extraMul/wetMul`、HUD pips 接真实状态；`tests/heroes.mjs` 扩为 7 组；`test:all` 19/7/11/7/7/8/6/1/1/2（序章 50.7s/甲/连击 34/承伤 10；第一章 1-1 28.3s/甲/10 杀、1-2 26.8s/乙/1 杀）；本地提交 `0c334ba`、文档回填 `efafd04`；下一步 CHAR-03。 |
| 2026-12-28 | lead | 按用户指令推送 GitHub：`git push origin main` 将 `056e3af..efafd04`（CHAR-02 功能 `0c334ba` 与回填 `efafd04`）推送到 `origin/main`；未强推，推送后本地与远端一致；下一步 CHAR-03。 |
| 2026-12-28 | lead | CHAR-03 done（**本轮只本地提交，不推送 GitHub**）：`js/heroart-wukong.js` 全套悟空美术/残影/头像/选人卡、悟空专属音效与斗势提示音、`D-wukong` 性能场景；`tests/heroes.mjs` 扩为 8 组；`test:all` 19/7/11/8/7/8/6/1/1/2（序章 50.0s/甲/连击 34/承伤 10；第一章 1-1 32.9s/甲/10 杀、1-2 27.0s/乙/1 杀）；性能 D-wukong p95 33.4ms、A p95 50.0ms（未复现 16.8ms 基线）；`origin/main` 保持 `f2bae7f`；下一步 CHAR-04。 |
| 2026-12-29 | lead | 按用户指令拉取检查并推送 GitHub：`git fetch origin` 后 `origin/main` 仍为 `f2bae7f`、本地领先 2 落后 0；`git push origin main` 将 `f2bae7f..8879780`（CHAR-03 功能 `cdfa9fb` 与回填 `8879780`）推送到 `origin/main`；未强推，推送后本地与远端一致；下一步 CHAR-04。 |
| 2026-12-29 | lead | CHAR-04 done（**本轮只本地提交，不推送 GitHub**）：`js/heroes/bailong.js` 潮湿/龙鳞钩子、`Enemy.wetTime/moveSpeed`、`Renderer._drawWetStatus`、`longlinBreak/longlinReady/wetApply` 音效；`tests/heroes.mjs` 扩为 10 组；`test:all` 19/7/11/10/7/8/6/1/1/2（序章 47.4s/甲/连击 31/承伤 15；第一章 1-1 30.5s/甲/10 杀、1-2 27.3s/乙/1 杀）；性能 A p95 33.5、D-bailong p95 16.8；`origin/main` 保持 `a058c59`；下一步 CHAR-05。 |
| 2026-12-29 | lead | 重试网络成功：按用户“先推送 CHAR-04 再做 CHAR-05”的顺序，`git push origin 9146dae:main` 将 `a058c59..9146dae`（CHAR-04 功能 `30b5e7f` 与回填 `9146dae`）推送到 `origin/main`；未强推，CHAR-05 提交 `e01bff5` 保留在本地未推送；下一步 QLT-02。 |
| 2026-12-29 | lead | CHAR-05 done（**本轮只本地提交，不推送 GitHub**）：`js/heroart-bailong.js` 全套小白龙美术/残影/头像/选人卡、小白龙专属音效；`tests/heroes.mjs` 扩为 11 组；`test:all` 19/7/11/11/7/8/6/1/1/2（序章 49.2s/甲/连击 27/承伤 10；第一章 1-1 30.1s/甲/10 杀、1-2 29.1s/乙/1 杀）；性能 A p95 33.4、D-bailong p95 16.8；`origin/main` 为 `9146dae`（含 CHAR-04），CHAR-05 待推送；下一步 QLT-02。 |
| 2026-12-29 | lead | 按用户指令推送 GitHub：`git push origin main` 将 `9146dae..3a0570a`（CHAR-05 功能 `e01bff5` 与回填 `3a0570a`）推送到 `origin/main`；未强推，推送后本地与远端一致；下一步 QLT-02。 |
| 2026-12-29 | lead | QLT-02 done（**本轮只本地提交，不推送 GitHub**）：`tests/playthrough.mjs` 扩为三角色序章自动通关（玄猿 48.1s/甲/连击 31/承伤 15；悟空 34.9s/甲/连击 31/承伤 0；小白龙 48.3s/甲/连击 46/承伤 0）；`tests/heroes.mjs` 手机组补选回玄猿；`test:all` 19/7/11/11/7/8/6/1/3/2；统一性能 A p95 49.9、B 50.1、D-wukong 50.0、D-bailong 33.4（机器负载偏高、未达 M1 验收线，残余风险）；`origin/main` 保持 `743c4ff`；下一步 CH2-01。 |
| 2026-12-29 | lead | 按用户指令推送 GitHub：`git push origin main` 将 `743c4ff..1c7c0f0`（QLT-02 测试 `55f3195` 与回填 `1c7c0f0`）推送到 `origin/main`；未强推，推送后本地与远端一致；下一步 CH2-01。 |
| 2026-12-29 | lead | CH2-01 done（**完成后已按用户指令推送 GitHub**）：`chapters.js` 注册第二章 `xianyue` 与 2-1/2-2/2-3 波次/文案；`enemies.js` 注册三星道童/观星灵鹤/镇洞石狮/哪吒数值（行为/美术暂占位）；`themes.js` 注册 `xianyue` 占位；`tests/content.mjs` 补第二章断言、`tests/worldmap.mjs` 扩为 9 组（第二章解锁/2-1 进关/2-2 简报）；`test:all` 19/7/11/11/7/9/6/1/3/2；`origin/main` 保持 `b2fb666`；下一步 CH2-02。 |
| 2026-12-29 | lead | 按用户指令推送 GitHub：`git push origin main` 将 `b2fb666..a66c7d2`（CH2-01 功能 `5572fce` 与回填 `a66c7d2`）推送到 `origin/main`；未强推，推送后本地与远端一致；下一步 CH2-02。 |
| 2026-12-29 | lead | CH2-02 done（**本轮只本地提交，不推送 GitHub**）：新增 `js/chapters/xianyue.js` 三类敌人正式 AI/预警/专属美术；`content/enemies.js` 三类 `classId/artId` 去占位；`renderer.js`/`game.js` 新增 `starFeather` 弹道与青白尾迹；`tests/chapters.mjs` 扩为 12 组、`tests/content.mjs` 补去占位、`tests/worldmap.mjs` 2-1 首波改专属类；`test:chapters` 12/12、`test:content` 7/7、`test:worldmap` 9/9、`test:all` 19/7/11/11/12/9/6/1/3/2；`origin/main` 保持 `6c10488`；下一步 CH2-03。 |
| 2026-12-29 | lead | 按用户指令推送 GitHub：`git push origin main` 将 `6c10488..afe39c4`（CH2-02 功能 `1fb9768` 与回填 `afe39c4`）推送到 `origin/main`；未强推，推送后本地与远端一致；下一步 CH2-03。 |
| 2026-12-30 | lead | 推送后状态文档提交 `16318c3 docs(CH2-02): 记录已推送 GitHub 状态` 初推遇 GitHub 连接超时/重置，随后于 CH2-03 提交前重试推送成功，`origin/main` 已更新到 `16318c3`（CH2-03 功能仍为本地提交，未推送）。 |
| 2026-12-30 | lead | CH2-03 done（**本轮只本地提交，不推送 GitHub**）：新增 `js/bosses/nezha.js` 三阶段 Boss、专属美术/预警、`ringDisc`（onceOnly/560 射程）与业火红莲 `groundZones`；`Player.takeHit` 支持 `zoneDamage`；哪吒去占位；`tests/chapters.mjs` 17 组；`tests/progression.mjs` 写入失败组 `battleTime` 竞态加固；`test:chapters` 17/17、`test:content` 7/7、`test:worldmap` 9/9，`test:all` 19/7/11/11/17/9/6/1/3/2；下一步 CH2-04。 |
| 2026-12-30 | lead | 按用户指令推送 GitHub：`git push origin main` 将 `16318c3..859f6e7`（CH2-03 功能 `b66c68f` 与回填 `859f6e7`）推送到 `origin/main`；未强推，推送后本地与远端一致；下一步 CH2-04。 |
| 2026-12-30 | lead | CH2-03 已推送状态记录提交 `e36858a docs(CH2-03): 记录已推送 GitHub 状态` 初推遇 GitHub 连接重置/443 超时，随后补推成功；`origin/main` 更新至 `e36858a`（CH2-03 功能/回填/状态文档均已推送）。 |
| 2026-12-30 | lead | CH2-04 done（**本轮只本地提交，不推送 GitHub**）：`themes.js` `xianyue` 正式 palette/music（battle 96、boss 126、menu 66 回退、18 星屑）；`backdrop.js` `_buildXianyue`/`_drawXianyueAmbient` 星雾松月静态+动态背景；`tests/chapters.mjs` 扩为 18 组，`tests/content.mjs` 主题断言同步；`test:chapters` 18/18、`test:all` 19/7/11/11/18/9/6/1/3/2；下一步 CH2-05。 |
| 2026-12-31 | lead | 拉取 `origin/main` 至 `07b016e`（含 CHAR-03~05、QLT-02、CH2-01~04；CH2-04 已推送），与本地 STORY-01 合并；代码/测试保留三英雄/第二章新功能 + STORY-01 战前/战后对话与跳过确认，文档以远端最新为基回填 STORY-01；`node --check` 全部通过；`npm run test:all` **19/7/11/14/11/18/9/6/1/3/2**（玄猿 49.7s/甲/连击 27/承伤 25；悟空 35.2s/甲/连击 31/承伤 0；小白龙 48.6s/甲/连击 46/承伤 0；1-1 29.2s/甲/10 杀、1-2 27.3s/乙/1 杀）；合并提交未推送 GitHub；下一步 CH2-05。 |
| 2026-12-31 | lead | 按用户指令推送 GitHub：`git fetch origin` 确认 `origin/main` 仍为 `07b016e`、本地领先 7 落后 0；`git push origin main` 将 `07b016e..8631d09`（STORY-01 四个提交、`5676a5d`、合并 `397a437`、回填 `8631d09`）推送到 `origin/main`；未强推，推送后本地与远端一致 `8631d09`；下一步 CH2-05。 |
