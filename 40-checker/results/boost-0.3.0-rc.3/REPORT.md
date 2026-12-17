# BOOST LEV-1/2/4/5/8 — DSH 0.3.0-rc.3 rerun (2026-12-17)

**Status: measured on the rc.3 host. LEV-1, LEV-2, LEV-5 and LEV-8 remain
`supported`; LEV-4 is `refuted` because Cordis 4.2.1 changed `emit` failure
isolation.** The historical 0.2.2-alpha.2 card at
`../boost/lev12458.json` and its `REPORT.md` are preserved unchanged.

## What ran

```bash
node examples/boost/lev12458-bench.mjs \
  --dsh /mnt/c/Users/zzhdz/AppData/Roaming/npm/node_modules/@deepseek-ai/dsh \
  --checkout /home/yy/deepseek-harness \
  --out 40-checker/results/boost-0.3.0-rc.3/lev12458.json --runs 5
```

| Item | Value |
|---|---|
| Host | `@deepseek-ai/dsh@0.3.0-rc.3` |
| Cordis | `4.2.1` |
| Loader | `1.2.1` |
| App boot | `0.3.0-rc.3` (LEV-8 only) |
| Node | `v24.22.3`, `linux/x64`, WSL2, 20 CPUs |
| Checkout | `/home/yy/deepseek-harness`, commit `d87fa15e…`, **dirty 3 entries** (read-only use) |
| Harness | `examples/boost/lev12458-bench.mjs` sha256 `86ceba40b5623aaa5b6150a3324784645a429ae530936033f0d11a099bd53d5e` |
| Result | `lev12458.json` sha256 `15589e28476799b1949644d2474c03453a86debfd639cc3399c68b2d7dcd743d` |
| Generated | `2026-12-17T04:51:42.608Z` |

The result's `environment` block records the actual installed versions and
file hashes; the bench's limitation text is now derived from that environment
instead of hard-coding 0.2.2-alpha.2. The old evidence card's harness sha256
therefore belongs to the historical run only.

## Results

| LEV | Practice | Level | Verdict | rc.3 observation |
|---|---|---|---|---|
| LEV-1 | Reversible effects after loader restarts | loader-level | `supported` | positive timer disposers **5/5**, open handles 1 → 1; negative raw interval 0 disposers, handles 1 → 6 |
| LEV-2 | inject waits for a provider | loader-level | `supported` | consumer PENDING before provider, ACTIVE after one `loader.await()`; direct access still throws |
| LEV-4 | waterfall next/veto and listener failure modes | context-level | **`refuted`** | waterfall checks still pass, but `emit` now calls **L1, L2, L3** after L2 throws; the old "emit throw stops remaining listeners" check is false |
| LEV-5 | two loader isolate realms | loader-level | `supported` | realm A sees `a1 → a2`, realm B stays `b1`; root-scope consumer stays PENDING |
| LEV-8 | bundle patch composition | loader-level | `supported` | base 2 rows + sample 1 row; toggle changes only the sample row; malformed insert rejected |

`summary.evidenceCard.ok` is `true` for all five measured rows. There were no
`notMeasured` rows.

## LEV-4 boundary

The old card (0.2.2-alpha.2 / Cordis 4.0.6-alpha.1) said a throwing
notification listener stops the remaining listeners in `emit`. In Cordis
4.2.1 the probe observed `emit` calls `["L1","L2","L3"]` and reports
`emitThrowStopsRemaining: false`, so the old hypothesis is refuted. `serial`
and `bail` still stop at the throwing listener, and `parallel` still runs all
listeners. This is a host-behaviour change, not a failure of the benchmark or
of any plugin; it is the rc.3 counterpart of the R-10 note in `32-DS-R条款.md`.

## Not covered / not claimed

- This harness covers **LEV-1/2/4/5/8** only. LEV-3, LEV-6 and LEV-7 were not
  rerun here; their old evidence remains historical.
- Synthetic fixtures in one process on one WSL2 machine; no profile, CLI,
  network, API key or production load. Latency figures are observations, not
  production guarantees.
- No production performance or "N× faster" claim.
- The old `../boost/lev12458.json` and `REPORT.md` remain the 0.2.2-alpha.2
  record and may still be cited only as such.
