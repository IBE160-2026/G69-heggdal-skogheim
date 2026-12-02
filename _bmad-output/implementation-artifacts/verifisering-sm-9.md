# Verifisering per PRD-krav (SM-9)

**Status:** forberedt 2026-12-02 (Sondre), før den endelige versjonen. Den endelige kontrollen gjøres i story 5.3, og resultatet noteres i sesjonsloggen med commit-versjon.

**Metode** er hentet fra tabellen «Verifisering per PRD-krav» i PRD §8. **Bevis nå** viser hva som allerede finnes: antall tester med kravet i navnet, målinger og beslutninger. Testene er talt 2026-12-02 på `d1c675c` i `src/` og `scripts/` (`*.test.ts` og `*.test.tsx`). En test telles når kravet står hvor som helst i navnet til en `it`/`it.each`, så en test kan telles for flere krav. Kommandoen for FR-*n*:

```bash
grep -rhoE "it(\.each\([^)]*\))?\(\s*[\"'\`][^\"'\`]*\bFR-n\b" src scripts --include=*.test.ts --include=*.test.tsx | wc -l
```

**Status** er én av disse. Før innlevering skal hver rad være bestått, ikke bestått eller kuttet (story 5.3), så «venter» er bare en arbeidsstatus:

- **bestått:** metoden er gjennomført og kravet holder.
- **ikke bestått:** metoden er gjennomført og kravet holder ikke. Avviket står i merknaden.
- **kuttet:** kravet er tatt ut av v1 etter PRD §7.2, eller ved en correct-course som har endret PRD-en (se `sprint-change-proposal-2026-12-01.md`). Er bare en del kuttet, står det hvilken.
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
| FR-7 Hente ut alle annonsekrav | Sjekklisten (SM-1) | Måling 2026-11-23: SM-1 8 av 12 | ikke bestått, godtatt avvik (`beslutningsark-2-4-sondre.md`). Måles på nytt i 5.1 |
| FR-8 Kategori med belegg | SM-1, SM-3 | Måling 2026-11-23: SM-3 9 av 12 | ikke bestått, godtatt avvik. Måles på nytt i 5.1 |
| FR-9 Kontrollere belegg i kode | Enhetstester | 28 tester, grønne | bestått |
| FR-10 Ærlige råd ved Mangler | Sjekklisten (SM-1) | 1 test. Forklaringen under Mangler (PR #49) | venter (5.1) |
| FR-11 Hente ut nøkkelord | SM-4 | 1 test. SM-4 utsatt (par 2: 25 % mot 11 %) | venter (5.1) |
| FR-12 Treffprosent i kode | Enhetstester | 9 tester, grønne | bestått |
| FR-13 Treffprosent som veiledende | Sjekklisten (SM-1) | 2 tester | venter (5.1) |
| FR-14 Generere søknadsbrev | SM-1, SM-2 | 20 tester. Brevet virker for demoeksempelet | kuttet for egen CV i v1 (correct-course 2026-12-01, PR #64). Demoeksempelet verifiseres under FR-24. Story 5.4 kan slå det på |
| FR-15 Brevet bygger bare på belegg | SM-2 | 7 tester. SM-2 ikke oppfylt etter tre promptversjoner (`vurdering-3-2-brev.md`) | kuttet for egen CV i v1, som FR-14 |
| FR-16 CV-forbedringer | SM-1, SM-2 | 25 tester. Første måling i 4.1 del B (Kevin, 2026-12-02, sesjonslogg 960): 13 av 13 kjøringer med funn i klasse A eller B. Vurderingen kommer i `vurdering-4-1-cv.md` | ikke bestått i første runde. Ny runde pågår (Kevin). `CV_FOR_EGEN_CV = false` |
| FR-17 ATS-forslag | SM-1, SM-2 | 60 tester, også nøkkelordregelen i kode | venter (4.2 del B, Kevin). `ATS_FOR_EGEN_CV = false` |
| FR-18 Redigere alt | Manuell test, også i demomodus | 20 tester | venter (5.3, manuell) |
| FR-19 Generere én del på nytt | Manuell test, også i demomodus | 26 tester | venter (5.3, manuell) |
| FR-20 Kopiere | Manuell test, også i demomodus | 9 tester | venter (5.3, manuell) |
| FR-21 Ny analyse | Manuell test, også i demomodus | 5 tester | venter (5.3, manuell) |
| FR-22 Feilmeldinger uten tap av data | SM-7 | 18 tester | venter (5.2) |
| FR-23 Demomodus automatisk | SM-6 og flyttesten med mock | 24 tester, flyttesten grønn | venter (SM-6, medstudenttest i 5.3) |
| FR-24 Alle resultatdeler i demomodus | SM-6 og flyttesten med mock | 11 tester. Alle fire fanene virker for eksempelet | venter (SM-6) |
| FR-25 Prøv med eksempel | SM-6 og flyttesten med mock | 5 tester | venter (SM-6) |
| FR-26 Egen CV i demomodus | SM-6 og flyttesten med mock | 31 tester | venter (SM-6) |
| FR-27 Ingen oppdiktning | SM-2 | 8 tester. Gap 2026-11-23: SM-2 11 av 12. Brevet: ikke oppfylt (3.2). CV: ikke bestått i første runde | ikke bestått (gap: godtatt avvik, måles på nytt i 5.1; brev: kuttet for egen CV; CV og ATS: se FR-16 og FR-17) |

## Ikke-funksjonelle krav

| Krav | Metode (PRD §8) | Bevis nå | Status |
|---|---|---|---|
| NFR-1 Personvern og lagring | Kodegjennomgang, søk i logger | 28 tester. Logger bare metadata | venter (5.2) |
| NFR-2 Hemmeligheter | Søk i bundle og Git-historikk | 2 tester. Nøkkelen bare i Vercel (Sensitive) | venter (5.2) |
| NFR-3 Kostnad og misbruk | SM-8, forhåndsbetalt kreditt | 7 tester. Brev ca. 0,016 kr per kjøring (3.2). CV ca. 0,023 kr per kjøring (0,3045 kr for 13 kjøringer, 4.1 del B) | venter (SM-8 i 5.1) |
| NFR-4 Ytelse | Tidsmåling for testparene | Varighet står i testsett-rapportene | venter (5.1) |
| NFR-5 Språk | Sjekklisten, «Gjennomgående» | 5 tester | venter (5.1) |
| NFR-6 Testbarhet | Testene grønne uten API-nøkkel | 1524 tester grønne uten nøkkel, også i CI | bestått |
| NFR-7 Kjørbarhet for sensor | SM-6 | README: `git clone`, `npm ci` og `npm run dev`, med `cd` inn i mappen | venter (medstudenttest i 5.3) |
| NFR-8 Tilgjengelighet og plattform | Manuell test med tastatur og 360 px | 3 tester. Retro R3 og R6 rettet (PR #66) | venter (5.2) |
| NFR-9 Upålitelig inndata | Testfil med instruks, direkte kall med for lang tekst | 28 tester. B4 bestått (2.8), robusthet bestått for brev og CV | venter (endelig kontroll i 5.2) |
| NFR-10 Sporbarhet og KI-styring | Stikkprøve: tre stories til FR, test og commit | 16 tester. Spec og triagelogg per story | venter (5.3) |

## Slik oppdateres tabellen

- Kjør tellingen på nytt på den endelige commiten og bytt ut tallene.
- Endre status bare når metoden i PRD §8 er gjennomført, og vis til PR, måling eller sesjonslogg i kolonnen «Bevis nå».
- Et krav som blir kuttet, får begrunnelsen og beslutningen i samme rad.
