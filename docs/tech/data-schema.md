# 数据 Schema 与校验规则

> 状态：已批准 · 实施中（**M2 内容地基全部完成；M3 三角色 CHAR-01~05 与 QLT-02 完成；M4 CH1-01~05 完成；M5 CH2-01 第二章数据/文案切片完成并已推送 `origin/main` `a66c7d2`；CH2-02 三类敌人正式 AI/美术/预警完成并已推送 `origin/main` `afe39c4`；CH2-03 哪吒 3 阶段 Boss 完成并已推送 `origin/main` `e36858a`（代码/测试 `859f6e7` + 状态文档）；CH2-04 星雾松月主题完成（本地提交，未推送 GitHub）**；下一步 CH2-05）
> 最后更新：2026-12-29
> 关联任务：DATA-01 ~ DATA-04、SAVE-01/02、CHAR-01~05、CH1-01~05、CH2-01~05
> 行为细节见 [../design/characters.md](../design/characters.md)、[../design/chapters.md](../design/chapters.md)；接口/文件见 [architecture.md](architecture.md)

本文件是数据的**唯一字段口径**。实现时以这些字段名为准；需要改字段先改这里 + `architecture.md`，在 [../process/decisions.md](../process/decisions.md) 记录，再改代码与测试。

## 1. 约定

- 时间：秒（小数）；距离：1280×720 逻辑像素；角度：弧度；伤害/气血：整数；坐标原点左上、y 向下；角色 y=脚底。
- 所有 id 用稳定 ASCII；面向玩家的 `name` 才是中文。改 id 视为破坏性 schema 变更（需迁移旧进度）。
- 表里没有的 id 视为非法：进度里出现就被清洗掉，数据引用出现就由 `Z.validateContent()` 报错。
- 「初版」数值可调；调整后同步设计文档与数据。测试断言尽量针对行为/关系，必须锁死的数值（如玄猿四段）在 [../design/characters.md](../design/characters.md) 明示。

### 1.1 全局 id 表

| 类别 | id | 名称 |
| --- | --- | --- |
| Hero | `xuanyuan` / `wukong` / `bailong` | 玄猿 / 孙悟空 / 小白龙 |
| Chapter | `prologue` / `huaguoshan` / `xianyue` / `tianting` / `lingshan` / `yuxugong` | 序章 / 花果山 / 斜月三星洞 / 天庭 / 灵山 / 玉虚宫 |
| Stage | `0-1`；`1-1, 1-2`；`2-1..2-3`；`3-1..3-3`；`4-1..4-3`；`5-1..5-3` | 共 15 关，详见 chapters |
| 序章敌人 | `scout` / `archer` / `brute` / `chiyan` | 赤尾妖卒 / 赤羽妖 / 青藤力士 / 赤魇妖王 |
| 花果山 | `shijiahou` / `lingtaojing` / `juling` | 石甲猴 / 灵桃精 / 巨灵神（Boss） |
| 斜月三星洞 | `sanxing_daotong` / `guanxing_linghe` / `zhendong_shishi` / `nezha` | 三星道童 / 观星灵鹤 / 镇洞石狮（精英）/ 哪吒（Boss） |
| 天庭 | `nantian_bing` / `yujian_xianguan` / `jinjia_tianjiang` / `wanglingguan` | 南天兵 / 御剑仙官 / 金甲天将（精英）/ 王灵官（Boss） |
| 灵山 | `hufa_shami` / `jinchiniao` / `fuhu_luohan` / `xianglong` | 护法沙弥 / 金翅鸟 / 伏虎罗汉（精英）/ 降龙罗汉（Boss） |
| 玉虚宫 | `yuxu_daotong` / `baihe_tongzi` / `zhengong_qilin` / `guangchengzi` | 玉虚道童 / 白鹤童子 / 镇宫麒麟（精英）/ 广成子（Boss） |

> 旧代码里 Boss 类型曾写作 `boss`；M2 迁移为 `chiyan`，同步更新序章数据与测试，不留旧别名。

## 2. Hero 定义（`Z.HEROES[id]`）

```js
{
  id: 'wukong',
  name: '孙悟空', title: '齐天大圣', role: '近战爆发 · 机动',
  difficulty: 3,                       // 1..5，仅展示
  stats: {
    maxHp: 230, maxMp: 100, mpStart: 64, mpRegen: 2.4,
    speed: 330, jumpVel: -960
  },
  attacks: [ AttackDef, AttackDef, AttackDef, AttackDef ],
  skill: {
    name: '千钧一棒', cost: 30, cooldown: 6.0,
    duration: 0.60, cancelAt: 0.60, hitStart: 0.17, hitEnd: 0.30,
    damage: 52, poise: 42, reach: 240, back: 10, height: 190,
    knockX: 500, lift: 560, hitstop: 0.095, heavy: true, lunge: 360,
    slash: 'wukongSkill'
  },
  dodge: { name: '筋斗步', duration: 0.27, invulnEnd: 0.22, cooldown: 0.75, speed: 820 },
  passive: { id: 'doushi', name: '斗势', text: '…面向玩家的规则说明…' }
}
```

