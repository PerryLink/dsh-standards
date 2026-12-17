# `entry18-ci --web` — bundle-smoke web layer at DSH 0.3.0-rc.3 (2026-12-17)

**Status: blocked (host-profile services), not a plugin failure.** Two shards
that are base-partial and web-verified in the real profile were rerun through
`entry18-ci --web` (base + web-app patches inside `bundle-smoke`). Both rows
are `status: error` with `error.stage: smoke`; the target rows never reached
G3.

## What ran

```bash
node 40-checker/scripts/entry18-ci.mjs --only shaobeichen__dsh-pocket --web \
  --dsh-root /tmp/dsh-rc3-install/node_modules/@deepseek-ai/dsh \
  --expected-dsh-version 0.3.0-rc.3 \
  --out 40-checker/results/entry/18/websmoke-0.3.0-rc.3
node 40-checker/scripts/entry18-ci.mjs --only ui-auth --web \
  --dsh-root /tmp/dsh-rc3-install/node_modules/@deepseek-ai/dsh \
  --expected-dsh-version 0.3.0-rc.3 \
  --out 40-checker/results/entry/18/websmoke-0.3.0-rc.3
```

## Result

`bundle-smoke` exited `3` for both shards with:

```text
bundle-smoke: startup failed: 3 required plugins did not activate

Plugins waiting for services (18):
  webserver (required)      webStartup
  web-runtime (required)    webServer, webStartup
  connection (required)     webStartup
  ...
  dsh-pocket                connection, webServer
  dsh-ui-auth               webServer, connection
```

The web-app layer declares rows that need services only the real web launcher
provides (`webStartup`, `cmdlineArgs`, `webApp`, `fileUploads`, `connection`).
`bundle-smoke` does not provide them, so the base+web composition cannot boot
even on a host with a working Linux native loader binding. The target rows
remain pending; no G3 `verified`/`partial` state exists for these rows.

## Boundary

- These two rows are **blocked by the smoke harness**, not failed plugins.
- The corresponding target rows are verified in the real web profile runner:
  see `../realweb-0.3.0-rc.3/REPORT.md` (`shaobeichen__dsh-pocket` 1/1,
  `ui-auth` 1/1).
- Do not count these rows as base-only or web G3 evidence; the real web profile
  rows are the evidence.
