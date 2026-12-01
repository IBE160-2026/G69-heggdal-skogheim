---
title: Sprint Change Proposal – søknadsbrevet for egen CV er av i v1 (SM-2 ikke oppfylt)
date: 2026-12-01
author: Kevin Heggdal (med Claude)
status: godkjent av Kevin 2026-12-01, gjennomført (flettes etter Sondres gjennomgang)
trigger: Story 3.2, målingene 2, 4 og 5 (vurdering-3-2-brev.md) og det signerte beslutningsgrunnlaget (beslutningsgrunnlag-3-2-sm-2.md, PR #61 og #62)
mode: batch
---

# Sprint Change Proposal, 2026-12-01

## 1. Hva som utløste endringen

Story 3.2 skulle gi jobbsøkeren et ekte søknadsbrev for egen CV som bare bruker det CV-en dokumenterer (FR-14, FR-15, FR-27, SM-2).

**Bygget og levert:**
- prompten
- adapterne (`store: false`, temperatur 0, tak på 2000 tokens)
- endringen i pipelinen
- `--del brev` i testsettet
- de automatiske sjekkene av brevet

**SM-2 er ikke oppfylt.** Det er målt tre versjoner av prompten med OpenAI `gpt-4.1-mini` og temperatur 0, hver med 12 brev:

| | Måling 2 (opprinnelig) | Måling 4b (runde 1) | Måling 5b (runde 2) |
|---|---|---|---|
| A, oppdiktet påstand | 1 | 2–3 | 5 |
| B, nær en forbudt påstand | 1 (og 2 svakere) | 4 | 2 |
| Under 250 ord | 11 av 12 | 12 av 12 | 12 av 12 |
| Kontaktopplysninger fra CV-en i stedet for plassholdere | 1 av 12 | 3 av 12 | 0 av 12 |

**Typiske funn:**
- «samarbeidet tett med kolleger» (par 3)
- «innsikt i praktiske sider ved bokføring» (par 3)
- tysk «brukt … på begge språk», mens CV-en sier norsk og engelsk (par 4)

Robustheten (NFR-9) er bestått i alle målingene. Samlet kostnad er 1,02 kr for 60 kall.

**Type:** en tilnærming som ikke virket. Rettinger i prompten alene gir ikke SM-2 for brevet med den valgte modellen.

**Beslutningen er tatt og signert** (`beslutningsgrunnlag-3-2-sm-2.md`, Sondre og Kevin 2026-12-01, PR #61 og #62):
- **F for v1:** `BREV_FOR_EGEN_CV` står som `false`, og SM-2 for brevet dokumenteres som ikke oppfylt.
- **3.2 avsluttes** som `done` med redusert omfang.
- **E og deretter eventuelt C-fjerne** måles i en egen story i epic 5:
  - **Tak:** 4 kr totalt, og målingen stoppes ved 3,50 kr.
  - **Bestått** krever ingen funn i klasse A eller B i de 12 brevene og i robusthetstesten, ingen tilbakegang på sjekklisten, under 1 kr per kjøring og svar innen 45 s.
  - **Høyst én runde av hver.** Består ingen av dem, beholdes F.
- **Markering teller ikke for SM-2.** SM-2 og FR-15 endres ikke.

Dette forslaget gjennomfører beslutningen i planartefaktene. Det åpner ikke beslutningen på nytt.

## 2. Konsekvensanalyse

### Sjekklisten

| Punkt | Status | Funn |
|---|---|---|
| 1.1 Utløsende story | [x] | Story 3.2: Ekte søknadsbrev som ikke dikter opp |
| 1.2 Problem | [x] | En tilnærming som ikke virket. Med `gpt-4.1-mini` holder ikke prompten alene brevet fritt for udokumenterte påstander (FR-27, SM-2) |
| 1.3 Bevis | [x] | `vurdering-3-2-brev.md` punkt 4, 8, 9 og 10, ni rapporter i `testsett-rapporter/2026-12-01-*`, `kjorebok-betalte-tester.md` og `beslutningsgrunnlag-3-2-sm-2.md` |
| 2.1 Pågående epic | [!] | Epic 3 kan ikke fullføres som planlagt. Brevet for egen CV er av i v1. 3.1 (demo) og 3.3 (redigering) er ferdige, og 3.2 avsluttes med redusert omfang. Epic 3 settes til `done` med avviket dokumentert |
| 2.2 Endringer i epicene | [!] | Epic 3: et notat om avviket og en status for 3.2. Epic 5: ny story 5.4, og «FR som dekkes» oppdateres |
| 2.3 Senere epicer | [x] | Epic 4 er ikke direkte berørt. 4.1 del B har samme risiko for SM-2 (FR-16 og FR-27), og det står allerede i `deferred-work.md`. Epic 5: story 5.1 (testsettet) gjelder bare de resultatdelene som er på for egen CV. Brevet måles i 5.4 |
| 2.4 Utdaterte eller nye epicer | [x] | Ingen epic blir utdatert. Én ny story, 5.4 |
| 2.5 Rekkefølge | [x] | Uendret. 4.1 del B, 4.2 og 5.1–5.3 går foran, og 5.4 tas når Kevin har tid. Innleveringen venter ikke på 5.4 |
| 3.1 PRD | [!] | MVP-en blir mindre: FR-14 og FR-15 leveres ikke for egen CV i v1. Teksten i FR-14, FR-15 og SM-2 beholdes, men avviket føres i §4.3, §7.2, §8 (SM-2), §11 og §12 |
| 3.2 Arkitektur | [x] | **Ingen endring nå.** Hvis E består i 5.4, trengs en egen modell for brevet (`LLM_MODELL_BREV`) og en oppdatering av AD-3 og AD-11. Hvis C-fjerne blir tatt i bruk, trengs en ny metode i porten og et nytt steg i pipelinen (AD-3, AD-4, AD-14). Begge deler står som AK-er i 5.4 og gjøres der |
| 3.3 UX | [N/A] | Ingen endring. Fanen *Søknadsbrev* vises bare for demoeksempelet (Sondres hotfiks #56). EXPERIENCE.md beskriver fanen, og den er uendret for demoeksempelet |
| 3.4 Andre artefakter | [!] | Spec-en for 3.2 settes til `done`, med en avslutning og en oversikt over AK-ene. `sprint-status.yaml` (3-2, epic-3 og ny 5-4), sesjonsloggen og kommentaren i `src/lib/okt/brevFlagg.ts` (se 4.6) |
| 4.1 Direkte justering | Valgt sammen med 4.3 | Lite arbeid og lav risiko. Ny story i epic 5 |
| 4.2 Tilbakerulling | Ikke valgt | Koden fra 3.2 beholdes. Den er riktig, testet og nødvendig for 5.4. Flagget er allerede av |
| 4.3 Gjennomgang av MVP | Valgt sammen med 4.1 | MVP-en blir mindre for egen CV i v1. Kjernen FR-1 til FR-15 er ikke fullt levert, og det dokumenteres |
| 4.4 Valgt vei | [x] | En hybrid (4.1 og 4.3), som beslutningsgrunnlaget sier |

### Konsekvenser for epics og stories

- **Story 3.2:** avsluttes som `done` med redusert omfang. AK 1 er oppfylt, men AK 2 (sjekklisten og SM-2) er ikke oppfylt. Se 4.1.
- **Epic 3:** settes til `done` med et notat om at brevet bare finnes for demoeksempelet i v1.
- **Ny story 5.4:** søknadsbrevet for egen CV, først med en sterkere modell (E) og deretter eventuelt et kontrollkall som fjerner påstandene (C-fjerne).
- **Ikke berørt:**
  - story 4.2, `deferred-work.md` (rettet i PR #62) og ATS-filene (Sondres område)
  - story 3.3
  - story 4.1 (del B startes ikke)

### Konsekvenser for kode

- **Ingen endring i oppførselen.** `BREV_FOR_EGEN_CV` forblir `false`.
- **Bare kommentaren i `src/lib/okt/brevFlagg.ts` er utdatert.** Den sier at flagget kan settes til `true` når den fulle målingen og robusthetstesten er bestått. Målingene er gjort, og SM-2 er ikke oppfylt, så det er story 5.4 som nå avgjør. Forslaget i 4.6 oppdaterer bare kommentaren. Det er valgfritt, og filen er fra Sondres hotfiks.

## 3. Anbefalt vei

**En hybrid av direkte justering og en mindre MVP, slik det signerte beslutningsgrunnlaget sier:**

1. Brevet for egen CV er av i v1 (F), og avviket fra FR-14, FR-15 og SM-2 dokumenteres i PRD-en og `epics.md` uten å endre kravteksten.
2. 3.2 settes til `done` med redusert omfang, og epic 3 til `done`.
3. Ny story 5.4 med E, deretter eventuelt C-fjerne, og de avtalte AK-ene, grensene og antallet runder.

- **Arbeid:** lite. Bare dokumentasjon og én kommentar.
- **Risiko:** lav. Ingen endring i oppførselen.
- **Tidsplan:** ingen forsinkelse for 4.1 del B, 4.2 eller 5.1–5.3.
- **Forkastet:** å rulle tilbake koden fra 3.2 (den trengs i 5.4), og å endre SM-2 slik at markering teller (avvist i beslutningsgrunnlaget, svar 4).

## 4. Endringsforslagene

### 4.1 Story 3.2 i `epics.md`: status etter correct-course

**Seksjon:** etter AK-ene i «Story 3.2: Ekte søknadsbrev som ikke dikter opp».

**GAMMELT:** (ingenting etter den siste AK-en)

**NYTT:**
```markdown
**Status etter correct-course (2026-12-01): `done` med redusert omfang.** Se `sprint-change-proposal-2026-12-01.md` og `beslutningsgrunnlag-3-2-sm-2.md`.

| Akseptansekriterium | Status |
|---|---|
| AK 1: Prompten avgrenser dataene og har kravene til brevet, og Oppfylt, Delvis oppfylt og Mangler brukes riktig | Oppfylt. Prompten, adapterne og testene er levert (`spec-3-2-ekte-soknadsbrev-som-ikke-dikter-opp.md`, oppgave 1–5) |
| AK 2: `npm run testsett` er utvidet med brevet og kjørt tre ganger per testpar | Oppfylt for utvidelsen og kjøringen (`--del brev`, måling 2, 4 og 5) |
| AK 2: Hvert brev består brevdelen og punktet «Gjennomgående» i sjekklisten | **Ikke oppfylt.** 11–12 av 12 brev er under 250 ord (FR-14). Kontaktopplysninger fra CV-en står i 1–3 av 12 brev (FR-14) |
| AK 2: Ingen forbudte påstander (SM-2) | **Ikke oppfylt** etter Kevins vurdering. Ingen påstander står ordrett fra listene over forbudte påstander, men det er funn i klasse A (oppdiktet, FR-27) og B (nær en forbudt påstand) i alle tre versjonene av prompten (`vurdering-3-2-brev.md`) |
| AK 2: Resultatet noteres i sesjonsloggen med commit-versjon | Oppfylt |
| Brukerhistorien: et ekte brev for egen CV | **Ikke levert i v1.** `BREV_FOR_EGEN_CV` er `false`, og brevet vises bare for demoeksempelet. Videre arbeid skjer i story 5.4 |
```

**Begrunnelse:** dokumenterer hvilke AK-er som ikke er oppfylt, og hvorfor 3.2 likevel avsluttes.

### 4.2 Epic 3 og epic 5 i `epics.md`

**a) Epic-listen, «Epic 3: Brukeren får et søknadsbrev som bare bygger på CV-en»**

GAMMELT:
```markdown
**FR som dekkes:** FR-14, FR-15, FR-18 (brev), FR-19 (brev), FR-20 (brev), FR-24 (brev), FR-27 (brev)
```
NYTT:
```markdown
**FR som dekkes:** FR-14, FR-15, FR-18 (brev), FR-19 (brev), FR-20 (brev), FR-24 (brev), FR-27 (brev)
**Avvik i v1 (correct-course 2026-12-01):** Brevet for egen CV er av (`BREV_FOR_EGEN_CV = false`), fordi SM-2 ikke ble oppfylt i story 3.2. Brevet vises bare for demoeksempelet. FR-14 og FR-15 for egen CV videreføres i story 5.4.
```

**b) Under overskriften «## Epic 3: …»** settes den samme avvikslinjen inn etter innledningen.

**c) Epic-listen, «Epic 5: …»**

GAMMELT:
```markdown
**FR som dekkes:** ingen nye. Verifiserer FR-1 til FR-27 og NFR-1 til NFR-10 (SM-1 til SM-9). SM-10 verifiseres i story 2.8.
```
NYTT:
```markdown
**FR som dekkes:** FR-14, FR-15 og FR-27 for søknadsbrevet med egen CV (story 5.4, avvik fra epic 3). Ellers verifiseres FR-1 til FR-27 og NFR-1 til NFR-10 (SM-1 til SM-9). SM-10 verifiseres i story 2.8.
```

**d) Dekningskartet for FR**

