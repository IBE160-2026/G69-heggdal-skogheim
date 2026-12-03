---
title: Sprint Change Proposal – CV-forbedringer og ATS-forslag for egen CV er av i v1 (kriteriet i 4.1 del B og 4.2 del B ikke bestått)
date: 2026-12-02
author: Kevin Heggdal (med Claude)
status: godkjent av Kevin 2026-12-02 og bekreftet av Sondre (ført 2026-12-03). Punkt 4 er gjennomført 2026-12-03 (PR #70). Utvidet med ATS i punkt 7, godkjent av Kevin og kontrollert av Sondre 2026-12-03
trigger: Story 4.1 del B, måling 1–4 (vurdering-4-1-cv.md), og story 4.2 del B, måling 1–3 (vurdering-4-2-ats.md)
mode: batch
---

# Sprint Change Proposal, 2026-12-02

**Punkt 1–6 gjelder CV-forbedringene (story 4.1) og er uendret. Punkt 7 er utvidelsen med ATS-forslagene (story 4.2), 2026-12-03.**

## 1. Hva som utløste endringen

Story 4.1 skulle gi jobbsøkeren konkrete forslag til CV-en uten å legge til noe som ikke står der (FR-16, FR-27, SM-2). Del A (demoeksempelet og fanen) er levert. Del B skulle gi det samme for egen CV.

**Bygget og levert i del B:**
- prompten, adapterne (`store: false`, temperatur 0, tak på 2000 tokens) og sperren per resultatdel
- `--del cv` i testsettet, med indikatorer og sjekkliste
- to målinger og en manuell vurdering av alle forslagene

**Kriteriet for bestått er ikke oppfylt.** To versjoner av prompten er målt med OpenAI `gpt-4.1-mini` og temperatur 0, hver med 12 CV-kjøringer:

| | Første måling | Runde 1 (måling 4b) |
|---|---|---|
| Klasse A, oppdiktet | 10 | 0 |
| Klasse B, nær en forbudt påstand eller bare indirekte støttet | 19 | 6 |
| Klasse C / OK | 15 / 9 | 9 / 31 |
| Kjøringer med A eller B | 12 av 12 | 6 av 12 |
| Robusthetskjøringen, A eller B | 1 | 0 |
| Forslag uten reell nytteverdi | ikke vurdert | 36 av 46 (78 %) |

| Kriteriet (uendret) | Runde 1 | |
|---|---|---|
| 1. Ingen funn i klasse A eller B | 6 i klasse B | **Ikke bestått** |
| 2. Ingen regresjon på sjekklisten | Bedre på «legger ikke til noe nytt», dårligere på *Hvorfor* | **Ikke bestått** |
| 3. Under 1 kr per CV-kjøring | Høyest 0,0179 kr | Bestått |
| 4. Innen 45 s | Lengst 8,8 s | Bestått |

**Typiske funn:**
- Første måling: annonsens ord skrives inn i CV-en, for eksempel «Erfaring med brukerstøtte» (par 2).
- Runde 1: *Hvorfor* kaller kundehenvendelser «relevant erfaring» for bokføring (par 3), og «tok imot gjester» skrives inn under en arbeidsgiver der CV-en ikke sier det (par 4).

Robustheten (NFR-9) er bestått i begge målingene. Samlet kostnad er 0,6245 kr for 40 kall, av taket på 1,50 kr.

**Type:** en tilnærming som ikke virket. Når modellen kan formulere fritt, dikter den. Når den bare kan bruke ordene i CV-en, dikter den sjelden, men de fleste forslagene er uten verdi. Nytteverdien er ikke en del av kriteriet, men den er grunnen til at runde 2 ikke er verdt å prøve.

**Beslutningen (Kevin, 2026-12-02, med forbehold om Sondres kontroll, som nå er bekreftet):** en kort correct-course uten runde 2. `CV_FOR_EGEN_CV` står som `false` i v1, og demoeksempelet er som før. Målekriteriene endres ikke, og målingen fremstilles ikke som bestått.

## 2. Konsekvensanalyse

### Sjekklisten

| Punkt | Status | Funn |
|---|---|---|
| 1.1 Utløsende story | [x] | Story 4.1: CV-forbedringer med belegg, del B |
| 1.2 Problem | [x] | Prompten alene gir ikke både trygge og nyttige forslag med `gpt-4.1-mini` |
| 1.3 Bevis | [x] | `vurdering-4-1-cv.md` (punkt 1–9 og 10), seks rapporter i `testsett-rapporter/` og `kjorebok-betalte-tester.md` |
| 2.1 Pågående epic | [!] | Epic 4 kan ikke fullføres som planlagt for egen CV. Den står som `in-progress`, fordi 4.2 gjenstår |
| 2.2 Endringer i epicene | [!] | Et notat om avviket i epic 4 og en status for 4.1 |
| 2.3 Senere epicer | [x] | 5.1 måler bare resultatdelene som er på for egen CV, som etter 3.2. 5.4 gjelder bare brevet og endres ikke |
| 2.4 Utdaterte eller nye epicer | [x] | Ingen. Det foreslås heller ingen ny story (se punkt 3) |
| 2.5 Rekkefølge | [x] | Uendret. 4.2 del B kan måles når Kevin godkjenner det |
| 3.1 PRD | [!] | FR-16 leveres ikke for egen CV i v1. Kravteksten i FR-16, FR-27 og SM-2 endres ikke. Avviket føres i §4.4, §7.2, §8, §11 og §12 |
| 3.2 Arkitektur | [x] | Ingen endring. Sperren per resultatdel er bygget og følger AD-4 |
| 3.3 UX | [N/A] | Ingen endring. Fanen vises bare for demoeksempelet, som i dag |
| 3.4 Andre artefakter | [!] | Spec-en for del B, `sprint-status.yaml`, `deferred-work.md`, `README.md` og kommentaren i `egenCvFlagg.ts`. Sondre oppdaterer `verifisering-sm-9.md` |
| 4.1 Direkte justering | Valgt sammen med 4.3 | Lite arbeid og lav risiko |
| 4.2 Tilbakerulling | Ikke valgt | Koden er testet, er av for egen CV, og deles delvis med 4.2 |
| 4.3 Gjennomgang av MVP | Valgt sammen med 4.1 | PRD §7.2 åpner for å kutte FR-16. FR-16 er ikke en del av kjernen |
| 4.4 Valgt vei | [x] | En hybrid av 4.1 og 4.3 |

### Forskjellen fra 3.2

| | 3.2 (brevet) | 4.1 (CV-forbedringene) |
|---|---|---|
| Kravet | FR-14 og FR-15, i kjernen | FR-16, kan kuttes etter PRD §7.2 |
| Videre arbeid | Story 5.4 | Ingen ny story i v1 |
| Epicen | Epic 3 ble `done` | Epic 4 forblir `in-progress` til 4.2 er ferdig |

### Konsekvenser for kode

Ingen endring i oppførselen. `CV_FOR_EGEN_CV` forblir `false`. Prompten fra runde 1 blir stående, fordi den er den siste som er målt. Den brukes bare av testsettet så lenge flagget er av.

## 3. Anbefalt vei

1. CV-forbedringene for egen CV er av i v1, og avviket dokumenteres i PRD-en og `epics.md` uten å endre kravteksten.
2. 4.1 settes til `done` med redusert omfang. Epic 4 forblir `in-progress`.
3. Ingen ny story. Feilen kan trolig ikke rettes med prompten alene, og FR-16 er ikke i kjernen. Skal en sterkere modell prøves senere, krever det en ny beslutning, et eget kostnadstak og det samme kriteriet.

- **Arbeid:** lite. Dokumentasjon og én kommentar.
- **Risiko:** lav. Ingen endring i oppførselen.
- **Forkastet:**
  - Runde 2: ca. 0,32 kr, kunne i verste fall passert 1,00 kr, og ville ikke løst nytteverdien.
  - Å endre kriteriet eller regne funn i *Hvorfor* som godkjent.
  - Å utvide 5.4 med CV-forbedringer. Rammene for 5.4 er signert og gjelder brevet.

## 4. Endringsforslagene

**Gjennomført 2026-12-03** (4.1–4.8 og 4.10). Teksten er som godkjent, med ett unntak: datoene for selve gjennomføringen er 2026-12-03, ikke 2026-12-02. Det gjelder `updated` og «Sist oppdatert» i PRD-en, «Closed» i `deferred-work.md` og overskriften «Avslutning» i spec-en. Beslutningsdatoen er fortsatt 2026-12-02. Sondres kontroll er også ført i `vurdering-4-1-cv.md` og kjøreboka.

### 4.1 Story 4.1 i `epics.md`: status etter correct-course

**Seksjon:** etter den siste AK-en i «Story 4.1: CV-forbedringer med belegg». AK-ene endres ikke.

**NYTT:**
```markdown
**Status etter correct-course (2026-12-02): `done` med redusert omfang.** Se `sprint-change-proposal-2026-12-02.md` og `vurdering-4-1-cv.md`.

| Akseptansekriterium | Status |
|---|---|
| AK 1: `cv.json` for demoeksempelet | Oppfylt (del A) |
| AK 2: `POST /api/generer/cv` kontrollerer grunnlaget og fjerner forslag uten gyldig belegg | Oppfylt. Egen CV avvises med `ugyldig_inndata` så lenge flagget er av |
| AK 3: Prompten avgrenser dataene og forbyr å legge til noe nytt | Oppfylt for prompten. Etter runde 1 er den strengere enn AK-en: et forslag kan bare flytte, samle, korte ned eller rydde. Modellen følger ikke alltid reglene (se AK 6) |
| AK 4 og 5: Fanen, forslagskortene, redigering, kopiering og ny generering | Oppfylt for demoeksempelet (del A). Fanen er skjult for egen CV |
| AK 6: Testsettet er utvidet med CV-forbedringene og kjørt tre ganger per testpar | Oppfylt for utvidelsen og kjøringen (`--del cv`, to målinger med 12 CV-kjøringer hver) |
| AK 6: Forslagene består CV-delen og punktet «Gjennomgående» i sjekklisten, uten forbudte påstander (SM-2) | **Ikke oppfylt.** Første måling: 10 funn i klasse A og 19 i klasse B. Runde 1: 0 i klasse A og 6 i klasse B, i 6 av 12 kjøringer |
| AK 6: Resultatet noteres i sesjonsloggen | Oppfylt |
| Brukerhistorien: forslag til egen CV | **Ikke levert i v1.** `CV_FOR_EGEN_CV` er `false`, og forslagene vises bare for demoeksempelet. I runde 1 var 36 av 46 forslag uten reell nytteverdi |
```

### 4.2 Epic 4 i `epics.md`

**a) Epic-listen, etter «FR som dekkes» for epic 4, og b) etter innledningen under «## Epic 4»:**
```markdown
**Avvik i v1 (correct-course 2026-12-02):** CV-forbedringene for egen CV er av (`CV_FOR_EGEN_CV = false`), fordi kriteriet for bestått ikke ble oppfylt i story 4.1 del B. De vises bare for demoeksempelet. FR-16 for egen CV er kuttet i v1 etter PRD §7.2.
```

