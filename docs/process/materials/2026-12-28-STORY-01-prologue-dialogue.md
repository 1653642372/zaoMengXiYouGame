# 2026-12-28 · STORY-01 · 序章关卡内剧情对话系统与全剧本

- 任务：STORY-01（用户 2026-12-28 指定先行；序章《落霞谷·故人何处》关卡内剧情对话）
- 负责人 / 分支：lead / `main`
- 状态：done；代码/测试/文档/材料本地提交 `35c3015`（基于 `origin/main` `056e3af`），记录回填 `b85a240`。`git push origin main` 首次报 `HTTP 408` / `send-pack: unexpected disconnect`，重试报 `LibreSSL SSL_connect: SSL_ERROR_SYSCALL`，**未推送，本地 main ahead 3，待网络恢复后重推**；见 [status.md](../../plans/status.md) 与 [开发日志](../../process/development-log.md)。
- 关联：[ADR-0014](../../process/decisions.md)、[data-schema.md §3.2](../../tech/data-schema.md)、[architecture.md §5.7](../../tech/architecture.md)

## 1. 交付与文件

- 剧本数据：[js/content/dialogues.js](../../../js/content/dialogues.js)（`Z.registerDialogue`，`prologue-0-1` 绑定 `0-1`）；用户原文 36 句全部保留，分为 `before` 17 句 / `after` 19 句。
- 对话导演：[js/dialogue.js](../../../js/dialogue.js)（`Z.Dialogue`：逐字、姓名淡入、立绘切换、两阶段输入、跳过确认、章节卡；`TIMING` 常量集中调参）。
- 注册表扩展：[js/content/registry.js](../../../js/content/registry.js)（`C.dialogues`、`Z.DIALOGUES`、`Z.DIALOGUE_BY_STAGE`、`validateDialogue`、`resetContent`）。
- 流程接入：[js/game.js](../../../js/game.js)（`state='dialogue'`、`storyRequest`、`cinematic`、`endStory`；`beginBattle/restartBattle` 走战前对话，`finish(true)` 走战后对话后才 `_settle` 写进度/解锁）；[js/ui.js](../../../js/ui.js)、[js/main.js](../../../js/main.js)。
- 界面/立绘：[index.html](../../../index.html)（`#dialogueLayer`、两套内联 SVG 半身立绘、章节卡、跳过确认）、[css/game.css](../../../css/game.css)（暖米白纸面 + 黛青姓名牌 + 朱砂印 + 鎏金细边；响应式与 `prefers-reduced-motion`）。
- 演出：[js/renderer.js](../../../js/renderer.js)（背景画布 CSS transform 与主画布同步：缓推/侧移/妖影压暗+风线+掠影/结尾拉远+花果山显影；不新增 `ctx.filter`/`shadowBlur`/逐帧渐变）。
- 音频：[js/audio.js](../../../js/audio.js)（`story/omen/hope` 三种合成配乐；`storyText/storySwitch/wind/shadows/storyThreat/elderLeave/storyReveal/storyChapter/storySkip` 音效；仍受音效开关控制）。
- 测试：[tests/story.mjs](../../../tests/story.mjs)（14 组）、[tests/helpers.mjs](../../../tests/helpers.mjs)（`waitDialogue/skipDialogue/enterPrologueBattle/finishPrologue`）；smoke/progression/heroes/worldmap/mobile/playthrough/perf 只把入口改为真实「进入→跳过确认」或等待战后对话，旧战斗/数值/焦点断言未删。

## 2. 结构口径

1. 简报「迎战」→ 战前对话（第一幕～第三幕「轻敌」）→ 原三阵战斗（两小妖阵→三妖阵→赤魇，数值/波次/手感不变）→ 战后对话（妖物退去、好身手、山河之始、老人离场、三段旁白、章节卡）→ 点击章节卡后写入胜利结算与 `0-1` 记录、解锁 `1-1`/第一章。
2. 跳过只结束当前段：战前跳过后直接开战（不跳关）；战后跳过后直接进入结算（仍写首通与解锁）。章节卡不显示跳过入口，点击后进入结算。
3. 输入同步更新状态：点击任意对话区域 / Enter / Space / E / ↓ 一次只完成当前句或推进下一句；无冷却、不等待 CSS/淡入淡出；`e.repeat` 长按忽略以防误触；跳过入口与确认按钮阻止冒泡，不推进对话。
4. 节奏：正文 28ms/字，逗号顿号分号冒号附加 45ms，句号问号叹号/省略号破折号附加 75ms；姓名淡入 160ms 后正文启动（延迟 150ms），立绘 260ms，面板 340ms，场景氛围淡入 600ms，章节卡 500ms（标题内层 550ms）。无自动播放、无选项、无分支、无额外机关。
5. 章节卡出现前不写结算/解锁：`finish(true)` 只切到战后 `dialogue` 状态并保留本局 stats/battleTime；`_settle` 在对话结束/跳过后执行；`finish(false)` 不走剧情。

## 3. 自动化验证（2026-12-28，macOS arm64 / Apple M2 / 16GB / Chrome 159.0.8154.113 headless / file://）

