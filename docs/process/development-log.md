# 开发日志

> 规范：**最新条目在最上方**；每次任务完成/发现重要问题/调参/决策都追加一条。
> 每条写：日期、任务 ID、一句话结论、做了什么、改了哪些文件、验证命令/结果、未完成/风险、下一步/材料链接。
> 材料按 [README.md](README.md) 第 5 节归档；未实测不写“已优化/已通过”。
> 模板（可复制）：

```text
### YYYY-MM-DD · TASK-ID · 一句话结论
- 做了什么：
- 改动文件：
- 验证（命令/结果）：
- 数据/材料：
- 未完成 / 风险：
- 下一步：
```

---

### 2026-12-31 · CH3-02 · 南天兵/御剑仙官/金甲天将正式 AI、预警、飞剑弹道与专属美术（完成并推送 GitHub）

- 状态：代码/测试提交 `e0164ca feat(CH3-02): 实现南天兵/御剑仙官/金甲天将正式 AI、弹道与专属美术` + 文档/材料 `af87d84 docs(CH3-02): 回填三敌人 AI/美术、测试与 M6 进度`；**已按用户“继续下一步”推送 `origin/main`（`ca52ea5..af87d84`，未强推）**；推送后本地与 `git ls-remote origin refs/heads/main` 一致 `af87d84`，工作区干净。
- 做了什么：
  - 新增 `js/chapters/tianting.js`（`index.html` 在 `chapters/xianyue.js` 后加载）：`NantianBingEnemy`（银枪突刺 0.50s 蓄力→直线 180×50、17 伤害/击退 300/挑飞 100→收招 0.4s/冷却 0.9s；细长虚线矩形预警 + 银蓝甲/红缨盔/银枪美术）；`YujianXianguanEnemy`（双剑逐风 0.58s 蓄力→两把 `flyingSword` 间隔 0.16s、460 速/12 半径/10 伤害/`onceOnly`，按玩家速度 ×0.18s 外推预判；0.5s 收招/1.35s 冷却；双虚线+落点圈预警+道袍/双剑美术）；`JinjiaTianjiangEnemy`（精英护甲/破势 120：戟扫 0.60s 扇形 190/0.72、24 伤害/击退 360/挑飞 200；震岳踏 0.80s 落点圈 190/前 80、28 伤害/击退 520/挑飞 360；收招 0.55s/冷却 1.2s；硬直 1.15s、承伤 +15%；金甲/红披风/长戟美术与扇形/落点圈预警）。
  - `js/game.js`/`js/renderer.js` 新增 `flyingSword` 尾迹/落地/命中粒子与金柄青白剑身绘制（纯扁平填充，无逐帧 filter/shadowBlur/渐变）；`js/content/enemies.js` 三敌人 `classId/artId` 去占位（`wanglingguan` 仍 `chiyan` 占位，CH3-03 正式化）。
  - `tests/chapters.mjs` 新增 5 组（CH3-02 注册/美术、南天兵、御剑仙官、金甲天将两招式与范围、金甲天将破势硬直），`test:chapters` 18→**23**；`tests/content.mjs`/`tests/worldmap.mjs` 同步去占位断言（3-1 首波断言 `NantianBingEnemy`）。
- 改动文件：`js/chapters/tianting.js`、`js/game.js`、`js/renderer.js`、`js/content/enemies.js`、`index.html`、`tests/chapters.mjs`、`tests/content.mjs`、`tests/worldmap.mjs`；材料 `docs/process/materials/2026-12-31-CH3-02-tianting-enemies.md`、`2026-12-31-CH3-02-test-output.txt`、`2026-12-31-CH3-02-3-1-enemies.png`、`2026-12-31-CH3-02-3-2-wave1.png`；文档 `status.md`、`v1.0-master-plan.md`、`chapters.md`、`testing.md`、`performance.md`、`architecture.md`、`data-schema.md`、`README.md`、`docs/README.md`、`AGENTS.md`、本日志。
- 验证（命令/结果）：`npm run test:chapters` **23/23**；`npm run test:content` **7/7**；`npm run test:worldmap` **10/10**；`npm run test:all` **19/7/11/14/11/23/10/6/1/3/2/1/3**（exit 0，无页面/console error）；`node --check` 新/改 JS、MJS 通过。本轮未重跑 `test:perf`（按章节流程留 CH3-05 统一性能验收）。
- 数据/材料：[CH3-02 材料](../process/materials/2026-12-31-CH3-02-tianting-enemies.md)、[test output](../process/materials/2026-12-31-CH3-02-test-output.txt)、截图 `2026-12-31-CH3-02-3-1-enemies.png`（三敌同屏/飞剑）与 `2026-12-31-CH3-02-3-2-wave1.png`（3-2 首波）。
- 未完成 / 风险：王灵官仍为 `ChiyanBoss` 占位（CH3-03）；`tianting` 主题背景/配乐仍回退序章（CH3-04）；第三章自动通关/手机/统一性能/试玩留 CH3-05；人工长时试玩/音频听感未做；无外部依赖、临时文件在 `.tmp/`。
- 下一步：**M6 第三章 · 天庭 CH3-03 王灵官三阶段 Boss**。

---

### 2026-12-31 · CH3-01 · 第三章天庭数据/文案切片完成（完成并推送 GitHub）

- 状态：代码/测试提交 `abe066b feat(CH3-01): 新增天庭章节数据、四敌人与主题占位` + 文档/材料 `226dc12 docs(CH3-01): 回填天庭数据切片、测试与 M6 进度`；**已按用户“按计划推进”推送 `origin/main`（`fb4637b..226dc12`，未强推）**；推送后本地与 `git ls-remote origin refs/heads/main` 一致 `226dc12`，工作区干净。
- 做了什么：
  - `js/content/chapters.js`：注册 `tianting`（order 3，天庭 / 南天问法，themeId `tianting`）与 `3-1 南天门`（mob 3 波：2×南天兵 / 2×南天兵+1×御剑仙官 / 3×南天兵+2×御剑仙官）、`3-2 通明殿`（elite 3 波，最终波 1×金甲天将+1×南天兵+1×御剑仙官）、`3-3 灵霄殿外`（boss 1 波，王灵官@1118）的文案/坐标/回息/横幅/parTime。
  - `js/content/enemies.js`：注册 `nantian_bing`（128/17/3/166/50×104）、`yujian_xianguan`（84/14/1/125/46×98）、`jinjia_tianjiang`（400/28/7/96/90×150/破势 120/护甲/精英）、`wanglingguan`（1500/22/5/155/110×184/破势 145/Boss/阈值 0.60,0.30/金鞭镇门·三目神光·火轮雷罚）；切片阶段 `classId/artId` 暂映射 `scout/archer/brute/chiyan` 占位。
  - `js/content/themes.js`：注册 `tianting` 主题占位（`skyTop '#18264a'`/`skyBottom '#f0c97a'`/`accent '#ffd36e'` 等 palette + `ambient {kind:'feather',count:18}`）；未配置 music，`Backdrop`/`Audio` 当前回退序章，正式金云玉柱主题留 CH3-04。
  - `tests/content.mjs`：初始计数更新为 4 章/9 关/15 敌/4 主题；警告断言改为缺 `lingshan/yuxugong`；新增天庭章节/关卡/波次、四敌人数值与阶段、占位映射、`tianting` 主题占位断言。
  - `tests/worldmap.mjs`：新增第 10 组，用 `0-1/1-1/1-2/2-1/2-2/2-3` 首通进度验证已启 4/6 章、`tianting` 解锁、3-1 可挑战/3-2·3-3 未解锁、3-1 简报/首波两只南天兵（占位类）、3-1 胜利后下一关 3-2 通明殿简报。
  - 未新增运行时代码分支、未改既有数值/时序/存档 schema；本轮为数据/文案切片。
- 改动文件：`js/content/chapters.js`、`js/content/enemies.js`、`js/content/themes.js`、`tests/content.mjs`、`tests/worldmap.mjs`；材料 `docs/process/materials/2026-12-31-CH3-01-tianting-data.md`、`2026-12-31-CH3-01-test-output.txt`、`2026-12-31-CH3-01-tianting-map.png`、`2026-12-31-CH3-01-3-1-intro.png`、`2026-12-31-CH3-01-3-1-battle.png`；文档 `status.md`、`v1.0-master-plan.md`、`chapters.md`、`testing.md`、`architecture.md`、`data-schema.md`、`README.md`、`docs/README.md`、`AGENTS.md`、本日志。
- 验证（命令/结果）：`npm run test:content` **7/7**；`npm run test:worldmap` **10/10**；`npm run test:all` **19/7/11/14/11/18/10/6/1/3/2/1/3**（桌面 19/19、内容 7/7、进度 11/11、剧情 14/14、角色 11/11、章节 18/18、大地图 10/10、手机 6/6、第一章移动 1/1、序章自动通关 3/3、第一章自动通关 2/2、第二章移动 1/1、第二章自动通关 3/3；exit 0，无页面/console error）；`node --check` 数据/测试文件通过。CH3-01 无运行时/渲染/音频改动，`test:perf` 未重跑。
- 数据/材料：[CH3-01 材料](../process/materials/2026-12-31-CH3-01-tianting-data.md)、[test output](../process/materials/2026-12-31-CH3-01-test-output.txt)、截图 `2026-12-31-CH3-01-tianting-map.png` / `2026-12-31-CH3-01-3-1-intro.png` / `2026-12-31-CH3-01-3-1-battle.png`。
- 未完成 / 风险：仅数据/文案切片；3-1 战斗画面仍落霞谷背景+赤尾妖卒占位美术，王灵官暂由 `ChiyanBoss` 运行（招式非正式王灵官 AI）；正式 AI/美术/预警留 CH3-02、王灵官正式 Boss 留 CH3-03、主题背景/配乐留 CH3-04、自动通关/移动端/性能留 CH3-05；无外部依赖、临时文件在 `.tmp/`。
- 下一步：**M6 第三章 · 天庭 CH3-02 南天兵/御剑仙官/金甲天将正式 AI、预警、弹道与专属程序化美术**。

---

### 2026-12-31 · CH2-05 · 第二章自动通关/移动端/性能验收完成，M5 收口（完成并推送 GitHub）

- 状态：代码/测试提交 `0b37566 test(CH2-05): 新增第二章自动通关、移动端与 E-nezha 性能场景` + 文档/材料提交 `5266472 docs(CH2-05): 回填第二章测试、性能与 M5 收口记录`；**已按用户“按照计划进行下一步开发”推送 `origin/main`（`e2d4cce..5266472`，未强推）**；推送后本地 `HEAD` 与 `git ls-remote origin refs/heads/main` 一致 `5266472`，工作区干净。
- 做了什么：
  - 新增 `tests/chapter2-playthrough.mjs`（3 组）与 `npm run test:chapter2`：v2 进度种子解锁第二章；桌面大地图→2-1 三星坪（3 波 10 杀：道童/灵鹤）→2-2 听道崖（3 波 10 杀：含精英镇洞石狮、震地吼/石扑/破势硬直）→2-3 三星殿前（哪吒 1350 血、65%/30% 两段转场、火尖枪/乾坤圈/混天绫/三连四连刺/风火轮/业火红莲）→结算；机器人只发 `input.setVirtual`，不改数值/坐标/波次；断言每关击杀/解锁/记录/结算与「哪吒伏诛」。
  - 新增 `tests/chapter2-mobile.mjs`（1 组）与 `npm run test:chapter2-mobile`：手机竖屏 390×844 章节卡→斜月三星洞浮窗→2-1 三星坪简报（theme xianyue）→战斗、16:9 画布/信息板/6 个 ≥60px 触控按钮/首波两只专属 `SanxingDaotongEnemy`。
  - `tests/perf.mjs` 新增 `E-nezha` 场景并加入 `ALL_SCENARIOS`：写进度解锁 2-3，真实简报→开战；夹具将哪吒血量置 25% 首次命中触发第三阶段「业火红莲」，玩家固定在 Boss 身后 80px、无敌并持续四段 10s；覆盖三头六臂/火区/乾坤圈/风火轮/连刺的阶段 3 负载。
  - `package.json`：`test:all` 追加 `test:chapter2-mobile`、`test:chapter2`。
- 改动文件：`tests/chapter2-playthrough.mjs`、`tests/chapter2-mobile.mjs`、`tests/perf.mjs`、`package.json`；材料 `docs/process/materials/2026-12-31-CH2-05-testing.md`、`2026-12-31-CH2-05-test-output.txt`、`2026-12-31-CH2-05-perf.json/.log`、`2026-12-31-CH2-05-desktop-nezha.png`、`2026-12-31-CH2-05-mobile-2-1.png`；文档 `status.md`、`v1.0-master-plan.md`、`chapters.md`、`testing.md`、`performance.md`、`architecture.md`、`data-schema.md`、`README.md`、`docs/README.md`、`AGENTS.md`、本日志。
- 验证（命令/结果）：
  - `npm run test:all` → **桌面 19/19、内容 7/7、进度 11/11、剧情 14/14、角色 11/11、章节 18/18、大地图 9/9、手机 6/6、第一章移动 1/1、序章自动通关 3/3、第一章自动通关 2/2、第二章移动 1/1、第二章自动通关 3/3**（即 19/7/11/14/11/18/9/6/1/3/2/1/3，exit 0，无页面/console error）；`node --check` 新增/修改 JS/MJS 全过。
  - 第二章全量当次：2-1 **32.4s/甲**/10 杀/连击 11/承伤 8/命中 36/技能 5/完美闪避 7；2-2 **69.2s/甲**/10 杀/连击 18/承伤 71/命中 45/技能 10/完美闪避 18；2-3 **58.0s/乙**/1 杀/连击 28/承伤 114/命中 51/技能 9/完美闪避 6。因随机选招/掉落另独立复跑 2 次均 3/3：复跑 1（2-1 32.1s/甲、2-2 53.1s/甲、2-3 43.6s/甲）、复跑 2（2-1 31.0s/甲、2-2 57.2s/甲、2-3 41.9s/甲）。
  - `npm run test:perf -- --runs=3 --scenarios=A,E-nezha --out=docs/process/materials/2026-12-31-CH2-05-perf.json`（macOS arm64 Apple M2 8 核/16GB/Chrome 159 headless/1280×720 DPR2/balanced/seed 20261225，3×10s）：A p50 16.7 / p95 16.7 / p99 16.8 / max 16.8ms、>50ms 0、longtask 0、命中 48；E-nezha p50 16.7 / p95 16.7（16.7/16.8/16.7）/ p99 16.8 / max 16.8ms、>50ms 0、longtask 0、命中 22。A/E-nezha 均达 p95≤20ms；环境与历史 Windows 不同，仅作同机对照，不推翻 CH1-05/QLT-02 历史残余风险。
- 数据/材料：[CH2-05 材料](../process/materials/2026-12-31-CH2-05-testing.md)、[test output](../process/materials/2026-12-31-CH2-05-test-output.txt)、[perf JSON](../process/materials/2026-12-31-CH2-05-perf.json)、[perf log](../process/materials/2026-12-31-CH2-05-perf.log)、桌面截图 `2026-12-31-CH2-05-desktop-nezha.png`（哪吒 · 业火红莲/三头六臂/3 火区）、手机截图 `2026-12-31-CH2-05-mobile-2-1.png`。
- 未完成 / 风险：第二章自动通关用玄猿（与 CH1-05 同口径），悟空/小白龙第二章全量留 QLT-10；自动通关存在随机时长/承伤波动（已 3 次全过并记录范围）；人工长时试玩/真机触控/音频听感未做；本次性能只跑 A+E-nezha，未重跑 B/C-menu/C-battle/D-wukong/D-bailong；无外部依赖、临时文件在 `.tmp/`。
- 下一步：**M6 第三章 · 天庭 CH3-01 南天门/通明殿/灵霄殿外波次数据与文案**（M5 斜月三星洞已收口）。

---

### 2026-12-31 · STORY-01 · 推送合并结果与进度回填到 GitHub（完成）

- 状态：`git -c http.version=HTTP/1.1 fetch origin` 确认 `origin/main` 仍为 `07b016e`、本地 `main` 领先 7 落后 0；`git -c http.version=HTTP/1.1 push origin main` 成功，`07b016e..8631d09` 推送到 `origin/main`（STORY-01 四个提交 `35c3015`/`b85a240`/`eaf4e9e`/`fc7bc59`、旧合并 `5676a5d`、合并提交 `397a437`、回填 `8631d09`）；未强推。推送后本地 `HEAD` 与 `git ls-remote origin refs/heads/main` 一致为 `8631d09`。
- 验证：本次只做 fetch/push 与状态文档回填，未改运行时代码；沿用 2026-12-31 合并后 `npm run test:all` 结果 19/7/11/14/11/18/9/6/1/3/2 与 `node --check` 全通过；工作区干净。本次未重跑 `test:perf`，CH1-05/QLT-02 性能残余风险保留。
- 改动文件：`AGENTS.md`、`README.md`、`docs/README.md`、`docs/plans/status.md`、`docs/plans/v1.0-master-plan.md`、`docs/tech/{architecture,performance,testing}.md`、本日志（推送状态回填）；运行时代码/测试无改动。
- 未完成 / 风险：CH2-05 未做；STORY-01 立绘不随三英雄切换、1-1/1-2/2-1~2-3 暂无对话脚本；headless 未做人耳听感验收。
- 下一步：**CH2-05 第二章内容/通关/移动/性能测试与记录**。

---

### 2026-12-31 · STORY-01 + 同步 origin/main · 合入最新主线并保留序章剧情对话（本地完成，未推送 GitHub）