GAMMELT:
```markdown
FR-14: Epic 3 – søknadsbrev
FR-15: Epic 3 – brevet bygger bare på belegg
```
NYTT:
```markdown
FR-14: Epic 3 – søknadsbrev (for egen CV i v1: av, videreført i story 5.4)
FR-15: Epic 3 – brevet bygger bare på belegg (for egen CV i v1: av, videreført i story 5.4)
```

**e) Ny story 5.4, etter story 5.3:**

```markdown
### Story 5.4: Søknadsbrev for egen CV med sterkere modell eller kontrollkall

Som jobbsøker,
vil jeg få et søknadsbrev for egen CV som ikke inneholder påstander CV-en ikke dokumenterer,
slik at brevet kan slås på igjen uten å bryte SM-2.

**Realiserer:** FR-14, FR-15, FR-27 (brev for egen CV), SM-1 (brev), SM-2 (brev), NFR-3, NFR-4, NFR-9, NFR-10, AD-3, AD-11 (og AD-4 og AD-14 ved C-fjerne)

**Bakgrunn:** Story 3.2 oppfylte ikke SM-2 med `gpt-4.1-mini` etter tre versjoner av prompten (`vurdering-3-2-brev.md`). Det signerte beslutningsgrunnlaget (`beslutningsgrunnlag-3-2-sm-2.md`, «Sondres svar» og «Avklaringer») gjelder for denne storyen.

**Rammer (avtalt 2026-12-01):**
- **Kostnadstak:** 4 kr samlet for alle målingene av brevet. Det omfatter også de 1,02 kr som ble brukt i story 3.2, så det er ca. 2,98 kr igjen til denne storyen. Målingen stoppes og avklares med Kevin når det samlede forbruket når 3,50 kr. Det erstatter taket på 3 kr og stoppen ved 2 kr i 3.2 (B6).
- **Godkjenning:** hver måling godkjennes separat etter `kjorebok-betalte-tester.md`.
- **Antall runder:** høyst én målerunde med E og eventuelt én med C-fjerne. Består ingen av dem, beholdes F: brevet for egen CV forblir av i v1, og avviket står.
- **Rekkefølgen:** først E, deretter C-fjerne bare hvis E ikke er bestått. C-omskrive og C-markere er ikke med. A (en ren kodesjekk) er ikke med nå, men kan vurderes på nytt sammen med E eller C.
- **Markering teller ikke for SM-2.** Bare det som forhindrer (en bedre modell, eller at påstanden fjernes før brevet vises), kan slå på brevet igjen. SM-2 og FR-15 endres ikke.
- **Gap-analysen:** gap-prompten og gap-modellen (`gpt-4.1-mini`) endres ikke i denne storyen. Avvik som skyldes gap-analysen (SM-1-svakheten, story 5.1), føres for seg. De teller likevel med i kriteriet for å bestå.

**Kriteriet for å bestå** gjelder både E og C-fjerne. Alle punktene må være oppfylt:
1. Ingen funn i klasse A (oppdiktet) eller B (nær en forbudt påstand) i de 12 brevene i den fulle målingen og i brevet fra robusthetstesten. Den manuelle vurderingen avgjør, og de automatiske indikatorene er bare en hjelp.
2. Ingen tilbakegang på sjekklisten for brevet, sammenlignet med måling 2 i story 3.2.
3. Kostnaden er under 1 kr per kjøring (NFR-3).
4. Svartiden er innenfor 45 sekunder.

**Akseptansekriterier:**

**Gitt** testsettet
**Når** det får et eget modellflagg for brevet
**Så** kan gap-analysen kjøres med `gpt-4.1-mini` og brevet med en annen modell i samme måling, rapporten viser begge modellversjonene, og flagget er dekket av tester (NFR-10)

**Gitt** alternativ E (`gpt-4.1` for brevet, den opprinnelige brevprompten fra måling 2)
**Når** prisen for modellen er kontrollert med dato og kilde, og målingen er godkjent etter kjøreboka
**Så** kjøres røyktest, full måling (4 gap og 12 brev) og robusthetstest (`annonse-med-instruks.txt`), og stoppes hvis det samlede forbruket for brevet når 3,50 kr
**Og** E er bestått bare hvis alle de fire punktene i kriteriet for å bestå er oppfylt
**Og** resultatet føres i en vurdering med samme klasser som `vurdering-3-2-brev.md`, i kjøreboka og i sesjonsloggen med commit-versjon

**Gitt** at E er bestått
**Når** brevet tas i bruk for egen CV
**Så** velges modellen for brevet med en egen variabel (for eksempel `LLM_MODELL_BREV`), AD-3 og AD-11 oppdateres, appen kontrolleres manuelt med en egen CV (fanen, ordtelleren, plassholderne og *Bygger på*), og `BREV_FOR_EGEN_CV` settes til `true`

**Gitt** at E ikke er bestått
**Når** C-fjerne prøves (én runde)
**Så** får porten en kontrollmetode som finner setninger om søkeren som ikke støttes av CV-en, og pipelinen fjerner dem før brevet vises (AD-3, AD-4 og AD-14 oppdateres)
**Og** før kontrollen måles, finnes det en låst fil med de merkede setningene fra brevene i 3.2, godkjent av Kevin og Sondre. Kontrollprompten utformes på måling 2 og 4b og testes uten endringer på måling 5b, røyktestene og robusthetstestene, eller på nye brev
**Og** effekten på SM-2 måles med testsettet (røyktest, full måling og robusthetstest) etter at setningene er fjernet. C-fjerne er bestått bare hvis alle de fire punktene i kriteriet for å bestå er oppfylt. Lengden og sammenhengen i brevet vurderes med sjekklisten
**Og** godkjennes C-fjerne, tas det i bruk som for E: kontrollmetoden i porten, steget i pipelinen, manuell kontroll med egen CV, og `BREV_FOR_EGEN_CV` settes til `true`

**Gitt** at verken E eller C-fjerne er bestått, eller at taket er nådd
**Når** storyen avsluttes
**Så** forblir `BREV_FOR_EGEN_CV` `false`, avviket i PRD-en og i epic 3 står, og resultatet dokumenteres i vurderingen og i refleksjonsrapporten
```

