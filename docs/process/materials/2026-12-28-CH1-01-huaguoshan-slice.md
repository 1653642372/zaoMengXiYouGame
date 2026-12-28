# 2026-12-28 · CH1-01 · 花果山先行切片：1-1/1-2 数据、文案与地图入口

> 任务：CH1-01（先行切片；用户指定优先新地图） · 状态：done
> 关联：[chapters.md](../../design/chapters.md) 4、[data-schema.md](../../tech/data-schema.md) 3/4、[architecture.md](../../tech/architecture.md) 5.2/5.4、[status.md](../../plans/status.md)、[development-log.md](../development-log.md)

## 1. 做了什么

- `js/content/chapters.js`：注册 `huaguoshan` 章节（order 1、副题「齐天旧梦」、theme `huaguoshan`、诗句/引言），并注册两张关卡：
  - `1-1 水帘洞外`（kind mob、parTime 100）：3 波，W1 2×`shijiahou`，W2 2×`shijiahou` + 1×`lingtaojing`，W3 3×`shijiahou` + 2×`lingtaojing`；每波清空 16/16 回息；波前/回息横幅与站位 `x` 写死。
  - `1-2 花果山巅`（kind boss、parTime 160）：1 波 `juling@1118`；波前横幅「花果山巅 · 巨灵神」。
  - 两关 `intro.poem/copy/objective` 已写，供动态简报/剧情文案使用；`1-1` objective「清理三波妖物」，`1-2` objective「击败巨灵神」。
- `js/content/enemies.js`：落 `shijiahou`（92/13/2/150，52×100）、`lingtaojing`（56/9/0/130，46×96）、`juling`（900/18/3/126，118×190，poise 110，boss，阈值 0.5，名称 开山/法天象地）数据；`classId/artId` 暂用现有序章 `scout/archer/chiyan` 占位（CH1-02/03 替换正式 AI/美术）。
- `js/content/themes.js`：注册 `huaguoshan` 调色板/ambient 占位（`skyTop #f4b37b` 等）；战斗背景/音乐仍走现有序章 Backdrop，CH1-04 再接花果山主题画面。
- `js/enemies.js`：`Enemy` 记录 `artId = def.artId || def.id || def.type`；`js/enemyart.js`/`js/renderer.js` 的绘制/预警分派改读 `artId`（旧序章 `artId === type` 不变），使占位新敌人/ Boss 能复用现有美术，不出现不可见敌人。
- 测试迁移：
  - `tests/content.mjs`：初始计数改 3 英雄/2 章/3 关/7 敌人/2 主题；新增 CH1-01 章节、1-1/1-2 波次构成、三个敌人数据断言；缺章节警告改检查 `xianyue`（huaguoshan 已注册）。
  - `tests/worldmap.mjs`：第一章从「待开放」改为真实可挑战 `1-1`；0-1 首通后点 `踏入水帘洞外` → 1-1 简报 → 开战并生成第一波两只 `shijiahou`；移除合成 1-1/1-2 的注入，直接验证真实章节；1-1 首通→1-2、跨章解锁/结算仍用真实数据。
  - `tests/smoke.mjs`：序章首通后结算现在聚焦 `btnNextStage`（1-1 可解锁），不再断言 `btnRetry`；其余旧断言不变。
- 文档同步：status/master-plan/docs README/AGENTS/development-log/chapters 设计状态；本材料。

## 2. 验证

- `npm run test:all`：**桌面 19/19、内容 7/7、进度 11/11、角色 5/5、大地图 8/8、移动 6/6、输入闭环 1/1**（46.5s、甲、最高连击 31、承伤 15、命中 63、技能 8、拾取 1）。
- `npm run test:worldmap`：**8/8**（1-1 可进关并生成第一波石甲猴；1-1→1-2 下一关/跨章解锁/结算返回地图）。
- 临时冒烟：直接进入 `1-2`，1.3s 后生成 `{ type:'juling', name:'巨灵神', boss:true, hp:900 }`，无 console/page error。
- `node --check` 全部 js/mjs 通过；`git diff --check` 通过。

## 3. 已知占位 / 未完成

- **CH1-02**：石甲猴/灵桃精正式 AI、预警、程序化美术/音效未完成；当前临时复用序章 `scout`/`archer` 行为、`artId` 回退序章美术。
- **CH1-03**：巨灵神正式 4 招式/2 阶段状态机与专属美术未完成；当前临时复用 `ChiyanBoss` 行为/美术，只用了 `juling` 的 hp/poise/0.5 阈值/名称占位（不会出现设计中的开山斧/力拔山/双斧连扫/落石）。
- **CH1-04**：花果山主题背景/音乐/桃花氛围未完成；`huaguoshan` 主题目前只有调色板登记，战斗仍显示序章背景。
- **对话系统**：当前只有 `chapter.intro`/`stage.intro` 的 poem/copy/objective 文案入口，没有多轮对白 UI/结构；剧情成员可先基于这些文案入口开写，正式对话系统需另开任务或约定 schema。
- 全量内容校验 `full` 仍会报缺后续章节/敌人；M3 `CHAR-02~05` 顺延。

## 4. 下一步

**CH1-02 石甲猴/灵桃精正式 AI/美术/预警**（替换占位 `scout`/`archer` 映射），随后 CH1-03 巨灵神、CH1-04 花果山主题、CH1-05 测试；之后回到 CHAR-02~05（或按用户优先级）。
