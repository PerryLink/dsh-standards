# 30 · DSH-CRAFT 工程工艺规范（v0.1-draft）

> **状态**：v0.1-draft，2026-11-30 · **性质**：与 `31-DSH-ENTRY` / `32-DSH-FLOW` / `33-DSH-BOOST` 正交的第四轨；不是官方标准、不是认证、不是安全审计。
> **机器注册表**：`spec/dsh-craft-checks.json`（schema `dsh-craft-checks/1`）· **静态检查器**：`bin/dsh-craft.mjs`（只读，`--format json|text|gap`）。
> **编号**：clause 从 `DSC-23` 起（`DSC-01…22` 已被 DS-C / security scope 占用）；检查项 `CR-01…CR-37`。

---

## 1. 为什么需要第四轨

31/32/33 回答的是「**采用深度**」：能不能装（ENTRY）、用起来顺不顺（FLOW）、有没有用好 Cordis（BOOST）。
它们**不回答**一个 177 仓家族每天都要面对的问题：**这个仓本身能不能被长期维护**——有没有 AGENTS.md、测试跑不跑覆盖率、文件是不是 1000 行、README 是否 5 语齐全、发布是否可复现、依赖是否自包含。

`dsh-context`（bowenliang123）的 `AGENTS.md` 把这类要求写成了单仓旗舰级纪律。DSH-CRAFT 把它抽象成**可分层、可检查、可渐进采用**的一轨，并接入现有工具链：

| 接入点 | 落在哪里 |
|---|---|
| 规范正文 | 本文 `30-DSH-CRAFT` |
| 条款/检查 ID | `CR-01…CR-37` ↔ `DSC-23…DSC-59`（`spec/dsh-craft-checks.json`） |
| 检查器 | `bin/dsh-craft.mjs`；后续并入 `40-checker` 的 CR 组与 `dsh-clinic` |
| 元数据 | 包 `dsh.standards.craft = { status: not-run, evidence: null }` 占位 |
| 评分 | `dsh-score` 第 6 维 `craft`（v0.1 权重 0，只展示） |
| 教学 | `dsh-plugin-guide/docs/craft.md` |
| 脚手架 | `perrylink-dsh-kit` 的 AGENTS 模板与批量迁移脚本 |

## 2. 适用边界（五个 tier）

| Tier | 定义 | 主要检查 |
|---|---|---|
| **U** universal | 非 UI、非规则引擎的插件 | CR-01…CR-17 |
| **UI** client/React | 有 dsh.client 或 exports[./client] | U + CR-18…CR-23 |
| **DOM** domain rule | 带 rules/ 或确定性报告契约 | U + CR-24…CR-29 |
| **INF** meta/infra | registry/catalog/portal/certification/guide/tooling | CR-01/04/05/06/07/12/15/16 + CR-30…CR-34 |
| **RET** retired/frozen | 退役/冻结 overlay | 只做安装安全、安全文档、名册一致：CR-04/15/16/35/36/37 |

**Overlay**：`active` / `frozen` / `retired` 可与任意 tier 叠加；RET 规则覆盖其余要求。

## 3. 诚实词汇

`pass` · `fail` · `warn` · `not-applicable` · `not-run`。
**`not-run` 永远不等于 pass。** 静态检查器不能证明运行时行为（构建产物、真实 boot、视觉布局）时必须写 `not-run`，不得推断为通过。

## 4. 检查清单（37 条）

完整字段见 `spec/dsh-craft-checks.json`；每条含 `id` / `dsc` / `tier[]` / `sev` / `title` / `evidence` / `effort`。

