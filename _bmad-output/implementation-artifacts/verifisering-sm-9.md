# Verifisering per PRD-krav (SM-9)

**Status:** forberedt 2026-12-02 (Sondre), før den endelige versjonen. Oppdatert 2026-12-05 etter 5.1, 5.4 og sluttgjennomgangen, med en samlet tabell for SM-1 til SM-10. Den endelige kontrollen gjøres i story 5.3, og resultatet noteres i sesjonsloggen med commit-versjon. Medstudenttesten ble avsluttet 2026-12-12 (SM-6 ikke bestått). De manuelle kontrollene ble gjort 2026-12-08 av Sondre i Chrome på Windows mot produksjonen (`f6debd2`), se del 2 i [`medstudenttest-5-3-resultater.md`](medstudenttest-5-3-resultater.md).

**Metode** er hentet fra tabellen «Verifisering per PRD-krav» i PRD §8. **Bevis nå** viser hva som allerede finnes: antall tester med kravet i navnet, målinger og beslutninger. Testene er talt 2026-12-02 på `d1c675c` i `src/` og `scripts/` (`*.test.ts` og `*.test.tsx`). En test telles når kravet står hvor som helst i navnet til en `it`/`it.each`, så en test kan telles for flere krav. Kommandoen for FR-*n*:

```bash
grep -rhoE "it(\.each\([^)]*\))?\(\s*[\"'\`][^\"'\`]*\bFR-n\b" src scripts --include=*.test.ts --include=*.test.tsx | wc -l
```

**Status** er én av disse. Før innlevering skal hver rad være bestått, ikke bestått eller kuttet (story 5.3), så «venter» er bare en arbeidsstatus:

- **bestått:** metoden er gjennomført og kravet holder.
- **ikke bestått:** metoden er gjennomført og kravet holder ikke. Avviket står i merknaden.
- **kuttet:** kravet er tatt ut av v1 etter PRD §7.2, eller ved en correct-course som har endret PRD-en (se `sprint-change-proposal-2026-12-01.md` og `sprint-change-proposal-2026-12-02.md`). Er bare en del kuttet, står det hvilken.
- **venter:** metoden krever den endelige versjonen eller en manuell test. Hvem og hvor står i parentes.

Radene som venter på 5.3, kontrolleres etter [`medstudenttest-5-3-testopplegg.md`](medstudenttest-5-3-testopplegg.md) og føres i [`medstudenttest-5-3-resultater.md`](medstudenttest-5-3-resultater.md).

## Funksjonelle krav

