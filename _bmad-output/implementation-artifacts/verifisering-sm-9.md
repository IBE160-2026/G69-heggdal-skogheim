# Verifisering per PRD-krav (SM-9)

**Status:** forberedt 2026-12-02 (Sondre), før den endelige versjonen. Den endelige kontrollen gjøres i story 5.3, og resultatet noteres i sesjonsloggen med commit-versjon.

**Metode** er hentet fra tabellen «Verifisering per PRD-krav» i PRD §8. **Bevis nå** viser hva som allerede finnes: antall tester med kravet i navnet, målinger og beslutninger. Testene er talt 2026-12-02 på `d1c675c` i `src/` og `scripts/` (`*.test.ts` og `*.test.tsx`). En test telles når kravet står hvor som helst i navnet til en `it`/`it.each`, så en test kan telles for flere krav. Kommandoen for FR-*n*:

```bash
grep -rhoE "it(\.each\([^)]*\))?\(\s*[\"'\`][^\"'\`]*\bFR-n\b" src scripts --include=*.test.ts --include=*.test.tsx | wc -l
```

**Status** er én av disse. Før innlevering skal hver rad være bestått, ikke bestått eller kuttet (story 5.3), så «venter» er bare en arbeidsstatus:

- **bestått:** metoden er gjennomført og kravet holder.
- **ikke bestått:** metoden er gjennomført og kravet holder ikke. Avviket står i merknaden.
- **kuttet:** kravet er tatt ut av v1 etter PRD §7.2, eller ved en correct-course som har endret PRD-en (se `sprint-change-proposal-2026-12-01.md` og `sprint-change-proposal-2026-12-02.md`). Er bare en del kuttet, står det hvilken.
- **venter:** metoden krever den endelige versjonen eller en manuell test. Hvem og hvor står i parentes.

## Funksjonelle krav

