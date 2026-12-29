<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-standards-hero-en-dark.webp">
  <img src="docs/assets/dsh-standards-hero-en-light.webp" width="100%" alt="dsh-standards: DSC-01…13 static checks + L1–L3 runtime, reproducible reports">
</picture>

# dsh-standards

**एक ही कमांड में किसी DSH प्लगइन की अनुकूलता, उपयोग-सुविधा और दक्षता-साक्ष्य जानें — स्थिर कभी रनटाइम का रूप नहीं लेता, और `not-run` कभी PASS नहीं गिना जाता।**

DSH के तीन अपनाव-स्तरों (ENTRY / FLOW / BOOST) का निष्पादन-केंद्र: जाँचकर्ता, स्तर-ऑडिट और मानक पाठ यहीं रहते हैं; गद्य-मार्गदर्शिका [dsh-plugin-guide](https://github.com/PerryLink/dsh-plugin-guide) में है और निम्न-स्तरीय खंड-पाठ [dsh-plugin-spec](https://github.com/PerryLink/dsh-plugin-spec) में बना हुआ है।

[इंस्टॉल](#तीन-चरणों-में-शुरुआत) · [कॉन्फ़िगरेशन](#कॉन्फ़िगरेशन) · [FAQ](#faq) · [简体中文](README.md) · [繁體中文](README.zh-TW.md) · [English](README.en.md) · [Français](README.fr.md) · [Русский](README.ru.md) · [Español](README.es.md) · [Português](README.pt.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [हिन्दी](README.hi.md)

[![License](https://img.shields.io/badge/license-Apache--2.0%20%2B%20CC--BY--4.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![npm](https://img.shields.io/npm/v/dsh-standards?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-standards)
[![Node](https://img.shields.io/badge/node-%5E24.22.3%20%7C%7C%20%3E%3D26.13.1-339933?style=flat-square&labelColor=2B3245)](#तीन-चरणों-में-शुरुआत)

[![Stars](https://img.shields.io/github/stars/PerryLink/dsh-standards?style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-standards/stargazers)
[![npm downloads](https://img.shields.io/npm/dm/dsh-standards?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-standards)
[![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-standards)

```sh
npm i -g dsh-standards                                        # ग्लोबल: dsh-standards + dsh-levels + dsh-craft
npx dsh-standards <plugin-dir> --scope entry --entry-claim static   # या बिना इंस्टॉल किए चलाएँ
```

</div>

<sub>सामुदायिक परियोजना, DeepSeek से असंबद्ध: अनौपचारिक, प्रमाणन नहीं, सुरक्षा-ऑडिट नहीं, और कोई आधिकारिक समर्थन नहीं। `DeepSeek Harness` DeepSeek का ट्रेडमार्क है; यह परियोजना केवल `DSH` संक्षेप का उपयोग करती है। कैनोनिकल रिपॉज़िटरी: <https://github.com/PerryLink/dsh-standards> (Gitee एक मिरर है)।</sub>

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **8,932** (2026-10-31 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-31:2026-12-21/dsh-standards); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## यह क्या है

यह रिपॉज़िटरी प्लगइन नहीं बनाती। यह मापने की लकीर बनाती है, और फिर उससे मापती है।

DSH अपनाव की गहराई के तीन स्तर हैं, हर स्तर का अपना प्रश्न और साक्ष्य-शब्दावली है, और वे **कभी एक अंक में नहीं मिलाए जाते**। इसके अतिरिक्त एक **ऑर्थोगोनल** DSH-CRAFT इंजीनियरिंग-शिल्प ट्रैक है, जो चौथा अपनाव स्तर नहीं है:

| स्तर | मानक / अभ्यास | कौन-सा प्रश्न | वर्तमान स्थिति |
|---|---|---|---|
| 1 | **DSH-ENTRY, संगतता आधार** | क्या मौजूदा प्लगइन को कोड बदले बिना पहचाना, इंस्टॉल और बूट किया जा सकता है? | 18/18 `recognized`; 0.3.0-rc.3 base-only 10/18 verified (2 clean + 8 gate-reject); 7 base partials वास्तविक web प्रोफ़ाइल में 7/7 verified (4 clean + 3 gate-reject, 3 exact-version exemption के साथ); संयुक्त 17 executed सभी target rows सक्रिय (6 clean + 11 gate-reject); client रनटाइम rc.3 पर नहीं दोहराया; 18/18 clean अभी नहीं |
| 2 | **DSH-FLOW, उपयोग की सहजता** | क्या उपयोगकर्ता बिना किसी अप्रत्याशित बात के इंस्टॉल, कॉन्फ़िगर, उपयोग, रिकवर, अपग्रेड और अनइंस्टॉल कर सकता है? | draft; fixture पर J1/J2/J4/J6 **12 PASS**; J3/J7 fixture runtime; J5/J8 static preflight; 10 वास्तविक पैकेज **78 PASS / 4 FAIL / 2 blocked / 66 not-run** |
| 3 | **DSH-BOOST, त्वरण** | क्या प्लगइन Cordis के मूल तत्वों (effect, inject, volatile, इवेंट, seam, job, सीमित समानांतरता) से विकास और उपयोग को मापने योग्य रूप से सस्ता बनाता है? | draft; LEV-1–8 **8/8 measured** (loader / context / provider-capture / synthetic timer; उत्पादन आधार-रेखा नहीं) |
| 4 | **DSH-CRAFT, इंजीनियरिंग शिल्प** (ऑर्थोगोनल ट्रैक) | क्या रिपॉज़िटरी/पैकेज दीर्घकाल तक बना रह सकता है (AGENTS, परीक्षण, कवरेज, रिलीज़, स्व-निहित निर्भरताएँ, UI शिल्प)? | v0.1-draft; 5 tiers में CR-01–CR-37; `bin/dsh-craft.mjs` स्थिर जाँच चलाता है और runtime मदों को `not-run` बताता है |

यहाँ तीन चीज़ें हैं: `40-checker/` (DS-C जाँचकर्ता और सभी साक्ष्य-स्क्रिप्ट), `bin/` (सार्वजनिक प्रवेश बिंदु `dsh-standards`, `dsh-levels` और `dsh-craft`), और `spec/` के साथ संख्यांकित `30`–`35` दस्तावेज़ों का मानक पाठ। उपकरण लक्ष्य पैकेज को केवल पढ़ते हैं, उसे बदलते नहीं; निर्णय केवल साक्ष्य स्वीकार करता है, इसलिए `not-run`, `NA` और `static` कभी PASS के रूप में नहीं लिखे जाते। `dsh-craft <repo>` DSH-CRAFT का स्थिर प्रवेश है (`dsh-craft/1`; v0.1 draft)।

npm पर पुराना आरक्षण `dsh-standards@0.0.3` केवल नाम रखता था; यह 1.x श्रृंखला उसकी जगह लेती है (अभी `1.9.0`), और दोनों bin `dsh-standards` तथा `dsh-levels` हैं।

एंकर हर रिपोर्ट में दर्ज होता है, `spec/levels.json` में नहीं। वहाँ `repo` / `commit` / `cordis` दर्ज होते हैं, जबकि `dsh` को `--host-version`, `DSH_HOST_VERSION`, या स्पष्ट `--allow-host-probe` से हल किया जाता है; इनमें से कोई न दिया हो तो रिपोर्ट "host version unknown" लिखती है और `source=default, suspect=true` चिह्नित करती है। checker एंकर को रनटाइम पर तय करता है (CLI फ़्लैग, फिर होस्ट जाँच, अंत में अंतर्निहित डिफ़ॉल्ट): `repo=deepseek-ai/deepseek-harness`, `commit=181d6850adc0`, `dsh=0.3.0-rc.3`, `cordis=4.2.1`। अलग रनटाइम संस्करण दें तो रिपोर्ट लिख देती है कि आपने किस लकीर से मापा; पुरानी रिपोर्ट नए संस्करण का साक्ष्य नहीं है।

### 1.8.0 की क्षमताएँ (2026-12-16)

- **वर्तमान एंकर**: DSH `0.3.0-rc.3` (tag `181d6850`) / vendored Cordis `4.2.1` (upstream `4.0.0-rc.12`) / Node `^24.22.3 || >=26.13.1`। 0.3.0-rc.3 का ENTRY base-only runtime स्थानीय रूप से फिर चलाया गया (10 verified / 7 partial / 1 external error); 7 base partials वास्तविक web प्रोफ़ाइल में सत्यापित (संयुक्त 17 executed: 6 clean + 11 gate-reject); BOOST LEV-1/2/4/5/8 फिर चला (LEV-4 refuted); FLOW का उपसमूह फिर चला (देखें `40-checker/results/flow/real-0.3.0-rc.3/`; अधूरी पंक्तियाँ pass नहीं); sample20/60 फिर नहीं चले। पुराने आँकड़ों की तारीख बनी रहती है।
- **`dsh-standards compat <dir>`** `engines.dsh`/DSH peers से स्वीकृत जारी होस्ट दिखाता है और पैकेज-घोषित साक्ष्य को स्वीकृति से अलग रखता है। `<0.3.0` `0.3.0-rc.*` को स्वीकार करता है; केवल 0.2 बैंड के लिए `<0.3.0-0` चाहिए। स्रोत: `spec/releases.json`।
- **`compat --target-host <v>` / `profile` / `preset` / `skill`**: `target-host` एक विशिष्ट होस्ट जाँचता है (तालिका से बाहर भी); `profile` profile/bundle ढाँचे की स्थिर जाँच करता है (`profile-conformance/1`; होस्ट संयोजन `not-run` ही रहता है); `preset` `@deepseek-ai/dsh-agent-preset` के `config.id`/`plugins` जाँचता है (`preset-shape/1`); `skill` शीर्ष-स्तरीय skills का frontmatter/name/invocation जाँचता है (`skill-shape/1`)। देखें `docs/artifacts.md`।
- **`dsh-standards readiness <dir>`** `spec/upgrade-queue.json` की कतार, रेंज स्वीकृति, घोषित साक्ष्य और माइग्रेशन को `upgrade-readiness/1` में जोड़ता है; `admitted-unverified` / `admitted-with-evidence` / `not-admitted` अलग रखता है। यह अभी भी runtime निष्कर्ष नहीं है।
- **`dsh-standards mcp <bundle>` / `tool <plugin>`**: `mcp` `@deepseek-ai/dsh-mcp-client` के `serverName`/`transport`/`command`/`url`, डुप्लिकेट और इनलाइन क्रेडेंशियल जाँचता है; `tool` `ctx.tools.register`/`defineTool`/`ctx.commands.register` के दृश्य फ़ील्ड और क्षमता घोषणा जाँचता है। दोनों स्थिर रूप हैं; MCP सर्वर से कनेक्ट या टूल निष्पादित नहीं करते।
- **`dsh-standards migrate <dir>`** पहले tag के आधार पर हटाए/अप्रचलित API और पैकेज नाम खोजता है (advisory, `check` का विकल्प नहीं); कोष `spec/deprecations.json` में है।
- **DSH-CRAFT 1.8.0 के साथ आता है**: `dsh-craft` bin और 37 CR जाँचें (v0.1 draft)। G4 अब `dsh.client` को 0.3.0 ऑब्जेक्ट, self-external और React 19 peer के रूप में जाँचता है।
- **गाइड डायरेक्टरी नाम लैंडिंग संस्करण नहीं हैं**: पहला tag स्रोत में जाँचें; CUA रिटायरमेंट गाइड `v0.3.0-rc.1/` में है पर लैंडिंग `0.3.0-rc.2` है। सेवा वर्गीकरण `spec/capability-watchlist.json` और बदलाव `docs/what-changed-0.3.0-rc.3.md` में हैं।

### वर्तमान ठोस आँकड़े

> नीचे दिए 0.2.2-rc.3 के आँकड़े 2026-11-14 को एकत्र किए गए ऐतिहासिक साक्ष्य हैं। 0.3.0-rc.3 की ENTRY सामग्री [`fullbase-0.3.0-rc.3/REPORT.md`](40-checker/results/entry/18/fullbase-0.3.0-rc.3/REPORT.md) (base-only **10 verified / 7 partial / 1 external error**) और `realweb-0.3.0-rc.3/` (7 base partials, वास्तविक web प्रोफ़ाइल में **7/7 verified**) में है; संयुक्त 17 executed सभी target rows सक्रिय हैं। BOOST `boost-0.3.0-rc.3/` में है। पुराने आँकड़े वर्तमान आधार-रेखा के साक्ष्य नहीं हैं।

- 0.3.0-rc.3 ENTRY (2026-12-17, स्थानीय): base-only **10/18 verified, 7 partial, 1 external error** (2 clean + 8 gate-reject; compatibility **11 reject / 6 admit**); 7 base partials वास्तविक web प्रोफ़ाइल में **7/7 verified** (4 clean + 3 gate-reject); संयुक्त 17 executed सभी target rows सक्रिय (**6 clean + 11 gate-reject**); यह 18/18 clean या 0.3.0 समर्थन का निर्णय नहीं है।
- 0.3.0-rc.3 BOOST (2026-12-17): LEV-1/2/4/5/8 मापे गए; LEV-1/2/5/8 supported, **LEV-4 refuted** (Cordis 4.2.1 में `emit` सुनने वाले के throw के बाद भी बाद के listeners बुलाता है); LEV-3/6/7 नहीं दोहराए गए।
- 18 पैकेज, entry static: **18/18 recognized, 0 clean**;
- 18 पैकेज, DS-C static: **0 PASS / 9 WARN / 9 FAIL**;
- 18 पैकेज, runtime base-only: **18/18 के पास कच्चा JSON; 10/18 G3 verified, 8 partial, 0 error**; host gate के बाद **8 clean + 2 reject + 8 partial**;
- client runtime: **15/15 `client-module-loaded`** (वास्तविक Chromium); web-app **4/4 loaded**;
- अनुपयोगी: **0 plugin code FAIL; 2 host-gate reject (telemetry/verification)**;
- जाँचकर्ता का स्व-परीक्षण: **366 tests (364 pass, 2 skipped)** `npm test` से; इसमें शासन, DCO, मूल्यांकन-रिकॉर्ड, घोषणा, सत्यापन, श्रृंखला और ड्रिफ़्ट परीक्षण शामिल हैं;
- J1: **6 PASS + 1 WARN**; LEV-3: volatile **0/20** बनाम control **20/20** remount; LEV-6: स्थिर prefix **100%** बनाम अस्थिर **0%**; LEV-7: **8.24×** (कृत्रिम, उत्पादन आधार-रेखा नहीं)।

ये आँकड़े स्व-आकलन और रिपॉज़िटरी की साक्ष्य-श्रृंखला हैं, तीसरे पक्ष की समीक्षा नहीं — रिपोर्ट का `notClaimed` फ़ील्ड ठीक-ठीक बताता है कि क्या दावा नहीं किया जा रहा (आधिकारिक मानक, प्रमाणन, सुरक्षा-ऑडिट, रैंकिंग, उत्पादन आधार-रेखा)।

<details>
<summary>रिपॉज़िटरी नक्शा (संख्यांकित 00–99 विनिर्देश चीनी में लिखे हैं)</summary>

- [START-HERE.md](START-HERE.md) — नए सत्र के लिए एक-पृष्ठ प्रवेश
- [docs/DEVELOPER-JOURNEY.md](docs/DEVELOPER-JOURNEY.md) — प्लगइन जीवनचक्र और उपकरण-श्रृंखला
- [spec/levels.json](spec/levels.json) — तीन स्तरों का मशीन-पठनीय सत्य-स्रोत
- [scheme/SCHEME-v1.md](scheme/SCHEME-v1.md) — A–E / A–D मूल्यांकन योजना और rubric
- [evidence/README.md](evidence/README.md) — केवल-जुड़ने वाली साक्ष्य-श्रृंखला और दोबारा चलाने के निर्देश
- [GOVERNANCE.md](GOVERNANCE.md) · [CONTRIBUTING.md](CONTRIBUTING.md) · [SECURITY.md](SECURITY.md) · [MODIFICATION-POLICY.md](MODIFICATION-POLICY.md)
- [RENAMES.md](RENAMES.md) — पुराने नाम से नई रिपॉज़िटरी का नक्शा
- [P0-P2-STATUS.md](P0-P2-STATUS.md) — मद-दर-मद DONE / PARTIAL / REPLACED

पूरा 51-दस्तावेज़ सूचकांक चीनी [README.md](README.md) में है।

</details>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/dsh-standards-flow-v4-dark.svg">
  <img src="docs/assets/dsh-standards-flow-v4-light.svg" width="100%" alt="dsh-standards pipeline: plugin dir → DSC-01…13 → L1–L3 runtime → report → dsh-levels">
</picture>

![dsh-standards का असली टर्मिनल रन](docs/assets/dsh-standards-demo.gif)

*इस रिपॉज़िटरी के असली रन का एनिमेटेड रीप्ले (2026-11-21)।*


## तीन चरणों में शुरुआत

**1. इंस्टॉल** (दो में से कोई भी; Node `^24.22.3 || >=26.13.1`):

```sh
# ग्लोबल इंस्टॉल: dsh-standards, dsh-levels और dsh-craft PATH पर आ जाते हैं
npm i -g dsh-standards
# या बिना कुछ इंस्टॉल किए सीधे चलाएँ
npx dsh-standards --version
npx -p dsh-standards dsh-levels --help
```

कोई build चरण नहीं है: `bin/` और `40-checker/` ही प्रकाशित कलाकृति हैं। दूसरी npx कमांड में `-p dsh-standards` लिखना ज़रूरी है, क्योंकि npm पर नंगे नाम `dsh-levels` और `dsh-plugin-verify` दूसरी परियोजनाओं के हैं।

**2. एक जाँच चलाएँ** (लक्ष्य वह पैकेज डायरेक्टरी है जिसमें `package.json` हो):

```sh
# एंट्री अनुकूलता: स्थिर पहचान, रनटाइम का दावा नहीं
dsh-standards ./my-plugin --scope entry --entry-claim static

# पूरा DS-C (डिफ़ॉल्ट दायरा): JSON / SARIF 2.1.0 रिपोर्ट
dsh-standards ./my-plugin --format json --out report.json
dsh-standards ./my-plugin --format sarif --out report.sarif

# तीन-स्तरीय ऑडिट: ENTRY अपने आप चलता है; FLOW / BOOST साक्ष्य फ़ाइल के बिना not-run / not-measured रहते हैं
dsh-levels ./my-plugin --format json --out audit.json

# रेंज × जारी होस्ट × पैकेज-घोषित साक्ष्य (होस्ट इंस्टॉल या प्लगइन निष्पादन के बिना)
dsh-standards compat ./my-plugin --json

# अपग्रेड तैयारी: कतार × रेंज स्वीकृति × साक्ष्य × माइग्रेशन (स्थिर)
dsh-standards readiness ./my-plugin --target-host 0.3.0-rc.3

# हटाए/अप्रचलित API और पैकेज नामों की सलाहकारी जाँच
dsh-standards migrate ./my-plugin

# DSH-CRAFT स्थिर इंजीनियरिंग-शिल्प जाँचें (v0.1 draft; अलग ऑर्थोगोनल ट्रैक)
npx -p dsh-standards dsh-craft <repo-dir>
```

`check` लेखकों के लिए सुरक्षित प्रवेश-बिंदु है: **डिफ़ॉल्ट रूप से `--entry-claim static --no-exec` का उपयोग करता है और प्लगइन कोड नहीं चलाता**; Markdown रिपोर्ट के शीर्ष पर लिखा होता है कि प्लगइन कोड नहीं चलाया गया। L1–L3 चलाने के लिए स्पष्ट रूप से `--runtime <cordis lib/index.js>` (bundle के लिए `--host`) या `--entry-claim runtime` देना होगा; अन्यथा runtime मदें हमेशा `not-run` दर्ज होती हैं और कभी PASS नहीं। यह PATH के `dsh` को भी बिना शर्त नहीं चलाता: एंकर पहले `--host-version`, फिर `$DSH_HOST_VERSION`, और फिर स्पष्ट `--allow-host-probe` आज़माता है; तीनों में से कोई न हो तो रिपोर्ट में "host version unknown" लिखा जाता है और `source=default, suspect=true` चिह्नित होता है।

**3. निर्णय पढ़ें** — पहले exit code, फिर `status`:

```text
0  completed, no FAIL (PASS or WARN; WARN does not claim a clean PASS)
1  completed, at least one FAIL
2  incomplete: a mandatory check did not run, or the checker itself failed
3  usage error
```

इस रिपॉज़िटरी के fixture पर वास्तविक आउटपुट (छोटा किया गया):

```text
scope=entry profile=package status=pass exit=0
level: DSH-ENTRY recognized
DSC-01  PASS  C-1    L0
DSC-14  NA    C-14   L1     entry static claim: no runtime evidence
coverage: mandatory=5 pass=5 warn=0 fail=0 na=0 notRun=0
```

उसी fixture पर `dsh-levels` तीनों स्तरों की स्थिति बताता है — `entry.state=recognized`, `flow.state=not-run`, `boost.state=not-measured` — और तीन `nextActions` पंक्तियाँ जोड़ता है कि आगे कौन-सा साक्ष्य चाहिए।

## मुख्य क्षमताएँ

- **स्थिर पक्ष (L0)**: लक्ष्य को चलाता नहीं; manifest, एंट्री, patch और स्रोत पढ़कर `DSC-01`–`DSC-03` और `DSC-10`–`DSC-13` तय करता है।
- **रनटाइम पक्ष (L1–L3)**: पैकेज को **पृथक चाइल्ड प्रोसेस** में Cordis रनटाइम पर लोड करता है और देखता है कि वह ACTIVE तक पहुँचता है या नहीं, घोषित `provide` वास्तव में रजिस्टर होता है या नहीं, effect टोपोलॉजी बनती है या नहीं, unload पर सब शून्य होता है या नहीं, और restart इडेम्पोटेंट है या नहीं। टाइमआउट का अर्थ है ज़बरदस्ती किल, और किल का अर्थ `not-run` है, कभी PASS नहीं।
- **रिपोर्ट पक्ष**: `text` / `json` / `sarif` (SARIF 2.1.0, GitHub code scanning के लिए तैयार); हर रिपोर्ट में `anchor` (harness commit, dsh और cordis संस्करण) होता है — संस्करण बदला तो लकीर भी बदल गई।
- **तीन-स्तरीय ऑडिट**: `dsh-levels` ENTRY के निर्णय को साक्ष्य-स्थिति में बदलता है और केवल J1–J8 (FLOW) तथा LEV-1–8 (BOOST) साक्ष्य फ़ाइलें पढ़ता है; साक्ष्य न हो तो `not-run` / `not-measured` बताता है।
- **केवल-पढ़ने वाला**: जाँचे जा रहे पैकेज को नहीं बदलता और लक्ष्य डायरेक्टरी में कुछ नहीं लिखता; रिपोर्ट stdout या `--out` पर जाती है।

### जाँचें

| ID | खंड | परत | क्या जाँचता है |
|---|---|---|---|
| `DSC-01` | C-1 | L0 | `manifest`, `name`, `version`, `license`, एंट्री, `dsh.bundle.patch`, export का रूप |
| `DSC-02` | C-2 | L0 | `engines.dsh` या `@deepseek-ai/dsh*` peer, जो runtime से संतुष्ट हो |
| `DSC-03` | C-3 | L0 | इंस्टॉल spec, मार्केट इंडेक्स प्रविष्टि, सप्लाई-चेन पिनिंग |
| `DSC-04` | C-4 | L1 | ACTIVE तक लोड होना |
| `DSC-05` | C-5 | L1 | घोषित `provide` वास्तव में रजिस्टर होना |
| `DSC-06` | C-6 | L1+L2 | effect टोपोलॉजी, निजी रजिस्ट्रेशन सतह |
| `DSC-07` | C-7 | L2 | unload के बाद effect / store / registry का शून्य पर लौटना |
| `DSC-08` | C-8 | L3 | restart की इडेम्पोटेंसी और ठंडा restart |
| `DSC-09` | C-9 | L1 | घोषित बनाम मापा गया का मिलान |
| `DSC-10` | C-10 | L0 | import के समय के साइड-इफ़ेक्ट (advisory, कभी FAIL नहीं) |
| `DSC-11` | C-11 | L0 | `dsh.capabilities` और उच्च-संकेत ट्रिगर |
| `DSC-12` | C-12 | L0 | क्रेडेंशियल backing file, `listRecords`, वैश्विक seam; साथ में `dsh.commitments` और `dsh.disclosure` का रूप भी पढ़ता है |
| `DSC-13` | C-13 | L0 | `dsh.labels`, `upstream`, निषिद्ध शब्दावली |

`--scope mvp` केवल 8 ID कवर करता है (`DSC-03/10/11/12/13` MVP से बाहर हैं) और `subset: "MVP-13"` के साथ `level: null` लिखता है — वह DS-C पास **नहीं** है।

### कौन-सा टूल, कब

| चरण | कमांड | टूल | आउटपुट |
|---|---|---|---|
| शुरुआत | `dsh-dev new` / `dsh-start new` | dsh-plugin-start | इंस्टॉल-योग्य ढाँचा |
| स्थिर पूर्व-जाँच | `dsh-dev check` / `dsh-ready` | dsh-plugin-ready | स्थिर रिपोर्ट (host `not-run`) |
| होस्ट अनुबंध | `dsh-clinic --only R,K,X` | dsh-plugin-doctor/clinic | होस्ट अनुबंध |
| पृथक इंस्टॉल | `dsh-test-drive` | dsh-test-drive | C3 साक्ष्य |
| मार्केट सबमिशन | `entry-validate --host-evidence` | इस रिपॉज़िटरी का `40-checker` | C1–C8 + C3 |
| टूल प्रबंधन | `dsh-tools list/doctor/install` | dsh-plugin-tools | संस्करण / इंस्टॉल मार्गदर्शन |

पूरा सफ़र [docs/DEVELOPER-JOURNEY.md](docs/DEVELOPER-JOURNEY.md) में, टूल परिवार [dsh-plugin-devtools-archive](https://github.com/PerryLink/dsh-plugin-devtools-archive) में, और पुराने नामों का नक्शा [RENAMES.md](RENAMES.md) में है।

## कॉन्फ़िगरेशन

कोई कॉन्फ़िग फ़ाइल नहीं है — हर सेटिंग कमांड-लाइन फ़्लैग है। दोनों कमांड के अपने सेट हैं: `dsh-standards <package-dir>` DS-C जाँचकर्ता को भेजता है (`--help` पूरा उपयोग छापता है) और `dsh-levels <package-dir>` तीन-स्तरीय ऑडिट को भेजता है।

असल में काम आने वाले दस:

| फ़्लैग | डिफ़ॉल्ट | अर्थ |
|---|---|---|
| `<package-dir>` | `.` | लक्ष्य पैकेज डायरेक्टरी जिसमें `package.json` हो; tarball समर्थित नहीं |
| `--scope` | `ds-c` | `mvp` = 8 MVP ID; `ds-c` = पूरी घोषणा; `entry` = अनुकूलता द्वार |
| `--format` | `text` | `text` / `json` / `sarif` (SARIF 2.1.0) |
| `--entry-claim` | `runtime` | `runtime` को DSC-14 रनटाइम साक्ष्य चाहिए; `static` केवल संरचनात्मक पहचान का दावा |
| `--host` | — | app-boot का `lib/index.js`; bundle के G0–G3 smoke के लिए अनिवार्य |
| `--profile` | `package` | `package` / `listing` / `both`; `--market-index` दिए जाने पर `listing` |
| `--no-exec` | `true` (`check`; कच्चे जाँचकर्ता में `false`) | L1–L3 पूरी तरह छोड़ें, `not-run` के रूप में दर्ज (कभी PASS नहीं) |
| `--host-version` | `$DSH_HOST_VERSION` | `check` के लिए होस्ट dsh संस्करण; कोई `dsh` नहीं चलाता |
| `--allow-host-probe` | `false` | `check` को `dsh` का JS एंट्री हल करने और `node ... --version` जांच चलाने की स्पष्ट अनुमति देता है |
| `--out` | — | रिपोर्ट stdout के बजाय फ़ाइल में लिखें |

<details>
<summary>पूरी फ़्लैग सूची (dsh-standards के सभी स्विच)</summary>

| फ़्लैग | डिफ़ॉल्ट | अर्थ |
|---|---|---|
| `--format` | `text` | रिपोर्ट प्रारूप: `text` / `json` / `sarif` |
| `--scope` | `ds-c` | जाँच दायरा: `mvp` / `ds-c` / `entry` |
| `--profile` | `package` | मूल्यांकन प्रोफ़ाइल: `package` / `listing` / `both` |
| `--runtime` | — | बने हुए `@deepseek-ai/cordis` के `lib/index.js` का पथ; L1–L3 चालू करता है |
| `--runtime-version` | `0.3.0-rc.3` | anchor में दर्ज dsh रनटाइम संस्करण, C-2 के लिए (अंतर्निहित; `check` होस्ट संस्करण को प्राथमिकता देता है) |
| `--cordis-version` | `4.2.1` | anchor में दर्ज cordis संस्करण |
| `--commit` | `181d6850adc0` | anchor में दर्ज harness commit |
| `--install-spec` | — | C-3 के लिए सुझाया गया इंस्टॉल spec |
| `--market-index` | — | फ़ॉर्मैट-1 मार्केट इंडेक्स JSON; listing मोड चालू करता है |
| `--plugin-name` | — | मार्केट इंडेक्स के भीतर प्लगइन का नाम |
| `--timeout` | `10000` | L1–L3 टाइमआउट मि.से. (100–120000) |
| `--no-exec` | `false` | L1–L3 पूरी तरह छोड़ें, `not-run` / `NA` के रूप में दर्ज |
| `--static-only` | `false` | M1 मोड: केवल C-1/C-2/C-3/C-11/C-12/C-13 दायरे में, C-4–C-9 बाहर |
| `--treat-as-plugin` | `false` | bundle के सर्वर एंट्री पर L1–L3 चलाएँ |
| `--entry-runtime` | `require` | entry द्वार: पूरा G0–G3 या `server-entry` प्रॉक्सी |
| `--entry-claim` | `runtime` | entry द्वार: रनटाइम साक्ष्य (DSC-14) या केवल स्थिर पहचान |
| `--host` | — | app-boot का `lib/index.js`; bundle का G0–G3 smoke चालू करता है (`check` में इसे निष्पादन opt-in भी माना जाता है) |
| `--host-version` | `$DSH_HOST_VERSION` | केवल `check`: `dsh` चलाए बिना सीधे होस्ट संस्करण घोषित करें |
| `--allow-host-probe` | `false` | केवल `check`: होस्ट संस्करण जांचने की स्पष्ट अनुमति दें |
| `--base` | — | bundle smoke के लिए आधार `cordis.patch.yml` |
| `--web` | — | bundle smoke के लिए web-app का `cordis.patch.yml` |
| `--bare` | — | host farm के लिए bare-module आधार डायरेक्टरी |
| `--out` | — | रिपोर्ट stdout के बजाय फ़ाइल में लिखें |
| `--help` / `--version` | — | उपयोग छापें / `dsh-standards <संस्करण> (checker 0.1.0)` छापें |

`dsh-levels` के फ़्लैग:

| फ़्लैग | डिफ़ॉल्ट | अर्थ |
|---|---|---|
| `<package-dir>` | अनिवार्य | लक्ष्य पैकेज डायरेक्टरी जिसमें `package.json` हो |
| `--host` | — | ENTRY के लिए वास्तविक G0–G3 बूट |
| `--base` | — | bundle smoke के लिए आधार patch |
| `--bare` | — | bundle smoke के लिए bare-module farm |
| `--no-runtime` | `false` | `--host` दिए होने पर भी ENTRY स्थिर ही रहे |
| `--flow-evidence` | — | J1–J8 साक्ष्य JSON; हर प्रविष्टि का `status` `pass` / `fail` / `not-run` |
| `--boost-evidence` | — | LEV साक्ष्य JSON; केवल status वाली और साक्ष्य-कार्ड रहित पंक्ति `not-measured` में बदल जाती है |
| `--timeout` | `150000` | जाँचकर्ता टाइमआउट मि.से. |
| `--format` | `text` | `text` / `json` |
| `--out` | — | परिणाम फ़ाइल में लिखें |

</details>

## FAQ

<details>
<summary>क्या यह प्रमाणन या रैंकिंग है?</summary>

नहीं। परियोजना स्वयं को **अनौपचारिक, प्रमाणन नहीं, सुरक्षा-ऑडिट नहीं** कहती है और DeepSeek के समर्थन का प्रतिनिधित्व नहीं करती; कोई शुल्क नहीं, स्तर या रैंकिंग की बिक्री नहीं। `A–D` `scheme/` के गुणवत्ता ग्रेड हैं, जो `ENTRY` / `FLOW` / `BOOST` स्तरों से स्वतंत्र हैं — न रिपोर्ट और न दस्तावेज़ उन्हें एक अंक में मिलाते हैं। साक्ष्य चाहे कितना भी मज़बूत हो, वह स्व-आकलन और रिपॉज़िटरी की साक्ष्य-श्रृंखला है, और `notClaimed` फ़ील्ड हमेशा «आधिकारिक मानक / प्रमाणन / सुरक्षा-ऑडिट / रैंकिंग / उत्पादन आधार-रेखा» गिनाता है।

</details>

<details>
<summary>`18/18 recognized` और `18/18 clean` में क्या अंतर है?</summary>

`recognized` स्थिर पहचान का पास है (`--entry-claim static`, केवल संरचनात्मक घोषणा, रनटाइम का दावा नहीं)। `clean` को रनटाइम साक्ष्य चाहिए: 0.3.0-rc.3 पर base-only 10/18 सत्यापित करता है (2 clean + 8 gate-reject) और वास्तविक web प्रोफ़ाइल 7 base partials सत्यापित करता है (4 clean + 3 gate-reject), कुल 17 executed में **6 clean**; और यह सब स्व-आकलन है, स्वतंत्र समीक्षा नहीं — इसलिए **18/18 clean अभी भी हासिल नहीं** और कोई दस्तावेज़ इसके विपरीत नहीं कहता। इसी तरह, `client-module-loaded` न UI उपयोगिता है न प्रमाणन।

</details>

<details>
<summary>DSH रनटाइम न हो तो क्या होगा? क्या चुपचाप पास हो जाता है?</summary>

नहीं। L1–L3 को `--runtime` चाहिए (और bundle को `--host`); बिना उनके जाँचें `ERR` / `not-run` दर्ज होती हैं और कारण साथ लिखा जाता है (`no --runtime supplied; L1-L3 not run`), और package दायरे में निष्कर्ष `incomplete` होकर exit `2` देता है। `--scope entry --entry-claim static` अब भी `DSH-ENTRY recognized` देता है, पर वह स्थिर घोषणा है; रनटाइम निर्णय के लिए `--runtime` या `--host` दें।

</details>

<details>
<summary>क्या यह मेरे पैकेज को छूता है? क्या मेरा कोड टूट सकता है?</summary>

जाँचकर्ता लक्ष्य डायरेक्टरी को केवल पढ़ता है, उसे कभी नहीं बदलता। रनटाइम जाँच चलने पर लोडिंग एक **चाइल्ड प्रोसेस** में होती है और टाइमआउट पर ज़बरदस्ती किल होती है (डिफ़ॉल्ट 10 सेकंड, `--timeout` से बदलें); किल `not-run` दर्ज होती है, PASS नहीं, और चाइल्ड जाँचकर्ता का अपना environment नहीं पढ़ सकता। कुछ भी नहीं चलाना हो तो `--no-exec` जोड़ें, केवल स्थिर निर्णय चाहिए तो `--static-only`।

</details>

<details>
<summary>guide / doctor / cert / portal / catalog से इसका क्या संबंध है?</summary>

यह रिपॉज़िटरी मानक पाठ के साथ जाँचकर्ता और स्तर-ऑडिट है; गद्य-मार्गदर्शिका `dsh-plugin-guide` में है, होस्ट अनुबंध का मापन `dsh-plugin-doctor` (clinic) में, और मार्केट व पोर्टल उपकरण अलग हैं। भूमिकाओं का बँटवारा और योगदान के रास्ते चीनी दस्तावेज़ `39` में हैं, और ऊपर की चयन-तालिका संक्षेप में बताती है कि कब कौन-सा टूल लें।

</details>

## ज्ञात सीमाएँ

- **न प्रमाणन, न सुरक्षा-ऑडिट।** रिपोर्ट गुणवत्ता का संकेत है, अनुपालन का प्रमाण नहीं; `A–D` गुणवत्ता ग्रेड हैं, `ENTRY` / `FLOW` / `BOOST` नहीं।
- **कोई शुल्क नहीं, स्तरों की बिक्री नहीं, रैंकिंग की बिक्री नहीं।**
- **स्थिर को कभी रनटाइम के रूप में नहीं लिखा जाता।**
- **किसी base-only या gate-reject पंक्ति को कभी clean/web/उत्पादन के रूप में नहीं लिखा जाता, और `client-module-loaded` को कभी UI या प्रमाणन के रूप में नहीं।**
- **आधिकारिक सिफ़ारिश या अपनाव, प्रमाणन, मान्यता या सुरक्षा-ऑडिट का दावा कभी नहीं।**
- **MVP कवरेज की कमी**: `--scope mvp` केवल 8 ID कवर करता है (`DSC-03/10/11/12/13` बाहर हैं); उसका निर्णय `subset: "MVP-13"` और `level: null` है और उसे DS-C बैज की तरह उपयोग नहीं करना चाहिए।
- **केवल पैकेज डायरेक्टरी**: लक्ष्य में `package.json` होना चाहिए; tarball समर्थन MVP का हिस्सा नहीं।
- **रनटाइम निर्णय की पूर्व-शर्तें**: `--runtime` या `--host` के बिना L1–L3 केवल `not-run` हो सकते हैं, और `--entry-claim static` कभी रनटाइम निर्णय नहीं देता।
- **होस्ट संस्करण अज्ञात हो सकता है**: `check` PATH का `dsh` बिना शर्त नहीं चलाता; `--host-version` / `DSH_HOST_VERSION` / `--allow-host-probe` के बिना एंकर अंतर्निहित स्थिरांक लेता है और `source=default, suspect=true` चिह्नित होता है, तथा रिपोर्ट के शीर्ष पर "host version unknown" लिखा होता है।
- **निर्णय संस्करणों से बंधे हैं**: `commit` / `dsh` / `cordis` बदलें तो लकीर बदल जाती है; पुरानी रिपोर्ट नए संस्करण का साक्ष्य नहीं है।
- **BOOST के आँकड़े उत्पादन आधार-रेखा नहीं हैं**: LEV के 8/8 measured loader / context / provider-capture / synthetic timer वातावरण से आते हैं, और LEV-7 का 8.24× भी।
- **पाठ में बदलाव की घोषणा ज़रूरी**: इस रिपॉज़िटरी का पाठ कॉपी या बदलने पर स्पष्ट Change Notice देना होगा (स्रोत commit, कौन-सा खंड, क्या बदला, क्यों, तिथि), देखें [`MODIFICATION-POLICY.md`](MODIFICATION-POLICY.md); चिह्न और बैज ऊपर की लाइसेंसों से लाइसेंस नहीं होते, देखें `governance/mark-policy.md`।

## विकास

```sh
git clone https://github.com/PerryLink/dsh-standards.git
cd dsh-standards

npm test                                                    # 366 tests
node bin/dsh-standards.mjs 40-checker/fixtures/good \
  --scope entry --entry-claim static --format text          # fixture smoke
node bin/dsh-levels.mjs 40-checker/fixtures/good --format json

# सोर्स चेकआउट से सीधे जाँचकर्ता तक
node 40-checker/bin/dsh-plugin-verify.mjs <plugin-dir> --scope entry --entry-claim static
node 40-checker/bin/dsh-plugin-verify.mjs <bundle-dir> --scope entry \
  --host /path/to/@deepseek-ai/dsh-app-boot/lib/index.js

node 40-checker/scripts/journey-runtime.mjs --package <dir> --json   # J1 इंस्टॉल/अनइंस्टॉल सफ़र
node 40-checker/scripts/governance-check.mjs                # शासन खंड
node 40-checker/scripts/attestation-check.mjs               # मूल्यांकन रिकॉर्ड
node 40-checker/scripts/claim-check.mjs                     # घोषणा की निरंतरता
node 40-checker/scripts/dco-check.mjs --range HEAD~1..HEAD  # DCO
node publish/verify.mjs --id DSH-ATT-2026-001               # नमूना रिकॉर्ड सत्यापित करें

cd examples/boost && node lev7-bench.mjs 64 20              # LEV-7 सीमित-समानांतरता बेंचमार्क
```

README की छवियाँ [`scripts/gen-readme-assets.py`](scripts/gen-readme-assets.py) से कार्यक्रम-रूप में बनती हैं (Python + Pillow, हल्का और गहरा SVG) और कभी भी दोबारा बनाई जा सकती हैं: `python scripts/gen-readme-assets.py`.

### डायरेक्टरी संरचना

```text
00-99*.md         मानक / शोध / प्रोफ़ाइल / संचार दस्तावेज़
bin/              सार्वजनिक प्रवेश बिंदु: dsh-standards, dsh-levels, dsh-craft
40-checker/       जाँचकर्ता, J1 सफ़र, bundle smoke, नमूने, परिणाम
governance/       भूमिकाएँ, योगदान शर्तें, चिह्न नीति, अपील, COI, निर्णय-लॉग
adoption/         official / market / developer अपनाव पैक
spec/             levels.json + clauses.json + schemas (evidence / report / attestation)
scheme/           A–E / A–D मूल्यांकन योजना और rubric
evidence/         केवल-जुड़ने वाली साक्ष्य-श्रृंखला और दोबारा चलाने के निर्देश
examples/boost/   LEV-7 संदर्भ कार्यान्वयन और बेंचमार्क
publish/          labels के उदाहरण + मूल्यांकन रिकॉर्ड JSON
docs/             DEVELOPER-JOURNEY जैसे दीर्घकालिक दस्तावेज़ और README की छवियाँ
```

### शासन और योगदान

- भूमिकाएँ और अनुमतियाँ: `governance/roles.json`; एक-पृष्ठ सारांश: [GOVERNANCE.md](GOVERNANCE.md)
- योगदान: DCO 1.1 + DCT v1 (`dsh-ct/1`, कॉपीराइट हस्तांतरण नहीं बल्कि लाइसेंस), देखें [CONTRIBUTING.md](CONTRIBUTING.md)
- चिह्न: `governance/mark-policy.md` (स्वतः प्रदान, रद्द करने योग्य, अस्वीकरण अनिवार्य)
- अपील: `governance/appeals.md`; AI केवल प्राप्ति, समय-गणना और समीक्षा करता है, अंतिम निर्णय मनुष्य का
- तीन अपनाव पैक: `adoption/{official,market,developer}/`

## परिवार और आभार

यह परियोजना [PerryLink](https://github.com/PerryLink) द्वारा संचालित DSH पारिस्थितिकी का एक सदस्य है: यह शाखा लकीर की है — मानक पाठ, जाँचकर्ता और स्तर-ऑडिट — जबकि मार्गदर्शिका, स्कैफ़ोल्डिंग, सत्यापन और पोर्टल उपकरणों की अपनी रिपॉज़िटरी हैं। अगर इसने आपको कुछ मैनुअल जाँचों से बचाया, तो **एक स्टार दें** — इससे कोई सुविधा नहीं खुलती, पर अगली बार प्लगइन जाँचने वाले को यह रिपॉज़िटरी खोजने में मदद मिलती है।

पहले का प्रोजेक्ट `dsh-plugin-standard` (lanbaolu) उसी पारिस्थितिकी का है और इस परियोजना से संबद्ध नहीं है; कोई भी उल्लेख या तुलना स्रोत बताएगी।

## लाइसेंस

- **पाठ / मानक / दस्तावेज़ / अनुवाद**: CC BY 4.0 ([`LICENSE-CC-BY`](LICENSE-CC-BY)); बदलावों के साथ [`MODIFICATION-POLICY.md`](MODIFICATION-POLICY.md) के अनुसार Change Notice अनिवार्य;
- **कोड / स्क्रिप्ट / schema**: Apache-2.0 ([`LICENSE-APACHE`](LICENSE-APACHE), पेटेंट अनुदान और रक्षात्मक समाप्ति सहित);
- **लाइसेंस अवलोकन**: रूट [`LICENSE`](LICENSE) में अब Apache-2.0 का पूरा पाठ है (लाइसेंस पहचान के लिए); दोहरे लाइसेंस का विवरण [`LICENSING.md`](LICENSING.md) में है;
- **चिह्न / बैज**: अलग नियम `governance/mark-policy.md` में, ऊपर की लाइसेंसों से प्रदान नहीं;
- **योगदान**: DCO 1.1 + DCT v1, कॉपीराइट हस्तांतरण आवश्यक नहीं।

<p align="center"><sub>CC BY 4.0 (पाठ) · Apache-2.0 (कोड) · सामुदायिक परियोजना, DeepSeek से असंबद्ध।</sub></p>

## संबंधित: HCB डेटा परत (dsh-hcb)

HCB इस स्टैक का **डेटा / गेटकीपिंग उपप्रोजेक्ट** है: नियम, जाँचकर्ता और ENTRY/FLOW/BOOST की परिभाषाएँ इस रिपॉज़िटरी में हैं; संगतता मैट्रिक्स, तीन-पटरी घोषणा डेटा, capability risk और `hcb-gate/1` [dsh-hcb](https://github.com/PerryLink/dsh-hcb) में हैं। HCB `dsh-levels/1` का उपभोग करता है; यह तीन पटरियों को किसी अंक में नहीं समेटता और जाँचकर्ता का विकल्प नहीं है — HCB बताता है "क्या घोषित किया गया", dsh-standards बताता है "वास्तव में क्या पास होता है"।