| 字段 | 类型 | 约束/说明 |
| --- | --- | --- |
| `id` | string | 上表三值之一；与 `Z.HERO_HOOKS`/`Z.HERO_ART` 注册 key 相同 |
| `name` / `title` / `role` | string | UI 展示；不可空 |
| `difficulty` | int 1–5 | 卡片/提示展示，不参与战斗 |
| `comboName` | string? | 四段普攻连招展示名（如「破军四式」）；缺省回退首段名（CHAR-01 增补，可选） |
| `stats.maxHp,maxMp,mpStart,mpRegen,speed,jumpVel` | number | `maxHp>0`、`maxMp>0`、`0≤mpStart≤maxMp`、`mpRegen≥0`、`speed>0`、`jumpVel<0` |
| `attacks` | AttackDef[4] | 四段；`attacks[i].damage` 为原始伤害（对 1 防会 −1） |
| `skill` | AttackDef + `cost`, `cooldown` | 可额外 `applyStatus`（如 `'wet'`） |
| `dodge` | object | `duration>invulnEnd>0`、`cooldown≥0`、`speed>0`、`name` 非空 |
| `passive` | `{id,name,text}` | `text` 给玩家看的规则；具体行为由 hook 实现（见 architecture 5.3） |

- CHAR-01 已注册 `xuanyuan/wukong/bailong` 三名英雄数据；CHAR-02 已注册 `Z.HERO_HOOKS.wukong`（斗势/千钧一棒）；CHAR-03 已注册 `Z.HERO_ART.wukong`（全套姿态/残影/头像/选人卡）；CHAR-04 已注册 `Z.HERO_HOOKS.bailong`（潮湿/龙鳞）；CHAR-05 已注册 `Z.HERO_ART.bailong`（全套姿态/残影/头像/选人卡）。当前 `Z.HERO_ART` 含 `xuanyuan/wukong/bailong` 三名英雄；full 校验仍会报缺后续章节/Boss 等未注册内容，但英雄美术已齐。

### 2.1 AttackDef（普攻/技能共用字段）

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `name` | string | 招式名 |
| `duration` | number>0 | 总时长；到点结束 |
| `cancelAt` | 0≤x≤duration | 可被输入取消接入下一动作的时间点 |
| `hitStart` / `hitEnd` | 0≤hitStart<hitEnd≤duration | 判定开启区间；区间内可命中每个目标一次（`attackHitIds` / `skillHitIds`） |
| `damage` | int>0 | 原始伤害 |
| `poise` | number≥0 | 命中对目标破绽/破势条的累计量（精英/Boss） |
| `reach` / `back` | number>0 / ≥0 | 判定框前后 extends；缺省 `back=12` |
| `height` | number>0 | 判定框顶部到脚底的高度；底边 `y+18` 沿用现有 |
| `knockX` / `lift` | number≥0 | 水平击退 / 向上挑飞初速 |
| `hitstop` | number≥0 | 命中基准顿帧（受 `hitstopScale` 缩放） |
| `heavy` | boolean | 用于反馈/震屏/受击硬直时长等 |
| `lunge` | number | 起手初速度（前冲，按朝向） |
| `slash` | string | 视觉 slash 类型（由美术/绘制注册表解释） |
| `applyStatus` | string? | 仅小白龙技能用：`'wet'`；由 hero hook 在命中后施加 |
| 其它字段 | — | 允许实现加视觉字段，但不得和上表语义冲突 |

**玄猿/孙悟空/小白龙的完整 AttackDef 数值**见 `design/characters.md`；不要在这里重复抄数字，数据文件是最终值。

## 3. Chapter / Stage（`Z.CHAPTERS`，派生 `Z.STAGES`）

```js
{
  id: 'huaguoshan', order: 1, name: '花果山', subtitle: '齐天旧梦',
  themeId: 'huaguoshan',
  intro: { poem: '桃熟千年，水帘未卷，旧梦却先醒了。', copy: '花果山桃林深处…' },
  stages: [ /* StageDef[] */ ]
}
```

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | string | 章节 id 表中的一个；与 `themeId` 同名时最简 |
| `order` | int | 仅用于排序：`prologue=0`、`huaguoshan=1`…`yuxugong=5`；必须连续唯一 |
| `name` / `subtitle` | string | 章节名/副题（如「齐天旧梦」） |
| `themeId` | string | `Z.THEMES` key；必须存在 |
| `intro.poem` / `intro.copy` | string | 大地图/简报用；也可每关覆盖（字段为可选） |
| `stages` | StageDef[] | 按章节内顺序；`Z.STAGES` 按 chapter.order→stage 数组顺序展开 |

### 3.1 StageDef

```js
{
  id: '1-1', chapterId: 'huaguoshan', index: 1,
  name: '水帘洞外', kind: 'mob', parTime: 100,
  intro: { poem: '…', copy: '…', objective: '清理三波妖物' },   // 可省略字段→用章节/默认
  waves: [
    { banner: { title: '第一波 · 石甲猴', sub: '…' },
      enemies: [{ type: 'shijiahou', x: 820 }, { type: 'shijiahou', x: 960 }],
      clearHeal: { hp: 16, mp: 16 } },
    { /* 2nd */ }, { /* 3rd: 无 clearHeal = 默认 16/16，最终波干净后直接结算 */ }
  ]
}
```

