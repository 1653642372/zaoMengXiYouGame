# 测试策略、命令与验收矩阵

> 最后更新：2026-12-29（CH2-02 三星道童/观星灵鹤/镇洞石狮正式 AI/美术/预警；已推送 GitHub `afe39c4`） · 关联：[performance.md](performance.md) · [AGENTS.md](../../AGENTS.md) · [协作规范](../process/README.md)

## 1. 当前测试与命令

| 文件 | 覆盖 | 命令 |
| --- | --- | --- |
| `tests/smoke.mjs`（**19 项**） | 界面/设置/战绩、输入、四段连击、技能冷却、无敌帧、波次/Boss 三阶段、结算、暂停/失败重试、PERF-02 闪白/衰减、PERF-04 画质/DPR、PERF-05 顿帧强度 | `npm test` |
| `tests/worldmap.mjs`（**9 项**） | 六章一屏/五段道路首尾相连、六种主题地貌与三星洞细节、玉璧徽章/古籍卷轴面板正文不越界、旧志/地貌/人物浮窗与封存信息、v2 解锁→可挑战/待开放、键盘焦点/ESC 逐层返回（简报→大地图→主菜单）、触屏、手机竖屏及横屏浮卷；UI-01：角色卡/动态简报（数据驱动）、CH1-01 真实 1-1/1-2 跨章解锁/下一关/动态结算/返回大地图，1-1 进入战斗生成石甲猴；CH2-01/CH2-02：1-2 首通解锁第二章、2-1 可挑战/2-2·2-3 未解锁、2-1 简报与首波生成 `SanxingDaotongEnemy` 专属类、2-1 胜利→2-2 简报 | `npm run test:worldmap` |
| `tests/content.mjs`（**7 项**） | 注册表 API/派生索引；初始 DATA-02~04/CH1-01/CH2-01/CH2-02 内容默认校验 ok + warnings；DATA-02 玄猿/CHAR-01 静态别名移除；DATA-03 序章章节/波次/回息/横幅/chiyan；DATA-04 BossEnemyBase/ChiyanBoss 继承与合成 Boss 阶段/转场/破绽；CH1-01 花果山章节/1-1/1-2 波次与 shijiahou/lingtaojing/juling 数据；CH2-01 斜月三星洞 `xianyue`/2-1/2-2/2-3 波次、三星道童/观星灵鹤/镇洞石狮/哪吒数值与阶段、`xianyue` 主题占位；CH2-02 三类敌人 `classId/artId` 去占位、哪吒仍 `chiyan` 占位；最小合法内容；重复 id/非法区间/未知 type/缺 class/art 错误路径；full 缺阵容；boot 失败 bootNotice 且不创建 Game | `npm run test:content`（已纳入 `test:all`） |
| `tests/progression.mjs`（**11 项**） | 新档/解锁链；写入/合并/深拷贝；lastHeroId/lastStageId 校验、未知值回落、`getResumeStage()` 未解锁回退；旧 records.v1 只读迁移与旧设置默认；迁移边界（clears=0、空 v2 不复活、损坏旧档、非法字段、损坏 v2 回退旧档）；损坏/未知版本/原型键/80 组 fuzz；失败不写进度、暂停/设置/返回/切后台/重复 finish 幂等；清档（删 progress/backup/records、保留设置、刷新不复活）；未知版本 UI 提示与清档恢复；存储不可用（内存会话、提示、刷新丢失）；写入失败保留内存并恢复合并 | `npm run test:progression`（已纳入 `test:all`） |
| `tests/heroes.mjs`（**11 项**） | 三英雄数据/校验/玄猿美术注册/静态别名移除；HERO_HOOKS 六类分派（合成 hook）；切换属性/攻击表/技能/闪避/HUD/战斗锁定/玄猿回归；CHAR-02 斗势（四段 20/23/29/49、第4段+1、完美闪避+6灵/+1层、上限3/刷新/8s归零、受伤不清零/重置与死亡清零、每层+4%、HUD 绘制）；CHAR-02 千钧一棒（3层对4防=81、首次命中清层、未命中不消耗、同次多目标旧层数、清层后 48）；CHAR-03 悟空美术/音效（`HERO_ART.wukong`、12 姿态+残影绘制无错、头像像素非空、悟空专属音效与斗势提示音、选人卡 canvas 头像）；CHAR-04 潮湿（小白龙四段 17/20/26/42、技能耗32/冷却7、本次40不吃潮湿、后续18→19、移速×0.8/4s刷新与到期、无敌不挂潮湿、状态绘制）；CHAR-04 龙鳞（开局1盾、挡伤害/致死、无 hurt/承伤、0.35s 无敌、18s 充能、闪避不掉盾、重置与循环、HUD/音效）；CHAR-05 小白龙美术/音效（`HERO_ART.bailong`、12 姿态+残影绘制无错、头像像素非空、小白龙专属/龙鳞/潮湿音效、选人卡三张 canvas 头像）；选人 UI/键盘/焦点/刷新/地图/简报；手机竖屏选人/触控/无溢出/地图角色卡 | `npm run test:heroes`（已纳入 `test:all`） |
| `tests/chapters.mjs`（**12 项**） | CH1-02 石甲猴/灵桃精专属类/美术/预警、AI 状态与桃核；CH1-03 巨灵神专属类/美术/预警、50% 转场/两阶段招式池、开山斧 18/20、力拔山 22/24 与落点 170/180、双斧连扫两段 20、5 落石 0.18s/16、破绽 1.5s/+25%；CH1-04 花果山主题数据/切关切主题/切配乐/回菜单恢复/18 花瓣背景；CH2-02 三类敌人注册/美术/预警与去占位、三星道童 0.46s 蓄力/两击间隔 0.12s/每击 8 伤害/reach 140/收招 0.4s、观星灵鹤 0.60s 蓄力/3 枚星羽 ±0.22rad/430 速/12 半径/9 伤害/收招 0.5s、镇洞石狮震地吼/石扑 0.72s/0.55s 蓄力、22/20 伤害、260×90 直线/170 半径圈、收招 0.6s、破势 105→硬直 1.15s/+15% | `npm run test:chapters`（CH1-02~04 + CH2-02，已纳入 `test:all`） |
| `tests/mobile.mjs`（6 项） | 竖/横屏布局、弹层遮挡、真实触摸输入（长按位移用 `waitForFunction` 等实际位移，`touchTap` 按住下限 90ms）、暂停继续 | `npm run test:mobile` |
| `tests/playthrough.mjs`（**3 项**） | QLT-02：玄猿/孙悟空/小白龙各用只发 `input.setVirtual` 的机器人打通序章（独立清档，6 击杀/技能/完美闪避/承伤/4 分钟/战绩/胜利结算断言） | `npm run test:playthrough`（已纳入 `test:all`） |
| `tests/chapter1-mobile.mjs`（1 项） | CH1-05 手机竖屏：0-1 已通→章节卡→1-1 简报/战斗→16:9 画布/信息板/6 触控按钮→首波两只石甲猴 | `npm run test:chapter1-mobile`（已纳入 `test:all`） |
| `tests/chapter1-playthrough.mjs`（2 项） | CH1-05 第一章输入闭环：1-1 三波（10 杀/解锁 1-2）→1-2 巨灵神；只发 `input.setVirtual`，不改数值/坐标/波次 | `npm run test:chapter1`（已纳入 `test:all`） |
| `tests/perf.mjs` | rAF 帧间隔 p50/p95/p99、>50ms 帧、longtask、CDP、CPU profile；`--quality` 等 | `npm run test:perf -- --runs=3 …`（见脚本头注释） |
| 计划中：`heroes.mjs` / `chapters.mjs` | 角色、章节；M3/M4 起落地 | 对应 `npm run test:*` |

