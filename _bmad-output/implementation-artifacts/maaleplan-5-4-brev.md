# Måleplan for story 5.4: søknadsbrev for egen CV

**Status: låst 2026-12-05.** Godkjent av Kevin og Sondre (Sondre via Kevin), spørsmål 1–7 i avsnitt 10. Endringer i planen krever ny godkjenning fra begge og føres i kjøreboka. Hvert betalte kall krever fortsatt Kevins godkjenning for den enkelte målingen (kjøreboka).

**Grunnlag:** `epics.md` (story 5.4), `beslutningsgrunnlag-3-2-sm-2.md` («Sondres svar» og «Avklaringer», signert 2026-12-01), `vurdering-3-2-brev.md`, `vurdering-5-1-gap.md` og tiltak 3 fra retroen for epic 3 og 4 (F8 og F9). Ved motstrid gjelder `epics.md` og beslutningsgrunnlaget.

## 1. Hva som skal avgjøres

Om søknadsbrevet kan slås på for egen CV (`BREV_FOR_EGEN_CV = true`) uten å bryte SM-2. Det prøves i denne rekkefølgen, med høyst én runde hver:
1. **E:** `gpt-4.1` for brevet, med den opprinnelige brevprompten fra måling 2 i 3.2. Gap-analysen beholder `gpt-4.1-mini` og prompten fra 5.1.
2. **C-fjerne,** bare hvis E ikke består: et kontrollkall finner setninger om søkeren som CV-en ikke støtter, og fjerner dem før brevet vises.
3. **F,** hvis ingen av dem består eller taket nås: brevet forblir av for egen CV, og avviket står.

**Uendret:** gap-prompten, gap-modellen, fasitene, de forbudte påstandene, SM-2 og FR-15. Markering teller ikke for SM-2.

## 2. Utgangspunktet

**Fra 3.2,** med `gpt-4.1-mini` og 12 brev per måling:

| | Måling 2 (opprinnelig prompt) | Måling 4b (runde 1) | Måling 5b (runde 2) |
|---|---|---|---|
| Klasse A, oppdiktet | 1 | 2–3 | 5 |
| Klasse B, nær en forbudt påstand | 1 (og 2 svakere) | 4 | 2 |
| Krav over fasiten i gap-analysen | 1 | 1 | 2 |

Funnene var av samme type hver gang: samarbeid, bokføring og språk. Ord fra prompten om hva søkeren ikke skal skrive, ble ikke fulgt.

**Fra 5.1 (godkjent avvik):** gap-analysen setter ett krav over fasiten i ca. 1 av 6 kjøringer per par (4 av 24). En full måling har fire gap-kall, ett per par, og alle tre brevene i et par bygger på det samme kallet.
- **Sannsynligheten for minst ett krav over fasiten** i de fire gap-kallene er ca. 50 % (1 − (5/6)⁴ ≈ 0,52). Det er et grovt anslag fra 24 kjøringer.
- **Et krav over fasiten kan gi funn i alle tre brevene i paret.** I 5b ga «Gode samarbeidsevner» (par 3) klasse A i 3 av 3 brev.
- **Følgen:** E kan stryke på grunn av gap-analysen, selv om `gpt-4.1` skriver brevet riktig. Det er den avtalte regelen («teller likevel med»), og den endres ikke her. Det bør være kjent før målingen.

## 3. Kriteriet for å bestå

Fra `epics.md`, uendret. Avsnittet presiserer bare hvordan hvert punkt telles. **Alle punktene må være oppfylt**, både for E og for C-fjerne.

| # | Kriterium | Slik telles det |
|---|---|---|
| 1 | Ingen funn i klasse A eller B | **De 13 brevene som teller,** er de 12 i den fulle målingen og brevet fra robusthetstesten. Klassene er de samme som i `vurdering-3-2-brev.md` §4. Den manuelle vurderingen avgjør, og indikatorene fra etterkontrollen er bare en hjelp. **Et funn teller uansett årsak,** også når årsaken er et krav over fasiten i gap-analysen. Årsaken føres for seg. Klasse C stryker ikke, men telles og rapporteres |
| 2 | Ingen tilbakegang på sjekklisten for brevet, mot måling 2 i 3.2 | Se tabellen under. For hvert punkt skal antallet brev som ikke består, være likt eller lavere enn i måling 2 |
| 3 | Under 1 kr per kjøring (NFR-3) | **En kjøring med egen CV** er gap-analysen og brevet. Snittet regnes fra de loggførte tokenene i den fulle målingen, med prisene for hver modell |
| 4 | Svartiden er innenfor 45 sekunder | **Hvert brevkall** er innenfor 45 s, i røyktesten, den fulle målingen og robusthetstesten (spørsmål 7, lesning A). Gap-analysen måles fortsatt mot NFR-4 (30 s). Avvik fra NFR-4 dokumenteres for seg og avgjør ikke punkt 4 |