| 字段 | 类型 | 约束/说明 |
| --- | --- | --- |
| `id` | string | 全局唯一：`0-1/1-1/1-2/2-1…5-3`；进度/记录 key |
| `chapterId` | string | 必须等于父章 `id` |
| `index` | int≥1 | 章节内顺序（1-based）；按数组顺序校验 |
| `name` | string | 关卡名（大地图/简报/HUD） |
| `kind` | `'trial'｜'mob'｜'elite'｜'boss'` | `trial` 仅用于序章 `0-1`；影响 UI 标签与 `parTime` 默认值 |
| `parTime` | number>0 | 评分用；初版 160/100/130/160 |
| `intro` | object? | `poem/copy/objective` 等 UI 文案；缺省回退章节/模板 |
| `waves` | WaveDef[] 非空 | 新关：mob/elite 3 波、boss 1 波；序章 3 波 |
| `banner` | `{title, sub, style?}`? | 波前横幅；`style ∈ gold/jade/danger`（沿用现有） |
| `waves[].banner.duration` | number? | 横幅停留秒数；缺省 2.2（DATA-03 增补，序章沿用 V0.2 的 2.15/2.35） |
| `waves[].enemies` | `{type,x}[]` 非空 | `type` 必须是 `Z.ENEMY_DEFS` 的 id；`x` 是出生横坐标；同一波全员同时生成（沿用 V0.2 的节奏） |
| `waves[].clearHeal` | `{hp,mp}`? | 该波清空后回复（新关卡默认 `{hp:16,mp:16}`；最终波不触发治疗直接清场）；序章保留 18/18、22/24 |
| `waves[].clearBanner` | `{title, sub, style?, duration?}`? | 非最终波清空后的回息横幅（DATA-03 增补）；缺省生成通用文案，序章保留 V0.2 的「一阵已破」文案与 1.9s |
| `waves[].boss` | — | 不单独设字段；Boss 就是 `enemies` 中的 `boss:true` 类型（如 `juling`） |

- 每关至少 1 波；新关卡波与波之间沿用约 1.18s 的 `intermission`；首波生成延迟约 0.68s。
- 序章 `0-1`：`kind:'trial'`、3 波；第 2 波（实际第二阵）用 `clearHeal {22,24}`，第 1 波 `{18,18}`；Boss 是该关第 3 波，Boss 死亡仍按现有 1.38s 后 finish。
- DATA-03 已把序章数据落到 `js/content/chapters.js` / `enemies.js` / `themes.js`：波次 type/x、回息、波前/回息横幅、Boss 类型 `chiyan` 与 V0.2 逐项一致；`Game.director` 使用 `phase: wave|boss|intermission|clear` + `waveIndex`（0-based）+ `waveSpawned`。
- CH2-01 已注册 `xianyue` 章节与 `2-1`/`2-2`/`2-3` 的波次/文案/坐标；非最终波 `clearHeal {hp:16,mp:16}` 与 `clearBanner` 沿用既有可选字段；`Game.director` 无需新分支；2-1 首通解锁 2-2、2-2 首通解锁 2-3 由进度层按 `STAGES` 顺序推导。
- 波次数据（含坐标）是难调的核心；坐标确定后不要用 `Math.random` 决定出生点。

### 3.2 DialogueDef（STORY-01，2026-12-28；2026-12-31 合入 `07b016e`）

关卡内多轮剧情对白由 `js/content/dialogues.js` 注册到 `Z.registerDialogue(def)`，派生索引 `Z.DIALOGUES[id]` 与 `Z.DIALOGUE_BY_STAGE[stageId]`。一个关卡最多绑定一段剧情，按进入战斗前 `before` / 胜利后 `after` 两个时机触发；无对应 segment 时该时机不触发剧情。`TARGET`/full 模式不强制要求剧情，未配置对话的关卡保持原流程。

```js
{
  id: 'prologue-0-1', stageId: '0-1', title: '序章 · 落霞谷',
  speakers: {
    hero: { name: '主角', seal: '行', side: 'left' },
    elder: { name: '守谷老人', seal: '谷', side: 'right' },
    narrator: { name: '旁白', seal: '叙', side: 'none' }
  },
  segments: {
    before: { beats: [ /* Beat[] 非空 */ ] },
    after: { beats: [ /* Beat[] 非空 */ ] }
  }
}
```

| 字段 | 类型 | 约束/说明 |
| --- | --- | --- |
| `id` / `title` | string | 唯一 id；标题用于调试/无障碍标签 |
| `stageId` | string | 必须是已注册的 `Z.STAGE_BY_ID` key；同一 stage 只能绑定一段剧情 |
| `speakers` | `{id:{name,seal,side}}` | 至少 1 人；`name/seal` 非空；`side ∈ left/right/none`（立绘侧与姓名牌章印） |
| `segments` | `{before?,after?}` | 至少一个；只允许这两个 key；每段 `beats` 非空 |
| Beat `kind:'line'`（缺省） | `{speaker,text,shot?,mood?,fx?}` | `speaker ∈ speakers`；`text` 非空；`speaker.side` 为 none 时不出立绘（旁白） |
| Beat `kind:'scene'` | `{act,text,shot?,mood?,fx?}` | 场景/幕提示；`act` 与 `text` 非空；姓名牌显示 `act` 并盖「幕」印 |
| Beat `kind:'chapter'` | `{kicker,title,text,shot?,mood?,fx?}` | 结尾章节卡；三字段非空；不显示对话面板/立绘/跳过按钮，点击进入结算 |
| `shot` | `'opening'｜'calm'｜'hero'｜'elder'｜'omen'｜'settle'｜'ending'｜'chapter'` | 镜头/构图预设；缺省按 kind/speaker 回退（scene→calm，hero→hero，elder→elder，narrator→calm，chapter→chapter） |
| `mood` | `'calm'｜'omen'｜'ending'` | 氛围/音乐：calm→story，omen→omen（压暗+风+黑影），ending→hope；缺省沿用上一句（段首 calm） |
| `fx` | `'wind'｜'shadows'｜'elder-leave'｜'mountain-reveal'｜'mist'｜'none'` | 可选一次性演出提示；`mountain-reveal` 让花果山轮廓渐显，`elder-leave` 隐藏并淡出老人立绘，`wind/shadows` 触发音效（omen 镜头本身也带风影） |