| 组 | ID | 要求（短） | 严重度 |
|---|---|---|---|
| 基础 | CR-01 | 每仓 AGENTS.md：≤200 行 / ≤12KB、只写稳定规则、命令真实可跑 | P1 |
| | CR-02 | README 语言族齐全（最低 zh+en；market-facing 5 语；旗舰可 8 语），命名统一 dot-form | P1 |
| | CR-03 | docs/ 只放 end-user 文档；social-preview 1280×640；README 图片用 raw URL | P2（旗舰 P1） |
| | CR-04 | manifest 完整：安装字段（name/version/license/engines.dsh/files[]/bundle patch）P0；展示字段（author/repository/icon）P1；bundle patch 仅当仓内含 cordis.patch.yml；icon 必须是包内相对路径、SVG/PNG/JPEG/WebP 且 ≤256 KiB、在 `files` 内 | P0/P1 |
| | CR-05 | scripts 契约：build/typecheck/test/lint/check/coverage；check 是唯一聚合门禁 | P0 |
| | CR-06 | CI 在 push+PR 跑同一个 check（权限最小化、并发控制） | P0 |
| | CR-07 | 覆盖率被测量 + floor 文件 + 只升不降 ratchet（分档阈值） | P1 |
| | CR-08 | 逻辑文件 ≤1000 行；生成数据/rules/fixtures/locale 豁免并声明 | P1 |
| | CR-09 | 代码/注释/日志/提交用英文；DOM tier 或 package.json 声明 `dsh.standard.domainContent:true` 的仓可保留领域中文 | P1 |
| | CR-10 | 临时文件只在 ./.tmp，已 gitignore，用后清理 | P2 |
| | CR-11 | locale/en.json + zh.json 只含 meta.title/meta.description；可选 meta.detail 必须是安全包内路径并指向 `.md`/`.markdown` 文件，文件存在；官方打包约定要求位于子目录且顶层目录在 `files` 中（CRAFT 按 P1 WARN；宿主运行时本身允许根级路径） | P0（缺失）/P1 |
| | CR-12 | 发布纪律：semver、CHANGELOG、tag=vX.Y.Z==package version、provenance、release notes | P1 |
| | CR-13 | 兼容声明：engines.dsh 与 peer 一致；UI/INF/旗舰有兼容矩阵文档 | P1 |
| 资源 | CR-14 | 所有注册/定时器/监听器有 disposer；缓存有界；长会话增长有上限 | P1 |
| 供应链 | CR-15 | 依赖自包含（无 file:/link:/workspace:/git 泄漏）；lockfile 一致；pack 含入口+patch+README+locale | P0 |
| | CR-16 | SECURITY.md 必填；读写用户数据/联网的仓加 PRIVACY.md；capabilities 诚实 | P1 |
| | CR-17 | git 纪律：一事一提交、英文、无混杂 diff（静态不可证，advisory） | P2 |
| UI | CR-18 | 用 container query / 面板宽度，不用 viewport media query；fold 不 crush；390px 无横向滚动 | P1 |
| | CR-19 | 全屏 overlay portal 到 document.body；containment 副作用有记录/测试 | P1 |
| | CR-20 | client bundle 纯净：react/react-dom/primitive 保持 external；禁止非白名单值导入；`dsh.client` 为对象（platform/inject/external/immediately）；识别 React 19 移除项（ReactDOM.render/findDOMNode/unmountComponentAtNode/react-dom test-utils/字符串 ref/legacy context/函数组件 defaultProps·propTypes） | P0 |
| | CR-21 | 能力走 optional seam：服务缺失时降级不抛错；每页最多挂载一次 | P1 |
| | CR-22 | UI 文案来自统一字典（en+zh）或 DSH client locale seam，JSX 无硬编码 | P1 |
| | CR-23 | 视觉证据：390px + 桌面、两种语言截图（docs/assets 或 PR 附件） | P2 |
| DOM | CR-24 | 规则以数据形式放在 rules/，加载时校验；引用必须逐字+文号+条号+出处 | P0 |
| | CR-25 | dsh.demo 元数据有效：sample/prompt/expect/screenshot/reads/writes/network/external | P1 |
| | CR-26 | 每条规则有配对 compliant/violating fixture；fixture 为合成数据 | P1 |
| | CR-27 | 措辞守卫：报告不下定性结论；带「仅提示差异」免责声明 | P0 |
| | CR-28 | src/shared kit 自包含复制，不跨仓 import；包可独立安装 | P0 |
| | CR-29 | pack 含 lib/ 入口 d.ts/patch/README/locale/rules(+samples) | P0 |
| INF | CR-30 | 名册/目录数据由唯一 SSOT 生成（perrylink-dsh-kit/data/family.json），禁止手写计数 | P0 |
| | CR-31 | parity 门禁：PLUGINS.md/installers/catalog 的数字与集合全部派生 | P0 |
| | CR-32 | 家族 CI 为一份 reusable workflow，各仓只引用不复制 | P1 |
| | CR-33 | catalog/certification/portal 数据按 schema 校验且与名册一致 | P1 |
| | CR-34 | 非插件仓不伪造 plugin manifest：private 或按非插件仓布局提供自己的 gate | P1 |
| RET | CR-35 | 退役：README 横幅 + npm deprecate（含 successor/说明）+ 名册 retired，不再发新功能 | P0 |
| | CR-36 | 冻结：明确「只修安全/破坏性 bug」声明 + 固定兼容线；不做无谓依赖升级 | P1 |
| | CR-37 | 名册/PLUGINS.md/catalog 状态一致；退役包从安装列表移除 | P1 |

