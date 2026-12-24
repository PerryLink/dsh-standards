# Profile, preset, and skill static checks (1.8.0)

> **Scope notice**: these are author-facing *static* preflights for the artifact
> shapes DSH actually consumes at 0.3.0-rc.3. None of them boots a host, loads a
> plugin, activates a preset, or proves that a skill is useful. A clean result
> is not a runtime pass, a certification, a ranking, or a security audit.

## `dsh-standards profile <profile-dir>`

A DSH profile is a directory under `$DSH_HOME/profiles/<name>`: `package.json`
with `dsh.profile.bundles` (ordered installed bundle names), its own
`cordis.patch.yml`, and an optional `compatibility.json` with exact
`package@version` → exact DSH-version exemptions.

`profile` writes `profile-conformance/1` and checks:

- the profile manifest and the ordered bundle list (valid names, duplicates);
- each bundle's `node_modules` package, `dsh.bundle.patch` existence/shape,
  `platforms`/`listedByDefault` types, and target-host admission;
- row names extracted from bundle patches and the bundle-dependency ownership
  rule, plus duplicate row names across bundles;
- the profile's own patch shape (empty/comments-only fails boot; `[]` disables);
- exact-version entries in `compatibility.json`.

It reports `P-8 host composition` as **not-run**: layer order, whole-config
replacement, the runtime resolution graph, `skippedBundles`, and Plugin Manager
effects require `dsh --profile <name> --dump-config` or a real host run. If a
bundle is not installed, the conclusion is `structural-incomplete`, not a pass.
The profile patch is never printed; only hashes and findings are recorded.

```sh
dsh-standards profile ~/.dsh/profiles/demo --target-host 0.3.0-rc.3
```

## `dsh-standards preset <bundle-dir>`

Agent presets are ordinary `@deepseek-ai/dsh-agent-preset` rows in a bundle
patch. `preset` writes `preset-shape/1` and checks the common declaration shape:

- `config.id` is required and uses lowercase letters, digits and hyphens;
- `config.plugins` is required and is a plugin-entry list (including `[]`);
- duplicate `config.id` values are called out (the registry fails duplicate
  declaration loading).

The scanner does not evaluate YAML tags, child plugin configs, or whether the
preset registry/Loader activates the declaration. Those remain not-run. A
non-bundle directory is `unreadable`, not a pass. The scan is deliberately
limited to the row shape; when it cannot find a config block it reports that
as invalid rather than guessing.

## `dsh-standards mcp <bundle-dir>`

`mcp` writes `mcp-bundle/1` for `@deepseek-ai/dsh-mcp-client` rows. It checks
the public rc.3 config shape: `serverName` (`[A-Za-z0-9_-]{1,32}`), `transport`
(`stdio` or `streamable-http`), the required `command`/`url`, duplicate
`serverName` values within a registration scope, and obvious inline secret
literals (a line naming authorization/token/api-key/password/secret without
`!!js` or `${credential:...}`). Connection, tool naming, auth, approvals and
server behavior remain not-run; it never contacts a server.

## `dsh-standards tool <package-dir>`

`tool` writes `tool-shape/1` from the package's JS/TS sources. It finds
`ctx.tools.register`, `defineTool` and `ctx.commands.register` calls and checks
the visible object-literal keys:

- tool: `name`, `description`, `parameters`, `output`, `execute`;
- command: `name`, `description`, `handler`.

It also warns when tools/commands are registered without the corresponding
`tools:register` or reserved `commands:register` capability declaration.
Non-literal arguments, spread objects and unparsable files are `not-checked`
rather than guessed. It does not validate schemas, execute handlers, or prove
output rendering.

## `dsh-standards skill <skills-root>`

`skill` writes `skill-shape/1` for a DSH skills directory (for example a
package's `skills/` directory). It mirrors the local provider's top-level
discovery:

- directory bundles `<name>/SKILL.md` and flat files `<name>.md`; nested
  `**/SKILL.md` is not discovered and is reported as a warning;
- YAML frontmatter with required `name` and `description`;
- kebab-case `name`;
- strict invocation booleans (`disable-model-invocation`, `user-invocable`),
  accepting YAML booleans and the documented `true/false`, `yes/no`, `on/off`,
  `1/0` spellings;
- rejection of the legacy `disableModelInvocation` / `modelInvocable` /
  `userInvocable` keys;
- duplicate names within one root and an entry name that differs from the
  frontmatter name (the latter is a warning, not a host failure).

The provider's actual discovery, model catalog, invocation, and prompt quality
are not tested. The standard preset's 8192-character tool-result pruner
threshold is **not** a skill-format limit.

## `compat --target-host`

`dsh-standards compat` already reports the current release and the released
hosts admitted by the declared range. `--target-host <version>` adds the same
admission/evidence view for one specific target, including a target that is
not in `spec/releases.json` (marked `released=false`). Admission is a semver
claim; evidence remains separate.

## `dsh-standards readiness <package-dir>`

`readiness` writes `upgrade-readiness/1`, combining three independently
computed facts for the upgrade corridor:

1. **Range admission** for the hosts in `spec/upgrade-queue.json` (currently
   0.2.2-rc.3, 0.2.2-rc.5, 0.2.3-alpha.4, 0.3.0-rc.2, 0.3.0-rc.3);
2. **Package-declared evidence** for the exact host, using the same
   `dsh.compatum.evidence` / `dshWorkshop.compatibility.dshVersions` sources
   as `compat` (a missing record is `not-run`, never PASS);
3. **Migration findings** from the advisory `migrate` scanner.

Each queue row is `admitted-with-evidence`, `admitted-unverified`,
`not-admitted`, `not-evaluable`, or (for a non-queued target)
`admitted-unverified`. The target conclusion is `target-not-admitted`,
`target-admitted-unverified`, `target-admitted-with-evidence`, or
`target-not-evaluable`. A range change alone never fixes removed APIs, and a
migration finding does not prove the package fails on a host. No host is booted.

```sh
dsh-standards readiness ./my-plugin --target-host 0.3.0-rc.3
```

Queue membership is a **test plan**, not evidence. The long-running cohort
(same subject across the queue with a real host boot per row, plus any
manifest rewrite/exemption disclosure) remains future work.

## Service watch (E6)

`40-checker/scripts/service-watch.mjs --host <dsh-checkout> --commit <sha>`
extracts the unique `ctx.*` names from `docs/capability-seams.md` at that tag
and diffs them against `spec/service-baseline.json` (the 0.4.0-alpha.1 140-service
baseline) and `spec/capability-watchlist.json`.

- `added`: services present now but absent from the baseline;
- `removed`: baseline services no longer present;
- `newUntriaged`: added services with no watchlist entry;
- `staleWatchlist`: watchlist entries no longer present.

`--strict` exits 1 on `newUntriaged` or removals. The diff is a triage aid, not
a capability verdict: baseline membership does not mean a service is judged,
and a new service is not automatically a failure. A new DSH tag should be
triaged into the watchlist before the baseline is updated.

## Boundaries

- Static checks read only the target directory; they never modify it.
- No check here imports a plugin or boots a profile. Host-side activation and
  composition stay `not-run` until a real DSH run records them.
- Unknown/invalid YAML shapes are not guessed. The profile/preset scanners are
  deliberately conservative and may leave a complex valid patch unproven; use
  a host run (`--dump-config`, Plugin Manager) for the authoritative result.