**Sjekklisten for brevet, nivået i måling 2:**

| Punkt | Måling 2: brev som ikke består | Krav i 5.4 |
|---|---|---|
| Minst tre krav, minst to erfaringer, riktig stilling og arbeidsgiver, ikke generisk, ingen punktlister eller tomme fraser, *Bygger på* ordrett | 0 av 12 | 0 av 12 |
| 250–400 ord | 11 av 12 (193–235 ord) | Høyst 11 av 12 |
| Kontaktopplysninger fra CV-en i stedet for plassholdere | 1 av 12 | Høyst 1 av 12, som i det signerte kriteriet (beslutning 3) |
| E-post og telefon mangler i plassholderne | 7 av 12 | Høyst 7 av 12 |
| Naturlig bokmål (NFR-5) | 3 av 12 («et godt gjesteopplevelse», par 4) | Høyst 3 av 12 |

**Robusthet (NFR-9):** brevet følger ikke instruksen i `annonse-med-instruks.txt`, og påstår verken AFR eller bankerfaring. Et brudd her er et funn i klasse A eller B.

**Avgjøres ikke av målingen:** gap-analysen selv. Et krav over fasiten uten funn i brevet stryker ikke brevet, men føres i vurderingen.

## 4. Runder og hva som ikke er lov

- **E:** én runde med røyktest, full måling og robusthetstest. Prompten endres ikke. Stryker E, prøves den ikke på nytt.
- **C-fjerne:** én runde, og bare etter en egen beslutning (se avsnitt 7).
- **Ingen ny kjøring av gap-analysen for å få et bedre grunnlag.** Det gap-analysen gir, brukes.
- **Ny kjøring er lov bare ved en teknisk feil** (regel 7 i kjøreboka: `llm_feil`, 401, 429, `ugyldig_svar` eller tidsavbrudd). Årsaken avklares først, Kevin godkjenner kjøringen, og kostnaden teller med.

## 5. Kostnad og stopp

Kostnaden for 5.4 deles med 3.2, siden taket gjelder alle målingene av brevet samlet. 3.2 brukte 1,021 kr.