- 状态：`git fetch origin` 首次因 HTTP/2 framing 失败，改用 `git -c http.version=HTTP/1.1 fetch origin` 成功，远端最新为 `origin/main` `07b016e`（含 CHAR-03~05、QLT-02、CH2-01~04；CH2-04 已推送）。本地 `main` 原有 STORY-01 四个提交（`35c3015`/`b85a240`/`eaf4e9e`/`fc7bc59`）及上次未完成且未提交的合并解决现场；先备份现场文件到 `.tmp/pull-backup-20261231/`，完成旧合并 `5676a5d`（合入 CHAR-02 `f2bae7f`），再合入 `07b016e`，合并提交 `397a437`（**本地合并，未推送 GitHub**）。
- 冲突处理：`index.html` 同时保留 `content/dialogues.js` 与 `heroes/wukong.js`/`heroes/bailong.js`；`tests/playthrough.mjs` 保留 QLT-02 三角色自动通关，并在每个角色机器人结束后走真实战后对话/跳过确认再断言结算；`tests/progression.mjs` 保留 `enterPrologueBattle` 与 `battleTime>0.05` 等待；`tests/heroes.mjs` 的 CHAR-04 入口迁 `enterPrologueBattle`；10 份文档以远端最新为基补回 STORY-01 记录，未删除三英雄/第二章/QLT-02 记录。
- 验证：`node --check` 全部 JS/MJS 通过；`npm run test:all` → **桌面 19/19、内容 7/7、进度 11/11、剧情 14/14、角色 11/11、章节 18/18、大地图 9/9、手机 6/6、第一章移动 1/1、序章自动通关 3/3（玄猿 49.7s/甲/连击 27/承伤 25；悟空 35.2s/甲/连击 31/承伤 0；小白龙 48.6s/甲/连击 46/承伤 0）、第一章自动通关 2/2（1-1 29.2s/甲/10 杀、1-2 27.3s/乙/1 杀）**；原始输出见本轮临时文件 `.tmp/pull-backup-20261231/test-all.log`（未入库）。本次合并**未重跑 `test:perf`**，STORY-01 旧基线 1 轮与 CH1-05/QLT-02 残余风险继续保留。
- 数据/材料：[STORY-01 材料](../process/materials/2026-12-28-STORY-01-prologue-dialogue.md)（含截图、perf JSON、test-all log）、[ADR-0014](decisions.md)；本次合并未新增材料文件。
- 未完成 / 风险：合并提交未推送 GitHub；CH2-05 未做；STORY-01 立绘为通用主角/守谷老人 SVG，不随三英雄切换；`1-1/1-2/2-1~2-3` 暂无对话脚本；headless 未做人耳听感验收；性能未重测。
- 下一步：**CH2-05 第二章内容/通关/移动/性能测试与记录**；如需推送，先再次 `git fetch origin` 确认无新提交，再普通推送（不强推），并回填推送状态。

---

### 2026-12-30 · CH2-04 · 斜月三星洞主题背景与配乐（本地完成，不推送 GitHub）

- 状态：本地提交 `66486e1 feat(CH2-04): 接入斜月三星洞星雾松月背景与主题配乐`；**按用户既定偏好只做本地提交，不推送 GitHub**。`origin/main` 为 `e36858a`（CH2-03 代码/测试 `859f6e7` 与状态文档 `e36858a` 均已推送）；CH2-04 仅保留在本地。
- 做了什么：`js/content/themes.js` 的 `xianyue` 正式化——冷青/月白 palette（`skyTop '#081228'`/`skyBottom '#23465e'`/`ground '#162633'`/`accent '#cfe8f5'`/ridge/mist/star/pine）、`ambient {kind:'star',count:18}`、`music.battle`（tempo 96，16 步旋律/4 步低音）与 `music.boss`（tempo 126），menu 回退 66；`js/backdrop.js` 新增 `_buildXianyue`/`_xianyueHall` 静态背景层（星河倒悬、斜月与三星连珠、三层远山、听道崖峭壁、三星殿三重檐道宫与石阶、古松群、石板地纹、青石星灯与蓝星旗幡替代火盆红幅）与 `_drawXianyueAmbient`（月晕呼吸、星灯辉、松间薄雾、18 星屑飘落），接入 `build`/`drawAmbient` 分支；无逐帧 `ctx.filter`/`shadowBlur`/全屏渐变。`tests/chapters.mjs` 新增主题组（扩为 18 组），`tests/content.mjs` 同步正式主题断言。
- 视觉修正：首版 `destination-out` 在透明背景画布挖缺口形成黑圆、内弧角度反相导致月牙细窄且靠近提示条；改为双二次贝塞尔 C 形弯月放在左侧 `(330,238)` 避开中央横幅，截图复核确认斜月/三星/道宫/松影/星屑清晰。
- 验证：`npm run test:chapters` **18/18**；`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 11/11、章节 18/18、大地图 9/9、移动 6/6、第一章移动 1/1、序章自动通关 3/3、第一章自动通关 2/2**；`node --check` 通过。原始输出：`docs/process/materials/2026-12-30-CH2-04-test-output.txt`。
  - 最近一次自动通关：序章玄猿 52.2s/甲/连击 18/承伤 24、悟空 34.6s/甲/连击 30/承伤 0、小白龙 52.1s/甲/连击 46/承伤 0；第一章 1-1 31.7s/甲/10 杀、1-2 25.9s/甲/1 杀。
- 数据/材料：[CH2-04 材料](../process/materials/2026-12-30-CH2-04-xianyue-theme.md)、`2026-12-30-CH2-04-2-1-xianyue-theme.png`、`2026-12-30-CH2-04-2-3-nezha-theme.png`、`2026-12-30-CH2-04-test-output.txt`。
- 同步文档：`docs/plans/status.md`、`docs/plans/v1.0-master-plan.md`、`docs/README.md`、`README.md`、`AGENTS.md`、`docs/design/chapters.md`、`docs/tech/architecture.md`、`docs/tech/testing.md`、`docs/tech/data-schema.md`、本日志。
- 未完成 / 风险：第二章自动通关/移动端/统一性能复测/试玩未做（CH2-05）；人工音频听感未做；CH2-04 本轮只本地提交（本地 `main` 领先 `origin/main`）。
- 下一步：**CH2-05 第二章内容/通关/移动/性能测试与记录**（完成后 M5 收口）。

### 2026-12-30 · CH2-03 · 哪吒三阶段 Boss（完成并推送 GitHub）

- 状态：本地提交 `b66c68f feat(CH2-03): 实现哪吒三阶段 Boss 正式招式与专属美术` + 文档回填 `859f6e7 docs(CH2-03): 回填本地提交与验证记录`；**已按用户指令推送 GitHub**（`16318c3..859f6e7`，未强推）；`origin/main` 为 `859f6e7`。
- 做了什么：新增 `js/bosses/nezha.js`（`NezhaBoss extends BossEnemyBase`）与 `BOSS_ART.nezha`（在 `xianyue.js` 注册专属三头六臂/业火红莲/风火轮/混天绫美术与预警）；`index.html` 在 `juling.js` 后加载；`content/enemies.js` `nezha` 去占位。实现火尖枪突刺（0.52s/260×72/20/击退 400/挑飞 220）、乾坤圈（0.58/0.60/0.55s，1/3/5 枚扇形 ±0.25/±0.40rad，480 速/22 半径/560 射程，16/14/12 伤害，`onceOnly` 同目标一次）、混天绫横扫（0.55s 扇形 190/0.70rad/15）、三连刺（0.50s 起 3×14 间隔 0.16）、风火轮冲锋（0.60s 预警后 720 速/22）、业火红莲（0.80s 预热 3×100 火区，燃烧 2.0s 每 0.5s 6 伤害不击退、0.45s 独立无敌、离开即停、Boss 死亡清除）、四连刺（0.45s 起 4×14 间隔 0.14）；65%/30% 转场无敌 1.0s/1.1s 不重复。`Player.takeHit` 增 `zoneDamage`/`invulnDuration`；`Game`/`Renderer` 接入 `ringDisc`/`groundZones`。`tests/chapters.mjs` 扩为 17 组，`tests/content.mjs` 更新去占位断言；新增材料、4 张截图与最终 `test:all` 原始输出。
- 测试捕获并修复的真实缺陷：① 乾坤圈 `onceOnly` 初版只防销毁未防重复结算，穿透身体多帧连扣（144 伤害），修复为命中后 `q.hitPlayer=true`；② 多段刺 `_windBase` 被置 0 导致首刺第 1 帧打出，修复为首刺蓄力 0.50/0.45；③ 火区 0.5s 跳伤被默认 0.72s 无敌吞掉，修复为 `zoneDamage` 默认 `0.45s` 无敌；④ 三头并排拥挤与混天绫圆环造型，截图复核后改为八字错落三头与飘带。
- 测试竞态加固：`tests/progression.mjs` 写入失败组固定 `sleep(60)` 在高负载下 `battleTime` 仍为 0 导致 `bestTime=null`（单独重跑 11/11 通过确认竞态）；改为 `waitForFunction(() => game.battleTime > 0.05)`，断言不变。
- 验证：`npm run test:chapters` **17/17**；`npm run test:content` **7/7**；`npm run test:worldmap` **9/9**；`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 11/11、章节 17/17、大地图 9/9、移动 6/6、第一章移动 1/1、序章自动通关 3/3、第一章自动通关 2/2**；`node --check` 通过。原始输出：`docs/process/materials/2026-12-30-CH2-03-test-output.txt`。
  - 最近一次自动通关：序章玄猿 51.7s/甲/连击 24/承伤 14、悟空 34.4s/甲/连击 31/承伤 0、小白龙 50.4s/甲/连击 45/承伤 0；第一章 1-1 31.7s/甲/10 杀、1-2 27.2s/乙/1 杀。
- 数据/材料：[CH2-03 材料](../process/materials/2026-12-30-CH2-03-nezha-boss.md)、`2026-12-30-CH2-03-2-3-intro.png`、`2026-12-30-CH2-03-nezha-phase1-spear.png`、`2026-12-30-CH2-03-nezha-phase2-ring.png`、`2026-12-30-CH2-03-nezha-phase3-lotus.png`、`2026-12-30-CH2-03-test-output.txt`。
- 同步文档：`docs/plans/status.md`、`docs/plans/v1.0-master-plan.md`、`docs/README.md`、`README.md`、`AGENTS.md`、`docs/design/chapters.md`、`docs/tech/architecture.md`、`docs/tech/testing.md`、`docs/tech/data-schema.md`、本日志。
- 未完成 / 风险：`xianyue` 背景/配乐仍回退序章（CH2-04）；第二章自动通关/移动端/性能/试玩未做（CH2-05）；未做性能复测。**已推送 `origin/main` `859f6e7`**（随后状态回填提交亦已推送）。
- 下一步：**CH2-04 斜月三星洞主题背景与配乐（星雾松月、18 星屑、主题 battle/boss 曲目）**。

### 2026-12-29 · CH2-02 · 三星道童/观星灵鹤/镇洞石狮正式 AI、预警、弹道与专属美术（完成并推送 GitHub）

- 状态：本地提交 `1fb9768 feat(CH2-02): 实现三星道童、观星灵鹤与镇洞石狮正式 AI 美术` + 文档回填 `afe39c4 docs(CH2-02): 回填本地提交与验证记录`；**已按用户指令推送 GitHub**（`6c10488..afe39c4`，未强推）；`origin/main` 为 `afe39c4`。
- 做了什么：新增 `js/chapters/xianyue.js` 注册 `SanxingDaotongEnemy`（蓄力 0.46s、两连刺间隔 0.12s、每击 8 伤害/reach 140/击退 160、收招 0.4s、冷却 0.85s）、`GuanxingLingheEnemy`（蓄力 0.60s、三枚 `starFeather` ±0.22rad/430 速/12 半径/9 伤害/120 击退、收招 0.5s、冷却 1.35s）、`ZhendongShishiEnemy`（精英/护甲/105 破势；震地吼 0.72s 半径 170/圆心前 80/22 伤害/击退 420/挑飞 220；石扑 0.55s 直线 260×90/20 伤害/击退 380；收招 0.6s、冷却 1.2s；硬直 1.15s/+15% 承伤）及三套专属 `drawFull`/`telegraph`；`index.html` 在 `huaguoshan.js` 后加载；`content/enemies.js` 三类 `classId/artId` 去占位（哪吒仍 `chiyan`）；`renderer.js` 新增 `starFeather` 绘制，`game.js` 增加星羽青白尾迹/落地/命中粒子；`tests/chapters.mjs` 新增 5 组（扩为 12 组）、`tests/content.mjs` 补去占位断言、`tests/worldmap.mjs` 2-1 首波改专属类；新增材料、4 张截图与最终 `test:all` 原始输出。
- 改动文件：`js/chapters/xianyue.js`（新增）、`index.html`、`js/content/enemies.js`、`js/renderer.js`、`js/game.js`、`tests/chapters.mjs`、`tests/content.mjs`、`tests/worldmap.mjs`；文档/材料见下。
- 验证：`npm run test:chapters` **12/12**；`npm run test:content` **7/7**；`npm run test:worldmap` **9/9**；`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 11/11、章节 12/12、大地图 9/9、移动 6/6、第一章移动 1/1、序章自动通关 3/3、第一章自动通关 2/2**；`node --check` 通过。最终原始输出：`docs/process/materials/2026-12-29-CH2-02-test-output.txt`。
  - 最近一次全量回归：序章玄猿 46.9s/甲/6 杀/连击 34/承伤 0/命中 64/技能 7/拾取 1；悟空 34.1s/甲/6 杀/连击 31/承伤 0/命中 50/技能 5/拾取 2；小白龙 47.1s/甲/6 杀/连击 45/承伤 0/命中 67/技能 6/拾取 2。第一章 1-1 34.6s/甲/10 杀/连击 9/承伤 63/命中 33/技能 5；1-2 26.8s/乙/1 杀/连击 13/承伤 88/命中 32/技能 4。
- 数据/材料：[CH2-02 材料](../process/materials/2026-12-29-CH2-02-enemies.md)、`2026-12-29-CH2-02-2-1-daotong-linghe.png`、`2026-12-29-CH2-02-2-2-shishi-slam.png`、`2026-12-29-CH2-02-2-2-shishi-pounce.png`、`2026-12-29-CH2-02-2-2-shishi-stagger.png`、`2026-12-29-CH2-02-test-output.txt`。
- 同步文档：`docs/plans/status.md`、`docs/plans/v1.0-master-plan.md`、`docs/README.md`、`README.md`、`AGENTS.md`、`docs/design/chapters.md`、`docs/tech/architecture.md`、`docs/tech/testing.md`、`docs/tech/data-schema.md`、本日志。
- 未完成 / 风险：哪吒仍 `chiyan` 占位（CH2-03）；`xianyue` 背景/配乐仍回退序章（CH2-04）；第二章自动通关/移动端/性能/试玩未做（CH2-05）；未做性能复测（`test:perf` 仍独立）。**已推送 `origin/main` `afe39c4`**。
- 下一步：**CH2-03 哪吒 3 阶段 Boss（莲花化身/三头六臂/业火红莲；火尖枪/乾坤圈/混天绫/风火轮/业火红莲等正式招式与专属美术/预警）**。

### 2026-12-29 · CH2-01 · 第二章斜月三星洞数据/文案切片（完成并推送 GitHub）

- 状态：本地提交 `5572fce feat(CH2-01): 新增第二章斜月三星洞数据与文案` + 文档回填 `a66c7d2 docs(CH2-01): 回填本地提交与验证记录`；**已按用户指令推送 GitHub**（`b2fb666..a66c7d2`，未强推）；`origin/main` 为 `a66c7d2`。
- 做了什么：`js/content/chapters.js` 注册第二章 `xianyue`（order 2，斜月三星洞/三星问心）与 `2-1 三星坪`（小怪 3 波）/`2-2 听道崖`（精英 3 波）/`2-3 三星殿前`（Boss 1 波），落章节诗句/引言、关卡诗句/描述/目标、波次敌人/坐标、非最终波 `clearHeal {hp:16,mp:16}` 与清波横幅；`js/content/enemies.js` 注册 `sanxing_daotong`、`guanxing_linghe`、`zhendong_shishi`、`nezha` 数值/阶段元数据（暂映射 `scout/archer/brute/chiyan` 占位类与美术）；`js/content/themes.js` 注册 `xianyue` 占位 palette/18 星屑；`tests/content.mjs` 补第二章断言与计数 3 章/6 关/11 敌/3 主题；`tests/worldmap.mjs` 扩为 9 组（1-2 首通→第二章解锁→2-1 可挑战/首波→2-1 胜利→2-2 简报）；新增材料、三张截图与最终 `test:all` 原始输出。
- 改动文件：`js/content/chapters.js`、`js/content/enemies.js`、`js/content/themes.js`、`tests/content.mjs`、`tests/worldmap.mjs`；文档/材料见下。
- 验证：`npm run test:content` **7/7**；`npm run test:worldmap` **9/9**；`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 11/11、章节 7/7、大地图 9/9、移动 6/6、第一章移动 1/1、序章自动通关 3/3、第一章自动通关 2/2**；`node --check` 通过。最终原始输出：`docs/process/materials/2026-12-29-CH2-01-test-output.txt`。
  - 最近一次全量回归：序章玄猿 48.9s/甲/6 杀/连击 27/承伤 10/命中 63/技能 8/拾取 2；悟空 35.2s/甲/6 杀/连击 31/承伤 0/命中 49/技能 5/拾取 2；小白龙 47.6s/甲/6 杀/连击 44/承伤 0/命中 66/技能 6/拾取 3。第一章 1-1 33.5s/乙/10 杀/连击 9/承伤 72/命中 35/技能 5；1-2 29.2s/乙/1 杀/连击 12/承伤 88/命中 34/技能 4。
- 数据/材料：[CH2-01 材料](../process/materials/2026-12-29-CH2-01-xianyue-data.md)、`2026-12-29-CH2-01-xianyue-map.png`、`2026-12-29-CH2-01-2-1-intro.png`、`2026-12-29-CH2-01-2-1-battle.png`、`2026-12-29-CH2-01-test-output.txt`。
- 同步文档：`docs/plans/status.md`、`docs/plans/v1.0-master-plan.md`、`docs/README.md`、`README.md`、`AGENTS.md`、`docs/design/chapters.md`、`docs/tech/architecture.md`、`docs/tech/testing.md`、`docs/tech/data-schema.md`、本日志。
- 未完成 / 风险：CH2-01 仅数据/文案切片；四敌人暂用 `scout/archer/brute/chiyan` 占位行为/美术，哪吒暂由 `ChiyanBoss` 模式运行；`xianyue` 背景/配乐仍回退序章；未做第二章自动通关/移动端/性能（CH2-05）。未做性能复测（无运行时/渲染/音频改动）。**已推送 `origin/main` `a66c7d2`**。
- 下一步：**CH2-02 三星道童/观星灵鹤/镇洞石狮正式 AI、预警、弹道与专属程序化美术**。

### 2026-12-29 · QLT-02 · 三角色回归、移动端/焦点、性能复测与试玩记录（完成并推送 GitHub）