环境/合入说明：STORY-01 工作先暂存，`git fetch origin` 后重放到 `origin/main` `056e3af`（含 CH1-02~05 + UI-MAP-02 合并）之上；冲突仅 `package.json`、`tests/heroes.mjs` 与文档，已合并双方功能与记录。以下为合入后的最终 `npm run test:all`（原始输出：[2026-12-28-STORY-01-test-all.log](2026-12-28-STORY-01-test-all.log)）。

| 套件 | 结果 |
| --- | --- |
| 桌面冒烟 smoke | 19/19 |
| 内容校验 content | 7/7 |
| 进度存储 progression | 11/11 |
| 剧情对话 story（新增） | **14/14** |
| 角色 heroes | 5/5 |
| 章节 chapters（CH1-02~04） | 7/7 |
| 大地图 worldmap | 8/8 |
| 移动端 mobile | 6/6 |
| 第一章移动 chapter1-mobile（CH1-05） | 1/1 |
| 序章输入闭环 playthrough | 1/1（46.7s、甲、最高连击 31、承伤 15、命中 63、技能 8、拾取 4） |
| 第一章输入闭环 chapter1（CH1-05） | 2/2（1-1 31.7s/甲/10 杀、1-2 29.3s/乙/1 杀） |

- `story.mjs` 覆盖：原文 36 句/说话人顺序/镜头指令；schema 错误路径（未知说话人/关卡、空文本、非法 shot/mood/fx、重复 stage 绑定等）；全屏场景 + 面板约 23% + 字体/边框/节奏；逐字中间态与 ~28–35ms/字及姓名先行；不自动推进/金色箭头；连续同步点击 3/4/7 次的两阶段精确推进；键盘 Enter/Space/E 与 `repeat` 防误触；主角/老人/场景立绘切换且淡入期间输入不被阻塞；妖影 omen 压暗/风线/掠影/低沉配乐；跳过入口不推进、继续观看/Esc/确认；章节卡前不写进度、点击后写入并解锁；结尾拉远/花果山显影/老人退场/希望配乐；手机竖屏 390×844 全屏、面板/文字/按钮不溢出、真实点按与确认；手机横屏 844×390 战后对话与结算。
- 语法检查：`node --check` 对修改的 8 个核心 JS 文件全部通过。
- 旧测试适配未删断言：smoke 流程内同步点击真实跳过按钮完成战后对话；`Enter/Escape`、暂停重开/失败重试按真实战前对话→跳过→战斗/结算路径更新；progression 的重复 `finish(true)` 幂等用例仍保留；perf 场景入口走真实跳过确认。

## 4. 性能回归（仅同机当前版本实测，无 A/B 优化声明）

- 环境：Apple M2 / macOS arm64 / Chrome 159 headless / 1280×720 × DPR2 / quality=balanced / file://。
- 命令：`npm run test:perf -- --runs=1 --scenarios=A,C-battle --out=docs/process/materials/2026-12-28-STORY-01-perf.json`（原始 JSON：[2026-12-28-STORY-01-perf.json](2026-12-28-STORY-01-perf.json)、日志：[2026-12-28-STORY-01-perf.log](2026-12-28-STORY-01-perf.log)）

| 场景 | p50 | p95 | p99 | max | >50ms 帧 | longtask | 命中 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| A 命中密集（10s） | 16.7ms | 16.71ms | 16.8ms | 16.8ms | 0 | 0 | 48 |
| C-battle 战斗空闲（5s） | 16.7ms | 16.8ms | 16.8ms | 16.8ms | 0 | 0 | 0 |

说明：本次为合入 CH1-02~05 后只跑 1 轮确认无回退，不替代 M1 的 3 轮验收，也不推翻 CH1-05 记录的 Windows 残余风险（p95 33.4ms）；镜头仅在 `dialogue` 态启用，战斗态相机立即归位且 `bgCanvas.style.transform=''`；对话态不绘制 HUD/敌人/粒子，未引入逐帧滤镜/阴影模糊/渐变。

## 5. 手工/视觉验收

- 桌面 1440×900：开场场景淡入、面板 186/810px = 23%、顶部幕名与跳过入口、角色句/老人句/旁白/场景句的字体与印章、章节卡与结算全流程无控制台错误；`data-mood=omen` 时画面压暗、风线/掠影可见；结尾花果山轮廓与瀑布在云海中渐显、镜头由 settle 拉回 1.0。
- 手机竖屏 390×844 DPR2：对话时 `#stageShell`/`#stage`/`#dialogueLayer` 均 390×844（`object-fit: cover` 铺满），触屏栏与暂停键隐藏，面板 188px（22.3%），正文 17px/行高 1.78，跳过按钮 42px 高，确认按钮 46px 高；跳过战前对话后恢复 16:9 战斗画布 + 触屏栏/竖屏 HUD。
- 手机横屏 844×390 DPR2：`#stage`/`#dialogueLayer` 铺满视口，面板与确认框在视口内，无文档滚动溢出；跳过战后对话后正常进入结算并解锁。
- 截图（同目录）：
  - 桌面：[主角](2026-12-28-STORY-01-desktop-hero.png)、[守谷老人](2026-12-28-STORY-01-desktop-elder.png)、[妖影](2026-12-28-STORY-01-desktop-omen.png)、[结尾山河之始](2026-12-28-STORY-01-desktop-ending.png)、[章节卡](2026-12-28-STORY-01-desktop-chapter.png)、[结算](2026-12-28-STORY-01-desktop-result.png)
  - 手机：[竖屏主角](2026-12-28-STORY-01-mobile-hero.png)、[竖屏老人](2026-12-28-STORY-01-mobile-elder.png)、[竖屏跳过确认](2026-12-28-STORY-01-mobile-skip-confirm.png)、[横屏战后](2026-12-28-STORY-01-mobile-landscape.png)

