# What changed in DSH 0.3.0-rc.3 (plugin author notes)

> **Anchor**: DSH `0.3.0-rc.3` (tag `dsh-v0.3.0-rc.3` = `181d6850adc0aee018af2e4d66def7f42f23e3be`, published 2026-12-16);
> vendored `@deepseek-ai/cordis@4.2.1`, upstream `cordis@v4.0.0-rc.12`; Node `^24.22.3 || >=26.13.1`.
> This document is a navigation aid, not a substitute for the DSH upgrade guides or source. **Guide directories are named after the version you upgrade from, not the version where the change first landed.** Verify a first-seen tag against source before encoding it in a standard.

## 0. 0.3.0-rc.3 itself

`0.3.0-rc.3` is mostly a release aggregation over the `0.2.3-alpha.*` line, the Cordis `4.2.x`
kernel, and Node's new engine line. Between the `0.3.0-rc.2` and `0.3.0-rc.3` tags:

- Cordis moves from `4.2.0` to `4.2.1`; the vendored source changes are version bumps, and the
  upstream pin remains `v4.0.0-rc.12`.
- `docs/upgrade-guide` gains 3 guides, all filed under `v0.3.0-rc.2/`:
  - `chat-tools`: the built-in `chat` preset now exposes only available `web_search`/`web_fetch`
    tools and omits the `Current working directory` line. A profile that replaces
    `preset-chat.config.plugins` keeps its own list; starting a new Session in Standard mode is the
    migration for tasks that need other tools.
  - `computer-use-skill`: `offerSkill` defaults to `true` on macOS/Windows; the built-in
    `computer-use` skill can override a same-name user/custom skill in the same registry layer. A
    project skill still takes precedence. Set `offerSkill: false` to restore the previous behavior.
  - `cua-default-enabled`: the built-in `ui-cua` entry defaults `enabled` to `true`; a profile
    omitting `ui-cua.enabled` now starts the native provider, window previews and the CUA tools.
    Set `ui-cua.enabled: false` to keep it off.
- A service-level change is `ctx.appCastOverlays` (see `spec/capability-watchlist.json`).
- `docs/subsystems/user-questions.md` adds `timeoutMs` and the `watchTimeout`/`holdTimeout`
  observation API (including `ASK_TIMED_OUT`) for blocking questions. This is additive, not a
  removal; existing no-timeout calls keep waiting indefinitely.
- The Chat preset's working-directory omission is a behavior change, not a new manifest field.

## 1. Changes since the previous standard anchor (0.2.2-rc.3)

### Cordis kernel (§4 of the standard)

| Change | First seen tag | Migration |
|---|---|---|
| `ctx.root` removed | `0.2.3-alpha.1` | `ctx[Context.root]`; plain JS can use `ctx[Symbol.for('cordis.root')]` |
| `Service.config` → `Service.metadata` | `0.2.3-alpha.1` | declare `[Service.metadata]: T` |
| `Service.resolveConfig` → `Service.resolveIntercept` | `0.2.3-alpha.1` | implement `[Service.resolveIntercept]()`; the free `fiber.ts` `resolveConfig` still exists and is not the service API |
| `Config.merge` no longer called | `0.2.3-alpha.1` | implement `[Service.mergeIntercept]` |
| `ctx.isolate(name)` no longer falls back to injected service | `0.2.3-alpha.1` | provide the service inside the isolated scope or do not isolate that name |
| `ctx.emit()` isolates listener errors; removed listeners are skipped during dispatch | `0.2.3-alpha.3` guide | expect `AggregateError` for synchronous failures; async rejections are logged, not thrown; `parallel` still aggregates |
| U4 backport of emit/listener behavior | DSH vendor | test against the DSH vendor, not stock `cordis@4.0.0-rc.12` |

### Tools, agents, sessions

| Change | First seen tag | Migration |
|---|---|---|
| `@deepseek-ai/dsh-tool-executor-*` → `dsh-tool-registry-*`; row names `tool-registry-native/ptc` | `0.2.3-alpha.3` (guide under `0.2.3-alpha.2`) | rename packages and rows |
| `ctx.tools.setExecutor` → `setRoot`; `ToolExecutor` → `ToolRegistry`; remove `schemas()`, `definitions()`, `register(tool,{when})`, `resolve()`, `executable()`, `ResolvedToolSet`, `ToolActivation*` | `0.2.3-alpha.3` | use `ctx.tools.getAll()`/`register`/`setRoot`/`AgentToolRegistry` |
| `ctx.agentLoop.createAgent/resume/createFromData` private; use `ctx.agents` | `0.2.3-alpha.4` | migrate to `ctx.agents.*` |
| `subagent` `prepareContinuable` removed | `0.2.3-alpha.4` | declare the local subagent provider continuable |
| `agent-loop` `agents:` config deprecated and ignored; empty array legal; non-empty/non-array warns | `0.2.3-alpha.4`; softened in `0.3.0-rc.2` (`fa95a067`) | create/resume Agents through `ctx.agents`; do not follow the earlier guide's "validation fails" wording |
| `@deepseek-ai/dsh-session-data` / session-store / `ctx.sessionData` | `0.2.3-alpha.3` | session reads go through `ctx.sessionData`/`readEvents()`/projections |
| synchronous `snapshotEvents()`, `eventAt()` and `Session.events` deprecated; new calls prohibited | noted in `0.3.0-rc.2` migration notes | use `await Session.readEvents()` or projections |
| plugin session writes use `appendPluginRecord` rather than raw `append` with an ignorable marker | current APIs | use the session-store helper; `append`'s third argument is a `SurfaceIntent`, not an ignorable flag |