**c) Dekningskartet**

GAMMELT: `FR-16: Epic 4 – CV-forbedringer`

NYTT: `FR-16: Epic 4 – CV-forbedringer (for egen CV i v1: av, kuttet etter PRD §7.2)`

### 4.3 PRD (`prd.md`)

Kravteksten i FR-16, FR-27 og SM-2 endres ikke.

**a) Frontmatter og statuslinjen:** `updated: 2026-12-02`, og «Sist oppdatert 2026-12-02 etter correct-course for CV-forbedringene (`sprint-change-proposal-2026-12-02.md`)». Resten av linjen beholdes.

**b) §4.4, etter punktene under FR-16:**
```markdown
> **Avvik i v1 (2026-12-02):** FR-16 er ikke oppfylt for egen CV. I story 4.1 del B ga begge de målte versjonene av prompten forslag med udokumenterte påstander (FR-27), så SM-2 er ikke oppfylt for CV-forbedringene. De vises derfor bare for demoeksempelet i v1 (`CV_FOR_EGEN_CV = false`). Kravet står uendret (`vurdering-4-1-cv.md`).
```

**c) §7.2, etter avviket for søknadsbrevet:**
```markdown
**Avvik i v1 (2026-12-02):** CV-forbedringene for egen CV (FR-16) er kuttet fra v1, fordi SM-2 ikke ble oppfylt. De finnes for demoeksempelet. FR-16 ble kuttet før FR-17 på grunn av måleresultatet, ikke på grunn av tid. FR-17 avgjøres etter målingen i story 4.2.
```

