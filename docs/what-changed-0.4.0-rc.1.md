# What changed in DSH 0.4.0-rc.1 (plugin author notes)

> **Anchor**: DSH `0.4.0-rc.1` (tag `dsh-v0.4.0-rc.1`, commit `a27af8b`, published 2026-12-26);
> vendored `@deepseek-ai/cordis@4.3.0` (note: public npm `cordis` stops at `4.0.0-rc.16`); Node `^24.22.3 || >=26.13.1`.
> This document summarizes author-facing changes since `0.3.0-rc.3` (the prior standard anchor) and links to `spec/version-lessons.json` for cross-era practitioner traps. **Guide directories in upstream `docs/upgrade-guide/v<X>/` are named after the version you leave, not the landing tag.**

## 0. Delta from `0.3.0-rc.3` through `0.3.0-rc.5`

- **`0.3.0-rc.4` (2026-12-17)**: Backported optional `description` for `bash` at execution and card presentation time (model schema still lists `description` as required; `pwsh` unchanged in rc.4). No new upgrade guide directory.
- **`0.3.0-rc.5` (2026-12-23)**: Extended optional `description` at execution to `pwsh` and fixed Web terminal cards showing exit code `0` ("completed") when a foreground `bash`/`pwsh` command timed out into background execution.

## 1. Core `0.4.0-alpha.1` → `0.4.0-rc.1` changes

### Cordis kernel & service lifecycle

| Change | First seen line | Migration & verification |
|---|---|---|
| Vendored `@deepseek-ai/cordis` bumped to `4.3.0` | `0.4.0-rc.1` | Always depend on `@deepseek-ai/cordis` (peer/dev), never public npm `cordis` (missing `ctx.reflect.provide` throws `TypeError` in `Service` constructor) |
| Service key separator unified to colon (`:`) & `ctx.get` gated | `0.4.0-alpha.1` | Prefer colon-delimited service keys; do not rely on mount-time `ctx.get('sessionPersistence')` for late-mounted services — use `ctx.inject(['service'], ...)` or per-read probes |
| `Fiber.signal` / `task()` unload safety | `0.4.0-alpha.2` | Propagate `ctx.fiber?.signal` (and `AbortSignal.any(...)`) into long-running tools/IO; guard ASI semicolons when chaining statements before `[...]`/`(...)` |
| System prompt hot-reload (`includeHarnessIdentity`, `includeRuntimeContext`, `toolOrder`) | `0.4.0-alpha.1` | Volatile fields now hot-reload without restarting agent loops; avoid embedding callbacks in volatile schema objects |

### Agents, sessions, models & tools

| Change | First seen line | Migration & verification |
|---|---|---|
| `MessageSourceMap` moved to `@deepseek-ai/dsh-llm/types` | `0.4.0-alpha.3` / `0.4.0-rc.1` | Declare dual module augmentation on both `@deepseek-ai/dsh-llm` and `@deepseek-ai/dsh-llm/types` to keep `0.3.x` + `0.4.0-rc.1` builds green |
| `AgentLoop.create` replaced by `ctx.agents.create()` / `.resume()` | `0.4.0-alpha.2` | Migrate programmatic agent creation/resumption to `ctx.agents.*` |
| `session/page` RPC & `ChatSnapshot.legacy` removed | `0.4.0-alpha.1` | Use `session/events` and `{ order, nodes: ChatNodeStore }` |
| `sessionSearch` full-text search & `environment/change` durable event | `0.4.0-alpha.1` / `alpha.2` | `SESSION_FORMAT_VERSION` remains `4` (66 known event types); handle `environment/change` in session readers |
| `pi-ai 1.11.0` model catalog update | `0.4.0-alpha.1` | 57 built-in chat models removed and 30 model token/context caps lowered; do not hardcode removed model IDs or stale token ceilings |
| Workflow / Ralph tools removed; `cua` instructions moved to on-demand skill | `0.4.0-alpha.1` / `alpha.2` | Remove legacy workflow/Ralph tool assumptions; check `cua` skill precedence on macOS/Windows |
| TypeScript 7.1 becomes default (`tsc-compat` fallback) | `0.4.0-alpha.2` | Verify typecheck under strict TS 7.1 and Cordis 4.2/4.3 `Fiber` types |

## 2. Fleet release-engineering lessons codified in `dsh-standards`

Large-scale adaptation of 280+ PerryLink plugins to `0.4.0-rc.1` surfaced recurring engineering pitfalls now checked by `dsh-craft` / `dsh-standards`:

1. **README naming on npm (`CR-02`)**: Use `README-<lang>.md` (hyphen), never `README.<lang>.md` (dot), because `@npmcli/package-json`'s `{README,README.*}` glob picks `README.zh.md` ahead of `README.md`.
2. **No `@deepseek-ai/dsh-*` in runtime `dependencies` (`CR-15`)**: Sub-package npm `latest` tags stay frozen forever; declare shared host packages in `peerDependencies` + `devDependencies` only.
3. **Prerelease `engines.dsh` discipline (`CR-13`)**: Ban `workspace:` in `engines.dsh`, require `-0` prerelease lower bounds and generation-cut upper bounds (`<0.5.0-0`), while allowing valid multi-tuple `||` unions (e.g., `>=0.3.0-rc.4 <0.5.0-0 || >=0.4.0-alpha.1 <0.5.0-0`).
4. **CI & OIDC publishing hygiene (`CR-06` / `CR-12`)**: Flag `pnpm/action-setup` version pins conflicting with `package.json#packageManager`; flag `actions/setup-node` `registry-url` under OIDC Trusted Publishing (causes `404 PUT`), missing `npm >= 11.5.1` upgrade, and `CHANGELOG.md` literal `undefined` dates.

## 3. Not verified here

No `0.4.0-rc.1` runtime boot evidence JSON has been committed to `40-checker/results/` yet. Per `SUPPORTED.md` §0, `0.4.0-rc.1` cells remain `not-run` until real host boot/measure artifacts land under a new `0.4.0-rc.1` output directory.