- 校验：缺失/未知 speaker、空 text、非法 kind/shot/mood/fx、空 beats、未知 segment key、重复 stage 绑定、未知 stageId 均进入 `validateContent().errors` 并指出 `dialogues.<id>...`。
- 序章 `prologue-0-1` 绑定 `0-1`：`before` 为第一幕至第三幕「轻敌」结束（17 句），随后进入实际三阵战斗；`after` 为妖物退去后的第三幕尾与第四幕（19 句），以 `chapter` 卡「解锁第一章：花果山」收束，确认/跳过后才写入胜利结算与解锁进度。
- 运行时：`game.state` 新增 `dialogue`；`game.storyRequest = {dialogueId,stageId,chapterId,phase}`、`game.cinematic = {phase,beatIndex,shot,mood,fx,showHero,chapter}` 供 UI/渲染器读取；`UI.dialogue` 为 `Z.Dialogue` 实例。详见 [architecture.md](architecture.md) §5.7、[STORY-01 材料](../process/materials/2026-12-28-STORY-01-prologue-dialogue.md)。

## 4. Enemy 定义（`Z.ENEMY_DEFS[id]`）

沿用 V0.2 `DEFS` 的字段并增加 `classId/artId`：

```js
{
  id: 'shijiahou', name: '石甲猴',
  hp: 92, attack: 13, defense: 2, speed: 150, w: 52, h: 100,
  poiseMax: 0, armor: false, elite: false, boss: false,
  dropChance: 0.34, idleMin: 0.28, idleMax: 0.52,
  removalTime: 1.12, deathDuration: 0.9,
  classId: 'shijiahou', artId: 'shijiahou'
}
```

| 字段 | 类型/约束 | 说明 |
| --- | --- | --- |
| `id` | string | 1.1 表；唯一；数据引用 key |
| `name` | string | UI/横幅 |
| `hp` / `attack` / `defense` | int/number | 初值见 chapters；`defense` 在伤害公式内减；`attack` 是基础攻击力（招式数值可覆盖） |
| `speed` | number | 移动/追击速度（潮湿乘 0.8） |
| `w` / `h` | number | 受击框尺寸（`Enemy.box` 沿用） |
| `poiseMax` | number≥0 | >0 才有破绽/破势条；新精英 105/120/140/160；Boss 110/130/145/155/170 |
| `armor` / `elite` / `boss` | boolean | 精英/Boss 受击不进入 hurt（沿用现有）；Boss 必为 armor+elite？按现有 boss 处理：boss 自己走 `broken` |
| `dropChance` | 0..1 | 死亡掉灵露概率（Boss 0，精英 .82–.86 初版） |
| `idleMin/idleMax` | number | AI 待机时间范围（沿用现有字段） |
| `removalTime` / `deathDuration` | number | 死亡后移除时长/消散动画时长（沿用现有字段） |
| `classId` | string | `Z.CONTENT.enemyClasses` 的 key（行为类） |
| `artId` | string | `Z.CONTENT.enemyArt` / `bossArt` 的 key；CH1 渲染器以 `Enemy.artId` 找 `drawFull`/`telegraph`，没有则回退旧 type/现有美术 |
| Boss 追加 | — | `phaseThresholds: number[]`（降序，如 `[0.65,0.30]`；2 阶段 `[0.5]`）、`phaseNames: string[]`（长度=阈值数+1，第 0 项=第一阶段名）、`phaseHints?: object`（阶段→横幅提示文案；CH1-03 增补） |

- **Boss 元数据**（数值见 [../design/chapters.md](../design/chapters.md)）：

| id | hp | attack | defense | speed | w×h | poiseMax | phaseThresholds | phaseNames |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `chiyan` | 1080 | 20 | 4 | 142 | 118×198 | 125 | `[0.60, 0.30]` | `['赤魇','焚渊','烬灭']`（沿用现有名称/行为） |
| `juling` | 900 | 18 | 3 | 126 | 118×190 | 110 | `[0.50]` | `['开山','法天象地']` |
| `nezha` | 1350 | 20 | 4 | 150 | 112×176 | 130 | `[0.65, 0.30]` | `['莲花化身','三头六臂','业火红莲']` |
| `wanglingguan` | 1500 | 22 | 5 | 155 | 110×184 | 145 | `[0.60, 0.30]` | `['金鞭镇门','三目神光','火轮雷罚']` |
| `xianglong` | 1600 | 24 | 5 | 148 | 116×186 | 155 | `[0.60, 0.30]` | `['伏魔锡杖','金龙听法','金钵镇世']` |
| `guangchengzi` | 1750 | 26 | 6 | 160 | 108×178 | 170 | `[0.60, 0.30]` | `['番天印','阴阳镜','三宝齐鸣']` |