- 2026-12-26（PERF-06 最终回归）复跑：**桌面 19/19、移动 6/6、输入闭环 1/1**（50.2s、甲、最高连击 34、承伤 0，Windows + Chrome headless）。
- 2026-12-26（DATA-02 后）复跑：旧回归 **桌面 19/19、移动 6/6、输入闭环 1/1**（46.4s、甲、最高连击 31、承伤 15）；**内容校验 6/6**（`npm run test:content`）。Windows + Chrome headless。
- 2026-12-26（合并 DATA-01/02 + UI-MAP-01 后，macOS + Chrome 159 headless）：旧回归 **桌面 19/19、移动 6/6、输入闭环 1/1**（49.3s、甲、最高连击 27、承伤 0、命中 63、技能 8、拾取 3）；**内容校验 6/6、大地图 6/6**（`test:content` / `test:worldmap`）。旧测试只把主菜单→简报的导航路径改为经大地图，其余断言未删减。原始输出与冲突处理见 [合并材料](../process/materials/2026-12-26-UI-MAP-01-data-merge.md)。
- 2026-12-26（DATA-03 rebase 到 UI-MAP-01 之后，Windows + Chrome headless）：**桌面 19/19、大地图 6/6、移动 6/6、输入闭环 1/1**（47.3s、甲、最高连击 31、承伤 15、命中 63、技能 8、拾取 3）；**内容校验 7/7**。旧测试仅把导航改为经大地图，DATA-03 流程断言改为 `phase + waveIndex`；mobile 跳跃/技能/闪避等待改为 `waitForFunction`。
- 2026-12-26（DATA-04 后，Windows + Chrome headless）：**桌面 19/19、大地图 6/6、移动 6/6、输入闭环 1/1**（51.3s、甲、最高连击 34、承伤 0、命中 65、技能 8、拾取 2）；**内容校验 7/7**。smoke 增加 ChiyanBoss/Base 继承与三阶段 displayName 断言，赤魇旧断言保持。
- 2026-12-26（SAVE-01 后，Windows + Chrome headless）：**桌面 19/19、大地图 6/6、移动 6/6、输入闭环 1/1**（47.9s、甲、最高连击 31、承伤 15、命中 63、技能 8、拾取 1）；**内容校验 7/7、进度存储 4/4**。旧 records 播种的 worldmap 用例经基础迁移仍通过。
- 2026-12-27（SAVE-02 后，Windows + Chrome 159 Headless，file://）：**桌面 19/19、大地图 6/6、移动 6/6、输入闭环 1/1**（51.3s、甲、最高连击 34、承伤 20、命中 65、技能 8、拾取 2）；**内容校验 7/7、进度存储 11/11**；`node --check` 24 个 js 文件通过。移动端旧“固定 520ms 位移”断言在干净基线也失败（49.8px < 55px），确认为无头时序而非 SAVE-02 回归；测试改为等实际位移/按住下限 90ms，并修复 `input.endFrame()` 在 0 步模拟帧提前清空 pressed 的输入丢失（`Game.update` 返回步数）。证据见 [SAVE-02 材料](../process/materials/2026-12-27-SAVE-02-storage-hardening.md)、[原始输出](../process/materials/2026-12-27-SAVE-02-test-output.txt)。
- 2026-12-27（UI-01 后，Windows + Chrome 159 Headless，file://）：**桌面 19/19、大地图 8/8、移动 6/6、输入闭环 1/1**（46.6s、甲、最高连击 39、承伤 0、命中 63、技能 7、拾取 2）；**内容校验 7/7、进度存储 11/11**；`node --check` 24 个 js 文件通过。旧 smoke/worldmap/progression 的返回路径断言按 UI-01 等价更新（简报/结算返回大地图、Esc 逐层）；新增角色卡/动态简报/合成 1-1/1-2 下一关与跨章解锁。证据见 [UI-01 材料](../process/materials/2026-12-27-UI-01-v2-map-intro-result.md)、[原始输出](../process/materials/2026-12-27-UI-01-test-output.txt)。
- 2026-12-27（QLT-01 后，Windows + Chrome 159 Headless，file://）：`npm run test:all` 现在统一运行 **桌面 19/19、内容 7/7、进度 11/11、大地图 8/8、移动 6/6、输入闭环 1/1**（51.7s、甲、最高连击 19、承伤 10、命中 64、技能 8、拾取 4）；`node --check` 24 个 js 文件通过。smoke/playthrough/worldmap/progression 主流程迁 `submitStageResult/getStageRecord`，worldmap 的 seedRecord 改 v2 API；兼容层断言保留在 progression 组 2/4/8。证据见 [QLT-01 材料](../process/materials/2026-12-27-QLT-01-test-scripts.md)、[原始输出](../process/materials/2026-12-27-QLT-01-test-output.txt)。
- 2026-12-28（CHAR-01 后，Windows + Chrome 159 Headless，file://）：`npm run test:all` 统一运行 **桌面 19/19、内容 7/7、进度 11/11、角色 5/5、大地图 8/8、移动 6/6、输入闭环 1/1**（47.3s、甲、最高连击 31、承伤 15、命中 63、技能 8、拾取 3）；`node --check` 24 个 js 文件通过。三英雄数据/选人/HUD/HERO_HOOKS 分派通过；玄猿回归不变；悟空/小白龙专属美术与斗势/潮湿/龙鳞行为待 CHAR-02~05。证据见 [CHAR-01 材料](../process/materials/2026-12-28-CHAR-01-hero-framework.md)、[原始输出](../process/materials/2026-12-28-CHAR-01-test-output.txt)。
- 2026-12-28（CH1-01 后，Windows + Chrome headless，file://）：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 5/5、大地图 8/8、移动 6/6、输入闭环 1/1**（46.5s、甲、最高连击 31、承伤 15、命中 63、技能 8、拾取 1）；`node --check` 通过。CH1-01：0-1 首通→1-1 简报→开战生成两只 `shijiahou`；1-2 直接冒烟生成 `juling`（巨灵神、boss、900）；序章首通结算焦点改 `btnNextStage`。正式敌人/Boss/主题仍待 CH1-02~04。
- 2026-12-28（CH1-02 后，Windows + Chrome headless，file://）：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 5/5、章节 3/3、大地图 8/8、移动 6/6、输入闭环 1/1**（47.2s、甲、最高连击 31、承伤 15、命中 63、技能 8、拾取 2）；`node --check` 通过。CH1-02：石甲猴/灵桃精专属类+美术预警、桃核弹；临时截图两敌可见无错误。**本轮未提交（等待用户指令）**。
- 2026-12-28（CH1-03 后，Windows + Chrome headless，file://）：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 5/5、章节 6/6、大地图 8/8、移动 6/6、输入闭环 1/1**（50.0s、甲、最高连击 34、承伤 10、命中 64、技能 8、拾取 3）；`npm test` 19/19、`test:content` 7/7、`test:worldmap` 8/8。CH1-03：巨灵神 4 招式/2 阶段/专属美术预警；临时截图二阶段可见无错误。**本轮只做本地提交，不推送 GitHub**。
- 2026-12-28（CH1-04 后，Windows + Chrome headless，file://）：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 5/5、章节 7/7、大地图 8/8、移动 6/6、输入闭环 1/1**（47.5s、甲、最高连击 31、承伤 15、命中 63、技能 8、拾取 1）；`node --check` 通过。CH1-04：花果山朝霞/水帘/桃林/石阶/桃花瓣背景、battle tempo104/boss tempo124 主题配乐、切关切主题、回菜单恢复 prologue；`smoke` P 恢复与 `heroes` HUD 切换等待改为 waitForFunction 稳定时序。**本轮只做本地提交，不推送 GitHub**。
- 2026-12-28（CH1-05 后，Windows + Chrome headless，file://）：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 5/5、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 1/1、第一章自动通关 2/2**；合并前序章通关 49.9s/甲/连击 27/承伤 10/命中 63/技能 8/拾取 2；第一章 1-1 29.1s/甲/10 杀，1-2 29.2s/乙/1 杀。性能复测见 `docs/process/materials/2026-12-28-CH1-05-perf*.json`：首次 A/B/C p95 49.33/33.5/30.2/33.29，A/B 复测 p95 33.4/33.4，未复现 M1 16.8 基线（残余风险）。**本轮只本地提交，不推送 GitHub**。
- 2026-12-28（本地合入 origin/main UI-MAP-02 后，Windows + Chrome 159 Headless，file://）：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 5/5、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 1/1（50.8s、甲、连击 34、承伤 10、命中 64、技能 8、拾取 3）、第一章自动通关 2/2（1-1 29.3s/甲/10 杀、连击 9、承伤 45、命中 35、技能 5；1-2 26.9s/乙/1 杀、连击 13、承伤 88、命中 32、技能 4）**；`node --check` 通过。UI-MAP-02 玉璧徽章/古籍卷轴/手机通栏玉牌与 CH1-02~05 花果山内容、主题、自动通关/手机端均通过；冲突仅 README/performance/testing 文档，已合并保留双方记录。**已按用户指令推送 `origin/main` `15c03cc`（未强推，推送后本地与远端一致）**。
- 2026-12-28（CHAR-02 后，Windows + Chrome 159 Headless，file://）：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 7/7、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 1/1（50.7s、甲、连击 34、承伤 10、命中 64、技能 8、拾取 1）、第一章自动通关 2/2（1-1 28.3s/甲/10 杀、连击 9、承伤 45、命中 34、技能 4；1-2 26.8s/乙/1 杀、连击 13、承伤 88、命中 32、技能 4）**；`node --check` 通过。CHAR-02：`js/heroes/wukong.js` 注册斗势钩子；`Enemy.takeHit` 统一公式扩展 `flat/extraMul/wetMul`；C-WK-01~03、多目标/未命中/重置/死亡边界与 HUD 绘制通过；玄猿/小白龙数值不变。截图见 [CHAR-02 材料](../process/materials/2026-12-28-CHAR-02-wukong-doushi.md)。**已推送 `origin/main` `efafd04`（未强推，随后状态回填提交亦已推送）**。
- 2026-12-28（CHAR-03 后，Windows + Chrome 159 Headless，file://）：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 8/8、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 1/1（50.0s、甲、连击 34、承伤 10、命中 64、技能 8、拾取 1）、第一章自动通关 2/2（1-1 32.9s/甲/10 杀、连击 9、承伤 63、命中 35、技能 5；1-2 27.0s/乙/1 杀、连击 13、承伤 88、命中 32、技能 4）**；`node --check` 通过。CHAR-03：`js/heroart-wukong.js` 全套姿态/残影/头像/选人卡、悟空专属音效与斗势提示音；`tests/perf.mjs` 增 `D-wukong`（p95 33.5/33.4ms、命中 52，A 同窗口 p95 50.2/50.0ms；未复现 16.8ms 基线，残余风险）。截图见 [CHAR-03 材料](../process/materials/2026-12-28-CHAR-03-wukong-art-audio.md)。**已推送 `origin/main` `8879780`（未强推，随后状态回填提交亦已推送）**。
- 2026-12-29（CHAR-04 后，Windows + Chrome 159 Headless，file://）：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 10/10、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 1/1（47.4s、甲、连击 31、承伤 15、命中 63、技能 8、拾取 3）、第一章自动通关 2/2（1-1 30.5s/甲/10 杀、连击 11、承伤 45、命中 34、技能 5；1-2 27.3s/乙/1 杀、连击 11、承伤 104、命中 33、技能 4）**；`node --check` 通过。CHAR-04：`js/heroes/bailong.js` 潮湿/龙鳞钩子、`Enemy.wetTime/moveSpeed`、`Renderer._drawWetStatus`；C-BL-01~03 与边界通过；`tests/perf.mjs` 增 `D-bailong`（p95 16.8ms、>50ms 0、longtask 0、命中 48；A p95 33.5ms；未复现 M1 统一 16.8ms 基线）。截图见 [CHAR-04 材料](../process/materials/2026-12-29-CHAR-04-bailong-wet-longlin.md)。**本轮只本地提交，不推送 GitHub**。
- 2026-12-29（CHAR-05 后，Windows + Chrome 159 Headless，file://）：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 11/11、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 1/1（49.2s、甲、连击 27、承伤 10、命中 63、技能 8、拾取 2）、第一章自动通关 2/2（1-1 30.1s/甲/10 杀、连击 9、承伤 54、命中 32、技能 5；1-2 29.1s/乙/1 杀、连击 12、承伤 88、命中 34、技能 4）**；`node --check` 通过。CHAR-05：`js/heroart-bailong.js` 全套姿态/残影/头像/选人卡、小白龙专属音效；`tests/heroes.mjs` 11 组；`D-bailong` 使用真实美术复测 p95 16.8ms、>50ms 0、longtask 0、命中 48；A p95 33.4ms。截图见 [CHAR-05 材料](../process/materials/2026-12-29-CHAR-05-bailong-art-audio.md)。**已推送 `origin/main` `3a0570a`（未强推，随后状态回填提交亦已推送）**。
- 2026-12-29（QLT-02 后，Windows + Chrome 159 Headless，file://）：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 11/11、章节 7/7、大地图 8/8、移动 6/6、第一章移动 1/1、序章自动通关 3/3（玄猿 48.1s/甲/6 杀/连击 31/承伤 15/命中 63/技能 8/拾取 2；悟空 34.9s/甲/6 杀/连击 31/承伤 0/命中 49/技能 5/拾取 2；小白龙 48.3s/甲/6 杀/连击 46/承伤 0/命中 68/技能 5/拾取 1）、第一章自动通关 2/2（1-1 27.9s/甲/10 杀；1-2 26.9s/乙/1 杀）**；`node --check` 通过。QLT-02：`tests/playthrough.mjs` 扩为三角色独立自动通关；`tests/heroes.mjs` 手机组补选回玄猿；性能统一复测 A p95 49.9、B 50.1、D-wukong 50.0、D-bailong 33.4（本轮机器负载偏高，未达 M1 验收线，残余风险）。原始输出见 `docs/process/materials/2026-12-29-QLT-02-three-heroes-test-output.txt`，材料见 [QLT-02](../process/materials/2026-12-29-QLT-02-three-heroes.md)。**已推送 `origin/main` `1c7c0f0`（未强推，随后状态回填提交亦已推送）**。
- 2026-12-29（CH2-01 后，Windows + Chrome 159 Headless，file://）：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 11/11、章节 7/7、大地图 9/9、移动 6/6、第一章移动 1/1、序章自动通关 3/3（玄猿 48.9s/甲/6 杀/连击 27/承伤 10/命中 63/技能 8/拾取 2；悟空 35.2s/甲/6 杀/连击 31/承伤 0/命中 49/技能 5/拾取 2；小白龙 47.6s/甲/6 杀/连击 44/承伤 0/命中 66/技能 6/拾取 3）、第一章自动通关 2/2（1-1 33.5s/乙/10 杀/连击 9/承伤 72/命中 35/技能 5；1-2 29.2s/乙/1 杀/连击 12/承伤 88/命中 34/技能 4）**；`node --check` 通过。CH2-01：`tests/content.mjs` 初始计数 3 章/6 关/11 敌/3 主题并新增第二章断言；`tests/worldmap.mjs` 扩为 9 组，真实 1-2 首通解锁第二章、2-1 首波生成 `ScoutEnemy` 占位、2-1 胜利→2-2 简报；`xianyue` 主题占位、背景/配乐仍回退序章。原始输出见 `docs/process/materials/2026-12-29-CH2-01-test-output.txt`，材料见 [CH2-01](../process/materials/2026-12-29-CH2-01-xianyue-data.md)。**已推送 `origin/main` `a66c7d2`（未强推，随后状态回填提交亦已推送）**。
- 2026-12-29（CH2-02 后，Windows + Chrome 159 Headless，file://）：`npm run test:all` **桌面 19/19、内容 7/7、进度 11/11、角色 11/11、章节 12/12、大地图 9/9、移动 6/6、第一章移动 1/1、序章自动通关 3/3（玄猿 46.9s/甲/6 杀/连击 34/承伤 0/命中 64/技能 7/拾取 1；悟空 34.1s/甲/6 杀/连击 31/承伤 0/命中 50/技能 5/拾取 2；小白龙 47.1s/甲/6 杀/连击 45/承伤 0/命中 67/技能 6/拾取 2）、第一章自动通关 2/2（1-1 34.6s/甲/10 杀/连击 9/承伤 63/命中 33/技能 5；1-2 26.8s/乙/1 杀/连击 13/承伤 88/命中 32/技能 4）**；`node --check` 通过。CH2-02：`js/chapters/xianyue.js` 三专属类/美术/预警、`starFeather` 弹道；`tests/chapters.mjs` 扩为 12 组；`tests/content.mjs` 补去占位断言；`tests/worldmap.mjs` 2-1 首波改专属类。原始输出见 `docs/process/materials/2026-12-29-CH2-02-test-output.txt`，材料见 [CH2-02](../process/materials/2026-12-29-CH2-02-enemies.md)。**已推送 `origin/main` `afe39c4`（未强推，随后状态回填提交亦已推送）**。
- `npm run test:all` = smoke + content + progression + heroes + chapters + worldmap + mobile + chapter1-mobile + playthrough（三角色）+ chapter1（QLT-01/CHAR-01/QLT-02/CH1-05/CH2-01/CH2-02）；性能测试不默认放进去（硬件相关、耗时）。
- 2026-12-28（UI-MAP-02 视觉重构 + CH1-01 合并后，macOS + Chrome 159 headless）：`npm run test:all` → **桌面 19/19、内容 7/7、进度 11/11、角色 5/5、大地图 8/8、手机 6/6、输入闭环 1/1**（48.9s、甲、最高连击 25、承伤 24、命中 62、技能 8、拾取 2）。玉璧徽章/古籍卷轴面板正文不越界、六章一屏、真实 1-1/1-2 跨章解锁与 UI-01 角色卡/动态简报/下一关全部通过；原始输出见 [UI-MAP-02 材料](../process/materials/2026-12-26-UI-MAP-02-world-map.md)。
- 需要 Node 18+、Chrome/Edge 与 `npm install` 的 `puppeteer-core`（仅开发依赖，装 D 盘 `node_modules`；npm cache 在 D 盘）。可用 `CHROME_PATH` 指定浏览器。
- 旧 smoke/mobile/playthrough 的 16/6/1 数字是 V0.2 初版记录；当前以 19/6/1 为准（见根 README、[日志](../process/development-log.md)）。

