# Entry18 runtime — DSH 0.3.0-rc.3 (base-only + real web profile, 2026-12-17)

**Status: base-only G3 = 10 verified / 7 partial / 0 failed / 1 external fixture
error; the 7 base partials are verified in the real web profile. All 17 executed
packages now have every target row active in a real profile. Combined verdict:
6 clean + 11 `verified-gate-reject`; 1 externally unavailable fixture.**

The previous 2026-12-16 raw local run (0 verified / 17 partial / 1 error) is
preserved under `pre-fix/` with its own REPORT and summary. It is not
rewritten. The 0.2.2-era directories are untouched and remain stale history.

## Method

- **Host:** installed `@deepseek-ai/dsh@0.3.0-rc.3` (Cordis `4.2.1`, loader
  `1.2.1`), Node `v24.22.3` (Linux x64, WSL2) for the base-only run.
- **Base layer:** `@deepseek-ai/dsh-base/cordis.patch.yml`;
  `dshVersionExpected = 0.3.0-rc.3`.
- **Command:**
  ```bash
  node 40-checker/scripts/entry18-ci.mjs --only <id> \
    --dsh-root /mnt/c/Users/zzhdz/AppData/Roaming/npm/node_modules/@deepseek-ai/dsh \
    --expected-dsh-version 0.3.0-rc.3 \
    --out 40-checker/results/entry/18/fullbase-0.3.0-rc.3
  node 40-checker/scripts/entry18-ci.mjs --summary \
    --out 40-checker/results/entry/18/fullbase-0.3.0-rc.3
  ```
  All 18 ids were run individually (six at a time); the aggregate was produced
  with `--summary`. The 18th id (`YuJunZhiXue__dsh-purge`) remains a raw local
  fixture error (deleted upstream); the CI workflow's documented equivalent is
  a **blocked** row, so the CI denominator is 17 executed + 1 blocked.
- **Fixture selection:** auto — 14 published tarballs, 3 git clones, 1 external
  failure. Installed package scripts are skipped.
- **Real web profile (the seven base partials):** `entry18-web.mjs` with the
  real web app, profile `wr`, manual profile symlink, launch token redacted.
  Those boots ran on Windows Node `v24.22.1` because the Linux side of this
  machine has no usable native binding for the real profile path. Details and
  caveats: `../realweb-0.3.0-rc.3/REPORT.md`.
- **`entry18-ci --web` negative probe:** `shaobeichen__dsh-pocket` and
  `ui-auth` were also run through base + web-app patches inside `bundle-smoke`
  on the Linux rc.3 install. Both rows are blocked with
  `startup failed: 3 required plugins did not activate` (webserver
  `webStartup`, web-runtime `webServer, webStartup`, connection `webStartup`);
  the web-app rows need launcher-provided services that `bundle-smoke` does
  not supply. This is host-profile evidence, not a plugin failure:
  `../websmoke-0.3.0-rc.3/REPORT.md`.

### Root cause of the 2026-12-16 0-verified result

The DSH install is a Windows npm install read from WSL. It contains only
`node-addon-require-builtin-win32-x64-msvc`, so under Linux Node the host's
internal module-loader bridge is unavailable. In that state
`boot(..., bareModuleBaseUrl)` ignores the `--bare` farm and the Cordis loader
falls back to resolving bare package names from the **config project's**
package scope (`<config-dir>/.cordis/resolve.mjs` +
`import.meta.resolve`). `bundle-smoke.mjs` created its config in an empty
temporary directory with no `package.json`/`node_modules`, so every target row
failed with `ModuleNotFoundError: Cannot find package '<name>'` before the
plugin was imported; only one disabled include wrapper had been counted as
active. This was a harness/host-resolution problem, **not** a plugin-code
failure and not a compatibility verdict.

### Fixes landed in the harness

- `40-checker/scripts/bundle-smoke.mjs`: write a real project scope next to the
  smoke config (`package.json`, and `node_modules` linked to the farm's
  `node_modules` or to the package under test), so the fallback resolver sees
  the same package set as the farm. The `--bare` path still works where the
  internal bridge exists.
- `40-checker/scripts/entry18-web.mjs`: resolve both nested and hoisted DSH
  dependency layouts; import local modules by `file:` URL; run `npm.cmd`
  through a shell on Windows; optionally write an exact-version profile
  exemption (`--exempt`); report a G2-skipped bundle as `blocked` at the
  compatibility gate instead of a plugin failure.
- `40-checker/src/sandbox-env.mjs`: match allowlist env names
  case-insensitively so Windows `Path`/`ComSpec`/`SystemRoot` survive into
  child processes.
- Tests added: `40-checker/test/bundle-smoke.test.mjs` (fallback scope
  resolves target rows; no-bare scope; missing target stays partial, never
  verified) and the Windows-casing allowlist test in `sandbox.test.mjs`.
- BOOST harness: its limitation text now derives from the run environment
  instead of hard-coding 0.2.2-alpha.2 (see `../boost-0.3.0-rc.3/REPORT.md`).

## Base-only results (10 verified / 7 partial / 1 error)

Compatibility of the 17 executed rows: **11 reject / 6 admit**. Base G3
verified rows: 2 clean (`qiushi`, `status-rotator`) + 8 `verified-gate-reject`.
The seven partial rows wait for web-app services; they are completed by the
real web profile below.