- 状态：本地提交 `55f3195 test(QLT-02): 完成三角色自动通关、移动端与性能试玩记录` + 文档回填 `1c7c0f0 docs(QLT-02): 回填本地提交与验证记录`；**已按用户指令推送 `origin/main`（`743c4ff..1c7c0f0`）**，未强推；`origin/main` 为 `1c7c0f0`。
- 做了什么：`tests/playthrough.mjs` 由单角色扩为三角色独立序章输入闭环自动通关（玄猿/悟空/小白龙各开新页、独立清档；机器人仍只通过 `input.setVirtual` 操作、固定 60Hz 驱动真实游戏；技能门槛改读 `p.skill.cost` 覆盖 28/30/32 灵力）；`tests/heroes.mjs` 手机竖屏组在悟空/小白龙之外补选回玄猿并校验角色卡，覆盖三角色手机选择/持久化/地图同步；`tests/perf.mjs` 统一复测 A/B/D-wukong/D-bailong（原始 JSON 归档）；新增 QLT-02 材料与最终 `test:all` 原始输出文件。无运行时代码/数值/时序/schema 改动。
- 验证：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 11/11、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 3/3、第一章自动通关 2/2**；`node --check` 通过。最终回归原始输出：`docs/process/materials/2026-12-29-QLT-02-three-heroes-test-output.txt`。
  - 序章三角色：玄猿 48.1s/甲/6 杀/连击 31/承伤 15/命中 63/技能 8/拾取 2；悟空 34.9s/甲/6 杀/连击 31/承伤 0/命中 49/技能 5/拾取 2；小白龙 48.3s/甲/6 杀/连击 46/承伤 0/命中 68/技能 5/拾取 1。
  - 第一章：1-1 27.9s/甲/10 杀/连击 11/承伤 58；1-2 26.9s/乙/1 杀/连击 14/承伤 88。
- 性能：`npm run test:perf -- --runs=3 --scenarios=A,B,D-wukong,D-bailong`——A p95 49.9ms（>50ms 12）、B 50.1ms（>50ms 20、longtask 1）、D-wukong 50.0ms（>50ms 12）、D-bailong 33.4ms（>50ms 2）；D-wukong run1 p95 86.09/longtask 23、B run3 p99 147.83/longtask 9、D-bailong run3 longtask 9，机器负载偏高。**未达 3.3 的 A/B p95≤20ms、无 >50ms 帧验收线，未复现 M1 16.8ms 统一基线**；整体作为残余风险记录，不声明性能验收通过或整体改善；未发现某角色专属美术/状态带来可复现额外退化；`test:perf` 仍不进 `test:all`。原始 JSON：`docs/process/materials/2026-12-29-QLT-02-three-heroes-perf.json`。
- 改动文件：`tests/playthrough.mjs`、`tests/heroes.mjs`、`docs/process/materials/2026-12-29-QLT-02-three-heroes.md`、`2026-12-29-QLT-02-three-heroes-test-output.txt`、`2026-12-29-QLT-02-three-heroes-perf.json`、`docs/tech/testing.md`、`docs/tech/performance.md`、`docs/tech/architecture.md`、`docs/design/characters.md`、`docs/plans/status.md`、`docs/plans/v1.0-master-plan.md`、`docs/README.md`、`README.md`、`AGENTS.md`、本日志。
- 材料：[QLT-02 材料](../process/materials/2026-12-29-QLT-02-three-heroes.md)。边界：M3 三角色（CHAR-01~05 + QLT-02）验收完成；性能残余风险保留；人工长时试玩/真机触控/音频听感未做；多轮剧情对话 UI/结构未实现；已推送 `origin/main` `1c7c0f0`。
- 下一步：**CH2-01 第二章斜月三星洞 · 三星坪/听道崖/三星殿前波次数据**。

### 2026-12-29 · CHAR-05 · 小白龙程序化美术/音效（完成并推送 GitHub）

- 状态：本地提交 `e01bff5 feat(CHAR-05): 接入小白龙程序化美术与专属音效` + 文档回填 `3a0570a docs(CHAR-05): 回填本地提交与验证记录`；**已按用户指令推送 `origin/main`（`9146dae..3a0570a`）**，未强推；`origin/main` 为 `3a0570a`。
- 做了什么：新增 `js/heroart-bailong.js` 注册 `Z.HERO_ART.bailong = {draw, portrait, card}`——待机/跑动/起跳/下落/四段/龙吟潮生/游龙步/受击/倒地全套姿态、残影、月白长发+青蓝龙角+额心龙鳞印+青蓝瞳孔、月白长袍/银蓝胸甲/青蓝披帛、银蓝长枪（青白叶形枪头+月白缨穗）、四段/技能青蓝月白水波枪影与潮生水浪/飞沫；无 `ctx.filter`/`shadowBlur`/逐帧大渐变。`js/audio.js` 为 `swing/hit/skill/dodge/dodgePerfect` 增加 `heroId==='bailong'` 专属分支；`index.html` 在 heroart-wukong 后加载 heroart-bailong；选人卡 canvas 头像自动支持小白龙（三张卡均为程序化头像）；`tests/heroes.mjs` 增 CHAR-05 组（11 组）并把选人卡头像断言扩为三张；`D-bailong` 使用真实小白龙美术。
- 验证：`npm run test:heroes` **11/11**；`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 11/11、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 1/1（49.2s、甲、连击 27、承伤 10、命中 63、技能 8、拾取 2）、第一章自动通关 2/2（1-1 30.1s/甲/10 杀、连击 9、承伤 54、命中 32、技能 5；1-2 29.1s/乙/1 杀、连击 12、承伤 88、命中 34、技能 4）**；`node --check` 通过。视觉截图：选人屏三卡头像、小白龙战斗待机、龙吟潮生 40 + 潮湿水纹、游龙步 3 残影，无 console error。
- 性能：`npm run test:perf -- --runs=3 --scenarios=A,D-bailong`（A p95 33.4ms、>50ms 1、longtask 0、命中 48；D-bailong 真实小白龙美术 p95 16.8ms、>50ms 0、longtask 0、命中 48）。**D-bailong 稳定 16.8ms 档，但 A 仍为 33.4ms，整体未复现 M1 统一 16.8ms 基线**；未发现小白龙美术额外退化，不声明整体性能改善；QLT-02 统一验收。原始 JSON：`docs/process/materials/2026-12-29-CHAR-05-bailong-perf.json`。
- 改动文件：`js/heroart-bailong.js`、`js/audio.js`、`index.html`、`tests/heroes.mjs`、`docs/process/materials/2026-12-29-CHAR-05-bailong-art-audio.md`、4 张截图、性能 JSON、`docs/design/characters.md`、`docs/tech/architecture.md`、`docs/tech/data-schema.md`、`docs/tech/testing.md`、`docs/tech/performance.md`、`docs/plans/status.md`、`docs/plans/v1.0-master-plan.md`、`docs/README.md`、`README.md`、`AGENTS.md`、本日志。
- 材料：[CHAR-05 材料](../process/materials/2026-12-29-CHAR-05-bailong-art-audio.md)。边界：M3 三角色内容完成，待 QLT-02 统一回归/移动端/性能/试玩；人工长时试玩/真机触控与音频听感未做；已推送 `origin/main` `3a0570a`。
- 下一步：**QLT-02 三角色回归/移动端/性能/试玩**。

### 2026-12-29 · CHAR-04 · 小白龙战斗实现：潮湿与龙鳞（完成并推送 GitHub）

- 状态：本地提交 `30b5e7f feat(CHAR-04): 实现小白龙潮湿与龙鳞` + 文档回填 `9146dae docs(CHAR-04): 回填本地提交与验证记录`；**已按用户指令推送 `origin/main`（`a058c59..9146dae`）**，未强推。
- 做了什么：新增 `js/heroes/bailong.js` 注册 `Z.HERO_HOOKS.bailong`——`reset` 每场 `shield=1/shieldRecharge=0`；`afterHitLanded` 在技能伤害结算后对存活目标写 `wetTime=max(wetTime,4.0)` 并触发 `wetApply`；`beforeTakeHit` 有龙鳞时完全格挡（无 hurt/承伤/不打断动作，`shield=0`、`shieldRecharge=18`，返回 `{blocked:true, invuln:0.35}`，飘字「龙鳞」/青环/粒子/`longlinBreak`）；`update` 无盾时递减 18 秒充能，归零恢复 1 层并播放 `longlinReady`，有盾时不累计。`js/enemies.js`：`Enemy` 增 `wetTime=0`、`_tick` 递减、`moveSpeed` getter（潮湿 ×0.8，仅移动/追击）；小妖/精英/巨灵神/赤魇/花果山敌人追击速度改用 `moveSpeed`；`Enemy.takeHit` 的 `wetMul=1.08` 正式生效。`js/game.js` 的 `hit` 增 `applyStatus`；`js/renderer.js` 增 `_drawWetStatus`（脚下低频水纹+头顶 3 水滴，无渐变/滤镜/shadowBlur）；`js/audio.js` 增 `longlinBreak/longlinReady/wetApply`；`index.html` 加载 `js/heroes/bailong.js`；`tests/heroes.mjs` 扩为 10 组（C-BL-01~03 + 边界）；`tests/perf.mjs` 增 `D-bailong`（小白龙 + A 夹具 + 目标 `wetTime=999`）。
- 验证：`npm run test:heroes` **10/10**；`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 10/10、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 1/1（47.4s、甲、连击 31、承伤 15、命中 63、技能 8、拾取 3）、第一章自动通关 2/2（1-1 30.5s/甲/10 杀、连击 11、承伤 45、命中 34、技能 5；1-2 27.3s/乙/1 杀、连击 11、承伤 104、命中 33、技能 4）**；`node --check` 通过。截图：潮湿水纹/水滴、技能 40 + 潮湿、龙鳞破裂 18.0s 充能，无 console error。
- 性能：`npm run test:perf -- --runs=3 --scenarios=A,D-bailong`（A p95 33.5ms、>50ms 3、longtask 0、命中 48；D-bailong p95 16.8ms、>50ms 0、longtask 0、命中 48）。**D-bailong 本轮命中 16.8ms 档，但 A 仍为 33.5ms，整体未复现 M1 统一 16.8ms 基线**；不声明整体性能改善；D-bailong 为占位模型（CHAR-05 未接专属美术）+ 潮湿标记，不替代 QLT-02。原始 JSON：`docs/process/materials/2026-12-29-CHAR-04-bailong-perf.json`。
- 改动文件：`js/heroes/bailong.js`、`js/enemies.js`、`js/game.js`、`js/renderer.js`、`js/audio.js`、`index.html`、`tests/heroes.mjs`、`tests/perf.mjs`、`docs/process/materials/2026-12-29-CHAR-04-bailong-wet-longlin.md`、3 张截图、性能 JSON、`docs/design/characters.md`、`docs/tech/architecture.md`、`docs/tech/data-schema.md`、`docs/tech/testing.md`、`docs/tech/performance.md`、`docs/plans/status.md`、`docs/plans/v1.0-master-plan.md`、`docs/README.md`、`README.md`、`AGENTS.md`、本日志。
- 材料：[CHAR-04 材料](../process/materials/2026-12-29-CHAR-04-bailong-wet-longlin.md)。边界：小白龙专属程序化美术/音效待 CHAR-05；人工长时试玩/真机触控与音频听感未做；未改角色数值/时序。已推送 `origin/main` `9146dae`。
- 下一步：**CHAR-05 小白龙程序化美术/音效**。

### 2026-12-28 · CHAR-03 · 孙悟空程序化美术/音效（完成并推送 GitHub）

- 状态：本地提交 `cdfa9fb feat(CHAR-03): 接入孙悟空程序化美术与专属音效` + 文档回填 `8879780 docs(CHAR-03): 回填本地提交与验证记录`；**已按用户指令推送 `origin/main`（`f2bae7f..8879780`）**，未强推，推送后本地与远端一致。
- 做了什么：新增 `js/heroart-wukong.js` 并注册 `Z.HERO_ART.wukong = {draw, portrait, card}`——待机/跑动/起跳/下落/四段/技能/闪避/受击/倒地全套姿态、残影、金毛桃心脸谱+金箍红宝石+凤翅翎羽+米白/金色锁子甲+红披巾、朱红金箍云纹如意金箍棒、四段/千钧一棒金白+朱红棍影与技能下砸金白光柱；无 `ctx.filter`/`shadowBlur`/逐帧大渐变。`js/ui.js` + `css/game.css` 选人卡支持 canvas 头像（玄猿/悟空），`_paintHeroPortraits` 绘制；`js/audio.js` 按 `opts.heroId` 提供悟空专属棍击/命中/技能/闪避/完美闪避与 `doushiUp`/`doushiConsume`，`js/player.js`/`js/game.js` 透传 `heroId`；`js/heroes/wukong.js` 触发斗势提示音；`tests/heroes.mjs` 增 CHAR-03 组（8 组）与选人卡 canvas 头像断言；`tests/perf.mjs` 新增 `D-wukong` 场景。
- 验证：`npm run test:heroes` **8/8**；`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 8/8、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 1/1（50.0s、甲、连击 34、承伤 10、命中 64、技能 8、拾取 1）、第一章自动通关 2/2（1-1 32.9s/甲/10 杀、连击 9、承伤 63、命中 35、技能 5；1-2 27.0s/乙/1 杀、连击 13、承伤 88、命中 32、技能 4）**；`node --check` 通过。视觉截图：选人卡、战斗待机、千钧一棒 81、筋斗步 3 残影，无 console error。
- 性能：`npm run test:perf -- --runs=3 --scenarios=A,B,D-wukong`（首轮）A p95 50.2/B 50.2/D-wukong 33.5；`--scenarios=A,D-wukong` 同窗口复测 A p95 50.0、D-wukong 33.4（>50ms 5、longtask 0、命中 52）。**未复现 M1 16.8ms 基线**；D-wukong 不差于同窗口 A，未发现悟空美术额外退化，不声明整体性能改善，残余风险继续记录；QLT-02 统一验收。原始 JSON：`docs/process/materials/2026-12-28-CHAR-03-wukong-perf.json`、`2026-12-28-CHAR-03-wukong-perf-retest.json`。
- 改动文件：`js/heroart-wukong.js`、`js/audio.js`、`js/player.js`、`js/game.js`、`js/heroes/wukong.js`、`js/ui.js`、`css/game.css`、`index.html`、`tests/heroes.mjs`、`tests/perf.mjs`、`docs/process/materials/2026-12-28-CHAR-03-wukong-art-audio.md`、4 张截图、2 份性能 JSON、`docs/design/characters.md`、`docs/tech/architecture.md`、`docs/tech/data-schema.md`、`docs/tech/testing.md`、`docs/tech/performance.md`、`docs/plans/status.md`、`docs/plans/v1.0-master-plan.md`、`docs/README.md`、`README.md`、`AGENTS.md`、本日志。
- 材料：[CHAR-03 材料](../process/materials/2026-12-28-CHAR-03-wukong-art-audio.md)。边界：小白龙潮湿/龙鳞与专属美术/音效待 CHAR-04/05；人工长时试玩/真机触控与音频听感未做；未改战斗数值/时序。已推送 `origin/main` `8879780`（随后状态回填提交亦已推送）。
- 下一步：**CHAR-04 小白龙战斗实现（潮湿/龙鳞）**。

### 2026-12-28 · CHAR-02 · 孙悟空战斗实现：斗势与千钧一棒（完成并推送 GitHub）

- 状态：本地提交 `0c334ba feat(CHAR-02): 实现孙悟空斗势与千钧一棒` + 文档回填 `efafd04 docs(CHAR-02): 回填本地提交与验证记录`；**已按用户指令推送 `origin/main`（`056e3af..efafd04`）**，未强推，推送后本地与远端一致。
- 做了什么：新增 `js/heroes/wukong.js` 注册 `Z.HERO_HOOKS.wukong`——`reset` 初始化 `stacks/stackTimer` 与起手快照；`prepareHit` 按起手层数写 `hit.extraMul=1+0.04×层数`，技能另写 `hit.flat=8×层数`；`afterHitLanded` 让第 4 段按 `attackSerial` 去重 +1、技能首次成功命中清层（同次多目标仍按旧层数）；`afterPerfectDodge` +1 层并刷新 8 秒；`update` 8 秒倒计时/归零、角色死亡清层。`js/player.js` 增 `attackSerial/skillSerial` 并在 `startAttack`/`_tryStartSkill` 起手递增；`js/game.js` 的 `hit` 增 `stage`；`js/enemies.js` 的 `Enemy.takeHit` 统一公式扩展为 `max(1, round((hit.damage+hit.flat)×breakMul×wetMul×hit.extraMul−defense))`（`wetMul` 预留 CHAR-04）；`index.html` 在 content 之后、player 之前加载 `js/heroes/wukong.js`。HUD 既有 `doushi` pips/计时条接真实 `heroState`。`tests/heroes.mjs` 由 5 组扩为 7 组：C-WK-01/02 斗势（四段 20/23/29/49、第4段+1/多目标去重、完美闪避+6灵/+1层、上限3/满层刷新/8s归零、受伤不清零、重置/死亡清零、每层+4%、HUD 绘制）与 C-WK-03 千钧一棒（3层对4防=81、首次命中清层、同次双目标均81、未命中不消耗、清层后48、跨帧第二目标仍81）。
- 验证：`npm run test:heroes` **7/7**；`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 7/7、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 1/1（50.7s、甲、连击 34、承伤 10、命中 64、技能 8、拾取 1）、第一章自动通关 2/2（1-1 28.3s/甲/10 杀、连击 9、承伤 45、命中 34、技能 4；1-2 26.8s/乙/1 杀、连击 13、承伤 88、命中 32、技能 4）**；`node --check` 通过。视觉截图 `2026-12-28-CHAR-02-wukong-doushi.png`（斗势 3 pips 全亮）与 `2026-12-28-CHAR-02-wukong-skill-81.png`（千钧一棒命中 4 防目标飘字 81、pips 清空、冷却 6.0s），无 console error。
- 改动文件：`js/heroes/wukong.js`、`js/player.js`、`js/game.js`、`js/enemies.js`、`index.html`、`tests/heroes.mjs`、`docs/process/materials/2026-12-28-CHAR-02-wukong-doushi.md`、两张截图、`docs/design/characters.md`、`docs/tech/architecture.md`、`docs/tech/data-schema.md`、`docs/tech/testing.md`、`docs/plans/status.md`、`docs/plans/v1.0-master-plan.md`、`docs/README.md`、`README.md`、`AGENTS.md`、本日志。
- 材料：[CHAR-02 材料](../process/materials/2026-12-28-CHAR-02-wukong-doushi.md)。边界：孙悟空专属美术/音效待 CHAR-03；小白龙潮湿/龙鳞与专属美术音效待 CHAR-04/05；玄猿/小白龙数值保持 V0.2；未新增渲染热路径、未重跑 `test:perf`。已推送 `origin/main` `efafd04`（随后状态回填提交亦已推送）。
- 下一步：**CHAR-03 孙悟空程序化美术/音效**。

