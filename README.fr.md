<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-standards-hero-en-dark.webp">
  <img src="docs/assets/dsh-standards-hero-en-light.webp" width="100%" alt="dsh-standards : vérifications statiques DSC-01…13 + runtime L1–L3, rapports reproductibles">
</picture>

# dsh-standards

**Vérifiez en une seule fois la compatibilité, la fiabilité et les preuves de gain des plugins DSH — le statique ne se fait pas passer pour du runtime, et `not-run` ne compte jamais comme PASS.**

Quartier général des trois couches d'adoption (ENTRY / FLOW / BOOST) : le vérificateur, l'audit de niveau et les textes de spécification vivent ici ; le guide en prose est dans [dsh-plugin-guide](https://github.com/PerryLink/dsh-plugin-guide) et les clauses normatives dans [dsh-plugin-spec](https://github.com/PerryLink/dsh-plugin-spec).

[Installation](#démarrer-en-trois-étapes) · [Configuration](#configuration) · [FAQ](#faq) · [简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [हिन्दी](README.hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0%20%2B%20CC--BY--4.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![npm](https://img.shields.io/npm/v/dsh-standards?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-standards)
[![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](#démarrer-en-trois-étapes)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-standards?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-standards/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-standards?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-standards)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-standards)

```sh
npm i -g dsh-standards                                        # Global : dsh-standards + dsh-levels + dsh-craft
npx dsh-standards check <plugin-dir>                          # Par défaut sûr : statique, n'exécute pas le code du plugin
npx -p dsh-standards dsh-craft <repo-dir>                     # Vérification statique d'ingénierie DSH-CRAFT
```

</div>

<sub>Projet communautaire non affilié à DeepSeek : non officiel, sans certification ni audit de sécurité, et sans aval officiel. `DeepSeek Harness` est une marque déposée de DeepSeek ; ce projet utilise uniquement l'abréviation `DSH`. Dépôt canonique : <https://github.com/PerryLink/dsh-standards> (Gitee est un miroir).</sub>

<!-- automd:npm-downloads -->
> Téléchargements cumulés sur npm : **8,932** (du 2026-10-31 au 2026-12-21, [vérification API officielle](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-standards) ; comptage officiel npm incluant CI/miroirs/robots)
<!-- /automd:npm-downloads -->

## Ce que c'est

Ce dépôt n'écrit pas de plugins. Il définit la règle de mesure et mesure pour vous.

La profondeur d'adoption d'un plugin DSH comporte trois couches, chacune répondant à une question distincte avec son propre état de preuve, **jamais fusionnées en un seul score** ; une piste orthogonale d'ingénierie **DSH-CRAFT** s'y ajoute (ce n'est pas une quatrième couche d'adoption) :

| Couche | Spécification / Pratique | Question posée | État actuel |
|---|---|---|---|
| 1 | **DSH-ENTRY** | Un plugin existant peut-il être reconnu, installé et démarré sans modifier son code ? | 18/18 `recognized` ; 0.3.0-rc.3 base-only 10/18 verified (2 clean + 8 gate-reject) ; 7 base partial vérifiés 7/7 en vrai profil web (4 clean + 3 gate-reject, dont 3 lignes avec exact-version exemption) ; combiné 17 executed avec toutes les target rows active (6 clean + 11 gate-reject) ; runtime client non relancé sur rc.3 ; 18/18 clean non atteint |
| 2 | **DSH-FLOW** | L'utilisateur peut-il installer, configurer, utiliser, restaurer, mettre à jour et désinstaller sans surprise ? | draft ; sur fixtures J1/J2/J4/J6 **12 PASS** ; J3/J7 fixture runtime ; J5/J8 static preflight ; sur 10 vrais paquets **78 PASS / 4 FAIL / 2 blocked / 66 not-run** |
| 3 | **DSH-BOOST** | Le plugin utilise-t-il les primitives Cordis (effect, inject, volatile, événements, seam, job, parallélisme borné) pour un gain mesurable ? | draft ; LEV-1–8 **8/8 measured** (loader / context / provider-capture / synthetic timer ; pas une base de production) |
| 4 | **DSH-CRAFT** (piste orthogonale) | Le dépôt/paquet lui-même est-il maintenable sur la durée (AGENTS, tests, couverture, publication, autonomie des dépendances, finition UI, etc.) ? | v0.1-draft ; CR-01–CR-37, 5 tiers ; vérification statique via `bin/dsh-craft.mjs`, vérifications d'exécution en `not-run` |

**Compatum/1 (draft)** — profil de compatibilité / capacités / preuves pour les manifestes de plugins (`capabilities[]` / `requires` / `evidence[]`), non officiel. Texte dans [docs/COMPATUM.md](docs/COMPATUM.md), JSON Schema dans [spec/compatum.schema.json](spec/compatum.schema.json), exemples dans [examples/compatum/](examples/compatum/), validateur dans [spec/compatum-validate.mjs](spec/compatum-validate.mjs), RFC publique sur [issues](https://github.com/PerryLink/dsh-standards/issues).

### Nouveautés de la 1.8.0 (2026-12-16)

- **Ligne de base actuelle** : DSH `0.3.0-rc.3` (tag `181d6850`) / Cordis embarqué `4.2.1` (amont `4.0.0-rc.12`) / Node `^24.22.3 || >=26.13.1`. ENTRY base-only sur 0.3.0-rc.3 relancé localement (10 verified / 7 partial / 1 external error) ; 7 base partial vérifiés en vrai profil web (combiné 17 executed : 6 clean + 11 gate-reject) ; BOOST LEV-1/2/4/5/8 relancés (LEV-4 refuted) ; échantillon partiel FLOW relancé (voir `40-checker/results/flow/real-0.3.0-rc.3/`, les lignes incomplètes ne sont pas marquées pass) ; sample20/60 non relancés. Les anciens chiffres restent datés.
- **`dsh-standards compat <dir>`** : liste les hôtes publiés admis par la plage `engines.dsh`/peer DSH, en séparant les preuves déclarées par le paquet de l'admission. `<0.3.0` admet `0.3.0-rc.*` ; pour limiter à la ligne 0.2, écrivez `<0.3.0-0`. Source : `spec/releases.json` (27 versions 0.2/0.3 avec premier tag/commit/Cordis/Node).
- **`dsh-standards compat --target-host <v>` / `profile` / `preset` / `skill`** : `target-host` cible une version précise (même absente de releases) ; `profile` vérifie statiquement la structure d'un profil/bundle (`profile-conformance/1`, composition hôte reste `not-run`) ; `preset` vérifie `config.id`/`plugins` de `@deepseek-ai/dsh-agent-preset` (`preset-shape/1`) ; `skill` vérifie frontmatter/name/invocation des skills racine (`skill-shape/1`). Voir `docs/artifacts.md`.
- **`dsh-standards readiness <dir>`** : combine la file `spec/upgrade-queue.json`, l'admission par plage, les preuves déclarées et le scan de migration en `upgrade-readiness/1` ; distingue `admitted-unverified` / `admitted-with-evidence` / `not-admitted`. **Toujours pas un verdict runtime.**
- **`dsh-standards mcp <bundle>` / `tool <plugin>`** : `mcp` vérifie `serverName`/`transport`/`command`/`url`, doublons et identifiants en clair pour `@deepseek-ai/dsh-mcp-client` ; `tool` vérifie les champs visibles et déclarations de capacités de `ctx.tools.register`/`defineTool`/`ctx.commands.register`. Les deux sont purement statiques (aucune connexion MCP ni exécution d'outil).
- **`dsh-standards migrate <dir>`** : détecte les API et noms de paquets supprimés ou dépréciés par premier tag (advisory, ne remplace pas `check`) ; corpus dans `spec/deprecations.json`.
- **DSH-CRAFT livré avec la 1.8.0** : binaire `dsh-craft`, 37 vérifications CR (v0.1 draft). La forme `dsh.client` du manifeste passe à la sémantique objet 0.3.0 (platform/inject/external/immediately, self-external, peer React 19).
- **Le nom du dossier de guide n'est pas la version d'arrivée** : par exemple, le guide de retrait du bundle CUA est dans `v0.3.0-rc.1/` mais arrive en `0.3.0-rc.2` ; les 3 nouveaux guides de `0.3.0-rc.3` sont dans `v0.3.0-rc.2/`. Le code source du tag fait foi. Classification des services 0.3.0-rc.3 dans `spec/capability-watchlist.json`, changements initiaux dans `docs/what-changed-0.3.0-rc.3.md`.

### Amont et usage (faits, 2026-11)

- **dsh-plugin-hub** — la validation des métadonnées npm sensible aux versions est fusionnée sur main ([`4f3a560`](https://github.com/dshplugin/dsh-plugin-hub/commit/4f3a560), 2026-11-09). Limité aux métadonnées npm côté installation (existence paquet/version, lien retour `repository`) ; n'exécute pas ENTRY et ne constitue aucun aval.
- **Usage** (registre npm, 2026-11) : `dsh-plugin-guide` ≈12.6k/mois, `dsh-standards` ≈4.4k/mois, `dsh-plugin-start` ≈1.65k/mois. Les téléchargements ne représentent pas des utilisateurs uniques et ne constituent ni classement, ni certification, ni audit de sécurité.
- **Chaîne d'outils** : `dsh-plugin-guide` (guide / skill), `dsh-plugin-start` (générateur avec vérifications et CI advisory intégrés), `dsh-check-action` (Action ENTRY en lecture seule), `dsh-plugin-spec` (clauses normatives), `dsh-primer` (ancien skill / CLI de développement).

Le dépôt contient trois blocs : `40-checker/` (vérificateur DS-C et scripts de preuve), `bin/` (points d'entrée publics `dsh-standards`, `dsh-levels` et `dsh-craft`), ainsi que `spec/` et les spécifications `30`–`35`. Les outils lisent uniquement le paquet cible sans le modifier ; les verdicts reposent strictement sur des preuves, et `not-run`, `NA` ou `static` ne sont jamais promus en PASS. `dsh-craft <repo>` est le point d'entrée statique de DSH-CRAFT (`dsh-craft/1` ; v0.1 draft).

L'ancien paquet réservataire `dsh-standards@0.0.3` sur npm n'était qu'une réservation de nom ; cette branche 1.x le remplace (actuellement `1.9.0`), avec les deux binaires `dsh-standards` et `dsh-levels`.

L'ancre n'est pas un passe-droit figé : `repo` / `commit` / `cordis` sont inscrits dans le rapport, et `dsh` est résolu via `--host-version`, `DSH_HOST_VERSION` ou `--allow-host-probe` explicite ; en leur absence, le rapport indique « version d'hôte inconnue » avec `source=default, suspect=true`. Changer de version change la règle de mesure : un ancien rapport ne vaut pas preuve pour une nouvelle version.

### Chiffres vérifiés actuels

> Les chiffres 0.2.2-rc.3 ci-dessous sont des preuves historiques du 2026-11-14 ; les preuves ENTRY de `0.3.0-rc.3` figurent dans [`fullbase-0.3.0-rc.3/REPORT.md`](40-checker/results/entry/18/fullbase-0.3.0-rc.3/REPORT.md) (base-only **10 verified / 7 partial / 1 external error** ; 7 base partial en vrai profil web `realweb-0.3.0-rc.3/` **7/7 verified** ; combiné 17 executed avec toutes les target-row active). BOOST est dans `boost-0.3.0-rc.3/`. Ne pas utiliser les anciens chiffres 0.2.2 comme verdict actuel.

- ENTRY 0.3.0-rc.3 (2026-12-17, local) : base-only **10/18 verified, 7 partial, 1 external fixture error** (2 clean + 8 gate-reject ; compatibilité **11 reject / 6 admit**) ; 7 base partial en vrai profil web **7/7 verified** (4 clean + 3 gate-reject) ; combiné 17 executed avec toutes les target rows active (**6 clean + 11 gate-reject**) ; ni 18/18 clean ni preuve de support 0.3.0.
- BOOST 0.3.0-rc.3 (2026-12-17) : LEV-1/2/4/5/8 measured ; LEV-1/2/5/8 supported, **LEV-4 refuted** (le `emit` de Cordis 4.2.1 appelle encore les écouteurs suivants après une exception) ; LEV-3/6/7 non relancés.
- 18 paquets entry static : **18/18 recognized, 0 clean** ;
- 18 paquets DS-C static : **0 PASS / 9 WARN / 9 FAIL** ;
- 18 paquets base-only runtime : **18/18 avec JSON brut ; 10/18 G3 verified, 8 partial, 0 error** ; après host gate **8 clean + 2 reject + 8 partial** ;
- client runtime : **15/15 `client-module-loaded`** (vrai Chromium) ; web-app **4/4 loaded** ;
- indisponibles : **0 plugin code FAIL ; 2 host-gate reject (telemetry/verification)** ;
- autotests du vérificateur : **`npm test` tout vert** (Node 24 local ; inclut défaut sûr, tri-état hôte, gouvernance, DCO, attestations, déclarations, vérification, chaîne et dérive) ;
- J1 : **6 PASS + 1 WARN** ; LEV-3 : volatile **0/20** vs control **20/20** remount ; LEV-6 : préfixe stable **100%** vs variable **0%** ; LEV-7 : **8.24×** (synthétique, pas une base de production).

Ces chiffres proviennent d'auto-évaluations et de la chaîne de preuves interne, pas d'un audit indépendant — le champ `notClaimed` du rapport exclut explicitement « norme officielle, certification, audit de sécurité, classement, référence de production ».

<details>
<summary>Carte documentaire : point d'entrée d'une nouvelle session (51 documents : specs / études / profils / kits)</summary>

- [START-HERE](START-HERE.md) — Point d'entrée d'une page pour une nouvelle session
- [51-新会话操作手册](51-新会话操作手册.md) — Carte du dépôt, commandes, permissions, pièges courants
- [00-索引](00-索引.md) — Index complet
- [31-DSH-ENTRY 入门规范](31-DSH-ENTRY入门规范.md) — Clauses internes
- [99-DSH-ENTRY 兼容性画像（对外版）](99-DSH-ENTRY兼容性画像-对外版.md) — Profil de compatibilité externe (4–6 pages)
- [32-DSH-FLOW 顺畅规范](32-DSH-FLOW顺畅规范.md) — Parcours J1–J8
- [33-DSH-BOOST 加速实践](33-DSH-BOOST加速实践.md) — 8 pratiques LEV
- [34-三层分级模型（GB/GB-T/GB-Z 类比）](34-三层分级模型-GB-GBT-GBZ类比.md) — Pourquoi trois couches et comment les lire
- [35-三层开发建议与验收清单](35-三层开发建议与验收清单.md) — Chemin le plus court auteur / liste de revue
- [docs/coverage.md](docs/coverage.md) — 14 vérifications : ce qui est actif par défaut ou non, et comment les activer
- [36-插件全生命周期与工具链](36-插件全生命周期与工具链.md) — Du squelette au retrait
- [37-PerryLink 插件生态三层对照](37-PerryLink插件生态-三层对照与升级清单.md) — Plan de mise à niveau des dépôts PerryLink
- [38-三层标准 RFC](38-RFC-三层标准-待商议问题.md) — 8 questions ouvertes pour la bêta privée
- [39-五工具定位与贡献](39-五工具定位与贡献.md) — Rôles de guide/doctor/cert/portal/catalog
- [40-五工具全面转向方案](40-五工具全面转向方案.md) — Plan de migration centré sur les trois couches
- [42-标准体系缺口](42-标准体系缺口-认证检验认可.md) — Écarts restants en certification/inspection/accréditation/suivi
- [43-缺口总账与 AI 可执行方案](43-缺口总账与AI可执行方案.md) — Registre complet des écarts et plan 90 jours P0–P3
- [44-角色治理与贡献机制](44-角色治理与贡献机制.md) — Rôles, DCO+DCT (type CLA), COI, recours, agents IA
- [45-三用途落地](45-三用途落地-官方市场开发者.md) — Exploration officielle / référence marché / guide développeur
- [P0-P2 执行状态](P0-P2-STATUS.md) — Suivi ligne par ligne DONE / PARTIAL / REPLACED
- [46-剩余事项与执行建议](46-剩余事项与执行建议.md) — Ce qui reste, priorités et hors-périmètre
- [47-配套插件发布记录](47-配套插件发布记录-2026-11-02.md) — Publications npm + Release de guide/doctor/kit/upgrade/cert-mcp
- [48-配套包命名研究](48-配套包命名研究-2026-11-02.md) — Occupation des noms `dsh-*` et alternatives
- [49-配套包改名迁移记录](49-配套包改名迁移记录-2026-11-02.md) — Correspondance et dépréciation clinic / scaffold / primer / codemod
- [50-新会话交接提示词](50-新会话交接提示词.md) — Prompt de démarrage sans contexte
- [scheme/](scheme/SCHEME-v1.md) — Barème et grille d'évaluation A–E / A–D
- [evidence/](evidence/README.md) — Chaîne de preuves en ajout seul et guide de réexécution
- [97-采纳可行性评估](97-采纳可行性评估.md) — Faisabilité d'adoption officielle, écarts, plan 90 jours
- [98-内测群与官方沟通包](98-内测群与官方沟通包.md) — Kit de communication externe

</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-standards-flow-v4-dark.svg">
  <img src="docs/assets/dsh-standards-flow-v4-light.svg" width="100%" alt="Flux dsh-standards : dossier plugin → DSC-01…13 statique → L1–L3 runtime → rapport → dsh-levels">
</picture>

## Démarrer en trois étapes


![Exécution réelle de dsh-standards dans le terminal](docs/assets/dsh-standards-demo.gif)

*Capture réelle exécutée sur ce dépôt (2026-11-21).*

**1. Installer** (au choix, Node `^24.22.3 || >=26.13.1` requis) :

```sh
# Installation globale npm : ajoute dsh-standards, dsh-levels et dsh-craft au PATH
npm i -g dsh-standards
# Ou exécution directe sans installation via npx
npx dsh-standards --version
npx -p dsh-standards dsh-levels --help
```

Aucune étape de compilation : `bin/` et `40-checker/` constituent directement le paquet publié. La seconde commande npx nécessite `-p dsh-standards`, car les noms nus `dsh-levels` et `dsh-plugin-verify` sur npm appartiennent à d'autres projets.

**2. Lancer une vérification** (la cible est un dossier contenant `package.json`) :

```sh
# Point d'entrée sûr auteur (recommandé) : --entry-claim static --no-exec par défaut
dsh-standards check ./my-plugin

# Compatibilité d'entrée : reconnaissance statique, sans revendication runtime
dsh-standards ./my-plugin --scope entry --entry-claim static

# DS-C complet (ds-c par défaut) : rapports JSON / SARIF 2.1.0
dsh-standards ./my-plugin --format json --out report.json
dsh-standards ./my-plugin --format sarif --out report.sarif

# Audit trois couches : ENTRY auto ; FLOW / BOOST passent en not-run / not-measured sans preuve
dsh-levels ./my-plugin --format json --out audit.json

# Plage × hôtes publiés × preuves déclarées (sans installer d'hôte ni exécuter le plugin)
dsh-standards compat ./my-plugin --json

# Préparation à la mise à niveau : file × admission × preuves × scan migration (statique)
dsh-standards readiness ./my-plugin --target-host 0.3.0-rc.3

# Conseils de migration pour API et noms de paquets supprimés/dépréciés (advisory)
dsh-standards migrate ./my-plugin

# Pré-vérification statique des artefacts 0.3.0 : profile / agent preset / skill (sans lancer l'hôte)
dsh-standards profile ~/.dsh/profiles/demo --target-host 0.3.0-rc.3
dsh-standards preset ./my-bundle
dsh-standards skill ./my-package/skills

# Forme des bundles MCP / enregistrement d'outils et commandes (statique, sans connexion ni exécution)
dsh-standards mcp ./my-mcp-bundle
dsh-standards tool ./my-plugin
```

`check` est le point d'entrée sûr pour les auteurs : **par défaut `--entry-claim static --no-exec`, sans exécuter le code du plugin** ; l'en-tête du rapport Markdown précise que le code du plugin n'a pas été exécuté. Pour lancer L1–L3, fournissez explicitement `--runtime <cordis lib/index.js>` (ou `--host` pour un bundle) ou `--entry-claim runtime`, faute de quoi les contrôles runtime sont notés `not-run` et jamais PASS. Il n'exécute pas non plus `dsh` depuis le PATH sans accord : l'ancre lit `--host-version`, puis `$DSH_HOST_VERSION`, puis `--allow-host-probe` explicite ; sans aucun des trois, le rapport signale « version d'hôte inconnue » (`source=default, suspect=true`).

**3. Lire le verdict** — d'abord le code de sortie, puis `status` :

```text
0  completed, no FAIL (PASS or WARN; WARN does not claim a clean PASS)
1  completed, at least one FAIL
2  incomplete: a mandatory check did not run, or the checker itself failed
3  usage error
```

Sortie réelle sur la fixture du dépôt (abrégée) :

```text
scope=entry profile=package status=pass exit=0
level: DSH-ENTRY recognized
DSC-01  PASS  C-1    L0
DSC-14  NA    C-14   L1     entry static claim: no runtime evidence
coverage: mandatory=5 pass=5 warn=0 fail=0 na=0 notRun=0
```

Sur la même fixture, `dsh-levels` renvoie les trois états : `entry.state=recognized`, `flow.state=not-run`, `boost.state=not-measured`, accompagnés de trois `nextActions` indiquant quelles preuves ajouter ensuite.

## Capacités clés

- **Surface statique (L0)** : sans exécuter le code cible, lit manifeste, point d'entrée, patch et sources pour `DSC-01`–`DSC-03`, `DSC-10`–`DSC-13`.
- **Surface runtime (L1–L3)** : charge le paquet dans un **sous-processus isolé** avec le runtime Cordis pour vérifier le passage à ACTIVE, l'enregistrement effectif des `provide`, la topologie des effects, la remise à zéro à la désinstallation et l'idempotence du redémarrage ; dépassement de délai tué et noté `not-run`, jamais PASS.
- **Rapports** : `text` / `json` / `sarif` (SARIF 2.1.0, compatible GitHub code scanning) ; chaque rapport embarque son `anchor` (commit harness, versions dsh et cordis).
- **Audit trois couches** : `dsh-levels` traduit le verdict ENTRY en état de preuve et lit les fichiers de preuve FLOW (J1–J8) et BOOST (LEV-1–8) en lecture seule — sans preuve, c'est `not-run` / `not-measured`.
- **Lecture seule** : ne modifie jamais le paquet cible et n'écrit rien dans son dossier ; les rapports sortent sur stdout ou vers `--out`.

### Liste des contrôles

| ID | Clause | Couche | Description |
|---|---|---|---|
| `DSC-01` | C-1 | L0 | `manifest`, `name`, `version`, `license`, point d'entrée, `dsh.bundle.patch`, forme d'export |
| `DSC-02` | C-2 | L0 | `engines.dsh` ou peer `@deepseek-ai/dsh*` satisfait par le runtime |
| `DSC-03` | C-3 | L0 | Spec d'installation, entrée d'index marché, verrouillage chaîne d'approvisionnement |
| `DSC-04` | C-4 | L1 | Chargement jusqu'à ACTIVE |
| `DSC-05` | C-5 | L1 | Enregistrement réel des `provide` déclarés |
| `DSC-06` | C-6 | L1+L2 | Topologie d'effect, surfaces d'enregistrement privées |
| `DSC-07` | C-7 | L2 | Remise à zéro effect / store / registry après désinstallation |
| `DSC-08` | C-8 | L3 | Idempotence du restart + redémarrage à froid |
| `DSC-09` | C-9 | L1 | Recoupement déclaré vs observé |
| `DSC-10` | C-10 | L0 | Effets de bord à l'import (advisory, ne provoque pas FAIL) |
| `DSC-11` | C-11 | L0 | `dsh.capabilities` + déclencheurs à fort signal |
| `DSC-12` | C-12 | L0 | Fichiers d'identifiants, `listRecords`, seams globaux ; forme de `dsh.commitments` et `dsh.disclosure` |
| `DSC-13` | C-13 | L0 | `dsh.labels`, `upstream`, étiquettes interdites |

`--scope mvp` ne couvre que 8 IDs (`DSC-03/10/11/12/13` exclus) et renvoie `subset: "MVP-13"`, `level: null` — ce n'est **pas** un PASS DS-C.

### Quel outil utiliser à quelle étape

| Étape | Commande | Outil | Sortie |
|---|---|---|---|
| Démarrer | `dsh-dev new` / `dsh-start new` | dsh-plugin-start | Squelette installable |
| Pré-vérif statique | `dsh-dev check` / `dsh-ready` | dsh-plugin-ready | Rapport statique (host `not-run`) |
| Contrat d'hôte | `dsh-clinic --only R,K,X` | dsh-plugin-doctor/clinic | Contrat d'hôte |
| Installation isolée | `dsh-test-drive` | dsh-test-drive | Preuve C3 |
| Soumission marché | `entry-validate --host-evidence` | Ce dépôt `40-checker` | C1–C8 + C3 |
| Gestion outils | `dsh-tools list/doctor/install` | dsh-plugin-tools | Versions / guide d'installation |

Parcours complet dans [docs/DEVELOPER-JOURNEY.md](docs/DEVELOPER-JOURNEY.md), famille d'outils dans [dsh-plugin-devtools-archive](https://github.com/PerryLink/dsh-plugin-devtools-archive), anciens noms dans [RENAMES.md](RENAMES.md).

## Configuration

Aucun fichier de configuration — tout se règle par options CLI. Trois points d'entrée distincts : `dsh-standards check <package-dir>` est l'entrée sûre auteur (statique par défaut, sans exécution), `dsh-standards <package-dir>` est le vérificateur brut rétrocompatible (sans défaut sûr, `--help` affiche l'usage complet), et `dsh-levels <package-dir>` délègue à l'audit trois couches. Les valeurs par défaut ci-dessous concernent `check` ; sur le vérificateur brut, `--entry-claim` / `--no-exec` restent `runtime` / `false`.

Les 10 options les plus utiles :

| Option | Défaut | Signification |
|---|---|---|
| `<package-dir>` | `.` | Dossier du paquet cible contenant `package.json` ; les tarballs ne sont pas pris en charge |
| `--scope` | `ds-c` | `mvp` = 8 IDs MVP ; `ds-c` = déclaration complète ; `entry` = porte de compatibilité |
| `--format` | `text` | `text` / `json` / `sarif` (SARIF 2.1.0) |
| `--entry-claim` | `static` (`check` ; brut `runtime`) | `runtime` exige la preuve DSC-14 ; `static` déclare uniquement la reconnaissance structurelle |
| `--host` | — | `lib/index.js` d'app-boot ; requis pour le smoke G0–G3 des bundles, vaut aussi opt-in d'exécution |
| `--profile` | `package` | `package` / `listing` / `both` ; passe à `listing` si `--market-index` est fourni |
| `--no-exec` | `true` (`check` ; brut `false`) | Ignore L1–L3 et note `not-run` (jamais PASS) |
| `--host-version` | `$DSH_HOST_VERSION` | Version d'hôte dsh dédiée à `check` ; n'exécute aucun `dsh` |
| `--allow-host-probe` | `false` | Autorise explicitement `check` à résoudre l'entrée JS de `dsh` et lancer `node ... --version` |
| `--out` | — | Chemin de sortie du rapport ; sinon stdout |

<details>
<summary>Tableau complet des options (tous les drapeaux de dsh-standards)</summary>

| Option | Défaut | Signification |
|---|---|---|
| `--format` | `text` | Format du rapport : `text` / `json` / `sarif` |
| `--scope` | `ds-c` | Périmètre : `mvp` / `ds-c` / `entry` |
| `--profile` | `package` | Profil d'évaluation : `package` / `listing` / `both` |
| `--runtime` | — | Chemin vers `lib/index.js` compilé de `@deepseek-ai/cordis` pour activer L1–L3 |
| `--runtime-version` | Version hôte (`check`) ; sinon constante interne | Version runtime dsh écrite dans l'ancre pour C-2 ; source indiquée par `anchor.runtimeSource` |
| `--cordis-version` | `4.2.1` | Version Cordis inscrite dans l'ancre |
| `--commit` | `181d6850adc0` | Commit harness inscrit dans l'ancre |
| `--install-spec` | — | Spec d'installation recommandée pour C-3 |
| `--market-index` | — | JSON d'index marché format 1, active le mode listing |
| `--plugin-name` | — | Nom du plugin dans l'index marché |
| `--timeout` | `10000` | Délai maximal L1–L3 en ms (100–120000) |
| `--no-exec` | `false` (brut ; `true` pour `check`) | Ignore totalement L1–L3, note `not-run` / `NA` |
| `--static-only` | `false` | Mode M1 : garde uniquement C-1/C-2/C-3/C-11/C-12/C-13, C-4–C-9 hors périmètre |
| `--treat-as-plugin` | `false` | Exécute L1–L3 sur l'entrée serveur d'un bundle |
| `--entry-runtime` | `require` | Exige G0–G3 complet pour ENTRY ou accepte le proxy `server-entry` |
| `--entry-claim` | `runtime` (brut ; `static` pour `check`) | Exige une preuve runtime (DSC-14) ou se limite à la reconnaissance statique |
| `--host` | — | `lib/index.js` d'app-boot, active le smoke G0–G3 des bundles (opt-in d'exécution dans `check`) |
| `--host-version` | `$DSH_HOST_VERSION` | Spécifique à `check` : déclare directement la version hôte sans exécuter `dsh` |
| `--allow-host-probe` | `false` | Spécifique à `check` : autorise explicitement la sonde de version hôte |
| `--base` | — | `cordis.patch.yml` de base pour le smoke bundle |
| `--web` | — | `cordis.patch.yml` web-app pour le smoke bundle |
| `--bare` | — | Dossier de référence bare-module pour la ferme d'hôtes |
| `--out` | — | Écrit le rapport dans un fichier, sinon stdout |
| `--help` / `--version` | — | Affiche l'aide / affiche `dsh-standards <version> (checker 0.1.0)` |

Options de `dsh-levels` :

| Option | Défaut | Signification |
|---|---|---|
| `<package-dir>` | Requis | Dossier du paquet cible contenant `package.json` |
| `--host` | — | Pour ENTRY : démarrage réel G0–G3 |
| `--base` | — | Patch de base pour le smoke bundle |
| `--bare` | — | Ferme bare-module pour le smoke bundle |
| `--no-runtime` | `false` | Reste en ENTRY statique même si `--host` est fourni |
| `--flow-evidence` | — | JSON de preuves J1–J8 : chaque `status` vaut `pass` / `fail` / `not-run` |
| `--boost-evidence` | — | JSON de preuves LEV ; une entrée sans carte de preuve est dégradée en `not-measured` |
| `--timeout` | `150000` | Délai maximal du vérificateur en ms |
| `--format` | `text` | `text` / `json` |
| `--out` | — | Écrit le résultat dans un fichier |

</details>

## FAQ

<details>
<summary>Est-ce une certification ou un classement ?</summary>

Non. Ce dépôt se définit explicitement comme **non officiel, sans certification et sans audit de sécurité**, sans aval de DeepSeek ; il est gratuit et ne vend ni niveaux ni classements. Les notes `A–D` dans `scheme/` sont orthogonales aux couches `ENTRY` / `FLOW` / `BOOST` et ne sont jamais combinées en un score unique. Même solidement étayés, les résultats restent des auto-évaluations liées à la chaîne de preuves du dépôt, et `notClaimed` exclut toujours « norme officielle / certification / audit de sécurité / classement / base de production ».

</details>

<details>
<summary>Quelle différence entre `18/18 recognized` et `18/18 clean` ?</summary>

`recognized` signifie que la reconnaissance statique est passée (`--entry-claim static`, structure uniquement, aucune preuve d'exécution). `clean` exige une preuve runtime : sur 0.3.0-rc.3, base-only a vérifié 10/18 (2 clean + 8 gate-reject) et le vrai profil web a vérifié les 7 base partial (4 clean + 3 gate-reject), soit **6 clean** sur 17 exécutés — le tout en auto-évaluation sans contre-expertise indépendante. **18/18 clean n'est donc pas atteint** et n'est jamais présenté comme tel. De même, `client-module-loaded` ne signifie ni UI utilisable ni certification.

</details>

<details>
<summary>Que se passe-t-il sans runtime DSH installé ? Le contrôle passe-t-il silencieusement ?</summary>

Non. L1–L3 exigent `--runtime` (plus `--host` pour un bundle) ; sans eux, le contrôle est noté `ERR` / `not-run` avec motif explicite (`no --runtime supplied; L1-L3 not run`), le verdict passe à `incomplete` et le code de sortie à `2`. `--scope entry --entry-claim static` peut toujours produire `DSH-ENTRY recognized`, mais c'est une déclaration statique ; passez `--runtime` ou `--host` pour un verdict runtime.

</details>

<details>
<summary>Le vérificateur modifie-t-il mon paquet ou risque-t-il de casser mon code ?</summary>

Le vérificateur lit le dossier cible en lecture seule sans rien modifier. Pour les vérifications runtime, le chargement s'exécute dans un **sous-processus isolé** tué au dépassement du délai (10 s par défaut, réglable via `--timeout`) et noté `not-run`, jamais PASS ; le sous-processus n'accède pas à l'environnement du vérificateur. Ajoutez `--no-exec` pour n'exécuter aucun code cible, ou `--static-only` pour des verdicts purement statiques.

</details>

<details>
<summary>Quel est le lien avec guide / doctor / cert / portal / catalog ?</summary>

Ce dépôt regroupe « spécifications + vérificateur + audit de niveau » ; le guide en prose est dans `dsh-plugin-guide`, les tests de contrat d'hôte dans `dsh-plugin-doctor` (clinic), et les outils de marché/portail sont séparés. La répartition des rôles est détaillée dans [39-五工具定位与贡献](39-五工具定位与贡献.md) et résumée dans le tableau ci-dessus.

</details>

## Limites connues

- **Ni certification ni audit de sécurité.** Les rapports sont des signaux qualité, pas une attestation de conformité ; `A–D` est un niveau qualité, pas `ENTRY` / `FLOW` / `BOOST`.
- **Aucun frais, aucune vente de niveaux ni de classements.**
- **Le statique n'est jamais présenté comme du runtime.**
- **Les lignes base-only ou gate-reject ne sont jamais présentées comme clean/web/production ; `client-module-loaded` n'équivaut ni à une UI validée ni à une certification.**
- **Aucune recommandation officielle, adoption officielle, certification, accréditation ni audit de sécurité n'est revendiqué.**
- **Couverture MVP partielle** : `--scope mvp` n'évalue que 8 IDs (hors `DSC-03/10/11/12/13`), renvoie `subset: "MVP-13"`, `level: null` et ne peut servir de badge DS-C.
- **Dossiers de paquets uniquement** : la cible doit contenir `package.json` ; les tarballs sont hors périmètre MVP.
- **Prérequis runtime** : sans `--runtime` ou `--host`, L1–L3 restent `not-run` ; `--entry-claim static` ne produit jamais de verdict runtime. `check` utilise `--no-exec` par choix de sécurité.
- **Version d'hôte potentiellement inconnue** : `check` n'exécute pas `dsh` depuis le PATH sans accord ; sans `--host-version` / `DSH_HOST_VERSION` / `--allow-host-probe`, l'ancre utilise la constante par défaut avec `source=default, suspect=true`.
- **Verdicts ancrés à une version** : dès que `commit`, `dsh` ou `cordis` change, un ancien rapport ne prouve plus rien sur la nouvelle version.
- **Données BOOST hors production** : les 8/8 mesures LEV proviennent d'un banc synthétique (loader / context / provider-capture / synthetic timer), tout comme le 8.24× de LEV-7.
- **Modifications de texte encadrées** : toute copie ou modification des textes du dépôt exige un Change Notice visible (commit source, section modifiée, nature, motif, date) selon [`MODIFICATION-POLICY.md`](MODIFICATION-POLICY.md) ; les marques et badges relèvent de `governance/mark-policy.md`.

## Développement

```sh
git clone https://github.com/PerryLink/dsh-standards.git
cd dsh-standards

node --test 40-checker/test/*.test.mjs                      # Tous verts (défaut sûr et tri-état hôte inclus)
node bin/dsh-standards.mjs check 40-checker/fixtures/good   # Défaut sûr : statique, sans exécution
node bin/dsh-standards.mjs 40-checker/fixtures/good \
  --scope entry --entry-claim static --format text          # Smoke sur fixture avec vérificateur brut
node bin/dsh-levels.mjs 40-checker/fixtures/good --format json

# Appel direct du vérificateur depuis les sources (bundle nécessite --host)
node 40-checker/bin/dsh-plugin-verify.mjs <plugin-dir> --scope entry --entry-claim static
node 40-checker/bin/dsh-plugin-verify.mjs <bundle-dir> --scope entry \
  --host /path/to/@deepseek-ai/dsh-app-boot/lib/index.js

node 40-checker/scripts/journey-runtime.mjs --package <dir> --json   # Parcours J1 install/uninstall
node 40-checker/scripts/governance-check.mjs                # Clauses de gouvernance
node 40-checker/scripts/attestation-check.mjs               # Enregistrements d'attestation
node 40-checker/scripts/claim-check.mjs                     # Cohérence des déclarations
node 40-checker/scripts/dco-check.mjs --range HEAD~1..HEAD  # DCO
node publish/verify.mjs --id DSH-ATT-2026-001               # Vérifier un enregistrement exemple

cd examples/boost && node lev7-bench.mjs 64 20              # Banc de parallélisme borné LEV-7
```

Les visuels sont générés par script via [`scripts/gen-readme-assets.py`](scripts/gen-readme-assets.py) (Python + Pillow, SVG clair/sombre) et reproductibles avec `python scripts/gen-readme-assets.py`.

### Structure du dépôt

```text
00-99*.md         Spécifications / études / profils / kits de communication
bin/              Entrées publiques : dsh-standards, dsh-levels, dsh-craft
40-checker/       Vérificateur, parcours J1, smoke bundle, échantillons, résultats
governance/       Rôles / contribution / marques / recours / COI / décisions + contrôles auto
adoption/         Kits d'adoption official / market / developer
spec/             levels.json + clauses.json + schémas (evidence / report / attestation)
scheme/           Barème et grille d'évaluation A–E / A–D
evidence/         Chaîne de preuves en ajout seul et guide de réexécution
examples/boost/   Implémentation de référence et banc LEV-7
publish/          Exemples labels + JSON d'attestation
docs/             DEVELOPER-JOURNEY, documentation longue durée et visuels README
```

### Gouvernance et contribution

- Rôles et droits : `governance/roles.json` ; synthèse sur une page : [GOVERNANCE.md](GOVERNANCE.md)
- Contributions : DCO 1.1 + DCT v1 (`dsh-ct/1`, licence sans cession de droits), voir [CONTRIBUTING.md](CONTRIBUTING.md)
- Marques : `governance/mark-policy.md` (octroi automatique, révocable, mention de non-affiliation requise)
- Recours : `governance/appeals.md` ; l'IA instruit / chronomètre / vérifie, un humain tranche en dernier ressort
- Kits d'adoption : `adoption/{official,market,developer}/` (selon `45`)

## Famille et remerciements

Ce projet fait partie de l'écosystème DSH maintenu par [PerryLink](https://github.com/PerryLink) : ce dépôt porte la « règle de mesure » (spécifications, vérificateur et audit de niveau) ; le guide, le générateur, les tests hôte et le portail vivent dans leurs propres dépôts. S'il vous évite des vérifications manuelles répétitives, **laissez une étoile** — cela ne débloque aucune fonctionnalité, mais aide le prochain développeur à le trouver.

Le projet antérieur `dsh-plugin-standard` (lanbaolu) est indépendant de ce dépôt ; toute citation ou comparaison en mentionne la source.

## License

- **Textes / spécifications / documentation / traductions** : CC BY 4.0 ([`LICENSE-CC-BY`](LICENSE-CC-BY)) ; toute modification requiert un Change Notice selon [`MODIFICATION-POLICY.md`](MODIFICATION-POLICY.md) ;
- **Code / scripts / schémas** : Apache-2.0 ([`LICENSE-APACHE`](LICENSE-APACHE), incluant concession de brevets et clause défensive) ;
- **Aperçu des licences** : le fichier racine [`LICENSE`](LICENSE) contient le texte complet Apache-2.0 (pour la détection GitHub) ; explication de la double licence dans [`LICENSING.md`](LICENSING.md) ;
- **Marques / badges** : règles distinctes dans `governance/mark-policy.md`, hors licences ci-dessus ;
- **Contributions** : DCO 1.1 + DCT v1, sans cession de droits d'auteur.

<p align="center"><sub>CC BY 4.0 (textes) · Apache-2.0 (code) · Projet communautaire non affilié à DeepSeek.</sub></p>


## Lié : couche de données HCB (dsh-hcb)

HCB est le **sous-projet données et portail de contrôle** de cette pile : les règles, le vérificateur et les définitions ENTRY/FLOW/BOOST résident ici ; la matrice de compatibilité, les déclarations trois pistes, les risques de capacités et `hcb-gate/1` résident dans [dsh-hcb](https://github.com/PerryLink/dsh-hcb). HCB consomme `dsh-levels/1`, ne compresse pas les trois pistes en un score unique et ne remplace pas le vérificateur — HCB répond à « ce qui est déclaré », dsh-standards répond à « ce qui passe réellement ».
