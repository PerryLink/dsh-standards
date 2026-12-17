# DSH 0.3.0-rc.3 compat matrices — partial roster

Three package directories available locally (from the FLOW probe's sample cache)
were inspected with:

```bash
node bin/dsh-standards.mjs compat <pkg-dir> --json \
  --host-version 0.3.0-rc.3 --target-host 0.3.0-rc.3 \
  --out 40-checker/results/compat-0.3.0-rc.3/<id>.json
```

| package | declared range | 0.3.0-rc.3 admitted | released hosts admitted | package-declared evidence |
|---|---|---|---|---|
| `qiushi-dsh-evidence-audit@0.1.0` | (none) | **yes** | 27 / 27 | not-run (0 admitted with evidence) |
| `dsh-status-rotator@0.38.0` | (none) | **yes** | 27 / 27 | not-run (0 admitted with evidence) |
| `dsh-ci-diet@0.5.2` | `>=0.2.1-rc.2 <0.3.0-0 \|\| >=0.2.2-rc.1 <0.3.0-0` | **no** | 15 / 27 | not-run (12 not admitted) |

`compat` is the range × released-host × package-declared-evidence matrix; it never
installs a host or executes plugin code. "admitted without evidence" is not a
runtime verdict. The three packages' actual rc.3 runtime evidence is in
`../entry/18/fullbase-0.3.0-rc.3/` and `../entry/18/realweb-0.3.0-rc.3/`.

**Scope limit:** no 95-package roster file was present in this checkout, so only
these three locally available package directories were inspected. The remaining
`entry18` packages and the wider roster still need a compat pass.
