# Resultater: medstudenttest og manuelle kontroller (story 5.3)

**Status:** ikke gjennomført. Fylles ut i del B av story 5.3. Opplegget står i [`medstudenttest-5-3-testopplegg.md`](medstudenttest-5-3-testopplegg.md).

**Personvern:** ingen navn, ingen kontaktinformasjon, ingen CV-tekst og ingen skjermbilder med CV-en. Bare typer og steg.

## Del 1: medstudenttest av README-en (SM-6, NFR-7, FR-23 til FR-26)

**Versjonen** (commit på `main` som README-en kommer fra): ______

| Felt | M1 |
|---|---|
| Dato | |
| Leder og noterer | |
| Form (fysisk eller Teams) | |
| Medstudent utenfor gruppen bekreftet før testen | ja / nei |
| Operativsystem, Node-versjon før og etter | |
| Prosjektet og nøkkel fantes ikke fra før | ja / nei |
| README-en har den publiserte adressen, og lenken virker | ja / nei |
| **Kommandoene som ble kjørt** (antall utenom `cd`) | |
| Appen startet i demomodus, banneret ble vist | ja / nei |
| *Prøv med eksempel*: alle fire fanene vises | ja / nei |
| Kontrollsteget med egen CV (eller CV fra `testdata/`, si hvilken) | ja / nei, egen / testdata |
| *Analyser* ga meldingen om at nøkkel kreves (forventet) | ja / nei |
| Tid fra kloning til appen kjørte | |
| Hvor personen sto fast eller måtte gjette | |
| Hjelp som ble gitt (hvert punkt er et README-funn) | |
| Feilmeldinger | |
| Valgfritt: forsto «Mangler» (P6) | ja / nei / ikke spurt |
| Annet | |

**README-funn og rettinger:**

| # | Funn | Retting (PR eller commit) |
|---|---|---|
| | | |

**Konklusjon SM-6:** ______ (bestått / ikke bestått, med begrunnelse etter regelen i punkt 5 i opplegget)

**Skjermbilder:** nye skjermbilder av den endelige versjonen i `docs/skjermbilder/` (forsiden og alle fire fanene i eksempelet). Tatt: ______

## Del 2: manuelle kontroller i nettleseren (SM-9)

**Utført av:** ______ **Dato:** ______ **Nettleser og maskin:** ______

**Versjonen:** commit-SHA-en til den aktive produksjonsutrullingen i Vercel: ______

**Rammer:**
- Bare `https://g69-cv-assistent.vercel.app`, *Prøv med eksempel* og fiktive data fra `testdata/`.
- **Trykk aldri *Analyser* eller *Generer på nytt* etter en opplasting eller en redigering av CV-teksten.** Produksjonen har nøkkel, og bare det uendrede eksempelet bruker lagrede svar. Alt annet er et betalt kall til språkmodellen.
- Filopplasting (FR-1) leser filen bare i nettleseren. Stopp etter kontrollsteget.

| Krav | Hva som kontrolleres | Resultat | Merknad |
|---|---|---|---|
| FR-1 Laste opp CV-fil | Last opp `testdata/par-1-butikk-bank/cv.docx`, `testdata/par-4-tokolonne-hotell/cv.pdf` og en TXT-fil. Teksten vises i kontrollsteget. En fil som ikke støttes, gir en forståelig melding | | |
| FR-3 Kontrollsteg | Teksten kan redigeres i kontrollsteget (stopp der). *Endre CV-tekst* fra resultatet i eksempelet tar deg tilbake til teksten | | |
| FR-4 Legge inn annonse | Annonsen kan limes inn. For kort eller tom annonse gir en melding. Merknaden om språk vises | | |
| FR-5 Personvern og bekreftelse | Personvernboksen viser leverandøren. Uten avkrysning kan *Analyser* ikke brukes. Ikke trykk *Analyser* etter avkrysningen | | |
| FR-13 Treffprosent som veiledende | I gap-analysen for eksempelet står «veiledende treff, ikke en ATS-score» ved treffprosenten | | |
| FR-18 Redigere alt | I eksempelet kan teksten i hver fane redigeres. Kategoriene, beleggene, treffprosenten og nøkkelordene har ingen redigeringsfelt i redigeringsmodus | | |
| FR-19 Generere én del på nytt | *Generer på nytt* i én fane i eksempelet endrer bare den fanen. Etter en redigering spør appen først, og *Avbryt* beholder redigeringen | | |
| FR-20 Kopiere | *Kopier* gir ren tekst som kan limes inn i et annet program | | |
| FR-21 Ny analyse | *Ny analyse* ber om bekreftelse. *Avbryt* beholder resultatet, og en bekreftelse tømmer resultatet og flytter fokus til starten | | |

**Åpent for del B:** NFR-5 står som «bestått med forbehold», som ikke er en av de endelige statusene. Kevin og Sondre avgjør om det er bestått eller ikke bestått.

**Konklusjon del 2:** ______ (føres per krav i `verifisering-sm-9.md` og i sesjonsloggen)
