## 1.9.4 - 2026-12-29

- Compatibility: keep the checker and release SSOT aligned with DeepSeek Harness `0.4.0-rc.1` (tag `dsh-v0.4.0-rc.1`, commit `a27af8b`) and vendored `@deepseek-ai/cordis@4.3.0`; runtime cells for `0.4.0-rc.1` remain `not-run` in `SUPPORTED.md` until real host evidence exists.
- feat(spec): add `spec/version-lessons.json` (`dsh-version-lessons/1`) with its schema, `docs/what-changed-0.4.0-rc.1.md`, and `40-checker/scripts/generate-supported.mjs`; extend `spec/deprecations.json`, `spec/upgrade-queue.json` and `spec/releases.json` for the 0.4.0-rc.1 baseline.
- feat(checker): generalize `narrow-rc-range` detection to any 0.x rc line and harden DSH-CRAFT checks for hyphen README naming, pnpm `packageManager` version conflicts, host packages in runtime dependencies, and OIDC `registry-url` misuse.
- docs: add the 0.4.0-rc.1 baseline note to `SUPPORTED.md` without promoting any runtime claim.

## 1.9.3 - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## 1.9.2 — 2026-12-26

### Added

- feat(checker): add onboarding UX gate `UX-01`..`UX-05` (`checkOnboardingUx`) with CLI wiring and unit tests.

### Changed

- chore: DSH 0.4.x / Cordis 4.x compatibility and Windows test fixes.

## 1.9.0 — 2026-12-24

### Changed

- chore(spec): sync capability-watchlist to 0.4.0-alpha.1 and fix Windows PATH test
- chore(service-watch): refresh service baseline to DSH 0.4.0-alpha.1
- feat(cli): expose dsh-ai-taste CLI entry for AT-01..AT-09 checks
- feat(standards): freeze Compatum/1 boundary and add AT-01..AT-09 mechanical checker
- docs: freeze Compatum/1 author-declaration boundary vs dsh-hcb evidence layer

## 1.8.1 — 2026-12-19

### Fixed

- **0.3.0-rc.3 ENTRY target-row activation.** The base-only run could not activate target rows when the installed DSH was a Windows install read from WSL: the host has no `node-addon-require-builtin-linux-x64-gnu`, so `boot(..., bareModuleBaseUrl)` ignored the `--bare` farm and the Cordis loader fell back to the smoke config's project scope, which had no `package.json`/`node_modules`. `40-checker/scripts/bundle-smoke.mjs` now writes a real project scope and links the farm's `node_modules` (or the package under test) into it; `--bare` still works where the internal bridge exists. Regression tests: `40-checker/test/bundle-smoke.test.mjs`.
- **`entry18-web.mjs` host/platform compatibility**: resolve `dsh-app-boot` in nested (global npm) and hoisted layouts; import local modules by `file:` URL; invoke `npm.cmd` through a shell on Windows; report a G2-skipped bundle as a `compatibility-gate` block instead of a plugin failure; add opt-in `--exempt` (exact-version profile exemption, recorded as `method.exemption`, rows stay `verified-gate-reject`).
- **Windows env allowlist casing.** `sandbox-env.mjs` allowed `PATH`/`COMSPEC` only in uppercase; Windows exposes them as `Path`/`ComSpec`/`SystemRoot`, so child npm/cmd spawns lost them. Matching is now case-insensitive (secret-name filter unchanged). Test added in `sandbox.test.mjs`.
- **FLOW sample classification.** `flow-sample-ci.mjs` no longer labels an all-not-run journey `clean`; a blocked `J1.install` is classified `host-gate`.
- **BOOST harness provenance.** `examples/boost/lev12458-bench.mjs` derives its limitation text from the actual environment instead of hard-coding DSH 0.2.2-alpha.2 / Cordis 4.0.6-alpha.1.

### Changed

- **GitHub license detection fixed without changing intent.** The root `LICENSE` file is now the full Apache-2.0 text so GitHub reports `Apache-2.0` instead of `NOASSERTION`; the former dual-license notice moved unchanged to `LICENSING.md` (text CC BY 4.0 / code Apache-2.0 / marks / contributions). `package.json` still declares `Apache-2.0`, and `LICENSING.md` ships in the npm package.
- **Newer installed hosts are handled explicitly.** The default-anchor test now accepts a host that differs from the committed anchor and expects `suspect=true` when a host-derived anchor differs from the committed default, instead of requiring `suspect=false` for any host-derived anchor.
- **0.3.0-rc.4 is the current upstream host (2026-12-18), but is not this release's evidence anchor.** No 0.3.0 stable exists. The committed anchor and all evidence remain DSH `0.3.0-rc.3`; rc.4 was not re-verified here and is not claimed. Explicit checks can pass `--host-version 0.3.0-rc.4`.

### Verification

- `npm test`: **370 tests, 369 pass, 1 skipped, 0 fail** (Node `v24.22.3`, local host DSH `0.3.0-rc.4`). `node spec/compatum-validate.mjs`: 4/4 valid; `npm run test:fixtures`: exit 0.
- **ENTRY base-only (DSH 0.3.0-rc.3)**: **10 verified / 7 partial / 0 failed / 1 external fixture error** (`fullbase-0.3.0-rc.3/`; 2 clean + 8 `verified-gate-reject`; compatibility 11 reject / 6 admit). The 2026-12-16 pre-fix run is preserved in `fullbase-0.3.0-rc.3/pre-fix/`.
- **Real web profile**: the 7 base partials are **7/7 verified** (`realweb-0.3.0-rc.3/`; 4 clean + 3 `verified-gate-reject` under an explicit exact-version exemption). Combined: **17 executed rows all target-row active (6 clean + 11 gate-reject)**; 18/18 clean is not claimed. The 18th fixture (`YuJunZhiXue/dsh-purge`) remains externally unavailable (raw local error; CI blocked).
- **BOOST**: LEV-1/2/4/5/8 measured on rc.3 (`boost-0.3.0-rc.3/`); LEV-1/2/5/8 `supported`, **LEV-4 `refuted`** (Cordis 4.2.1 `emit` calls later listeners after a throw). LEV-3/6/7 not rerun.
- **FLOW**: 3/10 samples rerun on a fresh Linux rc.3 install (`flow/real-0.3.0-rc.3/`): `qiushi`/`status-rotator` J1/J2/J4 pass (J6 not-run), `ci-diet` host-gate blocked; totals 19 pass / 1 blocked / 20 not-run. Local-directory probe, not sandbox-attested `dsh-flow-evidence/2`; no FLOW `runtime` conclusion.
- **Not rerun**: sample20/sample60, client/web-runtime at rc.3, and the remaining 7 FLOW samples. No 0.2.2-era evidence was rewritten.

## 1.8.0 — 2026-12-16

### Added