### Packages, profiles, client

| Change | First seen tag | Migration |
|---|---|---|
| `dsh-tool-office` → `dsh-tool-document`; `office_*` → `document_*` tools | `0.2.3-alpha.2` | rename package rows and tool names |
| `dsh-environment*` → `dsh-exec-host*`; `client-ui-environment` → `client-ui-exec-host`; `working-directory` split out `working-directory-context` | `0.3.0-alpha.1` (guide under `0.2.3-alpha.4`) | update packages, service names and profile config; rerun host compatibility |
| `@deepseek-ai/dsh-tool-cordis/host` export removed | `0.2.3-alpha.3` | use `@deepseek-ai/dsh-tool-cordis` and `@deepseek-ai/dsh-cordis-host-runner` |
| `@deepseek-ai/dsh-cua-bundle` retired | `0.3.0-rc.2` (guide under `0.3.0-rc.1`) | use the built-in Computer Use setting |
| bundle rows load their bundle's package when declared in `dependencies`/`optionalDependencies`; peers/devDeps keep profile resolution | `0.2.3-alpha.3` (guide under `0.2.3-alpha.2`) | declare row packages deliberately; see the DSH guide |
| React 19 (`react`/`react-dom` `^19.3.1`); `ui-slots`/`ui-primitives`/`ui-dockkit` become `immediately` dynamic packages with `./client` | `0.2.3-alpha.2` | rebuild client bundles; keep React external; use standard props and package style isolation |
| `useTheme`, `useMediaQuery`, `useMobile`, `useDocumentPortal`, `useDocumentViewport` standard props; `uiResponsive` service | `0.2.3-alpha.2` | stop hand-rolling theme/responsive hooks; test with `themeHooks`/`responsiveHooks` |
| `dsh.client.platform`/`inject`/`immediately`/`external` and package style isolation | existing fields, new semantics | validate the object shape; do not write `@deepseek-ai/dsh-client-runtime` |

### Installation environment

- Node `^24.22.3 || >=26.13.1` first appears at `0.2.3-alpha.2`; Node 22, 24.9–24.22.2 and 25 are
  not supported by the 0.3.0 line. Pin Node `24.22.3` in runtime evidence jobs.
- `engines.dsh` is enforced under `includePrerelease: true`. An upper bound written as
  `<0.3.0` admits `0.3.0-rc.*`; use `<0.3.0-0` to close a 0.2 band, or an explicit 0.3 range
  anchored at the tested rc. `engines.node` is not part of DSH's plugin compatibility gate.
- `dsh plugin --profile <name>` remains a pnpm forwarding command; `allow-version` excepts one
  exact package×DSH version, and `approvedBuilds` records build-script approvals. A gate rejection
  is `blocked`, not plugin FAIL; an exemption is a user risk acceptance, not PASS.

## 2. How to use the standard's tools

```sh
dsh-standards compat <package-dir> --json   # range × released hosts × package-declared evidence
dsh-standards readiness <package-dir>       # upgrade queue × admission × evidence × migration
dsh-standards migrate <package-dir>        # advisory removed/deprecated API and package scan
dsh-standards check <package-dir>          # DS-C conformance report (unchanged safe default)
dsh-craft <repo-dir>                       # DSH-CRAFT static engineering-craft checks (v0.1 draft)
```

`compat` reports admission separately from evidence; a version admitted by the range but absent
from `dsh.compatum.evidence` or `dshWorkshop.compatibility.dshVersions` is listed as
**admitted without evidence**, never PASS. `migrate` is advisory; a clean scan is not proof of
API compatibility.

The 0.3.0 artifact preflights are also static and never activate anything:

```sh
dsh-standards profile <profile-dir> --target-host 0.3.0-rc.3  # profile/bundle structure
dsh-standards preset <bundle-dir>                            # agent-preset config.id/plugins
dsh-standards skill <skills-dir>                             # top-level skill frontmatter
dsh-standards compat <dir> --target-host 0.3.0               # one target, released or not
```

`profile` checks the profile manifest, bundle patch shape, row ownership, profile patch and
exact-version exemptions, but reports host composition as `not-run`. `preset` checks the
declaration shape; activation and child plugins are not-run. `skill` mirrors top-level provider
discovery (nested `SKILL.md` is not discovered); the 8192-character preset pruner threshold is not
a skill limit. See `docs/artifacts.md`.

## 3. Not verified here

No 0.3.0-rc.3 runtime evidence is committed in this repository yet. The 18/60/20 sample runs were
produced under the 0.2.2/0.2.3 era and remain historical. `SUPPORTED.md` and the README hard
numbers are labelled by date for that reason. A future runtime job must write to a new
version-named output directory and preserve the old ones.
