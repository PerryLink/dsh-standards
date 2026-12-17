# ENTRY 18 — real DSH web profile at DSH 0.3.0-rc.3 (2026-12-17)

**Status: 7/7 rows verified in the real web profile (4 clean + 3
`verified-gate-reject`).** These are the seven packages that stayed `partial`
in the base-only run because their rows wait for `webServer`/`connection`
(`../fullbase-0.3.0-rc.3/`). Combined with the base-only rows, **all 17
executed ENTRY packages have every target row active in the profile that was
actually run**; the 18th package is the externally unavailable
`YuJunZhiXue/dsh-purge` fixture. Combined: **6 clean + 11 gate-reject**. This is
not 18/18 clean and not a production-support claim.

## What ran

```bash
node 40-checker/scripts/entry18-web.mjs \
  --id <id> --spec <spec> --pkg <name> [--version <version>] \
  --dsh-root <installed @deepseek-ai/dsh> --port <port> \
  --out 40-checker/results/entry/18/realweb-0.3.0-rc.3 [--exempt]
node 40-checker/scripts/entry18-realweb-summary.mjs \
  40-checker/results/entry/18/realweb-0.3.0-rc.3
```

- **Host:** installed `@deepseek-ai/dsh@0.3.0-rc.3`, Cordis `4.2.1`
  (the same install used by the base-only run).
- **Node for the web boots:** Windows `v24.22.1` / win32, because the real
  profile path (`runProfile` → `createRuntimeResolution`) requires
  `node-addon-require-builtin` and the Windows-installed DSH has only the
  win32 binding. The base-only run used Linux `v24.22.3` from WSL. The
  installed package itself is the same 0.3.0-rc.3 tree; the platform
  difference is recorded here rather than hidden.
- **Method:** real DSH web profile (`prepareProfile(..., 'web')` +
  `runProfile`), profile `wr`, package manually linked into the profile's
  `node_modules` and added to `dsh.profile.bundles`; launch token redacted.
  This is the real web launcher, not `bundle-smoke --web`. For contrast,
  `entry18-ci --web` was also tried on two of these shards and blocked with
  `startup failed: 3 required plugins did not activate` because the smoke does
  not supply `webStartup`; see `../websmoke-0.3.0-rc.3/REPORT.md`.
- **G2:** evaluated explicitly. A rejected exact version is normally skipped by
  the real profile; three rows were therefore run with `--exempt`, which writes
  a supported exact-version profile exemption (`compatibility.json`) and is
  recorded as `method.exemption: "exact-version"`. Those rows stay
  `verified-gate-reject`, never clean.

## Results

| id | base-only G3 | web G3 | G2 | verdict | note |
|---|---|---|---|---|---|
| `shaobeichen__dsh-pocket` | 0/1 | **1/1** | admit | verified | row waited on `connection`, `webServer` |
| `ui-auth` | 0/1 | **1/1** | admit | verified | plugin warns about host transport APIs, but its row is active; see caveats |
| `mmparko__dsh-purge` | 3/4 | **4/4** | admit | verified | |
| `kingcharleslzy-ai__dsh-purge` | 4/5 | **5/5** | admit | verified | HEAD version drift; see caveats |
| `SeaOf0__dsh-redteam-model` | 0/11 | **11/11** | reject | verified-gate-reject | `--exempt` exact version |
| `howmp__dsh-pentest` | 2/3 | **3/3** | reject | verified-gate-reject | `--exempt` exact version |
| `ysr666__dsh-vision-router` | 1/2 | **2/2** | reject | verified-gate-reject | `--exempt` exact version |

`summary.json` records each row's SHA-256, the base row used for G2 and
`targetSetMatches: true` for all seven rows.

## Caveats and boundaries

- **Not 18/18 clean.** `verified-gate-reject` means the rows activate but the
  host compatibility gate rejects that exact package version. Eleven of the 17
  executed rows are gate-reject in the combined view.
- **Not UI correctness.** This is server-row activation in a real web boot;
  browser rendering, client-module loads and visual review are separate.
- **Manual install.** The sample is linked manually into the profile instead of
  using `dsh plugin add`; the method field says
  `install: manual-profile-symlink`.
- **Version drift.** The sample manifest pins `kingcharleslzy-ai/dsh-purge` at
  `1.6.67`, but no npm tarball exists and the git HEAD at run time was
  `1.8.12`. Both the base-only and web rows therefore ran HEAD `1.8.12`
  (`artifact.versionMatches: false` in the base row; the web row records
  `version: 1.8.12`). This is a fixture/version fact, not a plugin failure.
- **`ui-auth` warnings.** The package logs `connection.authorizeIndex` not
  provided and missing `dsh-llm-deepseek`/`dsh-launch-environment` on the
  current host. Its target row still activates; functional/UI behavior is not
  claimed.
- **WSL limitation.** On the Linux side of this machine the real profile boot
  fails before plugins load with
  `No usable native binding found for node-addon-require-builtin-linux-x64-gnu`;
  that is a host-install/platform limit, not a package result. The base-only
  smoke avoids that path via the harness scope fix in
  `40-checker/scripts/bundle-smoke.mjs`.

## Harness fixes made for this evidence

- `entry18-web.mjs`: resolve `dsh-app-boot` in both nested (global npm) and
  hoisted layouts; use a file URL for dynamic imports; invoke `npm.cmd` through
  a shell on Windows; write the optional exact-version exemption; classify a
  G2-rejected bundle that the real profile skipped as `blocked` at the
  compatibility gate instead of a plugin failure.
- `40-checker/src/sandbox-env.mjs`: match allowlist names case-insensitively so
  Windows `Path`/`ComSpec`/`SystemRoot` survive into child processes.

## Not claimed

No "18/18 clean", no UI render/visual review, no security audit, no production
readiness, no official endorsement, no registry-install equivalence. FLOW,
BOOST and the sample20/60 static frame are reported separately.