- **0.3.0-rc.3 baseline (E5).** `spec/releases.json` is the new release/anchor SSOT: 27 released 0.2/0.3 versions with tag, commit, npm publish time, vendored Cordis, upstream Cordis pin, Node engine, and upgrade-guide count. The built-in defaults in `40-checker/src/manifest.mjs`, `40-checker/src/cli.mjs`, `40-checker/scripts/repo-anchor-check.mjs`, tests and docs moved to DSH `0.3.0-rc.3` (`181d6850adc0aee018af2e4d66def7f42f23e3be`) / Cordis `4.2.1` / Node `^24.22.3 || >=26.13.1`; the 0.2.2-rc.3 and 0.2.2-alpha.2 anchors remain as dated history. A test pins the default constants to the SSOT. `scripts/update-releases.mjs` regenerates the table; `scripts/release-watch.mjs` compares npm tags/versions without fetching or editing.
- **`dsh-standards compat <dir>` (E1).** A read-only range × released-host × evidence matrix (`dsh-compat-matrix/1`): admission uses the host's `includePrerelease: true` semantics, package-declared evidence comes from `dsh.compatum.evidence` and `dshWorkshop.compatibility.dshVersions`, and admitted-without-evidence is listed separately from admission. It flags the `<0.3.0` trap (which admits `0.3.0-rc.*`) and suggests `<0.3.0-0`, `^0.3.0-rc.3`, or `<0.4.0-0` for a 0.3 band. It never installs a host or executes plugin code. Tests cover admission, peer fallback, evidence, and boundary warnings.
- **`dsh-standards migrate <dir>` (E7).** Advisory scan of source, `package.json` and Cordis patches against `spec/deprecations.json` (20 entries, first-seen tags verified against DSH tags). Covers Cordis root/metadata/merge changes, tool registry/agent factories, session reads/session projections, office/document and environment/exec-host renames, CUA bundle retirement, and the `agent-loop.agents` deprecation. The corpus records that `agent-loop.agents` is ignored with a warning in 0.3.0-rc.2, not the guide's earlier "validation fails" wording. `docs/what-changed-0.3.0-rc.3.md` gives the author-facing map, including the three rc.3 guides filed under `v0.3.0-rc.2/`.
- **0.3.0 capability classification (E6).** `spec/capability-watchlist.json` classifies 40 services as judged/reserved/watch. `ctx.sessionData` now triggers `sessions:read` (and its create/open/fork/write/append methods trigger `sessions:write`); `appendPluginRecord` triggers `sessions:write`. Nine new reserved IDs (`agents:control`, `agent-presets:manage`, `skills:provide`, `commands:register`, `exec-host:connect`, `im:control`, `auth:account`, `dynamic-plugin:run`, `model:select`) are accepted for disclosure but remain outside the judged set and outside the 16-ID `compatum/1` registry.
- **E3/E4/E8 static preflights (1.8.0).** `dsh-standards profile <dir>` writes `profile-conformance/1` for a DSH profile's bundle list, bundle patch shape, row ownership/duplicates, profile patch shape and exact-version exemptions; host composition is always `not-run` and unresolved bundles produce `structural-incomplete`, never a pass. `dsh-standards preset <bundle>` checks `@deepseek-ai/dsh-agent-preset` `config.id`/`plugins` (including duplicate ids) as `preset-shape/1`. `dsh-standards skill <skills-root>` checks top-level skill discovery shape, required frontmatter, kebab-case names, invocation booleans and legacy keys as `skill-shape/1`. `dsh-standards readiness <package-dir>` combines `spec/upgrade-queue.json`, range admission, package-declared evidence and the migration scan into `upgrade-readiness/1`, separating `admitted-unverified` / `admitted-with-evidence` / `not-admitted`. `compat --target-host` evaluates admission for one target, including a target not in the releases table (E8 static half). None of these boot a host or activate a plugin; `docs/artifacts.md` lists the boundaries.
- **G4 client shape v2 (E2).** `dsh.client` must be an object with a non-empty `platform`; `inject`/`external` are string arrays; `immediately` is boolean; `external` must not request the package itself; `exports["./client"]` must resolve. A `react`/`react-dom` range that excludes 19.3.1 is a WARN. The registry (`dsh.plugin.json`) adapter now normalizes its client entry with a platform so existing registry fixtures keep passing. CRAFT CR-20 also detects React 18-era APIs (`ReactDOM.render`, `findDOMNode`, `unmountComponentAtNode`, `react-dom/test-utils`, `defaultProps`, `propTypes`).
- **React 19 documentation/static coverage.** 35/93 now list React 19 peer/types, the removed ReactDOM/findDOMNode/unmountComponentAtNode/test-utils/string-ref/legacy-context/function-defaultProps/propTypes set, the standard `useTheme`/`useMediaQuery`/`useMobile`/`useDocumentPortal`/`useDocumentViewport` props, `themeHooks()`/`responsiveHooks()`, dynamic `<pkg>/client` + `immediately`, and style-isolation (`__unstable_enable_client_isolation: style`) `@scope` rules. CRAFT CR-20 also detects string refs and legacy context.
- **CRAFT display metadata.** CR-11 now validates optional `locale/en.json`/`zh.json` `meta.detail` for a non-empty safe package-relative `.md`/`.markdown` path and file existence; the official packaging convention (subdirectory + top-level directory in `files`) is checked as a P1 WARN because the host runtime itself also resolves a root-level path. CR-04 checks a manifest `icon`/`exports["./icon"]` for a package-relative SVG/PNG/JPEG/WebP file within 256 KiB and package `files`. This is still a static check; the DSH detail-page fallback order is not executed.
- **DSH-CRAFT is shipped in 1.8.0.** `bin/dsh-craft.mjs` is a public bin; `30-DSH-CRAFT...md` joins the package files; all five READMEs and the 1.8.0 notes link the orthogonal 37-check track. The previous CRAFT commits were already on main but not packaged or listed in `bin`.
- **Host fingerprint.** `compat` records the resolved installed host (`dsh`, `cordis`, Node, platform) when available, separate from the declared/assumed anchor.
- **P0-6 sample/runtime output versioning.** `sample20-ci.mjs` and `sample60-ci.mjs` now write to `results/sample20-ci-<DSH>/` and `results/sample60-ci-<DSH>/` (defaulting to the current anchor, overridable with `DSH_SAMPLE_VERSION`); the workflows upload the matching paths. The entry18 workflow's blocked-row synthesis also writes the versioned `fullbase-<targetDshVersion>/` directory (not the old unversioned path). A test guards the script/workflow pair and the blocked-row path.
- **E6 service watch.** `spec/service-baseline.json` records the 139 `ctx.*` names from the rc.3 `capability-seams.md`. `scripts/service-watch.mjs` diffs a checkout against that baseline and `spec/capability-watchlist.json`, reporting additions, removals, stale watchlist entries and untriaged new services (`--strict` exits 1). It is a triage aid, not a capability verdict.
- **E4 MCP and tool static checks.** `dsh-standards mcp <bundle>` (`mcp-bundle/1`) checks `@deepseek-ai/dsh-mcp-client` config rows for `serverName` shape, `transport`, required `command`/`url`, duplicate names and inline secret literals. `dsh-standards tool <package>` (`tool-shape/1`) parses JS/TS with the vendored Babel parser and checks visible `ctx.tools.register`/`defineTool` object keys (`name`/`description`/`parameters`/`output`/`execute`), command keys (`name`/`description`/`handler`) and capability declarations. Non-literal/spread arguments are `not-checked`; neither command connects to a server or executes a tool.
- **P1 anchor semantics.** `repo-anchor-check.mjs --semantic` adds an advisory symbol-presence check without changing the structural drift exit code. High-signal moves found by the check were re-taken in 31/32/33/60 (fiber lifecycle, events/emit, registry, tools pipeline, LLM adapter, app-boot, credentials, agent-loop volatile, plugin-market, general defensive patterns, lifecycle/events tutorials). `--strict-semantic` can fail a release check on semantic mismatches. The optional heuristic still reports context false-positive prompts; it is explained as advisory.
- **Release checklist** (`docs/release.md`) now covers the anchor SSOT, Node pin, tests, REPO anchors including `--semantic`, service watch, versioned runtime outputs, SUPPORTED/README current-data rules, sidecar/reference-suite rules, and historical-result protection. `docs-api-lint.test.mjs` guards current normative code fences against removed APIs and guards the root template/remediation ranges.

### Changed