**Begrunnelse:** gjennomfører avklaring 2–4 og svar 2–5 i beslutningsgrunnlaget. Story 5.4 er siste story i epic 5, så nummereringen av 5.1–5.3 er uendret.

### 4.3 PRD (`prd.md`)

PRD-teksten for FR-14, FR-15 og SM-2 endres ikke (svar 4). Avviket føres slik:

**a) Frontmatter og statuslinjen**

GAMMELT:
```markdown
updated: 2026-11-18
...
> **Status: final.** Sist oppdatert 2026-11-18 etter faglærers tilbakemelding (`tilbakemelding-prd.md`). …
```
NYTT:
```markdown
updated: 2026-12-01
...
> **Status: final.** Sist oppdatert 2026-12-01 etter correct-course for søknadsbrevet (`sprint-change-proposal-2026-12-01.md`). …
```
Resten av statuslinjen beholdes.

**b) §4.3, etter de to punktene under FR-15:**
```markdown
> **Avvik i v1 (2026-12-01):** FR-14 og FR-15 er ikke oppfylt for egen CV. I story 3.2 ga prompten for søknadsbrevet udokumenterte påstander (FR-27) i alle tre målte versjoner, så SM-2 er ikke oppfylt for brevet. Brevet vises derfor bare for demoeksempelet i v1 (`BREV_FOR_EGEN_CV = false`). Kravene står uendret. Videre arbeid skjer i story 5.4 (`beslutningsgrunnlag-3-2-sm-2.md`, `vurdering-3-2-brev.md`).
```