- 普通小怪/精英的初版数值表、招式/预警细节在 [../design/chapters.md](../design/chapters.md)（不要在此重复）。“招式数值”可放类内配置或 def，但必须与文档对应；`Z.validateContent()` 校验上表这些元字段（hp/attack/defense/poiseMax/阶段阈值单调递减等）。
- CH2-01 已注册 `sanxing_daotong`（108/15/2/176/48×100/破势 0/掉落 0.34）、`guanxing_linghe`（68/11/0/136/46×98/破势 0/掉落 0.36）、`zhendong_shishi`（320/24/5/90/92×148/破势 105/护甲/精英/掉落 0.82）、`nezha`（1350/20/4/150/112×176/破势 130/护甲/Boss/阈值 0.65,0.30/阶段名莲花化身·三头六臂·业火红莲）；CH2-02 起 `sanxing_daotong`/`guanxing_linghe`/`zhendong_shishi` 的 `classId/artId` 已改为同名专属 id（`Z.ENEMY_CLASSES` + `Z.ENEMY_ART` 的 `drawFull/telegraph` 已注册）；`nezha` 在 CH2-03 已改为专属 `classId/artId='nezha'`（`NezhaBoss` + `BOSS_ART.nezha`），第二章四敌人全部去占位。
- `chiyan` 的数据来源是 V0.2 的 `BossEnemy`（DATA-04 后为 `ChiyanBoss`）数值与 `phaseNames`；不改阶段阈值/阶段效果。
- 精英 `elite:true, armor:true, poiseMax>0`；普通小怪 `elite:false` 且 `poiseMax:0`（可击退/硬直）。

## 5. Theme 定义（`Z.THEMES[id]`）

```js
{
  id: 'huaguoshan', chapterId: 'huaguoshan',
  palette: { skyTop:'#…', skyBottom:'#…', ground:'#…', accent:'#…', ink:'#…', ridge:'#…', water:'#…', petal:'#…', blossom:'#…' }, // 语义见下
  ambient: { kind: 'petal', count: 18 },      // 可多个/组合，字段随 Backdrop 实现
  music: {
    battle: { tempo: 104, melody: [7,9,8,…], bass: [0,0,4,…] },
    boss: { tempo: 124, melody: [8,10,9,…], bass: [0,3,0,…] }
  }, // 复用现有音序器格式；按 mode 覆盖，未配置的 mode 回退旧 _patterns
  // build/draw 函数可另由章内容包注册（Z.registerThemeDrawer）或写在此对象；
  // 不允许内联 <img>/音频路径。
}
```

| 字段 | 说明 |
| --- | --- |
| `id` | 6 章主题 id（可等于 chapterId）；唯一 |
| `palette` | 至少包含 skyTop/skyBottom/ground/accent/ink；CH1-04 的 `huaguoshan` 另用 `ridge/water/petal/blossom`；只使用 CSS 颜色字符串 |
| `ambient` | 描述环境粒子/装饰的类型/数量（cap 建议 ≤ 24；性能预算）；不直接影响玩法 |
| `music` | 现有 5 声音阶音序器的参数；CH1-04 实现为按 `battle`/`boss` 分模式覆盖（`tempo/melody/bass`），未配置模式回退旧 `_patterns`；`menu` 不随主题替换以保持 V0.2 菜单曲 |
| 绘制函数 | 程序的 build/ambient/foreground 可在此对象或单独注册函数；必须按 [performance.md](performance.md) 的缓存规则，不逐帧建大画布 |

- 五章主题设计方向见 [../design/chapters.md](../design/chapters.md)（每个章节头部的“主题”），具体色值、粒子名在 M4–M8 对应任务卡中定稿并写回。
- CH2-04 `xianyue` 主题正式化：palette 冷青/月白（`skyTop '#081228'`/`skyBottom '#23465e'`/`ground '#162633'`/`accent '#cfe8f5'`/`ink '#07101c'`/`ridge`/`mist`/`star`/`pine`）+ `ambient {kind:'star', count:18}` + `music.battle`（tempo 96，16 旋律/4 低音）与 `music.boss`（tempo 126）；`music.menu` 未配置，按回退规则沿用 66 tempo 菜单曲；`Backdrop` 支持 `xianyue` 背景构建与动态星屑层。
- 主题校验：6 个主题存在；每章 `themeId` 有效；不存在外部资源 URL。

## 6. 设置（`zmxy.settings.v1`，沿用旧键并追加）

```json
{ "sound": true, "shake": true, "quality": "balanced", "hitstopScale": 1 }
```

| 字段 | 值域 | 默认 | 备注 |
| --- | --- | --- | --- |
| `sound` | boolean | true | V0.2 字段 |
| `shake` | boolean | 非 `prefers-reduced-motion` | V0.2 字段 |
| `quality` | `'high'｜'balanced'｜'low'` | `'balanced'` | 渲染分辨率/粒子系数（见 performance） |
| `hitstopScale` | `1｜0.5｜0` | `1` | 1=标准、0.5=减弱、0=关闭；乘到每个 hitstop 时长上 |

- 读取时缺字段补默认、非法值回默认；写入失败按现有逻辑提示；清进度不动设置。
- 若实现改用其他存储结构，必须兼容旧键读取，并在本文档记录迁移。

## 7. 进度（`zmxy.progress.v2`）

```json
{
  "version": 2,
  "lastHeroId": "xuanyuan",
  "lastStageId": "0-1",
  "stages": {
    "0-1": { "clears": 1, "bestGrade": "甲", "bestTime": 49.2, "bestCombo": 30 }
  }
}
```