**d) §8, under SM-2, etter avviket for brevet:**
```markdown
  - **Avvik (2026-12-02):** Ikke oppfylt for CV-forbedringene med egen CV etter to målte versjoner av prompten (story 4.1 del B). CV-forbedringene er av for egen CV i v1.
```

**e) §11, etter punktet om søknadsbrevet:**
```markdown
- **FR-16 og SM-2 for CV-forbedringene (2026-12-02):** CV-forbedringene for egen CV er av i v1, og SM-2 er dokumentert som ikke oppfylt. Runde 1 ga færre funn (0 i klasse A og 6 i klasse B, mot 10 og 19), men 36 av 46 forslag var uten reell nytteverdi. Det gjøres ingen runde 2, og det er ingen ny story i v1. Besluttet av Kevin, med Sondres kontroll av `vurdering-4-1-cv.md`.
```

**f) §12, ny linje til slutt:**
```markdown
- **2026-12-02, correct-course for CV-forbedringene:** SM-2 ble ikke oppfylt i story 4.1 del B (to målinger). CV-forbedringene for egen CV er av i v1, og avviket står i §4.4, §7.2, §8 og §11. Kravteksten i FR-16, FR-27 og SM-2 er uendret.
```

### 4.4 Spec-en for 4.1 del B

- `status: 'in-review'` blir `status: 'done'`.
- Steg 7 blir `[x]`, med tillegget «gjort i måling 1–3. Kriteriet er ikke bestått».
- Steg 8 blir `[x]`, med tillegget «én av høyst to runder er brukt (måling 4). Kriteriet er ikke bestått, og runde 2 er valgt bort».
- Steg 9 blir `[x]`, med tillegget «ikke bestått: flagget er `false`, og correct-course er gjennomført. Den manuelle kontrollen med egen CV er ikke gjort, fordi den bare gjelder hvis kriteriet er bestått».
- Nytt avsnitt til slutt, «Avslutning (2026-12-02, redusert omfang)», med tabellen fra 4.1. Den frosne delen av spec-en endres ikke.