### 2026-12-28 · CH1-02~05 + UI-MAP-02 · 按用户指令推送 GitHub（完成）

- 状态：**已推送 `origin/main`**，推送范围 `0a4c231..15c03cc`（7 个本地提交：CH1-02/03、CH1-04、CH1-05、UI-MAP-02 本地合并、文档回填）。普通推送，未使用强推。
- 经过：`git fetch origin` 后确认 `origin/main` 为 `0a4c231`，本地 `main` 领先 7、落后 0；按用户“拉下最新代码合并然后推送”的指令先确认与远端同步，再执行 `git push origin main`。推送成功；代码推送后本地 `main` = `origin/main` = `15c03cc`，工作区干净；随后状态回填提交 `138a87e` 也已推送。此前一次 `git pull --rebase` 因本地已包含远端合并历史而尝试重放旧提交并产生文档冲突，已 `git rebase --abort` 恢复；实际推送内容为本地已验证的 `15c03cc`，无冲突残留。
- 验证：推送前后均确认 `origin/main` 指向 `15c03cc`（`git ls-remote origin refs/heads/main` 一致）；合并后最终 `npm run test:all` 已通过（19/7/11/5/7/8/6/1/1/2；序章 50.8s/甲/连击 34/承伤 10；第一章 1-1 29.3s/甲/10 杀、1-2 26.9s/乙/1 杀）；仅文档回填后未改运行时代码。
- 材料：[CH1-05 材料](../process/materials/2026-12-28-CH1-05-testing.md)、[UI-MAP-02 材料](../process/materials/2026-12-26-UI-MAP-02-world-map.md)。下一步：**CHAR-02 孙悟空战斗实现（斗势）**。

### 2026-12-28 · UI-MAP-02 + CH1-05 · 本地合入远端视觉重构并完成第一章测试收口（不推送 GitHub）

- 状态：**只做本地提交/本地合并，不推送 GitHub**；`origin/main` 为 `0a4c231`（UI-MAP-02 合并提交 + 回填哈希），本地 `main` 已包含其全部历史并保留 CH1-02~05 本地提交。本地合并提交 `6385e1f merge: 合入 origin/main UI-MAP-02 视觉重构并保留 CH1-02~05`。
- 经过：CH1-05 先本地提交 `80721a6 feat(CH1-05): 增加第一章自动通关、移动端与性能复测记录`；随后按 AGENTS 第 6 条 `git fetch origin`，发现远端已从 `2c3aae8` 前进到 `0a4c231`（`a2d5e21 feat(UI-MAP-02)` + `2c374ef`/`8a3fa99`/`db3e928` 三次合并 + `0a4c231` 文档回填），而本地 `main` 有 CH1-02~04 四个并行提交。因工作区已提交但分支分叉，采用 `git merge origin/main`（AGENTS 允许 merge）本地合入，未推送。
- 冲突：仅 `README.md`、`docs/tech/performance.md`、`docs/tech/testing.md` 三份文档冲突；均保留 UI-MAP-02 视觉重构记录与 CH1-05 测试/性能记录。`docs/plans/status.md`、`docs/plans/v1.0-master-plan.md`、`docs/README.md`、`docs/process/development-log.md`、`docs/tech/architecture.md`、`docs/design/chapters.md` 自动合并后已人工复核并去除重复的“下一步”条目。运行时代码无冲突（远端改 `js/worldmap-art.js`/`js/worldmap.js`/`css/game.css`/`index.html`/`tests/worldmap.mjs`，本地改战斗/章节/主题相关文件）。
- 合并后验证（Windows + Chrome 159 Headless，file://）：`npm run test:all` 通过——**桌面 19/19、内容 7/7、进度 11/11、角色 5/5、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 1/1（50.8s、甲、连击 34、承伤 10、命中 64、技能 8、拾取 3）、第一章自动通关 2/2（1-1 29.3s/甲/10 杀/连击 9/承伤 45/命中 35/技能 5；1-2 26.9s/乙/1 杀/连击 13/承伤 88/命中 32/技能 4）**；`node --check` 全部 js/mjs 通过；UI-MAP-02 玉璧徽章/古籍卷轴边界断言与 CH1-05 新用例同时通过。性能复测仍为合并前 CH1-04 基线数据（p95 33.4ms 残余风险），合并后未重测，已在 [performance.md](../tech/performance.md) 说明。
- 材料：[CH1-05 材料](../process/materials/2026-12-28-CH1-05-testing.md)、[UI-MAP-02 材料](../process/materials/2026-12-26-UI-MAP-02-world-map.md)。下一步：**CHAR-02 孙悟空战斗实现（斗势）**；后按用户指令已推送（见上条）。

### 2026-12-28 · CH1-05 · 第一章自动通关/移动端/性能复测与记录（本地完成，不推送 GitHub）

- 状态：本地提交 `80721a6 feat(CH1-05): 增加第一章自动通关、移动端与性能复测记录`；**按用户指令不推送 GitHub**。提交后已本地合入 `origin/main` `0a4c231`（合并提交 `6385e1f`，见上条）。
- 做了什么：新增 `tests/chapter1-playthrough.mjs`（2 组，`npm run test:chapter1`）——v2 进度种子 0-1 已通后，从大地图/章节入口进 1-1 简报并开战，机器人只用 `input.setVirtual` 发移动/四段/技能/闪避、固定 60Hz 驱动真实游戏（不改数值/坐标/波次/冷却），自动清 1-1 三波→结算下一关→1-2 巨灵神二阶段→结算；断言 10 杀/解锁 1-2/1 杀/记录写入/“巨灵神伏诛”结算 UI。新增 `tests/chapter1-mobile.mjs`（1 组，`npm run test:chapter1-mobile`）——手机竖屏 390×844、0-1 已通，章节卡→1-1 浮窗/简报→战斗，校验主题 huaguoshan、16:9 画布、竖屏信息板、6 个 ≥60px 无越界触控按钮、首波两只专属 `ShijiahouEnemy`。`package.json` 将 `test:chapter1-mobile`、`test:chapter1` 追加到 `test:all`。
- 验证（合并前一次）：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 5/5、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 1/1（49.9s、甲、连击 27、承伤 10、命中 63、技能 8、拾取 2）、第一章自动通关 2/2（1-1 29.1s/甲/10 杀/连击 11/承伤 45/命中 34/技能 5；1-2 29.2s/乙/1 杀/连击 12/承伤 88/命中 34/技能 4）**；`node --check` 通过。合并后最终回归见上条（序章 50.8s、1-1 29.3s、1-2 26.9s）。截图 `docs/process/materials/2026-12-28-CH1-05-huaguoshan.png` 确认 1-1 花果山朝霞/水帘/桃林/石阶/花瓣 + 石甲猴 + HUD/波次横幅可见、无错误。
- 性能复测：首次 4 场景 3×（`2026-12-28-CH1-05-perf.json`）A p50 33.3/p95 49.33、>50ms 11、run1 longtask 10；B p95 33.5、>50ms 8；C-menu p95 30.2；C-battle p95 33.29。A/B 复测 3×（`2026-12-28-CH1-05-perf-ab-retest.json`）A/B p95 均 33.4、>50ms 0（longTasks 中位 A 1/B 0）。**未复现 M1 p95 16.8ms 基线**，作为残余风险记录在 [performance.md](../tech/performance.md) 3.4；未声明性能改善，`test:perf` 仍不进 `test:all`；夹具仍为 A/B/C 固定场景，未新增花果山专属性能夹具。
- 改动文件：`tests/chapter1-playthrough.mjs`、`tests/chapter1-mobile.mjs`、`package.json`、`docs/process/materials/2026-12-28-CH1-05-testing.md`、`2026-12-28-CH1-05-huaguoshan.png`、`2026-12-28-CH1-05-perf.json`、`2026-12-28-CH1-05-perf-ab-retest.json`、`docs/plans/status.md`、`docs/plans/v1.0-master-plan.md`、`docs/README.md`、`docs/tech/testing.md`、`docs/tech/performance.md`、`docs/design/chapters.md`、`README.md`、`AGENTS.md`、本日志。
- 材料：[CH1-05 材料](../process/materials/2026-12-28-CH1-05-testing.md)。边界：人工长时试玩/真机触控与音频听感未做（自动化输入闭环/移动端模拟/截图/性能记录已完成）；性能复测残余风险已记录；多轮剧情对话 UI/结构未实现；CHAR-02~05 顺延；**本轮不推送 GitHub**。
- 下一步：**CHAR-02 孙悟空战斗实现（斗势）**，随后 CHAR-03~05、QLT-02 等。

### 2026-12-28 · CH1-04 · 花果山主题背景 + 主题配乐（本地完成，不推送 GitHub）

- 提交：本地提交 `dd5fd1c feat(CH1-04): 接入花果山主题背景与配乐`；**按用户指令不推送 GitHub，`origin/main` 保持 `2c3aae8`。**
- 做了什么：`js/content/themes.js` huaguoshan 补 palette（`ridge/water/petal/blossom`）与 `music.battle tempo104` / `music.boss tempo124`（16 步旋律/低音；`menu` 不覆盖，回退旧曲）；`js/backdrop.js` `Backdrop` 增 `themeId`/18 桃花瓣（种子）与 `build(ctx, themeId)` 主题分派；新增 `_buildHuaguoshan`（朝霞渐变天空/朝日/祥云/远山/水帘洞崖壁+瀑布/两棵大桃树+两棵小桃树/石阶山道/草地）与 `_drawHuaguoshanAmbient`（水帘流光/薄雾/低空云带/18 桃花瓣飘落旋转），静态层建一次缓存、不逐帧建渐变；`drawAmbient` 按 themeId 分派，旧 prologue 分支逐行保留。`js/renderer.js` resize/draw 按 `game.themeId` 构/切背景并记录 `_backdropTheme`；背景仍是独立底层 canvas。`js/game.js` 增 `themeId`（默认 prologue）与 `stageThemeId`；`setStage`/`enterIntro`/`_startBattle` 切当前章主题、`toMenu` 回 prologue，并调 `audio.setTheme`；`js/audio.js` 增 `themeId`/`setTheme`/`_patternFor`，battle/boss 读主题 music，未配置回退旧 `_patterns`。`tests/chapters.mjs` 增 CH1-04 组（7 组：主题数据、setStage/intro/beginBattle 切主题与音频、104/124、renderer/backdrop huaguoshan、18 花瓣、回菜单 prologue/66）；`tests/smoke.mjs` P 恢复、`tests/heroes.mjs` HUD 切换改 `waitForFunction` 等实际条件，避免固定 sleep 时序误报（断言未弱化）。
- 验证：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 5/5、章节 7/7、大地图 8/8、移动 6/6、输入闭环 1/1**（47.5s、甲、连击 31、承伤 15、命中 63、技能 8、拾取 1）；`npm test` 19/19、`test:chapters` 7/7、`test:content` 7/7、`test:worldmap` 8/8；`node --check` 通过。临时截图 1-1 显示花果山朝霞/水帘/桃林/石阶/花瓣，无错误。
- 材料：[CH1-04 材料](../process/materials/2026-12-28-CH1-04-huaguoshan-theme.md)。边界：旧序章画面/配乐不改；CH1-05 测试与记录待做；多轮剧情对话 UI/结构未实现；CHAR-02~05 顺延；**本轮不推送 GitHub**。下一步 **CH1-05 第一章内容/通关/移动端/性能测试与记录**。

### 2026-12-28 · CH1-03 · 巨灵神正式 2 阶段 Boss（开发完成；本轮只本地提交，不推送 GitHub）

