# FLOW real-package runtime — DSH 0.3.0-rc.3 (2026-12-17)

**Status: partial sample rerun.** Three of the ten `flow-sample-ci` samples were
run on a Linux-installed DSH 0.3.0-rc.3: `qiushi` and `status-rotator` pass
J1/J2/J4 (J6 not-run), `ci-diet` is blocked at J1 by the host compatibility
gate. This is the local-directory install probe, not the sandbox-attested
`dsh-flow-evidence/2` chain.

## What ran

```bash
DSH_BIN=/tmp/dsh-rc3 node 40-checker/scripts/flow-sample-ci.mjs \
  --only status-rotator,qiushi,ci-diet --dsh /tmp/dsh-rc3 \
  --out 40-checker/results/flow/real-0.3.0-rc.3 --timeout 300000
```

- **Host:** a fresh Linux install of `@deepseek-ai/dsh@0.3.0-rc.3` in a
  temporary directory (`/tmp/dsh-rc3-install`), run through a small wrapper
  `/tmp/dsh-rc3`. Cordis `4.2.1`, Node `v24.22.3`, pnpm `12.21.0`, registry
  `https://registry.npmmirror.com`.
- **Why a fresh Linux install:** the preinstalled global DSH is a Windows npm
  install; under WSL its real-profile path fails with
  `No usable native binding found for node-addon-require-builtin-linux-x64-gnu`.
  A Linux install supplies the matching optional binding. The first probe on
  the Windows install (and the initial Corepack pnpm download) timed out; that
  probe was not promoted.
- **Method:** npm tarball / GitHub sample → `npm install --omit=dev
  --ignore-scripts` → `journey-runtime.mjs --dsh /tmp/dsh-rc3 --json`. J1/J2/J4
  run; J6 needs a `--previous` version. J3/J5/J7/J8 are not covered by
  `journey-runtime` and remain not-run.
- **Harness note:** `flow-sample-ci` now classifies an all-not-run journey as
  `not-run` and a blocked `J1.install` as `host-gate`; neither is labelled
  `clean`.

## Results

| id | J1 | J2 | J4 | J6 | checks | classification | conclusion |
|---|---|---|---|---|---|---|---|
| `qiushi` | pass | pass | pass | not-run | 9 pass / 6 not-run | clean | flow-warn |
| `status-rotator` | pass | pass | pass | not-run | 9 pass / 6 not-run | clean | flow-warn |
| `ci-diet` | **blocked** | not-run | not-run | not-run | 1 pass / 1 blocked / 8 not-run | host-gate | flow-blocked |

Totals (`index.json`): 3 packages; checks **19 pass / 0 fail / 1 blocked / 20
not-run**; verdicts **6 pass / 1 blocked / 5 not-run**; classifications
`host-gate: 1`, `clean: 2`.

- **`ci-diet`** is a host compatibility-gate rejection of the exact version
  (`J1.install` BLOCKED); no exemption was granted and no retry was attempted.
  This is a host gate, not a plugin defect. It also fetched 0.5.1 as a
  `--previous` candidate, but J6 was never reached.
- **`qiushi` / `status-rotator`**: install, toggle (disable/enable), removal,
  cleanup and headless tree-load passed. J6 is not-run because no previous
  version was supplied.

## Not claimed

- Not the full sample set: 7 of the 10 `flow-sample-ci` samples were not run
  (including the deleted `YuJunZhiXue/dsh-purge` fixture).
- Not J3/J5/J7/J8; J6 is not-run for these three samples.
- Not sandbox-attested (`dsh-flow-evidence/2` with `--sandbox` was not
  collected), so these rows never become a FLOW `runtime` conclusion in
  `level-audit`; the old 0.2.2 flow results remain history.
- Not a registry-tarball install (`dsh plugin add <dir>` on a local checkout).
- sample20 / sample60 were not rerun in this batch.

## Evidence

- `index.json` — environment, totals, per-sample summary.
- `<id>.json` — checks, verdicts, caveats, download/install records.