## 5. 合规等级

| 等级 | 条件 |
|---|---|
| **C0** | 至少 1 个 P0 fail |
| **C1** | 0 P0；P1 未通过项都在 gap JSON 里有 owner + 日期 |
| **C2** | 0 P0 且 0 P1 |
| **C3** | C2 + 可选加分：纯核心 100% 覆盖 / >10k LOC 启用 CodeGraph / 8 语 / 完整兼容矩阵 |

## 6. 分档阈值（不照搬参考仓的 100% per-file）

| Tier | statements | branches | functions | 说明 |
|---|---:|---:|---:|---|
| 纯函数核心 | 90 | 85 | 90 | 可先 100%，但不强制 |
| UI / 插件胶水 | 70 | 60 | 70 | 以关键路径为准 |
| DOM 规则引擎 | 80 | 70 | 80 | 规则数据不计入 |
| INF 工具 | 80 | 70 | 80 | 解析/生成逻辑为核 |

首次落地允许 **baseline ratchet**：记录当前值作为 floor，只允许上升；禁止为了达标写空测试。

## 7. v0.1 实施范围（本文件同批交付）

1. 本规范 + `spec/dsh-craft-checks.json`（37 条机器注册表）。
2. `bin/dsh-craft.mjs`：单仓只读静态检查，覆盖可在不构建、不联网前提下判定的条目；其余输出 `not-run` 并给出原因。
3. 后续（v0.2）：并入 `40-checker` 的 CR 组 / `dsh-clinic --scope craft`；`dsh-score` 增加 craft 维；`perrylink-dsh-kit` 批量迁移。

## 8. 与参考标准（dsh-context/AGENTS.md）的差异

| 参考要求 | 本规范 |
|---|---|
| 100% per-file coverage | 分档阈值 + baseline ratchet |
| 源码/测试零注释 | 只禁复述式注释与注释掉的代码 |
| 8 语言全覆盖 | 分档：zh+en 必填，market-facing 5 语，旗舰可 8 语 |
| 必须本地全量 dsh clone | 以已发布版本 + engines/peer 契约为准 |
| CodeGraph 必用 | >10k LOC 可选 |
| husky pre-commit | 纯 Node check + CI + prepublishOnly |

## 9. 变更记录

| 版本 | 日期 | 变更 |
|---|---|---|
| v0.1-draft | 2026-11-30 | 初版：37 条、五 tier、C0–C3、静态检查器 |