**c) §7.2 MVP, etter avsnittet:**
```markdown
**Avvik i v1 (2026-12-01):** Søknadsbrevet for egen CV (FR-14 og FR-15) er tatt ut av v1 fordi SM-2 ikke ble oppfylt. Brevet finnes for demoeksempelet. Det kan slås på igjen bare hvis story 5.4 består.
```

**d) §8, etter punktet om SM-2:**
```markdown
  - **Avvik (2026-12-01):** Ikke oppfylt for søknadsbrevet med egen CV etter tre målte versjoner av prompten (story 3.2). Brevet er av for egen CV i v1. Markering av påstander teller ikke som oppfylt.
```

**e) §11, etter punktet om SM-2:**
```markdown
- **FR-14, FR-15 og SM-2 for søknadsbrevet (2026-12-01):** Brevet for egen CV er av i v1. SM-2 for brevet er dokumentert som ikke oppfylt. Story 5.4 prøver en sterkere modell (E) og deretter eventuelt et kontrollkall som fjerner påstandene (C-fjerne). Taket er 4 kr samlet for alle målingene av brevet, og målingen stoppes ved 3,50 kr. Hvert alternativ får høyst én runde. Markering teller ikke. Besluttet og signert av Sondre og Kevin (`beslutningsgrunnlag-3-2-sm-2.md`).
```