| 字段 | 类型 | 约束 |
| --- | --- | --- |
| `version` | int | 必须 = 2；非 2 的未知/未来版本不读不覆盖（见 progression-save 5.2） |
| `lastHeroId` | string | 三 hero id 之一；非法回落 `xuanyuan` |
| `lastStageId` | string | 合法 stage id；非法/未知回落 `0-1` |
| `stages` | object | key 必须为合法 stage id；值见下表；未知 key 读入时丢弃 |
| `stages[id].clears` | int≥0 | 通关次数；只在胜利时 +1 |
| `stages[id].bestGrade` | `'甲'｜'乙'｜'丙'｜''` | 仅保留最高：甲>乙>丙>'' |
| `stages[id].bestTime` | number>0 或 null | 最小时间；首次写入 |
| `stages[id].bestCombo` | int≥0 | 最大连击 |

- 解锁**不存储**，由 `Z.STAGES` 顺序 + 前一关 `clears>0` 推导；`0-1` 恒解锁。
- 旧 `zmxy.records.v1` 的形状：`{clears, bestCombo, bestTime, bestGrade}`；迁移规则见 [../design/progression-save.md](../design/progression-save.md) 5.1。
- 所有值写入前过清洗器；`lastStageId` 即使指向未解锁关也只用于“回到上次”，UI 负责回退到可玩关（`Z.Storage#getResumeStage()` 已提供该回退）。显式存在 `version` 且 !== 2 的原始字符串不覆盖（未知/未来版本锁定，见 ADR-0010）；缺少 `version` 的对象按损坏 v2 清洗合法字段。
- SAVE-01/02 已在 `js/core.js` 的 `Z.Storage` 实现上述 v2 结构、清洗与读-合并-写；旧 `zmxy.records.v1` 只读迁移（有效 v2 存在时不读旧键；旧档损坏不写新键；clears=0 仍创建空 v2），`getRecords/submitWin/clearRecords` 保留兼容适配。SAVE-02 补齐未知版本锁定/损坏/原型键/清档/存储不可用/fuzz 与 `isProgressLocked()`/`getResumeStage()`；`tests/progression.mjs` 11 组。

## 8. 校验清单（`Z.validateContent()` 的 acceptance）

- **分阶段口径（DATA-01）**：默认 `Z.validateContent()` 校验当前已注册条目的字段/范围/唯一性/引用闭合；尚未注册的最终阵容只进入 `warnings`，供 M2 逐项迁移时 boot 仍可启动。`Z.validateContent({ full: true })` 才要求下面完整 3 英雄 / 6 章 / 15 关 / 6 主题 / 6 Boss、英雄美术与章节/关卡顺序，最终发布验收用 full 模式。M2 的 `tests/content.mjs` 覆盖默认与 full 缺阵容；见 [architecture.md](architecture.md) 第 4/8 节与 [DATA-01 材料](../process/materials/2026-12-26-DATA-01-registry.md)。
- [ ] `Z.HEROES` 恰有 3 个 id：`xuanyuan/wukong/bailong`；每个有 4 个 attackDef、skill、dodge、passive、stats；`duration/hit/cancel` 区间合法。
- [ ] `Z.CHAPTERS` 6 章，`order` 0..5；共 15 个 stage，id 全表唯一；每章 stage id 符合 `0-1/1-x/…` 编号表。
- [ ] 每章 `themeId` 在 `Z.THEMES`；6 个主题；每关 `waves` 非空、每波 `enemies` 非空、每个 `type` 有 def。
- [ ] 每个 enemy def 的 `classId` 有注册类，`artId` 有注册美术；Boss def 有阶段阈值/名称、poise>0、armor/boss 标记；普通小怪可被硬直（除非设计是精英）。
- [ ] 关卡顺序首项 `0-1`；新关 `kind`/波数符合设计（mob/elite=3、boss=1、trial=3）；`parTime>0`。
- [ ] 15 关链可推导解锁；`0-1` 无前置；其他每关都有前一关。
- [x] 保存/迁移 fuzz 测试（progression）通过：旧档、损坏、未知版本、未知 id、类型错误（SAVE-02：`tests/progression.mjs` 组 6 含 80 组 fuzz；材料见 [SAVE-02](../process/materials/2026-12-27-SAVE-02-storage-hardening.md)）。
- [ ] 注册表一旦有 errors：`main.boot()` 显示 `bootNotice` 且不创建 Game（不能半启动）。

## 9. 示例（最小可行数据依赖）

- `Z.CHAPTERS` 的序章：`themeId: 'prologue'`（旧落霞谷创作者），顺序 0；`0-1` 为 `kind:'trial'`、三波；`chiyan` def 按上表。
- `Z.CHAPTERS[1].stages[0]` = `1-1`（mob），波次见 chapters 4.2；`stages[1]` = `1-2`（boss），单波 `[{type:'juling', x:1118}]`；`parTime` 160。
- 典型 data-schema 断言：`Z.STAGES.length===15`、`Z.STAGES[1].id==='1-1'`、`Z.STAGE_BY_ID['1-2'].waves[0].enemies[0].type==='juling'`、`Z.ENEMY_DEFS.nezha.phaseThresholds` 为 `[0.65,0.30]`。


## 10. 大地图展示元数据（`Z.WORLD_CHAPTERS`，UI-MAP-01 引入 / UI-01 沿用）

