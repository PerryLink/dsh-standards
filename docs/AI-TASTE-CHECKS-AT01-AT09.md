# Author-Side AI Taste Mechanical Checks (`AT-01` – `AT-09`)

> **Boundary Notice**: These rules belong strictly to the **author-side mechanical checker** (`dsh-standards` / `dsh-dev`). They **do not** modify `Compatum/1` (which remains a pure author declaration layer) and **do not** introduce subjective scores, rankings, or security certifications into `dsh-hcb`.

## Mechanical Rule Set

| ID | Rule | Mechanical Threshold / Check | Default Severity |
| :--- | :--- | :--- | :---: |
| **AT-01** | **Bounded Persistent Tool Count** | Single plugin registers `<= 8` persistent tools (prefer bundled on-demand skills over bloating permanent tool schemas). | `warn` |
| **AT-02** | **Bounded Tool Schema Token Budget** | Estimated combined tool schema payload `<= 2,400 tokens` (`Math.ceil(chars / 4)`). | `warn` |
| **AT-03** | **Wire-Safe Tool Identifiers** | Every tool name matches `^[a-z][a-z0-9_-]{1,63}$` (ASCII, no spaces, no provider-breaking punctuation). | `error` |
| **AT-04** | **Structured Error Contract** | Tool error payloads return deterministic `{ code, message, nextStep }` objects without raw stack traces or secret leakage. | `warn` |
| **AT-05** | **Zero Install Lifecycle Scripts** | `package.json#scripts` contains zero `preinstall` / `install` / `postinstall` hooks. | `error` |
| **AT-06** | **Prefix-Cache Byte Stability** | Plugin does not inject volatile per-turn timestamps or random tokens into the baseline system prompt prefix (aligned with `dsh-fast` / LEV-6). | `warn` |
| **AT-07** | **Compatum vs. Observed Consistency** | Declared `dsh.compatum` / `dsh.capabilities` aligns with `dsh-hcb` mechanical `observed.staticImports` (no undeclared `child_process` or network egress). | `warn` |
| **AT-08** | **Concise Bilingual Discovery Summary** | `package.json#description` is `<= 280` UTF-16 code units, single-line, free of leading/trailing emoji, and states non-goals clearly. | `info` |
| **AT-09** | **No Bypass Trampoline (`card_invoke` Ban)** | Plugin never exposes an unguarded `card_invoke` or dynamic tool-dispatch trampoline that bypasses `ctx.tools.guard()` / `ctx.approval`. | `error` |

## Non-Goals
- No aggregate score, star rating, or leaderboard.
- No prompt-injection heuristic scanning or security certification claims.
- Consumed by `dsh-standards` / `dsh-dev` locally or in CI; `dsh-hcb` `cards/v1/` remains purely read-only untrusted discovery metadata.