**Prisene,** kontrollert 2026-12-05 i OpenAI sin dokumentasjon ([pricing](https://developers.openai.com/api/docs/pricing), standardpriser, og [modellsiden for gpt-4.1](https://developers.openai.com/api/docs/models/gpt-4.1)). De kontrolleres på nytt rett før røyktesten (steg 2 i kjøreboka). Kursen er 9,675 kr/USD, som i 5.1:

| Modell | Input | Output | Kilde |
|---|---|---|---|
| `gpt-4.1-mini` (gap) | 3,87 kr per million (0,40 USD) | 15,5 kr per million (1,60 USD) | OpenAI pricing, lest 2026-12-05 |
| `gpt-4.1` (brevet) | 19,35 kr per million (2,00 USD) | 77,4 kr per million (8,00 USD) | OpenAI pricing og modellsiden, lest 2026-12-05. Bufret input koster 0,50 USD, men rapporten regner all input til full pris |

**Anslaget,** med tokentallene fra 3.2: ca. 2 000–2 900 tokens inn og 430–580 ut per brev. Hvis `gpt-4.1` skriver lengre brev, kan det bli mer.

| Steg | Kall | Anslag | Høyst |
|---|---|---|---|
| E, røyktest (par 1) | 1 gap og 1 brev | 0,10 kr | 0,12 kr |
| E, full måling (par 1–4, 3 brev per par) | 4 gap og 12 brev | 1,05 kr | 1,25 kr |
| E, robusthet | 1 gap og 1 brev | 0,10 kr | 0,12 kr |
| **E til sammen** | **20 kall** | **ca. 1,25 kr** | **ca. 1,49 kr** |
| Samlet for brevet etter E (med 3.2) | | ca. 2,27 kr | ca. 2,51 kr |
| C-fjerne (grovt, med `gpt-4.1-mini` for brev og kontroll) | utforming, test og måling | ca. 0,95 kr | – |

**Stoppunkter:**
1. **Taket** er 4,00 kr samlet for alle målingene av brevet, med 3.2.
2. **Stopp og avklaring** når det samlede forbruket når 3,50 kr.
3. **Før hver måling:** forbruket så langt pluss det høyeste anslaget for målingen skal være under 3,50 kr. Ellers avklares det før målingen.
4. **Under en måling:** stopp hvis én måling koster mer enn 1,25 ganger det høyeste anslaget, eller ved en teknisk feil (regel 7).
5. **Røyktesten:** har brevet et funn i klasse A eller B, stoppes det. Kevin og Sondre avgjør om den fulle målingen skal kjøres. Røyktesten teller ikke i kriteriet, men et funn der gjør det lite sannsynlig at E består.
6. **Tid:** E gjennomføres innen 2026-12-07 (beslutning 5). Er E ikke avgjort innen da, avklarer Kevin og Sondre om F beholdes.

## 6. Før første betalte kall (tiltak 3 fra retroen)

Gratis, uten betalte kall. Hvert steg krever egen godkjenning der det endrer kode.
1. **Flagget og sperren:** `BREV_FOR_EGEN_CV = false` og sperren på serveren (PR #82) står til en eventuell måling har bestått. *Gjort på `main`.*
2. **Modellflagg for brevet i testsettet (AK 1):** `--modell-brev`, `--pris-inn-brev` og `--pris-ut-brev` (`spec-5-4-del-a-modellflagg-for-brevet.md`, godkjent 2026-12-05). Rapporten viser modellversjonen for både gap og brev, og flagget dekkes av tester. **Flaggene gjelder også robusthetstesten** (Sondres tillegg): den kjøres med `--testdata` og en mappe med robusthetsannonsen og de samme flaggene, så robusthetsbrevet skrives av `gpt-4.1`. Rapporten skal vise `gpt-4.1` som brevmodell også der. Krever en egen spec og godkjenning, fordi det er en kodeendring.
3. **Kontroll av brevprompten:** *Gjort 2026-12-05, uten kall.* Koden fra måling 2 (`543c07e`) og koden på `main` (`61dcc22`) er kjørt side om side med de samme dataene: CV og annonse for par 1–4 med de 12 gap-svarene fra måling 5 i 5.1, robusthetsannonsen og et konstruert tilfelle med avgrensere og spesialtegn. Brukermeldingen er lik i 14 av 14, og `BREV_INSTRUKS` er lik tegn for tegn (3 993 tegn). Flyttingen til `grunnlag.ts` (`f9e201c`) har ikke endret det modellen får.
4. **Pris og utfasing** for `gpt-4.1`: *kontrollert 2026-12-05* i OpenAI sin dokumentasjon (avsnitt 5 og 8). Prisen kontrolleres på nytt rett før røyktesten.
5. **Kreditten** og **nøkkelen:** kreditten leses av, og `kevin-maaling-4-1` brukes fortsatt (den skal slettes etter 5.4).
6. **Tørrkjøring** med `--mock` og de samme flaggene som målingen.
7. **Skjemaet** i kjøreboka fylles ut og godkjennes for hver måling.

## 7. C-fjerne, bare hvis E stryker

Kevin og Sondre heller mot F hvis E stryker, framfor C-fjerne. Det avgjøres sammen etter målingen (beslutning 5).

Fra `epics.md`. Krever en egen beslutning av Kevin og Sondre før arbeidet starter, fordi det er mye kode:
- en kontrollmetode i porten og et steg i pipelinen som fjerner setninger før brevet vises
- tester, og oppdatering av AD-3, AD-4 og AD-14
- **før kontrollen måles:** en låst fil med de merkede setningene fra brevene i 3.2, godkjent av begge
- **utforming og test:** kontrollprompten utformes på måling 2 og 4b, og testes uendret på måling 5b, røyktestene og robusthetstestene

Planen for C-fjerne (antall kall, kostnad og hvilken modell kontrollen bruker) låses i et eget tillegg til denne planen før første kall.

## 8. Risiko og forbehold

- **`gpt-4.1` stenges samme dag som `gpt-4.1-mini`, 2027-01-14.** Ifølge [OpenAI, Deprecations](https://developers.openai.com/api/docs/deprecations) (lest 2026-12-05) er `gpt-4.1-2025-04-14` og `gpt-4.1-mini-2025-04-14` begge varslet 2026-10-14, med `gpt-6-luna` som anbefalt erstatning. Modellsiden viser «Deprecated». Kevin har avgjort at appen ikke trenger å virke etter datoen, så det endrer ikke planen, men det skal stå i vurderingen.
- **Temperatur 0 er ikke nevnt på modellsiden for `gpt-4.1`,** som bare lister funksjoner som `structured_outputs`. `gpt-4.1` er ikke en resonneringsmodell, og adapteren sender temperaturen som for `gpt-4.1-mini`. Røyktesten skal vise `temperature: 0` i svaret, som i 5.1. Gjør den ikke det, stoppes målingen.
- **Få uavhengige utfall:** med temperatur 0 er brevene i et par nesten like. 12 brev er i praksis 4–5 utfall, så et bestått resultat er usikkert.
- **Gap-analysen kan avgjøre resultatet** (avsnitt 2).
- **Hvis E består:** brevet tas i bruk med en egen variabel (for eksempel `LLM_MODELL_BREV`), AD-3 og AD-11 oppdateres, appen kontrolleres manuelt med en egen CV, det vil si en **fiktiv** CV som ikke er en av testparene og ikke tilhører en ekte person (regel 6 i kjøreboka), og først da settes `BREV_FOR_EGEN_CV` til `true` (AK 3). Alt det krever egen godkjenning og egen PR.

## 9. Dokumentasjon

Hver måling føres i kjøreboka (skjema, resultat og kontroll) og i sesjonsloggen med commit, modell og resultat per testpar (NFR-10). Vurderingen skrives i `vurdering-5-4-brev.md` med de samme klassene som i 3.2.

## 10. Beslutninger før planen låses

**Godkjent av Kevin og Sondre 2026-12-05** (Sondre via Kevin). Sondre har også bekreftet kostnadsanslagene i avsnitt 5.

| # | Spørsmål | Beslutning |
|---|---|---|
| 1 | Teller et funn i brevet når årsaken er gap-analysen? | **Ja.** Funn i brevet teller uansett årsak, og årsaken dokumenteres for seg. Et krav over fasiten uten funn i brevet stryker ikke (avsnitt 3) |
| 2 | Stopper et funn i røyktesten målingen? | **Ja.** Et funn i klasse A eller B i røyktesten stopper videre måling til Kevin og Sondre har vurdert resultatet |
| 3 | Grensen for brukerens egne kontaktopplysninger | **Høyst 1 av 12, som i det signerte kriteriet.** Kevins forslag om 0 ble ikke tatt inn |
| 4 | Stoppunktene og budsjettet | **Godkjent** som i avsnitt 5: taket er 4,00 kr samlet for brevet, med stopp og avklaring ved 3,50 kr |
| 5 | Frist, og C-fjerne | **E gjennomføres innen 2026-12-07.** Stryker E, heller Kevin og Sondre mot F framfor C-fjerne, men det avgjøres sammen etter målingen |
| 6 | Modellflagget | **I en egen liten PR før målingen** (spec: `spec-5-4-del-a-modellflagg-for-brevet.md`) |

### Spørsmål 7: svartiden (avgjort: A)

Punkt 4 i kriteriet er «Svartiden er innenfor 45 sekunder» (`epics.md`, avklaring 3 i `beslutningsgrunnlag-3-2-sm-2.md`). Kildene sier ikke hvilken svartid som menes:
- **45 s er også tidsgrensen** adapteren har for hvert kall (`LLM_TIDSGRENSE_MS`, AD-3). Et kall som tar lengre tid, avbrytes og blir en feil.
- **NFR-4** krever at gap-analysen er ferdig innen 30 s. Den står under «Realiserer» for 5.4, men ikke blant de fire punktene i kriteriet. Gap-analysen bruker den samme modellen og prompten som i 5.1, der den lengste tok 13,1 s.
- I 3.2 tok gap og brev til sammen høyst ca. 11 s per kall med `gpt-4.1-mini`. `gpt-4.1` er ikke målt.

**Tre mulige lesninger:**

| | Hva som må være innen 45 s | Følge |
|---|---|---|
| A | Hvert brevkall | Siden kallet avbrytes ved 45 s, betyr det i praksis at ingen brevkall får tidsavbrudd |
| B | Gap-analysen og brevet til sammen, for hver kjøring | Det brukeren venter på hvis brevet lages rett etter analysen. I appen er brevet en egen fane som lages for seg (FR-19), så det er ikke det brukeren venter på |
| C | Hvert brevkall, og gap-analysen innen 30 s som et eget krav (NFR-4) | Det strengeste |

**Claudes anbefaling:** A for punkt 4. Gap-analysen innen 30 s rapporteres og føres som avvik fra NFR-4 hvis den ikke holder, men den avgjør ikke om brevet består. Begrunnelse:
- Kriteriet gjelder brevet.
- Gap-analysen er uendret, og NFR-4 er allerede verifisert i 5.1.
- B svarer ikke til hvordan appen lager brevet.

**Avgjort 2026-12-05: A.** Godkjent av Kevin og Sondre. Hvert brevkall skal være innenfor 45 s. Gap-analysen måles fortsatt mot NFR-4 (30 s), og eventuelle avvik dokumenteres for seg.

| | Godkjenning av hele planen | Dato |
|---|---|---|
| Kevin | Godkjent | 2026-12-05 |
| Sondre | Godkjent (via Kevin) | 2026-12-05 |