> 只为地图展示层服务，**不是**目标内容 schema 的替代品。DATA-03 只迁入序章 `0-1`；六章旧志/地貌/人物与未注册章节的关卡名仍保留在 `js/worldmap.js` 的 `Z.WORLD_CHAPTERS`。UI-01 起章节/关卡/解锁/记录状态来自 `Z.CHAPTERS`/`Z.STAGES` + v2 进度；章节正式注册后优先用注册数据，展示元数据继续提供旧志/地貌/人物文案。

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `id` | string | 与第 1.1 节 Chapter id 一致：`prologue/huaguoshan/xianyue/tianting/lingshan/yuxugong` |
| `order` | int | 0..5，连续唯一，决定进度/节点顺序 |
| `numeral` / `kicker` / `name` | string | 地图印记用字（序/壹…）、章节副题、章名 |
| `x` / `y` | number | 节点中心在 1600×900 地图画布内的坐标；`tagLeft:true` 时标签向左 |
| `quote` | string | 浮窗诗句；锁定章节使用残言版 |
| `history` / `terrain` / `figures` | string | 解锁后三段情报，`figures` 允许 `<b>` 强调人名（常量，不接用户输入） |
| `stages` | `{id,name}[]` | 仅用于展示关卡名：序章 `0-1`；花果山 `1-1/1-2`；其余 `2-1..5-3`。没有波次/数值，不可当作 `Z.STAGE_BY_ID` 使用 |
| `lockHint` / `prevNote` | string | 未解锁浮窗的解锁条件/按钮下小字 |

- 状态推导（UI-01，v2）：注册章节的关卡解锁/记录来自 `storage.isStageUnlocked(id)` / `getStageRecord(id)`；章节解锁=任一关解锁（未注册章节=上一章末关 `clears>0`）；章节通关=末关 `clears>0`。当前只有序章 `0-1` 注册，解锁的第一章仍显示「试炼筹备中」并禁用；未注册章节关卡显示「待开放」不可进入，不伪造可玩关卡。
- 大地图角色卡读取 `Z.HEROES[game.heroId]`（启动时 UI 从进度 `lastHeroId` 同步）；动态简报读取 `stage.intro` 覆盖 `chapter.intro` + 波次 Boss + `Z.HEROES`；动态结算读取 `game.result` 的 `stageId/chapterId/heroId/nextStageId/unlocked*`，序章 0-1 保留 V0.2 标题/失败/提示文案兼容覆盖。详见 ADR-0011 与 [UI-01 材料](../process/materials/2026-12-27-UI-01-v2-map-intro-result.md)。

## 11. 变更记录