| row | fixture | compatibility | base active target rows | base | real-web | combined |
|---|---|---|---|---|---|---|
| `DDDMUC__dsh-free-search` | published-tarball | reject | 1/1 | verified | — | verified-gate-reject |
| `Ebony-Vinyl__dsh-our-free-model` | published-tarball | reject | 1/1 | verified | — | verified-gate-reject |
| `SeaOf0__dsh-redteam-model` | git-clone | reject | 0/11 | partial | 11/11 (exempt) | verified-gate-reject |
| `YuJunZhiXue__dsh-purge` | none | — | — | error (fixture) | — | externally unavailable |
| `ci-diet` | published-tarball | reject | 1/1 | verified | — | verified-gate-reject |
| `daily-log` | published-tarball | reject | 1/1 | verified | — | verified-gate-reject |
| `howmp__dsh-pentest` | published-tarball | reject | 2/3 | partial | 3/3 (exempt) | verified-gate-reject |
| `kingcharleslzy-ai__dsh-purge` | git-clone | admit | 4/5 | partial | 5/5 | verified |
| `liguobao__ds-harness-remote` | published-tarball | reject | 2/2 | verified | — | verified-gate-reject |
| `mmparko__dsh-purge` | git-clone | admit | 3/4 | partial | 4/4 | verified |
| `project-memory` | published-tarball | reject | 1/1 | verified | — | verified-gate-reject |
| `qiushi` | published-tarball | admit | 1/1 | verified | — | verified |
| `shaobeichen__dsh-pocket` | published-tarball | admit | 0/1 | partial | 1/1 | verified |
| `status-rotator` | published-tarball | admit | 1/1 | verified | — | verified |
| `telemetry` | published-tarball | reject | 1/1 | verified | — | verified-gate-reject |
| `ui-auth` | published-tarball | admit | 0/1 | partial | 1/1 | verified |
| `verification` | published-tarball | reject | 1/1 | verified | — | verified-gate-reject |
| `ysr666__dsh-vision-router` | published-tarball | reject | 1/2 | partial | 2/2 (exempt) | verified-gate-reject |

`summary.json` is the raw base aggregate:
`{"verified":10,"partial":7,"failed":0,"error":1,"missing":0}` (verdicts:
`verified` 2, `verified-gate-reject` 8, `partial` 7, `error` 1).
`combined-summary.json` is the machine-readable base + real-web view
(counts: executed 17, baseVerified 10, basePartial 7, webVerified 7,
combinedVerified 17, clean 6, verifiedGateReject 11, externallyUnavailable 1).

## Real web profile (7/7 verified)

| id | base | web active/target | G2 | verdict | note |
|---|---|---|---|---|---|
| `shaobeichen__dsh-pocket` | 0/1 | 1/1 | admit | verified | |
| `ui-auth` | 0/1 | 1/1 | admit | verified | host-transport warnings, row active |
| `mmparko__dsh-purge` | 3/4 | 4/4 | admit | verified | |
| `kingcharleslzy-ai__dsh-purge` | 4/5 | 5/5 | admit | verified | git HEAD 1.8.12 vs pinned 1.6.67 |
| `SeaOf0__dsh-redteam-model` | 0/11 | 11/11 | reject | verified-gate-reject | `--exempt` exact version |
| `howmp__dsh-pentest` | 2/3 | 3/3 | reject | verified-gate-reject | `--exempt` exact version |
| `ysr666__dsh-vision-router` | 1/2 | 2/2 | reject | verified-gate-reject | `--exempt` exact version |

See `../realweb-0.3.0-rc.3/REPORT.md` and its `summary.json` for hashes,
method and caveats. **Not 18/18 clean**: 11 of the 17 executed rows remain
gate-rejected; the web profile's three gate-rejected rows required an explicit
exact-version exemption. The manual profile symlink is not `dsh plugin add`.

## Other rc.3 runtime evidence

- **BOOST:** `../boost-0.3.0-rc.3/REPORT.md` — LEV-1/2/4/5/8 measured on the
  rc.3 host: LEV-1/2/5/8 `supported`, LEV-4 `refuted` (Cordis 4.2.1 `emit`
  now calls all listeners after a throw). LEV-3/6/7 were not rerun.
- **FLOW:** 3 of the 10 samples were rerun on a fresh Linux install of
  `@deepseek-ai/dsh@0.3.0-rc.3` (`../flow/real-0.3.0-rc.3/`): `qiushi` and
  `status-rotator` pass J1/J2/J4 (J6 not-run), `ci-diet` is blocked at J1 by
  the host compatibility gate; totals 19 pass / 1 blocked / 20 not-run. It is
  the local-directory probe, not sandbox-attested `dsh-flow-evidence/2`, so no
  FLOW `runtime` conclusion is claimed; 7 samples were not rerun.
- **sample20 / sample60:** not rerun in this batch; their old directories remain
  history.

## History and what is not claimed

- `pre-fix/` — 2026-12-16 raw run (0 verified / 17 partial / 1 error), with its
  original REPORT and summary. Kept because it is the evidence for the
  harness-resolution failure.
- `../fullbase-rc3-20261114/`, `../fullbase-rc3-20261114-r2/`,
  `../realweb/`, `../fullbase/` — 0.2.2-era history, stale for the rc.3 anchor.
- **Not claimed:** 18/18 clean, a production-support verdict, plugin-code
  failure for the partial/gate rows, UI or browser behavior, security audit,
  FLOW/BOOST completeness, or registry-install equivalence. The deleted
  `YuJunZhiXue/dsh-purge` fixture remains an error locally and blocked only in
  the CI synthesis.