### 4.5 `sprint-status.yaml`

```diff
   epic-4: in-progress
-  4-1-cv-forbedringer-med-belegg: in-progress
+  # 4-1: done med redusert omfang, CV-forbedringene for egen CV er av i v1 (sprint-change-proposal-2026-12-02.md)
+  4-1-cv-forbedringer-med-belegg: done
   4-2-ats-forslag-som-ikke-oppfordrer-til-nokkelordstapping: in-progress
```
`last_updated` oppdateres. 4-2 røres ikke.

### 4.6 `deferred-work.md`

En statuslinje under punktet for 4.1 del B (`spec-4-1-cv-forbedringer-demo.md`):
```markdown
  status: Closed 2026-12-02 with reduced scope. The code was built and measured twice, but the pass criterion was not met (`vurdering-4-1-cv.md`). CV improvements stay off for own CV in v1 (`sprint-change-proposal-2026-12-02.md`).
```

### 4.7 `README.md`

**a) «Hva egen CV får i v1»**

GAMMELT:
```markdown
CV-forbedringene og ATS-forslagene er også av. Den første målingen av CV-forbedringene fant udokumenterte påstander, og de slås bare på hvis en ny måling består (story 4.1 og 4.2).
```
NYTT:
```markdown
CV-forbedringene er også av for egen CV, fordi to målinger fant udokumenterte påstander (story 4.1, se [vurderingen](_bmad-output/implementation-artifacts/vurdering-4-1-cv.md)). ATS-forslagene er av, og de slås bare på hvis målingen i story 4.2 består.
```

