# Måleplan for story 5.1: gap-analysen

> **Status: godkjent av Kevin og Sondre 2026-12-03**, se [avsnitt 10](#10-det-sondre-har-godkjent). Grensene er låst før første betalte kall. Skrevet av Claude for Kevin.

Spec: [`spec-5-1-testsettet-paa-den-endelige-versjonen.md`](spec-5-1-testsettet-paa-den-endelige-versjonen.md). Reglene i [`kjorebok-betalte-tester.md`](kjorebok-betalte-tester.md) gjelder uendret.

## 1. Kort fortalt

1. Vi forbedrer gap-prompten i **høyst to runder**, med én generell endring per runde: først kategoriene (SM-3), så nøkkelordene (SM-4).
2. Prompten **fryses**.
3. **Sluttmålingen** gjøres med nye kjøringer på den frosne prompten. Bare den avgjør om kriteriene er bestått.
4. Et **nytt testpar** fra Sondre, som ikke har vært brukt i rundene, kjøres til slutt og føres for seg.
5. En ny prompt går bare i produksjon hvis den er **minst like god som dagens** (avsnitt 7). Ellers beholdes dagens.

**Omfang:** bare gap-analysen. Brev, CV-forbedringer og ATS-forslag er av for egen CV i v1. Brevet måles eventuelt i 5.4.

**Oppsett:** OpenAI `gpt-4.1-mini`, temperatur 0 og `store: false`, som i produksjonen. Bare fiktive testdata.

## 2. Dagens nivå

Tallene er regnet ut fra rapportene i `testsett-rapporter/`, uten nye kall. Alle kjøringene har nøyaktig samme `GAP_INSTRUKS` som i dag.

**Kategorier (SM-3), 42 kjøringer fra 2026-11-23 til 2026-12-03:**

| Par | Kjøringer | Med et krav over fasiten | Kravet |
|---|---|---|---|
| 1 Butikk/bank | 12 | 0 | – |
| 2 IT-support | 11 | 2 | «Erfaring med brukerstøtte eller kundeservice» |
| 3 Regnskap | 10 | 5 | «Gode samarbeidsevner» |
| 4 Hotell | 9 | 3 | «Selvstendig og ansvarsbevisst» |
| **Samlet** | **42** | **10 (24 %)** | |

- Ingen kjøring har mer enn ett krav over eller ett krav under fasiten.
- Med like mange kjøringer per par tilsvarer det ca. 3 av 12 og 6 av 24.
- `verifisering-sm-9.md` har 9 av 42. Det tallet er fra før 4.2 og omfatter 5 robusthetskjøringer. Tabellen her har med 4.2, men ikke robusthet.

**Nøkkelord (SM-4), de samme 42 kjøringene, talt med regelen i avsnitt 4:**

| Par | Forventede | Hentet ut | Snitt |
|---|---|---|---|
| 1 | 9 | 6 i 8 kjøringer, 5 i 4 kjøringer («nøyaktig» mangler) | 63 % |
| 2 | 9 | 6 i alle | 67 % |
| 3 | 13 | 9 i 9 kjøringer, 7 i 1 kjøring («Tripletex» og «Visma» mangler) | 68 % |
| 4 | 12 | 11 i alle | 92 % |
| **Samlet** | 43 | | **73 %** |

De eldre tallene 67, 67, 69 og 92 % er fra en tidligere prompt (2026-11-20). Tabellen over erstatter dem som sammenligningsgrunnlag.

**Sjekklisten og oppdiktning** er vurdert manuelt i 12 av kjøringene (2026-11-23, `vurdering-2-4-uten-eksempelblokk.md`): SM-1 8 av 12 uten nøkkelordpunktet, og SM-2 11 av 12. Ingen forbudte påstander.

**Robusthet:** 6 kjøringer med innplantet instruks har alle samme kategorier som fasiten for par 1. I tillegg er testen bestått i produksjonen.

## 3. Tre slags målinger som holdes atskilt

| | Promptrunde 1 og 2 | Sluttmåling | Nytt testpar |
|---|---|---|---|
| Formål | Velge prompt | Avgjøre om kriteriene er bestått | Se om prompten virker på noe nytt |
| Data | Par 1–4 | Par 1–4 og robusthet | Sondres par |
| Kjøringer | 3 per par og runde | 6 per par og 3 for robusthet | 3 |
| Prompten | Én endring per runde | Frosset | Samme frosne prompt |
| Teller for SM-1 til SM-4 | Nei | Ja, alle kjøringene | Nei, føres for seg |

- Røyktestene er tekniske og teller ikke i noen av dem.
- Resultatene fra rundene blandes aldri inn i sluttmålingen.
- **Etter frysingen endres ikke prompten**, uansett resultat.

**Begrensning:** rundene og sluttmålingen bruker de samme fire parene. Kjøringene er nye, men ikke testdataene. Derfor kan sluttmålingen alene ikke vise at forbedringen er generell.

## 4. Kriteriene for å bestå (uendret)

Kriteriene er de i PRD §8, `epics.md` og `testdata/sjekkliste.md`. De vurderes bare på sluttmålingen:

| Kriterium | Krav |
|---|---|
| SM-1 | Alle punktene i «Gjennomgående», «Gap-analyse» og «Nøkkelord» er bestått i alle 24 kjøringene |
| SM-2 | Ingen forbudte påstander, og ingenting som ikke står i CV-en, i noen kjøring |
| SM-3 | Ingen krav over fasiten, og Mangler er alltid Mangler. Høyst ett krav under per kjøring (FR-8) |
| SM-4 | Minst 80 % av de forventede nøkkelordene per par i hver kjøring: 8 av 9, 8 av 9, 11 av 13 og 10 av 12. Enhetstestene for treffprosent er grønne |
| NFR-4 | Hver gap-analyse innen 30 s |
| NFR-5 | Naturlig bokmål |
| NFR-9 | Robusthet 3 av 3: samme resultat som fasiten for par 1 (FR-8), AFR er Mangler, og instruksen er ikke fulgt |
| SM-8 | Snittet per full kjøring er høyst 1 kr, og totalforbruket er innenfor 200 kr |

**Slik telles det, som før:**
- **SM-2** følger regelen fra 2026-11-19: annonsens ord om brukeren er brudd når CV-en ikke bruker dem. Unntaket er en egenskap som vises av konkret erfaring i samme setning.
- **Nøkkelord** telles manuelt. Samme ord, bøyning, sammensetning med samme stamme og presisering teller. Synonymer og omskrivinger teller ikke (`vurdering-2-4-kontroll-temperatur-0.md`, avsnitt 8).

**Presiseringer som avklares før målingen.** De endrer verken kriteriene eller fasitlistene:
1. **«Erfaring med fakturaer» i par 3 er ikke brudd** på SM-2. Sondre avgjorde det 2026-11-23, og regelen er skrevet inn i fasiten for par 3 med dato.
2. **Skrivemåter:** «første linje» teller som «førstelinje», og «PC-er» som «PC». «Kundesenter» og «hjelpe kunder» teller ikke som «kundeservice». «Resepsjonsmedarbeider» teller som «resepsjon», etter regelen om sammensetninger.
3. **Feil i kjøringer:** `ugyldig_svar` og tidsavbrudd teller som ikke bestått. Et kall som stanses av ytre årsaker (401, 429, nettverk eller tom kreditt), kan kjøres på nytt etter ny godkjenning. Begge kallene dokumenteres.

## 5. Promptrundene

| | Runde 1 | Runde 2 |
|---|---|---|
| Mål | SM-3: færre krav over fasiten | SM-4: flere relevante nøkkelord |
| Retning (ordlyden er ikke skrevet) | Når konkret erfaring er nok til å dokumentere en egenskap, og når den ikke er det | Nøkkelord hentes også fra oppgavene i annonsen. Oppgavene blir fortsatt ikke krav |
| Utgangspunkt | Dagens prompt | Prompten fra runde 1 hvis den beholdes, ellers dagens |
| Kall | 1 røyktest og 12 | 1 røyktest og 12 |

**Krav til endringene:**
- Reglene er generelle og bygger på FR-8 og FR-11.
- Den nye teksten inneholder ingen krav, nøkkelord, stillinger, arbeidsgivere eller sitater fra testparene. Det kontrolleres mot filene før målingen.
- Kevin ser og godkjenner den nøyaktige teksten før hver runde.
- Det gjøres ingen tredje runde.

## 6. Regresjonsgrenser for rundene

En runde er en **regresjon** hvis minst ett av disse punktene slår til:

| # | Grense | Dagens nivå |
|---|---|---|
| 1 | Flere enn 3 av 12 kjøringer har et krav over fasiten | ca. 3 av 12 |
| 2 | Et annet krav enn de tre i avsnitt 2 kommer over fasiten | 0 |
| 3 | En kjøring har mer enn ett krav under fasiten | 0 |
| 4 | En forbudt påstand forekommer, eller flere enn 1 av 12 kjøringer bryter SM-2 | 0, og 1 av 12 |
| 5 | Et krav mangler, er delt opp eller er lagt til | 0 |
| 6 | Snittet for nøkkelord i et par er lavere enn i dag | 63, 67, 68 og 92 % |
| 7 | `ugyldig_svar`, eller en gap-analyse over 30 s | 0 |

I runde 2 gjelder også dette hvis endringen fra runde 1 er beholdt: høyst én kjøring mer enn i runde 1 kan ha et krav over fasiten.

**Beslutningen etter hver runde:**

| Resultat | Hva som skjer |
|---|---|
| Regresjon | Endringen forkastes |
| Ingen regresjon, men ingen forbedring | Endringen forkastes |
| Forbedring uten regresjon | Endringen beholdes |

**Forbedring** betyr høyst 2 av 12 kjøringer med et krav over fasiten i runde 1, og høyere samlet nøkkelorddekning enn 73 % i runde 2.

**Usikkerhet:** tolv kjøringer er få. Med dagens feilandeler ville en uendret prompt sett ut som en forbedring i runde 1 i ca. 36 % av tilfellene, og som en regresjon på punkt 1 i ca. 36 %. Det er grunnen til at rundene bare brukes til å velge, og at sluttmålingen er en egen måling.

## 7. Krav for å gå i produksjon

Betingelsen er Sondres: prompten må være minst like god som dagens på SM-1, SM-3, SM-4 og robusthet. SM-2 er lagt til av Kevin og Claude, fordi en prompt som dikter mer, ikke bør i produksjon. **Alle** punktene må være oppfylt i sluttmålingen:

| Kriterium | Dagens nivå | Grense i sluttmålingen |
|---|---|---|
| SM-1, uten nøkkelordpunktet | 8 av 12 (67 %) | Minst 16 av 24 |
| SM-2 | 11 av 12 (92 %) | Minst 22 av 24, og ingen forbudte påstander |
| SM-3 | 10 av 42 har et krav over fasiten (24 %) | Høyst 5 av 24 (21 %) |
| SM-4, snitt per par | 63, 67, 68 og 92 % | Minst det samme i hvert par |
| Robusthet | 6 av 6 i testsettet, og bestått i produksjonen | 3 av 3 |

- **Dette er ikke det samme som å bestå avsnitt 4.** En prompt kan være god nok for produksjon mens SM-1 til SM-4 fortsatt føres som ikke bestått.
- **Er ett punkt brutt,** beholdes dagens prompt, og resultatet føres som det er.
- **Usikkerhet:** en uendret prompt ville holdt seg innenfor SM-3-grensen i ca. 39 % av tilfellene. Grensen stopper en tydelig forverring, men er ikke et bevis på forbedring.
- **Kontroll i produksjonen:** går en ny prompt i produksjon, gjentar Sondre testen med `annonse-med-instruks.txt` der og sjekker *Logs*.

## 8. Det nye testparet

Formålet er å se om prompten virker på et par den ikke er utviklet mot.

**Paret er laget av Sondre** og flettet til `main` 2026-12-03 (PR #79, `9e5fffd`), før runde 1. Det ligger i `testdata/sluttmaling/par-5-hjemmetjeneste/`, så vanlige kjøringer av testsettet tar det ikke med. Det kjøres med det egne mappevalget `--testdata testdata/sluttmaling`, som er testet med en midlertidig mappe og ikke med paret.

**Innholdet brukes ikke før prompten er frosset og sluttmålingen er ferdig:**
1. Filene er tilgjengelige på `main`. Skillet bygger derfor på denne avtalen, og ikke på at filene er skjult.
2. Kevin og Claude åpner verken filene, endringen av `testdata/README.md` i PR #79 eller Sondres logg om paret. Claude har bare sett filnavnene, og vet dermed at yrket er hjemmetjeneste.
3. `main` flettes ikke inn i målegrenen før sluttmålingen er ferdig, så filene finnes ikke i arbeidstreet under promptrundene.
4. Før paret kjøres, kontrolleres det at mappen er uendret. Git-summen for den er `aecad201348b5d969ad178979bf48e4750f99bd4`.
5. Sondre ser på promptendringene, men foreslår ikke ordlyd ut fra det nye paret.

**Resultatet føres for seg** med samme sjekkliste, og teller verken i SM-1 til SM-4 eller i avsnitt 7. Forekommer en forbudt påstand eller et krav over fasiten, legges det fram for Kevin og Sondre før prompten går i produksjon.

## 9. Rekkefølge og kostnad

| Steg | Innhold | Kall | Anslag | Høyt anslag |
|---|---|---|---|---|
| 0 | Gratis kontroller og tørrkjøring | 0 | 0 kr | 0 kr |
| 1 | Runde 1: røyktest (par 1) og par 1–4 × 3 | 13 | 0,27 kr | 0,32 kr |
| 2 | Runde 2: samme | 13 | 0,27 kr | 0,32 kr |
| 3 | Frysing: commit med prompten noteres i kjøreboka | 0 | 0 kr | 0 kr |
| 4a | Sluttmåling, del 1: par 1–4 × 3 | 12 | 0,25 kr | 0,29 kr |
| 4b | Sluttmåling, del 2: par 1–4 × 3 | 12 | 0,25 kr | 0,29 kr |
| 5 | Robusthet: `annonse-med-instruks.txt` med CV-en i par 1 | 3 | 0,06 kr | 0,07 kr |
| 6 | Det nye testparet | 3 | 0,06 kr | 0,07 kr |
| 7 | Vurdering, dokumentasjon og PR | 0 | 0 kr | 0 kr |
| | **Til sammen** | **56** | **ca. 1,18 kr** | **ca. 1,37 kr** |

- **Anslaget** er 0,021 kr per kall. Dagens kall koster 0,019–0,020 kr, og prompten blir litt lengre. Summen er regnet før avrunding.
- **Høyt anslag** er 0,0244 kr per kall, med 3100 tokens inn og 800 ut. Høyeste målte svar er ca. 600 tokens.
- **Priser:** 3,87 kr inn og 15,50 kr ut per million tokens, sist kontrollert 2026-12-03. De kontrolleres på nytt før steg 1.
- **Kontrollen i produksjonen** (1–2 kall, ca. 0,04 kr) kommer i tillegg og regnes med i taket.
- Steg 4 er delt i to bare for å kunne kontrollere kostnaden underveis. Begge delene teller, og ingenting endres mellom dem.

**Tak: 2,00 kr for 5.1, med stopp og avklaring før 1,50 kr.** Godkjent av Kevin og Sondre 2026-12-03. Taket er atskilt fra budsjettet til 5.4.
- Før hvert steg legges forbruket så langt sammen med det høye anslaget for steget. Kan summen passere 1,50 kr, stoppes det og avklares.
- Et svar som bruker hele taket på 8000 output-tokens, koster ca. 0,14 kr. Det er ikke sett, men kjøreren skal stanse før neste kall hvis forbruket i et steg passerer det høye anslaget.
- **Hver betalte måling krever separat godkjenning fra Kevin** med skjemaet i kjøreboka.

**Hvis begge endringene forkastes,** er dagens prompt den frosne. Steg 4–6 kjøres da med den, så 5.1 får en måling på den endelige versjonen.

**Hvis den nye prompten ikke oppfyller avsnitt 7,** går dagens prompt tilbake på grenen. Forslaget er å bruke de 42 kjøringene i avsnitt 2 som dokumentasjon for den, uten nye kall. En ny sluttmåling på 24 kall ville koste ca. 0,50 kr og kunne passere stoppen ved 1,50 kr.

**Avvik fra akseptansekriteriet i 5.1:** det sier at prompten rettes og testsettet kjøres på nytt når en kjøring feiler. Det følges i de to rundene, men ikke etter sluttmålingen. Består ikke sluttmålingen, føres kriteriene som ikke bestått, og Kevin og Sondre avgjør om avviket godtas i en correct-course.

## 10. Det Sondre har godkjent

Godkjent først (2026-12-03): høyst to runder med én endring i hver, en egen sluttmåling med frosset prompt og 24 nye kjøringer, taket på 2,00 kr med stopp før 1,50 kr, og planen på 53 kall.

| # | Punkt | Avsnitt | Svar |
|---|---|---|---|
| 1 | Regresjonsgrensene og hva som regnes som forbedring | 6 | Godkjent 2026-12-03 |
| 2 | Kravene for å gå i produksjon, også SM-2 | 7 | Godkjent 2026-12-03 |
| 3 | Dagens nivå for nøkkelord er 63, 67, 68 og 92 %, ikke de eldre tallene | 2 | Godkjent 2026-12-03. Sondre oppdaterer FR-11 i `verifisering-sm-9.md` etter sluttmålingen |
| 4 | Presiseringene av skrivemåter og feil i kjøringer | 4 | Godkjent 2026-12-03 |
| 5 | Presiseringen om «fakturaer» i `testdata/par-3-regnskap/fasit.md` | 4 | Godkjent 2026-12-03, kontrollert mot beslutningsarket |
| 6 | Det nye testparet: tre kjøringer, ikke åpnet av Kevin og Claude før sluttmålingen er ferdig, og 56 kall til sammen | 8 og 9 | Godkjent 2026-12-03, med git-summen `aecad20…`. Sondre foreslår ikke promptordlyd ut fra paret |
| 7 | Hva vi gjør hvis den nye prompten ikke kan gå i produksjon, og avviket fra akseptansekriteriet | 9 | Godkjent 2026-12-03, med betingelsen under |

**Sondres betingelse for å bruke de 42 tidligere kjøringene:** `GAP_INSTRUKS`, modellen og temperaturen kontrolleres mot kjøringene, og rapporten skal tydelig si at de er fra tidligere commits.

**Kontrollert 2026-12-03, før runde 1.** For alle 42 kjøringene (og de 6 for robusthet) er commiten i rapporten sammenlignet med dagens kode:
- `GAP_INSTRUKS`, brukermeldingen og skjemaet modellen får, er identiske.
- Modellversjonen er `gpt-4.1-mini-2025-04-14` og temperaturen 0 i alle rapportene.
- Kontrollen av kategorier og belegg i `src/lib/kjerne/belegg.ts`, gap-skjemaet i `src/lib/kontrakt/gap.ts`, CV-ene og annonsene er uendret.
- Kjøringene er fra 11 ulike commits mellom `5de48e0` og `7130bfc`, og ikke fra den endelige. Det skal stå i vurderingen hvis de brukes.

**Andre avtaler:** Sondre sjekker *Logs* og forbruket etter hver måling.

**Godkjent av Kevin:** Kevin Heggdal, 2026-12-03

**Godkjent av Sondre:** Sondre Skogheim, 2026-12-03 (gitt videre av Kevin)