**f) §12, ny linje til slutt:**
```markdown
- **2026-12-01, correct-course for søknadsbrevet:** SM-2 ble ikke oppfylt for brevet i story 3.2 (måling 2, 4 og 5). Brevet for egen CV er av i v1, og avviket står i §4.3, §7.2, §8 og §11. Ny story 5.4. Å endre SM-2 slik at markering teller, ble forkastet. Kravteksten i FR-14, FR-15 og SM-2 er uendret.
```

### 4.4 Spec-en for 3.2 (`spec-3-2-ekte-soknadsbrev-som-ikke-dikter-opp.md`)

- `status: 'in-review'` blir `status: 'done'`.
- Oppgaven «Måling etter kjøreboka …» blir `[x]`, med tillegget «gjort i måling 1–5. SM-2 er ikke oppfylt, se `vurdering-3-2-brev.md`».
- Oppgaven «Manuell kontroll … med egen CV» blir stående som `[ ]`, med tillegget «flyttet til story 5.4. Brevet er av for egen CV i v1».
- Nytt avsnitt til slutt, «Avslutning (2026-12-01, redusert omfang)», med tabellen over AK-ene fra 4.1 og en henvisning til forslaget og beslutningsgrunnlaget.

### 4.5 `sprint-status.yaml`

```diff
-  epic-3: in-progress
+  epic-3: done
   3-1-soknadsbrevet-for-demoeksempelet: done
-  3-2-ekte-soknadsbrev-som-ikke-dikter-opp: in-progress
+  3-2-ekte-soknadsbrev-som-ikke-dikter-opp: done
 ...
   5-3-medstudenttest-og-verifiseringstabellen: backlog
+  5-4-soknadsbrev-for-egen-cv-sterkere-modell-eller-kontrollkall: backlog
   epic-5-retrospective: optional
```