## 2. 按里程碑验收

| 里程碑 | 必须通过 | 另需证据 |
| --- | --- | --- |
| M1 性能 | 旧 smoke/mobile/playthrough；`test:perf` 同机前后数据；`hitstopScale` 0/1 对照（PERF-05） | 闪白/顿帧/音效观感；CPU profile；画质/顿帧测试；残余记录 |
| M2 内容地基 | 旧测试 + `test:content`、`test:progression`；序章数值/行为等价 | 存档键值/迁移/清档手工；大地图/简报/结算；手机截图 |
| M3 三角色 | `test:heroes` + 旧测试；角色/技能/被动/切换/重置断言 | 选人/HUD/手机/键盘焦点；斗势/龙鳞/潮湿肉眼可读 |
| M4–M8 每章 | 波次/敌人/Boss 阶段/破绽/招式/解锁/记录用例；该章输入闭环通关；性能复测 | 每阶段+每角色手工验收、主题截图、材料归档 |
| M9 发布 | 全部自动化 + `test:perf` + content/progression 全过 | 15 关/三角色手工矩阵、手机/无障碍、README/截图/zip |

- 发布门槛：`npm run test:all` 通过；`test:perf` 参考机达到 performance.md 3.3 或写明已接受的残余；每章有输入闭环通关证据；旧档迁移/损坏/未知版本有测试；文档/状态/日志/材料/README/zip 收口。
- 未达目标时不能把任务标 `done`；实现完成但未验收用 `review`，阻塞写条件（详见 [AGENTS.md](../../AGENTS.md)）。