- 提交：CH1-02/03 一起本地提交 `b25180f feat(CH1-02/CH1-03): 花果山小怪正式化与巨灵神 Boss`；**按用户指令不推送到 GitHub，`origin/main` 保持 `2c3aae8`。**
- 做了什么：新增 `js/bosses/juling.js` 的 `JulingBoss extends BossEnemyBase`（`index.html` 在 bosses/chiyan 后加载）：一阶段开山斧（0.62s，扇形 210/0.80，18 伤害/击退 360/挑飞 220，收招 0.55s）与力拔山（0.48s 下蹲→0.55s 跃斩，落点圈 170，22 伤害/击退 520/挑飞 380，收招 0.70s）；≤50% 转场 `startRoar`（`_onPhaseChanged` 设 invuln 1.10、速度 145；`roar` 状态）；二阶段开山斧 20、力拔山 24/落点 180、双斧连扫（0.52s+0.30s 两段，扇形 220/0.90，各 20 伤害/击退 380/挑飞 160，收招 0.50s）、落石（0.75s 预警后 5 圈/半径 70/0.18s 间隔/各 16 伤害/击退 240），二阶段池 sweep/leap/rocks/axe；破绽继承 Base 1.5s/+25%。`js/chapters/huaguoshan.js` 增巨灵神专属 `drawJuling`/`julingTelegraph` 并注册 `Z.BOSS_ART.juling`（巨灵神石绿铜甲双斧、2 阶段视觉放大、楔形/落点圈/落石 5 圈预警）。`content/enemies.js` juling classId/artId 改专属、chiyan/juling 加 `phaseHints`；`Game.onBossPhase` 泛化为 `phaseNames+phaseHints`（赤魇旧文案保持）；`enemyart/renderer` Boss 优先 `BOSS_ART.drawFull/telegraph`，旧赤魇回退保持；`tests/chapters.mjs` 扩为 6 组（巨灵神注册/两阶段池/转场、双斧 18/20、力拔 22/24 与 170/180、双斧连扫、5 落石、破绽 1.5s/+25%）。
- 验证：`npm run test:chapters` **6/6**；`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 5/5、章节 6/6、大地图 8/8、移动 6/6、输入闭环 1/1**（50.0s、甲、最高连击 34、承伤 10、命中 64、技能 8、拾取 3）；`npm test` 19/19、`test:content` 7/7、`test:worldmap` 8/8；`node --check` 通过；临时截图巨灵神二阶段可见无错误。
- 材料：[CH1-03 材料](../process/materials/2026-12-28-CH1-03-juling.md)。边界：CH1-04 花果山主题背景/音乐未做（当前战斗背景仍落霞谷）；多轮剧情对话 UI/结构未实现；CHAR-02~05 顺延。下一步 **CH1-04 花果山主题**；**不推送 GitHub，等待用户指令**。

### 2026-12-28 · CH1-02 · 石甲猴/灵桃精正式 AI、美术、预警（本地提交 b25180f，未推送 GitHub）

- 状态：**已随 CH1-03 一起本地提交 `b25180f`；按用户要求未 push GitHub（`origin/main` 仍 `2c3aae8`）。**
- 做了什么：新增 `js/chapters/huaguoshan.js`（在 `index.html` actors/enemyart/bossart 后、hud 前加载）：`ShijiahouEnemy extends Z.Enemy`（chase→windup 0.42s→attack 扇形 135/0.62、13 伤害/击退 200→recover 0.35s，冷却 0.85~1.25s）；`LingtaojingEnemy extends Z.Enemy`（中距浮空，蓄力 0.55s，两枚 `peachPit` 间隔 0.14s、420 速/12 半径/9 伤害/120 击退、recover 0.40s）；专属程序化美术（石甲猴岩甲/拳套/尾、灵桃精桃形/叶翼/发光桃核）与专属 `telegraph`（楔形/虚线瞄准）；注册 `Z.ShijiahouEnemy/Z.LingtaojingEnemy`、`ENEMY_CLASSES`、`ENEMY_ART`（drawFull+telegraph）。`content/enemies.js` 的 shijiahou/lingtaojing classId/artId 改专属（去掉 scout/archer 占位；juling 仍待 CH1-03）。`enemyart/renderer` 优先自定义 drawFull/telegraph；新增 `peachPit` 弹道绘制。
- 测试：新增 `tests/chapters.mjs` 3 组（注册/专属类与美术；石甲猴 AI 状态循环+13 伤害；灵桃精双桃核/速度/伤害/半径/击退），`package.json` 新增 `test:chapters` 并纳入 `test:all`；视觉自查临时截图两敌可见、无错误（.tmp 未入库）。
- 验证：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 5/5、章节 3/3、大地图 8/8、移动 6/6、输入闭环 1/1**（47.2s、甲、最高连击 31、承伤 15、命中 63、技能 8、拾取 2）；`test:content` 7/7、`test:worldmap` 8/8、`node --check` 通过。
- 材料：[CH1-02 材料](../process/materials/2026-12-28-CH1-02-enemies.md)。已知边界：CH1-03 巨灵神正式 4 招式/美术未做（仍 ChiyanBoss 占位）；CH1-04 花果山主题背景/音乐未做；多轮剧情对话 UI/结构未实现。下一步 **CH1-03 巨灵神正式 2 阶段 Boss**；**未提交等待用户指令**。

### 2026-12-28 · CH1-01 · 花果山先行切片：1-1/1-2 数据、文案与可进关地图（done）

- 提交 / 推送：`fdea046 feat(CH1-01): 新增花果山 1-1/1-2 先行切片与文案` → `origin/main`（2026-12-28，已推送）。
- 背景/范围：用户指定先做一张新地图给剧情成员先用，暂缓 CHAR-02；按最低风险先落 **CH1-01 数据/文案**，并用现有 `scout/archer/chiyan` 行为与 `artId` 回退美术做可进关占位（不冒充正式 CH1-02~04）。
- 做了什么：`js/content/chapters.js` 注册 `huaguoshan`（order 1、theme huaguoshan、诗句/引言）与 `1-1 水帘洞外`（3 波：2 石甲猴 → 2 石甲猴+1 灵桃精 → 3 石甲猴+2 灵桃精，16/16 回息、横幅/站位）、`1-2 花果山巅`（`juling@1118`）；两关 intro poem/copy/objective。`js/content/enemies.js` 落 `shijiahou 92/13/2/150`、`lingtaojing 56/9/0/130`、`juling 900/18/3/126/poise110/boss/阈值0.5/开山·法天象地`（classId/artId 暂映射 scout/archer/chiyan）。`js/content/themes.js` 注册 `huaguoshan` 调色板占位。`js/enemies.js` 增 `artId`，`js/enemyart.js`/`js/renderer.js` 绘制/预警按 `artId` 回退，旧序章不变。
- 测试迁移：`tests/content.mjs` 初始计数 3/2/3/7/2 + CH1-01 章节/波次/敌人断言，缺章节警告改查 xianyue；`tests/worldmap.mjs` 第一章改真实可挑战，0-1 首通→1-1 简报→开战生成两只 shijiahou，移除合成 1-1/1-2 注入，真实数据跑 1-1→1-2/跨章/结算；`tests/smoke.mjs` 序章首通结算焦点改 btnNextStage。
- 验证：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 5/5、大地图 8/8、移动 6/6、输入闭环 1/1**（46.5s、甲、最高连击 31、承伤 15、命中 63、技能 8、拾取 1）；临时冒烟直接进 `1-2` 生成 `juling`（巨灵神、boss、hp 900），无页面错误；`node --check` 全通过。
- 材料：[CH1-01 材料](../process/materials/2026-12-28-CH1-01-huaguoshan-slice.md)。已知占位/未完成：CH1-02 正式石甲猴/灵桃精 AI/美术/预警；CH1-03 巨灵神正式招式/美术；CH1-04 花果山主题背景/音乐（当前战斗仍序章 Backdrop，主题仅调色板）；CH1-05 测试；多轮剧情对话 UI/结构仍未实现（`chapter.intro`/`stage.intro` 为文案入口）；CHAR-02~05 顺延。下一步 **CH1-02 石甲猴/灵桃精正式 AI/美术/预警**。

### 2026-12-28 · CHAR-01 · 角色框架 + 三英雄数据 + 选人 UI + HUD 扩展（done）

- 提交 / 推送：`01c756c feat(CHAR-01): 补齐三英雄数据并实现角色框架、选人屏与动态 HUD` → `origin/main`（2026-12-28 已推送）。
- 做了什么：
  - `js/content/heroes.js`：补齐孙悟空/小白龙 stats/四段/技能/闪避/被动与 `comboName`；玄猿数值/时序保持 V0.2；新增数据与 `characters.md` 一致（悟空 230/100/64/330/-960、千钧一棒 30/6s；小白龙 205/120/72/300/-930、龙吟潮生 32/7s）。
  - `js/player.js`：`heroHooks/heroState` 与 `reset` hook；`beforeTakeHit` 通用格挡（blocked → 0.35s 无敌/不扣血）；`afterPerfectDodge`/`update` 分派；闪避残影快照带 `heroId`；技能拒绝提示用 `this.skill.name`；删除 `Player.ATTACKS/SKILL/DODGE` 静态别名。
  - `js/game.js`：`playerMeleeHit` 调 `prepareHit`/`afterHitLanded`；`_hintText` 按当前角色技能/闪避名生成开局提示。
  - `js/actors.js`：技能姿势/刀光改读 `p.skill`；玄猿原绘制注册为 `Z.HERO_ART.xuanyuan`；`Actors.drawPlayer` 按 `heroId` 分派，未注册美术回退玄猿绘制。
  - `js/hud.js`：头像面板/技能栏按 heroId 动态并缓存；新增被动区（玄猿无额外被动不显示；悟空/小白龙状态由后续 hook 初始化后显示 pips/护盾）；移除 `Player.SKILL/DODGE` 引用；关卡标题/波次兜底读 stage/chapter。
  - `js/ui.js` + `index.html` + `css/game.css` + `js/worldmap.js`：新增 `screen-heroes` 三卡选人（主菜单「角色」与大地图角色卡入口；名称/称号/定位/难度/普攻/技能/闪避/被动/选中态；点击/键盘 Enter；Escape/返回来源屏并归还焦点；`lastHeroId` 持久化、刷新保持、简报/地图角色卡同步）；主菜单行者行；地图角色卡按钮化；竖屏/暂停阶段名读 stage 数据。
- 测试：新增 `tests/heroes.mjs` 5 组（三英雄数据/校验/美术注册/别名移除；六类 HERO_HOOKS 分派；切换属性/攻击表/技能/闪避/HUD/战斗锁定/玄猿回归；选人 UI/键盘/焦点/刷新/地图/简报；手机竖屏选人/触控/无溢出/地图角色卡）；`tests/content.mjs` 更新初始英雄数 3/缺英雄警告改缺章节/DATA-02 断言静态别名已移除；`package.json` 新增 `test:heroes` 并纳入 `test:all`。
- 验证（Windows + Chrome 159.0.8154.113 Headless，file://）：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 5/5、大地图 8/8、移动 6/6、自动通关 1/1**（47.3s、甲、最高连击 31、承伤 15、命中 63、技能 8、拾取 3）；`node --check` 24 个 js 文件通过；`git diff --check` 通过。
- 数据/材料：[CHAR-01 材料](../process/materials/2026-12-28-CHAR-01-hero-framework.md)、[原始输出](../process/materials/2026-12-28-CHAR-01-test-output.txt)、截图 `2026-12-28-CHAR-01-heroes.png`/`mobile-heroes.png`/`wukong-hud.png`；ADR-0012；同步 status/characters/data-schema/architecture/testing/master-plan/docs README/根 README/AGENTS 页脚。
- 未完成 / 风险：斗势（CHAR-02）、潮湿/龙鳞（CHAR-04）的 hook 行为与 HUD 状态尚未实现；悟空/小白龙专属美术/音效待 CHAR-03/05，当前角色模型/HUD 头像暂回退玄猿占位，技能/普攻刀光仍为玄猿视觉；full 校验仍会报缺悟空/小白龙英雄美术。玄猿回归不变。
- 下一步：**CHAR-02 孙悟空战斗实现**（斗势层数/8s/上限3、技能加算消耗、伤害公式扩展、HUD pips；C-WK-01~03）；随后 CHAR-03、CHAR-04、CHAR-05、QLT-02。

### 2026-12-27 · QLT-01 · content/progression 纳入 test:all + 旧测试迁新 API（done）

- 提交 / 推送：`3a1bc8c test(QLT-01): 将 content/progression 纳入 test:all 并迁移旧测试到 v2 API` → `origin/main`（2026-12-27 已推送）。
- 做了什么：`package.json` 的 `test:all` 改为 `npm test && test:content && test:progression && test:worldmap && test:mobile && test:playthrough`（perf 仍独立）。`tests/smoke.mjs` 用 `submitStageResult('0-1',{win:true,...})`、`getStageRecord('0-1')` 替换 `submitWin/getRecords`；`tests/playthrough.mjs` 通关记录改 `getStageRecord('0-1')`；`tests/worldmap.mjs` 的 `seedRecord` 改用 `resetProgress + submitStageResult` 后刷新验证 v2 持久化；`tests/progression.mjs` 主流程清 `getRecords` 改 `getStageRecord`，仅在明确的兼容层/旧档迁移断言（组 2/4/8）保留 `getRecords/submitWin/clearRecords`。旧断言未删减。
- 验证（Windows + Chrome 159.0.8154.113 Headless，file://）：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、大地图 8/8、移动 6/6、自动通关 1/1**（51.7s、甲、最高连击 19、承伤 10、命中 64、技能 8、拾取 4）；`node --check` 24 个 js 文件通过；`git diff --check` 通过。
- 数据/材料：[QLT-01 材料](../process/materials/2026-12-27-QLT-01-test-scripts.md)、[原始输出](../process/materials/2026-12-27-QLT-01-test-output.txt)；同步 status/testing/architecture/master-plan/docs README/根 README/AGENTS 页脚。
- 未完成 / 风险：`test:all` 耗时增加（新增 content/progression）属预期；perf 仍不进 `test:all`；兼容层保留供旧脚本/迁移过渡，新代码统一用 v2 API。
- 下一步：**M3 三角色 CHAR-01 角色框架/选人 UI/HUD**；随后 CHAR-02/03 孙悟空、CHAR-04/05 小白龙、QLT-02。M2 内容地基（v0.3.0）全部收口。

### 2026-12-27 · UI-01 · 大地图接 v2 + 动态简报/结算/下一关/角色卡 + 导航（done）

- 提交 / 推送：`ca59615 feat(UI-01): 大地图接 v2 并实现动态简报结算与下一关` → `origin/main`（2026-12-27 已推送）。
- 做了什么：
  - `js/worldmap.js`：状态源改 `getProgress()/isStageUnlocked()/getStageRecord()/getResumeStage()`；注册章节按 `Z.CHAPTERS`/`Z.STAGES` 动态生成关卡、解锁、最佳成绩与章节状态，未注册章节保留 `Z.WORLD_CHAPTERS` 元数据并标「待开放」不可进入；关卡 chip/主按钮可点击选关，`_enterStage` 校验解锁→`setStage`→`setLastStage`→`enterIntro`；新增桌面/手机角色卡（`Z.HEROES[game.heroId]`）；`focusDefault` 优先续玩关所在章节；保留六章地貌/旧志/内联 SVG 美术。
  - `js/ui.js` + `index.html` + `css/game.css`：动态简报 `_renderIntro`（stage/chapter intro、Boss、英雄底牌、目标、按钮）；动态结算 `_fillResult`（关卡/章节/角色/击败总数/解锁提示，序章 0-1 保留 V0.2 标题/失败/提示文案）；新增 `#btnNextStage`（跨章显示「解锁第X章 · 章名」，同章「下一关 · 关卡名」，点击进入下一关简报并聚焦）；简报返回/结算「返回大地图」/Esc 逐层返回统一走 `openWorld()`（非 menu 先 `toMenu()`）；角色卡样式；`UI` 启动同步 `lastHeroId/lastStageId`。
  - `js/game.js`：新增 `setStage(stageId)`/`setHero(heroId)`（战斗/暂停中拒绝，校验存在）；`finish` 的 `records` 改为当前关卡记录（0-1 与旧兼容层等价）。
- 测试：`tests/worldmap.mjs` 6→8 组（新增角色卡/动态简报、合成 1-1/1-2 的跨章解锁/下一关/动态结算/返回大地图；旧 Esc/移动端用例更新为「简报→大地图→主菜单」层级）；`tests/smoke.mjs` Enter/Escape 用例同步；`tests/progression.mjs` 未知版本结算返回改为「返回大地图→山门→设置」、写入失败用例允许进入关卡已写空 v2（仅 lastStageId）；`tests/mobile.mjs` 增加手机角色卡断言。未删除旧断言，均等价或更强。
- 验证（Windows + Chrome 159.0.8154.113 Headless，file://）：`npm run test:progression` **11/11**；`npm run test:content` **7/7**；`npm run test:all` **桌面 19/19、大地图 8/8、移动 6/6、自动通关 1/1**（46.6s、甲、最高连击 39、承伤 0、命中 63、技能 7、拾取 2）；`node --check` 全部 24 个 js 文件通过；`git diff --check` 通过。
- 数据/材料：[UI-01 材料](../process/materials/2026-12-27-UI-01-v2-map-intro-result.md)、[原始输出](../process/materials/2026-12-27-UI-01-test-output.txt)；ADR-0011；同步 status/architecture/data-schema/testing/progression-save/master-plan/docs README/根 README/AGENTS 页脚。
- 未完成 / 风险：当前正式内容仍只有 0-1；下一关/跨章解锁用测试内临时合成的 1-1/1-2 验证（M4 落库后自动生效）；`screen-heroes` 选人/多角色/HERO_HOOKS 仍归 CHAR-01；序章结算旧文案为兼容覆盖，新关卡用通用/首领模板；未注册章节仍用 `Z.WORLD_CHAPTERS` 展示元数据。
- 下一步：**QLT-01 content/progression 测试与 npm scripts**（纳入 `test:all`、旧测试迁新 API、整理脚本）；随后 M3 CHAR-01。

### 2026-12-27 · SAVE-02 · 推送确认（done 收口）

- 用户手动 push 成功；`git -c http.version=HTTP/1.1 fetch origin` 后 `origin/main=03d73b0` 与本地 `main` 完全一致，远端已包含 `dd1aeba`（实现/测试/文档）、`221f577`、`72923a9`、`03d73b0`（流程约定与分支清理）。
- 状态：SAVE-02 已推送 GitHub，工作区干净；此前“待推送/缺凭证”记录作为历史保留，以本条为准。无未完成。
- 下一步：**UI-01 大地图/选关/动态简报结算/导航/响应式**。

### 2026-12-27 · 协作流程 · 改为直接在 main 分支开发（用户指定）

- 做了什么：按用户要求，后续任务直接在 `main` 开发并提交，不再新建特性分支；提交前仍先同步 `origin/main`。删除已快进合并的本地分支 `feat/SAVE-02-storage-hardening`。
- 改动文件：`AGENTS.md`、`docs/process/README.md`、`docs/plans/status.md`、`docs/process/development-log.md`。
- 验证：`git branch --show-current` 为 `main`；`git branch -d feat/SAVE-02-storage-hardening` 成功；工作区干净。
- 未完成 / 风险：SAVE-02 的本地 `main` 提交（`dd1aeba`、`221f577`、`72923a9` 及本次 docs 提交）仍待 GitHub 凭证推送。
- 下一步：推送 `origin/main` 后按看板继续 **UI-01**。

### 2026-12-27 · SAVE-02 · 进度存档迁移/损坏/清档/存储不可用加固与测试（done）

- 提交 / 推送：本地提交 `dd1aeba feat(SAVE-02): 加固进度存档边界并修复慢帧输入丢失`、`221f577 docs(SAVE-02): 回填本地提交哈希与待推送状态`；已快进合并本地 `main`（`main` ahead 2）。`git push` 因当前环境无可用 GitHub 凭证且 github.com:443 连接重置/挂起未成功，**待配置凭证后推送 `origin/main`**。提交前已用 `git -c http.version=HTTP/1.1 fetch origin` 同步并确认 `origin/main=9193a1c` 与基线一致。
- 做了什么：`js/core.js` 的 `Z.Storage` 加固——`validStageId/validHeroId` 改 `hasOwnProperty` 拒绝原型键；`_loadProgress` 区分有效 v2（清洗）、显式非 2 版本（锁定不读不覆盖）、缺少 version（按损坏 v2 清洗保留合法字段）、无效 JSON/非对象（回退可解析旧档，旧档损坏不写新键；旧档 clears=0 仍建空 v2；v2 有效含空时不读旧档）；`_readProgressSnapshot` 发现并发未知版本即锁定；`submitStageResult` 增加 `locked`；新增 `isProgressLocked()` 与 `getResumeStage()`（lastStageId 未解锁回退首个已解锁关）；`resetProgress` 删 progress/backup/records、保留 settings、解除锁定。`js/game.js` 的 `finish` 容错 null 并写入 `result.saved/locked`；`Game.update` 返回实际步数，`js/main.js` 仅执行步后 `input.endFrame()`，修复帧间隔不足 1/60s 时 pressed 被提前清空（高刷新率/慢帧输入丢失）。`js/ui.js` 设置/结算增加未知版本与写入失败提示，清档改为“本地进度”两次确认并保留设置；`index.html` 同步区块/按钮文案。
- 测试：`tests/progression.mjs` 扩为 11 组（新档/解锁、写入合并、lastHero/lastStage/getResumeStage、旧档迁移、迁移边界、损坏/未知版本/原型键/80 组 fuzz、失败/暂停/设置/返回/切后台/重复 finish、清档、未知版本 UI 与清档恢复、存储不可用、写入失败恢复）；`tests/mobile.mjs` 稳定无头触控时序（长按位移改 `waitForFunction` >55px/2.5s、`touchTap` 按住下限 90ms、首次普攻等待起手），断言阈值未降低。
- 验证（Windows + Chrome 159.0.8154.113 Headless，file://）：`npm run test:progression` **11/11**；`npm run test:content` **7/7**；`npm run test:all` **桌面 19/19、大地图 6/6、移动 6/6、自动通关 1/1**（51.3s、甲、最高连击 34、承伤 20、命中 65、技能 8、拾取 2）；`node --check` 全部 24 个 js 文件通过；`git diff --check` 通过。原始输出见 [SAVE-02 测试输出](../process/materials/2026-12-27-SAVE-02-test-output.txt)。
- 移动端排查：`test:mobile` 首轮在“按住右移 520ms 位移 >55px”失败（53.9px，复跑 34.3px）；`git stash` 对比干净基线同样失败（49.8px），确认非 SAVE-02 回归。根因是固定墙钟等待、26–30ms 短触控小于帧间隔，以及 `input.endFrame()` 在 0 步模拟帧提前清 pressed。已用测试时序稳定化 + 输入修复解决，不改变战斗数值/时序。
- 数据/材料：[SAVE-02 材料](../process/materials/2026-12-27-SAVE-02-storage-hardening.md)、[原始输出](../process/materials/2026-12-27-SAVE-02-test-output.txt)；ADR-0010；同步 status/data-schema/architecture/testing/progression-save/master-plan/docs README/根 README/AGENTS 页脚。
- 未完成 / 风险：UI-01 尚未把大地图/选角/动态简报/结算/下一关切到 v2 API（`getResumeStage()` 已备好）；多标签页仅做读-合并-写 + 未知版本保护；`version` 缺失按损坏 v2 清洗、显式非 2 锁定，口径见 ADR-0010。
- 下一步：**UI-01 大地图/选关/动态简报结算/导航/响应式**；随后 QLT-01 把 content/progression 纳入 `test:all`。

### 2026-12-26 · SAVE-01 · 进度 v2 存储 API + 设置新字段（done）

