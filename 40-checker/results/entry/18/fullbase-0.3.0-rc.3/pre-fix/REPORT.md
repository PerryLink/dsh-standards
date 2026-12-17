# Entry18 base-only runtime — DSH 0.3.0-rc.3 (local, 2026-12-16)

**Status: run, not a pass.** This local base-only run wrote 18 rows: **0 verified, 17 partial, 0 failed, 1 external fixture error**. The error is the known deleted upstream `YuJunZhiXue/dsh-purge`; the CI workflow does not boot that shard and represents it as an externally **blocked** row (17 executed + 1 blocked). This directory preserves the raw local `--all` outcome, including the error, rather than relabelling it.

## Method

- Host: `@deepseek-ai/dsh@0.3.0-rc.3` (global npm install), Cordis `4.2.1`, Node `v24.22.3`, Linux x64.
- Base patch: `@deepseek-ai/dsh-base/cordis.patch.yml`; `dshVersionExpected = 0.3.0-rc.3`.
- Command: `node 40-checker/scripts/entry18-ci.mjs --all --dsh-root <global dsh> --expected-dsh-version 0.3.0-rc.3 --out 40-checker/results/entry/18/fullbase-0.3.0-rc.3`.
- Fixtures: `auto` selected 14 published tarballs, 3 git clones, and 1 external failure (no artifact). The run used a disposable farm; installed package scripts were skipped.
- Scope: ENTRY base-only (G0–G3). **Web profile, browser/client, FLOW, BOOST, MCP connections and tool execution were not run.** No host-gate reject is a plugin-code verdict.

## Results

- Compatibility gate: **11 reject, 6 admit**; the error row has no compatibility value.
- G3: **all 17 executed rows are partial**; only `liguobao__ds-harness-remote` has an active target row (1/2). The other 16 have 0 active target rows despite 6 admitted compatibility gates, which means their target rows did not activate in this composition.
- No sample reached `verified`. This is not a 18/18 production claim and not an upgrade of the 0.2.2-era evidence.
- `summary.json` is the raw aggregate: `{"verified":0,"partial":17,"failed":0,"error":1,"missing":0}`.

| row | fixture | compatibility | active target rows | status |
|---|---|---|---|---|
| `ci-diet` | published-tarball | reject | 0/1 | partial |
| `daily-log` | published-tarball | reject | 0/1 | partial |
| `DDDMUC__dsh-free-search` | published-tarball | reject | 0/1 | partial |
| `Ebony-Vinyl__dsh-our-free-model` | published-tarball | reject | 0/1 | partial |
| `howmp__dsh-pentest` | published-tarball | reject | 0/3 | partial |
| `kingcharleslzy-ai__dsh-purge` | git-clone | admit | 0/5 | partial |
| `liguobao__ds-harness-remote` | published-tarball | reject | 1/2 | partial |
| `mmparko__dsh-purge` | git-clone | admit | 0/4 | partial |
| `project-memory` | published-tarball | reject | 0/1 | partial |
| `qiushi` | published-tarball | admit | 0/1 | partial |
| `SeaOf0__dsh-redteam-model` | git-clone | reject | 0/11 | partial |
| `shaobeichen__dsh-pocket` | published-tarball | admit | 0/1 | partial |
| `status-rotator` | published-tarball | admit | 0/1 | partial |
| `telemetry` | published-tarball | reject | 0/1 | partial |
| `ui-auth` | published-tarball | admit | 0/1 | partial |
| `verification` | published-tarball | reject | 0/1 | partial |
| `ysr666__dsh-vision-router` | published-tarball | reject | 0/2 | partial |
| `YuJunZhiXue__dsh-purge` | none | — | —/— | error (fixture) |

## Comparison and stale history

- The 2026-11-14 entries (`../fullbase-rc3-20261114/`, `../fullbase-rc3-20261114-r2/`, `../webruntime-rc3-20261114*/`) are **0.2.2-rc.3-era history** and stale for the 0.3.0-rc.3 anchor.
- This run does not overwrite them. A future CI run uses the versioned `fullbase-0.3.0-rc.3` path, removes stale committed rows, downloads the 17 shards, synthesizes the blocked row and asserts the 17+1 denominator.
- The local base-only result is enough to say "0.3.0-rc.3 runtime was attempted"; it is **not** enough to declare 0.3.0 support, and it does not replace a web-profile/FLOW/BOOST rerun.

## Not claimed

No pass, no production readiness, no plugin-code failure verdict, no web/client result, no FLOW/BOOST result, no security audit.
