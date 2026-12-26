# UI-MAP-01 · 六章大地图「山河问心图」验收材料

- 日期：2026-12-26
- 任务：UI-MAP-01（M2 先行切片，用户审核通过后指定先落地图并精修插画）
- 分支 / 提交：feat/UI-MAP-01-world-map · `da4bcae`（本地，未推送）
- 状态：done（本切片）；**不等于 UI-01 完成**
- 环境：macOS，Chrome 159.0.8154.113 headless，file:// 直开；Node 22；npm 临时目录与 Chrome 临时 profile 均位于仓库 .tmp/

## 交付

- 主导航：主菜单「启程 · 山河问心」→ `#screen-world`；章节浮窗「踏入落霞谷」→ 原 `#screen-intro` → 战斗；返回按钮 / Esc 逐层返回。
- 六章一屏「山河问心图」：序章·落霞谷、花果山、斜月三星洞、天庭、灵山、玉虚宫；五段道路首尾相连，非直线。
- 内联 SVG 地貌（`js/worldmap-art.js` 程序化生成，约 1117 个 art 节点，无外部图片）：落日枫岭古亭、水帘桃林石猴、星汉斜月三星洞、金云南天门、莲池渡船灵山、雪峰星斗玉虚宫。
- 三星洞重点精修：星汉与月晕、斜月/三连星、听道崖小亭、松影、池中星影与倒影星点、石柱飞檐洞门、匾额「斜月三星」、主崖体切面、出洞石阶与左右护栏。
- 章节旧志浮窗：解锁→旧志/地貌/人物三段完整情报 + 诗句 + 试炼关卡 + 主按钮；锁定→残言、三组问号、封存条、解锁条件、禁用主按钮。
- 临时接线：只读 `zmxy.records.v1`；新档仅序章可挑战，`0-1.clears>0` 时序章已通、第一章解锁（关卡标「待开放」，主按钮「试炼筹备中」禁用），第二至五章锁定。

## 截图（同目录）

- [六章总览（新档，1600×900）](2026-12-26-UI-MAP-01-overview.png)
- [序章·落霞谷已解锁浮窗](2026-12-26-UI-MAP-01-prologue-unlocked.png)
- [第一章·花果山已解锁浮窗（用 v1 战绩测试夹具 clears:1 拍摄）](2026-12-26-UI-MAP-01-huaguoshan-unlocked.png)
- [第二章·斜月三星洞未解锁浮窗](2026-12-26-UI-MAP-01-xianyue-locked.png)
- [三星洞细节（总览裁切）](2026-12-26-UI-MAP-01-xianyue-detail.png)
- [手机竖屏总览（390×844 @2x）](2026-12-26-UI-MAP-01-mobile-portrait.png)
- [手机竖屏三星洞浮卷](2026-12-26-UI-MAP-01-mobile-sheet.png)
- [手机横屏总览（844×390 @2x）](2026-12-26-UI-MAP-01-mobile-landscape.png)
- [手机横屏未缩放底部浮卷](2026-12-26-UI-MAP-01-mobile-landscape-sheet.png)
- README 正式图：`docs/screenshots/09-world-map.png`、`docs/screenshots/10-world-map-xianyue.png`

## 验证（最终回归，macOS + Chrome 159 headless）

命令：`TMPDIR="$PWD/.tmp" npm run test:all` → 退出码 0；原始输出见 [test-output.txt](2026-12-26-UI-MAP-01-test-output.txt)。

| 套件 | 结果 |
| --- | --- |
| 桌面 smoke（旧断言保留，导航改经地图） | **19 / 19 通过** |
| 新增 worldmap | **6 / 6 通过** |
| 手机 mobile（真实 CDP 触控，导航改经地图） | **6 / 6 通过** |
| 输入闭环 playthrough | **1 / 1 通过**：47.4s、甲、最高连击 31、承伤 15、命中 63、技能 8 |

`tests/worldmap.mjs` 覆盖：
1. 新档六章一屏（六个印记不重叠/不出舞台）、五段道路首尾相连、六块主题地貌分组、三星洞细节阈值（≥180 个形状）、初始仅序章；
2. 键盘 Enter 打开序章浮窗→Escape 关闭→Tab 到花果山→Escape 逐层返回→Enter 进旧简报；
3. 未解锁斜月三星洞：0 个完整情报、3 个封存情报、三组问号、解锁条件、禁用主按钮、关闭/返回焦点归还；
4. 写入 `clears:1` 后：2/6 进度、序章 done、花果山 unlocked；花果山显示完整三段情报、1-1/1-2「待开放」、按钮禁用且无进入入口；刷新后状态保持；
5. 手机竖屏：六张章节卡同屏可见（高度≥50px），地图 16:9，无横向溢出，底部浮卷关闭按钮 ≥44px，可真实触屏进入旧简报；
6. 手机横屏：地图等比适配，返回按钮 44px，浮卷不缩放、关闭/进入按钮 ≥44px、不显示缩放版旧浮卷。

补充实测（非性能验收）：新档从点击主菜单到地图完成两帧绘制约 24ms 的单次 headless 观测；地图 DOM 约 1577 节点（其中 SVG art 1117），仅地图屏打开时绘制；未改战斗/渲染热路径。另做单次 perf sanity：`TMPDIR="$PWD/.tmp" npm run test:perf -- --runs=1 --scenarios=A,C-battle --measure-ms=5000 --out=docs/process/materials/2026-12-26-UI-MAP-01-perf-sanity.json` → A p50 16.7 / p95 16.8ms、无 >50ms、longtask 0、命中 24；C-battle p50 16.7 / p95 16.7ms。原始 JSON 见 [perf-sanity.json](2026-12-26-UI-MAP-01-perf-sanity.json)；这是单次 macOS Chrome 159 headless 回归 sanity，**不是同机 A/B 验收或新的性能声明**，旧 PERF-06 数据仍为准。

## 未完成 / 风险与下一步

- 临时双轨：地图仍读 `zmxy.records.v1`，展示数据在 `Z.WORLD_CHAPTERS`；DATA-03/SAVE-01 完成后，UI-01 必须切换为 `Z.CHAPTERS/Z.STAGES` + v2 推导函数，补角色卡、动态简报、下一关与其它章节入口。当前不得把 UI-MAP-01 当作 UI-01。
- 1-1..5-3 没有战斗内容：第一章解锁后明确显示「待开放 / 试炼筹备中」，其它章节锁定；没有伪造入口。
- 真机触控仍未做（沿用项目已知问题）；本次为 Chrome 设备模拟 + CDP 真实触摸。手机竖屏地图为缩略全览，细读地貌与章节信息使用 2×3 章节卡与浮卷。
- 下一步：按 status 回到 DATA-01；之后按依赖推进 DATA-03/SAVE-01，最终由 UI-01 完成正式接线。