- README (five languages), README hard-number notes, `SUPPORTED.md`, `31`/`32`/`33`/`34`/`35`/`60`/`93`/`95`, `01`/`03`, `31-DSH-ENTRY`, `33-DSH-BOOST`, `docs/COMPATUM.md`, `docs/coverage.md`, `40-checker/README.md`, spec examples and Schemas, Compatum examples, publish examples, plugin template, and test fixtures now carry the 0.3.0-rc.3 anchors and new semantics. Historical data is explicitly dated rather than silently replaced.
- Runtime/CI jobs install DSH 0.3.0-rc.3, pin Node 24.22.3, and write to versioned output directories (`results/entry/18/fullbase-0.3.0-rc.3/`, `results/webruntime-0.3.0-rc.3/`, `results/sample20-ci-<DSH>/`, `results/sample60-ci-<DSH>/`). `samples/entry18.json` targets 0.3.0-rc.3; old artifact directories are preserved. A local base-only ENTRY run has now landed; web/FLOW/BOOST still have not been rerun.
- R-10 in `32` now reflects DSH vendor U4: `ctx.emit` runs all listeners, aggregates sync throws into `AggregateError`, logs async rejections, and skips listeners removed during dispatch; explicit dispatch remains necessary when observer failure must not fail the caller. The BOOST LEV-4/LEV-5 note marks the old evidence as historical and requires a 4.2.1 re-run for the new semantics.
- `publish/sidecar.json` is retained as the 2026-11-14 historical snapshot (checker 1.6.11); `publish/README.md` says so. Its anchors were not rewritten.
- `publish/index.example.json` removes the non-emitted `dsh-entry:unavailable` label and uses `dsh-entry:not-run`; `publish/level-labels.example.json` is dated 2026-12-16.
- `docs/COMPATUM.md` is Draft 0.11 and points to the new compat matrix; Compatum/1's 16-ID judged registry is unchanged.
- `31` now labels `dsh.kind` as a standard extension (the host `DshManifest` has no `kind` field), documents the dual-face client inference, and keeps `client`/host evidence from being silently merged.
- Adoption kit fixtures and market sample labels were moved to the current `^0.3.0-rc.3` / Cordis `4.2.1` range, with label record hashes recomputed; `adoption/entry/README.md` uses the current host example. Historical scan/FIELD-DATA files were not rewritten.
- Runtime result indexes distinguish the local 0.3.0-rc.3 base-only ENTRY run from history: `entry/18/RUNTIME.md` and `entry/18/README.md` point to `fullbase-0.3.0-rc.3/` (0 verified / 17 partial / 1 external error); `sample20-ci`, `sample60-ci` and `webruntime/REPORT.md` still carry `not-run` banners. Old rows remain history and are stale for the current anchor.
- The tag publish workflow now uses npm OIDC trusted publishing: it sets the registry explicitly and removes the stale `NODE_AUTH_TOKEN`/`registry-url` pair that generated a placeholder token and masked OIDC (the 2026-11-03 `NPM_TOKEN` secret had been revoked by the 2026-11-17 rotation). Root package `bin` paths no longer use the invalid `./` prefix. New tests guard both release preconditions.
- Research notes `20-研究底稿/B-Cordis契约可判定性矩阵.md` and `97-采纳可行性评估.md` received dated 0.3.0-rc.3 notes without rewriting their historical conclusions.

### Verified

- `npm test`: **366 tests, 364 pass, 2 skipped, 0 fail** (Node 24.22.3, local). Includes new compat, readiness, migration, watchlist, G4, profile, preset, skill, MCP, tool, sample-output, publish-workflow, semantic-anchor, service-watch and docs-lint tests.
- `node 40-checker/scripts/repo-anchor-check.mjs --host /home/yy/deepseek-harness --commit 181d6850...`: **361 anchors, 0 drift, 0 warnings**. `--semantic` reports 147 matched, 19 advisory mismatch prompts (context/prose heuristic) and 195 not-checked; structural exit remains 0.
- `node 40-checker/scripts/service-watch.mjs --host /home/yy/deepseek-harness --commit 181d6850...`: 139 current / 139 baseline, no additions/removals, 40 watchlist entries matched, 0 stale.
- `node 40-checker/scripts/release-watch.mjs`: npm latest/next = 0.3.0-rc.3; no unknown 0.2/0.3 version.
- `node bin/dsh-standards.mjs compat 40-checker/fixtures/good`, `readiness` and `migrate` were run locally; the fixture still exposes the expected `<0.3.0` admission trap.
- Good fixture L1–L3 on the real 0.3.0-rc.3 Cordis (vendor `4.2.1`) passed DSC-04..DSC-09; C-8.2 now PASS, retiring the old Cordis 4.0.5 WARN limitation.
- Entry18 base-only local run at 0.3.0-rc.3 (`fullbase-0.3.0-rc.3/`): **0 verified / 17 partial / 0 failed / 1 external fixture error**; compatibility 11 reject / 6 admit; only `liguobao__ds-harness-remote` has an active target row (1/2). The deleted `YuJunZhiXue/dsh-purge` is a raw local clone error; the CI workflow represents that shard as blocked (17 executed + 1 blocked). No sample passed G3.
- Not verified here: no 0.3.0-rc.3 web-profile/browser, FLOW or BOOST rerun. No old evidence was rewritten.

## 1.7.0 — 2026-11-14

### Added