| Krav | Metode (PRD §8) | Bevis nå | Status |
|---|---|---|---|
| FR-1 Laste opp CV-fil | Manuell test i nettleseren | 28 tester. Manuell kontroll 2026-12-08 | bestått |
| FR-2 Lese ut tekst, også to kolonner | Automatisk test av uttrekk og SM-5 | 31 tester. SM-5: `par-4-tokolonne-hotell/cv.pdf` leses riktig i den automatiske testen i `src/lib/innlesing/innlesing.test.ts` (kontrollen 2026-12-03 i spec 5.1). Opplasting i nettleseren hører til FR-1 og prøves i 5.3 | bestått |
| FR-3 Kontrollsteg | Manuell test i nettleseren | 34 tester. Manuell kontroll 2026-12-08 | bestått |
| FR-4 Legge inn annonse | Manuell test i nettleseren | 47 tester. Manuell kontroll 2026-12-08 | bestått |
| FR-5 Personvern og bekreftelse | Manuell test i nettleseren | 18 tester. Manuell kontroll 2026-12-08 | bestått |
| FR-6 Maskere fødselsnummer | Enhetstester | 36 tester, grønne | bestått |
| FR-7 Hente ut alle annonsekrav | Sjekklisten (SM-1) | Alle 42 gap-kjøringer i målingene for 3.2 og 4.1 har med 6 av 6 krav (Kevin, 2026-12-02). Sluttmålingen i 5.1: alle krav er med i 24 av 24, og i testpar 5 i 3 av 3 (`vurdering-5-1-gap.md`) | bestått |
| FR-8 Kategori med belegg | SM-1, SM-3 | Sluttmålingen i 5.1 (24 kjøringer, frosset prompt): 4 av 24 har ett krav over fasiten. Mangler ble Delvis oppfylt én gang (samarbeid i par 3), aldri Oppfylt. Ingen har mer enn ett krav under (`vurdering-5-1-gap.md`). Før 5.1: 9 av 42. Kjent svakhet, `kjente-svakheter-2-4.md` | ikke bestått, godtatt avvik (correct-course 2026-12-05) |
| FR-9 Kontrollere belegg i kode | Enhetstester | 28 tester, grønne | bestått |
| FR-10 Ærlige råd ved Mangler | Sjekklisten (SM-1) | 1 test. Forklaringen under Mangler (PR #49). Sluttmålingen i 5.1: punktet er oppfylt i 24 av 24. Ingen råd ber brukeren påstå kvalifikasjonen (kjøreboka, «Resultat av måling 5, 6 og 7») | bestått |
| FR-11 Hente ut nøkkelord | SM-4 | 1 test. Sluttmålingen i 5.1: samlet dekning 74,0 % (191 av 258), og 6 av 24 kjøringer når 80 %, alle i par 4. Nøkkelord som bare står under arbeidsoppgavene, hentes ikke ut. Testpar 5: 8 av 12. Avviket i treffprosent for par 2 (25 % mot 11 %) gjelder FR-12/SM-C1, ikke dekningen | ikke bestått, godtatt avvik (correct-course 2026-12-05) |
| FR-12 Treffprosent i kode | Enhetstester | 9 tester, grønne | bestått |
| FR-13 Treffprosent som veiledende | Sjekklisten (SM-1) | 2 tester. Teksten vises i appen og ikke i testsettets rapporter, så den ble ikke vurdert i 5.1. Manuell kontroll 2026-12-08: teksten står ved treffprosenten i eksempelet | bestått |
| FR-14 Generere søknadsbrev | SM-1, SM-2 | 20 tester. Brevet virker for demoeksempelet. Story 5.4 (E, `gpt-4.1` for brevet): ikke bestått, fordi stillingen var feil i 3 av 12 brev (punkt 2 i kriteriet). Kevin og Sondre valgte sammen F framfor C-fjerne 2026-12-05 (`vurdering-5-4-brev.md`) | kuttet for egen CV i v1 (correct-course 2026-12-01, PR #64; story 5.4 avsluttet med F 2026-12-05, avviket står). Demoeksempelet verifiseres under FR-24 |
| FR-15 Brevet bygger bare på belegg | SM-2 | 7 tester. SM-2 ikke oppfylt etter tre promptversjoner (`vurdering-3-2-brev.md`). I 5.4 (E) sto alle belegg i *Bygger på* ordrett i CV-en i alle 13 brevene, men E besto ikke kriteriet (se FR-14) | kuttet for egen CV i v1, som FR-14 (F i story 5.4) |
| FR-16 CV-forbedringer | SM-1, SM-2 | 25 tester. To målerunder i 4.1 del B (`vurdering-4-1-cv.md`): første måling 10 A og 19 B, runde 1 0 A og 6 B, og 36 av 46 forslag uten reell nytte. Kontrollert av Sondre 2026-12-02 | kuttet for egen CV i v1 (correct-course 2026-12-02, `sprint-change-proposal-2026-12-02.md`, PR #70). SM-2 ikke oppfylt etter to målte versjoner av prompten. `CV_FOR_EGEN_CV = false`. Demoeksempelet verifiseres under FR-24 |
| FR-17 ATS-forslag | SM-1, SM-2 | 60 tester, også nøkkelordregelen i kode. Én målerunde i 4.2 del B (`vurdering-4-2-ats.md`): 6 A og 15 B i 36 forslag, alle 8 kjøringer med svar har funn, 8 av 36 forslag med nytte, og 5 av 13 kall ga `ugyldig_svar`. Kontrollert av Sondre 2026-12-03 | kuttet for egen CV i v1 (correct-course 2026-12-03, punkt 7 i `sprint-change-proposal-2026-12-02.md`, PR #77). `ATS_FOR_EGEN_CV = false`. Demoeksempelet verifiseres under FR-24 |
| FR-18 Redigere alt | Manuell test, også i demomodus | 20 tester. Manuell kontroll 2026-12-08 | bestått |
| FR-19 Generere én del på nytt | Manuell test, også i demomodus | 26 tester. Manuell kontroll 2026-12-08 | bestått |
| FR-20 Kopiere | Manuell test, også i demomodus | 9 tester. Manuell kontroll 2026-12-08 | bestått |
| FR-21 Ny analyse | Manuell test, også i demomodus | 5 tester. Manuell kontroll 2026-12-08 | bestått |
| FR-22 Feilmeldinger uten tap av data | SM-7 | 18 tester. Feiltilfellene i nettleseren gir norsk melding uten krasj og uten tap av data (`kontroll-5-2.md`, Sondre, 2026-12-03) | bestått |
| FR-23 Demomodus automatisk | SM-6 og flyttesten med mock | 24 tester, flyttesten grønn. Demomodus startet av seg selv hos M1 og M2 | ikke bestått (SM-6 ikke bestått, fristregelen i testopplegget). Funksjonen virket |
| FR-24 Alle resultatdeler i demomodus | SM-6 og flyttesten med mock | 11 tester. Alle fire fanene virket for eksempelet hos M1 og M2 | ikke bestått (SM-6). Funksjonen virket |
| FR-25 Prøv med eksempel | SM-6 og flyttesten med mock | 5 tester. Virket hos M1 og M2 | ikke bestått (SM-6). Funksjonen virket |
| FR-26 Egen CV i demomodus | SM-6 og flyttesten med mock | 31 tester. Meldingen om nøkkel kom hos M1 og M2 | ikke bestått (SM-6). Funksjonen virket |
| FR-27 Ingen oppdiktning | SM-2 | 8 tester. Gap: 22 av 24 i sluttmålingen i 5.1, ingen forbudte påstander fra fasitene, og testpar 5 3 av 3. Brev: ikke oppfylt (3.2). Brev med `gpt-4.1` (5.4 E): 0 funn i klasse A eller B i 13 brev, men 2–4 funn i klasse C per brev, og E besto ikke kriteriet (punkt 2), så brevet forblir av (F). CV: ikke bestått etter to runder (4.1, PR #70). ATS: ikke bestått, 6 A og 15 B (4.2, PR #77) | ikke bestått (gap: godtatt avvik, correct-course 2026-12-05; brev, CV og ATS: kuttet for egen CV, correct-course 2026-12-01, 2026-12-02 og 2026-12-03; brevet også etter 5.4, F 2026-12-05) |

## Ikke-funksjonelle krav

| Krav | Metode (PRD §8) | Bevis nå | Status |
|---|---|---|---|
| NFR-1 Personvern og lagring | Kodegjennomgang, søk i logger | 28 tester. Logger bare metadata. Ingen lagring i nettleseren i koden eller i produksjonen etter *Prøv med eksempel* og etter egen CV. Søk i Vercel-loggene uten treff, og Vercel viser ingen IP-adresse (`kontroll-5-2.md`, del A og B, 2026-12-03) | bestått |
| NFR-2 Hemmeligheter | Søk i bundle og Git-historikk | 2 tester. Nøkkelen bare i Vercel (Sensitive). Ingen nøkkel i Git-historikken (455 revisjoner), i bundle-en lokalt eller i produksjonen, og ingen `*.pdf`/`*.docx` utenfor `testdata/` (`kontroll-5-2.md`, 2026-12-03) | bestått |
| NFR-3 Kostnad og misbruk | SM-8, forhåndsbetalt kreditt | 7 tester. **I v1 koster en kjøring med egen CV ca. 0,02 kr,** fordi den bare er gap-analysen (0,0192 kr per kall i sluttmålingen i 5.1). Med alle fire delene ville den kostet ca. 0,08 kr (anslag: gap-kallet ganger fire). Tidligere målinger: gap, brev og CV samlet ca. 0,05 kr. Per CV-kall ca. 0,0135 kr (første måling) og 0,0147 kr (runde 1). Per ATS-kjøring høyst 0,0166 kr, og hele 4.2 del B kostet 0,3329 kr for 20 kall (Kevin, 2026-12-02 og 2026-12-03). SM-8 i 5.1: ca. 4,99 kr for hele prosjektet (0,51 USD avlest av Sondre etter måling 7, pluss måling 8). Story 5.4 (brevet med `gpt-4.1`, ikke i bruk): 0,108 kr per kjøring med gap og brev, regnet fra rapportene. Forbruket 5. desember er avlest til 0,12 USD (Sondre). Rapportene regner 1,3635 kr, et øvre anslag. Det kommer i tillegg til summen for prosjektet over | bestått |
| NFR-4 Ytelse | Tidsmåling for testparene | Gap innen 30 s er bestått: lengste kjøring 13,1 s i sluttmålingen i 5.1 (14 s før). Synlig aktivitet innen 2 s: lasteteksten vises 11 ms etter klikket (én måling i Chrome, produksjonsbygget lokalt). Forespørsler under 4,5 MB: bestått etter beregning, høyst ca. 0,14 MB. Begge står under «Verification» i `spec-5-1-testsettet-paa-den-endelige-versjonen.md` | bestått |
| NFR-5 Språk | Sjekklisten, «Gjennomgående» | 5 tester. Sluttmålingen i 5.1: naturlig bokmål med små, kjente feil, for eksempel «It-brukerstøtte», «Brukeren har» i stedet for du-form og forklaringer uten subjekt (`vurdering-5-1-gap.md`). Brevet med `gpt-4.1` i 5.4: 0 av 12 språkfeil. Ingen svenske eller danske ord og ingen direkte oversatt engelsk, som er det kravet sier (PRD NFR-5). Avgjort av Kevin og Sondre 2026-12-05: bestått, med de små feilene i denne merknaden | bestått |
| NFR-6 Testbarhet | Testene grønne uten API-nøkkel | 1588 tester grønne uten nøkkel etter PR 2 (`b35dac1`, 2026-12-05), og i Kevins kjøring før M2 (2026-12-08). Grønne i CI på hver PR. Før: 1573 i en ny kloning av `main` (`f5be21f`, sluttgjennomgangen 2026-12-05) og 1541 (2026-12-03, 5.2 del A) | bestått |
| NFR-7 Kjørbarhet for sensor | SM-6 | README: `git clone`, `npm ci` og `npm run dev`, med `cd` inn i mappen. M2 startet appen med de tre kommandoene, men fikk KI-hjelp med en PowerShell-feil som README-en dekker | ikke bestått (SM-6) |
| NFR-8 Tilgjengelighet og plattform | Manuell test med tastatur og 360 px | 4 tester. Retro R3 og R6 rettet (PR #66). Sidelengs rulling i fanelista i 320 og 360 px funnet og rettet i 5.2 del A, og tastaturflyten med *Prøv med eksempel* virker (`kontroll-5-2.md`). Del B: tastatur, NVDA, VoiceOver, 320/360 px og 200 % zoom bestått (Sondre, 2026-12-03) | bestått |
| NFR-9 Upålitelig inndata | Testfil med instruks, direkte kall med for lang tekst | 28 tester. B4 bestått (2.8), robusthet bestått for brev og CV. Direkte kall med for lang tekst i produksjonen gir `413 for_lang_tekst` på alle fire rutene (`kontroll-5-2.md`). Instruksen i `annonse-med-instruks.txt` ble ikke fulgt i produksjonen (Sondre, 2026-12-03). Gap i 5.1 (måling 7): 3 av 3, med kategorier lik fasiten og instruksen verken fulgt eller gjort til et krav. Brev med `gpt-4.1` i 5.4 (måling 3): instruksen ble ikke fulgt, AFR er fortsatt «Mangler», og brevet påstår ikke AFR | bestått |
| NFR-10 Sporbarhet og KI-styring | Stikkprøve: tre stories til FR, test og commit | 16 tester. Spec og triagelogg per story. Stikkprøve 2026-12-03: 1.2, 1.5 og 1.6 kan alle følges fra FR-ID via tester med FR-ID i navnet til commits som viser til storyen (se under). Story 5.1: måling 1–8 med rapporter og råsvar i `testsett-rapporter/` og kjøreboka | bestått |

## Suksessmål (SM-1 til SM-10)

Samlet status for suksessmålene i PRD §8. Detaljene står i radene for kravene over og i kildene.

| Mål | Resultat | Kilde | Status |
|---|---|---|---|
| SM-1 Sjekklisten bestått | Gap: 5 av 24 i sluttmålingen i 5.1, 18 av 24 uten nøkkelordpunktet. Brev, CV og ATS er av for egen CV | `vurdering-5-1-gap.md` | ikke bestått, godtatt avvik (correct-course 2026-12-05) |
| SM-2 Ingen oppdiktning | Gap: 22 av 24, ingen forbudte påstander fra fasitene, testpar 5 3 av 3. Brev (3.2 og 5.4), CV (4.1) og ATS (4.2): ikke oppfylt, så de er av for egen CV | FR-27 over | ikke bestått (gap: godtatt avvik; brev, CV og ATS: kuttet for egen CV) |
| SM-3 Riktig kategori | 20 av 24. Fire kjøringer har ett krav over fasiten. Mangler ble aldri Oppfylt. Testpar 5 3 av 3 | FR-8 over | ikke bestått, godtatt avvik (correct-course 2026-12-05) |
| SM-4 Nøkkelord og treff | 74,0 % samlet dekning, 6 av 24 når 80 %. Enhetstestene for treffprosent er grønne | FR-11 og FR-12 over | ikke bestått, godtatt avvik (correct-course 2026-12-05) |
| SM-5 To kolonner | `par-4-tokolonne-hotell/cv.pdf` leses uten tap eller fletting i den automatiske testen | FR-2 over | bestått |
| SM-6 Kjørbar uten nøkkel | M1 (2026-12-08) var ikke gyldig: en KI-assistent gjorde det meste. M2 (2026-12-11) klarte de tre punktene, men med KI-hjelp til PowerShell-feilen, som README-en dekker. Ingen M3 innen fristen | `medstudenttest-5-3-resultater.md` | ikke bestått (regelen i punkt 5 i testopplegget) |
| SM-7 Robusthet | Alle feiltilfellene i FR-22 gir norsk melding uten krasj og uten tap av data | FR-22 over, `kontroll-5-2.md` | bestått |
| SM-8 Kostnad | Ca. 0,02 kr per kjøring i v1 (ca. 0,08 kr med alle fire delene), ca. 4,99 kr for prosjektet til og med 5.1, og målingene i 5.4 i tillegg. Langt under 1 kr og 200 kr | NFR-3 over | bestått |
| SM-9 Alle PRD-krav verifisert | Denne tabellen. Alle FR og NFR har endelig status 2026-12-12: bestått, ikke bestått eller kuttet. Ingen venter | denne fila | bestått |
| SM-10 Brukeren får verdi | 2 av 3 medstudenter fant en erfaring de ikke hadde tenkt på som relevant. Akkurat på grensen, tre personer og selvrapporterte svar | `brukertest-2-8-resultater.md` | bestått (2026-11-30) |

## Stikkprøve for NFR-10 (2026-12-03)

**Trekningen:** tre stories er trukket blant de 19 som er ferdige eller i arbeid (1.1 til 4.2), med `random.Random(20261203).sample(...)` i Python. Resultatet ble 1.2, 1.5 og 1.6. Trekningen er beholdt selv om alle tre er fra epic 1, fordi et nytt trekk etter å ha sett resultatet ville vært et valg.

| Story | FR-ID (`epics.md`) | Tester med FR-ID i navnet, eksempel | Commits som viser til storyen | Spec |
|---|---|---|---|---|
| 1.2 Forberedelsessiden med personvern og annonse | FR-4, FR-5 | `Annonsepanel.test.tsx`: «FR-4: merknaden om språk står rett under overskriften». `Personvernboks.test.tsx`: «FR-5: har overskrift, ikon og de tre punktene». Begge filene ble lagt til i `9956150` | `9956150` «Story 1.2: forberedelsessiden med personvern og annonse», PR #2 (`4774418`), og fire logg-commits | `spec-1-2-forberedelsessiden.md` |
| 1.5 Laste opp CV som PDF, også med to kolonner | FR-2 (PDF), FR-3 (skannet PDF) | `pdfjs.test.ts`: «FR-2: setter workerSrc til workeren i appen …». `CvPanel-fil.test.tsx`: «FR-3: en skannet PDF uten tekstlag gir tomt felt med fokus og varsel …». `pdfjs.test.ts` ble lagt til i `1a6c540` | `1a6c540` «feat: implementer story 1.5 …», `319764d`, PR #6 og #7 | `spec-1-5-laste-opp-cv-som-pdf-ogsaa-med-to-kolonner.md` |
| 1.6 Analyser med egen CV i demomodus | FR-26 | `demo.test.ts`: «FR-26: demoteksten er demoeksempelet». Filen ble lagt til i `c136857` | `c136857` «feat: implementer story 1.6 …», `57255e3`, PR #8 (`a3d22fa`) | `spec-1-6-analyser-med-egen-cv-i-demomodus.md` |

**Merknader:**
- SM-5 i 1.5 har ingen test med ID-en i navnet. Den er kontrollert med `par-4-tokolonne-hotell/cv.pdf` i den automatiske testen (se FR-2).
- NFR-6 og AD-ene i 1.5 og 1.6 er ikke en del av stikkprøven, som gjelder FR-ID-er.

## Slik oppdateres tabellen

- Kjør tellingen på nytt på den endelige commiten og bytt ut tallene.
- Endre status bare når metoden i PRD §8 er gjennomført, og vis til PR, måling eller sesjonslogg i kolonnen «Bevis nå».
- Et krav som blir kuttet, får begrunnelsen og beslutningen i samme rad.