- 提交 / 推送：`9e002d2 feat(SAVE-01): 实现进度 v2 存储 API` → `origin/main`（2026-12-26，经 api.github.com 上传并本地对齐）。
- 做了什么：`js/core.js` 的 `Z.Storage` 扩展 `zmxy.progress.v2`（键/备份/旧键只读迁移）：`getProgress`（深拷贝）、`getStageRecord`、`isStageUnlocked`、`getNextStage`、`submitStageResult`（读-合并-写、clears 累加、最佳值只升不降、返回 `firstClear/newBestTime/newBestCombo/newBestGrade/progress/unlockedStageId/unlockedChapterId/nextStageId/saved`）、`setLastHero`、`setLastStage`、`resetProgress`；未知 version 锁定不覆盖、损坏清洗、存储不可用内存降级；旧 `getRecords/submitWin/clearRecords` 适配到 0-1 记录/resetProgress；基础 `zmxy.records.v1` 只读迁移（旧键保留，v2 存在不再读）。`Game.finish` 改用 `submitStageResult(this.stageId, base)`，结果补充新字段，旧 UI 仍可读 `records`。设置 `quality/hitstopScale` 已在 PERF-04/05 接入，本次回归旧设置缺字段默认 `balanced`/`1`。
- 测试：新增 `tests/progression.mjs`（4 组）与 `package.json` 的 `test:progression`（当前独立）：新档/解锁链、连续胜利合并/深拷贝、lastHero/lastStage 校验与刷新持久化、旧 records 只读迁移与旧设置默认。
- 验证：`npm run test:progression` **4/4**；`npm run test:content` **7/7**；`npm run test:all` **桌面 19/19、大地图 6/6、移动 6/6、输入闭环 1/1**（47.9s、甲、最高连击 31、承伤 15、命中 63、技能 8、拾取 1）；`node --check` 全通过；worldmap 旧 `records.v1` 播种仍通过基础迁移。
- 提交前同步：`git fetch origin` 被网络重置（RPC failed）；用 GitHub API 确认 `origin/main=a48620b` 与本地 HEAD 一致（无远端新提交）后提交。
- 材料：[SAVE-01 材料](../process/materials/2026-12-26-SAVE-01-progress-v2.md)。风险/未完成：SAVE-02 继续补损坏/未知版本/存储不可用/清档/fuzz/并发合并完整用例与加固；UI-01 仍待接新 API 与动态简报。下一步 **SAVE-02 迁移/损坏/清档/存储不可用 + 测试**。

### 2026-12-26 · DATA-04 · BossEnemyBase + ChiyanBoss 拆分迁移（done）

- 提交 / 推送：`7eae9a7 feat(DATA-04): 拆分 BossEnemyBase 与 ChiyanBoss` → `origin/main`（2026-12-26，已推送）。
- 做了什么：新增 `js/bossbase.js` 的 `Z.BossEnemyBase extends Z.Enemy`，抽公共阶段阈值（`def.phaseThresholds`/`phaseNames`）、`displayName`、`checkPhase`、`startRoar`（1.22s 无敌/落地/清 poise/onBossPhase）、`breakPoise`（broken/invuln=0/onBossBroken）、`updateBroken`、`_onPhaseChanged/_onBroken` 钩子。新增 `js/bosses/chiyan.js` 的 `ChiyanBoss extends Z.BossEnemyBase`，保留赤魇出生/速度 138/连段/全部招式状态机与数值时序；钩子设置 158/180 速度并清 comboCount。`js/enemies.js` 移除 BossEnemy 类与 chiyan 注册，仅留 Enemy/三小妖/工厂；`index.html` 加载顺序 `enemies → bossbase → bosses/chiyan`。保留 `Z.BossEnemy = ChiyanBoss` 过渡别名，导出 `Z.ChiyanBoss`。
- 测试：`tests/content.mjs` DATA-03 组新增 Base/Chiyan 继承、注册、别名与合成 `TestBoss` 的阶段/转场/破绽断言；`tests/smoke.mjs` 流程新增 `constructor === ChiyanBoss`、`instanceof BossEnemyBase/Enemy` 与三阶段 displayName 断言；旧赤魇数值/时序断言未删。
- 验证：`npm run test:content` **7/7**；`npm run test:all` **桌面 19/19、大地图 6/6、移动 6/6、输入闭环 1/1**（51.3s、甲、最高连击 34、承伤 0、命中 65、技能 8、拾取 2）；`npm run test:perf -- --runs=1 --scenarios=B --measure-ms=1500 --warmup-ms=500` fixture 冒烟无页面错误（短窗非验收）；`node --check` 全通过。
- 提交前同步：`git fetch origin` 成功，`origin/main=c3c4633` 与本地 HEAD 一致（无远端新提交）。
- 材料：[DATA-04 材料](../process/materials/2026-12-26-DATA-04-boss-base.md)。风险/未完成：`Z.BossEnemy` 别名暂留；Boss 美术注册表未迁；下一步 **SAVE-01 进度 v2 存储 API + 设置新字段**。

### 2026-12-26 · UI-MAP-02 · 山河问心图东方幻想视觉重构，合并 DATA-03、UI-01/QLT-01/CHAR-01 与 CH1-01 后合入 main（done）

- 提交 / 合并：UI-MAP-02 功能提交 `a2d5e21 feat(UI-MAP-02): 重构山河问心图东方幻想视觉`；先合并 origin/main 的 DATA-03（`2c374ef merge(UI-MAP-02): 合并 origin/main DATA-03 并保留视觉重构`），再合并 origin/main 的 UI-01/QLT-01/CHAR-01 集成提交（`8a3fa99`），最后合并 CH1-01 花果山 1-1/1-2 先行切片（`2c3aae8`）并解决 6 个冲突；最终合并提交 `db3e928` 已推送 `origin/main`（2026-12-28）。未强推。
- 背景：用户 2026-12-26 明确要求不局限原 UI 排版，重新设计构图、场景布局、入口与信息层级；保留原世界观、六章名、解锁与探索功能。按用户指令新增 UI-MAP-02，见 ADR-0013（原编号 ADR-0010 与 SAVE-02 冲突，合并时改为 0013）。
- 做了什么：重写 `js/worldmap-art.js`（约 107KB、约 1895 个内联 SVG 节点）——浅色纸底改为 1600×900 深色云海东方幻想长卷：星野/天河/远山/雾带/前后景；六章场景重绘（落霞谷枫林重檐古亭与拱桥、花果山三叠悬瀑水帘洞桃林观瀑亭、斜月三星洞星汉斜月三连星听道崖重檐道宫匾额石阶镜池古松、天庭悬空岛重檐南天门金瓦斗拱玉阶配殿仙鹤、灵山莲瓣佛光五层金塔莲池渡船垂柳、玉虚宫昆仑雪峰悬浮冰阶重檐玉宫冰瀑北斗）。重排节点锚点与五段金线灵脉（天庭/玉虚宫改为徽章下方悬牌）。`js/worldmap.js` 节点改为圆形玉璧徽章（SVG 玉环纹饰）+ 玉牌铭牌（无黑色矩形标签），面板增补卷轴杆、卷扣、章节大字水印等；`index.html` 重排标题/星芒进度/图例/底部古籍信息栏；`css/game.css` 重写地图 + 卷轴 + 手机通栏玉牌 + 横屏不缩放浮卷样式。合并 UI-01 时保留当前行者角色卡/选人屏与动态简报接口。
- 保留与测试：六章 id/名称/副题/旧志文案/解锁与键盘触屏读屏链路保留；UI-01 已把状态源接 v2 并扩 worldmap 至 8 组（角色卡/动态简报/合成 1-1·1-2 下一关/跨章解锁/返回大地图）。`tests/worldmap.mjs` 仅把溢出断言改为检查 `.world-dossier-inner` 的标题/正文/按钮边界（卷轴木杆/卷扣是装饰性绝对定位），其余均保留；手机竖屏由 2×3 卡改为 6 张通栏玉牌（完整章名，仍首屏可见）。
- 合并冲突：DATA-03 合并 7 个文档冲突；UI-01/QLT-01/CHAR-01 合并冲突 `README.md`、`css/game.css`、`index.html`、docs README/design/progression-save/plans/status/master-plan/process/decisions/dev-log/tech/architecture/testing；CH1-01 合并冲突 `README.md`、docs README/plans/status/master-plan/tech/testing 与 `tests/worldmap.mjs`（以 CH1-01 的真实 1-1/1-2 可进关断言为准，并把溢出断言继续改为 `.world-dossier-inner` 内容边界）；无代码逻辑冲突，保留双方功能与记录（ADR-0013）。已把远端更新（M2 收口、CHAR-01、v2 世界、CH1-01 花果山切片）与 UI-MAP-02 视觉内容并存。
- 改动文件：`js/worldmap-art.js`、`js/worldmap.js`、`css/game.css`、`index.html`、`tests/worldmap.mjs`、`README.md`、`docs/README.md`、`docs/design/chapters.md` / `progression-save.md`、`docs/tech/architecture.md` / `testing.md` / `performance.md`、`docs/plans/status.md` / `v1.0-master-plan.md`、`docs/process/decisions.md`（ADR-0013）、本日志、`docs/process/materials/2026-12-26-UI-MAP-02-*`、`docs/screenshots/09-world-map.png` / `10-world-map-xianyue.png` / `11-world-map-scroll.png`（旧 UI-MAP-01 截图保留在旧材料）。
- 验证（最终合并 CH1-01 后，macOS + Chrome 159 Headless）：`npm run test:all` → **桌面 19/19、内容 7/7、进度 11/11、角色 5/5、大地图 8/8、手机 6/6、输入闭环 1/1（48.9s、甲、最高连击 25、承伤 24、命中 62、技能 8、拾取 2）**；`node --check` 通过；0 未捕获 console error。此前 UI-01/CHAR-01 合并后曾通过 19/7/11/5/8/6/1（50.3s、连击 34）。截图：1600×900 总览/序章卷轴/花果山解锁/三星洞封存 + 手机 390×844 @2x 与 844×390 @2x；合并 UI-01 的当前行者角色卡保留。单次打开观测：点击启程到地图两帧约 28ms、DOM 2445（#worldArt 1895 节点）。perf sanity（UI-MAP-02 + DATA-03 后单次 5s，合 UI-01 前）A p50 16.7/p95 16.8ms、C-battle 16.7/16.8ms、>50ms 0、longtask 0，原始 JSON 在材料目录；无热路径改动，旧 PERF-06 仍为验收依据。
- 材料：[2026-12-26-UI-MAP-02-world-map.md](../process/materials/2026-12-26-UI-MAP-02-world-map.md) + 9 张截图 + [test-output.txt](../process/materials/2026-12-26-UI-MAP-02-test-output.txt) + [perf-sanity.json](../process/materials/2026-12-26-UI-MAP-02-perf-sanity.json)。
- 未完成 / 风险：v1 展示层已完成但 UI-01 已接 v2；CH1-01 后正式可进序章 0-1 + 花果山 1-1/1-2 先行占位（敌人 AI/美术/巨灵神招式/花果山主题待 CH1-02~04），章节 2-6 待实现；真机触控未验收；美术为程序化内联 SVG/CSS（无位图/生成式外部素材）；CHAR-02 斗势等顺延。
- 下一步：**CH1-02 石甲猴/灵桃精正式 AI/美术**（随后 CH1-03/04、CHAR 顺延项）。

### 2026-12-26 · DATA-03 · 序章章节/敌人/波次数据 + 通用导演（done；已 rebase UI-MAP-01）

- 提交 / 推送：`aec6c4b feat(DATA-03): 迁移序章章节敌人数据并改造通用导演` → `origin/main`（2026-12-26，parent `e71d457`；经 api.github.com 上传并本地对齐；未强推）。
- 做了什么：新增 `js/content/enemies.js`（scout/archer/brute/chiyan 四 def，数值逐项沿用 V0.2；`chiyan` 带 phaseThresholds [0.60,0.30]/phaseNames；旧 `boss` id 不保留）、`chapters.js`（prologue/0-1：三波类型与 x、18/18 与 22/24 回息、2.15/2.35/1.9s 横幅、Boss chiyan@1118）、`themes.js`（prologue 占位）。`js/enemies.js` 删除本地 DEFS，类构造改 `(game,def,x)`、读 `Z.ENEMY_DEFS`、`spawnEnemy` 查 def+`enemyClasses`、未知类型抛错；类注册到 registry。`enemyart.js`/`bossart.js` 注册现有绘制到 art map。`js/game.js` 默认 `stageId='0-1'`，`_startBattle` 从 `Z.STAGE_BY_ID` 初始化新 `director`，`_updateDirector` 读 `stage.waves`（phase `wave|boss|intermission|clear` + `waveIndex` 0-based），通用 `_spawnWave` 替换旧硬编码 `_spawnWave/_spawnBoss`；`finish()` 结果加 stage/chapter/hero/waveIndex。`hud.js`/`ui.js` 阶段文案改读 phase+waveIndex；registry 校验新增 banner.duration 与 clearBanner。
- 同步/合并：按“提交前先同步远端”发现 origin/main 已有 UI-MAP-01（`e07eb36`/`e71d457`，且 e07eb36 已合并本地 DATA-01/02）；直接 `git fetch` 被网络阻断，改用 codeload/API 重建远端对象后 `git rebase origin/main`，解决 7 个文档冲突（README/docs README/status/masterplan/devlog/architecture/testing；AGENTS/index 已手动合并），保留 UI-MAP-01 大地图与全部 DATA-03 改动；mobile 的跳跃/技能/闪避等待改为 waitForFunction（合并后负载时序稳定）。**未强推**。
- 测试/文档：`tests/smoke.mjs` 流程断言迁移到 `wave + waveIndex 0/1`、`boss + waveIndex 2`、最终 `clear`；`tests/perf.mjs` fixture B 从 `STAGE_BY_ID['0-1']` 找 Boss 波并调用 `_spawnWave`；`tests/content.mjs` 初始计数更新并新增 DATA-03 组（7 项）；data-schema/architecture/testing/README/status/master-plan 同步。
- 验证（合并后）：`npm run test:content` **7/7**；`npm run test:all` **桌面 19/19、大地图 6/6、移动 6/6、输入闭环 1/1**（47.3s、甲、最高连击 31、承伤 15、命中 63、技能 8、拾取 3）；`node --check` 全通过。逐项等价：两小怪/三敌人/Boss 波类型与 x、回息、横幅、0.68/1.18/0.48/1.38s 节奏、Boss 音乐/尘土/震屏。
- 材料：[DATA-03 材料](../process/materials/2026-12-26-DATA-03-chapters-director.md)。风险/未完成：`A.drawEnemy`/`A.drawBoss` 仍 type 分派（美术注册表未迁）；Boss 仍 `BossEnemy`（DATA-04 拆 Base+chiyan）；`setHero/setStage` 与选关/选角未做（CHAR-01/UI-01）。下一步 **DATA-04 BossEnemyBase + chiyan 拆分迁移**。

### 2026-12-26 · UI-MAP-01 · 合并 origin/main 的 DATA-01/02，解决冲突并通过回归（done）

- 提交 / 推送：合并提交 `e07eb36 merge(UI-MAP-01): 合并 origin/main 的 DATA-01/02 并保留大地图` → `origin/main`（2026-12-26 已推送）；合并前本地 `99bcd56`、远端 `49613b6`。先 `git fetch origin` 再 merge，未强推。
- 冲突：`AGENTS.md`、`README.md`、`docs/README.md`、`docs/plans/status.md`、`docs/plans/v1.0-master-plan.md`、`docs/process/development-log.md`、`docs/tech/architecture.md`、`docs/tech/data-schema.md`、`docs/tech/testing.md`、`package.json` 共 10 个文件；均为文档或脚本入口，无运行时 JS 冲突。双方功能与记录都保留：`test:content` 与 `test:worldmap` 并存（content 按 DATA-01 计划保持独立），registry/heroes 与 worldmap 脚本并存，旧断言未删；DATA-01 的 ADR-0008 保留，本地地图 ADR 重编号为 **ADR-0009** 并同步引用；`index.html` 脚本缩进统一；development-log 按最新在前合并（DATA-02 → DATA-01 → UI-MAP-01 → PERF-06…）。
- 验证：合并后 `TMPDIR="$PWD/.tmp" npm run test:content` → **6/6**；`TMPDIR="$PWD/.tmp" npm run test:all` → **桌面 19/19、worldmap 6/6、手机 6/6、输入闭环 1/1**（49.3s、甲、最高连击 27、承伤 0、命中 63、技能 8、拾取 3）；`node --check` 全通过；`git diff --check` 无空白问题；无冲突标记残留；链接检查无坏链。
- 材料：[合并验收材料](../process/materials/2026-12-26-UI-MAP-01-data-merge.md) + [原始测试输出](../process/materials/2026-12-26-UI-MAP-01-data-merge-test-output.txt)；原 UI-MAP-01 材料/截图保留。
- 未完成 / 风险：UI-MAP-01 仍是 v1 只读展示层，UI-01 仍 todo（待 DATA-03/SAVE-01）；无新增运行时依赖或热路径改动；真机触控沿用既有风险。
- 下一步：**DATA-03 章节/关卡/波次数据**；DATA-03/SAVE-01 完成后由 UI-01 替换地图临时接线。

### 2026-12-26 · DATA-02 · 玄猿数据化：heroes.js + Player 读 hero def（done）

- 提交 / 推送：`5fc0f23 feat(DATA-02): 将玄猿数据迁入 heroes.js 并由 Player 读取` → `origin/main`（2026-12-26；github.com:443 不通，经 api.github.com 上传并本地对齐）。
- 做了什么：新增 `js/content/heroes.js`，`Z.registerHero` 注册 `xuanyuan`（stats 240/100/64/2.4/310/-930；四段 20/23/29/45 与全部时序/判定字段；流火棍 28/5s/46 等；踏云步 0.27/0.22/0.75/780；无额外被动占位）。`js/player.js` 删除闭包 ATTACKS/SKILL/DODGE 与硬编码属性，`reset()` 按 `game.heroId` 读 `Z.HEROES[heroId]` 并绑定 `attacks/skill/dodge/maxHp/maxMp/mpStart/mpRegen/speed/jumpVel`；`Player.ATTACKS/SKILL/DODGE` 过渡别名指向玄猿数据供 actors/hud。`js/game.js` 默认 `heroId='xuanyuan'`。`index.html` 在 registry 后加载 heroes.js。技能补 `cancelAt:0.56`/`slash:'skillArc'`、普攻补 `back:12`（schema 字段，不改变行为）。
- 测试/文档：`tests/content.mjs` 加第 6 组（DATA-02 数值/Player 引用/静态别名）；初始组改为“初始只有玄猿”。`tests/mobile.mjs` 技能/闪避固定睡眠改 `waitForFunction` 等实际冷却/位移（1.5s），避免负载时序误报。`docs/process/README.md` 与 `AGENTS.md` 按用户补充要求增加“提交/推送前先同步远端 main”规则；architecture/data-schema/testing/README/status/master-plan 同步。
- 验证：`npm run test:content` **6/6**；`npm run test:all` **桌面 19/19、移动 6/6、输入闭环 1/1**（46.4s、甲、最高连击 31、承伤 15、命中 63、技能 8、拾取 2）；`node --check` 全通过。旧断言 19/22/28/44、流火棍 28/5s、踏云步 0.22s 全保持。
- 提交前同步：按新增规则先 `git fetch origin`，因 github.com:443 连接失败未取到；改用 GitHub API 确认 `origin/main=c8038d5` 与本地 HEAD 一致（无远端新提交）后才提交。本次推送走可达的 api.github.com。
- 材料：[DATA-02 材料](../process/materials/2026-12-26-DATA-02-xuanyuan-data.md)。风险/未完成：`game.heroId` 尚无选角/切换（CHAR-01）；`Player.ATTACKS/SKILL/DODGE` 过渡别名仍被 actors/hud 使用；其它英雄/章节数据尚未搬。下一步 **DATA-03 章节/关卡/波次数据**（`chapters.js`/`enemies.js`；序章三阵/回息/横幅/Boss 适配；Game 导演读 waves；旧断言等价迁移）。

