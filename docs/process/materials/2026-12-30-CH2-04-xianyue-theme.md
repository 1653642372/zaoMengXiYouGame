# 2026-12-30 · CH2-04 · 斜月三星洞主题背景与配乐（星雾松月）

> 任务：CH2-04 斜月三星洞主题背景/音乐 · 状态：**本地提交 `66486e1`（仅本地提交，不推送 GitHub）**
> 关联：[status.md](../../plans/status.md)、[v1.0-master-plan.md](../../plans/v1.0-master-plan.md)、[chapters.md](../../design/chapters.md)、[data-schema.md](../../tech/data-schema.md)、[testing.md](../../tech/testing.md)、[development-log.md](../development-log.md)

## 1. 本轮范围与改动

- `js/content/themes.js`：`xianyue` 由占位升级为正式主题：
  - `palette`：`skyTop '#081228'`、`skyBottom '#23465e'`、`ground '#162633'`、`accent '#cfe8f5'`、`ink '#07101c'`、`ridge '#162d44'`、`mist '#9fc6d8'`、`star '#d7efff'`、`pine '#1c3a3a'`。
  - `ambient`：`{kind:'star', count:18}`（对应 18 枚细小星屑）。
  - 新增 `music.battle`（tempo **96**，16 步旋律/4 步低音）与 `music.boss`（tempo **126**，16 步旋律/4 步低音），索引全部在 `_scales` 有效范围 `-1..10`（休止 -1）内；`menu` 未配置，沿用 `SoundSystem` 回退机制保持原菜单曲（66 tempo）。
- `js/backdrop.js`：
  - `Backdrop` 构造函数预生成 `this.stars` 18 枚星屑静态参数（数量读取 `Z.THEMES.xianyue.ambient.count`）。
  - 新增 `_xianyueHall`（三星殿三重檐道宫：三层石台基、青金窗灯隔扇、三重飞檐、牌匾「三星殿」、宝顶与宫灯）与 `_buildXianyue` 静态构建：靛青夜空渐变、星河倒悬光带、110 颗远星、弯月（C 形闭合路径）与三星连珠、三层青蓝远山剪影、听道崖峭壁、右侧三星殿主峰与石阶、古松群、冷青石板地面与地纹、两侧青石星灯与蓝星旗幡（替换落霞谷火盆与「落霞/问道」红幅）。
  - 新增 `_drawXianyueAmbient` 动态层：月晕轻脉冲、星灯冷辉呼吸、5 道横向缓移松间薄雾、18 枚四角星屑飘落闪烁。
  - `build(g, themeId)` 与 `drawAmbient(g, t, state)` 增加 `themeId === 'xianyue'` 分支（原有 `prologue` / `huaguoshan` 分支不变）。
- `Game.themeId` / `SoundSystem.themeId` 无需改代码：CH1-04 已有 `setStage/enterIntro/beginBattle` 主题同步、`toMenu` 回 `prologue` 与 `Audio.setTheme/_patternFor` 按 mode 覆盖/回退逻辑，接入 `xianyue` 背景/配乐后自动生效。
- `tests/chapters.mjs`：新增 CH2-04 主题测试组，`test:chapters` 由 17 组扩为 **18 组**。

## 2. 视觉与配乐验收要点

- **静态层缓存**：`build` 只画在独立的 `bgCanvas` 背景层（仅切主题/resize 时重建），不在主战斗画布每帧重绘远山/道宫/星野/石板缝。
- **动态层预算**：`_drawXianyueAmbient` 无 `ctx.filter`、无 `shadowBlur`、不新建全屏渐变；雾带为 5 个低 alpha 椭圆，星屑为 18 个简单多边形（沿用序章落叶/花果山花瓣的同级别开销）。
- **序章与花果山不变**：`prologue` 仍走原构建/动态分支，`huaguoshan` 仍走原朝霞水帘桃林分支；从第二章回主菜单恢复 `themeId='prologue'`、`audio.themeId='prologue'`、背景 `prologue` 与 66/92/116 tempo。
- **跨章切换验证**：菜单 `prologue` → `setStage('2-1')` 切 `xianyue`（背景与音频均为 `xianyue`，battle tempo 96）→ `toMenu` → `setStage('1-1')` 切 `huaguoshan`（battle tempo 104）→ `toMenu` 恢复 `prologue`。
- **音频边界**：`battle` 96、`boss` 126、`menu` 回退 66 已自动化断言；人工音频听感未做（与前面里程碑一致）。