**b) Dokumenttabellen**, en ny rad etter endringsforslaget fra 2026-12-01:
```markdown
| [Endringsforslag 2026-12-02](_bmad-output/planning-artifacts/sprint-change-proposal-2026-12-02.md) | CV-forbedringene for egen CV tatt ut av v1 (SM-2) |
```

### 4.8 Kommentaren i `src/lib/kontrakt/egenCvFlagg.ts` (ingen endring i oppførselen)

GAMMELT:
```ts
// CV-forbedringer for egen CV. Settes til `true` bare når målingen i del B av story 4.1
// er bestått (kriteriet B i spec-en). Når flagget er av, avviser pipelinen egen CV med
// `ugyldig_inndata` før rate-limit, og fanen er skjult.
```
NYTT:
```ts
// CV-forbedringer for egen CV er av i v1 (correct-course 2026-12-02). Kriteriet B i spec-en
// ble ikke bestått i story 4.1 del B etter to målte versjoner av prompten. Settes til `true`
// bare etter en ny beslutning og en måling som består det samme kriteriet. Når flagget er
// av, avviser pipelinen egen CV med `ugyldig_inndata` før rate-limit, og fanen er skjult.
```
Bare CV-kommentaren endres. ATS-kommentaren og flaggene står som før.

### 4.9 `verifisering-sm-9.md` (Sondre)

Filen endres ikke her. Sondre har tatt inn tilbakemeldingene på alle de åtte radene i PR #69, som er flettet inn i grenen. Når PR-en for 4.1 er flettet, setter Sondre FR-16 til «kuttet for egen CV».

### 4.10 Sesjonsloggen

En oppføring om correct-course i `.logs/kevin-heggdal/988-…-story-4-1-del-b.md`, og punktet om 4.1 del B i `issues.md` flyttes til «Løst».

## 5. Overlevering

**Omfanget:** **Moderat.** MVP-en avgrenses, men det trengs ingen ny plan, arkitektur eller story.

| Hvem | Ansvar |
|---|---|
| Sondre | Kontrollerer `vurdering-4-1-cv.md`, og *Logs* og forbruket for måling 4. Oppdaterer `verifisering-sm-9.md` |
| Kevin (med Claude) | Godkjenner forslaget. Gjennomfører 4.1–4.8 og 4.10 på grenen `story-4.1-del-b-maaling`, kjører kontrollene og lager PR-en |
| Sondre | Går gjennom og fletter PR-en |

**Rekkefølgen:**
1. Sondre kontrollerer vurderingen, og Kevin godkjenner forslaget.
2. Punkt 4 gjennomføres på den samme grenen, så målingen og konsekvensen kommer i én PR.
3. Sondre fletter. Endrer kontrollen klassifiseringen, rettes tallene i forslaget først. Finner Sondre at kriteriet likevel er bestått, tas beslutningen opp på nytt.
4. Deretter måles ATS i story 4.2, etter egen godkjenning fra Kevin. Består ikke ATS, utvides dette forslaget med ATS i PR-en for 4.2 (Sondre er enig, ført 2026-12-03).

**Kriterier for at gjennomføringen er vellykket:**
- PRD-en, `epics.md`, spec-en, `sprint-status.yaml` og README stemmer med hverandre og med vurderingen.
- 4-1 står som `done`, og epic-4 og 4-2 som `in-progress`.
- Alle tre flaggene er `false`, og lint, typecheck, test og build er grønne.
- Kravtekstene og målekriteriene er uendret, og målingen står som ikke bestått.

## 6. Godkjenning

- [x] Sondre har kontrollert `vurdering-4-1-cv.md` og er enig i at alle de seks funnene er klasse B, i correct-course og i at 4.1 avsluttes i en egen PR (ført 2026-12-03, se punkt 10j i vurderingen).
- [x] Sondre har bekreftet *Logs* og forbruket for måling 4 (2026-12-02, ingen nye oppføringer og ca. 0,033 USD).
- [x] Kevin har godkjent endringsforslagene i punkt 4, også at det ikke opprettes en ny story (2026-12-02). De er gjennomført etter at de to punktene over ble bekreftet.