- 2026-12-25：初版（角色/章节/敌人/主题/设置/进度字段与校验清单）；由 [process/decisions.md](../process/decisions.md) ADR-0002/0004/0005 支持。
- 2026-12-26：补 §10 UI-MAP-01 临时展示数据（`Z.WORLD_CHAPTERS`、v1 只读解锁与筹备态边界）；目标 schema 未变。
- 2026-12-26：DATA-01 实现注册表/校验器；补充“默认校验已注册内容、full 模式要求完整阵容”的分阶段口径（ADR-0008）。
- 2026-12-26：DATA-02 实现 `js/content/heroes.js` 的 `xuanyuan`（stats/四段/技能/闪避/被动）；`Player` 读 `Z.HEROES[game.heroId]`；技能补 `cancelAt:0.56`/`slash:'skillArc'` 为 schema 字段、普攻补 `back:12`（均不改变 V0.2 行为）。
- 2026-12-26：DATA-03 实现序章 `chapters.js`/`enemies.js`/`themes.js` 与通用波次导演；`waves[].banner.duration`、`waves[].clearBanner` 为兼容 V0.2 文案新增的可选字段；Boss id 由 `boss` 规范为 `chiyan`。
- 2026-12-26：DATA-04 拆分 `BossEnemyBase` + `ChiyanBoss`；`chiyan` 的 `classId` 仍为 `chiyan`，数据 schema 不变，旧 `BossEnemy` 名称由 `ChiyanBoss` 取代（兼容别名暂留）。
- 2026-12-26：SAVE-01 实现 `Z.Storage` 进度 v2 结构与 API；设置 `quality/hitstopScale` 旧数据补默认；`Game.finish` 改调 `submitStageResult`。
- 2026-12-27：SAVE-02 明确存档边界口径（ADR-0010）：有效 v2 清洗；显式非 2 版本锁定不覆盖；缺失 version 按损坏 v2 清洗；无效 v2 回退可解析旧档；旧档损坏不写新键；清档删 progress/backup/records、保留 settings；`isProgressLocked()`/`getResumeStage()`；schema 字段本身未变。
- 2026-12-27：UI-01 大地图/动态简报/结算改读 v2 与 `Z.CHAPTERS`/`Z.STAGES`/`Z.HEROES`；`Z.WORLD_CHAPTERS` 保留为展示元数据（未注册章节旧志/地貌/人物与关卡名）；序章结算保留 V0.2 文案兼容；内容 schema 未变。
- 2026-12-28：CHAR-01 注册孙悟空/小白龙完整数据（stats/四段/技能/闪避/被动）；Hero 新增可选 `comboName` 展示字段；`HERO_HOOKS`/`HERO_ART` 分派与选人屏/HUD 框架接入；斗势/潮湿/龙鳞行为与悟空/小白龙美术仍待 CHAR-02~05。
- 2026-12-28：CHAR-02 注册 `HERO_HOOKS.wukong`（运行时状态 `stacks/stackTimer` 及起手快照字段，不进入内容数据 schema）；`hit` 运行时新增 `flat/stage/extraMul`，`Enemy.takeHit` 公式扩展 `flat/extraMul/wetMul`；Hero 内容字段不变。
- 2026-12-28：CHAR-03 注册 `HERO_ART.wukong`（`draw/portrait/card`），内容 Hero 字段不变；选人卡头像 canvas 与音频 `opts.heroId` 为运行时/表现层扩展，不改变数据 schema。
- 2026-12-29：CHAR-04 注册 `HERO_HOOKS.bailong`（运行时 `heroState.shield/shieldRecharge` 与 `Enemy.wetTime`，不进入内容数据 schema）；`hit.applyStatus` 与 `Enemy.moveSpeed` 为运行时字段；Hero/Enemy 内容字段不变。
- 2026-12-29：CHAR-05 注册 `HERO_ART.bailong`（`draw/portrait/card`），三英雄美术/头像/选人卡均已接入；Hero 内容字段不变。
- 2026-12-28：CH1-01 注册 `huaguoshan` 章节/`1-1`/`1-2`、`shijiahou/lingtaojing/juling` 数值与 `huaguoshan` 主题调色板占位；第一章敌人 `classId/artId` 暂映射序章类/美术（正式 AI/美术待 CH1-02/03），`Enemy.artId` 回退绘制。
- 2026-12-28：CH1-02 `shijiahou/lingtaojing` 的 `classId/artId` 去占位，注册专属行为类与 `ENEMY_ART`（`drawFull` + `telegraph`）；`peachPit` 弹道；schema 字段不变。
- 2026-12-28：CH1-03 `juling` 使用 `classId/artId='juling'`、`BossEnemyBase` 子类与 `BOSS_ART`（`drawFull` + `telegraph`）；Boss 可选 `phaseHints` 供通用阶段横幅；赤魇 `phaseHints` 保持旧文案。
- 2026-12-28：CH1-04 `huaguoshan` theme 增加 `palette.ridge/water/petal/blossom` 与 `music.battle`/`music.boss`（按 mode 覆盖）；`ambient.kind='petal'` 18 片；`Backdrop` 支持 `build(ctx, themeId)`，`Game.themeId` 切主题、`menu` 回退 prologue。
- 2026-12-29：CH2-01 注册 `xianyue` 章节/`2-1`~`2-3`、`sanxing_daotong/guanxing_linghe/zhendong_shishi/nezha` 数据与 `xianyue` 主题占位；四敌人 `classId/artId` 暂映射 `scout/archer/brute/chiyan`，主题未配置 `music`，背景/配乐回退序章；schema 字段不变；已推送 `origin/main` `a66c7d2`。
- 2026-12-29：CH2-02 `sanxing_daotong/guanxing_linghe/zhendong_shishi` 的 `classId/artId` 去占位并注册专属类/美术/预警；`nezha` 仍 `chiyan` 占位；新增运行时弹道 kind `starFeather`（不进入内容 schema，`Game._updateProjectiles`/`Renderer._drawProjectiles` 已接入）；Enemy 字段不变；已推送 `origin/main` `afe39c4`。
- 2026-12-30：CH2-03 `nezha` `classId/artId` 去占位；Boss 运行时新增 `fireZones[]`（由 `Game.step` 聚合到 `game.groundZones` 供渲染读取），弹道 `opts` 增加 `range/onceOnly`、运行时 `hitPlayer`；`Player.takeHit` 的 `opts` 增加 `zoneDamage`/`invulnDuration`（均为运行时接口，不改内容 Enemy/Hero schema）；已推送 `origin/main` `859f6e7`。
- 2026-12-30：CH2-04 `xianyue` theme 增加 `music.battle`（tempo 96）/`music.boss`（tempo 126）与正式 palette；`ambient.kind='star'` count 18 不变；schema 字段不变。
- 2026-12-31：STORY-01 合入最新主线，新增 §3.2 `DialogueDef`（`js/content/dialogues.js`，`Z.registerDialogue`/`Z.DIALOGUES`/`Z.DIALOGUE_BY_STAGE`；line/scene/chapter 三类 beat、speaker/shot/mood/fx 与校验口径）；`prologue-0-1` 绑定 `0-1`，战前 17 句/战后 19 句；`game.state` 增 `dialogue`，`game.storyRequest/cinematic` 为运行时只读状态（见 architecture §5.7、ADR-0014）。
- 2026-12-31：CH3-02 三敌人 `nantian_bing/yujian_xianguan/jinjia_tianjiang` 的 `classId/artId` 去占位并注册专属类/美术/预警；新增运行时弹道 kind `flyingSword`（`onceOnly:true`，不进入内容 schema，`spawnEnemyProjectile`/`_updateProjectiles`/`Renderer._drawProjectiles` 已接入）；`wanglingguan` 仍 `chiyan` 占位；Enemy 字段不变。
- 2026-12-31：CH3-01 注册 `tianting` 章节与 `3-1/3-2/3-3` 波次/文案、`nantian_bing/yujian_xianguan/jinjia_tianjiang/wanglingguan` 敌人数值/阶段与 `tianting` 主题占位（palette + `feather` 18）；四敌人 `classId/artId` 暂映射 `scout/archer/brute/chiyan`，`wanglingguan` phaseThresholds `[0.60,0.30]`/phaseNames 三阶段；schema 字段不变。
- 2026-12-31：CH2-05 仅新增第二章测试/性能夹具（`tests/chapter2-*.mjs`、`tests/perf.mjs` 的 `E-nezha` 场景），不改内容数据 schema、Enemy/Hero/Theme/Stage 字段；`E-nezha` 只设置运行时血量/位置/输入夹具。