## 3. 视觉调试修正记录

截图复核发现并修正了两处首版绘制问题：

1. 首版用 `destination-out` 在独立背景画布上挖月缺口，因背景画布透明而露出页底深色，形成「黑圆」；改为纯路径填充，不使用 `destination-out`。
2. 圆弧闭合角度算反导致弯月呈细半圆，且位置靠近顶部操作提示条；改为双二次贝塞尔闭合 C 形弯月并定位在左侧 `(330, 238)`，彻底避开中央横幅与提示框。修正后弯月、三星连珠、道宫、松影和星屑均清晰可读。

## 4. 验证记录

| 命令 | 结果 |
| --- | --- |
| `npm run test:chapters` | **18 / 18 通过**（CH2-04 新增主题组通过，含像素亮度采样确认静态背景非空与两次 `drawAmbient` 无错） |
| `npm run test:all` | **通过**：桌面 19/19、内容 7/7、进度 11/11、角色 11/11、章节 18/18、大地图 9/9、移动 6/6、第一章移动 1/1、序章自动通关 3/3、第一章自动通关 2/2 |

## 5. 最终回归（`npm run test:all`）

- 原始输出：`docs/process/materials/2026-12-30-CH2-04-test-output.txt`。
- 最终结果：**桌面 19/19、内容 7/7、进度 11/11、角色 11/11、章节 18/18、大地图 9/9、移动 6/6、第一章移动 1/1、序章自动通关 3/3、第一章自动通关 2/2**（`exit: 0`）。
- 最近一次自动通关数字：序章玄猿 52.2s/甲/6 杀/连击 18/承伤 24/命中 61/技能 8/拾取 3；悟空 34.6s/甲/6 杀/连击 30/承伤 0/命中 49/技能 5/拾取 2；小白龙 52.1s/甲/6 杀/连击 46/承伤 0/命中 70/技能 7/拾取 2。第一章 1-1 31.7s/甲/10 杀/连击 9/承伤 54/命中 35/技能 5；1-2 25.9s/甲/1 杀/连击 17/承伤 66/命中 32/技能 4。
- 测试断言同步：`tests/content.mjs` 原 CH2-01 断言 `xianyue.palette.skyTop='#0c1730'` 随正式主题升级更新为 `#081228` 并补 96/126 tempo 断言（同类迁移先例为 CH1-04 花果山去占位）。

## 6. 截图与复现

- `docs/process/materials/2026-12-30-CH2-04-2-1-xianyue-theme.png`：2-1 三星坪正式星雾松月背景 + 三星道童专属美术（月、三星、星河、松影、道宫、星灯星幡、18 星屑可见）。
- `docs/process/materials/2026-12-30-CH2-04-2-3-nezha-theme.png`：2-3 三星殿前哪吒业火红莲战在星雾松月背景中（主题横幅、道宫牌匾与三头六臂同框）。
- 复现：写入 `0-1`~`1-2` 或 `2-2` 首通后打开大地图→斜月三星洞→2-1/2-3 进入；或运行 `npm run test:chapters` 查看最后一组断言。

## 7. 边界与下一步

- 背景与配乐已完成，**第二章自动通关（含哪吒实战、火区与乾坤圈）、第二章手机端、统一性能复测（`test:perf`）与试玩记录尚未做**，统一在 **CH2-05** 验收。
- 人工音频听感与真机触控/长时试玩未做；性能统一验收前不声明性能通过。
- **本轮只做本地提交，不推送 GitHub**；`origin/main` 为 `e36858a`（CH2-03 代码/测试 `859f6e7` 与状态文档 `e36858a` 均已推送）。
- **下一步 CH2-05**：第二章内容/通关/移动/性能测试与记录（测试完成后 M5 斜月三星洞里程碑收口）。