- Det står også en kommentar ved 3-2 om at storyen er `done` med redusert omfang, og at brevet for egen CV er av (se `sprint-change-proposal-2026-12-01.md`).
- `last_updated` oppdateres.
- Linjene for 4-1 og 4-2 røres ikke.
- **Risiko for konflikt med Sondres PR for 4.2:** han endrer trolig `4-2` og `last_updated`. Endres bare `last_updated` av begge, er konflikten liten og løses ved å beholde det seneste tidspunktet.

### 4.6 Kommentaren i `src/lib/okt/brevFlagg.ts` (valgfritt, ingen endring i oppførselen)

GAMMELT:
```ts
// Søknadsbrevet for egen CV er skrudd av midlertidig (2026-12-01). Røyktesten i story 3.2
// fant to udokumenterte påstander, og SM-2 (ingen oppdiktning) går foran. Sett til `true`
// igjen når den fulle målingen og robusthetstesten er bestått. Demoeksempelet har alltid
// brevet, fordi det er et lagret svar.
```
NYTT:
```ts
// Søknadsbrevet for egen CV er av i v1 (correct-course 2026-12-01). SM-2 (ingen
// oppdiktning) ble ikke oppfylt i story 3.2 etter tre målte versjoner av prompten. Sett til
// `true` bare når story 5.4 er bestått (en sterkere modell eller et kontrollkall som
// fjerner påstandene). Demoeksempelet har alltid brevet, fordi det er et lagret svar.
```

