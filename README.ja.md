<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-standards-hero-en-dark.webp">
  <img src="docs/assets/dsh-standards-hero-en-light.webp" width="100%" alt="dsh-standards: DSC-01…13 静的チェック + L1–L3 ランタイム、再現可能なレポート">
</picture>

# dsh-standards

**DSH プラグインの互換性・安定性・効率化エビデンスを一度に検証——静的チェックをランタイム扱いせず、`not-run` を PASS とみなすことはありません。**

3 層の採用深度（ENTRY 入門 / FLOW 安定 / BOOST 加速）を実行する中核リポジトリです。チェッカー・レベル監査・仕様本文を収めています。解説ガイドは [dsh-plugin-guide](https://github.com/PerryLink/dsh-plugin-guide)、基礎条項の原文は [dsh-plugin-spec](https://github.com/PerryLink/dsh-plugin-spec) にあります。

[インストール](#3-ステップで始める) · [設定](#設定) · [FAQ](#faq) · [简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [हिन्दी](README.hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0%20%2B%20CC--BY--4.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![npm](https://img.shields.io/npm/v/dsh-standards?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-standards)
[![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](#3-ステップで始める)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-standards?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-standards/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-standards?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-standards)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-standards)

```sh
npm i -g dsh-standards                                        # グローバル: dsh-standards + dsh-levels + dsh-craft
npx dsh-standards check <plugin-dir>                          # 安全デフォルト: 静的チェックのみ、プラグインコードは実行しない
npx -p dsh-standards dsh-craft <repo-dir>                     # DSH-CRAFT 静的エンジニアリング品質チェック
```

</div>

<sub>コミュニティプロジェクトであり、DeepSeek 公式とは無関係です（非公式・非認証・非セキュリティ監査であり、公式の推奨ではありません）。`DeepSeek Harness` は DeepSeek の商標であり、本プロジェクトでは `DSH` の略称のみを使用します。正規リポジトリ：<https://github.com/PerryLink/dsh-standards>（Gitee はミラー）。</sub>

<!-- automd:npm-downloads -->
> npm 累計ダウンロード数：**8,932**（2026-10-31 〜 2026-12-21、[公式 API で検証](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-standards)；CI・ミラー・ボットを含む npm 公式集計）
<!-- /automd:npm-downloads -->

## これは何か

このリポジトリ自体はプラグインを書きません。プラグインを測る「ものさし」を定め、代わりに測定します。

DSH プラグインの採用深度は 3 層に分かれ、それぞれ固有の問いとエビデンス状態を持ち、**単一スコアには統合しません**。さらに 3 層と直交する **DSH-CRAFT** エンジニアリング品質トラックがあります（第 4 層ではありません）。

| 層 | 仕様 / プラクティス | 何に答えるか | 現在の状態 |
|---|---|---|---|
| 1 | **DSH-ENTRY 入門仕様** | 既存プラグインをコード改変なしで認識・インストール・起動できるか？ | 18/18 `recognized`；0.3.0-rc.3 base-only 10/18 verified（2 clean + 8 gate-reject）；7 件の base partial は実 web profile で 7/7 verified（4 clean + 3 gate-reject、うち 3 行は exact-version exemption）；統合 17 executed すべて target rows active（6 clean + 11 gate-reject）；client ランタイムは rc.3 で未再実行；18/18 clean 未達成 |
| 2 | **DSH-FLOW 安定仕様** | ユーザーが想定外なく導入・設定・利用・復旧・更新・削除できるか？ | draft；fixture 上で J1/J2/J4/J6 **12 PASS**；J3/J7 fixture runtime；J5/J8 static preflight；実パッケージ 10 件で **78 PASS / 4 FAIL / 2 blocked / 66 not-run** |
| 3 | **DSH-BOOST 加速プラクティス** | Cordis プリミティブ（effect、inject、volatile、イベント、seam、job、有界並列）で測定可能な効率化を得ているか？ | draft；LEV-1–8 **8/8 measured**（loader / context / provider-capture / synthetic timer；本番ベースラインではない） |
| 4 | **DSH-CRAFT エンジニアリング仕様**（直交トラック） | リポジトリ／パッケージ自体が長期保守可能か（AGENTS、テスト、カバレッジ、リリース、依存自己完結、UI 品質など）？ | v0.1-draft；CR-01–CR-37、5 tier；`bin/dsh-craft.mjs` による静的チェック、実行系項目は `not-run` |

**Compatum/1 (draft)** — プラグインマニフェスト向けの互換性／能力／エビデンスプロファイル（`capabilities[]` / `requires` / `evidence[]`、非公式）。本文は [docs/COMPATUM.md](docs/COMPATUM.md)、JSON Schema は [spec/compatum.schema.json](spec/compatum.schema.json)、例は [examples/compatum/](examples/compatum/)、バリデータは [spec/compatum-validate.mjs](spec/compatum-validate.mjs)、公開 RFC は [issues](https://github.com/PerryLink/dsh-standards/issues) を参照。

### 1.8.0 の新機能（2026-12-16）

- **現在のベースライン**：DSH `0.3.0-rc.3`（tag `181d6850`）/ vendored Cordis `4.2.1`（上流 `4.0.0-rc.12`）/ Node `^24.22.3 || >=26.13.1`。0.3.0-rc.3 の ENTRY base-only はローカル再実行済み（10 verified / 7 partial / 1 external error）、7 件の base partial は実 web profile で検証済み（統合 17 executed：6 clean + 11 gate-reject）、BOOST LEV-1/2/4/5/8 再実行済み（LEV-4 refuted）、FLOW は一部サンプル再実行済み（`40-checker/results/flow/real-0.3.0-rc.3/` を参照、未完了行は pass 扱いしない）、sample20/60 は未再実行。過去数値は日付付きで明記しています。
- **`dsh-standards compat <dir>`**：`engines.dsh`/DSH peer 範囲が許容する公開済みホストを一覧化し、パッケージ宣言エビデンスと許容判定を分離します。`<0.3.0` は `0.3.0-rc.*` を許容するため、0.2 系のみ対応する場合は `<0.3.0-0` と記述します。データ元は `spec/releases.json`（0.2/0.3 の 27 バージョン、初出 tag/commit/Cordis/Node 付き）。
- **`dsh-standards compat --target-host <v>` / `profile` / `preset` / `skill`**：`target-host` は任意の目標バージョンに対して許容判定を実行（releases 表外も可）。`profile` は profile/bundle 構造の静的プリチェック（`profile-conformance/1`、ホスト合成は `not-run`）、`preset` は `@deepseek-ai/dsh-agent-preset` の `config.id`/`plugins` 検証（`preset-shape/1`）、`skill` はトップレベル skill の frontmatter/name/invocation 検証（`skill-shape/1`）。詳細は `docs/artifacts.md`。
- **`dsh-standards readiness <dir>`**：`spec/upgrade-queue.json` のバージョンキュー、範囲許容、宣言エビデンス、移行スキャンを `upgrade-readiness/1` に統合し、`admitted-unverified` / `admitted-with-evidence` / `not-admitted` を区別します。**引き続きランタイム結論ではありません。**
- **`dsh-standards mcp <bundle>` / `tool <plugin>`**：`mcp` は `@deepseek-ai/dsh-mcp-client` の `serverName`/`transport`/`command`/`url`、重複、インライン資格情報を検査し、`tool` は `ctx.tools.register`/`defineTool`/`ctx.commands.register` の可視フィールドと能力宣言を検査します。いずれも静的形状検査のみで、MCP 接続やツール実行は行いません。
- **`dsh-standards migrate <dir>`**：初出 tag 基準で削除・非推奨化された API やパッケージ名を検出します（advisory、`check` の代替ではない）。データ元は `spec/deprecations.json`。
- **DSH-CRAFT を 1.8.0 に同梱**：`dsh-craft` バイナリおよび 37 件の CR チェック（v0.1 draft）。マニフェストの `dsh.client` 検査も 0.3.0 のオブジェクト意味論（platform/inject/external/immediately、self-external、React 19 peer）へ更新。
- **ガイドのディレクトリ名は導入バージョンと一致しない場合がある**：たとえば CUA bundle 廃止ガイドは `v0.3.0-rc.1/` 配下ですが初出は `0.3.0-rc.2`、0.3.0-rc.3 の新規ガイド 3 件は `v0.3.0-rc.2/` 配下に置かれています。初出バージョンは tag のソースコードが正です。0.3.0-rc.3 のサービス分類は `spec/capability-watchlist.json`、初出変更は `docs/what-changed-0.3.0-rc.3.md` を参照。

### 上流動向と利用状況（事実、2026-11）

- **dsh-plugin-hub** — バージョン認識型の npm メタデータ検証が main にマージ済み（[`4f3a560`](https://github.com/dshplugin/dsh-plugin-hub/commit/4f3a560)、2026-11-09）。対象はインストール側の npm メタデータ（パッケージ／バージョン実在性、`repository` 逆リンク）のみで、ENTRY 実行やプラグインの推奨には当たりません。
- **利用状況**（npm registry、2026-11）：`dsh-plugin-guide` ≈12.6k/月、`dsh-standards` ≈4.4k/月、`dsh-plugin-start` ≈1.65k/月。ダウンロード数はユニークユーザー数ではなく、ランキング・認証・安全性結論でもありません。
- **ツールチェーン**：`dsh-plugin-guide`（ガイド / skill）、`dsh-plugin-start`（ジェネレータ、チェックと advisory CI を同梱）、`dsh-check-action`（読み取り専用 ENTRY Action）、`dsh-plugin-spec`（条項原文）、`dsh-primer`（旧版開発 skill / CLI）。

このリポジトリは 3 要素で構成されます：`40-checker/`（DS-C 適合チェッカーおよび全エビデンススクリプト）、`bin/`（公開エントリ `dsh-standards`、`dsh-levels`、`dsh-craft`）、`spec/` と `30`–`35` 番仕様本文。ツールは対象パッケージを読み取るだけで改変せず、エビデンスがない `not-run`・`NA`・`static` を PASS と記録することはありません。`dsh-craft <repo>` は DSH-CRAFT の静的チェック入口です（`dsh-craft/1`、v0.1 draft）。

npm 上の旧プレースホルダ `dsh-standards@0.0.3` は名前予約用であり、この 1.x 系列（現在 `1.9.0`）が置き換えています。公開バイナリは `dsh-standards` と `dsh-levels` です。

アンカーは固定パスではありません。`repo` / `commit` / `cordis` がレポートに記録され、`dsh` は `--host-version`、`DSH_HOST_VERSION`、または明示的な `--allow-host-probe` から解決されます。いずれも未指定の場合は「host バージョン不明」と記され `source=default, suspect=true` が付きます。バージョンが変われば別のものさしになるため、旧レポートは新バージョンのエビデンスに使えません。

### 現在の実測データ

> 以下の 0.2.2-rc.3 数値は 2026-11-14 時点の履歴エビデンスです。`0.3.0-rc.3` の ENTRY エビデンスは [`fullbase-0.3.0-rc.3/REPORT.md`](40-checker/results/entry/18/fullbase-0.3.0-rc.3/REPORT.md)（base-only **10 verified / 7 partial / 1 external error**；7 件の base partial は `realweb-0.3.0-rc.3/` 実 web profile で **7/7 verified**；統合 17 executed すべて target-row active）、BOOST は `boost-0.3.0-rc.3/` を参照してください。旧 0.2.2 数値を現行版の結論として扱わないでください。

- 0.3.0-rc.3 ENTRY（2026-12-17、ローカル）：base-only **10/18 verified、7 partial、1 external fixture error**（2 clean + 8 gate-reject；互換性 **11 reject / 6 admit**）；7 件の base partial は実 web profile で **7/7 verified**（4 clean + 3 gate-reject）；統合 17 executed すべて target rows active（**6 clean + 11 gate-reject**）；18/18 clean や 0.3.0 対応結論ではありません。
- 0.3.0-rc.3 BOOST（2026-12-17）：LEV-1/2/4/5/8 measured；LEV-1/2/5/8 supported、**LEV-4 refuted**（Cordis 4.2.1 の `emit` はリスナーが例外を投げても後続リスナーを呼び出す）；LEV-3/6/7 は未再実行。
- 18 パッケージ entry static：**18/18 recognized、0 clean**；
- 18 パッケージ DS-C static：**0 PASS / 9 WARN / 9 FAIL**；
- 18 パッケージ base-only runtime：**18/18 生 JSON あり；10/18 G3 verified、8 partial、0 error**；host gate 後 **8 clean + 2 reject + 8 partial**；
- client runtime：**15/15 `client-module-loaded`**（実 Chromium）；web-app **4/4 loaded**；
- 利用不可：**0 plugin code FAIL；2 host-gate reject（telemetry/verification）**；
- チェッカー自己テスト：**`npm test` 全件グリーン**（ローカル Node 24；安全デフォルト、host 三状態、ガバナンス、DCO、評価記録、宣言、検証、チェーン、ドリフトの各テストを含む）；
- J1：**6 PASS + 1 WARN**；LEV-3：volatile **0/20** vs control **20/20** remount；LEV-6：安定 prefix **100%** vs 変動 **0%**；LEV-7：**8.24×**（合成環境、本番ベースラインではない）。

これらの数値は自己評価とリポジトリ内エビデンスチェーンの出力であり、第三者検証ではありません。レポートの `notClaimed` フィールドには「公式標準・認証・セキュリティ監査・ランキング・本番ベースライン」が明示的に除外リストとして出力されます。

<details>
<summary>ドキュメントマップ：新しいセッションの入口（全 51 本：仕様 / 調査 / プロファイル / 連絡パック）</summary>

- [START-HERE](START-HERE.md) — 新規セッションで最初に読む 1 ページ入口
- [51-新会话操作手册](51-新会话操作手册.md) — リポジトリ構成・コマンド・権限・落とし穴
- [00-索引](00-索引.md) — 全体インデックス
- [31-DSH-ENTRY 入门规范](31-DSH-ENTRY入门规范.md) — 内部条項
- [99-DSH-ENTRY 兼容性画像（对外版）](99-DSH-ENTRY兼容性画像-对外版.md) — 対外向け互換性プロファイル（4–6 ページ）
- [32-DSH-FLOW 顺畅规范](32-DSH-FLOW顺畅规范.md) — J1–J8 ジャーニー
- [33-DSH-BOOST 加速实践](33-DSH-BOOST加速实践.md) — 8 件の LEV プラクティス
- [34-三层分级模型（GB/GB-T/GB-Z 类比）](34-三层分级模型-GB-GBT-GBZ类比.md) — 3 層に分ける理由と読み方
- [35-三层开发建议与验收清单](35-三层开发建议与验收清单.md) — 開発者向け最短経路・レビューチェックリスト
- [docs/coverage.md](docs/coverage.md) — 14 項目のチェック：デフォルト対象と有効化方法
- [36-插件全生命周期与工具链](36-插件全生命周期与工具链.md) — 生成から廃止まで
- [37-PerryLink 插件生态三层对照](37-PerryLink插件生态-三层对照与升级清单.md) — PerryLink リポジトリ群のアップグレード計画
- [38-三层标准 RFC](38-RFC-三层标准-待商议问题.md) — クローズド検証で議論する 8 つの論点
- [39-五工具定位与贡献](39-五工具定位与贡献.md) — guide/doctor/cert/portal/catalog の役割分担
- [40-五工具全面转向方案](40-五工具全面转向方案.md) — 3 層軸への移行計画
- [42-标准体系缺口](42-标准体系缺口-认证检验认可.md) — 認証・検査・認定・監督の不足点
- [43-缺口总账与 AI 可执行方案](43-缺口总账与AI可执行方案.md) — ギャップ総覧と 90 日 P0–P3 計画
- [44-角色治理与贡献机制](44-角色治理与贡献机制.md) — ロール階層、DCO+DCT（CLA 型）、COI、異議申立て、AI メンバー
- [45-三用途落地](45-三用途落地-官方市场开发者.md) — 公式先行検証 / マーケット指標 / 開発者ガイド
- [P0-P2 执行状态](P0-P2-STATUS.md) — 項目別 DONE / PARTIAL / REPLACED
- [46-剩余事项与执行建议](46-剩余事项与执行建议.md) — 残タスク・優先順位・非対象事項
- [47-配套插件发布记录](47-配套插件发布记录-2026-11-02.md) — guide/doctor/kit/upgrade/cert-mcp の npm + Release 記録
- [48-配套包命名研究](48-配套包命名研究-2026-11-02.md) — `dsh-*` 名前空間の占有状況と候補
- [49-配套包改名迁移记录](49-配套包改名迁移记录-2026-11-02.md) — clinic / scaffold / primer / codemod の改名対応と非推奨化
- [50-新会话交接提示词](50-新会话交接提示词.md) — 文脈なしセッション用スタートプロンプト
- [scheme/](scheme/SCHEME-v1.md) — A–E / A–D 評価スキームとルーブリック
- [evidence/](evidence/README.md) — 追記型エビデンスチェーンと再実行手順
- [97-采纳可行性评估](97-采纳可行性评估.md) — 公式採用の実現性評価・ギャップ・90 日計画
- [98-内测群与官方沟通包](98-内测群与官方沟通包.md) — 対外向け説明パック

</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-standards-flow-v4-dark.svg">
  <img src="docs/assets/dsh-standards-flow-v4-light.svg" width="100%" alt="dsh-standards フロー：プラグインディレクトリ → DSC-01…13 静的 → L1–L3 ランタイム → レポート → dsh-levels">
</picture>

## 3 ステップで始める


![dsh-standards 実ターミナル実行デモ](docs/assets/dsh-standards-demo.gif)

*本リポジトリでの実実行キャプチャ（2026-11-21）。*

**1. インストール**（いずれかを選択。Node `^24.22.3 || >=26.13.1` が必要）：

```sh
# npm グローバルインストール：dsh-standards、dsh-levels、dsh-craft を PATH に配置
npm i -g dsh-standards
# またはインストールせず npx で直接実行
npx dsh-standards --version
npx -p dsh-standards dsh-levels --help
```

ビルド手順は不要です。`bin/` と `40-checker/` がそのまま配布物になります。2 つ目の npx コマンドに `-p dsh-standards` が必要なのは、npm 上の単独名 `dsh-levels` と `dsh-plugin-verify` が別プロジェクトで使われているためです。

**2. チェックを実行**（対象は `package.json` を含むパッケージディレクトリ）：

```sh
# 開発者向け安全エントリ（推奨）：デフォルトで --entry-claim static --no-exec
dsh-standards check ./my-plugin

# 入門互換性：静的認識のみ（ランタイム証拠は宣言しない）
dsh-standards ./my-plugin --scope entry --entry-claim static

# DS-C フルチェック（デフォルト ds-c）：JSON / SARIF 2.1.0 レポート
dsh-standards ./my-plugin --format json --out report.json
dsh-standards ./my-plugin --format sarif --out report.sarif

# 3 層セルフ監査：ENTRY は自動実行、FLOW / BOOST は証拠ファイルがなければ not-run / not-measured
dsh-levels ./my-plugin --format json --out audit.json

# 範囲 × 公開済みホスト × 宣言エビデンス（ホスト導入・プラグイン実行なし）
dsh-standards compat ./my-plugin --json

# アップグレード準備度：キュー × 範囲許容 × エビデンス × 移行スキャン（静的）
dsh-standards readiness ./my-plugin --target-host 0.3.0-rc.3

# 削除・非推奨 API とパッケージ名の移行ヒント（advisory）
dsh-standards migrate ./my-plugin

# 0.3.0 成果物の静的プリチェック：profile / agent preset / skill（ホスト未起動）
dsh-standards profile ~/.dsh/profiles/demo --target-host 0.3.0-rc.3
dsh-standards preset ./my-bundle
dsh-standards skill ./my-package/skills

# MCP 設定型バンドル / ツール・コマンド登録形状（静的、接続・実行なし）
dsh-standards mcp ./my-mcp-bundle
dsh-standards tool ./my-plugin
```

`check` は作者向けの安全エントリであり、**デフォルトで `--entry-claim static --no-exec`（プラグインコード未実行）** です。Markdown レポート先頭にも未実行である旨が明記されます。L1–L3 を実行するには `--runtime <cordis lib/index.js>`（バンドルは `--host`）または `--entry-claim runtime` を明示指定する必要があり、未指定時はすべて `not-run` となって PASS にはなりません。PATH 上の `dsh` も無断実行せず、`--host-version` → `$DSH_HOST_VERSION` → 明示的 `--allow-host-probe` の順で解決し、いずれも無ければ「host バージョン不明」（`source=default, suspect=true`）と記録します。

**3. 結果を読む** — まず終了コード、次に `status` を確認：

```text
0  completed, no FAIL (PASS or WARN; WARN does not claim a clean PASS)
1  completed, at least one FAIL
2  incomplete: a mandatory check did not run, or the checker itself failed
3  usage error
```

本リポジトリの fixture 上での実出力（抜粋）：

```text
scope=entry profile=package status=pass exit=0
level: DSH-ENTRY recognized
DSC-01  PASS  C-1    L0
DSC-14  NA    C-14   L1     entry static claim: no runtime evidence
coverage: mandatory=5 pass=5 warn=0 fail=0 na=0 notRun=0
```

同じ fixture に対して `dsh-levels` は `entry.state=recognized`、`flow.state=not-run`、`boost.state=not-measured` の 3 層状態と、次に補うべきエビデンスを示す 3 件の `nextActions` を返します。

## 主な機能

- **静的レイヤ（L0）**：対象コードを実行せず、マニフェスト・エントリ・patch・ソースを読み取って `DSC-01`–`DSC-03`、`DSC-10`–`DSC-13` を判定。
- **ランタイムレイヤ（L1–L3）**：**隔離された子プロセス**上で Cordis ランタイムにロードし、ACTIVE 遷移、宣言 `provide` の実登録、effect トポロジ、アンインストール後の完全解放、restart の冪等性を検証。タイムアウト時は強制終了して `not-run` とし、PASS にはしません。
- **レポート出力**：`text` / `json` / `sarif`（GitHub code scanning 対応 SARIF 2.1.0）。各レポートに `anchor`（harness commit、dsh、cordis バージョン）を記録。
- **3 層監査**：`dsh-levels` が ENTRY の結果をエビデンス状態へ写像し、FLOW（J1–J8）と BOOST（LEV-1–8）はエビデンスファイルを読み取り専用で確認（未提供時は `not-run` / `not-measured`）。
- **読み取り専用**：検査対象パッケージを改変せず、対象ディレクトリにも書き込みません。出力は stdout または `--out` のみ。

### チェック項目一覧

| ID | 条項 | 層 | 説明 |
|---|---|---|---|
| `DSC-01` | C-1 | L0 | `manifest`、`name`、`version`、`license`、エントリ、`dsh.bundle.patch`、エクスポート形状 |
| `DSC-02` | C-2 | L0 | `engines.dsh` または `@deepseek-ai/dsh*` peer がランタイムを満たすこと |
| `DSC-03` | C-3 | L0 | インストール spec、マーケットインデックス項目、サプライチェーン固定性 |
| `DSC-04` | C-4 | L1 | ACTIVE までのロード |
| `DSC-05` | C-5 | L1 | 宣言された `provide` の実登録 |
| `DSC-06` | C-6 | L1+L2 | effect トポロジ、プライベート登録面 |
| `DSC-07` | C-7 | L2 | アンインストール後の effect / store / registry ゼロ化 |
| `DSC-08` | C-8 | L3 | restart の冪等性 + コールド再起動 |
| `DSC-09` | C-9 | L1 | 宣言と実測の突合 |
| `DSC-10` | C-10 | L0 | import 時の副作用（advisory、FAIL にしない） |
| `DSC-11` | C-11 | L0 | `dsh.capabilities` + 高シグナルトリガー |
| `DSC-12` | C-12 | L0 | 資格情報 backing file、`listRecords`、グローバル seam；`dsh.commitments` と `dsh.disclosure` の形状 |
| `DSC-13` | C-13 | L0 | `dsh.labels`、`upstream`、禁止表現ラベル |

`--scope mvp` は 8 ID のみ対象（`DSC-03/10/11/12/13` 除外）で、`subset: "MVP-13"`、`level: null` を返します——DS-C 合格では**ありません**。

### 段階ごとのツール使い分け

| 段階 | コマンド | ツール | 成果物 |
|---|---|---|---|
| 開始 | `dsh-dev new` / `dsh-start new` | dsh-plugin-start | 導入可能なひな型 |
| 静的プリチェック | `dsh-dev check` / `dsh-ready` | dsh-plugin-ready | 静的レポート（host `not-run`） |
| ホスト契約 | `dsh-clinic --only R,K,X` | dsh-plugin-doctor/clinic | ホスト契約 |
| 隔離インストール | `dsh-test-drive` | dsh-test-drive | C3 エビデンス |
| マーケット提出 | `entry-validate --host-evidence` | 本リポ `40-checker` | C1–C8 + C3 |
| ツール管理 | `dsh-tools list/doctor/install` | dsh-plugin-tools | バージョン / 導入案内 |

全体の流れは [docs/DEVELOPER-JOURNEY.md](docs/DEVELOPER-JOURNEY.md)、ツール群は [dsh-plugin-devtools-archive](https://github.com/PerryLink/dsh-plugin-devtools-archive)、旧名称の対応は [RENAMES.md](RENAMES.md) を参照してください。

## 設定

設定ファイルはなく、すべて CLI オプションで指定します。3 つのエントリポイント：`dsh-standards check <package-dir>`（安全デフォルトの作者向け入口）、`dsh-standards <package-dir>`（後方互換の直接チェッカー、安全デフォルトなし、`--help` で全用法表示）、`dsh-levels <package-dir>`（3 層監査）。下表のデフォルト値は `check` 基準であり、直接チェッカーでは `--entry-claim` / `--no-exec` のデフォルトは引き続き `runtime` / `false` です。

よく使う 10 オプション：

| オプション | デフォルト | 意味 |
|---|---|---|
| `<package-dir>` | `.` | `package.json` を含む対象パッケージディレクトリ（tarball 非対応） |
| `--scope` | `ds-c` | `mvp` = 8 MVP ID；`ds-c` = フル宣言；`entry` = 互換性ゲート |
| `--format` | `text` | `text` / `json` / `sarif`（SARIF 2.1.0） |
| `--entry-claim` | `static`（`check`；直接は `runtime`） | `runtime` は DSC-14 ランタイム証拠を要求、`static` は構造認識のみ |
| `--host` | — | app-boot の `lib/index.js`；バンドルの G0–G3 スモークに必須かつ実行 opt-in 扱い |
| `--profile` | `package` | `package` / `listing` / `both`；`--market-index` 指定時は既定 `listing` |
| `--no-exec` | `true`（`check`；直接は `false`） | L1–L3 をスキップし `not-run` 記録（PASS にはしない） |
| `--host-version` | `$DSH_HOST_VERSION` | `check` 専用のホスト dsh バージョン；`dsh` を実行しない |
| `--allow-host-probe` | `false` | `check` が `dsh` の JS エントリを解決し `node ... --version` で検出することを明示許可 |
| `--out` | — | レポート出力先ファイル；未指定時は stdout |

<details>
<summary>全オプション一覧（dsh-standards のすべてのフラグ）</summary>

| オプション | デフォルト | 意味 |
|---|---|---|
| `--format` | `text` | レポート形式：`text` / `json` / `sarif` |
| `--scope` | `ds-c` | 検査範囲：`mvp` / `ds-c` / `entry` |
| `--profile` | `package` | 評価プロファイル：`package` / `listing` / `both` |
| `--runtime` | — | ビルド済み `@deepseek-ai/cordis` の `lib/index.js` パス（L1–L3 有効化） |
| `--runtime-version` | ホスト版（`check`）；それ以外は内蔵定数 | C-2 判定用にアンカーへ記す dsh ランタイム版（由来は `anchor.runtimeSource`） |
| `--cordis-version` | `4.2.1` | アンカーに記す Cordis バージョン |
| `--commit` | `181d6850adc0` | アンカーに記す harness commit |
| `--install-spec` | — | C-3 用の推奨インストール spec |
| `--market-index` | — | 形式 1 のマーケットインデックス JSON（listing モード有効化） |
| `--plugin-name` | — | マーケットインデックス内のプラグイン名 |
| `--timeout` | `10000` | L1–L3 タイムアウト（ミリ秒、100–120000） |
| `--no-exec` | `false`（直接；`check` は `true`） | L1–L3 を完全にスキップし `not-run` / `NA` 記録 |
| `--static-only` | `false` | M1 モード：C-1/C-2/C-3/C-11/C-12/C-13 のみ残し C-4–C-9 は範囲外 |
| `--treat-as-plugin` | `false` | バンドルの server エントリに L1–L3 を実行 |
| `--entry-runtime` | `require` | entry ゲートで完全 G0–G3 を要求するか、`server-entry` 代理を許容するか |
| `--entry-claim` | `runtime`（直接；`check` は `static`） | ランタイム証拠（DSC-14）を要求するか、静的認識のみにするか |
| `--host` | — | app-boot `lib/index.js`、バンドル G0–G3 スモーク有効化（`check` では実行 opt-in） |
| `--host-version` | `$DSH_HOST_VERSION` | `check` 専用：ホスト版を直接宣言し `dsh` を実行しない |
| `--allow-host-probe` | `false` | `check` 専用：ホスト版プローブを明示許可 |
| `--base` | — | バンドルスモーク用ベース `cordis.patch.yml` |
| `--web` | — | バンドルスモーク用 web-app `cordis.patch.yml` |
| `--bare` | — | ホストファームの bare-module 基準ディレクトリ |
| `--out` | — | レポートをファイルへ出力（未指定時は stdout） |
| `--help` / `--version` | — | ヘルプ表示 / `dsh-standards <version> (checker 0.1.0)` 表示 |

`dsh-levels` のオプション：

| オプション | デフォルト | 意味 |
|---|---|---|
| `<package-dir>` | 必須 | `package.json` を含む対象パッケージディレクトリ |
| `--host` | — | ENTRY 用：実 G0–G3 起動 |
| `--base` | — | バンドルスモークのベース patch |
| `--bare` | — | バンドルスモークの bare-module ファーム |
| `--no-runtime` | `false` | `--host` 指定時でも静的 ENTRY のみ実行 |
| `--flow-evidence` | — | J1–J8 エビデンス JSON：各 `status` は `pass` / `fail` / `not-run` |
| `--boost-evidence` | — | LEV エビデンス JSON；エビデンスカード無しの項目は `not-measured` に降格 |
| `--timeout` | `150000` | チェッカーのタイムアウト（ミリ秒） |
| `--format` | `text` | `text` / `json` |
| `--out` | — | 結果をファイルへ出力 |

</details>

## FAQ

<details>
<summary>これは認証やランキングですか？</summary>

いいえ。本リポジトリは**非公式・非認証・非セキュリティ監査**と明示しており、DeepSeek 公式の推奨ではありません。料金徴収も等級・順位の販売も行いません。`scheme/` の `A–D` 等級は `ENTRY` / `FLOW` / `BOOST` と直交しており、単一スコアに混同しません。どれほど厳密なデータでも自己評価とリポジトリ内エビデンスチェーンであり、`notClaimed` には常に「公式標準 / 認証 / セキュリティ監査 / ランキング / 本番ベースライン」が列挙されます。

</details>

<details>
<summary>`18/18 recognized` と `18/18 clean` の違いは？</summary>

`recognized` は静的認識の通過（`--entry-claim static`、構造のみで実行は未検証）です。`clean` にはランタイム証拠が必要であり、0.3.0-rc.3 では base-only が 10/18（2 clean + 8 gate-reject）、実 web profile が 7 件の base partial（4 clean + 3 gate-reject）を検証して統合 17 executed 中 **6 clean**、しかも第三者再検証のない自己評価です。そのため **18/18 clean は未達成**であり、達成と表記することもありません。同様に `client-module-loaded` は UI 動作保証でも認証でもありません。

</details>

<details>
<summary>DSH ランタイムが入っていないとどうなりますか？暗黙に PASS しますか？</summary>

しません。L1–L3 には `--runtime`（バンドルでは `--host` も）が必要で、不足時は `ERR` / `not-run` と理由（`no --runtime supplied; L1-L3 not run`）を明記し、package 範囲では `incomplete`・終了コード `2` になります。`--scope entry --entry-claim static` なら `DSH-ENTRY recognized` を返せますが静的宣言に限られます。ランタイム結論には `--runtime` または `--host` を渡してください。

</details>

<details>
<summary>対象パッケージを書き換えたり、コードを壊したりしませんか？</summary>

チェッカーは対象ディレクトリを読み取り専用で扱い、一切変更しません。ランタイム検査時は**隔離された子プロセス**でロードし、タイムアウト（既定 10 秒、`--timeout` で調整可）で強制終了して PASS ではなく `not-run` と記録します。子プロセスからチェッカー側の環境は読めません。対象コードを一切実行したくない場合は `--no-exec`、静的結論のみでよい場合は `--static-only` を使います。

</details>

<details>
<summary>guide / doctor / cert / portal / catalog との関係は？</summary>

本リポジトリは「仕様本文 + チェッカー + レベル監査」を担当します。解説ガイドは `dsh-plugin-guide`、ホスト契約の実測は `dsh-plugin-doctor`（clinic）、マーケットやポータル系ツールは別リポジトリです。5 ツールの役割分担は [39-五工具定位与贡献](39-五工具定位与贡献.md) および上の使い分け表を参照してください。

</details>

## 既知の制限事項

- **認証でもセキュリティ監査でもありません。** レポートは品質シグナルであり適合証明ではありません。`A–D` は品質等級であり、`ENTRY` / `FLOW` / `BOOST` ではありません。
- **課金なし、等級販売なし、ランキング販売なし。**
- **static を runtime として表記しません。**
- **base-only や gate-reject 行を clean / web / 本番として表記しません。`client-module-loaded` を UI 保証や認証として表記しません。**
- **公式推奨・公式採用・認証・認定・セキュリティ監査を主張しません。**
- **MVP の範囲限定**：`--scope mvp` は 8 ID のみ（`DSC-03/10/11/12/13` 除外）で、`subset: "MVP-13"`、`level: null` となるため DS-C バッジには使えません。
- **パッケージディレクトリ専用**：対象は `package.json` を含むディレクトリに限られ、tarball は MVP 対象外です。
- **ランタイム結論の前提条件**：`--runtime` または `--host` が無い限り L1–L3 は `not-run` となり、`--entry-claim static` はランタイム結論を返しません。`check` の既定 `--no-exec` は意図的な安全設計です。
- **host バージョンが不明になる場合がある**：`check` は PATH の `dsh` を無断実行しないため、`--host-version` / `DSH_HOST_VERSION` / `--allow-host-probe` が無ければ既定定数に `source=default, suspect=true` を付けます。
- **結論はバージョンアンカーに紐づく**：`commit` / `dsh` / `cordis` が変われば別のものさしになるため、旧レポートは新版の証拠に使えません。
- **BOOST データは本番ベースラインではない**：LEV 8/8 measured は loader / context / provider-capture / synthetic timer の合成環境による計測であり、LEV-7 の 8.24× も同様です。
- **テキスト改変時の告知義務**：本リポジトリの本文を複製・改変する場合は、目立つ位置に Change Notice（元 commit、変更節、内容、理由、日付）を明記する必要があります（[`MODIFICATION-POLICY.md`](MODIFICATION-POLICY.md) 参照）。ロゴ・バッジは別規定（`governance/mark-policy.md`）です。

## 開発

```sh
git clone https://github.com/PerryLink/dsh-standards.git
cd dsh-standards

node --test 40-checker/test/*.test.mjs                      # 全件グリーン（安全デフォルト・host 三状態含む）
node bin/dsh-standards.mjs check 40-checker/fixtures/good   # 安全デフォルト：静的・未実行
node bin/dsh-standards.mjs 40-checker/fixtures/good \
  --scope entry --entry-claim static --format text          # 直接チェッカーの fixture スモーク
node bin/dsh-levels.mjs 40-checker/fixtures/good --format json

# ソースからチェッカーを直接実行（バンドルは --host 必須）
node 40-checker/bin/dsh-plugin-verify.mjs <plugin-dir> --scope entry --entry-claim static
node 40-checker/bin/dsh-plugin-verify.mjs <bundle-dir> --scope entry \
  --host /path/to/@deepseek-ai/dsh-app-boot/lib/index.js

node 40-checker/scripts/journey-runtime.mjs --package <dir> --json   # J1 導入/削除ジャーニー
node 40-checker/scripts/governance-check.mjs                # ガバナンス条項
node 40-checker/scripts/attestation-check.mjs               # 評価記録
node 40-checker/scripts/claim-check.mjs                     # 宣言整合性
node 40-checker/scripts/dco-check.mjs --range HEAD~1..HEAD  # DCO
node publish/verify.mjs --id DSH-ATT-2026-001               # サンプル記録の検証

cd examples/boost && node lev7-bench.mjs 64 20              # LEV-7 有界並列ベンチマーク
```

図版は [`scripts/gen-readme-assets.py`](scripts/gen-readme-assets.py)（Python + Pillow、ライト／ダーク SVG）で自動生成されており、`python scripts/gen-readme-assets.py` で再生成できます。

### ディレクトリ構成

```text
00-99*.md         仕様 / 調査 / プロファイル / 対外連絡パック
bin/              公開エントリ：dsh-standards、dsh-levels、dsh-craft
40-checker/       チェッカー、J1 ジャーニー、bundle smoke、サンプル枠、結果
governance/       ロール / 貢献規約 / マーク / 異議申立て / COI / 決定ログ + 自動検査
adoption/         official / market / developer の 3 種採用パック
spec/             levels.json + clauses.json + スキーマ（evidence / report / attestation）
scheme/           A–E / A–D 評価スキームとルーブリック
evidence/         追記型エビデンスチェーンと再実行手順
examples/boost/   LEV-7 リファレンス実装とベンチマーク
publish/          labels 例 + 評価記録 JSON
docs/             DEVELOPER-JOURNEY などの長期ドキュメントと README 図版
```

### ガバナンスとコントリビューション

- ロールと権限：`governance/roles.json`；1 ページ概要：[GOVERNANCE.md](GOVERNANCE.md)
- コントリビューション：DCO 1.1 + DCT v1（`dsh-ct/1`、著作権譲渡なしの利用許諾）、[CONTRIBUTING.md](CONTRIBUTING.md) 参照
- マーク：`governance/mark-policy.md`（自動付与・取消可能・免責表記必須）
- 異議申立て：`governance/appeals.md`；AI は受付・計時・再確認のみ行い、最終判断は人間が実施
- 3 用途採用パック：`adoption/{official,market,developer}/`（`45` に基づく）

## ファミリーと謝辞

本プロジェクトは [PerryLink](https://github.com/PerryLink) が保守する DSH エコシステム群の 1 つで、仕様本文・チェッカー・レベル監査という「ものさし」を担います。ガイド、ジェネレータ、ホスト検証、ポータルは独立したリポジトリで管理されています。手作業の確認を減らせたなら **ぜひ Star を付けてください**——機能は増えませんが、次の開発者が探しやすくなります。

同エコシステムの先行プロジェクト `dsh-plugin-standard`（lanbaolu）とは資本・運営上の関係はなく、引用・比較時には出典を明記しています。

## License

- **本文 / 仕様 / ドキュメント / 翻訳**：CC BY 4.0（[`LICENSE-CC-BY`](LICENSE-CC-BY)）；改変時は [`MODIFICATION-POLICY.md`](MODIFICATION-POLICY.md) に従い Change Notice が必要；
- **コード / スクリプト / スキーマ**：Apache-2.0（[`LICENSE-APACHE`](LICENSE-APACHE)、特許許諾および防御的終了条項を含む）；
- **ライセンス概要**：ルート [`LICENSE`](LICENSE) は Apache-2.0 全文（GitHub 認識用）；デュアルライセンスの詳細は [`LICENSING.md`](LICENSING.md) を参照；
- **マーク / バッジ**：上記ライセンスとは独立した `governance/mark-policy.md` の適用対象；
- **コントリビューション**：DCO 1.1 + DCT v1（著作権譲渡不要）。

<p align="center"><sub>CC BY 4.0（本文）· Apache-2.0（コード）· コミュニティプロジェクト（DeepSeek 非公式）。</sub></p>


## 関連：HCB データ層（dsh-hcb）

HCB は本スタックの**データ／ゲートサブプロジェクト**です。ルール・チェッカー・ENTRY/FLOW/BOOST 定義は本リポジトリにあり、互換マトリクス・3 トラック宣言データ・capability risk・`hcb-gate/1` は [dsh-hcb](https://github.com/PerryLink/dsh-hcb) に置かれます。HCB は `dsh-levels/1` を消費し、3 トラックを単一スコアに圧縮せずチェッカーも代替しません——HCB が「何を宣言したか」に答え、dsh-standards が「実際に通過したか」に答えます。