## 6. 残余 / 未做

- 未做人耳听感验收：本机为 headless/静音自动化环境，音频只验证了 Web Audio 合成调用、`musicMode` 切换（story→omen→hope→battle/menu）与无控制台异常；正式发布前建议在有扬声器环境试听音量/音色。
- 立绘是序章通用的「主角」行者半身像与「守谷老人」半身像（内联 SVG），不随玄猿/孙悟空/小白龙切换；悟空/小白龙专属美术仍待 CHAR-03/05。
- 手机为 Chrome 设备模拟 + CDP 真实触摸事件，未做 iOS/Android 真机；真机安全区与 `100dvh` 差异仍需上线前复验。
- 当前仅 `0-1` 注册剧情；其余章节暂无对话脚本，按同一 schema 后续追加即可。
- CH1-02 石甲猴/灵桃精正式 AI/美术、CH1-03 巨灵神、CH1-04 花果山主题/音乐、CHAR-02~05 仍未做。

## 7. 后续修复（2026-12-28）：对话框不再遮挡立绘

- 问题：原样式把 `.dlg-portrait` 的 `bottom: 0`（移动端按 `max(19%,150px)`）放在 z-index 5 的面板后面，面板上沿会盖住立绘下半身；修复前桌面端立绘容器底边 865px、面板上沿 642.8px（被面板覆盖约 222px 的容器区域），手机竖屏立绘底边 684px、面板上沿 642px（覆盖 42px），横屏立绘底边 390px、面板上沿 274px（覆盖 116px）。
- 修复：
  1. `.dialogue-layer` 统一维护 `--dlg-panel-bottom` / `--dlg-panel-h`；桌面面板高度 `max(23%, 142px)`、竖屏固定 `188px`、粗指针横屏固定 `108px`。立绘 `bottom: calc(var(--dlg-panel-bottom) + var(--dlg-panel-h))`，**底边与面板上沿齐平**，面板 z-index 5 不再覆盖立绘（活动立绘 `portrait.bottom - panel.top` 实测约 0px，桌面为 -0.015px 的边框舍入）；立绘不再用 `translateY(10px)` 起始，淡入期间也不会暂时沉到面板后。
  2. 姓名牌按当前说话人侧别避让（`data-side="left"/"right"/"none"`）：桌面/横屏主角说话时姓名牌移到 `left: 27%`（避开左侧主角立绘），老人/旁白/场景保持左侧；竖屏主角说话时姓名牌靠右 `right: 12px`（避开左侧立绘），老人靠左并隐藏姓名牌短线，避免与右侧立绘相交。
  3. 面板正文区域未改，仍保持约 23%（竖屏 188/844=22.3%）、打字机/跳过/章节卡/镜头行为不变；仅 [css/game.css](../../../css/game.css) 与 [js/dialogue.js](../../../js/dialogue.js) 写入 `data-side`。
- 回归断言（[tests/story.mjs](../../../tests/story.mjs) 14 组内）：新增桌面主角/老人、手机竖屏主角、手机横屏主角的 `portrait.bottom <= panel.top + 1.5` 且姓名牌与当前立绘二维矩形不相交断言；同时验证 `data-side`、面板未重弹/改高。
- 验证：`npm run test:story` **14/14**；`npm run test:all` **19/7/11/14/5/7/8/6/1/1/2**（playthrough 46.7s、甲、连击 31、承伤 15、命中 63、技能 8、拾取 4；第一章 1-1 31.7s/甲/10 杀、1-2 29.3s/乙/1 杀），日志 [2026-12-28-STORY-01-test-all.log](2026-12-28-STORY-01-test-all.log)；`node --check` 通过；截图已按新布局重拍（桌面 [主角](2026-12-28-STORY-01-desktop-hero.png)、[守谷老人](2026-12-28-STORY-01-desktop-elder.png)，手机 [竖屏主角](2026-12-28-STORY-01-mobile-hero.png)、[竖屏老人](2026-12-28-STORY-01-mobile-elder.png)、[横屏](2026-12-28-STORY-01-mobile-landscape.png)）。
- 性能说明：本次只改对话层 DOM/CSS 布局与 `data-side` 属性，不触及战斗渲染/逻辑热路径；上节性能数据仍适用，未重新测量战斗性能。