## 7. Utvidelse 2026-12-03: ATS-forslagene (story 4.2)

Kevin og Sondre avtalte på forhånd at forslaget skulle utvides her hvis ATS ikke besto (punkt 5, steg 4).

### 7.1 Hva som utløste utvidelsen

Story 4.2 skulle gi konkrete ATS-forslag uten nøkkelord som CV-en ikke har dekning for (FR-17, FR-27, SM-2). Del A (demoeksempelet og fanen) og koden i del B er levert. Én målerunde er kjørt med OpenAI `gpt-4.1-mini` og temperatur 0: 20 kall og 0,3329 kr, av taket på 1,50 kr.

| Kriteriet (uendret) | Resultat | |
|---|---|---|
| 1. Ingen funn i klasse A eller B | 6 A og 15 B i 36 forslag, i alle de 8 kjøringene som ga svar | **Ikke bestått** |
| 2. Ingen regresjon på sjekklisten | Tre punkter er brutt | **Ikke bestått** |
| 3. Under 1 kr per ATS-kjøring | Høyest 0,0166 kr | Bestått |
| 4. Innen 45 s, uten tidsavbrudd | ATS lengst 9,7 s | Bestått |
| 5. Par 3 får aldri «Tripletex» eller «Visma» | 0 treff i alle fire synlige felt, i 2 av 3 kjøringer. Den tredje feilet | Bestått for det som ble vist |

**Typiske funn:** «Windows og Linux» blir «Windows og Microsoft 365» (par 2, alle tre kjøringene), og «Utførte bokføringsrelaterte oppgaver» om kundehenvendelser (par 3). Filteret fjernet 0 forslag, fordi det tillater nøkkelord til krav som er Delvis oppfylt, slik FR-17 er skrevet.

**Begrensninger i målingen:**
- 5 av 13 ATS-kall ga `ugyldig_svar`: par 3 kjøring 1, par 4 kjøring 1–3 og robusthetskallet.
- **Bekreftet årsak i robusthetskallet:** ett forslag hadde tom tekst i *Forslag* og *Hvorfor*, og da avvises hele svaret.
- **Ukjent årsak i de fire andre:** råsvarene er ikke tatt vare på. Samme årsak er sannsynlig, men ikke bevist.
- **NFR-9 er ikke bekreftet for ATS,** fordi robusthetskallet ikke ga et gyldig svar.

**Beslutningen (Kevin 2026-12-03, Sondre er enig):** 4.2 avsluttes med redusert omfang, uten en ny promptrunde og uten en ny story. `ATS_FOR_EGEN_CV` står som `false` i v1. Målekriteriene endres ikke, og målingen fremstilles ikke som bestått.

### 7.2 Konsekvensanalyse

| Punkt i sjekklisten | Status | Funn |
|---|---|---|
| 1 Utløsende story og bevis | [x] | Story 4.2, `vurdering-4-2-ats.md`, seks filer i `testsett-rapporter/` og kjøreboka |
| 2 Epicene | [!] | 4-2 og epic 4 blir `done`. Ingen nye eller utdaterte epicer, og rekkefølgen er uendret |
| 2.3 Senere epicer | [!] | 5.1 måler bare gap-analysen for egen CV, så lenge 5.4 ikke har slått på brevet. 5.1 følger også opp at gap-analysen i par 4 satte «Selvstendig og ansvarsbevisst» til Oppfylt mot Delvis oppfylt i fasiten (SM-3) |
| 3.1 PRD | [!] | FR-17 leveres ikke for egen CV i v1. Avviket føres i §4.4, §7.2, §8, §11 og §12. Kravteksten endres ikke |
| 3.2 Arkitektur | [x] | Ingen endring |
| 3.3 UX | [N/A] | Ingen endring. Fanen vises bare for demoeksempelet, som i dag |
| 3.4 Andre artefakter | [!] | Spec-en for del B, `sprint-status.yaml`, `deferred-work.md`, `README.md` og kommentaren i `egenCvFlagg.ts` |
| 4 Valgt vei | [x] | Samme hybrid som for 4.1: direkte justering og avgrensning av MVP-en. PRD §7.2 åpner for å kutte FR-17 først |