| Krav | Metode (PRD §8) | Bevis nå | Status |
|---|---|---|---|
| FR-1 Laste opp CV-fil | Manuell test i nettleseren | 28 tester | venter (5.3, manuell) |
| FR-2 Lese ut tekst, også to kolonner | Automatisk test av uttrekk og SM-5 | 31 tester. SM-5 sjekkes med `par-4-tokolonne-hotell/cv.pdf` | venter (SM-5 i 5.1) |
| FR-3 Kontrollsteg | Manuell test i nettleseren | 34 tester | venter (5.3, manuell) |
| FR-4 Legge inn annonse | Manuell test i nettleseren | 47 tester | venter (5.3, manuell) |
| FR-5 Personvern og bekreftelse | Manuell test i nettleseren | 18 tester | venter (5.3, manuell) |
| FR-6 Maskere fødselsnummer | Enhetstester | 36 tester, grønne | bestått |
| FR-7 Hente ut alle annonsekrav | Sjekklisten (SM-1) | Alle 42 gap-kjøringer i målingene for 3.2 og 4.1 har med 6 av 6 krav (Kevin, 2026-12-02) | bestått i målingene. Bekreftes i 5.1 |
| FR-8 Kategori med belegg | SM-1, SM-3 | 9 av 42 gap-kjøringer har ett krav over fasiten (Kevin, 2026-12-02). Kjent svakhet, `kjente-svakheter-2-4.md` | ikke bestått, godtatt avvik. Måles på nytt i 5.1 |
| FR-9 Kontrollere belegg i kode | Enhetstester | 28 tester, grønne | bestått |
| FR-10 Ærlige råd ved Mangler | Sjekklisten (SM-1) | 1 test. Forklaringen under Mangler (PR #49) | venter (5.1) |
| FR-11 Hente ut nøkkelord | SM-4 | 1 test. Siste manuelle vurdering av dekningen: 67, 67, 69 og 92 % mot kravet på 80 % (Kevin, 2026-12-02). Avviket i treffprosent for par 2 (25 % mot 11 %) gjelder FR-12/SM-C1, ikke dekningen | ikke bestått. Måles på nytt i 5.1 |
| FR-12 Treffprosent i kode | Enhetstester | 9 tester, grønne | bestått |
| FR-13 Treffprosent som veiledende | Sjekklisten (SM-1) | 2 tester | venter (5.1) |
| FR-14 Generere søknadsbrev | SM-1, SM-2 | 20 tester. Brevet virker for demoeksempelet | kuttet for egen CV i v1 (correct-course 2026-12-01, PR #64). Demoeksempelet verifiseres under FR-24. Story 5.4 kan slå det på |
| FR-15 Brevet bygger bare på belegg | SM-2 | 7 tester. SM-2 ikke oppfylt etter tre promptversjoner (`vurdering-3-2-brev.md`) | kuttet for egen CV i v1, som FR-14 |
| FR-16 CV-forbedringer | SM-1, SM-2 | 25 tester. To målerunder i 4.1 del B (`vurdering-4-1-cv.md`): første måling 10 A og 19 B, runde 1 0 A og 6 B, og 36 av 46 forslag uten reell nytte. Kontrollert av Sondre 2026-12-02 | kuttet for egen CV i v1 (correct-course 2026-12-02, `sprint-change-proposal-2026-12-02.md`, PR #70). SM-2 ikke oppfylt etter to målte versjoner av prompten. `CV_FOR_EGEN_CV = false`. Demoeksempelet verifiseres under FR-24 |
| FR-17 ATS-forslag | SM-1, SM-2 | 60 tester, også nøkkelordregelen i kode, og tørrkjøring med `--mock --del ats`. Ikke målt med språkmodellen | venter (målingen i 4.2 del B, Kevin; tak 1,50 kr). `ATS_FOR_EGEN_CV = false` |
| FR-18 Redigere alt | Manuell test, også i demomodus | 20 tester | venter (5.3, manuell) |
| FR-19 Generere én del på nytt | Manuell test, også i demomodus | 26 tester | venter (5.3, manuell) |
| FR-20 Kopiere | Manuell test, også i demomodus | 9 tester | venter (5.3, manuell) |
| FR-21 Ny analyse | Manuell test, også i demomodus | 5 tester | venter (5.3, manuell) |
| FR-22 Feilmeldinger uten tap av data | SM-7 | 18 tester. Feiltilfellene i nettleseren gir norsk melding uten krasj og uten tap av data (`kontroll-5-2.md`, Sondre, 2026-12-03) | bestått |
| FR-23 Demomodus automatisk | SM-6 og flyttesten med mock | 24 tester, flyttesten grønn | venter (SM-6, medstudenttest i 5.3) |
| FR-24 Alle resultatdeler i demomodus | SM-6 og flyttesten med mock | 11 tester. Alle fire fanene virker for eksempelet | venter (SM-6) |
| FR-25 Prøv med eksempel | SM-6 og flyttesten med mock | 5 tester | venter (SM-6) |
| FR-26 Egen CV i demomodus | SM-6 og flyttesten med mock | 31 tester | venter (SM-6) |
| FR-27 Ingen oppdiktning | SM-2 | 8 tester. Gap: 11 av 12 (2026-11-23). Brev: ikke oppfylt (3.2). CV: ikke bestått etter to runder (4.1, PR #70). ATS: ikke målt | ikke bestått (gap: godtatt avvik, måles på nytt i 5.1; brev og CV: kuttet for egen CV, correct-course 2026-12-01 og 2026-12-02; ATS: se FR-17) |

## Ikke-funksjonelle krav

| Krav | Metode (PRD §8) | Bevis nå | Status |
|---|---|---|---|
| NFR-1 Personvern og lagring | Kodegjennomgang, søk i logger | 28 tester. Logger bare metadata. Ingen lagring i nettleseren i koden eller i produksjonen etter *Prøv med eksempel* og etter egen CV. Søk i Vercel-loggene uten treff, og Vercel viser ingen IP-adresse (`kontroll-5-2.md`, del A og B, 2026-12-03) | bestått |
| NFR-2 Hemmeligheter | Søk i bundle og Git-historikk | 2 tester. Nøkkelen bare i Vercel (Sensitive). Ingen nøkkel i Git-historikken (455 revisjoner), i bundle-en lokalt eller i produksjonen, og ingen `*.pdf`/`*.docx` utenfor `testdata/` (`kontroll-5-2.md`, 2026-12-03) | bestått |
| NFR-3 Kostnad og misbruk | SM-8, forhåndsbetalt kreditt | 7 tester. Gap, brev og CV koster samlet ca. 0,05 kr per full kjøring. Per CV-kall ca. 0,0135 kr (første måling) og 0,0147 kr (runde 1). ATS ikke målt (Kevin, 2026-12-02) | venter (ATS-målingen og SM-8 i 5.1) |
| NFR-4 Ytelse | Tidsmåling for testparene | Gap innen 30 s er bestått i målingene, lengste kjøring 14 s (Kevin, 2026-12-02). Ingen dokumentert måling av kravet på 2 s eller grensen på 4,5 MB | delvis målt. Resten i 5.1 |
| NFR-5 Språk | Sjekklisten, «Gjennomgående» | 5 tester | venter (5.1) |
| NFR-6 Testbarhet | Testene grønne uten API-nøkkel | 1541 tester grønne uten nøkkel, også i CI (2026-12-03, 5.2 del A) | bestått |
| NFR-7 Kjørbarhet for sensor | SM-6 | README: `git clone`, `npm ci` og `npm run dev`, med `cd` inn i mappen | venter (medstudenttest i 5.3) |
| NFR-8 Tilgjengelighet og plattform | Manuell test med tastatur og 360 px | 4 tester. Retro R3 og R6 rettet (PR #66). Sidelengs rulling i fanelista i 320 og 360 px funnet og rettet i 5.2 del A, og tastaturflyten med *Prøv med eksempel* virker (`kontroll-5-2.md`). Del B: tastatur, NVDA, VoiceOver, 320/360 px og 200 % zoom bestått (Sondre, 2026-12-03) | bestått |
| NFR-9 Upålitelig inndata | Testfil med instruks, direkte kall med for lang tekst | 28 tester. B4 bestått (2.8), robusthet bestått for brev og CV. Direkte kall med for lang tekst i produksjonen gir `413 for_lang_tekst` på alle fire rutene (`kontroll-5-2.md`). Instruksen i `annonse-med-instruks.txt` ble ikke fulgt i produksjonen (Sondre, 2026-12-03) | bestått |
| NFR-10 Sporbarhet og KI-styring | Stikkprøve: tre stories til FR, test og commit | 16 tester. Spec og triagelogg per story | venter (5.3) |

## Slik oppdateres tabellen

- Kjør tellingen på nytt på den endelige commiten og bytt ut tallene.
- Endre status bare når metoden i PRD §8 er gjennomført, og vis til PR, måling eller sesjonslogg i kolonnen «Bevis nå».
- Et krav som blir kuttet, får begrunnelsen og beslutningen i samme rad.