### 2026-12-26 · DATA-01 · 内容注册表 + 分阶段校验 + 测试骨架（done）

- 提交 / 推送：`68a7ffd feat(DATA-01): 新增内容注册表与分阶段校验` → `origin/main`（2026-12-26）。
- 做了什么：新增 `js/content/registry.js`：`Z.CONTENT` 九个 map、`registerHero/registerEnemyType/registerEnemyClass/registerEnemyArt/registerBossArt/registerChapter/registerTheme/registerHeroArt/registerHeroHooks`、派生索引 `Z.HEROES/Z.CHAPTERS/Z.STAGES/Z.STAGE_BY_ID/Z.CHAPTER_BY_ID/Z.ENEMY_DEFS/Z.THEMES` + aliases、`Z.CONTENT_TARGETS`、`Z.resetContent()`；`Z.validateContent()` 默认校验已注册内容（字段/范围/唯一性/引用），`{full:true}` 追加 3 英雄/6 章/15 关/6 主题/6 Boss、heroArt 与章节/关卡顺序。`index.html` 在 core 后加载 registry；`main.boot()` 最前校验，失败 `console.error` + `bootNotice` 且不创建 Game。
- 改动文件：`js/content/registry.js`（新）、`js/main.js`、`index.html`、`tests/content.mjs`（新）、`package.json`（`test:content`）、`docs/tech/architecture.md`、`docs/tech/data-schema.md`、`docs/tech/testing.md`、`docs/process/decisions.md`（ADR-0008）、`docs/process/materials/2026-12-26-DATA-01-registry.md`、status/master-plan/README/AGENTS；未改任何数值/战斗行为/旧测试。
- 验证：`npm run test:content` **5/5**：空内容默认 ok + 覆盖度 warnings、最小合法内容与索引、重复/区间/未知 type/缺 class/art/未知 id 的具体路径错误、full 缺阵容、boot 失败显示 bootNotice 且无 `ZMXY_APP`。`npm run test:all` 旧回归 **桌面 19/19、移动 6/6、输入闭环 1/1**（49.0s、甲、最高连击 27、承伤 10、命中 63、技能 8）。`node --check` 全通过。
- 错误样例：`heroes.xuanyuan.attacks[0].hitEnd：必须 >hitStart 且 ≤duration`；`stages.0-1.waves[0].enemies[0].type：未注册的敌人类型 "nope"`；`enemyDefs.scout.classId：未注册行为类 "scout"`。
- 口径：M2 只搬序章时默认校验允许部分内容，缺失目标阵容只 warnings；最终验收必须 `validateContent({full:true})`。`tests/content.mjs` 当前独立 `test:content`，QLT-01 再纳入 `test:all`。
- 材料：[DATA-01 材料](../process/materials/2026-12-26-DATA-01-registry.md)。未完成/风险：真实 3 英雄/6 章/15 关数据尚未搬入；下一步 **DATA-02 玄猿数据化**（`heroes.js` 的 Attacks/Skill/Dodge/Stats；`Player` 读 def；V0.2 数值/时序不变）。

### 2026-12-26 · UI-MAP-01 · 六章「山河问心图」先行切片落地并验收（done）

- 提交 / 推送：`da4bcae feat(UI-MAP-01): 接入六章山河问心图并精修地图`（分支 `feat/UI-MAP-01-world-map`，本地提交，未推送；本日志哈希回填见随后 docs 提交）。
- 背景：用户 2026-12-26 审核地图效果稿后确认「基本可以」，要求正式进项目并精修地点插画，特别是三星洞。正式 UI-01 依赖 DATA-03/SAVE-01 尚未开始，因此按用户指定新增 M2 先行切片，见 ADR-0009。
- 做了什么：主菜单 `#btnStart` 改为「启程 · 山河问心」→ `#screen-world`；新增 `js/worldmap.js`（`Z.WORLD_CHAPTERS` + `Z.WorldMap`，六章节点/旧志浮窗/焦点/触控/只读 v1 解锁）与 `js/worldmap-art.js`（程序化内联 SVG：六章地貌、五段问心之路；三星洞重绘为星汉、斜月三连星、听道崖小亭、松影、池中星影、石柱飞檐洞门、匾额「斜月三星」、石阶与护栏）；`css/game.css` 新增地图、浮卷、手机竖屏 2×3 章节卡、粗指针横屏不缩放浮卷/44px 返回与关闭/进入按钮、键盘焦点样式；`tests/worldmap.mjs` 6 项并接入 `test:all`；旧 smoke/mobile/playthrough/perf 仅把导航改成经地图序章浮窗到旧简报（`startPrologue`），未删旧断言。移动测试跳跃段前清走敌人/飞行物并给短时无敌，只隔离触控跳跃计时，不改游戏数值。
- 临时边界：地图只读 `zmxy.records.v1`：新档仅序章可挑战；`0-1.clears>0` → 序章已通、第一章解锁并显示完整旧志，但 1-1..5-3 尚无战斗内容，关卡标「待开放」、主按钮「试炼筹备中」禁用；第二至五章锁定。未提前做 v2/注册表/动态简报/角色卡，不伪造可玩关卡。
- 改动文件：`index.html`、`css/game.css`、`js/ui.js`、`js/main.js`、新 `js/worldmap.js` / `js/worldmap-art.js`、`tests/helpers.mjs` / `smoke.mjs` / `mobile.mjs` / `playthrough.mjs` / `perf.mjs`、新 `tests/worldmap.mjs`、`package.json`、`README.md`、`docs/README.md`、`docs/design/chapters.md` / `progression-save.md`、`docs/tech/architecture.md` / `data-schema.md` / `testing.md`、`docs/plans/status.md` / `v1.0-master-plan.md`、`docs/process/decisions.md`、本日志、`docs/process/materials/2026-12-26-UI-MAP-01-*`（材料/截图/测试原始输出）、`docs/screenshots/09-world-map.png` / `10-world-map-xianyue.png`。
- 验证：`TMPDIR="$PWD/.tmp" npm run test:all` → **桌面 19/19、worldmap 6/6、手机 6/6、通关 1/1**（47.4s、甲、最高连击 31、承伤 15、命中 63、技能 8）；0 未捕获 console error。新增断言覆盖：六章一屏无重叠/不越界、五段道路首尾距离 <42、六块地貌、三星洞形状数 ≥180 与匾额/听道崖文字、Tab/Enter/Escape 焦点归还、封存情报 3 组问号及解锁条件、v1 通关后的 2/6 进度/第一章筹备态/禁用按钮、手机竖屏 6 卡同屏与 44px 关闭、手机横屏不缩放浮卷与 44px 返回。单次 headless 观测：点击主菜单到地图两帧绘制约 24ms；未改战斗热路径；另跑单次 perf sanity（非 A/B 验收）：A p95 16.8ms、C-battle p95 16.7ms、无>50ms、longtask 0，原始 JSON 在材料目录；不声明性能优化。
- 数据/材料：[2026-12-26-UI-MAP-01-world-map.md](../process/materials/2026-12-26-UI-MAP-01-world-map.md) + 同目录 9 张截图 + [test-output.txt](../process/materials/2026-12-26-UI-MAP-01-test-output.txt)。审计：截图在 1600×900 桌面（含 3 个浮窗态）与 390×844 / 844×390 手机视口拍摄，0 console error；所有代码/材料已提交到本分支（da4bcae）。
- 未完成 / 风险：UI-01 仍 todo；地图暂用 `Z.WORLD_CHAPTERS` + v1 只读，DATA-03/SAVE-01 后必须换 v2/注册表并补角色卡、动态简报、下一关与其它章节；真机触控未验收（沿用项目已知问题）。回滚：还原上述文件即可，无 schema/存档写入变更。
- 下一步：按 status 回到 **M2 DATA-01**（注册表 + 内容校验 + 测试骨架），随后 DATA-02/03、SAVE-01/02，再由 UI-01 完成正式地图接线。
### 2026-12-26 · PERF-06 · 统一复测通过：M1 性能优化收口（done）

- 提交 / 推送：`1b6a41d docs(PERF-06): 完成 M1 统一验收并归档证据` → `origin/main`（2026-12-26）。
- 做了什么：用最终代码（`4d121be`）统一复测并验收：默认 balanced 的 A/B/C-menu/C-battle 各 3 次，A `quality=high` 对照；全量旧测试；静态热路径审计；真实输入命中截图/数值（闪白、hitstop、震动、粒子、音效）手工证据；回填 performance.md/status/master-plan/README，并归档全部原始 JSON。
- 改动文件：`docs/tech/performance.md`、`docs/plans/status.md`、`docs/plans/v1.0-master-plan.md`、`docs/README.md`、`docs/tech/testing.md`、`README.md`、本日志、新 `docs/process/materials/2026-12-26-PERF-06-*`（无运行时代码改动）。
- 验证：`npm run test:all` 最终 **桌面 19/19、移动 6/6、输入闭环 1/1**（50.2s、甲、最高连击 34、承伤 0、命中 64、技能 8、拾取 3）；`node --check` 全通过。静态审计：`ctx.filter` 仅在 `Backdrop.build` 两处一次性建景模糊，渲染循环仅归零；`shadowBlur` 仅在 `Z.FxSprites` 生成贴图时一次性使用；无逐帧滤镜/逐粒子阴影。
- 数据：**最终统一组（balanced，3 次）A/B/C-menu/C-battle p95 均 16.8ms、无 >50ms、longtask 0；A p50 16.7、命中 48；A high p95 16.9ms；A 相对基线 p95 1028.29→16.8ms（−98.4%）**。A 确认组 p95 16.8；首次统一组因后台负载 A/B p95 33.4/33.5（已保留）；更早重复组也有 33.3–33.5 波动。手工命中：`hitstop≈0.0183`、`hitFlash max≈0.113`、`shake=3.4`、`particles=40`、`Flash.hit` 10 次、音频 `swing/hit/hit`；截图 `2026-12-26-PERF-06-manual-hit.png`。
- 材料：[PERF-06 验收](../process/materials/2026-12-26-PERF-06-acceptance.md)、[最终统一组](../process/materials/2026-12-26-PERF-06-default2.json)、[首次组](../process/materials/2026-12-26-PERF-06-default.json)、[A 确认](../process/materials/2026-12-26-PERF-06-A-confirm.json)、[A high](../process/materials/2026-12-26-PERF-06-A-high.json)、[手工截图](../process/materials/2026-12-26-PERF-06-manual-hit.png)、[手工数值](../process/materials/2026-12-26-PERF-06-manual.json)。
- 结论：按 [performance.md](../tech/performance.md) 3.3，**PERF-06 验收通过**；PERF-02~04、PERF-07、PERF-08 随之 `done`，**M1 性能优化收口**。残余风险：后台负载/调度下重复组仍偶发 A/B p95 33.3–33.5ms；后续 M2 起按性能红线回归。下一步 **M2 内容地基 → DATA-01**（注册表 + 内容校验 + 测试骨架）。

### 2026-12-26 · PERF-08 · HUD 静态缓存 + 背景独立层 + 暗角贴图：最终 A p95 16.8ms 达标，波动/B 待 PERF-06（review）

- 提交 / 推送：`0b5d6a8 perf(PERF-08): 缓存 HUD 静态层并拆分背景与暗角` → `origin/main`（2026-12-26）。
- 做了什么：新增 PERF-08（继续 PERF-07 残余）。`js/hud.js`：玩家面板拆出 `_playerPanelBase`（底图/头像/名号）2× 缓存；技能栏拆出 `_abilitySlots`/`_abilityBase`/`_ensureAbilityCache`（按 `touchMode` 缓存背景/图标/标题/键帽），冷却/数值/四段指示仍每帧画。`js/renderer.js`+`css/game.css`：`bgCanvas` 变 DOM 底层 `<canvas class="game-bg">`，主画布透明 + 每帧 `clearRect`，不再每帧 `drawImage(bgCanvas)`；resize 时重建并插回。`js/backdrop.js`：暗角由每帧全屏径向渐变改为 640×360 缓存贴图 `drawImage`；草叶摆动保留。未改测试/数值/伤害/冷却/输入/依赖。
- 改动文件：`js/hud.js`、`js/renderer.js`、`js/backdrop.js`、`css/game.css`；`docs/tech/performance.md`、`docs/plans/status.md`、`docs/plans/v1.0-master-plan.md`、`docs/README.md`、`docs/tech/testing.md`、`README.md`、本日志、新 `docs/process/materials/2026-12-26-PERF-08-*`。
- 验证：最终 `npm run test:all` → **桌面 19/19、移动 6/6、输入闭环 1/1**（47.9s、甲、最高连击 31、承伤 15、命中 63、技能 8）。期间 mobile “真实触控：技能” 失败一次，原样重跑 6/6 通过；更早一次 smoke 暂停时序断言也偶发失败后重跑通过。视觉截图：[PERF-08 HUD](../process/materials/2026-12-26-PERF-08-hud.png)，背景/HUD 与改前一致。
- 数据（默认 balanced，Win10 / i7-7700HQ / Chrome 157 headless / 1280×720 / DPR2）：**最终 A 3×10s p50 16.7 / p95 16.8 / p99 33.4、无 >50ms、longtask 0、命中 48**（达到 3.3 场景 A 门槛，相对基线 p95 1028.29ms 改善约 98.4%）；C-battle 3×5s **p50 16.7 / p95 16.8**。波动组 A p95 33.3；B Boss p95 33.4；`quality=high` A p95 33.4。期间 `idea64` 有后台 CPU（2s 采样 78–766ms）。材料：[PERF-08](../process/materials/2026-12-26-PERF-08-hud-background.md)、[A](../process/materials/2026-12-26-PERF-08-A.json)、[A 波动](../process/materials/2026-12-26-PERF-08-A-variance.json)、[C-battle](../process/materials/2026-12-26-PERF-08-C-battle.json)、[B](../process/materials/2026-12-26-PERF-08-B.json)、[A high](../process/materials/2026-12-26-PERF-08-A-high.json)。
- 未完成 / 风险：最终组 A 达标，但重复组仍出现 p95 33.3，B/high 33.4 超 20ms → PERF-08 留 `review`，M1 未完成。下一步 **PERF-06**：统一复测（A/B/C + high、多组 3 次）、全量回归、手工闪白/顿帧/音效对照、处理测量/时序波动、归档并决定 M1 是否收口。

### 2026-12-26 · PERF-07 · 去余下逐帧 shadowBlur + 火盆光晕缓存：A 中位到 60fps，但 p95 仍 33.3ms（review）

- 做了什么：新增 PERF-07（残余每帧成本，归 M1）。删掉所有剩余逐帧 `shadowBlur`：hud（关卡标题、Boss 名、技能冷却数字、横幅副标题）、enemyart（精英名、赤尾妖卒刀光）、bossart（双眼、巨刃）；backdrop 两个火盆的径向渐变光晕改复用 `Z.FxSprites` 缓存 glow 贴图 + globalAlpha .32。未动伤害/判定/冷却/无敌帧/输入/依赖，`fx.js` 仅保留生成 sprite 时的一次性 blur。
- 改动文件：`js/hud.js`、`js/enemyart.js`、`js/bossart.js`、`js/backdrop.js`、`.gitignore`（加 `.idea/`）、`docs/tech/performance.md`、`docs/plans/status.md`、`docs/plans/v1.0-master-plan.md`、`docs/README.md`、`docs/tech/testing.md`、`README.md`、`docs/process/development-log.md`、新 `docs/process/materials/2026-12-26-PERF-07-*`。未改 `tests/`。
- 验证：`npm run test:all` → **桌面 19/19、移动 6/6、输入闭环 1/1**（50.8s、甲、最高连击 34、承伤 10）。测试中曾出现一次“按 P 恢复”的时序断言失败（360ms 内需推进 0.25s，机器负载下不稳），原样重跑通过；需在 PERF-06 决定是否给该实时测试更多余量。
- 数据（默认 balanced）：A 首轮 3×10s 中位 p50 17.0/p95 49.9；A 复测 3×10s 中位 **p50 16.7/p95 33.3/p99 33.4**、无 >50ms 帧、命中 48；C-battle 中位 **p50 16.9/p95 33.5**。对比 PERF-04（33.4/50.1）：A p50 到 60fps 中位但 **p95 33.3 仍 >20ms**；low 画质 3 次没有进一步帮助（A p95 33.4，C-battle p50 33.3）。材料：[PERF-07](../process/materials/2026-12-26-PERF-07-residual-frame-cost.md)、[A-rerun](../process/materials/2026-12-26-PERF-07-A-rerun.json)、[A](../process/materials/2026-12-26-PERF-07-A.json)、[C-battle](../process/materials/2026-12-26-PERF-07-C-battle.json)、[A.cpuprofile](../process/materials/2026-12-26-PERF-07-A.cpuprofile)。
- 未完成 / 风险：未达 p95≤20ms 验收线 → PERF-07 留 `review`，M1 仍未完成。单次 profile：76.7% idle、9.9% program、drawImage/stroke/fill ≈ 245ms/5s、GC 33.7ms，无单一热点；推测是少量 GPU/合成/调度成本叠加。下一步继续降 HUD/角色/背景的每帧 draw call（静态缓存/批处理、GPU trace），然后再 PERF-06 统一复测。

### 2026-12-26 · PERF-05 · 顿帧强度设置 hitstopScale：1/.5/0，设置与兜底测试通过