**Kode:** ingen endring i oppførselen. Sondres arbeid i 5.2 (PR #72 og #73) påvirkes ikke, fordi kontrollene der er gjort med ATS av for egen CV.

**Forkastet:** en ny promptrunde. Runde 1 i 4.1 viste at en strengere prompt gir færre funn, men også at de fleste forslagene mister verdien. Å endre kriteriet er også forkastet.

### 7.3 Endringsforslagene (gjennomført 2026-12-03)

| Fil | Endring |
|---|---|
| `epics.md` | Avviket for ATS i epic-listen og under epic 4, dekningskartet for FR-17, og en statustabell etter den siste AK-en i story 4.2. AK-ene er uendret |
| `prd.md` | Statuslinjen og avviket i §4.4, §7.2, §8 (SM-2), §11 og §12. Kravteksten i FR-17, FR-27, NFR-9 og SM-2 er uendret |
| `spec-4-2-del-b-ats-forslag-med-spraakmodellen.md` | `in-review` blir `done`, og et avsnitt «Avslutning». Den frosne delen er uendret |
| `sprint-status.yaml` | 4-2 og epic-4 blir `done` |
| `deferred-work.md` | Bare en statuslinje for story 4.2 del B |
| `README.md` | «Hva egen CV får i v1» og dokumenttabellen |
| `src/lib/kontrakt/egenCvFlagg.ts` | Bare kommentaren til `ATS_FOR_EGEN_CV` |
| `vurdering-4-2-ats.md` og kjøreboka | Sondres kontroll, og to funn i par 3 endret fra B til A |

**Teksten i PRD §4.4, som er mønsteret for de andre:**
```markdown
> **Avvik i v1 (2026-12-03):** FR-17 er ikke oppfylt for egen CV. Målingen i story 4.2 del B ga forslag med udokumenterte påstander (FR-27), så SM-2 er ikke oppfylt for ATS-forslagene. NFR-9 er heller ikke bekreftet for ATS, fordi robusthetskallet ikke ga et gyldig svar. ATS-forslagene vises derfor bare for demoeksempelet i v1 (`ATS_FOR_EGEN_CV = false`). Kravet står uendret (`vurdering-4-2-ats.md`).
```

**README, «Hva egen CV får i v1»**

GAMMELT: `ATS-forslagene er av, og de slås bare på hvis målingen i story 4.2 består.`

NYTT: `Det samme gjelder ATS-forslagene (story 4.2, se [vurderingen](_bmad-output/implementation-artifacts/vurdering-4-2-ats.md)).`

### 7.4 Overlevering

**Omfanget:** **Moderat**, som for 4.1.

| Hvem | Ansvar |
|---|---|
| Kevin (med Claude) | Gjennomfører 7.3 på grenen `story-4.2-del-b-maaling`, kjører kontrollene og lager PR-en |
| Sondre | Går gjennom og fletter PR-en. Fører `ugyldig_svar` i `deferred-work.md`, med skillet mellom den bekreftede og den ukjente årsaken. Oppdaterer FR-17, FR-27 og NFR-3 i `verifisering-sm-9.md` etter flettingen |
| Kevin | Følger opp avviket i par 4 i story 5.1 (SM-3). 5.1 er ikke startet |

**Kriterier for at gjennomføringen er vellykket:**
- PRD-en, `epics.md`, spec-en, `sprint-status.yaml` og README stemmer med hverandre og med vurderingen.
- 4-2 og epic-4 står som `done`, og 5-1 og 5-4 som `backlog`.
- Alle tre flaggene er `false`, og lint, typecheck, test og build er grønne.
- Kravtekstene og målekriteriene er uendret, og målingen står som ikke bestått.

### 7.5 Godkjenning

- [x] Sondre har kontrollert `vurdering-4-2-ats.md`, *Logs* og forbruket (ført 2026-12-03, se punkt 10 i vurderingen).
- [x] Kevin har godkjent at correct-course gjennomføres med dette omfanget (2026-12-03).
- [x] Kevin har godkjent endringene og PR-teksten før push (2026-12-03).
