<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-standards-hero-en-dark.webp">
  <img src="docs/assets/dsh-standards-hero-en-light.webp" width="100%" alt="dsh-standards: Statische Prüfungen DSC-01…13 + L1–L3 Runtime, reproduzierbare Berichte">
</picture>

# dsh-standards

**Prüfen Sie Kompatibilität, Zuverlässigkeit und messbare Effizienzgewinne von DSH-Plugins in einem Durchgang — Statik gibt sich nicht als Runtime aus, und `not-run` zählt niemals als PASS.**

Zentrale der drei Einführungsebenen (ENTRY / FLOW / BOOST): Prüfer, Stufen-Audit und Spezifikationstexte liegen in diesem Repository; der Prosa-Leitfaden in [dsh-plugin-guide](https://github.com/PerryLink/dsh-plugin-guide) und die normativen Klauseln in [dsh-plugin-spec](https://github.com/PerryLink/dsh-plugin-spec).

[Installation](#in-drei-schritten-starten) · [Konfiguration](#konfiguration) · [FAQ](#faq) · [简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [हिन्दी](README.hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0%20%2B%20CC--BY--4.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![npm](https://img.shields.io/npm/v/dsh-standards?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-standards)
[![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](#in-drei-schritten-starten)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-standards?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-standards/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-standards?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-standards)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-standards)

```sh
npm i -g dsh-standards                                        # Global: dsh-standards + dsh-levels + dsh-craft
npx dsh-standards check <plugin-dir>                          # Sicherer Standard: statisch, führt keinen Plugin-Code aus
npx -p dsh-standards dsh-craft <repo-dir>                     # Statische Engineering-Prüfung DSH-CRAFT
```

</div>

<sub>Community-Projekt, nicht mit DeepSeek verbunden: inoffiziell, keine Zertifizierung, kein Sicherheitsaudit und keine offizielle Empfehlung. `DeepSeek Harness` ist eine Marke von DeepSeek; dieses Projekt nutzt ausschließlich die Abkürzung `DSH`. Kanonisches Repository: <https://github.com/PerryLink/dsh-standards> (Gitee ist ein Spiegel).</sub>

<!-- automd:npm-downloads -->
> Kumulierte npm-Downloads: **8,932** (2026-10-31 bis 2026-12-21, [offizielle API-Prüfung](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-standards); offizielle npm-Zählung inkl. CI/Mirrors/Bots)
<!-- /automd:npm-downloads -->

## Was es ist

Dieses Repository schreibt keine Plugins. Es definiert den Maßstab und misst für Sie.

Die Einführungstiefe von DSH-Plugins gliedert sich in drei Ebenen — jede mit eigener Frage und eigenem Nachweisstatus, **niemals zu einer Gesamtpunktzahl zusammengefasst**; hinzu kommt der orthogonale Engineering-Track **DSH-CRAFT** (keine vierte Einführungsebene):

| Ebene | Spezifikation / Praxis | Welche Frage wird beantwortet | Aktueller Stand |
|---|---|---|---|
| 1 | **DSH-ENTRY** | Kann ein bestehendes Plugin ohne Codeänderung erkannt, installiert und gestartet werden? | 18/18 `recognized`; 0.3.0-rc.3 base-only 10/18 verified (2 clean + 8 gate-reject); 7 base partial im echten Web-Profil 7/7 verified (4 clean + 3 gate-reject, davon 3 Zeilen mit exact-version exemption); kombiniert 17 executed mit allen target rows active (6 clean + 11 gate-reject); Client-Runtime auf rc.3 nicht erneut ausgeführt; 18/18 clean nicht erreicht |
| 2 | **DSH-FLOW** | Können Nutzer ohne Überraschungen installieren, konfigurieren, nutzen, wiederherstellen, aktualisieren und deinstallieren? | draft; auf Fixtures J1/J2/J4/J6 **12 PASS**; J3/J7 fixture runtime; J5/J8 static preflight; auf 10 realen Paketen **78 PASS / 4 FAIL / 2 blocked / 66 not-run** |
| 3 | **DSH-BOOST** | Nutzt das Plugin Cordis-Primitive (effect, inject, volatile, Events, Seam, Job, begrenzte Parallelität) für messbare Einsparungen? | draft; LEV-1–8 **8/8 measured** (loader / context / provider-capture / synthetic timer; keine Produktions-Baseline) |
| 4 | **DSH-CRAFT** (orthogonaler Track) | Ist das Repository/Paket langfristig wartbar (AGENTS, Tests, Abdeckung, Release, eigenständige Abhängigkeiten, UI-Qualität usw.)? | v0.1-draft; CR-01–CR-37, 5 Tiers; statische Prüfung `bin/dsh-craft.mjs`, Laufzeitprüfungen `not-run` |

**Compatum/1 (draft)** — inoffizielles Kompatibilitäts-, Fähigkeits- und Nachweisprofil für Plugin-Manifeste (`capabilities[]` / `requires` / `evidence[]`). Text in [docs/COMPATUM.md](docs/COMPATUM.md), JSON Schema in [spec/compatum.schema.json](spec/compatum.schema.json), Beispiele in [examples/compatum/](examples/compatum/), Validator in [spec/compatum-validate.mjs](spec/compatum-validate.mjs), öffentlicher RFC unter [issues](https://github.com/PerryLink/dsh-standards/issues).

### Neu in 1.8.0 (2026-12-16)

- **Aktuelle Baseline**: DSH `0.3.0-rc.3` (Tag `181d6850`) / vendored Cordis `4.2.1` (Upstream `4.0.0-rc.12`) / Node `^24.22.3 || >=26.13.1`. ENTRY base-only auf 0.3.0-rc.3 lokal erneut ausgeführt (10 verified / 7 partial / 1 external error); 7 base partial im echten Web-Profil verifiziert (kombiniert 17 executed: 6 clean + 11 gate-reject); BOOST LEV-1/2/4/5/8 erneut ausgeführt (LEV-4 refuted); Teilmenge von FLOW erneut ausgeführt (siehe `40-checker/results/flow/real-0.3.0-rc.3/`, offene Zeilen werden nicht als pass markiert); sample20/60 nicht erneut ausgeführt. Ältere Zahlen sind datiert.
- **`dsh-standards compat <dir>`**: listet veröffentlichte Hosts auf, die vom `engines.dsh`/DSH-Peer-Bereich zugelassen werden, getrennt von paketseitig deklarierten Nachweisen. `<0.3.0` lässt `0.3.0-rc.*` zu; für reine 0.2-Unterstützung `<0.3.0-0` schreiben. Datenquelle: `spec/releases.json` (27 Versionen 0.2/0.3 mit erstem Tag/Commit/Cordis/Node).
- **`dsh-standards compat --target-host <v>` / `profile` / `preset` / `skill`**: `target-host` richtet die Zulassungsprüfung auf eine Zielversion aus (auch außerhalb der Releases-Tabelle); `profile` prüft Profile/Bundles statisch (`profile-conformance/1`, Host-Komposition bleibt `not-run`); `preset` prüft `config.id`/`plugins` von `@deepseek-ai/dsh-agent-preset` (`preset-shape/1`); `skill` prüft Frontmatter/Name/Invocation von Top-Level-Skills (`skill-shape/1`). Siehe `docs/artifacts.md`.
- **`dsh-standards readiness <dir>`**: kombiniert `spec/upgrade-queue.json`, Bereichszulassung, deklarierte Nachweise und Migrations-Scan zu `upgrade-readiness/1`; unterscheidet `admitted-unverified` / `admitted-with-evidence` / `not-admitted`. **Weiterhin kein Runtime-Urteil.**
- **`dsh-standards mcp <bundle>` / `tool <plugin>`**: `mcp` prüft `serverName`/`transport`/`command`/`url`, Duplikate und eingebettete Zugangsdaten für `@deepseek-ai/dsh-mcp-client`; `tool` prüft sichtbare Felder und Fähigkeitsangaben von `ctx.tools.register`/`defineTool`/`ctx.commands.register`. Beide sind rein statisch (keine MCP-Verbindung, keine Tool-Ausführung).
- **`dsh-standards migrate <dir>`**: scannt entfernte/veraltete APIs und Paketnamen nach erstem Tag (advisory, ersetzt `check` nicht); Korpus in `spec/deprecations.json`.
- **DSH-CRAFT ab 1.8.0 enthalten**: Binary `dsh-craft`, 37 CR-Prüfungen (v0.1 draft). Die `dsh.client`-Manifestprüfung wurde auf die 0.3.0-Objektsemantik aktualisiert (platform/inject/external/immediately, self-external, React-19-Peer).
- **Guide-Verzeichnisname ≠ Zielversion**: Beispielsweise liegt der CUA-Bundle-Abkündigungsguide unter `v0.3.0-rc.1/`, landete aber erst in `0.3.0-rc.2`; die 3 neuen Guides für 0.3.0-rc.3 liegen unter `v0.3.0-rc.2/`. Maßgeblich ist der Tag-Quellcode. Dienstklassifizierung für 0.3.0-rc.3 in `spec/capability-watchlist.json`, Erständerungen in `docs/what-changed-0.3.0-rc.3.md`.

### Upstream & Nutzung (Fakten, 2026-11)

- **dsh-plugin-hub** — versionsbewusste npm-Metadatenprüfung in main gemergt ([`4f3a560`](https://github.com/dshplugin/dsh-plugin-hub/commit/4f3a560), 2026-11-09). Umfasst nur installationsseitige npm-Metadaten (Paket-/Versionsexistenz, `repository`-Rücklink); führt kein ENTRY aus und stellt keine Empfehlung dar.
- **Nutzung** (npm-Registry, 2026-11): `dsh-plugin-guide` ≈12.6k/Monat, `dsh-standards` ≈4.4k/Monat, `dsh-plugin-start` ≈1.65k/Monat. Downloads entsprechen keinen eindeutigen Nutzern und bilden weder Ranking noch Zertifizierung oder Sicherheitsurteil.
- **Toolchain**: `dsh-plugin-guide` (Leitfaden / Skill), `dsh-plugin-start` (Generator mit integrierten Checks und advisory CI), `dsh-check-action` (Nur-Lese-ENTRY-Action), `dsh-plugin-spec` (normative Klauseln), `dsh-primer` (älterer Entwicklungs-Skill / CLI).

Das Repository umfasst drei Teile: `40-checker/` (DS-C-Konformitätsprüfer und alle Nachweisskripte), `bin/` (öffentliche Einstiegspunkte `dsh-standards`, `dsh-levels` und `dsh-craft`) sowie `spec/` und die Normtexte `30`–`35`. Die Werkzeuge lesen Zielpakete nur und ändern nichts; Urteile stützen sich strikt auf Nachweise — `not-run`, `NA` und `static` werden niemals als PASS gewertet. `dsh-craft <repo>` ist der statische Einstiegspunkt für DSH-CRAFT (`dsh-craft/1`; v0.1 draft).

Der ältere npm-Platzhalter `dsh-standards@0.0.3` diente nur der Namensreservierung; diese 1.x-Linie ersetzt ihn (aktuell `1.9.0`) mit den beiden Binaries `dsh-standards` und `dsh-levels`.

Der Anker ist kein fest einprogrammierter Freifahrtschein: `repo` / `commit` / `cordis` stehen im Bericht, `dsh` wird über `--host-version`, `DSH_HOST_VERSION` oder explizites `--allow-host-probe` aufgelöst; fehlt alles, meldet der Bericht „Host-Version unbekannt“ mit `source=default, suspect=true`. Eine neue Version bedeutet einen neuen Maßstab — alte Berichte gelten nicht für neue Versionen.

### Aktuelle harte Zahlen

> Die folgenden 0.2.2-rc.3-Zahlen sind historische Nachweise vom 2026-11-14; ENTRY-Nachweise für `0.3.0-rc.3` liegen in [`fullbase-0.3.0-rc.3/REPORT.md`](40-checker/results/entry/18/fullbase-0.3.0-rc.3/REPORT.md) (base-only **10 verified / 7 partial / 1 external error**; 7 base partial im echten Web-Profil `realweb-0.3.0-rc.3/` **7/7 verified**; kombiniert 17 executed mit allen target-row active). BOOST liegt in `boost-0.3.0-rc.3/`. Alte 0.2.2-Zahlen dürfen nicht als aktuelles Urteil genutzt werden.

- 0.3.0-rc.3 ENTRY (2026-12-17, lokal): base-only **10/18 verified, 7 partial, 1 external fixture error** (2 clean + 8 gate-reject; Kompatibilität **11 reject / 6 admit**); 7 base partial im echten Web-Profil **7/7 verified** (4 clean + 3 gate-reject); kombiniert 17 executed mit allen target rows active (**6 clean + 11 gate-reject**); kein 18/18 clean und keine 0.3.0-Unterstützungszusage.
- 0.3.0-rc.3 BOOST (2026-12-17): LEV-1/2/4/5/8 measured; LEV-1/2/5/8 supported, **LEV-4 refuted** (`emit` in Cordis 4.2.1 ruft nach einer Ausnahme weiterhin nachfolgende Listener auf); LEV-3/6/7 nicht erneut ausgeführt.
- 18 Pakete entry static: **18/18 recognized, 0 clean**;
- 18 Pakete DS-C static: **0 PASS / 9 WARN / 9 FAIL**;
- 18 Pakete base-only runtime: **18/18 mit Roh-JSON; 10/18 G3 verified, 8 partial, 0 error**; nach Host-Gate **8 clean + 2 reject + 8 partial**;
- Client-Runtime: **15/15 `client-module-loaded`** (echtes Chromium); web-app **4/4 loaded**;
- nicht verfügbar: **0 plugin code FAIL; 2 host-gate reject (telemetry/verification)**;
- Prüfer-Selbsttest: **`npm test` komplett grün** (lokales Node 24; inkl. sicherem Standard, Host-Dreizustand, Governance, DCO, Attestierungen, Aussagen, Verifikation, Kette und Drift);
- J1: **6 PASS + 1 WARN**; LEV-3: volatile **0/20** vs control **20/20** remount; LEV-6: stabiles Präfix **100%** vs variables **0%**; LEV-7: **8.24×** (synthetisch, keine Produktions-Baseline).

Diese Zahlen stammen aus Selbstbewertungen und der internen Nachweiskette, nicht aus einer unabhängigen Prüfung — das Feld `notClaimed` im Bericht schließt „offizieller Standard, Zertifizierung, Sicherheitsaudit, Ranking, Produktions-Baseline“ einzeln aus.

<details>
<summary>Dokumentenkarte: Einstieg für neue Sitzungen (51 Dokumente: Specs / Studien / Profile / Pakete)</summary>

- [START-HERE](START-HERE.md) — Einseitiger Einstieg für eine neue Sitzung
- [51-新会话操作手册](51-新会话操作手册.md) — Repository-Karte, Befehle, Rechte, typische Fallen
- [00-索引](00-索引.md) — Gesamtverzeichnis
- [31-DSH-ENTRY 入门规范](31-DSH-ENTRY入门规范.md) — Interne Klauseln
- [99-DSH-ENTRY 兼容性画像（对外版）](99-DSH-ENTRY兼容性画像-对外版.md) — Externes Kompatibilitätsprofil (4–6 Seiten)
- [32-DSH-FLOW 顺畅规范](32-DSH-FLOW顺畅规范.md) — Journeys J1–J8
- [33-DSH-BOOST 加速实践](33-DSH-BOOST加速实践.md) — 8 LEV-Praktiken
- [34-三层分级模型（GB/GB-T/GB-Z 类比）](34-三层分级模型-GB-GBT-GBZ类比.md) — Warum drei Ebenen und wie man sie liest
- [35-三层开发建议与验收清单](35-三层开发建议与验收清单.md) — Kürzester Autorenpfad / Review-Checkliste
- [docs/coverage.md](docs/coverage.md) — 14 Prüfungen: Standardumfang und Aktivierung
- [36-插件全生命周期与工具链](36-插件全生命周期与工具链.md) — Vom Gerüst bis zur Stilllegung
- [37-PerryLink 插件生态三层对照](37-PerryLink插件生态-三层对照与升级清单.md) — Upgrade-Plan der PerryLink-Repositories
- [38-三层标准 RFC](38-RFC-三层标准-待商议问题.md) — 8 offene Fragen für die Beta-Gruppe
- [39-五工具定位与贡献](39-五工具定位与贡献.md) — Rollen von guide/doctor/cert/portal/catalog
- [40-五工具全面转向方案](40-五工具全面转向方案.md) — Migrationsplan rund um die drei Ebenen
- [42-标准体系缺口](42-标准体系缺口-认证检验认可.md) — Offene Lücken bei Zertifizierung/Inspektion/Akkreditierung/Aufsicht
- [43-缺口总账与 AI 可执行方案](43-缺口总账与AI可执行方案.md) — Vollständiges Lückenregister und 90-Tage-Plan P0–P3
- [44-角色治理与贡献机制](44-角色治理与贡献机制.md) — Rollen, DCO+DCT (CLA-artig), COI, Einsprüche, KI-Mitarbeitende
- [45-三用途落地](45-三用途落地-官方市场开发者.md) — Offizielle Exploration / Marktreferenz / Entwicklerleitfaden
- [P0-P2 执行状态](P0-P2-STATUS.md) — Einzelstatus DONE / PARTIAL / REPLACED
- [46-剩余事项与执行建议](46-剩余事项与执行建议.md) — Restarbeiten, Prioritäten und Ausschlüsse
- [47-配套插件发布记录](47-配套插件发布记录-2026-11-02.md) — npm- und Release-Protokoll für guide/doctor/kit/upgrade/cert-mcp
- [48-配套包命名研究](48-配套包命名研究-2026-11-02.md) — Belegung von `dsh-*`-Namen und Alternativen
- [49-配套包改名迁移记录](49-配套包改名迁移记录-2026-11-02.md) — Umbenennung und Deprecation von clinic / scaffold / primer / codemod
- [50-新会话交接提示词](50-新会话交接提示词.md) — Start-Prompt ohne Vorwissen
- [scheme/](scheme/SCHEME-v1.md) — Bewertungsschema und Rubrik A–E / A–D
- [evidence/](evidence/README.md) — Append-only-Nachweiskette und Re-Run-Hinweise
- [97-采纳可行性评估](97-采纳可行性评估.md) — Machbarkeit offizieller Übernahme, Lücken, 90 Tage
- [98-内测群与官方沟通包](98-内测群与官方沟通包.md) — Externes Kommunikationspaket

</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-standards-flow-v4-dark.svg">
  <img src="docs/assets/dsh-standards-flow-v4-light.svg" width="100%" alt="dsh-standards Ablauf: Plugin-Ordner → DSC-01…13 statisch → L1–L3 Runtime → Bericht → dsh-levels">
</picture>

## In drei Schritten starten


![Echter Terminallauf von dsh-standards](docs/assets/dsh-standards-demo.gif)

*Aufzeichnung eines echten Laufs auf diesem Repository (2026-11-21).*

**1. Installieren** (eine der beiden Optionen, Node `^24.22.3 || >=26.13.1` erforderlich):

```sh
# Globale npm-Installation: stellt dsh-standards, dsh-levels und dsh-craft im PATH bereit
npm i -g dsh-standards
# Oder direkt ohne Installation mit npx starten
npx dsh-standards --version
npx -p dsh-standards dsh-levels --help
```

Kein Build-Schritt nötig: `bin/` und `40-checker/` werden direkt veröffentlicht. Der zweite npx-Befehl benötigt `-p dsh-standards`, da die nackten Paketnamen `dsh-levels` und `dsh-plugin-verify` auf npm anderen Projekten gehören.

**2. Prüfung ausführen** (Ziel ist ein Paketordner mit `package.json`):

```sh
# Sicherer Autoreneinstieg (empfohlen): standardmäßig --entry-claim static --no-exec
dsh-standards check ./my-plugin

# ENTRY-Kompatibilität: statische Erkennung ohne Runtime-Anspruch
dsh-standards ./my-plugin --scope entry --entry-claim static

# Vollständiges DS-C (Standard ds-c): JSON- / SARIF-2.1.0-Berichte
dsh-standards ./my-plugin --format json --out report.json
dsh-standards ./my-plugin --format sarif --out report.sarif

# Drei-Ebenen-Audit: ENTRY läuft automatisch; FLOW / BOOST ohne Nachweisdatei bleiben not-run / not-measured
dsh-levels ./my-plugin --format json --out audit.json

# Bereich × veröffentlichte Hosts × deklarierte Nachweise (ohne Host-Installation oder Codeausführung)
dsh-standards compat ./my-plugin --json

# Upgrade-Bereitschaft: Queue × Bereichszulassung × Nachweise × Migrations-Scan (statisch)
dsh-standards readiness ./my-plugin --target-host 0.3.0-rc.3

# Migrationshinweise für entfernte/veraltete APIs und Paketnamen (advisory)
dsh-standards migrate ./my-plugin

# Statische Vorprüfung für 0.3.0-Artefakte: profile / agent preset / skill (ohne Host-Start)
dsh-standards profile ~/.dsh/profiles/demo --target-host 0.3.0-rc.3
dsh-standards preset ./my-bundle
dsh-standards skill ./my-package/skills

# Formprüfung für MCP-Bundles / Tool- und Befehlsregistrierung (statisch, ohne Verbindung/Ausführung)
dsh-standards mcp ./my-mcp-bundle
dsh-standards tool ./my-plugin
```

`check` ist der sichere Einstieg für Autoren: **standardmäßig `--entry-claim static --no-exec`, kein Plugin-Code wird ausgeführt**; der Markdown-Bericht vermerkt dies im Kopf. Für L1–L3 müssen `--runtime <cordis lib/index.js>` (bei Bundles `--host`) oder `--entry-claim runtime` explizit angegeben werden, sonst erhalten Runtime-Punkte `not-run` und niemals PASS. Ebenso wird `dsh` nicht ungefragt aus dem PATH ausgeführt: Der Anker liest `--host-version`, dann `$DSH_HOST_VERSION`, dann explizites `--allow-host-probe`; fehlt alles, steht im Bericht „Host-Version unbekannt“ mit `source=default, suspect=true`.

**3. Ergebnis lesen** — zuerst den Exit-Code, dann `status`:

```text
0  completed, no FAIL (PASS or WARN; WARN does not claim a clean PASS)
1  completed, at least one FAIL
2  incomplete: a mandatory check did not run, or the checker itself failed
3  usage error
```

Echte Ausgabe auf der Repository-Fixture (gekürzt):

```text
scope=entry profile=package status=pass exit=0
level: DSH-ENTRY recognized
DSC-01  PASS  C-1    L0
DSC-14  NA    C-14   L1     entry static claim: no runtime evidence
coverage: mandatory=5 pass=5 warn=0 fail=0 na=0 notRun=0
```

Auf derselben Fixture liefert `dsh-levels` die drei Zustände `entry.state=recognized`, `flow.state=not-run`, `boost.state=not-measured` sowie drei `nextActions` für die nächsten Nachweisschritte.

## Kernfunktionen

- **Statische Ebene (L0)**: führt keinen Zielcode aus, liest Manifest, Einstiegspunkt, Patch und Quellen für `DSC-01`–`DSC-03`, `DSC-10`–`DSC-13`.
- **Runtime-Ebene (L1–L3)**: lädt das Paket in einem **isolierten Kindprozess** in Cordis und prüft ACTIVE-Status, echte `provide`-Registrierung, Effect-Topologie, rückstandsfreie Deinstallation und Restart-Idempotenz; Timeouts werden hart abgebrochen und als `not-run` gewertet, niemals PASS.
- **Berichte**: `text` / `json` / `sarif` (SARIF 2.1.0 für GitHub Code Scanning); jeder Bericht trägt seinen `anchor` (Harness-Commit, dsh- und Cordis-Version).
- **Drei-Ebenen-Audit**: `dsh-levels` übersetzt das ENTRY-Urteil in einen Nachweisstatus und liest FLOW- (J1–J8) sowie BOOST-Nachweisdateien (LEV-1–8) nur lesend — ohne Nachweis folgt `not-run` / `not-measured`.
- **Nur lesend**: verändert kein Zielpaket und schreibt nichts in den Zielordner; Berichte gehen an stdout oder `--out`.

### Prüfpunkte

| ID | Klausel | Ebene | Beschreibung |
|---|---|---|---|
| `DSC-01` | C-1 | L0 | `manifest`, `name`, `version`, `license`, Einstiegspunkt, `dsh.bundle.patch`, Exportform |
| `DSC-02` | C-2 | L0 | `engines.dsh` oder `@deepseek-ai/dsh*`-Peer, erfüllt durch Runtime |
| `DSC-03` | C-3 | L0 | Installations-Spec, Marktindex-Eintrag, Lieferketten-Fixierung |
| `DSC-04` | C-4 | L1 | Laden bis ACTIVE |
| `DSC-05` | C-5 | L1 | Deklarierte `provide` tatsächlich registriert |
| `DSC-06` | C-6 | L1+L2 | Effect-Topologie, private Registrierungsflächen |
| `DSC-07` | C-7 | L2 | Rücksetzung von Effect / Store / Registry nach Deinstallation |
| `DSC-08` | C-8 | L3 | Restart-Idempotenz + Kaltstart |
| `DSC-09` | C-9 | L1 | Abgleich deklariert vs. gemessen |
| `DSC-10` | C-10 | L0 | Nebeneffekte beim Import (advisory, kein FAIL) |
| `DSC-11` | C-11 | L0 | `dsh.capabilities` + starke Auslösesignale |
| `DSC-12` | C-12 | L0 | Credential-Dateien, `listRecords`, globale Seams; Form von `dsh.commitments` und `dsh.disclosure` |
| `DSC-13` | C-13 | L0 | `dsh.labels`, `upstream`, unzulässige Formulierungen |

`--scope mvp` prüft nur 8 IDs (ohne `DSC-03/10/11/12/13`) und meldet `subset: "MVP-13"`, `level: null` — **kein** DS-C-PASS.

### Welches Werkzeug wann einsetzen

| Phase | Befehl | Werkzeug | Ergebnis |
|---|---|---|---|
| Start | `dsh-dev new` / `dsh-start new` | dsh-plugin-start | Installierbares Gerüst |
| Statische Vorprüfung | `dsh-dev check` / `dsh-ready` | dsh-plugin-ready | Statischer Bericht (host `not-run`) |
| Host-Vertrag | `dsh-clinic --only R,K,X` | dsh-plugin-doctor/clinic | Host-Vertrag |
| Isolierte Installation | `dsh-test-drive` | dsh-test-drive | C3-Nachweis |
| Markt-Einreichung | `entry-validate --host-evidence` | Dieses Repo `40-checker` | C1–C8 + C3 |
| Tool-Verwaltung | `dsh-tools list/doctor/install` | dsh-plugin-tools | Versionen / Installationshinweise |

Gesamter Ablauf in [docs/DEVELOPER-JOURNEY.md](docs/DEVELOPER-JOURNEY.md), Werkzeugfamilie in [dsh-plugin-devtools-archive](https://github.com/PerryLink/dsh-plugin-devtools-archive), frühere Namen in [RENAMES.md](RENAMES.md).

## Konfiguration

Es gibt keine Konfigurationsdatei — sämtliche Optionen werden per CLI übergeben. Drei Einstiegspunkte: `dsh-standards check <package-dir>` ist der sichere Autoreneinstieg (statisch, ohne Ausführung), `dsh-standards <package-dir>` ist der abwärtskompatible Roh-Prüfer (ohne sichere Defaults, `--help` zeigt alle Optionen) und `dsh-levels <package-dir>` startet das Drei-Ebenen-Audit. Die Standards unten gelten für `check`; im Roh-Prüfer bleiben `--entry-claim` / `--no-exec` bei `runtime` / `false`.

Die 10 wichtigsten Optionen:

| Option | Standard | Bedeutung |
|---|---|---|
| `<package-dir>` | `.` | Zielpaketordner mit `package.json`; Tarballs werden nicht unterstützt |
| `--scope` | `ds-c` | `mvp` = 8 MVP-IDs; `ds-c` = volle Prüfung; `entry` = Kompatibilitäts-Gate |
| `--format` | `text` | `text` / `json` / `sarif` (SARIF 2.1.0) |
| `--entry-claim` | `static` (`check`; Roh-Prüfer `runtime`) | `runtime` verlangt DSC-14-Nachweis; `static` erklärt nur strukturelle Erkennung |
| `--host` | — | `lib/index.js` von app-boot; nötig für Bundle-G0–G3-Smoke, gilt zugleich als Ausführungs-Opt-in |
| `--profile` | `package` | `package` / `listing` / `both`; bei `--market-index` standardmäßig `listing` |
| `--no-exec` | `true` (`check`; Roh-Prüfer `false`) | Überspringt L1–L3 und markiert `not-run` (niemals PASS) |
| `--host-version` | `$DSH_HOST_VERSION` | Host-dsh-Version für `check`; führt kein `dsh` aus |
| `--allow-host-probe` | `false` | Erlaubt `check` explizit, den JS-Einstieg von `dsh` aufzulösen und `node ... --version` zu starten |
| `--out` | — | Schreibt Bericht in Datei; sonst stdout |

<details>
<summary>Vollständige Optionstabelle (alle Schalter von dsh-standards)</summary>

| Option | Standard | Bedeutung |
|---|---|---|
| `--format` | `text` | Berichtsformat: `text` / `json` / `sarif` |
| `--scope` | `ds-c` | Prüfumfang: `mvp` / `ds-c` / `entry` |
| `--profile` | `package` | Auswertungsprofil: `package` / `listing` / `both` |
| `--runtime` | — | Pfad zu gebautem `@deepseek-ai/cordis` `lib/index.js`, aktiviert L1–L3 |
| `--runtime-version` | Host-Version (`check`); sonst Konstante | dsh-Runtime-Version im Anker für C-2; Herkunft in `anchor.runtimeSource` |
| `--cordis-version` | `4.2.1` | Cordis-Version im Anker |
| `--commit` | `181d6850adc0` | Harness-Commit im Anker |
| `--install-spec` | — | Empfohlene Installations-Spec für C-3 |
| `--market-index` | — | Marktindex-JSON im Format 1, aktiviert Listing-Modus |
| `--plugin-name` | — | Plugin-Name im Marktindex |
| `--timeout` | `10000` | L1–L3-Timeout in ms (100–120000) |
| `--no-exec` | `false` (Roh-Prüfer; `true` bei `check`) | Überspringt L1–L3 vollständig, markiert `not-run` / `NA` |
| `--static-only` | `false` | M1-Modus: nur C-1/C-2/C-3/C-11/C-12/C-13, C-4–C-9 außerhalb des Umfangs |
| `--treat-as-plugin` | `false` | Führt L1–L3 auf dem Server-Einstieg eines Bundles aus |
| `--entry-runtime` | `require` | Volles G0–G3 für Entry verlangen oder `server-entry`-Proxy akzeptieren |
| `--entry-claim` | `runtime` (Roh-Prüfer; `static` bei `check`) | Runtime-Nachweis (DSC-14) verlangen oder nur statische Erkennung |
| `--host` | — | `lib/index.js` von app-boot für Bundle-G0–G3-Smoke (in `check` Ausführungs-Opt-in) |
| `--host-version` | `$DSH_HOST_VERSION` | Nur `check`: Host-Version direkt angeben ohne `dsh`-Aufruf |
| `--allow-host-probe` | `false` | Nur `check`: Host-Versionsabfrage explizit erlauben |
| `--base` | — | Basis-`cordis.patch.yml` für Bundle-Smoke |
| `--web` | — | Web-App-`cordis.patch.yml` für Bundle-Smoke |
| `--bare` | — | Bare-Module-Referenzordner der Host-Farm |
| `--out` | — | Bericht in Datei schreiben, sonst stdout |
| `--help` / `--version` | — | Hilfe anzeigen / `dsh-standards <Version> (checker 0.1.0)` ausgeben |

Optionen für `dsh-levels`:

| Option | Standard | Bedeutung |
|---|---|---|
| `<package-dir>` | Pflicht | Zielpaketordner mit `package.json` |
| `--host` | — | Für ENTRY: echter G0–G3-Start |
| `--base` | — | Basis-Patch für Bundle-Smoke |
| `--bare` | — | Bare-Module-Farm für Bundle-Smoke |
| `--no-runtime` | `false` | Bleibt bei statischem ENTRY trotz `--host` |
| `--flow-evidence` | — | J1–J8-Nachweis-JSON: jeder `status` ist `pass` / `fail` / `not-run` |
| `--boost-evidence` | — | LEV-Nachweis-JSON; Einträge ohne Nachweiskarte werden auf `not-measured` herabgestuft |
| `--timeout` | `150000` | Prüfer-Timeout in ms |
| `--format` | `text` | `text` / `json` |
| `--out` | — | Ergebnis in Datei schreiben |

</details>

## FAQ

<details>
<summary>Ist das eine Zertifizierung oder ein Ranking?</summary>

Nein. Dieses Repository versteht sich ausdrücklich als **inoffiziell, ohne Zertifizierung und ohne Sicherheitsaudit**, ohne Empfehlung durch DeepSeek; es ist kostenlos und verkauft weder Stufen noch Rankings. Die Noten `A–D` in `scheme/` sind orthogonal zu `ENTRY` / `FLOW` / `BOOST` und werden nie zu einer Gesamtnote vermischt. Auch starke Nachweise bleiben Selbstbewertungen innerhalb der Repository-Nachweiskette, und `notClaimed` schließt stets „offizieller Standard / Zertifizierung / Sicherheitsaudit / Ranking / Produktions-Baseline“ aus.

</details>

<details>
<summary>Worin liegt der Unterschied zwischen `18/18 recognized` und `18/18 clean`?</summary>

`recognized` bedeutet bestandene statische Erkennung (`--entry-claim static`, nur Struktur, kein Laufzeitnachweis). `clean` verlangt Runtime-Nachweise: Auf 0.3.0-rc.3 verifizierte base-only 10/18 (2 clean + 8 gate-reject) und das echte Web-Profil die 7 base partial (4 clean + 3 gate-reject), zusammen **6 clean** aus 17 ausgeführten Paketen — alles Selbstbewertungen ohne unabhängige Gegenprüfung. **18/18 clean ist daher nicht erreicht** und wird auch nicht behauptet. Ebenso bedeutet `client-module-loaded` weder nutzbare UI noch Zertifizierung.

</details>

<details>
<summary>Was passiert ohne installierte DSH-Runtime? Läuft die Prüfung still durch?</summary>

Nein. L1–L3 verlangen `--runtime` (bei Bundles zusätzlich `--host`); fehlen sie, folgt `ERR` / `not-run` mit klarer Begründung (`no --runtime supplied; L1-L3 not run`), Status `incomplete` und Exit-Code `2`. `--scope entry --entry-claim static` kann weiterhin `DSH-ENTRY recognized` liefern, aber das ist rein statisch; für ein Runtime-Urteil übergeben Sie `--runtime` oder `--host`.

</details>

<details>
<summary>Ändert der Prüfer mein Paket oder kann er meinen Code beschädigen?</summary>

Der Prüfer liest den Zielordner nur und verändert nichts. Runtime-Prüfungen laufen in einem **isolierten Kindprozess**, der bei Timeout (Standard 10 s, über `--timeout` anpassbar) hart beendet und als `not-run` statt PASS gewertet wird; der Kindprozess sieht die Umgebung des Prüfers nicht. Mit `--no-exec` wird keinerlei Zielcode ausgeführt, mit `--static-only` entstehen rein statische Urteile.

</details>

<details>
<summary>Wie hängt das mit guide / doctor / cert / portal / catalog zusammen?</summary>

Dieses Repository enthält „Spezifikationstexte + Prüfer + Stufen-Audit“; der Prosa-Leitfaden liegt in `dsh-plugin-guide`, Host-Vertragsmessungen in `dsh-plugin-doctor` (clinic), Markt- und Portal-Tools sind eigenständig. Die Rollenverteilung steht in [39-五工具定位与贡献](39-五工具定位与贡献.md) und oben in der Übersichtstabelle.

</details>

## Bekannte Einschränkungen

- **Keine Zertifizierung, kein Sicherheitsaudit.** Berichte sind Qualitätssignale, kein Konformitätsnachweis; `A–D` ist eine Qualitätsstufe, nicht `ENTRY` / `FLOW` / `BOOST`.
- **Keine Gebühren, kein Verkauf von Stufen oder Rankings.**
- **Statik wird niemals als Runtime ausgegeben.**
- **Base-only- oder gate-reject-Zeilen werden nicht als clean/web/Produktion dargestellt; `client-module-loaded` ist weder UI-Nachweis noch Zertifizierung.**
- **Keine Behauptung offizieller Empfehlung, Übernahme, Zertifizierung, Akkreditierung oder Sicherheitsprüfung.**
- **MVP-Abdeckungslücke**: `--scope mvp` prüft nur 8 IDs (ohne `DSC-03/10/11/12/13`), meldet `subset: "MVP-13"`, `level: null` und darf nicht als DS-C-Badge genutzt werden.
- **Nur Paketordner**: Ziel muss ein Verzeichnis mit `package.json` sein; Tarballs sind nicht Teil des MVP.
- **Voraussetzungen für Runtime-Urteile**: Ohne `--runtime` oder `--host` bleiben L1–L3 `not-run`; `--entry-claim static` liefert nie ein Runtime-Urteil. `check` nutzt `--no-exec` bewusst als sicheren Standard.
- **Host-Version eventuell unbekannt**: `check` ruft `dsh` nicht ungefragt aus dem PATH auf; ohne `--host-version` / `DSH_HOST_VERSION` / `--allow-host-probe` schreibt der Anker die Standardkonstante mit `source=default, suspect=true`.
- **Versionsgebundene Urteile**: Ändern sich `commit`, `dsh` oder `cordis`, gelten alte Berichte nicht als Nachweis für die neue Version.
- **BOOST-Daten sind keine Produktions-Baseline**: Die 8/8 LEV-Messungen stammen aus synthetischen Umgebungen (loader / context / provider-capture / synthetic timer), ebenso die 8.24× bei LEV-7.
- **Hinweispflicht bei Textänderungen**: Kopien oder Änderungen der Repository-Texte erfordern eine sichtbare Change Notice (Quell-Commit, Abschnitt, Änderung, Grund, Datum) gemäß [`MODIFICATION-POLICY.md`](MODIFICATION-POLICY.md); Marken und Badges unterliegen `governance/mark-policy.md`.

## Entwicklung

```sh
git clone https://github.com/PerryLink/dsh-standards.git
cd dsh-standards

node --test 40-checker/test/*.test.mjs                      # Alle grün (inkl. sicherer Standard & Host-Dreizustand)
node bin/dsh-standards.mjs check 40-checker/fixtures/good   # Sicherer Standard: statisch, ohne Ausführung
node bin/dsh-standards.mjs 40-checker/fixtures/good \
  --scope entry --entry-claim static --format text          # Fixture-Smoke mit Roh-Prüfer
node bin/dsh-levels.mjs 40-checker/fixtures/good --format json

# Direkter Aufruf aus den Quellen (Bundle benötigt --host)
node 40-checker/bin/dsh-plugin-verify.mjs <plugin-dir> --scope entry --entry-claim static
node 40-checker/bin/dsh-plugin-verify.mjs <bundle-dir> --scope entry \
  --host /path/to/@deepseek-ai/dsh-app-boot/lib/index.js

node 40-checker/scripts/journey-runtime.mjs --package <dir> --json   # J1-Install/Uninstall-Journey
node 40-checker/scripts/governance-check.mjs                # Governance-Klauseln
node 40-checker/scripts/attestation-check.mjs               # Attestierungsdatensätze
node 40-checker/scripts/claim-check.mjs                     # Aussagekonsistenz
node 40-checker/scripts/dco-check.mjs --range HEAD~1..HEAD  # DCO
node publish/verify.mjs --id DSH-ATT-2026-001               # Beispieldatensatz verifizieren

cd examples/boost && node lev7-bench.mjs 64 20              # LEV-7-Benchmark für begrenzte Parallelität
```

Grafiken werden skriptgesteuert über [`scripts/gen-readme-assets.py`](scripts/gen-readme-assets.py) erzeugt (Python + Pillow, helle/dunkle SVGs) und lassen sich mit `python scripts/gen-readme-assets.py` reproduzieren.

### Verzeichnisstruktur

```text
00-99*.md         Spezifikationen / Studien / Profile / Kommunikationspakete
bin/              Öffentliche Einstiegspunkte: dsh-standards, dsh-levels, dsh-craft
40-checker/       Prüfer, J1-Journey, Bundle-Smoke, Stichproben, Ergebnisse
governance/       Rollen / Beitragsregeln / Marken / Einsprüche / COI / Beschlusslog + Checks
adoption/         Einführungspakete official / market / developer
spec/             levels.json + clauses.json + Schemas (evidence / report / attestation)
scheme/           Bewertungsschema und Rubrik A–E / A–D
evidence/         Append-only-Nachweiskette und Re-Run-Hinweise
examples/boost/   LEV-7-Referenzimplementierung und Benchmark
publish/          Label-Beispiele + Attestierungs-JSON
docs/             DEVELOPER-JOURNEY, langfristige Doku und README-Grafiken
```

### Governance & Beiträge

- Rollen und Rechte: `governance/roles.json`; Einseiter: [GOVERNANCE.md](GOVERNANCE.md)
- Beiträge: DCO 1.1 + DCT v1 (`dsh-ct/1`, Lizenz statt Urheberrechtsübertragung), siehe [CONTRIBUTING.md](CONTRIBUTING.md)
- Marken: `governance/mark-policy.md` (automatisch erteilt, widerrufbar, Pflicht zum Haftungsausschluss)
- Einsprüche: `governance/appeals.md`; KI nimmt entgegen / trackt Fristen / prüft nach, Menschen entscheiden final
- Einführungspakete: `adoption/{official,market,developer}/` (nach `45`)

## Familie & Dank

Dieses Projekt ist Teil des von [PerryLink](https://github.com/PerryLink) gepflegten DSH-Ökosystems: Dieser Zweig liefert den „Maßstab“ (Spezifikationen, Prüfer und Stufen-Audit); Leitfaden, Generator, Host-Prüfung und Portal haben eigene Repositories. Wenn es Ihnen wiederholte Handprüfungen erspart hat, **geben Sie gern einen Stern** — er schaltet keine Funktionen frei, hilft aber dem nächsten Entwickler, das Projekt zu finden.

Das frühere Ökosystem-Projekt `dsh-plugin-standard` (lanbaolu) ist unabhängig von diesem Repository; bei Zitaten oder Vergleichen wird die Quelle stets genannt.

## License

- **Texte / Spezifikationen / Dokumentation / Übersetzungen**: CC BY 4.0 ([`LICENSE-CC-BY`](LICENSE-CC-BY)); Änderungen erfordern eine Change Notice gemäß [`MODIFICATION-POLICY.md`](MODIFICATION-POLICY.md);
- **Code / Skripte / Schemas**: Apache-2.0 ([`LICENSE-APACHE`](LICENSE-APACHE), inkl. Patentlizenz und defensiver Beendigung);
- **Lizenzübersicht**: Das Wurzelverzeichnis enthält [`LICENSE`](LICENSE) mit vollständigem Apache-2.0-Text (für GitHub-Erkennung); Details zur Doppellizenz in [`LICENSING.md`](LICENSING.md);
- **Marken / Badges**: separate Regeln in `governance/mark-policy.md`, nicht von den obigen Lizenzen umfasst;
- **Beiträge**: DCO 1.1 + DCT v1, keine Urheberrechtsübertragung erforderlich.

<p align="center"><sub>CC BY 4.0 (Texte) · Apache-2.0 (Code) · Community-Projekt, nicht mit DeepSeek verbunden.</sub></p>


## Verwandt: HCB-Datenschicht (dsh-hcb)

HCB ist das **Daten- und Gate-Teilprojekt** dieses Stacks: Regeln, Checker und ENTRY/FLOW/BOOST-Definitionen liegen in diesem Repository; Kompatibilitätsmatrix, Drei-Track-Deklarationen, Capability-Risiken und `hcb-gate/1` liegen in [dsh-hcb](https://github.com/PerryLink/dsh-hcb). HCB konsumiert `dsh-levels/1`, presst die drei Tracks nicht in eine Gesamtpunktzahl und ersetzt den Checker nicht — HCB beantwortet „was deklariert wurde“, dsh-standards beantwortet „was tatsächlich bestanden hat“.