- 提交 / 推送：`db6823c feat(PERF-05): 新增顿帧强度设置与回归测试` → `origin/main`（2026-12-26；用临时 CONNECT 隧道，已清理）。
- 做了什么：`Z.HITSTOP_SCALES=[1,.5,0]`；`Storage` 的默认/加载/get/update 都加入 `hitstopScale`（旧设置缺省 1，非法回退）；`Game.setSetting('hitstopScale')` 校验并保存，若当前 hitstop 仍在则按新/旧倍数即时调整（暂停设置中也可用，设为 0 立即归零）；新增 `Game._addHitstop(seconds)` 统一乘倍数，替换 5 处直接 `hitstop=Math.max(...)`（命中/击杀、Boss 击杀、玩家受击、Boss 破绽、精英破势）；设置页新增“顿帧强度”下拉（标准/减弱/关闭）并回显。
- 改动文件：`js/core.js`、`js/game.js`、`js/ui.js`、`index.html`、`tests/smoke.mjs`、README/docs 的计数与状态、`docs/process/materials/2026-12-26-PERF-05-hitstop.md`。未改伤害/冷却/无敌帧/预警/击退/输入；`package.json` 无需改动。
- 验证：`npm run test:all` 通过：**桌面 19/19**（新增 PERF-05 组）、移动 6/6、输入闭环 1/1（49.3s、甲、最高连击 34、承伤 0、命中 64、技能 8）。断言：scale 1/.5/0 对同一 hitstop=.1 得 .1/.05/0；0 时 step 继续推进 animTime；1 时 step 冻结且 hitstop 递减；修改 scale 不改 `skillCooldown`；0.7 等非法值被拒；暂停中 1→.5 即时把已有 .1 变 .05；设置选择、存储、刷新保持。
- 数据/材料：[2026-12-26-PERF-05-hitstop.md](../process/materials/2026-12-26-PERF-05-hitstop.md)；[status](../plans/status.md) 标 done；default=1 所以既有 PERF-01~04 帧数据不变，无需重跑 perf。
- 未完成 / 风险：残余基础战斗 ~30fps（p95 50.1ms >20ms）仍在，PERF-02~04 仍 review，M1 未完成。下一步 PERF-06 统一复测/回归/残余评估，并继续查 HUD/角色/背景每帧 draw call（可能需 GPU trace）。

### 2026-12-26 · DOC-06 · 文档精简：23→18 个 Markdown、261→216KB（约 −17%）

- 背景：用户反馈文档臃肿，要求在开始下一步前精简；不删设计/架构/schema/计划/进度/原始测量证据，只清理重复与过时内容。
- 做了什么：读取并盘点 docs 23 个 Markdown（261,101 字节；全仓库 25 个 md / 282 内链）；把 4 个模板文件（task/handoff/measurement/playtest）压缩合并进 [process/README.md](README.md) 第 6 节；删除过时 `materials/2026-12-25-v0.2-audit.md`（其结论早已并入 performance/testing/log）；重写并压缩 `docs/README.md`、`GDD.md`、`tech/performance.md`、`tech/testing.md`、`process/README.md` 的重复叙述；在 docs/README 增加“一个主题一个来源、不为一次性模板/报告新建文件”的精简约定。设计三篇、architecture/data-schema、master-plan/status/log/decisions、全部 PERF 原始 JSON/cpuprofile/截图保留。
- 改动文件：docs/README.md、GDD.md、tech/performance.md、tech/testing.md、process/README.md、plans/status.md、plans/v1.0-master-plan.md；AGENTS.md 与 design/progression-save.md 的模板引用改为内联说明；删除 docs/process/templates/ 4 文件与 1 份旧审计。**未改任何运行时代码、测试或 package**。
- 验证：清理后 docs Markdown 18 个（约 218KB，含本记录）；相对清理前 −5 个文件、约 −4.3 万字节（约 −16%）；全仓库 20 个 Markdown、262 条内链，坏链 0；任务 ID 与 status 仍一致。运行 `npm run test:all` 不需要（无代码改动）；此前 18/6/1 结果保持有效。
- 未完成 / 风险：模板从独立文件变为 process README 内联（若有人仍找旧路径，按 README 第 6 节）；GDD/performance/testing 做精简但关键数值/验收仍保留，细节仍在 design/schema/perf materials。下一步目标不变：PERF-05 + 残余 30fps。

### 2026-12-25 · PERF-02~04 · 提交与推送

- 已提交 `86c579a perf(PERF-02~04): 去除命中滤镜与粒子阴影并接入画质档缓存` 并推送 `origin/main`（GitHub 仍通过 20.205.243.166 的临时 CONNECT 隧道推送，隧道/临时文件已清理；本次记录哈希的文档提交随之推送）。实现、验证、测量与 review 结论详见下方三条与对应材料。

### 2026-12-25 · PERF-04 · 画质档/DPR/帧预算/缓存；功能与回归完成，性能验收目标未达（review）

- 做了什么：新增 `Z.QUALITY`（high: DPR 上限 2/粒子 1；balanced 默认: 1.5/.8；low: 1/.5）；`Storage` 设置加入 quality（旧设置缺省回 balanced）；`Game.setSetting('quality')` 即时应用粒子系数、触发 `renderer.resize()` 并持久化；`Renderer.resize` 按 DPR 上限；设置页新增画质下拉（index/ui/css）；新增慢帧 catch-up 保护（`dtRaw>0.05` 时最多追 2 步，正常仍 4 步）；`backdrop` 的萤火改缓存 glow 贴图、角落暗角渐变复用；`tests/perf.mjs` 加 `--quality=high|balanced|low` 并记录 quality；`tests/smoke.mjs` 设置组加 quality 持久化断言 + 新组验证 DPR/canvas 尺寸（16→18 项）。
- 改动文件：`js/core.js`、`js/game.js`、`js/renderer.js`、`js/main.js`、`js/ui.js`、`js/backdrop.js`、`js/fx.js`（PERF-03 的 setQuality 钩子接入）、`index.html`、`css/game.css`、`tests/perf.mjs`、`tests/smoke.mjs`、docs。
- 验证：最终 `npm run test:all` → **桌面 18/18、移动 6/6、输入闭环 1/1**（49.8s、甲、最高连击 34、承伤 10）。`tests/perf.mjs` 页面错误列表为空；`node --check` 通过。
- 数据：默认 balanced 的 A 3 次（10s）：p50 33.4ms、p95 50.1ms、p99 56.43ms、longtask 0、命中 48；C-battle 3 次：p50 33.4ms、p95 50.1ms。对比基线 A p50 858.45/p95 1028.29（−96%/−95%）；`quality=high` 与 balanced 的 A 中位 p95 同为 50.1ms（降低 DPR 无额外可辨改善）。材料：[PERF-04 材料](../process/materials/2026-12-25-PERF-04-quality.md)、[A JSON](../process/materials/2026-12-25-PERF-04-A-balanced.json)、[C-battle JSON](../process/materials/2026-12-25-PERF-04-C-battle.json)。
- 未完成/风险：**p95 仍 50.1ms > 20ms 目标；C-battle 基础战斗仍 ~30fps**；质量档差异不显著说明瓶颈不在像素填充/粒子数量；PERF-02~04 在 status 均留 `review`，不宣称 M1 完成。下一步继续查 HUD/角色/背景每帧 draw call（可能需要 GPU trace）并做 PERF-05/06。
- 下一步：PERF-05 `hitstopScale`（标准/减弱/关闭） + 残余基础战斗优化；PERF-06 统一验收。已提交 86c579a 并推送 origin/main。

### 2026-12-25 · PERF-03 · 粒子/环/裂缝贴图化与池化；A 命中 p95 1028→50.1ms（仍 >20ms，review）

- 做了什么：`Z.FxSprites` 预缓存 64×64 / 64×16 粒子与光晕贴图（按 shape|color）；`_drawParticles` 全部改 drawImage，去掉逐粒子 shadowBlur、smoke/ember 逐帧 gradient；`_drawRings`/`_drawCracks` 去 shadowBlur 改宽线光晕；粒子对象池 `particlePool`、`particleCap`，过期粒子回收；`Effects.setQuality(scale)` 钩子（缓冲/上限/数量）；shard/leaf/feather 保留轻量矢量，带 glow 时用缓存光晕。先做消融：`hitSpark` 空实现使 A p50 533→133ms，全部特效不画回到 50ms（证明 hitSpark 的粒子/环/斩光是主因）。
- 改动文件：`js/fx.js`、`js/renderer.js`（以及后续 PERF-04 的 quality 接入；本次未改规则/伤害/判定）。
- 验证：同一 `npm run test:all` 最终 18/18、6/6、1/1；A `--quality=high`（DPR2，与旧基线同设置）用 `tests/perf.mjs` 复测：见下。
- 数据：A 3 次（10s）p50 **33.4ms**、p95 **50.1ms**、p99 **50.1ms**、>50ms 帧占比中位 **5.4%**（基线 100%）、longtask **0**（基线 3）、命中 **48**（基线 4）。相对基线 p50 −96.1%、p95 −95.1%；相对 PERF-02 p95 1070.75→50.1。材料：[PERF-03 材料](../process/materials/2026-12-25-PERF-03-effects.md)、[A JSON](../process/materials/2026-12-25-PERF-03-A-high.json)。
- 未完成/风险：p95 50.1ms 仍高于 20ms；C-battle 基础战斗 ~30fps 仍在（PERF-04 显示 DPR 降档无显著帮助）；PERF-03 在 status 留 `review`。视觉未逐像素对照，粒子贴图形状/亮度可能有轻微差异。
- 下一步：PERF-04 画质/DPR/帧预算/缓存；之后继续基础战斗成本优化 + PERF-05/06。

### 2026-12-25 · PERF-02 · 去掉命中逐帧 ctx.filter + hitFlash 顿帧内衰减；代码/回归完成，单独未达目标（review）

- 做了什么：新增 `Z.Flash` 缓存 128×128 高光贴图（hit 暖白/金、hurt 暖红）；`enemyart.js:41`、`bossart.js:502`、`actors.js:579` 的 `g.filter='brightness(...)'` 全删，改绘制后 `Z.Flash.hit/hurt`（`lighter` 叠加）；`Game.step` 新增 `_decayFlashTimers(dt)` 在 `hitstop>0` 提前 return 之前统一递减 `enemy.hitFlash` / `player.hurtFlash`，`Enemy._tick` 与 `Player.update` 移除重复递减；新增 smoke 回归组（拦截 Canvas filter 非 none 赋值 + 验证 hitstop 内衰减/总衰减/hitstop 步数）。
- 改动文件：`js/fx.js`、`js/enemyart.js`、`js/bossart.js`、`js/actors.js`、`js/game.js`、`js/enemies.js`、`js/player.js`、`tests/smoke.mjs`（当时 smoke 16→17；后续 PERF-04 再加 1 组 → 18）。
- 验证：`npm test` 当时 17/17；后续最终 `npm run test:all` 18/6/1 全过。视觉截图：`docs/process/materials/2026-12-25-PERF-02-hitflash.png`（玩家与敌人都能看到高光）。
- 数据：A 3 次（10s，DPR2）中位 p50 **583.3ms**、p95 **1070.75ms**、p99 1080.95ms、longtask 2、命中 4；相对基线 p50 −32% 但 p95 +4%，**没有达到明显改善验收**。CPU profile 83.65% idle；消融：命中特效 `hitSpark` 是主因（p50 533→133 当它置空），非 filter。材料：[PERF-02 材料](../process/materials/2026-12-25-PERF-02-filter-removal.md)、[A JSON](../process/materials/2026-12-25-PERF-02-A.json)、[cpuprofile](../process/materials/2026-12-25-PERF-02-A.cpuprofile)。
- 未完成/风险：单独没解决卡顿；PERF-02 在 status 留 `review`（实现/回归/测试通过，性能验收未过）；后续 PERF-03 已把 p95 降到 50.1ms。最终残余仍未达 20ms。
- 下一步：PERF-03（已做）/ PERF-04；再 PERF-05/06。

### 2026-12-25 · PERF-01 · 性能基线工具落地，首次测得命中场景 p95≈1.03s（优化前）

- 提交 / 推送：`87b1af9 perf(PERF-01): 新增性能基线工具与进度同步硬性要求` → `origin/main`（GitHub 已推送成功，2026-12-25；本地 DNS 对 github.com 的解析不可达，使用 GitHub IP 20.205.243.166 + 仓库 `.tmp` 的临时 CONNECT 隧道完成测试/推送，结束后隧道与临时文件已清理）

- 做了什么：新增 `tests/perf.mjs`（puppeteer-core；固定 Math.random 种子 20261225；场景 A 命中密集 / B Boss 高压 / C-menu / C-battle；rAF 帧间隔 p50/p95/p99、>50ms 帧数、longtask、CDP 指标、WebGL renderer、命中数；`--profile` 额外一次 A 场景 CPU profile）。在 `package.json` 加 `test:perf`；`.gitignore` 加 `.tmp/`；`npm install` 仅装 `node_modules`（D 盘，puppeteer-core 26.3.0；npm cache 确认在 `D:\nodejs\node_cache`）。**没有改 `js/`/`css/`/`index.html` 游戏代码**。
- 新增硬性要求：根 `AGENTS.md`（进度同步五件套 + D 盘下载/缓存/临时文件 + DoD）；`docs/process/README.md` 第 0 节、`docs/README.md`、根 README 入口同步；ADR-0006。
- 基线命令：`npm run test:perf -- --runs=3 --out=docs/process/materials/2026-12-25-PERF-01-baseline.json --profile --profile-out=docs/process/materials/2026-12-25-PERF-01-baseline-A.cpuprofile`（本机 Win10 / i7-7700HQ / Chrome 157 headless / 1280×720 / DPR2 / WebGL ANGLE Intel HD 630；base commit `7d22680` + 工作区）。
- 结果（3 次中位）：**A 命中 p50 858.45ms / p95 1028.29ms / p99 1072.38ms，>50ms 帧 12，longtask 3**；**B Boss p95 900.78ms**；**C-battle p95 204.1ms（p50 50ms，约 20fps，无命中无输入）**；**C-menu p95 33.4ms**。A 的 CPU profile：90.79% `(idle)`，CDP TaskDuration 仅 0.57–0.83s/10s（Script 0.32–0.44s）；`stroke/strokeText/fill` ≈203ms、`Renderer._drawParticles` 15.89ms、`createRadialGradient` 12.88ms。**结论：JS 主线程不是瓶颈，但不能由 CPU profile 证明 filter 是根因；C-battle 已仅 20fps，说明战斗基础每帧成本也要在 M1 处理。**
- 验证：`node --check tests/perf.mjs`；`npm run test:all` 全过——桌面 16/16、移动 6/6、输入闭环通关 1/1（46.8s、甲、0 承伤，Windows 本机复跑）。`npm run test:perf` 的页面错误列表为空。性能工具没有加进 `test:all`（硬件相关，按计划单独记录）。
- 材料：[2026-12-25-PERF-01-baseline.md](../process/materials/2026-12-25-PERF-01-baseline.md)、[baseline.json](../process/materials/2026-12-25-PERF-01-baseline.json)、[baseline-A.cpuprofile](../process/materials/2026-12-25-PERF-01-baseline-A.cpuprofile)；[performance.md](../tech/performance.md) 3.2/3.4 已回填；status PERF-01 done。
- D 盘合规：Chrome `userDataDir` 移到仓库 `.tmp/perf`（D 盘、运行后清理）；先前短时探测误写到 `%TEMP%` 的 `zmxy-perf-probe.*` 已删除并确认无残留；没有把依赖/缓存下载到 C 盘。
- 未完成 / 风险：所有优化未开始（PERF-02~06 todo）；A/B 窗口内命中数很低（2–4 / 1 次）是低帧率导致；后续复测要同时看 hits 不能只看 p95；真实 GPU/headed/其他设备未测；目标门槛尚未验证。
- 下一步：**PERF-02**（去三处命中逐帧 `ctx.filter` + hitFlash/hurtFlash 在 hitstop 内按视觉时间衰减）并同场景 A/B 复测；然后 PERF-03/04/05/06。

### 2026-12-25 · DOC-01~05 · M0 文档基线完成（未改运行时代码）

- 做了什么：把 V1.0「三界问心」的设计、技术方案、计划、协作流程与初始材料落盘；建立文档索引、状态板与 5 条初始 ADR。
- 产出（均在 [docs/](../README.md)）：
  - `GDD.md`；`design/characters.md`、`chapters.md`、`progression-save.md`
  - `tech/architecture.md`、`data-schema.md`、`performance.md`、`testing.md`
  - `plans/v1.0-master-plan.md`、`plans/status.md`
  - `process/README.md`、`development-log.md`、`decisions.md`、`templates/*`（2026-12-26 已并入 process/README.md）、`materials/2026-12-25-v0.2-audit.md`（已清理）
  - 根 `README.md` 增加文档入口，旧「下一步开发计划」被新计划入口替换。
- 验证：文档互链/相对路径检查；大纲与数值/ID 交叉核对（见下一条审计记录）。**没有改任何 `js/`、`css/`、`index.html`、测试或 package 脚本**；没有重跑测试。
- 数据/材料：v0.2 审计（已清理，结论并入 performance.md）；状态板 M0 全 done。
- 未完成 / 风险：所有 V1.0 内容均为规划，尚未实现；性能没有基线数据（等待 PERF-01）；旧 README 的 16/6/1 测试结果是历史记录（本次未复核）。
- 下一步：`PERF-01` 写 `tests/perf.mjs`、测量基线（先测再改）；M1 完成前不要开始角色/章节代码。

### 2026-12-25 · AUDIT · V0.2 现状审计（只读）

- 做了什么：只读核对仓库文件、模块职责、测试入口、性能热点嫌疑；核对 README 的测试声明（未重跑）。
- 事实：git 两个提交、初始工作区干净；仅 `README.md` 一份 Markdown；`docs/screenshots/` 8 张图；`node_modules` 未安装、Node 22 可用；README 记录桌面 16/16、移动端 6/6、自动通关 1/1（README 标注 macOS + Chrome Headless）。
- 关键发现：玩家/波次/Boss/场景大量硬编码（见审计材料）；命中路径有逐帧 `ctx.filter`、逐粒子 `shadowBlur`/渐变；`hitstop` 期间 `hitFlash` 不衰减；画布 DPR 最高 2。
- 材料：原 `materials/2026-12-25-v0.2-audit.md`（DOC-06 精简时删除；结论保留在 performance.md）。
- 未完成 / 风险：所有性能结论仍是静态嫌疑，须 PERF-01 后用测量验证。
- 下一步：M0 文档落盘（已完成，见上条）；随后 PERF-01。
