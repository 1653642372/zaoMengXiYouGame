# 2026-12-28 · CH1-04 · 花果山主题：朝霞桃林/水帘/山巅落日背景 + 主题配乐

> 任务：CH1-04 · 状态：**本地提交 dd5fd1c，未推送 GitHub（等待用户指令）**
> 关联：[chapters.md](../../design/chapters.md) 4、[architecture.md](../../tech/architecture.md) 5.5、[data-schema.md](../../tech/data-schema.md) 5、[status.md](../../plans/status.md)、[development-log.md](../development-log.md)

## 1. 做了什么

- `js/content/themes.js`：`huaguoshan` 主题补全：
  - palette 增加 `ridge/water/petal/blossom`（`skyTop #263650`、`skyBottom #ffe0a3`、`water #bfe6dd`、`petal #ffc5bf`、`blossom #ffe0c0` 等，主色桃绿/暖金）。
  - `music`：`battle` tempo 104 / 16 步旋律+低音；`boss` tempo 124 / 16 步；`menu` 不覆盖，回退旧菜单曲（保持 V0.2 序章/菜单配乐不变）。
  - `ambient: { kind:'petal', count:18 }`。
- `js/backdrop.js`：
  - `Backdrop` 增 `themeId` 与 18 片桃花瓣随机种子；`build(ctx, themeId)` 支持 `huaguoshan` 分支，旧 `prologue` 分支逐行保持。
  - `_buildHuaguoshan(ctx)`：朝霞渐变天空、朝日、祥云、远山、水帘洞崖壁 + 动态感水帘水带、两棵大桃树 + 两棵小桃树（`_leafBlob` 桃花冠）、石阶山道、草地前景。
  - `_drawHuaguoshanAmbient`：水帘流光/雾气、低空薄雾、18 片桃花瓣（粉/桃/暖金，正弦飘落旋转）；不逐帧新建渐变/大画布。
  - `drawAmbient` 按 `this.themeId` 分派；`drawForeground` 沿用已有暗草/暗角缓存。
- `js/renderer.js`：`Renderer.resize()` 用 `game.themeId` 建背景；`draw()` 检测 `game.themeId` 变化时重建 `bgCtx` 背景并记录 `_backdropTheme`。背景缓存仍为独立 canvas，不在每帧重画静态层。
- `js/game.js`：增 `themeId`（默认 `prologue`）与 `stageThemeId(stageId)` 查章节 `themeId`；`setStage`、`enterIntro`、`_startBattle` 切到当前关主题；`toMenu` 回 `prologue`；各入口调用 `audio.setTheme(themeId)`。
- `js/audio.js`：`SoundSystem` 增 `themeId`（默认 `prologue`）、`setTheme(themeId)`、`_patternFor(mode)`；`huaguoshan` 的 battle/boss 用主题旋律，菜单/未配置主题回退旧 `_patterns`，不改序章配乐。
- 测试：
  - `tests/chapters.mjs` 扩为 **7 组**：新增 CH1-04（`huaguoshan` 主题音乐/调色板数据、`setStage('1-1')`→intro→beginBattle 切主题/音频主题、`battle tempo 104`/`boss 124`、renderer/backdrop 切到 huaguoshan、18 花瓣、回菜单恢复 prologue/menu tempo 66）。
  - `tests/smoke.mjs`：P 恢复战斗改为 `waitForFunction(battleTime > a.t+0.25)`（原先固定 sleep 在负载下偶发不足，不改变断言强度）。
  - `tests/heroes.mjs`：战斗中 HUD 面板切换改为等待 `_panelHero/_abilityCacheHero === 'wukong'`，避免固定 sleep 的时序误报。
- 视觉自查：临时截图 1-1 战斗画面显示花果山朝霞、水帘、桃林、石阶与花瓣，无页面错误；截图只在 `.tmp` 未入库。

## 2. 验证

- `npm run test:all`：**桌面 19/19、内容 7/7、进度 11/11、角色 5/5、章节 7/7、大地图 8/8、移动 6/6、输入闭环 1/1**（47.5s、甲、最高连击 31、承伤 15、命中 63、技能 8、拾取 1）。
- `npm test` 19/19（含赤魇旧断言）；`npm run test:chapters` 7/7；`test:content` 7/7、`test:worldmap` 8/8。
- `node --check` js/mjs 通过；无 console/page error。

## 3. 未推送 / 边界

- **按用户指令本轮不推送 GitHub**：CH1-04 仅本地提交，`origin/main` 保持 `2c3aae8`（本地 `main` 领先）。
- 序章落霞谷主题/配乐/画面未改（`prologue` 分支保留）；菜单曲未改。
- CH1-05（content/冒烟/Boss/自动通关/移动/性能复测/试玩）尚未做。
- 多轮剧情对话 UI/结构仍未实现；`chapter.intro`/`stage.intro` 为文案入口。`CHAR-02~05` 顺延。

## 4. 下一步

**CH1-05 第一章内容/通关/移动端/性能测试与记录**，随后回到 `CHAR-02~05`；保持不推送直到用户指令。
