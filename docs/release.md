# Release checklist

> Run this from a clean tree on the release branch. The current baseline is read
> from `spec/releases.json`; the package version and the DSH anchor are separate
> facts and must both be checked.

## Before tagging

1. **Node**: run under Node `24.22.3` (or a Node satisfying
   `^24.22.3 || >=26.13.1`). Do not use Node 22/24.9/25 as a DSH runtime.
2. **Anchor SSOT**: `node 40-checker/scripts/release-watch.mjs`; confirm
   `spec/releases.json.current` matches the DSH tag, commit, Cordis version,
   upstream pin and Node engine you intend to ship. If the release table changed,
   run `node 40-checker/scripts/update-releases.mjs --checkout <dsh> --write` and
   review the diff; update the checker defaults, README, docs, reference-suite,
   examples, workflows and tests deliberately. Do not hand-edit counts.
   Run `node 40-checker/scripts/service-watch.mjs --host <dsh> --commit <tag-commit>`
   and triage new services into `spec/capability-watchlist.json`; then decide
   whether the service baseline changes.
3. **Version**: bump `package.json` and `40-checker/package.json`; update all five
   READMEs and `CHANGELOG.md`. The checker report brand must show the new
   checker version.
4. **Tests and contracts**:
   - `npm test` — 0 fail (the suite includes defaults/help, range boundaries,
     client shape, profile/preset/skill, MCP/tool, readiness and sample-output
     guards).
   - Run the static preflights on representative artifacts (`profile`, `preset`,
     `skill`, `mcp`, `tool`) and keep their runtime fields `not-run` unless a real
     runtime run exists.
   - `node spec/compatum-validate.mjs` — all Compatum examples valid.
   - `npm run test:compatum-reference`.
   - `npm pack --dry-run` — new bins, `spec/*.json` data and docs are included.
5. **REPO anchors**: re-take the anchors at the target tag, then run
   `node 40-checker/scripts/repo-anchor-check.mjs --host <dsh-checkout> --commit <tag-commit> --semantic`
   and require drift=0 / warning=0. Review semantic mismatches (they are advisory
   prompts, not proven drift). Do not modify the old dated anchor summary; write
   a new dated summary. The checker proves file/line existence and blank lines.
6. **Generated/derived files**: regenerate `dashboard.json` and the attestation
   index; do not hand-edit a PASS. Run governance, attestation, claim, clause-map,
   evidence-chain and stale-check to 0 errors (exact command names live in
   `package.json`/`governance/`).
7. **Governance**: update `governance/decision-log.md` with the release decision.

## Runtime evidence (separate pass)

8. If you re-run ENTRY/FLOW/BOOST, use Node 24.22.3 and the target DSH; write to
   **new version/date-named directories** (`fullbase-<dsh>/`,
   `webruntime-<dsh>/`, `sample20-ci-<version>/`, `sample60-ci-<version>/`).
   Never overwrite historical alpha.2/rc3 evidence.
   Keep an external fixture error as an error in raw local output; only the CI
   workflow's documented blocked synthesis may turn that known fixture into a
   blocked row, and it must write the versioned directory.
9. New raw JSON must carry the new host anchor. Update `SUPPORTED.md` with the
   new rows/columns and update the README's current hard-data section only from
   those records. If no run was performed, leave the results **not-run** and keep
   the old numbers dated; do not promote stale evidence.
10. Rebuild `publish/sidecar.json` only from new evidence. If no new evidence
    exists, keep the historical snapshot and say so in `publish/README.md`.
11. Update `spec/reference-suite.json` limits and any `spec/examples` that assert
    an anchor. Keep the old expected results dated if they were not re-run.

## Tag and publish

12. Tag `vX.Y.Z`; push; wait for the `governance` CI and the tests on the tag.
13. Publish npm only after the tag. The `publish` workflow uses npm OIDC
    trusted publishing (`id-token: write`, no `NPM_TOKEN`/`NODE_AUTH_TOKEN`, no
    `actions/setup-node` `registry-url` placeholder). Do not add a long-lived
    token; verify with a registry read.
14. Record the publish result in `governance/decision-log.md`.

## Rollback

- Revert the tag/commit; keep the evidence.
- Mark affected attestations `stale` or `withdrawn`; never delete them.
- If a publish is bad, deprecate the version; do not reuse the version number.
- Never delete old runtime directories or rewrite old evidence anchors.
