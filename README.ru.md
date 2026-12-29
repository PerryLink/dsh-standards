<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-standards-hero-en-dark.webp">
  <img src="docs/assets/dsh-standards-hero-en-light.webp" width="100%" alt="dsh-standards: статические проверки DSC-01…13 + runtime L1–L3, воспроизводимые отчёты">
</picture>

# dsh-standards

**Проверяйте совместимость, надёжность и измеримую выгоду плагинов DSH за один проход — статика не выдаётся за runtime, а `not-run` никогда не считается PASS.**

Исполнительный штаб трёх уровней внедрения (ENTRY / FLOW / BOOST): проверяющий инструмент, аудит уровней и тексты спецификаций находятся здесь; повествовательное руководство — в [dsh-plugin-guide](https://github.com/PerryLink/dsh-plugin-guide), нормативные пункты — в [dsh-plugin-spec](https://github.com/PerryLink/dsh-plugin-spec).

[Установка](#три-шага-к-запуску) · [Настройка](#настройка) · [FAQ](#faq) · [简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [हिन्दी](README.hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0%20%2B%20CC--BY--4.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![npm](https://img.shields.io/npm/v/dsh-standards?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-standards)
[![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](#три-шага-к-запуску)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-standards?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-standards/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-standards?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-standards)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-standards)

```sh
npm i -g dsh-standards                                        # Глобально: dsh-standards + dsh-levels + dsh-craft
npx dsh-standards check <plugin-dir>                          # Безопасный режим: статика без запуска кода плагина
npx -p dsh-standards dsh-craft <repo-dir>                     # Статическая проверка инженерного качества DSH-CRAFT
```

</div>

<sub>Проект сообщества, не связанный с DeepSeek: неофициальный, не является сертификацией или аудитом безопасности и не означает официального одобрения. `DeepSeek Harness` — товарный знак DeepSeek; проект использует только аббревиатуру `DSH`. Канонический репозиторий: <https://github.com/PerryLink/dsh-standards> (Gitee — зеркало).</sub>

<!-- automd:npm-downloads -->
> Суммарные загрузки в npm: **8,932** (с 2026-10-31 по 2026-12-21, [проверка через официальный API](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-standards); официальный подсчёт npm, включая CI/зеркала/боты)
<!-- /automd:npm-downloads -->

## Что это

Этот репозиторий не пишет плагины. Он задаёт измерительную линейку и измеряет плагины за вас.

Глубина внедрения плагина DSH делится на три уровня — у каждого свой вопрос и собственный статус доказательств, **никогда не сводимый в один балл**; дополнительно есть ортогональный трек инженерного качества **DSH-CRAFT** (не четвёртый уровень внедрения):

| Уровень | Спецификация / Практика | На какой вопрос отвечает | Текущее состояние |
|---|---|---|---|
| 1 | **DSH-ENTRY** | Можно ли распознать, установить и запустить существующий плагин без изменения кода? | 18/18 `recognized`; 0.3.0-rc.3 base-only 10/18 verified (2 clean + 8 gate-reject); 7 base partial проверены 7/7 в реальном web profile (4 clean + 3 gate-reject, из них 3 строки с exact-version exemption); суммарно 17 executed со всеми target rows active (6 clean + 11 gate-reject); client runtime на rc.3 не перезапускался; 18/18 clean не достигнуто |
| 2 | **DSH-FLOW** | Сможет ли пользователь установить, настроить, использовать, восстановить, обновить и удалить плагин без сбоев? | draft; на фикстурах J1/J2/J4/J6 **12 PASS**; J3/J7 fixture runtime; J5/J8 static preflight; на 10 реальных пакетах **78 PASS / 4 FAIL / 2 blocked / 66 not-run** |
| 3 | **DSH-BOOST** | Использует ли плагин примитивы Cordis (effect, inject, volatile, события, seam, job, ограниченный параллелизм) для измеримой экономии? | draft; LEV-1–8 **8/8 measured** (loader / context / provider-capture / synthetic timer; не продакшен-эталон) |
| 4 | **DSH-CRAFT** (ортогональный трек) | Поддерживаем ли сам репозиторий/пакет в долгую (AGENTS, тесты, покрытие, релиз, автономность зависимостей, качество UI и т.д.)? | v0.1-draft; CR-01–CR-37, 5 уровней tier; статическая проверка `bin/dsh-craft.mjs`, исполняемые пункты в `not-run` |

**Compatum/1 (draft)** — неофициальный профиль совместимости / возможностей / доказательств для манифестов плагинов (`capabilities[]` / `requires` / `evidence[]`). Текст в [docs/COMPATUM.md](docs/COMPATUM.md), JSON Schema в [spec/compatum.schema.json](spec/compatum.schema.json), примеры в [examples/compatum/](examples/compatum/), валидатор в [spec/compatum-validate.mjs](spec/compatum-validate.mjs), открытый RFC в [issues](https://github.com/PerryLink/dsh-standards/issues).

### Новое в 1.8.0 (2026-12-16)

- **Текущая база**: DSH `0.3.0-rc.3` (тег `181d6850`) / встроенный Cordis `4.2.1` (апстрим `4.0.0-rc.12`) / Node `^24.22.3 || >=26.13.1`. ENTRY base-only на 0.3.0-rc.3 перезапущен локально (10 verified / 7 partial / 1 external error); 7 base partial проверены в реальном web profile (суммарно 17 executed: 6 clean + 11 gate-reject); BOOST LEV-1/2/4/5/8 перезапущены (LEV-4 refuted); часть выборки FLOW перезапущена (см. `40-checker/results/flow/real-0.3.0-rc.3/`, незавершённые строки не помечаются pass); sample20/60 не перезапускались. Старые цифры датированы.
- **`dsh-standards compat <dir>`**: выводит выпущенные хосты, допускаемые диапазоном `engines.dsh`/DSH peer, отдельно от заявленных пакетом доказательств. `<0.3.0` допускает `0.3.0-rc.*`; для ветки 0.2 указывайте `<0.3.0-0`. Источник данных — `spec/releases.json` (27 версий 0.2/0.3 с первым тегом/коммитом/Cordis/Node).
- **`dsh-standards compat --target-host <v>` / `profile` / `preset` / `skill`**: `target-host` проверяет допуск к конкретной целевой версии (даже вне таблицы releases); `profile` статически проверяет структуру profile/bundle (`profile-conformance/1`, композиция хоста остаётся `not-run`); `preset` проверяет `config.id`/`plugins` в `@deepseek-ai/dsh-agent-preset` (`preset-shape/1`); `skill` проверяет frontmatter/name/invocation корневых skill (`skill-shape/1`). См. `docs/artifacts.md`.
- **`dsh-standards readiness <dir>`**: объединяет очередь `spec/upgrade-queue.json`, допуск по диапазону, заявленные доказательства и скан миграции в `upgrade-readiness/1`; различает `admitted-unverified` / `admitted-with-evidence` / `not-admitted`. **По-прежнему не является runtime-выводом.**
- **`dsh-standards mcp <bundle>` / `tool <plugin>`**: `mcp` проверяет `serverName`/`transport`/`command`/`url`, дубликаты и встроенные учётные данные в `@deepseek-ai/dsh-mcp-client`; `tool` проверяет видимые поля и декларации возможностей в `ctx.tools.register`/`defineTool`/`ctx.commands.register`. Обе команды статические — не подключаются к MCP и не запускают инструменты.
- **`dsh-standards migrate <dir>`**: сканирует удалённые и устаревшие API и имена пакетов по первому тегу (advisory, не заменяет `check`); корпус в `spec/deprecations.json`.
- **DSH-CRAFT вышел в 1.8.0**: бинарник `dsh-craft`, 37 проверок CR (v0.1 draft). Проверка `dsh.client` в манифесте обновлена до объектной семантики 0.3.0 (platform/inject/external/immediately, self-external, peer React 19).
- **Имя каталога руководства не равно версии попадания**: например, руководство по выводу CUA bundle лежит в `v0.3.0-rc.1/`, но впервые попало в `0.3.0-rc.2`; 3 новых руководства для 0.3.0-rc.3 лежат в `v0.3.0-rc.2/`. Источником истины служит исходный код тега. Классификация сервисов 0.3.0-rc.3 — в `spec/capability-watchlist.json`, первые изменения — в `docs/what-changed-0.3.0-rc.3.md`.

### Апстрим и использование (факты, 2026-11)

- **dsh-plugin-hub** — проверка метаданных npm с учётом версий влита в main ([`4f3a560`](https://github.com/dshplugin/dsh-plugin-hub/commit/4f3a560), 2026-11-09). Область ограничена метаданными npm при установке (существование пакета/версии, обратная ссылка `repository`); ENTRY не запускается, одобрением плагинов не является.
- **Использование** (реестр npm, 2026-11): `dsh-plugin-guide` ≈12.6k/мес, `dsh-standards` ≈4.4k/мес, `dsh-plugin-start` ≈1.65k/мес. Загрузки не равны уникальным пользователям и не являются рейтингом, сертификацией или выводом по безопасности.
- **Инструментарий**: `dsh-plugin-guide` (руководство / skill), `dsh-plugin-start` (генератор со встроенными проверками и advisory CI), `dsh-check-action` (Action только для чтения ENTRY), `dsh-plugin-spec` (нормативные пункты), `dsh-primer` (предыдущий skill / CLI разработки).

В репозитории три части: `40-checker/` (проверяющий DS-C и все скрипты доказательств), `bin/` (публичные точки входа `dsh-standards`, `dsh-levels` и `dsh-craft`), а также `spec/` и тексты спецификаций `30`–`35`. Инструменты только читают целевой пакет и не меняют его; вердикт строится строго на доказательствах — `not-run`, `NA` и `static` никогда не записываются как PASS. `dsh-craft <repo>` — статическая точка входа DSH-CRAFT (`dsh-craft/1`; v0.1 draft).

Старая заглушка `dsh-standards@0.0.3` в npm была лишь резервацией имени; ветка 1.x заменила её (текущая `1.9.0`), предоставляя бинарники `dsh-standards` и `dsh-levels`.

Якорь — не жёстко зашитый пропуск: `repo` / `commit` / `cordis` пишутся в отчёт, а `dsh` определяется из `--host-version`, `DSH_HOST_VERSION` или явного `--allow-host-probe`; при отсутствии всех трёх отчёт пишет «версия хоста неизвестна» с `source=default, suspect=true`. Смена версии означает новую линейку — старый отчёт не служит доказательством для новой версии.

### Текущие подтверждённые цифры

> Цифры 0.2.2-rc.3 ниже — исторические данные от 2026-11-14; доказательства ENTRY для `0.3.0-rc.3` находятся в [`fullbase-0.3.0-rc.3/REPORT.md`](40-checker/results/entry/18/fullbase-0.3.0-rc.3/REPORT.md) (base-only **10 verified / 7 partial / 1 external error**; 7 base partial в реальном web profile `realweb-0.3.0-rc.3/` **7/7 verified**; суммарно 17 executed со всеми target-row active). BOOST — в `boost-0.3.0-rc.3/`. Не принимайте старые цифры 0.2.2 за вывод для текущей версии.

- ENTRY 0.3.0-rc.3 (2026-12-17, локально): base-only **10/18 verified, 7 partial, 1 external fixture error** (2 clean + 8 gate-reject; совместимость **11 reject / 6 admit**); 7 base partial в реальном web profile **7/7 verified** (4 clean + 3 gate-reject); суммарно 17 executed со всеми target rows active (**6 clean + 11 gate-reject**); это не 18/18 clean и не вывод о поддержке 0.3.0.
- BOOST 0.3.0-rc.3 (2026-12-17): LEV-1/2/4/5/8 measured; LEV-1/2/5/8 supported, **LEV-4 refuted** (`emit` в Cordis 4.2.1 продолжает вызывать последующих слушателей после исключения); LEV-3/6/7 не перезапускались.
- 18 пакетов entry static: **18/18 recognized, 0 clean**;
- 18 пакетов DS-C static: **0 PASS / 9 WARN / 9 FAIL**;
- 18 пакетов base-only runtime: **18/18 с сырым JSON; 10/18 G3 verified, 8 partial, 0 error**; после host gate **8 clean + 2 reject + 8 partial**;
- client runtime: **15/15 `client-module-loaded`** (реальный Chromium); web-app **4/4 loaded**;
- недоступны: **0 plugin code FAIL; 2 host-gate reject (telemetry/verification)**;
- самопроверка чекера: **`npm test` полностью зелёный** (локальный Node 24; включает безопасный режим, три состояния хоста, управление, DCO, аттестации, декларации, верификацию, цепочку и дрейф);
- J1: **6 PASS + 1 WARN**; LEV-3: volatile **0/20** vs control **20/20** remount; LEV-6: стабильный prefix **100%** vs изменчивый **0%**; LEV-7: **8.24×** (синтетика, не продакшен-эталон).

Эти цифры получены из самооценки и внутренней цепочки доказательств, а не независимой проверки — поле `notClaimed` в отчёте явно исключает «официальный стандарт, сертификацию, аудит безопасности, рейтинг, продакшен-эталон».

<details>
<summary>Карта документов: вход для новой сессии (51 документ: спецификации / исследования / профили / пакеты)</summary>

- [START-HERE](START-HERE.md) — Одностраничная точка входа для новой сессии
- [51-新会话操作手册](51-新会话操作手册.md) — Карта репозитория, команды, права, типовые грабли
- [00-索引](00-索引.md) — Полный указатель
- [31-DSH-ENTRY 入门规范](31-DSH-ENTRY入门规范.md) — Внутренние пункты
- [99-DSH-ENTRY 兼容性画像（对外版）](99-DSH-ENTRY兼容性画像-对外版.md) — Внешний профиль совместимости (4–6 страниц)
- [32-DSH-FLOW 顺畅规范](32-DSH-FLOW顺畅规范.md) — Сценарии J1–J8
- [33-DSH-BOOST 加速实践](33-DSH-BOOST加速实践.md) — 8 практик LEV
- [34-三层分级模型（GB/GB-T/GB-Z 类比）](34-三层分级模型-GB-GBT-GBZ类比.md) — Почему три уровня и как их читать
- [35-三层开发建议与验收清单](35-三层开发建议与验收清单.md) — Короткий путь автора / чек-лист ревью
- [docs/coverage.md](docs/coverage.md) — 14 проверок: что включено по умолчанию и как включить остальное
- [36-插件全生命周期与工具链](36-插件全生命周期与工具链.md) — От шаблона до вывода из эксплуатации
- [37-PerryLink 插件生态三层对照](37-PerryLink插件生态-三层对照与升级清单.md) — План обновления репозиториев PerryLink
- [38-三层标准 RFC](38-RFC-三层标准-待商议问题.md) — 8 открытых вопросов для закрытого тестирования
- [39-五工具定位与贡献](39-五工具定位与贡献.md) — Роли guide/doctor/cert/portal/catalog
- [40-五工具全面转向方案](40-五工具全面转向方案.md) — План перехода вокруг трёх уровней
- [42-标准体系缺口](42-标准体系缺口-认证检验认可.md) — Пробелы в сертификации/инспекции/аккредитации/надзоре
- [43-缺口总账与 AI 可执行方案](43-缺口总账与AI可执行方案.md) — Полный реестр пробелов и план P0–P3 на 90 дней
- [44-角色治理与贡献机制](44-角色治理与贡献机制.md) — Роли, DCO+DCT (аналог CLA), COI, апелляции, ИИ-участники
- [45-三用途落地](45-三用途落地-官方市场开发者.md) — Официальное исследование / ориентир маркетплейса / гайд разработчика
- [P0-P2 执行状态](P0-P2-STATUS.md) — Статус по пунктам DONE / PARTIAL / REPLACED
- [46-剩余事项与执行建议](46-剩余事项与执行建议.md) — Что осталось, приоритеты и что не делать
- [47-配套插件发布记录](47-配套插件发布记录-2026-11-02.md) — Записи npm + Release для guide/doctor/kit/upgrade/cert-mcp
- [48-配套包命名研究](48-配套包命名研究-2026-11-02.md) — Занятость имён `dsh-*` и варианты названий
- [49-配套包改名迁移记录](49-配套包改名迁移记录-2026-11-02.md) — Переименование и deprecate clinic / scaffold / primer / codemod
- [50-新会话交接提示词](50-新会话交接提示词.md) — Стартовый промпт без контекста
- [scheme/](scheme/SCHEME-v1.md) — Схема оценки и рубрика A–E / A–D
- [evidence/](evidence/README.md) — Дополняемая цепочка доказательств и инструкция перезапуска
- [97-采纳可行性评估](97-采纳可行性评估.md) — Оценка официального внедрения, пробелы, 90 дней
- [98-内测群与官方沟通包](98-内测群与官方沟通包.md) — Пакет внешних формулировок

</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-standards-flow-v4-dark.svg">
  <img src="docs/assets/dsh-standards-flow-v4-light.svg" width="100%" alt="Поток dsh-standards: каталог плагина → статика DSC-01…13 → runtime L1–L3 → отчёт → dsh-levels">
</picture>

## Три шага к запуску


![Реальный запуск dsh-standards в терминале](docs/assets/dsh-standards-demo.gif)

*Запись реального запуска на этом репозитории (2026-11-21).*

**1. Установка** (один из вариантов, требуется Node `^24.22.3 || >=26.13.1`):

```sh
# Глобальная установка через npm: добавляет dsh-standards, dsh-levels и dsh-craft в PATH
npm i -g dsh-standards
# Или запуск напрямую через npx без установки
npx dsh-standards --version
npx -p dsh-standards dsh-levels --help
```

Этапа сборки нет: `bin/` и `40-checker/` публикуются напрямую. Во второй команде npx обязателен флаг `-p dsh-standards`, так как имена `dsh-levels` и `dsh-plugin-verify` в npm принадлежат другим проектам.

**2. Запуск проверки** (цель — каталог пакета с `package.json`):

```sh
# Безопасный вход для авторов (рекомендуется): по умолчанию --entry-claim static --no-exec
dsh-standards check ./my-plugin

# Совместимость ENTRY: статическое распознавание без заявления runtime-доказательств
dsh-standards ./my-plugin --scope entry --entry-claim static

# Полный DS-C (по умолчанию ds-c): отчёты JSON / SARIF 2.1.0
dsh-standards ./my-plugin --format json --out report.json
dsh-standards ./my-plugin --format sarif --out report.sarif

# Трёхуровневый аудит: ENTRY запускается сам; FLOW / BOOST без файлов доказательств дают not-run / not-measured
dsh-levels ./my-plugin --format json --out audit.json

# Диапазон × выпущенные хосты × заявленные доказательства (без установки хоста и запуска плагина)
dsh-standards compat ./my-plugin --json

# Готовность к обновлению: очередь × допуск × доказательства × скан миграции (статика)
dsh-standards readiness ./my-plugin --target-host 0.3.0-rc.3

# Подсказки миграции для удалённых/устаревших API и пакетов (advisory)
dsh-standards migrate ./my-plugin

# Статическая предпроверка артефактов 0.3.0: profile / agent preset / skill (без запуска хоста)
dsh-standards profile ~/.dsh/profiles/demo --target-host 0.3.0-rc.3
dsh-standards preset ./my-bundle
dsh-standards skill ./my-package/skills

# Форма MCP-бандла / регистрации инструментов и команд (статика, без подключения и запуска)
dsh-standards mcp ./my-mcp-bundle
dsh-standards tool ./my-plugin
```

`check` — безопасный вход для авторов: **по умолчанию `--entry-claim static --no-exec`, код плагина не выполняется**; в шапке Markdown-отчёта явно указано, что код плагина не запускался. Для L1–L3 нужно явно передать `--runtime <cordis lib/index.js>` (для бандла `--host`) или `--entry-claim runtime`, иначе runtime-пункты получают `not-run` и никогда PASS. Инструмент также не запускает `dsh` из PATH без разрешения: якорь берётся из `--host-version`, `$DSH_HOST_VERSION` или явного `--allow-host-probe`; при их отсутствии в отчёте пишется «версия хоста неизвестна» с `source=default, suspect=true`.

**3. Чтение вердикта** — сначала код возврата, затем `status`:

```text
0  completed, no FAIL (PASS or WARN; WARN does not claim a clean PASS)
1  completed, at least one FAIL
2  incomplete: a mandatory check did not run, or the checker itself failed
3  usage error
```

Реальный вывод на фикстуре репозитория (сокращённо):

```text
scope=entry profile=package status=pass exit=0
level: DSH-ENTRY recognized
DSC-01  PASS  C-1    L0
DSC-14  NA    C-14   L1     entry static claim: no runtime evidence
coverage: mandatory=5 pass=5 warn=0 fail=0 na=0 notRun=0
```

На той же фикстуре `dsh-levels` выдаёт три состояния: `entry.state=recognized`, `flow.state=not-run`, `boost.state=not-measured`, и три подсказки `nextActions` о том, какие доказательства собрать дальше.

## Ключевые возможности

- **Статический уровень (L0)**: не выполняет целевой код, читает только манифест, точку входа, patch и исходники для `DSC-01`–`DSC-03`, `DSC-10`–`DSC-13`.
- **Runtime-уровень (L1–L3)**: загружает пакет в Cordis внутри **изолированного дочернего процесса**, проверяет выход в ACTIVE, реальную регистрацию `provide`, топологию effect, очистку после удаления и идемпотентность перезапуска; при таймауте процесс принудительно завершается с `not-run`, но никогда PASS.
- **Отчёты**: `text` / `json` / `sarif` (SARIF 2.1.0 для GitHub code scanning); каждый отчёт содержит `anchor` (коммит harness, версии dsh и cordis).
- **Трёхуровневый аудит**: `dsh-levels` преобразует вывод ENTRY в статус доказательств и в режиме чтения проверяет файлы доказательств FLOW (J1–J8) и BOOST (LEV-1–8) — без них выводит `not-run` / `not-measured`.
- **Только чтение**: не изменяет проверяемый пакет и не пишет в целевой каталог; вывод идёт в stdout или по пути `--out`.

### Проверки

| ID | Пункт | Уровень | Описание |
|---|---|---|---|
| `DSC-01` | C-1 | L0 | `manifest`, `name`, `version`, `license`, точка входа, `dsh.bundle.patch`, форма экспорта |
| `DSC-02` | C-2 | L0 | `engines.dsh` или peer `@deepseek-ai/dsh*`, удовлетворённый runtime |
| `DSC-03` | C-3 | L0 | Спецификация установки, запись в индексе рынка, фиксация цепочки поставок |
| `DSC-04` | C-4 | L1 | Загрузка до состояния ACTIVE |
| `DSC-05` | C-5 | L1 | Реальная регистрация заявленных `provide` |
| `DSC-06` | C-6 | L1+L2 | Топология effect, приватные поверхности регистрации |
| `DSC-07` | C-7 | L2 | Обнуление effect / store / registry после удаления |
| `DSC-08` | C-8 | L3 | Идемпотентность restart + холодный перезапуск |
| `DSC-09` | C-9 | L1 | Сверка заявленного и фактически измеренного |
| `DSC-10` | C-10 | L0 | Побочные эффекты на этапе import (advisory, не даёт FAIL) |
| `DSC-11` | C-11 | L0 | `dsh.capabilities` + высокосигнальные триггеры |
| `DSC-12` | C-12 | L0 | Файлы учётных данных, `listRecords`, глобальные seam; форма `dsh.commitments` и `dsh.disclosure` |
| `DSC-13` | C-13 | L0 | `dsh.labels`, `upstream`, запрещённые формулировки |

`--scope mvp` покрывает только 8 ID (`DSC-03/10/11/12/13` не входят) и возвращает `subset: "MVP-13"`, `level: null` — это **не** прохождение DS-C.

### Когда какой инструмент использовать

| Этап | Команда | Инструмент | Результат |
|---|---|---|---|
| Старт | `dsh-dev new` / `dsh-start new` | dsh-plugin-start | Устанавливаемый каркас |
| Статическая предпроверка | `dsh-dev check` / `dsh-ready` | dsh-plugin-ready | Статический отчёт (host `not-run`) |
| Контракт хоста | `dsh-clinic --only R,K,X` | dsh-plugin-doctor/clinic | Контракт хоста |
| Изолированная установка | `dsh-test-drive` | dsh-test-drive | Доказательство C3 |
| Отправка в маркет | `entry-validate --host-evidence` | Этот репо `40-checker` | C1–C8 + C3 |
| Управление инструментами | `dsh-tools list/doctor/install` | dsh-plugin-tools | Версии / инструкция установки |

Полный путь разработчика — в [docs/DEVELOPER-JOURNEY.md](docs/DEVELOPER-JOURNEY.md), семейство инструментов — в [dsh-plugin-devtools-archive](https://github.com/PerryLink/dsh-plugin-devtools-archive), старые названия — в [RENAMES.md](RENAMES.md).

## Настройка

Файлов конфигурации нет — всё задаётся флагами командной строки. Три точки входа: `dsh-standards check <package-dir>` (безопасный вход для авторов, статика по умолчанию), `dsh-standards <package-dir>` (обратно совместимый прямой чекер без безопасных умолчаний, `--help` выводит полную справку) и `dsh-levels <package-dir>` (трёхуровневый аудит). Умолчания в таблице ниже относятся к `check`; в прямом чекере `--entry-claim` / `--no-exec` по умолчанию остаются `runtime` / `false`.

10 самых частых параметров:

| Флаг | По умолчанию | Значение |
|---|---|---|
| `<package-dir>` | `.` | Каталог целевого пакета с `package.json`; tarball не поддерживается |
| `--scope` | `ds-c` | `mvp` = 8 MVP ID; `ds-c` = полная проверка; `entry` = ворота совместимости |
| `--format` | `text` | `text` / `json` / `sarif` (SARIF 2.1.0) |
| `--entry-claim` | `static` (`check`; прямой чекер `runtime`) | `runtime` требует доказательства DSC-14; `static` заявляет только структурное распознавание |
| `--host` | — | `lib/index.js` из app-boot; нужен для G0–G3 smoke бандла и считается согласием на выполнение |
| `--profile` | `package` | `package` / `listing` / `both`; при `--market-index` по умолчанию `listing` |
| `--no-exec` | `true` (`check`; прямой чекер `false`) | Пропускает L1–L3 и ставит `not-run` (никогда PASS) |
| `--host-version` | `$DSH_HOST_VERSION` | Версия хоста dsh для `check`; не запускает `dsh` |
| `--allow-host-probe` | `false` | Явно разрешает `check` найти JS-точку входа `dsh` и выполнить `node ... --version` |
| `--out` | — | Записать отчёт в файл; иначе stdout |

<details>
<summary>Полная таблица параметров (все флаги dsh-standards)</summary>

| Флаг | По умолчанию | Значение |
|---|---|---|
| `--format` | `text` | Формат отчёта: `text` / `json` / `sarif` |
| `--scope` | `ds-c` | Область проверки: `mvp` / `ds-c` / `entry` |
| `--profile` | `package` | Профиль оценки: `package` / `listing` / `both` |
| `--runtime` | — | Путь к собранному `@deepseek-ai/cordis` `lib/index.js`, включает L1–L3 |
| `--runtime-version` | Версия хоста (`check`); иначе константа | Версия runtime dsh в якоре для C-2; источник указан в `anchor.runtimeSource` |
| `--cordis-version` | `4.2.1` | Версия Cordis в якоре |
| `--commit` | `181d6850adc0` | Коммит harness в якоре |
| `--install-spec` | — | Рекомендуемая спецификация установки для C-3 |
| `--market-index` | — | JSON индекса маркета формата 1, включает режим listing |
| `--plugin-name` | — | Имя плагина в индексе маркета |
| `--timeout` | `10000` | Таймаут L1–L3 в мс (100–120000) |
| `--no-exec` | `false` (прямой; `true` для `check`) | Полностью пропускает L1–L3, ставит `not-run` / `NA` |
| `--static-only` | `false` | Режим M1: оставляет только C-1/C-2/C-3/C-11/C-12/C-13, C-4–C-9 вне области |
| `--treat-as-plugin` | `false` | Запускает L1–L3 на серверной точке входа бандла |
| `--entry-runtime` | `require` | Требовать полный G0–G3 для entry или принимать прокси `server-entry` |
| `--entry-claim` | `runtime` (прямой; `static` для `check`) | Требовать runtime-доказательство (DSC-14) или только статическое распознавание |
| `--host` | — | `lib/index.js` app-boot, включает G0–G3 smoke для бандлов (в `check` означает opt-in на выполнение) |
| `--host-version` | `$DSH_HOST_VERSION` | Только для `check`: задаёт версию хоста напрямую без запуска `dsh` |
| `--allow-host-probe` | `false` | Только для `check`: явно разрешает опрос версии хоста |
| `--base` | — | Базовый `cordis.patch.yml` для smoke бандла |
| `--web` | — | `cordis.patch.yml` для web-app smoke бандла |
| `--bare` | — | Базовый каталог bare-module для хост-фермы |
| `--out` | — | Записать отчёт в файл, иначе stdout |
| `--help` / `--version` | — | Показать справку / вывести `dsh-standards <версия> (checker 0.1.0)` |

Параметры `dsh-levels`:

| Флаг | По умолчанию | Значение |
|---|---|---|
| `<package-dir>` | Обязателен | Каталог целевого пакета с `package.json` |
| `--host` | — | Для ENTRY: реальный запуск G0–G3 |
| `--base` | — | Базовый patch для smoke бандла |
| `--bare` | — | Ферма bare-module для smoke бандла |
| `--no-runtime` | `false` | Выполнять только статический ENTRY даже при переданном `--host` |
| `--flow-evidence` | — | JSON доказательств J1–J8: каждый `status` принимает `pass` / `fail` / `not-run` |
| `--boost-evidence` | — | JSON доказательств LEV; записи без карточки доказательств понижаются до `not-measured` |
| `--timeout` | `150000` | Таймаут чекера в мс |
| `--format` | `text` | `text` / `json` |
| `--out` | — | Записать результат в файл |

</details>

## FAQ

<details>
<summary>Это сертификация или рейтинг?</summary>

Нет. Репозиторий прямо позиционируется как **неофициальный, без сертификации и без аудита безопасности**, без одобрения DeepSeek; он бесплатен и не продаёт уровни или рейтинги. Оценки `A–D` из `scheme/` ортогональны уровням `ENTRY` / `FLOW` / `BOOST` и никогда не объединяются в общий балл. Даже при строгих доказательствах это самооценка и внутренняя цепочка репозитория, а поле `notClaimed` всегда перечисляет «официальный стандарт / сертификация / аудит безопасности / рейтинг / продакшен-эталон».

</details>

<details>
<summary>В чём разница между `18/18 recognized` и `18/18 clean`?</summary>

`recognized` означает успешное статическое распознавание (`--entry-claim static`, только структура без проверки запуска). `clean` требует runtime-доказательств: на 0.3.0-rc.3 в base-only проверено 10/18 (2 clean + 8 gate-reject), в реальном web profile — 7 base partial (4 clean + 3 gate-reject), итого **6 clean** из 17 запущенных — и это самооценка без независимой проверки, поэтому **18/18 clean не достигнуто** и так не заявляется. Аналогично, `client-module-loaded` не означает работоспособный UI или сертификацию.

</details>

<details>
<summary>Что будет без установленного runtime DSH? Проверка пройдёт молча?</summary>

Нет. Для L1–L3 требуется `--runtime` (для бандла ещё `--host`); без них ставится `ERR` / `not-run` с явной причиной (`no --runtime supplied; L1-L3 not run`), вердикт становится `incomplete`, код возврата `2`. `--scope entry --entry-claim static` по-прежнему может вернуть `DSH-ENTRY recognized`, но это статическое заявление; для runtime-вывода передайте `--runtime` или `--host`.

</details>

<details>
<summary>Чекер изменит мой пакет или сломает мой код?</summary>

Чекер работает с целевым каталогом только на чтение и ничего не меняет. Runtime-проверки запускаются в **изолированном дочернем процессе**, который жёстко завершается по таймауту (по умолчанию 10 с, настраивается `--timeout`) и получает `not-run`, но не PASS; окружение самого чекера дочернему процессу недоступно. Чтобы вообще не запускать целевой код, добавьте `--no-exec`, а для чисто статического вердикта — `--static-only`.

</details>

<details>
<summary>Как это связано с guide / doctor / cert / portal / catalog?</summary>

Этот репозиторий — «спецификации + чекер + аудит уровней»; повествовательное руководство находится в `dsh-plugin-guide`, проверки контракта хоста — в `dsh-plugin-doctor` (clinic), а инструменты маркета и портала живут отдельно. Распределение ролей описано в [39-五工具定位与贡献](39-五工具定位与贡献.md) и сведено в таблице выше.

</details>

## Известные ограничения

- **Не сертификация и не аудит безопасности.** Отчёты — сигнал качества, а не свидетельство соответствия; `A–D` — уровень качества, а не `ENTRY` / `FLOW` / `BOOST`.
- **Без платы, без продажи уровней и рейтингов.**
- **Статика никогда не записывается как runtime.**
- **Строки base-only или gate-reject не выдаются за clean/web/продакшен; `client-module-loaded` не означает UI или сертификацию.**
- **Официальная рекомендация, принятие, сертификация, аккредитация или аудит безопасности не заявляются.**
- **Ограниченное покрытие MVP**: `--scope mvp` проверяет лишь 8 ID (без `DSC-03/10/11/12/13`), возвращает `subset: "MVP-13"`, `level: null` и не может использоваться как значок DS-C.
- **Только каталоги пакетов**: цель должна содержать `package.json`; поддержка tarball не входит в MVP.
- **Предусловия для runtime-выводов**: без `--runtime` или `--host` пункты L1–L3 получают `not-run`; `--entry-claim static` никогда не даёт runtime-вывод. `check` по умолчанию использует `--no-exec` ради безопасности.
- **Версия хоста может быть неизвестна**: `check` не запускает `dsh` из PATH без разрешения; без `--host-version` / `DSH_HOST_VERSION` / `--allow-host-probe` в якорь пишется константа по умолчанию с `source=default, suspect=true`.
- **Привязка к версии**: при изменении `commit`, `dsh` или `cordis` старый отчёт нельзя использовать как доказательство для новой версии.
- **Данные BOOST — не продакшен-эталон**: 8/8 измерений LEV получены в синтетической среде (loader / context / provider-capture / synthetic timer), как и 8.24× для LEV-7.
- **Требования к изменению текстов**: при копировании или правке текстов репозитория требуется заметный Change Notice (исходный commit, раздел, суть, причина, дата) согласно [`MODIFICATION-POLICY.md`](MODIFICATION-POLICY.md); знаки и бейджи регулируются `governance/mark-policy.md`.

## Разработка

```sh
git clone https://github.com/PerryLink/dsh-standards.git
cd dsh-standards

node --test 40-checker/test/*.test.mjs                      # Все тесты зелёные (включая безопасный режим и три состояния хоста)
node bin/dsh-standards.mjs check 40-checker/fixtures/good   # Безопасный режим: статика без выполнения
node bin/dsh-standards.mjs 40-checker/fixtures/good \
  --scope entry --entry-claim static --format text          # Smoke на фикстуре прямым чекером
node bin/dsh-levels.mjs 40-checker/fixtures/good --format json

# Прямой запуск чекера из исходников (для бандла нужен --host)
node 40-checker/bin/dsh-plugin-verify.mjs <plugin-dir> --scope entry --entry-claim static
node 40-checker/bin/dsh-plugin-verify.mjs <bundle-dir> --scope entry \
  --host /path/to/@deepseek-ai/dsh-app-boot/lib/index.js

node 40-checker/scripts/journey-runtime.mjs --package <dir> --json   # Сценарий J1 установка/удаление
node 40-checker/scripts/governance-check.mjs                # Правила управления
node 40-checker/scripts/attestation-check.mjs               # Записи аттестации
node 40-checker/scripts/claim-check.mjs                     # Согласованность заявлений
node 40-checker/scripts/dco-check.mjs --range HEAD~1..HEAD  # DCO
node publish/verify.mjs --id DSH-ATT-2026-001               # Проверка примера записи

cd examples/boost && node lev7-bench.mjs 64 20              # Бенчмарк ограниченного параллелизма LEV-7
```

Иллюстрации генерируются скриптом [`scripts/gen-readme-assets.py`](scripts/gen-readme-assets.py) (Python + Pillow, светлые и тёмные SVG) и воспроизводятся командой `python scripts/gen-readme-assets.py`.

### Структура каталогов

```text
00-99*.md         Спецификации / исследования / профили / пакеты коммуникаций
bin/              Публичные точки входа: dsh-standards, dsh-levels, dsh-craft
40-checker/       Чекер, сценарий J1, bundle smoke, выборки, результаты
governance/       Роли / правила вклада / знаки / апелляции / COI / журнал решений + проверки
adoption/         Пакеты внедрения official / market / developer
spec/             levels.json + clauses.json + схемы (evidence / report / attestation)
scheme/           Схема оценки и рубрика A–E / A–D
evidence/         Дополняемая цепочка доказательств и инструкция перезапуска
examples/boost/   Эталонная реализация и бенчмарк LEV-7
publish/          Примеры labels + JSON аттестаций
docs/             DEVELOPER-JOURNEY, долгоживущая документация и графика README
```

### Управление и вклад

- Роли и права: `governance/roles.json`; краткое описание: [GOVERNANCE.md](GOVERNANCE.md)
- Вклад: DCO 1.1 + DCT v1 (`dsh-ct/1`, лицензия без передачи авторских прав), см. [CONTRIBUTING.md](CONTRIBUTING.md)
- Знаки: `governance/mark-policy.md` (автоматическое предоставление, отзыв, обязательный дисклеймер)
- Апелляции: `governance/appeals.md`; ИИ принимает / отслеживает сроки / перепроверяет, финальное решение за человеком
- Пакеты внедрения: `adoption/{official,market,developer}/` (по документу `45`)

## Семейство проектов и благодарности

Проект входит в экосистему DSH под поддержкой [PerryLink](https://github.com/PerryLink): этот репозиторий отвечает за «линейку» — спецификации, чекер и аудит уровней; руководство, генератор, проверки хоста и портал ведутся в отдельных репозиториях. Если он сэкономил вам ручные проверки, **поставьте звезду** — функций она не открывает, но помогает следующим разработчикам быстрее найти проект.

Предшествующий проект экосистемы `dsh-plugin-standard` (lanbaolu) не аффилирован с этим репозиторием; при ссылках или сравнениях источник всегда указывается явно.

## License

- **Тексты / спецификации / документация / переводы**: CC BY 4.0 ([`LICENSE-CC-BY`](LICENSE-CC-BY)); изменения требуют Change Notice по [`MODIFICATION-POLICY.md`](MODIFICATION-POLICY.md);
- **Код / скрипты / схемы**: Apache-2.0 ([`LICENSE-APACHE`](LICENSE-APACHE), с патентной лицензией и защитным прекращением);
- **Обзор лицензий**: корневой [`LICENSE`](LICENSE) содержит полный текст Apache-2.0 (для распознавания GitHub); подробности двойной лицензии — в [`LICENSING.md`](LICENSING.md);
- **Знаки / бейджи**: отдельные правила в `governance/mark-policy.md`, не покрываются лицензиями выше;
- **Вклад**: DCO 1.1 + DCT v1, без передачи авторских прав.

<p align="center"><sub>CC BY 4.0 (тексты) · Apache-2.0 (код) · Проект сообщества, не связанный с DeepSeek.</sub></p>


## Связанный проект: слой данных HCB (dsh-hcb)

HCB — **подпроект данных и шлюза допуска** этого стека: правила, чекер и определения ENTRY/FLOW/BOOST находятся здесь; матрица совместимости, данные трёх треков, риски возможностей и `hcb-gate/1` — в [dsh-hcb](https://github.com/PerryLink/dsh-hcb). HCB потребляет `dsh-levels/1`, не сжимает три трека в один балл и не заменяет чекер: HCB отвечает на вопрос «что заявлено», а dsh-standards — «что реально прошло проверку».