## 3. 必测事实与边界

- 玄猿对 1 防小妖四段 = 19/22/28/44；流火棍耗 28 灵/冷却 5s、命中 45 与拒绝提示；踏云步前 0.22s 无敌/计数/冷却；Boss 60%/30% 转二/三阶段与破绽 +25%；胜/负结算、暂停、后台自动暂停保持。
- 数据：`Z.validateContent()` 为 true；3 英雄、6 章、15 关、5 新 Boss；所有 enemy/theme/art/class 引用闭合；破坏引用能报具体字段。
- 存档：新档只开 `0-1`；`clears` 累加；最佳值取更优；旧 `zmxy.records.v1` 只迁移一次（clears>0 解锁 `1-1`）；新键存在不读旧键；损坏/未知版本/存储不可用不崩溃；清档删新旧键并保留设置。
- SAVE-02：显式非 2 版本锁定不覆盖、缺失 version 按损坏 v2 清洗；无效 v2 回退可解析旧档、旧档损坏不写新键；`clears=0` 创建空 v2 不解锁；原型键拒绝；80 组 fuzz 不抛错/不污染；存储不可用内存会话有效、刷新丢失；写入失败内存保留且恢复后可合并；未知版本设置/结算提示并可清档恢复；暂停→设置→暂停、返回菜单再进地图一致、切后台自动暂停、重复 finish 不重复记账。
- UI-01：大地图新档只开序章、0-1 首通解锁 1-1/第一章（合成验证）、1-1 首通解锁 1-2；关卡 chip/主按钮选关并进入简报；简报标题/副题/诗句/描述/目标/首领/角色底牌来自数据；结算显示关卡/章节/角色/击败总数/解锁提示，序章保留旧标题/失败文案；下一关按钮跨章「解锁第一章 · 花果山」/同章「下一关 · 花果山巅」并聚焦；简报/结算返回大地图、Esc 逐层；桌面/手机角色卡。
- CHAR-01：三英雄数据齐全且玄猿 V0.2 不变；HERO_HOOKS 六类分派（合成 hook）生效、`beforeTakeHit` 格挡不扣血且 0.35s 无敌；`HERO_ART.xuanyuan` 注册、`drawPlayer` 按 heroId 分派；切换角色后 Player 属性/攻击表/技能/闪避/HUD 技能槽同步，战斗/暂停中 `setHero/setStage` 拒绝；选人屏三卡/点击/键盘 Enter/Escape 焦点归还/`lastHeroId` 刷新保持/地图角色卡与简报底牌同步；手机竖屏无溢出。
- 角色（C-* 见 [characters.md](../design/characters.md) 6.4）：玄猿四段/技能；悟空斗势 3 层、8s、技能消耗与伤害例；小白龙潮湿 4s、龙盾阻挡/0.35s 无敌/18s 充能；切人后 HUD/存档/重开一致。
- PERF-02：绘制中不得给非 `none` 的 `ctx.filter`；hitstop 内 `hitFlash/hurtFlash` 按 dt 衰减且只减一次。
- PERF-04：默认 balanced；低/高/均衡切换即时影响 canvas 尺寸（DPR2 时 1280/1920/2560 宽）和粒子系数，刷新保持。
- 每个新章：三波/回息/节拍、敌人/精英招式与掉落、Boss 阶段/转场/全部招式/破绽/结算/下一关、章节解锁与成绩。