- **`sessions:write` (issue #8).** The capability registry now has **16 IDs**: `sessions:write` sits after `sessions:read` with effect `write`, so a plugin that appends to a session log can declare that instead of overloading `sessions:read`. `sessions:read` semantics are unchanged.
  - Compatum: `spec/compatum.schema.json` updates `$defs.capabilityRegistry`, `$defs.capabilityEffects`, the `capabilities[].id` enum, the per-ID effect rule, `capabilities.maxItems`, and the `$comment` (15→16); `spec/compatum-validate.mjs` now enforces exactly 16 IDs.
  - Checker: `40-checker/src/declarations.mjs` adds `sessions:write` to the judged set and maps `session.append(...)` (e.g. `agent.session.append`) to it for C-11.2, with C-11.5 observation from the same trigger; `40-checker/test/checks.test.mjs` covers declared PASS and undeclared FAIL.
- **`examples/compatum/permission-rules-profile.json`** — the `dsh-permission-rules` capability shape (`fs:read`, `fs:write`, `network:egress`, `sessions:write`), declared/NOT-RUN. All four Compatum examples validate.
- Docs 31 §8.1 / 60 §2.2 / 81 / 00-index / spec README / `docs/COMPATUM.md` / `spec/remediation.json` now say 16 IDs and list the new trigger.
- **Compatum reference implementation.** `spec/compatum-reference.mjs` generates a `compatum/1` profile from the metadata a package already ships (`dsh.capabilities`, `engines.dsh`/`node`, `dsh.bundle`, `dshWorkshop.lifecycle`, `repository`) and runs it through the existing validator instead of re-implementing JSON Schema. It emits only one `declared` / `NOT-RUN` record, normalizes aliases, refuses a missing `dsh.capabilities` (`missing ≠ none`), refuses a dirty working tree, and can read the committed blob with `--from-git`. `spec/compatum-reference.test.mjs` adds 12 tests; `docs/COMPATUM.md` §3.5–3.6 document the generator and three checked package runs (one generated, two refused because no declaration exists at the anchored commit).

### Changed

- Version 1.7.0 (`package.json` + five READMEs).

### Verified

- `node spec/compatum-validate.mjs`: registry 16 IDs, 3 aliases, 16 effects; self-test 5/5 negative cases rejected; **4/4 examples valid** (the three existing examples still pass).
- `node --test spec/compatum-reference.test.mjs`: **12/12 tests pass** (explicit `[]`, fs/network, `sessions:write`, aliases/duplicates/unknowns, CLI, dirty-tree refusal, `--from-git`).
- Independent Python `jsonschema` 4.10.3: Draft 2020-12 metaschema OK; **4/4 examples** pass with `FormatChecker`.
- `DSH_GUIDE_DOCS=<fresh dsh-plugin-guide>/docs npm test`: 323 tests, 322 pass, 1 skipped, 0 failed. The default sibling guide checkout at `audit-2026-11-03/own/dsh-plugin-guide` is stale and fails the docs-anchor test; pointing `DSH_GUIDE_DOCS` at the current guide makes it green. The failure is pre-existing and unrelated to this change.
- Not verified here: no npm publish (local + `main` only), no runtime/host run for the new example.

## 1.6.12 — 2026-11-14

### Added

- **Reserved capability IDs (P1-6, 2026-11-14 rc3 audit).** `31-DS-C条款.md` §8.1 and `60-权限与标注规范.md` §2.2 now carry a reserved-id table for DSH `0.2.2-rc.3` host seams the standard does not judge yet: `computer:control`, `browser:control`, `mcp:manage`, `mcp:resources`, `ssh:connect`, `terminal:control`, `sandbox:override`, `approval:override`, `authorization:delegate`, `remote-access:use`, `session-log:egress`, alongside the pre-existing `mcp:client`, `browser`, `webhook:rule`, `theme:ui`, `client:ui`. The checker accepts reserved ids in C-11.1 (declaring one is never an "unknown capability id" FAIL) and reports C-11.5 as `NA` (not-run) for them; the C-11.2 FAIL surface is **unchanged** — a reserved id never satisfies a judged trigger (e.g. declaring `computer:control` does not cover a `ctx.shell` trigger). `spec/dsc-clauses.json` C-11.1 wording follows.
- **`40-checker/scripts/repo-anchor-check.mjs`** — mechanical re-take of every `REPO/<path>:<line>` evidence anchor against a read-only host checkout at a pinned commit: it proves the file exists, every referenced line is in range, and (for single-line anchors) points at a non-blank line, and prints the current line so the semantic match can be reviewed. 2026-11-14 run at `38a6a5c9`: **368 anchors across 31/32/33/35/60/93 → 0 drift, 0 warnings** after fixing three `docs/tool-catalog.md:9` anchors to `:8` (they pointed at a blank line). Evidence summary: `docs/repo-anchors-rc3-2026-11-14.md`.
- **rc3 runtime evidence landed (P0-4).** `40-checker/results/entry/18/fullbase-rc3-20261114/` (18 raw `dsh-entry18-fullbase/1` rows + `summary.json` + `REPORT.md`) and `40-checker/results/webruntime-rc3-20261114/` (18 row dirs + `REPORT.md`), downloaded from runs `43560480242` / `43560484422` by `40-checker/scripts/land-runtime-artifacts.mjs`. The 2026-10-31 alpha.2 evidence directories are untouched. ENTRY: 10 verified / 7 partial / 1 error (the `YuJunZhiXue/dsh-purge` fixture is not cloneable from CI). Web: 14/15 client-bearing rows `client-module-loaded`, 4/4 web-app rows, 2 host-gate rejects, 1 install failure (same fixture), so the run-level denominator gate is red. `40-checker/results/entry/18/RUNTIME.md`, `SUPPORTED.md` (new `checker 1.6.12` column, evidence anchor A13, A12 marked historical) and the counts paragraph were updated. The rc3 cell is **`partial`**, not `runtime`: the run was produced by the 1.6.11-era tree, attribution relies on the evidence being committed at the v1.6.12 release commit, and web 15/15 coverage was not reached.

### Changed

- `SUPPORTED.md`: counts re-derived at 2026-11-14 14:40 (398 legacy static results: `anchor.dsh=0.2.2-alpha.2` 241, no anchor 157; A12's 243/155 kept as the 05:23 snapshot, difference noted) and the matrix gained the `checker 1.6.12` column; §3 not-run conditions and §8 known limits updated to stop claiming rc.3 was never run.

### Fixed

- `.github/workflows/publish.yml`: skip an already-published version before `npm publish` and add a `concurrency` group, so a manual publish and a tag-triggered publish cannot race into `E409 Cannot publish over previously staged version` (the 1.6.11 red run). A re-run of a red tag run is now safe.

### Verified

- `npm test`: 322 tests, 321 pass, 1 skipped, 0 failed (Node 24).
- `node 40-checker/scripts/repo-anchor-check.mjs --host /home/yy/deepseek-harness`: 368 anchors, 0 drift, 0 warnings at `38a6a5c9`.
- `40-checker/scripts/land-runtime-artifacts.mjs` round-trips both GitHub Actions artifact zips into the committed directories; `REPORT.md` numbers match `summary.json` / each `probe.json`.
- Not verified: web denominator 15/15 — blocked by the private fixture and recorded as such instead of being papered over.

## 1.6.11 — 2026-11-14

### Changed

- **Anchors and default values move to DSH `0.2.2-rc.3`** (`dsh-v0.2.2-rc.3` = `38a6a5c9…`, 2026-11-13): `spec/reference-suite.json` → `dsh=0.2.2-rc.3` / `cordis=4.1.0` / `node >=24.9.0` (suite `1.1.0`, expected results unchanged; `limits` says the 11 expectations are still alpha.2-era evidence), five READMEs, `31-DS-C条款.md` §1.5/§3.3, `35` §7, `SUPPORTED.md`, `publish/*.example.json`, `spec/examples/*`, `spec/schemas/*` examples and `examples/plugin-template/package.json` now carry rc.3 / vendored cordis `4.1.0` (upstream `4.0.0-rc.11`) / `38a6a5c9…` / Node `>=24.9.0`. `0.2.2-alpha.2` + `4.0.6-alpha.1` + `ce7073d…` are kept only as dated historical anchors. **Only reports and examples that do not pass an explicit anchor are affected; committed `40-checker/results/**` keep their alpha.2 anchor and are stale for rc.3.**
- Runtime evidence CI re-pinned to rc.3: `entry18-runtime.yml` (install line, title, `--expected-dsh-version`) together with `40-checker/samples/entry18.json#targetDshVersion` (the pair must move together or `entry18-ci.mjs` throws), plus `web-runtime.yml`/`web-smoke.yml`/`lev6-capture.yml` `DSH_VERSION` and `40-checker/.github/workflows/plugin-verify.yml --runtime-version`. No rc.3 runtime result is committed yet, so `SUPPORTED.md` keeps `not-run` and says so.
- Node 22 jobs in `cross-platform.yml`, `governance.yml`, `round-robin.yml`, `surveillance.yml` and `40-checker/.github/workflows/plugin-verify.yml` moved to Node 24, matching `engines.node >=24.9.0`.
- `publish/README.md` + `index.example.json`: labels now use the `spec/levels.json` vocabulary (`dsh-flow:manual`, `dsh-boost:measured`, `dsh-entry:blocked`); `draft` / `lev7` / `unavailable` are documented as not emitted. `level-labels.example.json` shows a coherent rc.3 example (status `not-run` because no rc.3 evidence exists, asOf 2026-11-14).
- `SUPPORTED.md`: A7 now says the real host is `0.2.2-rc.3`; matrix gained `0.2.2-rc.2`/`0.2.2-rc.3` rows (all `not-run`/`NA`); counts re-checked at rc3 (243 alpha.2 anchors, 155 without anchor, 0 rc.2/rc.3; new A12).

### Fixed

- `31-DS-C条款.md`: §1.5 five-part anchor and §3.3 report example are rc.3; the 2026-10-30 alpha.2 anchor is fenced off as history; the C-2 three-value table now matches the checker (`peer-only` + satisfied → PASS with a weaker "peer substitute" note, no longer WARN); REPO line anchors re-taken at rc3 (`plugin-manager/src/index.ts` 873→969, `tools.ts` 108→109/149→150, `package-manifest/src/types.ts` `dsh` :28 and `DshManifest` :32-41, `cordis-host-runner/sandbox.ts` 8→7, `vendor/README.md` 19→15, `install-spec.ts` 69-92→70-93 and 94-95→131, `plugin-market-index/src/index.ts` ranges +3~4); `ctx.root.fiber.await()` keeps a future-only note (still valid in rc3).
- `35-三层开发建议与验收清单.md`: new §7.1 rc.3 baseline; the alpha.3 table is demoted to a dated §7.2 history; the "npm default semver ignores prereleases" claim is corrected (`>=0.2.2-0 <0.3.0` already includes `0.2.2-rc.*`).
- `93-开发建议-入门.md`: client example no longer uses the removed `@deepseek-ai/dsh-client-runtime` (and explains `dsh.client.inject` is informational, `external` is the module-table field); `--runtime-version` examples → `0.2.2-rc.3`; `engines.dsh` example → `>=0.2.2-0 <0.3.0`.
- `32-DS-R条款.md`: evidence anchors for `practices.md` moved to the rc3 path `skills/dsh-doc/references/practices.md` (same line, now marked "rc3 重取"); `20-研究底稿/B-…` only gained a dated history note, no row changes.
- `spec/schemas/conformance.schema.json`: `runtimeSource` enum drops `fallback` (the code only emits `cli`/`host`/`default`); description now states `suspect` is true for `default`.
- `40-checker/README.md` / `docs/coverage.md`: examples use rc.3, `--cordis-version 4.1.0`, and the anchor fallback is described as `default` (not `fallback`).

### Verified

- `npm test` (`node 40-checker/test/*.mjs test/*.mjs`): 321 tests, 320 pass, 1 skipped, 0 failed.
- `spec/examples/boost-card.example.json` `recordHash` and `spec/examples/flow-evidence.example.json` `chain.evidenceHash` recomputed after the anchor edits (spec-contract tests green).
- Checker default constants (`DEFAULT_RUNTIME_VERSION` / `DEFAULT_CORDIS` / `DEFAULT_COMMIT`) are `0.2.2-rc.3` / `4.1.0` / `38a6a5c9…` in this version (changed in the same release alongside the checker work); the README default tables match them.
- Not verified here: rc.3 runtime re-runs and the sidecar rebuild (evidence work owned by the checker changes), so `SUPPORTED.md` keeps every rc.3 cell `not-run`.

## 1.6.10 — 2026-11-13

### Fixed

- **C-11.5 no longer calls a static blind spot "over-declaration".** The clause fired for plugins that declare `fs:read`/`fs:write` and use `node:fs` directly, because the only trigger was `ctx.fs`; the remediation even told authors to delete a declaration they were really using. Direct `node:fs` reads/writes are now observation evidence (only for C-11.5 — they never produce a new C-11.2 FAIL), and `ctx.fs` reads/writes are observed separately instead of `fs:write` borrowing `fs:read`'s hit.
- **C-11.5 records `NA` instead of `WARN` when nothing can be observed**: no source files were scanned, or the capability has no static observation surface in this checker version (`credentials:provider`). Wording across `31-DS-C条款.md`, `60-权限与标注规范.md`, `spec/dsc-clauses.json` and `spec/remediation.json` now says "静态未观测（不等于未使用）" and no longer advises deleting a real declaration.

## 1.6.9 — 2026-11-08

### Fixed

- C-11.1 no longer emits a WARN when `dsh.capabilities` is a declared empty array. The clause only warns on a missing field; an empty array is the explicit "uses none" declaration, and C-11.2 still fails when a static trigger is observed but not declared. A freshly generated `dsh-plugin-start` skeleton now passes static ENTRY with hygiene 0.

### Verified

- `npm test`: 313 passed / 1 skipped / 0 failed.
- Generated `dsh-plugin-start` skeleton: local check exits 0, `blocking 0`, `hygiene 0`, no advice.

## 1.6.8 — 2026-11-07

### Added

- `conformance.schema.json`：`subject.source`（`package`/`registry`/`unknown`，可选加性）与 `checks[].howToEnable` 显式放行；`subject` 仍 `additionalProperties:false`，其余未知键照旧被拒。registry 报告（`dsh.plugin.json`，1.6.7 起输出 `source=registry`）现在可整份通过 schema。
- 离线包 `publish/dsh-standards-offline-1.6.8.tgz`：1,001,036 B，64 文件，sha256 `24117149e8dbc5ca44bc90e013461a6e1d385dd691c47d36e18728aa42a82fcb`；内层本地打包 911,496 B，sha256 `aa49e7d209eea37251d6a53851651eeb90692c2bea1e570f5c413c666c419e43`（npm 发布 tarball 911,485 B，sha256 `478716…`，差异仅 CHANGELOG）。

### Changed

- `publish/sidecar.json` 50 条按 1.6.7 代码重建（`checker=1.6.7`，sha `da6eeac`）：每包 ENTRY + security 两份报告，均显式 `--host-version 0.2.1-rc.5`，使 C-2 有判定而非 NA（不传时 1.6.7 默认把 C-2.1/C-2.2 记 NA/partial，实测 50/50）。50 个 tarball sha256 与 1.6.6 侧车逐条一致。
- C-2 相对 1.6.6 侧车：0 条 NA；ENTRY 口径 34 PASS / 16 WARN（1.6.6 侧车那 14 项是 ds-c 口径，7 条 C-2.1 FAIL 在 ENTRY 语义下记 WARN，security 块仍记 16 FAIL）；`dsh-session-superagent@0.10.4` 由 WARN→PASS（显式 host 0.2.1-rc.5 命中其声明；旧构建的占位默认 0.2.2-alpha.2 不命中）。

### Verified

- `npm test` 313/313。
- 102 份报告（50 ENTRY + 50 security + 2 registry）对 1.6.8 schema 全部 VALID；`source=sidebar`、未知 subject 键均被拒。
- `unshare -rn` 内 `npm install --offline` 离线包内 tarball，`dsh-levels 40-checker/fixtures/good --format json` exit 0、ENTRY `recognized`/`static`。

## 1.6.7 — 2026-11-07

### Added

- `check --host-version`：显式指定宿主版本；未知时 C-2.1/C-2.2 记 NA/partial + howToEnable，不再误报 FAIL。
- `--registry-dir`：读取 sidebar 形态的 `registry/`（`dsh.plugin.json`），输出 `subject.source=registry`，缺 package.json 的检查记 NA。
- Windows：`flow-collect` 用 `npm.cmd + shell` 调 npm pack，修 `EINVAL`。
- sidecar 扩到 50 条；security 块正式化（state/checks/summary/command，partial ≠ 安全审计）。
- 离线包 `dsh-standards-offline-1.6.6.tgz`（992,962 B，64 文件）。

### Verified

- `npm test` 313/313。
- sidebar 0.30.1 / TUI 0.19.0 默认 entry static：exit 1/blocking 1 → exit 0/blocking 0；显式 `--host-version 0.2.1-rc.5` 仍报真实 C-2.2 FAIL。

## 1.6.6 — 2026-11-07

### Fixed

- DSC-16 vendor-aware：`vendor/`、`node_modules/`、`third_party/`、`deps/` 路径，打包器 `//#region node_modules/...` 区间（按命中行判定库名），`schemastery`/`ajv`/`lodash` 库指纹/库形文件名，或同目录（`src/` 外）强证据，现在把 `eval`/`new Function` 降为 WARN（detail 记 `C-16.1` + `vendor: true`），不再进入 `security.blocking`。
- 新增 `--strict-vendor`（别名 `--no-vendor-exempt`）恢复 FAIL；默认行为对非 vendor 代码零变化。`vm.*`、`module._compile`、`process.binding`、危险子进程、base64+eval 永不豁免；`package.json` 依赖仅作佐证。
- `dsh-composer-history@0.8.16`（`lib/index.js:295` 内联 schemastery）由 fail/exit 1 → warn/exit 0；`--strict-vendor` 仍 fail/exit 1。
- conformance schema 的 `details[]` 新增加性 `vendor` 字段；31 号文 C-16、`CHANGELOG-RULES.md` 同步。

### Verified

- `npm test` 301/301；新增 3 个 fixture（bundle / vendor 路径 / 仅声明依赖的诱饵）与 2 个测试。

## 1.6.5 — 2026-11-07

- 31 号文 C-17 环境变量枚举的判定句与实现对齐（单独 PASS，同闭包出站才 WARN）。

## 1.6.4 — 2026-11-07

### Fixed

- `security.status` semantics: `pass` only when all eight checks are PASS and fully covered; WARN/partial → `warn`, NA/ERROR/not-run → `incomplete`, 15/16/17 FAIL → `fail`; new `security.partial[]`.
- `--scope security` no longer reports DSC-02 as blocking; `conclusion.status`, `headline` and `buckets.blocking` now agree.
- C-16 subprocess findings use C-16.3 with the right fix; advice gates never promote a WARN detail to FAIL.
- C-17 dynamic reads become `PASS/partial` (not full PASS); C-21 scans `devDependencies` and lists dependency names; C-21 stays WARN-only.
- `SECURITY.md`, `31-*`, `34-*` now ship in the npm package; README version is 1.6.x; conformance schema accepts `safety`, host-version fields and `security.partial`.
- Author Markdown/HTML render a `## Security (scope)` section (was invisible to `check` users); coverage contract updated.

### Verified

- `npm test` 299/299; 50 historical reports + 20 regenerated pass the schema; malicious samples still fail under security scope.
## 1.6.3 — 2026-11-07

- DSC-15: an install script that downloads code and then loads a literal path outside the package (`require('/tmp/...')`, URL, `../`) now FAILs; the variable form was already covered.

## 1.6.2 — 2026-11-07

### Fixed

- 红队加固：`process.env.HOME` 拼接凭据路径、`exec/spawn` 危险命令、安装脚本「下载后动态 require」、一层 read 别名、base64+eval、拆分 fetch 均能命中；恶意变体阻断从 1/11 升到 7/11，负对照误报 0/12。
- `ctx.credentials` 触发补入 C-11.2，声明 credentials:read 不再反报 C-11.5。
- 文档口径：C-15 读脚本正文、C-17 readdir 可判、C-21 WARN-only、coverage 12/14、security 块 partial/读法、SECURITY 支持版本、advice 链接改 guide 0.5.0（security.md）。
- 10 个真实包 DSC-15/17 FAIL 0/10。

### Verified

- `npm test` 282/282。
## 1.6.1 — 2026-11-07

### Fixed

- DSC-17 现在识别 `os.homedir()`/`HOME`/`DSH_HOME` 与 `.dsh`/`.ssh`/`credentials`/`tokens` 的组合，并对“读取后外发”判 FAIL；恶意样本 s2 由 pass 改为 fail/exit 1。
- DSC-15 现在读取 `scripts` 引用的本地 JS/SH 内容（限包内、≤512 KB），`curl|sh`、`base64 -d`、`eval`、读凭据、下载执行判 FAIL；普通构建脚本仍 WARN。
- 10 个真实包回归：DSC-17 0 误报，DSC-15 0 新增 FAIL。

### Verified

- `npm test` 274/274。
## 1.6.0 — 2026-11-07

### Added

- 安全层 DSC-15…22：生命周期脚本、动态执行、敏感文件、外联端点、混淆/二进制、提示词注入线索、供应链、来源/完整性。
- `--scope security`：22 项检查，DSC-15/16/17/21 为强制；默认 14 项判定不变，security 块内 FAIL 封顶 WARN。
- 威胁模型与宿主边界（`34` §十）：同进程全权限、capabilities 不被宿主读取、sandbox 仅子进程文件写、approval 仅 tool ask、`!!js` 可执行、client 可调 Remote。
- `SECURITY.md`（漏洞报告）、`spec/dsc-clauses.json` 22 父/113 条、`spec/remediation.json` C-15…22、coverage 口径 22。

### Verified

- `npm test` 269/269；恶意 fixture（curl|sh、eval、凭据读取、typosquat）在 security scope 下 FAIL；10 个真实包默认 entry 10/10 exit 0。
- 静态安全 PASS 不代表无恶意；检查器不能证明安全。

## 1.5.0 — 2026-11-07

### Added

- 真实运行时检查：`--runtime`/`--host` 自动解析已装 dsh，在临时 HOME/DSH_HOME + env 白名单 + 超时硬杀下跑 DSC-04–09；报告新增 `runtimeChecks`（executed/modes/durationMs/isolation/checks）。
- Ed25519 证据签名：`sign-evidence.mjs keygen|sign|verify`（node:crypto，零依赖），`docs/SIGNING.md` 说明密钥与信任边界。
- 沙箱加固：`setpriv --no-new-privs --bounding-set=-all`、`nofile/fsize` rlimit、`unshare -Urm` + 只读 bind，记录 `hardening[]/hardeningDegraded[]`。

### Fixed

- `incomplete` 只由「mandatory 且 not-run」触发；静态 `partial` 不再把 ds-c bundle 判成 incomplete（修复前 dsh-fast 静态 ds-c 为 incomplete/exit 2，修复后 pass/exit 0）。
- runtime-child 写 fd3 后立即退出，不再被插件 timers 拖到超时导致六项全 not-run。
- 裸 `--runtime` 对带入口 bundle 直接走 server-entry；无入口纯 patch bundle 仍需 `--host`。
- `conformance.schema.json` 加 `runtimeChecks`。

### Verified

- `npm test` 249/249；真实宿主 dsh 0.2.1-rc.5：dsh-fast/mcp-panel 的 DSC-04–09 出 P/NA/P/P/W/P，security-pack 20.9s 完成 G0–G3。
- Windows 11 + node 24.22.1 实测：check 结果与 WSL 逐字一致；sandbox 记 degraded（unshare/prlimit 缺失），`flow collect --sandbox` 因 `npm.cmd` 无法无 shell spawn 记 not-run。

## 1.4.1 — 2026-11-06

- 建议的 `docsUrl` 基址跟到 `dsh-plugin-guide@v0.4.6`（FLOW 示例修正版），不再指向 0.4.4。

## 1.4.0 — 2026-11-06

### Added

- 契约文件：`spec/schemas/conformance.schema.json`（dsh-conformance/1）、`spec/dsc-clauses.json`（14 父 + 60 子）、`spec/schemas/boost-card.schema.json` + 示例、`spec/examples/flow-evidence.example.json`、`spec/coverage-contract.md`。
- `notChecked[]`：NA/ERROR/partial 项带 `reason` + `howToEnable`，报告能回答“为什么没查、怎么才能查”。
- bundle/client 的 DSC-04–09 静态子集（PASS/WARN + partial），不再 8 项全 NA。
- sidecar 加 `title/repo/license/scope/checks/checkedBy/notChecked`，种 20 条真实插件。
- `check` 默认 `--entry-claim static --no-exec`，报告标注“未执行插件代码”；host 版本三态（显式/环境/受控探测），默认不执行 PATH 的 dsh。

### Fixed

- C-2 range 解析：支持 `>= 0.2.2-rc.1`、hyphen/x-range、`||`，prerelease 语义对齐 node-semver；合法范围不再误报 C-2.1，覆盖判断归 C-2.2。
- DSC-01 检查全部 `exports` 子路径与 `main` 的真实文件存在性，坏入口 FAIL。
- DSC-10 文件截断改为 `NA + coverage=partial` 并明示截断位置，不再假报 ERROR。
- advice：54 条规则 docsUrl 改到具体小节；C-11.4/C-12.4 同证据合并；`package.json#field` 补 `file:line`。
- 文档纠偏：删除 BOOST 的 -17%/-33%/-25%、「保证更省」、「token 直接计价」，明确「BOOST 与 FLOW 不可比、性能未证实」。
- README/SUPPORTED 对齐 1.4.0，补 Windows 行与 14 项默认检查说明。

### Verified

- `npm test` 232/232。

## 1.3.0 — 2026-11-06

### Added

- `check [dir]` 子命令：默认 cwd、Markdown 报告（一句结论、≤3 条优先修复、分桶全表、advice、免责声明），`--json` 与 `--html`（单文件、内联 CSS、零依赖）。
- `spec/schemas/advice.schema.json`（`dsh-advice/1`），advice 逐条过 schema。
- 证据主体绑定：`--flow-evidence --dir` 校验 name/version/treeSha256/tarball 哈希，不一致即 `invalid`。
- CI 归属：collector 写 `producer.runUrl/repository/commit`，audit 标 `attestation: self-declared|ci`（不升级 claimLevel）。
- sidecar 生成（`publish/sidecar.json`，`dsh-market-sidecar/1`）、每日过期/撤回 workflow、离线包（~580 KB）。
- `SUPPORTED.md`（host × node × checker 矩阵 + 证据锚）与 `CHANGELOG-RULES.md`（规则级变更与影响面）。

### Fixed

- coverage 按全部 14 项统计，`na/notRun/error` 不再为 0；未查 C-3.1/3.2/3.5 时 `entryBlocking.pass=false`，并输出 `checked/notChecked`。
- 默认 runtime 锚改为宿主实际版本（`anchor.runtimeSource=host`），与 `--runtime-version` 不一致时 `anchor.suspect=true`；不再固定 `0.2.2-alpha.2`。
- 报告分三桶：`blocking`/`hygiene`（DSC-11/12/13 声明类）/`notChecked`，text 分组渲染，JSON 加 `buckets/metrics/headline`。

### Verified

- `npm test` 193/193（含 root `test/`）。

## 1.2.2 — 2026-11-06

- FLOW 沙箱：`flow collect --sandbox` 在 `unshare -Urn` + `prlimit` 下运行，记录 `sandbox{}`；env 白名单硬断言 token 不在子进程；进程组超时击杀；`producer.kind=sandbox` 仅当隔离项全部生效，否则 `sandbox-degraded` 且 audit 永不 runtime。测试 152 → 159。
- 发布包：`npm test` 改为 `run-tests.mjs`，未随包分发的 test 目录不再导致安装后测试失败。

## 1.2.1 — 2026-11-06

- **V2 核验修复**：`level-audit` 不再把结构自洽的 self-attested/ci-attested `dsh-flow-evidence/2` 判成 FLOW `runtime`。只有 `claims.claimLevel=sandbox-attested` 或 `producer.kind=sandbox` 才允许 `runtime`；self/ci 的 `passed` 计数保留但 state 记 `not-run`，reason 为 `<claimLevel> evidence; runtime requires sandbox-attested`。`spec/flow-evidence.schema.json` 的 `claims`/`producer.kind` 补充了该判定说明。`advice[]` 新增 `gate`（该 check 的最终结果 PASS/WARN/FAIL），`severity` 跟随 `gate`：ENTRY static claim 把 DSC-02 降为 WARN 时，C-2.1 的 FAIL detail 仍保留在 `reason`，但 advice severity 为 WARN。测试 150 → 152。
- **FLOW 证据链**：新增 `spec/flow-evidence.schema.json`（`dsh-flow-evidence/2`）与 `40-checker/src/flow-evidence.mjs`。`level-audit --flow-evidence` 只接受 v2；v1（`dsh-flow-journey/1`、`dsh-flow-runtime/1`）与裸 `{Jx:{status}}` 标 `deprecated`，不计 pass。每个 J 须有 `checks[]` 且全部 `exitCode === 0`、断言成立、至少一条非 `static` 观测检查才计 pass（`warn`/`blocked`/`na`/`static` 不计 8/8）。v2 的 `chain.evidenceHash` 由 audit 重算，改动一个字节即 `invalid`。
- **collector**：新增 `40-checker/bin/dsh-flow-collect.mjs`（根入口 `bin/dsh-flow-collect.mjs`，并支持 `dsh-levels flow collect`）。只读副本 + 前后 `treeSha256` 一致、`npm pack --ignore-scripts` 的 integrity/tarballSha256、`git rev-parse` commit、临时 HOME/DSH_HOME、失败五要素提示（子检查/命令/exitCode/stderr 末 20 行/日志绝对路径 + 条款锚）；前置缺失记 `blocked` 且 exit 0，真失败 exit 1。
- **安全**：新增 `40-checker/src/sandbox-env.mjs` 白名单 env。`src/cli.mjs` 的 runtime-child/bundle-smoke 子进程、`bundle-smoke.mjs`/`runtime-child.mjs` 进程内 boot、`m2-runner.mjs`、`journey-runtime.mjs`、`journey-config-observe.mjs`、`flow-sample-ci.mjs`、`host-farm.mjs`、`entry18-web.mjs` 不再把 `process.env` 透传给被检插件/宿主 boot。
- 测试 137 → 149（新增 `40-checker/test/flow-evidence.test.mjs`：v1 不再 pass、v2 伪造 checks/exitCode 不 pass、篡改链路 invalid、blocked 不判 fail、collector 产物可被 audit 读取、失败五要素提示、env 白名单）。
- 发布包不再包含 `40-checker/test`：该目录依赖仓库内 fixtures，装到用户环境后无法自测，`npm test` 会在 tarball 内失败。`npm test` 152/152。

## 1.2.0 — 2026-11-06

- 新增**建议管道**：`spec/remediation.json` 提供 68 条规则（`details[].item` ∪ `checks[].clause` ∪ G0–G4），`40-checker/src/remediation.mjs` 的纯函数 `joinAdvice(report, rules, docsBase)` 把 FAIL/WARN detail 连接成 `advice[]`；无 detail 的运行时 FAIL 用 `check.clause` 兜底（C-4/C-14）。
- `buildReport()` 输出新增**加性** `advice[]`（key/severity/title/why/fix/docsUrl/source/version/evidence），不改任何 check 构造、不改判定与 exit code；CLI 新增 `--advice`（默认开）与 `--no-advice`。
- 建议文档统一指向 `dsh-plugin-guide` 的 v0.4.3：`docsUrl = https://github.com/PerryLink/dsh-plugin-guide/blob/v0.4.3/ + docs`；规则表 `docs` 只存 `文件#锚点`。
- 新增 `40-checker/test/remediation.test.mjs`：规则表覆盖全集、fixture 无 `ruleMissing`、本地 guide 锚点存在、severity/merge/兜底/纯函数回归。测试 128 → 137。

## 1.1.2 — 2026-11-04

- 修复 1.1.1 的发布失败：vendored `@babel/parser` 的 `node_modules/` 被根 `.gitignore` 忽略，CI checkout 缺依赖导致 `npm test` 失败。现在 force-add 四个 vendored 包（约 2 MB），并加 1.1.2 的回归说明。
- 无行为变化；128 tests 仍全绿。

## 1.1.1 — 2026-11-04

- AST 解析失败的语义修正：一个**非入口**文件解析失败时，C-11.4/C-12.4 记 `NA/not-run`、coverage `partial`，不再把整条强制检查打成 ERROR/incomplete；只有所有可分析文件都失败时才保持 ERROR/not-run。第三套 holdout 的 `dsh-expert-team` 暴露了这个 bug。
- 新增 fixture `parse-error-nonentry` 与 1 条测试；127 → 128。

## 1.1.0 — 2026-11-04

- DSC-10 改为**真 AST**（vendored `@babel/parser`，支持 JS/TS/JSX；无运行时 npm 依赖）。只分析入口模块 + 本地相对 import 闭包；包导入/解析不到/`.d.ts` 记 C-10.3 coverage note（not-run），不再用行首正则。
- C-11.4 / C-12.4 改为 AST 字符串上下文：注释、等值比较、`console.*` 与 `desc`/`message`/`help` 等文档字符串不 WARN；`.set()`/`.resolve()`、`mode`/`sandboxPolicy`/`sandbox_permissions`、spawn/exec 的 `--add-dir` args 仍 WARN；未知上下文保守 WARN。
- 声明文件 `.d.ts` 没有运行期行为，跳过 AST 扫描，避免一条坏声明把整条检查打成 ERROR。
- 测试 110 → 127；新增 fixture `import-local-side-effect`、`import-package-only`、`import-parse-error`、`c12-doc-string`、`c12-command-arg`、`declaration-file`。

## 1.0.7 — 2026-11-04

- DSC-10 C-10.2 补齐“立即 `void main()`”：入口顶层 `void name()` 现在记 advisory WARN（此前只查 await/timer/process.on/env/globalThis）。
- DSC-11 C-11.4 / DSC-12 C-12.4：注释与等值比较（`===`/`!==`/`==`/`!=`）中的 `danger-full-access`/`--add-dir` 字面量不再 WARN；可执行上下文与普通字符串仍 WARN。5 个上下文盲案例驱动（dev 的 router/skill-mcp、holdout 的 skill-mcp、自家的 github-bot、89 条的 github-bot）。
- 新增 fixture `import-void-main`、`c12-comment`、`c12-compare`、`c12-grant`、`c12-string`；测试 105 → 110。

## 1.0.6 — 2026-11-04

- DSC-10：没有任何源文件可扫时记 **NA / not-run**，不再记 WARN（条款三值表本来就写“入口不可读 → NA”）。去掉 dev 上最后 3 条“no source scanned”噪声。
- 新增 fixture `no-source`；测试 104 → 105。

## 1.0.5 — 2026-11-04

- C-10.1/C-10.2 也改为只扫**入口模块**，与 C-10.4 一致；随包的 samples/probes/selfcheck 不再命中（89 条里 8/9、dev 里多条属于这一类）。
- C-10.4 不再把只读 `openSync` 当写操作（它没有写标志）。
- 新增 fixture `import-open-readonly`，扩展 `import-side-effect-nonentry`（根目录 selfcheck，含 globalThis）；测试 102 → 104。

## 1.0.4 — 2026-11-04

- DSC-10 新增 C-10.4：入口模块顶层 fs 写操作（`writeFileSync`/`appendFileSync`/`mkdirSync`/`rmSync`/`unlinkSync` 等）与子进程调用（`execSync`/`execFileSync`/`spawnSync` 等）记为 advisory WARN，仍然永不 FAIL。
- C-10.4 按条款只扫**入口模块**；同一行出现在随包发布的自检脚本里属于 C-10.3（not-run），不命中。
- 新增 fixture `import-side-effect`、`import-side-effect-nonentry` 与 3 条回归测试；测试 99 → 102。

## 1.0.3 — 2026-11-03

- Published from GitHub Actions with npm provenance (OIDC); local token publishes are retired.

## 1.0.2 — 2026-11-03

- L1–L3 run in a child process and are hard-killed on timeout; a blocked event loop is reported as `not-run`, never a pass.
- `dsh.capabilities` / `dsh.labels` warnings are advisory: still reported, no longer flip the verdict.
- A `g4` client-shape failure now fails DSC-01 instead of being dropped.
- `private: true` and workspace roots report NA instead of WARN/FAIL.
- A directory without `package.json` returns exit 3 (usage), matching `dsh-levels`.

## 1.0.0 — 2026-11-03

- First 1.x release: `dsh-standards` becomes the public execution umbrella — it ships the conformance checker, the level audit and the canonical specification files.
- Public commands: `dsh-standards` (checker) and `dsh-levels` (three-layer audit).
- The prose guide lives in `dsh-plugin-guide`; the low-level rule text stays in `dsh-plugin-spec`.

## 1.0.1 — 2026-11-03

- 打包：`files` 收窄，不再把 `40-checker/results/` 打进 npm 包（此前包含第三方插件结果、截图与本机路径）。
- 文档：`npx dsh-levels` 会装到第三方包，改为 `npx -p dsh-standards dsh-levels`；修正不存在的 `bin/` 路径；测试数 73→98。
- CLI：`dsh-standards --help` 首行显示自己的包名与版本。
- 检查器：`exports["."]` 指向缺失文件时不再回退到 `main`。

# Changelog




## 1.9.1 — 2026-12-24

- Compatibility update for DeepSeek Harness 0.4.0-alpha.1.

## 1.8.10 — 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## 1.8.9 — 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## 1.8.8 - 2026-12-20

### Changed

- **FLOW J7 manual-fallback wording (issue #9).** R7 in `32-DSH-FLOW顺畅规范.md` and the J7 check in `spec/levels.json` now state that when the host has no success-path `name@version` start line, a live plugin-inventory active row joined to its bundle version is `manual` evidence only; `runtime` still requires an emitted start line. Added the contract test in `40-checker/test/levels.test.mjs`; no schema, checker runtime, or host change.


## 1.8.7 - 2026-12-20

### Changed

- **Back to pure OIDC trusted publishing.** The npm Trusted Publisher is now configured, so the guarded `NPM_TOKEN` fallback and its `continue-on-error` OIDC step were removed, and the repository test forbidding static npm tokens was restored. Tag releases now publish through OIDC only, with provenance; no runtime changes.

## 1.8.6 - 2026-12-20

### Fixed

- **Windows checkout compatibility for the publish-workflow test.** The new `continue-on-error` assertion matched LF-only newlines, while Windows checkouts use CRLF, so cross-platform CI failed. The test now accepts `?
`. No package/runtime changes; 1.8.5 was the first green tagged publish.

## 1.8.5 - 2026-12-20

### Fixed

- **The OIDC step no longer fails the run before the fallback.** Marked the OIDC publish step `continue-on-error: true` and run the guarded NPM_TOKEN fallback when its outcome is failure. v1.8.4 was published by the fallback but its tag run stayed red at the OIDC step; v1.8.5's tag run is the first green publish. No runtime code changes.

## 1.8.4 - 2026-12-20 (npm published; tag run red)

### Fixed

- **Fallback guard after OIDC failure.** The v1.8.3 publish run failed at the OIDC step and skipped the NPM_TOKEN fallback because the fallback `if` did not include `failure()`. v1.8.4 adds the explicit failure guard and pins it in the workflow test. The 1.8.3 tag never published to npm; no runtime code changes.

## 1.8.3 - 2026-12-20 (not published)

### Fixed

- **Publish workflow fallback for packages without a configured npm Trusted Publisher.** OIDC trusted publishing stays primary; if the registry rejects the OIDC exchange (ENEEDAUTH), a guarded `NPM_TOKEN` step publishes with provenance instead. The workflow-policy test now asserts the primary publish step stays OIDC-only and the fallback is reachable only after the OIDC step fails.

## 1.8.2 - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## 1.6.10 — 2026-11-13

### Fixed

- **C-11.5 no longer calls a static blind spot "over-declaration".** The clause fired for plugins that declare `fs:read`/`fs:write` and use `node:fs` directly, because the only trigger was `ctx.fs`; the remediation even told authors to delete a declaration they were really using. Direct `node:fs` reads/writes are now observation evidence (only for C-11.5 — they never produce a new C-11.2 FAIL), and `ctx.fs` reads/writes are observed separately instead of `fs:write` borrowing `fs:read`'s hit.
- **C-11.5 records `NA` instead of `WARN` when nothing can be observed**: no source files were scanned, or the capability has no static observation surface in this checker version (`credentials:provider`). Wording across `31-DS-C条款.md`, `60-权限与标注规范.md`, `spec/dsc-clauses.json` and `spec/remediation.json` now says "静态未观测（不等于未使用）" and no longer advises deleting a real declaration.

## 2026-11-04 — 0.2.2-alpha.3 baseline in the three-level docs

- Add the 0.2.2-alpha.3 baseline table and six PR-review evidence gates to `35`.
- Carry the baseline into `31` (ENTRY), `32` (FLOW R6) and the `33` BOOST card.
- Fix the ENTRY checklist: Node `>=24.9.0`, `engines.dsh` precedence from 0.2.1-alpha.4, frozen lockfile / release-age evidence.

## 2026-11-03 — Node 24.9 baseline
- Require Node >=24.9.0 to match DeepSeek Harness 0.2.2-alpha.3.

## 2026-11-02 — P0–P2, Apache-2.0, and attestation migration

- Renamed certificate → attestation (`dsh-attestation/1`, `DSH-ATT-*`,
  `publish/attestations/`); historical docs carry a migration banner.
- Added the gap ledger (43), role governance (44), and three-purpose kits (45).
- Added `scheme/`, `spec/clauses.json`, `spec/reference-suite.json`,
  `spec/schemas/report.schema.json`, `evidence/` hash chain.
- Added G4 static check, clause-map, stale-check, surveillance, dashboard.
- Added developer/official/market kits and `publish/verify.mjs` / `verify.html`.
- CI: governance checks, 73 tests, attestation verify, shell syntax, cross-platform matrix.
- License: text CC BY 4.0 with a required Change Notice; code Apache-2.0 (D-013); marks separate.
- Cross-repo: portal `f882144`, guide `e75cd9f`, kit `9897213`, catalog `a272d06`, certification `2f27666`, cert-mcp `4f0cf72`.
