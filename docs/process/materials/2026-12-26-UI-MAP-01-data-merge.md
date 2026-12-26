# UI-MAP-01 · 合并 origin/main（DATA-01/02）与推送验收材料

- 日期：2026-12-26
- 任务：UI-MAP-01 合并收口（同时保留 DATA-01/02）
- 分支：`feat/UI-MAP-01-world-map` → 合入并推送 `origin/main`
- 合并前：本地 `99bcd56`；远端 `origin/main` = `49613b6`（DATA-01 `68a7ffd`、DATA-02 `5fc0f23` 及文档提交）
- 合并提交 / 推送：`e07eb36`（`merge(UI-MAP-01): 合并 origin/main 的 DATA-01/02 并保留大地图`）→ `origin/main`（2026-12-26 已推送）
- 环境：macOS + Chrome 159.0.8154.113 headless；`file://` 直开；所有测试通过 `TMPDIR="$PWD/.tmp"` 将 Chrome 临时 profile 放在仓库 `.tmp/`

## 冲突文件与处理

Git 报 10 个冲突文件，全部为文档或脚本入口；DATA-01/02 的运行时文件 `js/content/*`、`js/player.js`、`js/game.js` 与 UI-MAP-01 的 `js/worldmap*.js` 为双方新增/不同文件，无代码冲突。

| 文件 | 处理 |
| --- | --- |
| `package.json` | 同时保留 `test:content`（DATA-01）与 `test:worldmap`（UI-MAP-01）；`test:all` 按 UI-MAP-01 切片包含 worldmap + mobile + playthrough，`test:content` 仍按 DATA-01 计划独立（QLT-01 再纳入） |
| `AGENTS.md` | 保留远端新增的“提交/推送前同步 origin/main”硬性规则；状态改为 DATA-01/02 + UI-MAP-01 完成、下一步 DATA-03 |
| `index.html`、`js/main.js`（自动合并） | 保留 content/registry、content/heroes 与 worldmap-art/worldmap 脚本；启动先做内容校验，再检查 Z.WorldMap；无重复 id/script |
| `tests/mobile.mjs`（自动合并） | 保留 DATA-02 的 waitForFunction 稳定等待 + UI-MAP-01 的地图进入战斗流程/跳跃隔离；实际回归通过 |
| `docs/process/decisions.md` | 远端 DATA-01 的 ADR-0008 保留；本地地图 ADR 从重复的 ADR-0008 重编号为 **ADR-0009**，并同步更新其引用 |
| `docs/plans/status.md`、`docs/plans/v1.0-master-plan.md`、`docs/README.md`、`README.md` | 合并两边进度/说明/测试记录：DATA-01/02 + UI-MAP-01 均完成，下一步 DATA-03；UI-01 仍 todo；M1 数据保留 |
| `docs/tech/architecture.md`、`docs/tech/data-schema.md`、`docs/tech/testing.md` | 两边新增章节与记录都保留；architecture 启动顺序更新为 core → content/registry → content/heroes → … → game → worldmap-art → worldmap → ui → main；测试口径合并 content/worldmap |
| `docs/process/development-log.md` | 两侧日志均保留，按最新在前重排：DATA-02、DATA-01、UI-MAP-01、PERF-06…；本轮新增合并记录置顶 |

其它：`index.html` 脚本标签缩进统一（无语义变化）；两端新增的 docs/process/materials 文件均保留；无任何冲突标记残留。

## 验证（合并后的最终回归）

命令：`npm run test:content`、`npm run test:all`（`TMPDIR="$PWD/.tmp"`）。原始输出：[data-merge-test-output.txt](2026-12-26-UI-MAP-01-data-merge-test-output.txt)。

| 套件 | 结果 |
| --- | --- |
| 内容校验（DATA-01/02，独立） | **6 / 6 通过** |
| 桌面 smoke（经地图导航的旧断言） | **19 / 19 通过** |
| 大地图 worldmap | **6 / 6 通过** |
| 手机 mobile（真实 CDP 触控） | **6 / 6 通过** |
| 输入闭环 playthrough | **1 / 1 通过**：49.3s、甲、最高连击 27、承伤 0、命中 63、技能 8、拾取 3 |

`node --check` 全 JS/测试通过；合并后 `git diff --check` 无空白错误；`grep` 无冲突标记残留；链接检查无坏链（见日志）。

## 结论与后续

- 冲突已解决，双方功能与记录均保留；旧断言未删改，DATA-02 玄猿数值/时序与 UI-MAP-01 地图测试均通过。
- UI-MAP-01 仍是只读 v1 的展示层先行切片，UI-01 仍 todo；下一步按 status 做 **DATA-03 章节/关卡/波次数据**，之后再由 UI-01 把地图切到 v2/注册表。
- 真机触控未验收沿用既有风险；无新增运行时依赖、无外部资源、无热路径性能改动。
