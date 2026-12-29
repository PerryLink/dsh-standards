<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-standards-hero-zh-dark.webp">
  <img src="docs/assets/dsh-standards-hero-zh-light.webp" width="100%" alt="dsh-standards：DSC-01…13 靜態檢查 + L1–L3 執行階段，報告可重現">
</picture>

# dsh-standards

**把 DSH 外掛的相容性、可用性與提效證據一次查清楚——靜態不冒充執行階段，`not-run` 不算 PASS。**

三層採用深度（ENTRY 入門 / FLOW 順暢 / BOOST 加速）的執行總部：檢查器、等級稽核與規範正文都在這個倉；散文指南在 [dsh-plugin-guide](https://github.com/PerryLink/dsh-plugin-guide)，底層條款正文在 [dsh-plugin-spec](https://github.com/PerryLink/dsh-plugin-spec)。

[安裝](#三步上手) · [設定](#設定) · [FAQ](#faq) · [简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [हिन्दी](README.hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0%20%2B%20CC--BY--4.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![npm](https://img.shields.io/npm/v/dsh-standards?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-standards)
[![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](#三步上手)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-standards?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-standards/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-standards?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-standards)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-standards)

```sh
npm i -g dsh-standards                                        # 全域：dsh-standards + dsh-levels + dsh-craft
npx dsh-standards check <plugin-dir>                          # 安全預設：靜態檢查，不執行外掛程式碼
npx -p dsh-standards dsh-craft <repo-dir>                     # DSH-CRAFT 靜態工程工藝檢查
```

</div>

<sub>社群專案，與 DeepSeek 官方無關：非官方、非認證、非安全稽核，不代表官方背書。`DeepSeek Harness` 是 DeepSeek 的商標，本專案只使用 `DSH` 縮寫。唯一倉庫：<https://github.com/PerryLink/dsh-standards>（Gitee 為鏡像）。</sub>

<!-- automd:npm-downloads -->
> npm 累計下載量：**8,932**（2026-10-31 至 2026-12-21，[官方 API 核驗](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-standards)；npm 官方口徑，含 CI/鏡像/爬蟲）
<!-- /automd:npm-downloads -->

## 它是什麼

這個倉不寫外掛。它給外掛定尺規，然後替你去量。

DSH 外掛的採用深度分三層，每層一個問題、一套證據狀態，**不合併成一個分數**；另有一條與三層正交的 **DSH-CRAFT** 工程工藝 track（不是第四層採用深度）：

| 層 | 規範/實踐 | 回答什麼問題 | 目前狀態 |
|---|---|---|---|
| 1 | **DSH-ENTRY 入門規範** | 現有外掛能否不改程式碼就被識別、安裝、啟動？ | 18/18 `recognized`；0.3.0-rc.3 base-only 10/18 verified（2 clean + 8 gate-reject）；7 個 base partial 在真實 web profile 7/7 verified（4 clean + 3 gate-reject，其中 3 列用 exact-version exemption）；合併 17 executed 全部 target rows active（6 clean + 11 gate-reject）；client 執行階段未在 rc.3 重跑；18/18 clean 未達成 |
| 2 | **DSH-FLOW 順暢規範** | 使用者能否安裝、設定、使用、恢復、升級、解除安裝而不出意外？ | draft；fixture 上 J1/J2/J4/J6 **12 PASS**；J3/J7 fixture runtime；J5/J8 static preflight；10 個真實套件 **78 PASS / 4 FAIL / 2 blocked / 66 not-run** |
| 3 | **DSH-BOOST 加速實踐** | 外掛是否用 Cordis 原語（effect、inject、volatile、事件、seam、job、有界並行）讓開發和使用可測量地更省？ | draft；LEV-1–8 **8/8 measured**（loader / context / provider-capture / synthetic timer；非生產基線） |
| 4 | **DSH-CRAFT 工程工藝規範**（正交 track） | 這個倉/套件本身能否長期維護（AGENTS、測試、覆蓋率、發布、依賴自包含、UI 工藝等）？ | v0.1-draft；CR-01–CR-37、5 個 tier；`bin/dsh-craft.mjs` 靜態檢查，執行類項 `not-run` |

**Compatum/1 (draft)** —— 面向外掛清單的相容性 / 能力 / 證據 profile（`capabilities[]` / `requires` / `evidence[]`），非官方標準。文本見 [docs/COMPATUM.md](docs/COMPATUM.md)，JSON Schema 見 [spec/compatum.schema.json](spec/compatum.schema.json)，範例見 [examples/compatum/](examples/compatum/)，校驗器見 [spec/compatum-validate.mjs](spec/compatum-validate.mjs)，公開 RFC 見 [issue](https://github.com/PerryLink/dsh-standards/issues)。

### 1.8.0 新能力（2026-12-16）

- **目前基線**：DSH `0.3.0-rc.3`（tag `181d6850`）/ vendored Cordis `4.2.1`（上游 `4.0.0-rc.12`）/ Node `^24.22.3 || >=26.13.1`。0.3.0-rc.3 的 ENTRY base-only 已本地重跑（10 verified / 7 partial / 1 external error）；7 個 base partial 在真實 web profile 驗證（合併 17 executed：6 clean + 11 gate-reject）；BOOST LEV-1/2/4/5/8 已重跑（LEV-4 refuted）；FLOW 已重跑部分樣本（見 `40-checker/results/flow/real-0.3.0-rc.3/`，未完成的列不寫成 pass）；sample20/60 未重跑。舊數字按日期標註。
- **`dsh-standards compat <dir>`**：列出 `engines.dsh`/DSH peer 範圍放行的已發行宿主，並把 package-declared evidence 與放行分開。`<0.3.0` 會放行 `0.3.0-rc.*`；只支援 0.2 線要寫 `<0.3.0-0`。資料來源是 `spec/releases.json`（27 個 0.2/0.3 版本，含首見 tag/commit/Cordis/Node）。
- **`dsh-standards compat --target-host <v>` / `profile` / `preset` / `skill`**：`target-host` 把放行判斷對準一個目標版本（可不在 releases 表內）；`profile` 做 profile/bundle 結構靜態預檢（`profile-conformance/1`，宿主組合仍是 `not-run`）；`preset` 檢查 `@deepseek-ai/dsh-agent-preset` 的 `config.id`/`plugins`（`preset-shape/1`）；`skill` 檢查頂層 skill 的 frontmatter/name/invocation（`skill-shape/1`）。見 `docs/artifacts.md`。
- **`dsh-standards readiness <dir>`**：把 `spec/upgrade-queue.json` 的版本佇列、範圍放行、package-declared evidence 與遷移掃描合成 `upgrade-readiness/1`；區分 `admitted-unverified` / `admitted-with-evidence` / `not-admitted`。**仍然不是 runtime 結論**。
- **`dsh-standards mcp <bundle>` / `tool <plugin>`**：`mcp` 檢查 `@deepseek-ai/dsh-mcp-client` 的 `serverName`/`transport`/`command`/`url`、重複與內嵌憑證；`tool` 檢查 `ctx.tools.register`/`defineTool`/`ctx.commands.register` 的可見欄位與能力聲明。兩者都是靜態形狀，不連線 MCP、不執行工具。
- **`dsh-standards migrate <dir>`**：按首見 tag 掃描已移除/棄用的 API 與套件名（advisory，不替代 `check`）；語料在 `spec/deprecations.json`。
- **DSH-CRAFT 隨 1.8.0 發布**：`dsh-craft` bin、37 條 CR 檢查（v0.1 draft）。manifest 裡的 `dsh.client` 形狀檢查升級為 0.3.0 物件語意（platform/inject/external/immediately、self-external、React 19 peer）。
- **指南目錄名不是落地版本**：例如 CUA bundle 退役指南在 `v0.3.0-rc.1/`，首次落地是 `0.3.0-rc.2`；0.3.0-rc.3 的 3 條新指南都掛在 `v0.3.0-rc.2/`。首見版本以 tag 原始碼為準。0.3.0-rc.3 的服務級分類見 `spec/capability-watchlist.json`，首見變更見 `docs/what-changed-0.3.0-rc.3.md`。

### 上游與使用（事實，2026-11）

- **dsh-plugin-hub** —— 版本感知的 npm 中繼資料校驗已合入 main（[`4f3a560`](https://github.com/dshplugin/dsh-plugin-hub/commit/4f3a560)，2026-11-09）。範圍僅安裝側的 npm 中繼資料（套件/版本存在性、`repository` 回鏈）；不執行 ENTRY，也不構成對任何外掛的背書。
- **使用量**（npm registry，2026-11）：`dsh-plugin-guide` ≈12.6k/月、`dsh-standards` ≈4.4k/月、`dsh-plugin-start` ≈1.65k/月。下載量不是獨立使用者數，也不構成排名、認證或安全結論。
- **工具鏈**：`dsh-plugin-guide`（指南 / skill）、`dsh-plugin-start`（產生器，產物自帶檢查與 advisory CI）、`dsh-check-action`（唯讀 ENTRY 的 Action）、`dsh-plugin-spec`（條款原文）、`dsh-primer`（舊版開發 skill / CLI）。

倉裡就三樣東西：`40-checker/`（DS-C 一致性檢查器與全部證據腳本）、`bin/`（公開入口 `dsh-standards`、`dsh-levels` 與 `dsh-craft`），以及 `spec/` 與 `30`–`35` 號規範正文。工具唯讀目標套件，不改被檢對象；結論只認證據，`not-run`、`NA`、`static` 都不會被寫成 PASS。`dsh-craft <repo>` 是 DSH-CRAFT 的靜態檢查入口（`dsh-craft/1`；v0.1 draft）。

npm 上的舊佔位 `dsh-standards@0.0.3` 只是名字預留，這條 1.x 線取代了它（目前 `1.9.0`）；兩個 bin 分別叫 `dsh-standards` 與 `dsh-levels`。

錨點不是硬編碼的通行證：`repo` / `commit` / `cordis` 記在報告裡，`dsh` 由 `--host-version`、`DSH_HOST_VERSION` 或顯式 `--allow-host-probe` 解析；都沒有時報告寫「host 版本未知」，並標 `source=default, suspect=true`。換一次版本就是另一把尺規，舊報告不能直接當新版本的證據。

### 目前硬數據

> 以下 0.2.2-rc.3 數字是 2026-11-14 的歷史證據；`0.3.0-rc.3` 的 ENTRY 證據見 [`fullbase-0.3.0-rc.3/REPORT.md`](40-checker/results/entry/18/fullbase-0.3.0-rc.3/REPORT.md)（base-only **10 verified / 7 partial / 1 external error**；7 個 base partial 在 `realweb-0.3.0-rc.3/` 真實 web profile **7/7 verified**；合併 17 executed 全部 target-row active）。BOOST 見 `boost-0.3.0-rc.3/`。不能把這些舊 0.2.2 數字當成目前版本的結論。

- 0.3.0-rc.3 ENTRY（2026-12-17，本地）：base-only **10/18 verified、7 partial、1 external fixture error**（2 clean + 8 gate-reject；compatibility **11 reject / 6 admit**）；7 個 base partial 在真實 web profile **7/7 verified**（4 clean + 3 gate-reject）；合併 17 executed 全部 target rows active（**6 clean + 11 gate-reject**）；不是 18/18 clean 或 0.3.0 支援結論。
- 0.3.0-rc.3 BOOST（2026-12-17）：LEV-1/2/4/5/8 measured；LEV-1/2/5/8 supported，**LEV-4 refuted**（Cordis 4.2.1 的 `emit` 在監聽器拋錯後仍呼叫後續監聽器）；LEV-3/6/7 未重跑。
- 18 套件 entry static：**18/18 recognized，0 clean**；
- 18 套件 DS-C static：**0 PASS / 9 WARN / 9 FAIL**；
- 18 套件 base-only runtime：**18/18 有原始 JSON；10/18 G3 verified，8 partial，0 error**；host gate 後 **8 clean + 2 reject + 8 partial**；
- client runtime：**15/15 `client-module-loaded`**（真實 Chromium）；web-app **4/4 loaded**；
- 不可用：**0 plugin code FAIL；2 host-gate reject（telemetry/verification）**；
- 檢查器自測：**`npm test` 全綠**（本地 Node 24；含安全預設、host 三態、治理、DCO、評價記錄、聲明、驗真、鏈、漂移測試）；
- J1：**6 PASS + 1 WARN**；LEV-3：volatile **0/20** vs control **20/20** remount；LEV-6：穩定 prefix **100%** vs 易變 **0%**；LEV-7：**8.24×**（合成，非生產基線）。

這些數字是自評與倉內證據鏈的輸出，不是第三方複核結論——報告裡的 `notClaimed` 欄位會把「官方標準、認證、安全稽核、排名、生產基線」逐條列出來。

<details>
<summary>文件地圖：新工作階段從這裡進（51 篇規範 / 研究 / 畫像 / 溝通包）</summary>

- [START-HERE](START-HERE.md) — 新工作階段先讀的一頁入口
- [51-新会话操作手册](51-新会话操作手册.md) — 倉庫地圖、命令、權限、常見坑
- [00-索引](00-索引.md) — 全包路由
- [31-DSH-ENTRY 入门规范](31-DSH-ENTRY入门规范.md) — 內部條款
- [99-DSH-ENTRY 兼容性画像（对外版）](99-DSH-ENTRY兼容性画像-对外版.md) — 4–6 頁對外版
- [32-DSH-FLOW 顺畅规范](32-DSH-FLOW顺畅规范.md) — J1–J8
- [33-DSH-BOOST 加速实践](33-DSH-BOOST加速实践.md) — 8 條 LEV
- [34-三层分级模型（GB/GB-T/GB-Z 类比）](34-三层分级模型-GB-GBT-GBZ类比.md) — 為什麼是三層、怎麼讀
- [35-三层开发建议与验收清单](35-三层开发建议与验收清单.md) — 作者最短路徑 / 評審清單
- [docs/coverage.md](docs/coverage.md) — 14 項檢查：預設查什麼、不查什麼、怎麼開啟
- [36-插件全生命周期与工具链](36-插件全生命周期与工具链.md) — 從鷹架到退役
- [37-PerryLink 插件生态三层对照](37-PerryLink插件生态-三层对照与升级清单.md) — 我的倉怎麼升級
- [38-三层标准 RFC](38-RFC-三层标准-待商议问题.md) — 內測群商議的 8 個問題
- [39-五工具定位与贡献](39-五工具定位与贡献.md) — guide/doctor/cert/portal/catalog 的角色
- [40-五工具全面转向方案](40-五工具全面转向方案.md) — 以三層為主軸的遷移計畫
- [42-标准体系缺口](42-标准体系缺口-认证检验认可.md) — 認證/檢驗/認可/監督還差什麼
- [43-缺口总账与 AI 可执行方案](43-缺口总账与AI可执行方案.md) — 全部缺口、AI/Human/模板/刪除裁決、90 天 P0–P3
- [44-角色治理与贡献机制](44-角色治理与贡献机制.md) — 角色階梯、DCO+DCT（CLA 式）、COI、申訴、AI 職員
- [45-三用途落地](45-三用途落地-官方市场开发者.md) — 官方前沿探索 / 市場參考 / 開發者指南
- [P0-P2 执行状态](P0-P2-STATUS.md) — 逐項 DONE / PARTIAL / REPLACED
- [46-剩余事项与执行建议](46-剩余事项与执行建议.md) — 還差什麼、先做什麼、什麼不做
- [47-配套插件发布记录](47-配套插件发布记录-2026-11-02.md) — guide/doctor/kit/upgrade/cert-mcp 的 npm + Release
- [48-配套包命名研究](48-配套包命名研究-2026-11-02.md) — `dsh-*` 佔用情況與命名備選
- [49-配套包改名迁移记录](49-配套包改名迁移记录-2026-11-02.md) — clinic / scaffold / primer / codemod 的新舊倉映射、指標與 deprecate
- [50-新会话交接提示词](50-新会话交接提示词.md) — 無上下文新工作階段的啟動提示詞
- [scheme/](scheme/SCHEME-v1.md) — A–E / A–D 評價方案與 rubric
- [evidence/](evidence/README.md) — 追加式證據鏈與複跑說明
- [97-采纳可行性评估](97-采纳可行性评估.md) — 官方路徑、缺口、90 天
- [98-内测群与官方沟通包](98-内测群与官方沟通包.md) — 對外話術

</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-standards-flow-v4-dark.svg">
  <img src="docs/assets/dsh-standards-flow-v4-light.svg" width="100%" alt="dsh-standards 流程：外掛目錄 → DSC-01…13 靜態 → L1–L3 執行階段 → 報告 → dsh-levels">
</picture>

## 三步上手


![dsh-standards 真實終端機執行](docs/assets/dsh-standards-demo.gif)

*本倉庫真實執行的動圖回放（2026-11-21）。*

**1. 安裝**（二選一，Node 需 `^24.22.3 || >=26.13.1`）：

```sh
# npm 全域安裝：之後 dsh-standards、dsh-levels 與 dsh-craft 都在 PATH 上
npm i -g dsh-standards
# 或者完全不裝，直接用 npx 跑
npx dsh-standards --version
npx -p dsh-standards dsh-levels --help
```

沒有建置步驟：`bin/` 與 `40-checker/` 就是發布產物。npx 第二個命令要寫成 `-p dsh-standards`，因為 npm 上的 `dsh-levels` 與 `dsh-plugin-verify` 這兩個裸名屬於其他專案。

**2. 跑一次檢查**（目標是一個含 `package.json` 的套件目錄）：

```sh
# 作者入口（推薦）：預設 --entry-claim static --no-exec，不執行外掛程式碼
dsh-standards check ./my-plugin

# 入門相容性：靜態識別，不聲明執行階段證據
dsh-standards ./my-plugin --scope entry --entry-claim static

# DS-C 全量（預設 ds-c）：JSON / SARIF 2.1.0 報告
dsh-standards ./my-plugin --format json --out report.json
dsh-standards ./my-plugin --format sarif --out report.sarif

# 三層自檢：ENTRY 自動跑；FLOW / BOOST 沒證據檔案就如實記 not-run / not-measured
dsh-levels ./my-plugin --format json --out audit.json

# 範圍 × 已發行宿主 × 聲明證據（不安裝宿主、不執行外掛）
dsh-standards compat ./my-plugin --json

# 升級就緒度：升級佇列 × 範圍放行 × 證據 × 遷移掃描（靜態）
dsh-standards readiness ./my-plugin --target-host 0.3.0-rc.3

# 已移除/棄用 API 與套件名的遷移提示（advisory）
dsh-standards migrate ./my-plugin

# 0.3.0 工件靜態預檢：profile / agent preset / skill（都不啟動宿主）
dsh-standards profile ~/.dsh/profiles/demo --target-host 0.3.0-rc.3
dsh-standards preset ./my-bundle
dsh-standards skill ./my-package/skills

# MCP 設定型 bundle / 工具與命令註冊形狀（靜態，不連線/不執行）
dsh-standards mcp ./my-mcp-bundle
dsh-standards tool ./my-plugin
```

`check` 是面向作者的安全入口：**預設 `--entry-claim static --no-exec`，不執行外掛程式碼**；Markdown 報告頂部會寫明「本次未執行外掛程式碼」。要跑 L1–L3，必須顯式給 `--runtime <cordis lib/index.js>`（bundle 用 `--host`）或 `--entry-claim runtime`，否則執行階段項一律記 `not-run`，絕不寫成 PASS。它也不會無條件執行 PATH 裡的 `dsh`：anchor 依序取 `--host-version`、`$DSH_HOST_VERSION`，再次才是顯式 `--allow-host-probe`；三者都沒有時報告寫「host 版本未知」，並標 `source=default, suspect=true`。

**3. 看結論**——先看 exit code，再看 `status`：

```text
0  completed, no FAIL (PASS or WARN; WARN does not claim a clean PASS)
1  completed, at least one FAIL
2  incomplete: a mandatory check did not run, or the checker itself failed
3  usage error
```

本倉 fixture 上的真實輸出（縮略）：

```text
scope=entry profile=package status=pass exit=0
level: DSH-ENTRY recognized
DSC-01  PASS  C-1    L0
DSC-14  NA    C-14   L1     entry static claim: no runtime evidence
coverage: mandatory=5 pass=5 warn=0 fail=0 na=0 notRun=0
```

`dsh-levels` 在同一個 fixture 上給出三層狀態：`entry.state=recognized`、`flow.state=not-run`、`boost.state=not-measured`，並附三條 `nextActions` 告訴你下一步該補什麼證據。

## 核心能力

- **靜態面（L0）**：不執行目標程式碼，唯讀 manifest、入口、patch 與原始碼，判 `DSC-01`–`DSC-03`、`DSC-10`–`DSC-13`。
- **執行階段面（L1–L3）**：在**隔離子程序**裡把套件裝載到 Cordis 執行階段，看它是否 ACTIVE、聲明的 `provide` 是否真註冊、effect 是否成拓樸、解除安裝是否歸零、restart 是否冪等；逾時硬殺，被殺記 `not-run`，絕不記 PASS。
- **報告面**：`text` / `json` / `sarif`（SARIF 2.1.0，可進 GitHub code scanning）；報告帶 `anchor`（harness commit、dsh、cordis 版本），換一次版本就是另一把尺規。
- **三層稽核**：`dsh-levels` 把 ENTRY 的檢查器結論映射成證據狀態，並對 FLOW 的 J1–J8、BOOST 的 LEV-1–8 唯讀證據檔案——沒有證據就報 `not-run` / `not-measured`。
- **唯讀**：不修改被檢套件、不往目標目錄寫檔案；報告只走 stdout 或 `--out` 指定的路徑。

### 檢查項

| ID | 條款 | 層 | 說明 |
|---|---|---|---|
| `DSC-01` | C-1 | L0 | `manifest`、`name`、`version`、`license`、入口、`dsh.bundle.patch`、匯出形態 |
| `DSC-02` | C-2 | L0 | `engines.dsh` 或 `@deepseek-ai/dsh*` peer，被 runtime 滿足 |
| `DSC-03` | C-3 | L0 | 安裝 spec、市場索引條目、供應鏈固定性 |
| `DSC-04` | C-4 | L1 | 裝載到 ACTIVE |
| `DSC-05` | C-5 | L1 | 聲明的 `provide` 真實註冊 |
| `DSC-06` | C-6 | L1+L2 | effect 拓樸、私有註冊面 |
| `DSC-07` | C-7 | L2 | 解除安裝後 effect / store / registry 歸零 |
| `DSC-08` | C-8 | L3 | restart 冪等 + 冷重啟 |
| `DSC-09` | C-9 | L1 | 聲明 vs 實測交叉 |
| `DSC-10` | C-10 | L0 | import 期副作用（advisory，不 FAIL） |
| `DSC-11` | C-11 | L0 | `dsh.capabilities` + 高訊號觸發 |
| `DSC-12` | C-12 | L0 | 憑證 backing file、`listRecords`、全域 seam；並讀取 `dsh.commitments` 與 `dsh.disclosure` 的形狀 |
| `DSC-13` | C-13 | L0 | `dsh.labels`、`upstream`、禁用語標籤 |

`--scope mvp` 只落到 8 個 ID（`DSC-03/10/11/12/13` 不在 MVP），結論寫 `subset: "MVP-13"`、`level: null`——**不是** DS-C 通過。

### 什麼時候用哪個工具

| 階段 | 命令 | 工具 | 產出 |
|---|---|---|---|
| 開始 | `dsh-dev new` / `dsh-start new` | dsh-plugin-start | 可安裝骨架 |
| 靜態預檢 | `dsh-dev check` / `dsh-ready` | dsh-plugin-ready | static report（host `not-run`） |
| 宿主契約 | `dsh-clinic --only R,K,X` | dsh-plugin-doctor/clinic | 宿主契約 |
| 隔離安裝 | `dsh-test-drive` | dsh-test-drive | C3 證據 |
| 市場提交 | `entry-validate --host-evidence` | 本倉 `40-checker` | C1–C8 + C3 |
| 工具管理 | `dsh-tools list/doctor/install` | dsh-plugin-tools | 版本 / 安裝指引 |

完整旅程見 [docs/DEVELOPER-JOURNEY.md](docs/DEVELOPER-JOURNEY.md)，工具家族見 [dsh-plugin-devtools-archive](https://github.com/PerryLink/dsh-plugin-devtools-archive)，舊名專案見 [RENAMES.md](RENAMES.md)。

## 設定

沒有設定檔——全部可調項就是命令列參數。三個入口各一套：`dsh-standards check <package-dir>` 是作者安全入口（預設靜態、不執行外掛程式碼），`dsh-standards <package-dir>` 是向後相容的裸檢查器（不附加安全預設，`--help` 印出完整用法），`dsh-levels <package-dir>` 轉發給三層稽核。下表預設值指 `check`；裸檢查器的 `--entry-claim` / `--no-exec` 預設仍是 `runtime` / `false`。

最常用的 10 個：

| 參數 | 預設值 | 含義 |
|---|---|---|
| `<package-dir>` | `.` | 目標套件目錄，必須含 `package.json`；tarball 不在支援範圍 |
| `--scope` | `ds-c` | `mvp` = 8 個 MVP ID；`ds-c` = 全量聲明；`entry` = 相容性門 |
| `--format` | `text` | `text` / `json` / `sarif`（SARIF 2.1.0） |
| `--entry-claim` | `static`（`check`；裸檢查器 `runtime`） | `runtime` 需 DSC-14 執行階段證據；`static` 只聲明結構識別 |
| `--host` | — | app-boot 的 `lib/index.js`；bundle 的 G0–G3 冒煙必需，也視為執行 opt-in |
| `--profile` | `package` | `package` / `listing` / `both`；給了 `--market-index` 時預設 `listing` |
| `--no-exec` | `true`（`check`；裸檢查器 `false`） | 跳過 L1–L3，記 `not-run`（絕不記 PASS） |
| `--host-version` | `$DSH_HOST_VERSION` | `check` 專用的宿主 dsh 版本；不執行任何 `dsh` |
| `--allow-host-probe` | `false` | 顯式允許 `check` 解析 `dsh` 的 JS 入口並 `node ... --version` 探測 |
| `--out` | — | 報告寫入檔案；不給就印 stdout |

<details>
<summary>完整參數表（dsh-standards 的全部開關）</summary>

| 參數 | 預設值 | 含義 |
|---|---|---|
| `--format` | `text` | 報告格式：`text` / `json` / `sarif` |
| `--scope` | `ds-c` | 檢查範圍：`mvp` / `ds-c` / `entry` |
| `--profile` | `package` | 評估 profile：`package` / `listing` / `both` |
| `--runtime` | — | 指向建置好的 `@deepseek-ai/cordis` `lib/index.js`，開啟 L1–L3 |
| `--runtime-version` | 宿主版本（`check`）；否則內建常數 | 寫進 anchor 的 dsh 執行階段版本，供 C-2 判定；報告用 `anchor.runtimeSource` 說明來源 |
| `--cordis-version` | `4.2.1` | 寫進 anchor 的 cordis 版本 |
| `--commit` | `181d6850adc0` | 寫進 anchor 的 harness commit |
| `--install-spec` | — | 給 C-3 用的推薦安裝 spec |
| `--market-index` | — | 格式 1 的市場索引 JSON，開啟 listing 模式 |
| `--plugin-name` | — | 市場索引裡的外掛名 |
| `--timeout` | `10000` | L1–L3 逾時毫秒（100–120000） |
| `--no-exec` | `false`（裸檢查器；`check` 預設 `true`） | 完全跳過 L1–L3，記 `not-run` / `NA` |
| `--static-only` | `false` | M1 模式：只留 C-1/C-2/C-3/C-11/C-12/C-13，C-4–C-9 直接出界 |
| `--treat-as-plugin` | `false` | 對 bundle 的 server 入口跑 L1–L3 |
| `--entry-runtime` | `require` | entry 門要完整 G0–G3，還是接受 `server-entry` 代理 |
| `--entry-claim` | `runtime`（裸檢查器；`check` 預設 `static`） | entry 門要執行階段證據（DSC-14），還是只做靜態識別 |
| `--host` | — | app-boot `lib/index.js`，開啟 bundle 的 G0–G3 冒煙（`check` 中視為執行 opt-in） |
| `--host-version` | `$DSH_HOST_VERSION` | `check` 專用：直接聲明宿主版本，不執行 `dsh` |
| `--allow-host-probe` | `false` | `check` 專用：顯式允許探測宿主版本 |
| `--base` | — | bundle 冒煙用的 base `cordis.patch.yml` |
| `--web` | — | bundle 冒煙用的 web-app `cordis.patch.yml` |
| `--bare` | — | host farm 的 bare-module 基線目錄 |
| `--out` | — | 報告寫入檔案，否則 stdout |
| `--help` / `--version` | — | 印出用法 / 印出 `dsh-standards <版本> (checker 0.1.0)` |

`dsh-levels` 的參數：

| 參數 | 預設值 | 含義 |
|---|---|---|
| `<package-dir>` | 必填 | 目標套件目錄，必須有 `package.json` |
| `--host` | — | 給 ENTRY 用：真實 G0–G3 啟動 |
| `--base` | — | bundle 冒煙的 base patch |
| `--bare` | — | bundle 冒煙的 bare-module farm |
| `--no-runtime` | `false` | 即使給了 `--host` 也只做靜態 ENTRY |
| `--flow-evidence` | — | J1–J8 證據 JSON：每項 `status` 取 `pass` / `fail` / `not-run` |
| `--boost-evidence` | — | LEV 證據 JSON；只有 `status` 沒有證據卡的條目降級為 `not-measured` |
| `--timeout` | `150000` | 檢查器逾時毫秒 |
| `--format` | `text` | `text` / `json` |
| `--out` | — | 結果寫入檔案 |

</details>

## FAQ

<details>
<summary>這是認證或排名嗎？</summary>

不是。本倉自我定位就是**非官方、非認證、非安全稽核**，不代表 DeepSeek 官方背書；不收費、不賣等級、不賣排名。`A–D` 是 `scheme/` 裡的品質評價等級，與 `ENTRY` / `FLOW` / `BOOST` 三層正交——報告與文件都不把兩者混成一個分數。證據再硬，也只是自評加倉內證據鏈，`notClaimed` 欄位固定列出「官方標準 / 認證 / 安全稽核 / 排名 / 生產基線」。

</details>

<details>
<summary>`18/18 recognized` 和 `18/18 clean` 差在哪？</summary>

`recognized` 是靜態識別通過（`--entry-claim static`，只聲明結構，不聲明執行）。`clean` 需要執行階段證據：0.3.0-rc.3 的 base-only 驗證了 10/18（2 clean + 8 gate-reject），真實 web profile 驗證了 7 個 base partial（4 clean + 3 gate-reject），合併 17 executed 中 **6 clean**；而且這些是自評、沒有獨立複核——所以 **18/18 clean 仍未達成**，文件裡也不會寫成達成。同理，`client-module-loaded` 不等於 UI 可用，更不等於認證。

</details>

<details>
<summary>不裝 DSH 執行階段會怎樣？會靜默通過嗎？</summary>

不會。L1–L3 需要 `--runtime`（bundle 還需要 `--host`）；缺了就記 `ERR` / `not-run`，原因直接寫在報告裡（`no --runtime supplied; L1-L3 not run`），在 package 範圍下結論變 `incomplete`、exit `2`。`--scope entry --entry-claim static` 仍然能給出 `DSH-ENTRY recognized`，但那是靜態聲明；要執行階段結論就傳 `--runtime` 或 `--host`。

</details>

<details>
<summary>它會動我的套件嗎？會不會把我的程式碼跑壞？</summary>

檢查器唯讀目標目錄，不修改被檢對象。要跑執行階段檢查時，它把裝載過程放進**子程序**，逾時（預設 10s，可用 `--timeout` 調）就硬殺，被殺記 `not-run` 而不是 PASS；子程序也讀不到檢查器自己的環境。完全不想執行目標程式碼就加 `--no-exec`，只要靜態結論就加 `--static-only`。

</details>

<details>
<summary>和 guide / doctor / cert / portal / catalog 是什麼關係？</summary>

本倉是「規範正文 + 檢查器 + 等級稽核」；散文式指南在 `dsh-plugin-guide`，宿主契約實測在 `dsh-plugin-doctor`（clinic），市場與入口網站工具各自獨立。五者的角色劃分與貢獻方式在 [39-五工具定位与贡献](39-五工具定位与贡献.md)，工具選型表見上面的「什麼時候用哪個工具」。

</details>

## 已知限制

- **不做認證，也不做安全稽核。** 報告是品質訊號，不是合規證明；`A–D` 是品質等級，不是 `ENTRY` / `FLOW` / `BOOST`。
- **不收費、不賣等級、不賣排名。**
- **不把 static 寫成 runtime。**
- **不把 base-only 或 gate-reject 列寫成 clean/web/生產；不把 `client-module-loaded` 寫成 UI/認證。**
- **不聲稱官方推薦或採納；不聲稱認證 / 認可 / 安全稽核。**
- **MVP 覆蓋缺口**：`--scope mvp` 只落 8 個 ID，`DSC-03/10/11/12/13` 不在其中；它的結論是 `subset: "MVP-13"`、`level: null`，不得當 DS-C 徽章用。
- **只吃套件目錄**：目標必須是含 `package.json` 的目錄；tarball 支援不在 MVP 裡。
- **執行階段結論有前置條件**：沒有 `--runtime` 或 `--host` 時 L1–L3 只能記 `not-run`；`--entry-claim static` 永遠給不出執行階段結論。`check` 預設就是不執行（`--no-exec`），這是刻意的安全預設，不是缺陷。
- **host 版本可能未知**：`check` 不無條件執行 PATH 裡的 `dsh`；沒有 `--host-version` / `DSH_HOST_VERSION` / `--allow-host-probe` 時，anchor 寫預設常數並標 `source=default, suspect=true`，報告頂部寫「host 版本未知」。
- **結論帶版本錨點**：`commit` / `dsh` / `cordis` 變了就是另一把尺規，舊報告不能直接當新版本的證據。
- **BOOST 數據不是生產基線**：LEV 的 8/8 measured 來自 loader / context / provider-capture / synthetic timer 的合成環境，LEV-7 的 8.24× 同理。
- **文本改動必須說明**：複製或修改本倉文本時，必須在顯著位置給出 Change Notice（來源 commit、改了哪個章節、改了什麼、為什麼、日期），見 [`MODIFICATION-POLICY.md`](MODIFICATION-POLICY.md)；標誌與 badge 不隨授權條款授權，規則見 `governance/mark-policy.md`。

## 開發

```sh
git clone https://github.com/PerryLink/dsh-standards.git
cd dsh-standards

node --test 40-checker/test/*.test.mjs                      # 全綠（含安全預設與 host 三態）
node bin/dsh-standards.mjs check 40-checker/fixtures/good   # 安全預設：靜態、不執行
node bin/dsh-standards.mjs 40-checker/fixtures/good \
  --scope entry --entry-claim static --format text          # 裸檢查器 fixture 冒煙
node bin/dsh-levels.mjs 40-checker/fixtures/good --format json

# 從原始碼直連檢查器：結構識別 / 聲明執行（bundle 需要 host）
node 40-checker/bin/dsh-plugin-verify.mjs <plugin-dir> --scope entry --entry-claim static
node 40-checker/bin/dsh-plugin-verify.mjs <bundle-dir> --scope entry \
  --host /path/to/@deepseek-ai/dsh-app-boot/lib/index.js

node 40-checker/scripts/journey-runtime.mjs --package <dir> --json   # J1 安裝/解除安裝旅程
node 40-checker/scripts/governance-check.mjs                # 治理條款
node 40-checker/scripts/attestation-check.mjs               # 評價記錄
node 40-checker/scripts/claim-check.mjs                     # 聲明一致性
node 40-checker/scripts/dco-check.mjs --range HEAD~1..HEAD  # DCO
node publish/verify.mjs --id DSH-ATT-2026-001               # 驗真範例記錄

cd examples/boost && node lev7-bench.mjs 64 20              # LEV-7 有界並行基準
```

配圖由 [`scripts/gen-readme-assets.py`](scripts/gen-readme-assets.py) 程式化產生（Python + Pillow，深色 / 淺色雙版 SVG），可重複執行：`python scripts/gen-readme-assets.py`。

### 目錄

```text
00-99*.md         規範/研究/畫像/溝通包
bin/              公開入口：dsh-standards、dsh-levels、dsh-craft
40-checker/       檢查器、J1 旅程、bundle smoke、樣本框、結果
governance/       角色/貢獻條款/標誌/申訴/COI/決策日誌 + 機器檢查
adoption/         official / market / developer 三套採用包
spec/             levels.json + clauses.json + schemas（evidence / report / attestation）
scheme/           A–E / A–D 評價方案與 rubric
evidence/         追加式證據鏈與複跑說明
examples/boost/   LEV-7 參考實作與基準
publish/          labels 範例 + 評價記錄 JSON
docs/             DEVELOPER-JOURNEY 等長期文件與 README 配圖
```

### 治理與貢獻

- 角色與權限：`governance/roles.json`；一頁說明：[GOVERNANCE.md](GOVERNANCE.md)
- 貢獻：DCO 1.1 + DCT v1（`dsh-ct/1`，授權而非著作權轉讓），見 [CONTRIBUTING.md](CONTRIBUTING.md)
- 標誌：`governance/mark-policy.md`（自動授予、可撤銷、必須帶免責聲明）
- 申訴：`governance/appeals.md`；AI 只受理 / 計時 / 複核，人類終裁
- 三用途採用包：`adoption/{official,market,developer}/`（按 `45` 落地）

## 家族與致謝

本專案是 [PerryLink](https://github.com/PerryLink) 維護的 DSH 生態專案之一：這一支負責「尺規」——規範正文、檢查器與等級稽核；指南、鷹架、檢驗與入口網站工具各有獨立倉庫。如果它幫你省下了幾次手工核對，**給個 star**——它不解鎖任何功能，但會讓下一個要核對外掛的人更容易找到這裡。

同生態的先行專案 `dsh-plugin-standard`（lanbaolu）與本專案無隸屬關係，引用或對比時都會標註來源。

## License

- **文本 / 規範 / 文件 / 翻譯**：CC BY 4.0（[`LICENSE-CC-BY`](LICENSE-CC-BY)）；修改必須按 [`MODIFICATION-POLICY.md`](MODIFICATION-POLICY.md) 給出 Change Notice；
- **程式碼 / 腳本 / schema**：Apache-2.0（[`LICENSE-APACHE`](LICENSE-APACHE)，含專利授權與防禦終止）；
- **授權概覽**：根 [`LICENSE`](LICENSE) 為 Apache-2.0 全文（便於 GitHub 識別）；雙授權說明見 [`LICENSING.md`](LICENSING.md)；
- **標誌 / badge**：單獨規則，見 `governance/mark-policy.md`，不隨上述授權條款授權；
- **貢獻**：DCO 1.1 + DCT v1，不要求著作權轉讓。

<p align="center"><sub>CC BY 4.0（文本）· Apache-2.0（程式碼）· 社群專案，與 DeepSeek 無關。</sub></p>


## 相關：HCB 資料層（dsh-hcb）

HCB 是本棧的**資料/門禁子專案**：規則、checker 與 ENTRY/FLOW/BOOST 定義都在本倉；相容矩陣、三軌聲明資料、capability risk 與 `hcb-gate/1` 在 [dsh-hcb](https://github.com/PerryLink/dsh-hcb)。HCB 消費 `dsh-levels/1`，不把三軌壓成分數，也不替代 checker——HCB 回答「聲明了什麼」，dsh-standards 回答「實際是否通過」。