## 4. 手工验收清单（摘要）

- **每章/关**：地图锁/解锁→简报→开战→每波→敌招预警→Boss 阶段/破绽→胜利结算/下一关/重玩；失败；刷新持久化；手机竖/横屏不穿透；关闭音效/震动/low/顿帧关闭仍可通关。
- **每角色**：选人卡与切换/刷新保持；对 1 防小妖的四段数字；技能耗蓝/冷却/提示；被动；死亡/重开/切关后状态重置；HUD 与角色名一致。
- **UI/无障碍**：Tab/Shift+Tab 可达新屏全部按钮、焦点可见、Esc 逐层返回、Enter 主按钮；`aria-label`/`aria-pressed` 可读；`prefers-reduced-motion` 默认关震动；Chrome/Edge 稳定版 + `file://` + 手机 390×844 / 844×390 至少各一次。
- **UI-MAP-01**：主菜单 → 山河问心图；新档只开序章，点锁定章节看问号/封存条与解锁条件；序章旧志→旧简报→迎战；用 `zmxy.records.v1` 写入 `clears:1` 后刷新，确认序章已通、第一章解锁显示完整旧志但按钮为「试炼筹备中」；手机竖屏六张章节卡同屏、横屏返回/浮卷关闭/进入按钮均 ≥44px。
- **UI-MAP-02**：桌面 1600×900 看六章长卷、玉璧徽章/玉牌标签与五个金线路段；点序章与锁定章看古籍卷轴（卷轴杆/卷扣/纸纹/首字/水印/问号封存）且不遮住六个印记；手机竖屏六张通栏玉牌同屏、无省略号，横屏无图例遮挡；四项视口截图见 [UI-MAP-02 材料](../process/materials/2026-12-26-UI-MAP-02-world-map.md)。
- **性能**：同机同设置跑 A/B/C；记录环境与 `quality`；不得只报平均或删特效。

