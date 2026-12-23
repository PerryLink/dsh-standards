# Compatum/1 vs. dsh-hcb 职责边界说明

> 状态：规范补充说明 · 2026-12-23 · 社区独立项目（非官方标准）

为避免将“包作者声明”与“社区聚合观测”混装在同一数据结构内，造成语义冲突或破坏性变更，`dsh-standards`（`Compatum/1`）与 `dsh-hcb`（`hcb.schema.json`）实行严格的两层物理隔离。

## 1. 声明层：`Compatum/1`（位于 `package.json#dsh.compatum`）

- **维护主体**：插件包作者在发包前填写并随包发布。
- **职责范围**：
  - 16 项闭集权限声明 `capabilities[]`（缺省即未知，空数组仍为 `WARN` 而非 `PASS`）；
  - 多宿主兼容要求 `requires`（已内置 `portable: "1.0"` 及 `dsh`、`node`、`platform`、`install`、`mcp`、`claude-code`、`codex`、`agent-plugins`、`agent-skills`、`transport`、`denies` 等字段，无需另设 `ext.dsh` 命名空间）；
  - 作者自附的 `evidence[]` 记录（失败记录同样是证据，不得静默删除）。
- **明确排除（Out of scope）**：
  - 不包含发包前无法自算的 `tarballSha256` 与 `purl`；
  - 不包含第三方静态/运行时观测（`observed`）；
  - 不包含聚合方治理/申诉状态（`dispute`）；
  - 不内嵌数字签名或 PKI 载荷（签名信封外挂处理）；
  - 不作安全审计、评分、排名或官方认证。

## 2. 聚合与证据层：`hcb.schema.json` v0.6（位于 `dsh-hcb`）

- **维护主体**：`dsh-hcb` 只读采集与复跑管线。
- **职责范围**：
  - 发布后计算的客观制品标识：`purl`、`tarballSha256`；
  - 多宿主版本兼容矩阵与独立复跑证据分级 `evidenceTier`（`ci_verified` | `self_attested` | `static_only` | `declared_only`）；
  - 纯机械、无主观定性的 `observed` 事实（仅记录 `hasPostinstall` 与静态 `staticImports` 模块列表，**不扫描、不判定“提示词注入”或安全等级**）；
  - 社区异步纠错状态 `dispute`（`none` | `open` | `resolved` + `issueUrl`）与外挂签名引用 `attestationRef`。

## 3. 消费原则

下游市场、目录或离线预检工具在同时读取两层数据时，必须遵循以下原则：
1. **声明不等于实测**：`Compatum/1` 仅代表作者自述，`ci_verified` 仅代表指定宿主版本下的可复跑事实；
2. **缺失不等于无风险**：`not-run`、`unknown` 与 `static_only` 必须如实呈现，严禁折算为 `PASS`；
3. **客观事实不等于安全背书**：两层数据均不构成安全审计、质量排名或官方认证。