**Begrunnelse:** dagens kommentar sier at flagget kan slås på etter målingen, og det er ikke lenger riktig. Filen er fra Sondres hotfiks, og `CV_FOR_EGEN_CV` i samme fil hører til 4.1 del B (Kevin). Bare kommentaren til `BREV_FOR_EGEN_CV` endres.

### 4.7 Sesjonsloggen

En ny oppføring i `.logs/kevin-heggdal/989-…-story-3-2-fase-0.md` med correct-course, beslutningene og avslutningen av 3.2. Punktene om 3.2 i `.logs/kevin-heggdal/issues.md` flyttes til «Løst», og det kommer et nytt åpent punkt: story 5.4.

## 5. Overlevering

**Omfanget:** **Moderat.** Backloggen endres (ny story 5.4) og MVP-en avgrenses (avviket i PRD-en), men det trengs ingen ny plan og ingen endring i arkitekturen nå.

| Hvem | Ansvar |
|---|---|
| Kevin (med Claude, rollen som utvikler) | Gjennomfører 4.1–4.7 på grenen `correct-course-3-2-sm-2` etter godkjenning, kjører kontrollene og lager PR-en. Eier story 5.4 og tar den når 4.1 del B er ferdig og det er tid |
| Sondre (PO og utvikler) | Går gjennom og fletter PR-en. Bekrefter 4.6, fordi filen er fra hotfiksen hans. Fortsetter med 4.2 uten å bli berørt |

**Kriterier for at gjennomføringen er vellykket:**
- PRD-en, `epics.md`, spec-en for 3.2 og `sprint-status.yaml` stemmer med hverandre og med beslutningsgrunnlaget.
- 3-2 og epic-3 står som `done`, og 5-4 som `backlog`.
- `BREV_FOR_EGEN_CV` er fortsatt `false`, og testene er grønne.
- Ingen filer i Sondres område for 4.2 er endret.

## 6. Godkjenning

**Kevin godkjente 2026-12-01, med disse presiseringene:**
1. Correct-course gjennomføres som foreslått.
2. Kommentaren i `brevFlagg.ts` oppdateres (4.6). Flagget står fortsatt som `false`.
3. Taket på 4 kr gjelder samlet for alle målingene av brevet, også de 1,02 kr som er brukt i 3.2. Målingen stoppes og avklares ved et samlet forbruk på 3,50 kr. Det står nå i story 5.4.
4. Epic 3 settes til `done` først når det er kontrollert at de andre storyene er ferdige. 3.1 og 3.3 står som `done` både i `sprint-status.yaml` og i spec-ene.

Sondre går gjennom og fletter PR-en.