## 5. 测试与记录规则

- 测试从 `tests/helpers.mjs` 启动 puppeteer-core；新文件沿用 `.mjs` 与 helper；不引新依赖。
- **新测试不替代旧测试**：旧断言换 API 时必须等价或更强（如旧 `director.phase` 迁移到新枚举 + waveIndex，不删覆盖）。
- 输入闭环 robot 只发输入，不改数值/位置/波次；确定性断言不依赖随机掉落/选招（需要时 seeded）。
- 失败先写日志：命令/报错/猜测；修复前不动断言；通过后把结果写回任务卡/日志。手工材料用 performance/testing 的约定，模板见 [process/README.md 第 6 节](../process/README.md)。
- 完成定义（DoD）见 [AGENTS.md](../../AGENTS.md) 第 5 节与 [process/README.md](../process/README.md)；任务标 `done` 前必须测试、手工验收、性能数据（如有）、文档/日志/状态/材料全部齐。
- 变更记录：2026-12-25 建立并随 PERF/文档重写；2026-12-26 合并重复叙述、模板内联；PERF-06 后更新至 19/6/1；DATA-01 加 `tests/content.mjs`（5 项，独立 `test:content`）；DATA-02 第 6 组；DATA-03 第 7 组；DATA-04 在 DATA-03 组内增加 Base/Chiyan 继承断言；UI-MAP-01 新增 `tests/worldmap.mjs`（6 项）并接入 `test:all`；SAVE-01 新增 `tests/progression.mjs`（4 项，独立 `test:progression`）；合并后 19/内容 7/进度 4/大地图 6/手机 6/通关 1。2026-12-27 SAVE-02 扩 `tests/progression.mjs` 至 11 项（含 fuzz/存储不可用/写入失败/未知版本 UI），稳定 `tests/mobile.mjs` 触控时序并修复输入 0 步清 pressed；回归 19/内容 7/进度 11/大地图 6/手机 6/通关 1。2026-12-27 UI-01 扩 `tests/worldmap.mjs` 至 8 项（角色卡/动态简报/合成下一关/跨章解锁/返回大地图），smoke/progression/mobile 导航断言等价更新；回归 19/内容 7/进度 11/大地图 8/手机 6/通关 1。2026-12-27 QLT-01 将 content/progression 纳入 `test:all`，旧测试主流程迁新 API；统一回归 19/7/11/8/6/1（51.7s、甲、连击 19、承伤 10）。2026-12-28 CHAR-01 新增 `tests/heroes.mjs`（5 项）并纳入 `test:all`；回归 19/内容 7/进度 11/角色 5/大地图 8/手机 6/通关 1（47.3s、甲、连击 31、承伤 15）。
- 变更记录（续）：2026-12-28 CH1-01 在 content 初始组加花果山/1-1/1-2 断言，worldmap 用真实章节验证 1-1 可进关并生成 shijiahou、移除合成 1-1/1-2 注入，smoke 序章首通焦点改 btnNextStage；回归 19/内容 7/进度 11/角色 5/大地图 8/手机 6/通关 1（46.5s、甲、连击 31、承伤 15）。
- 附：UI-MAP-02 视觉重构后的 worldmap 溢出断言以 `.world-dossier-inner` 的内容边界替代整卷 scrollHeight（卷轴杆/卷扣为装饰性绝对定位）；CH1-01 后 8 组全过。
- 变更记录（续）：2026-12-29 CH2-01 在 content 初始组加 `xianyue`/2-1/2-2/2-3/四敌人/主题占位断言（计数 3/6/11/3），worldmap 新增第 9 组真实 1-2 首通→第二章解锁→2-1 可进/首波→2-2 简报；回归 19/内容 7/进度 11/角色 11/章节 7/大地图 9/移动 6/第一章移动 1/序章 3/第一章 2。
- 变更记录（续）：2026-12-29 CH2-02 扩 `tests/chapters.mjs` 为 12 组（新增注册/美术、三星道童、观星灵鹤、镇洞石狮两招式、破势硬直）；content 初始组补三类 `classId/artId` 去占位与哪吒仍占位；worldmap 2-1 首波改 `SanxingDaotongEnemy`；回归 19/内容 7/进度 11/角色 11/章节 12/大地图 9/移动 6/第一章移动 1/序章 3/第一章 2。
