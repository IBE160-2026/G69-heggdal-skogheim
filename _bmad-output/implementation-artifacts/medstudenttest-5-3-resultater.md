# Resultater: medstudenttest og manuelle kontroller (story 5.3)

**Status:** del 2 (manuelle kontroller) er gjennomført 2026-12-08. Del 1 er gjennomført 2026-12-12: M1 er ikke gyldig, og M2 fikk KI-hjelp til noe README-en dekker. SM-6 er ikke bestått (se konklusjonen). Fylles ut i del B av story 5.3. Opplegget står i [`medstudenttest-5-3-testopplegg.md`](medstudenttest-5-3-testopplegg.md).

**Personvern:** ingen navn, ingen kontaktinformasjon, ingen CV-tekst og ingen skjermbilder med CV-en. Bare typer og steg.

## Del 1: medstudenttest av README-en (SM-6, NFR-7, FR-23 til FR-26)

**Form:** skriftlig. Medstudenten gjør testen alene og svarer på skjemaet i melding B i opplegget (endret 2026-12-05, før testen). Ingen fra gruppen så på, så funnene bygger på det medstudenten selv rapporterte.

**Versjonen** (commit på `main` da melding B ble sendt): `2130cd1`. Melding B ble sendt på Discord 2026-12-07 kl. 22:04. Testen ble gjort 2026-12-08, og før det ble bare dokumentasjon flettet (`f6debd2`, PR #100), så README-en og appen var de samme.

| Felt | M1 |
|---|---|
| Dato | 2026-12-08 |
| Sendt og ført av | Kevin sendte meldingene og samlet svarene. Sondre førte dem |
| Medstudent utenfor gruppen bekreftet før testen | ja. M1 tar ikke IBE160 dette semesteret, men tok emnet høsten 2025 (se «Annet») |
| Operativsystem, Node-versjon før og etter | Windows, npm 11.21.3. Node før: v22.19.0. Node etter: v26.14.0 |
| Prosjektet og nøkkel fantes ikke fra før (spørsmål 1) | ja, verken prosjektet eller en nøkkel fantes fra før |
| README-en har den publiserte adressen, og lenken virker | ja (kontrollert av Sondre 2026-12-08) |
| **Kommandoene som ble kjørt** (antall utenom `cd`) | `git --version`, `node -v`, ny Node installert, `cd ~`, `git clone https://github.com/IBE160-2026/G69-heggdal-skogheim.git`, `cd G69-heggdal-skogheim`, `npm ci`, `npm run dev`. Tre kommandoer fra README-en utenom `cd`, i tillegg til to versjonssjekker. M1 kjørte kommandoene selv |
| Appen startet i demomodus, banneret ble vist | ja |
| *Prøv med eksempel*: alle fire fanene vises | ja |
| Kontrollsteget med egen CV (eller CV fra `testdata/`, si hvilken) | ja, `testdata/par-2-it-support`, limt inn som tekst. Ikke testet med egen CV |
| *Analyser* ga meldingen om at nøkkel kreves (forventet) | ja. M1 krysset selv av for personvern |
| Tid fra kloning til appen kjørte (oppgitt av medstudenten) | ca. 2 minutter, i tillegg til noen minutter for å installere Node |
| Hvor personen sto fast eller måtte gjette (spørsmål 10) | Node-versjonen: M1 installerte Node 26, som er utenfor `>=24.15 <25` (funn 1) |
| Hjelp underveis (spørsmål 11, hvert punkt om README-innhold er et funn) | **Ja, KI-assistent.** Claude ga instruksjonene fra README-en steg for steg, gjorde det meste av testen i nettleseren, tok skjermbildet og hjalp med å formulere svarene. Hjelpen gjaldt det README-en skal dekke, så forsøket er ikke gyldig (regelen i punkt 5) |
| Skjermbilde av eksempelet mottatt og sett (ikke committet) | ja, mottatt av Kevin. Tatt av Claude for M1 |
| Oppfølgingsspørsmål fra Kevin, og svaret | Kevin ba om utdypning av hjelpen. Svaret står under «Hjelp underveis». Kevin fikk også hele esbuild-advarselen (under «Feilmeldinger») |
| Feilmeldinger | Advarsler ved `npm ci`: EBADENGINE (Node 26) og esbuild: «npm warn install-scripts 1 package has install scripts not yet covered by allowScripts: esbuild@0.28.2 (postinstall: node install.js). Run npm install-scripts ls to review, or npm install-scripts approve <pkg> to allow.» Appen startet og virket likevel |
| Valgfritt: forsto «Mangler» (P6, spørsmål 12) | ja, men svaret ble formulert med hjelp fra Claude, så det sier lite om ordet alene. Svaret: CV-en viser ikke at kravet er oppfylt (AFR-autorisasjon). Har man det, bør det stå i CV-en. Hvis ikke, kan man skrive i søknadsbrevet at man er villig til å ta det, fordi annonsen sier det er en fordel og ikke et krav |
| Annet | **Ikke gyldig forsøk.** Etter M1 presiserte Kevin og Sondre i melding B at KI-assistenter ikke skal brukes. Presiseringen kom før M2, og kriteriene er uendret. Merk: opplegget sier at «en kjenning som ikke tar emnet» ikke teller. M1 tok emnet høsten 2025 og tar det ikke nå. Det har ingen betydning for M1, som er ugyldig av en annen grunn, men Kevin og Sondre bør avklare før M2 om en tidligere student teller |

**README-funn og rettinger:**

| # | Funn | Retting (PR eller commit) |
|---|---|---|
| 1 | README-en sier «Node.js 24.15 eller nyere (24.x)». M1 leste «eller nyere» og installerte Node 26, som er utenfor `engines` (`>=24.15 <25`), og fikk EBADENGINE | PR #103 (`4a0efff`), før M2: «Node.js 24, versjon 24.15 eller nyere, ikke 25 eller 26» og «Velg versjon 24 når du laster ned Node.js» |
| 2 | `npm ci` gir en advarsel om at esbuild-skriptet «not yet covered by allowScripts». README-en sier ikke om den er ufarlig | PR #103 (`4a0efff`), før M2: eget avsnitt som sier at advarselen er ventet og ikke hindrer oppstarten |
| 3 | M2 brukte Node v26.15.0, selv om README-en etter funn 1 sier «ikke 25 eller 26». Appen virket likevel | Ingen. M2 hadde Node 26 fra før, la merke til at README-en sa at 25 og 26 ikke skal brukes, og brukte den likevel. Teksten var altså forstått. Appen virket på Node 26 |
| 4 | M2 fikk feilen «npm.ps1 cannot be loaded because running scripts is disabled on this system» i PowerShell. README-en har løsningen (`npm.cmd`), men linjen står etter kommandoene, og M2 er usikker på om den ble sett | Rettet etter testen i en egen PR (greina `readme-powershell-linje`): linjen står nå i setningen rett over kommandoene, og den sier at ExecutionPolicy ikke trenger å endres. Rettingen er ikke prøvd av en medstudent |

**M1:** ikke gyldig. Appen startet og alle tre punktene under «Mål» holdt, men med hjelp fra en KI-assistent til det README-en skal dekke. SM-6 avgjøres av M2.

### M2

**Versjonen:** `5c2301e` (PR #104). Melding B ble sendt 2026-12-11 kl. 19:36, og svaret kom kl. 21:39 samme dag. Fra `4a0efff` (PR #103) er bare loggen endret, så README-en og appen var de samme som etter rettingene. M2 fikk melding B med forbudet mot KI-assistenter og hjelp fra andre.

| Felt | M2 |
|---|---|
| Dato | 2026-12-11 |
| Sendt og ført av | Kevin sendte meldingene og samlet svarene. Sondre førte dem |
| Medstudent utenfor gruppen bekreftet før testen | ja. M2 tar IBE160 nå |
| Operativsystem, Node-versjon | Windows 11, Node v26.15.0 (bekreftet med skjermbilde), installert fra før. Utenfor `>=24.15 <25` (funn 3) |
| Prosjektet og nøkkel fantes ikke fra før (spørsmål 1) | ja, verken prosjektet eller en nøkkel fantes fra før |
| **Kommandoene som ble kjørt** (antall utenom `cd`) | `git clone`, `cd`, `npm ci`, `npm run dev`. Tre kommandoer fra README-en utenom `cd` |
| Appen startet i demomodus, banneret ble vist | ja |
| *Prøv med eksempel*: alle fire fanene vises | ja |
| Kontrollsteget med egen CV (eller CV fra `testdata/`, si hvilken) | ja, med en fiktiv CV M2 laget selv. Ikke testet med en ekte CV |
| *Analyser* ga meldingen om at nøkkel kreves (forventet) | ja |
| Tid fra kloning til appen kjørte (oppgitt av medstudenten) | ca. 10 minutter for hele oppsettet |
| Hvor personen sto fast eller måtte gjette (spørsmål 10) | M2 opplevde ikke README-en som uklar |
| Hjelp underveis (spørsmål 11) | **Ja, KI-assistent,** til «et lokalt problem med kjøring av scripts i Windows». Ingen hjelp fra andre personer. KI-assistenten foreslo `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`, og M2 kjørte den. README-en dekker feilen med `npm.cmd` ([README-en](../../README.md), under «Kjøre appen lokalt»), og M2 er usikker på om linjen ble sett. **Hjelpen gjaldt altså noe README-en dekker** (regelen i punkt 5) |
| Skjermbilder mottatt og sett (ikke committet) | ja, mottatt og kontrollert av Kevin |
| Oppfølgingsspørsmål fra Kevin, og svaret | **Avvik fra opplegget:** opplegget tillater ett oppfølgingsspørsmål. Kevin stilte åtte, alle etter testen. Først fire om kontrollsteget og CV-en, hjelpen underveis, et skjermbilde av resultatet og Node-versjonen. Så fire for å avgjøre SM-6: feilmeldingen, hva KI-assistenten foreslo, om linjen i README-en ble sett, og om Node 26 fantes fra før. Ingen av dem hjalp M2 med oppsettet |
| Feilmeldinger | `npm.ps1 cannot be loaded because running scripts is disabled on this system.` (PSSecurityException / UnauthorizedAccess) i PowerShell |
| Valgfritt: forsto «Mangler» (P6, spørsmål 12) | ja (Kevin) |

**Konklusjon SM-6: ikke bestått** (avgjort 2026-12-12 etter regelen i punkt 5, låst før testen).
- **M2 klarte alle tre punktene under «Mål»:** tre kommandoer, alle fire fanene og kontrollsteget med en fiktiv CV.
- **Men ikke uten hjelp til noe README-en dekker.** PowerShell-feilen ble løst med en KI-assistent, og README-en har løsningen. Melding B forbød KI-assistenter, unntatt til å installere Git eller Node.js.
- **Ingen M3 innen fristen 2026-12-12,** så SM-6, NFR-7 og FR-23 til FR-26 føres som ikke bestått (fristregelen i opplegget).
- **Funksjonene virket for begge:** demomodus, alle fire fanene og meldingen om nøkkel. Både M1 og M2 fikk appen til å kjøre fra README-en med de tre kommandoene. Det som ikke holdt, er at det skjedde uten hjelp.

**Skjermbilder:** nye skjermbilder av den endelige versjonen i `docs/skjermbilder/` (forsiden og alle fire fanene i eksempelet). Tatt: 2026-12-08 av Sondre i produksjonen (`f6debd2`). `forside.png` er byttet ut, `eksempel-brev.png` viser eksempelet med alle fire fanene og brevfanen åpen, og `resultat-egen-cv.png` viser resultatet med egen CV i v1 (fiktiv CV fra `testdata/par-2-it-support`). Det gamle `resultat.png` fra 2026-11-20 er slettet. Alle viser bare fiktive data.

## Del 2: manuelle kontroller i nettleseren (SM-9)

**Utført av:** Sondre **Dato:** 2026-12-08 **Nettleser og maskin:** Chrome på Windows

**Versjonen:** commit-SHA-en til den aktive produksjonsutrullingen i Vercel: `f6debd2` (Vercel-statusen på commiten er *success*, 2026-12-08). Koden i `src/` er den samme som i PR 2 (`0731983`).

**Rammer:**
- Bare `https://g69-cv-assistent.vercel.app`, *Prøv med eksempel* og fiktive data fra `testdata/`.
- **Trykk aldri *Analyser* eller *Generer på nytt* etter en opplasting eller en redigering av CV-teksten.** Produksjonen har nøkkel, og bare det uendrede eksempelet bruker lagrede svar. Alt annet er et betalt kall til språkmodellen.
- Filopplasting (FR-1) leser filen bare i nettleseren. Stopp etter kontrollsteget.

| Krav | Hva som kontrolleres | Resultat | Merknad |
|---|---|---|---|
| FR-1 Laste opp CV-fil | Last opp `testdata/par-1-butikk-bank/cv.docx`, `testdata/par-4-tokolonne-hotell/cv.pdf` og en TXT-fil. Teksten vises i kontrollsteget. En fil som ikke støttes, gir en forståelig melding | bestått | |
| FR-3 Kontrollsteg | Teksten kan redigeres i kontrollsteget (stopp der). *Endre CV-tekst* fra resultatet i eksempelet tar deg tilbake til teksten | bestått | |
| FR-4 Legge inn annonse | Annonsen kan limes inn. For kort eller tom annonse gir en melding. Merknaden om språk vises | bestått | |
| FR-5 Personvern og bekreftelse | Personvernboksen viser leverandøren. Uten avkrysning kan *Analyser* ikke brukes. Ikke trykk *Analyser* etter avkrysningen | bestått | Se avviket fra rammene under tabellen |
| FR-13 Treffprosent som veiledende | I gap-analysen for eksempelet står «veiledende treff, ikke en ATS-score» ved treffprosenten | bestått | |
| FR-18 Redigere alt | I eksempelet kan teksten i hver fane redigeres. Kategoriene, beleggene, treffprosenten og nøkkelordene har ingen redigeringsfelt i redigeringsmodus | bestått | |
| FR-19 Generere én del på nytt | *Generer på nytt* i én fane i eksempelet endrer bare den fanen. Etter en redigering spør appen først, og *Avbryt* beholder redigeringen | bestått | |
| FR-20 Kopiere | *Kopier* gir ren tekst som kan limes inn i et annet program | bestått | |
| FR-21 Ny analyse | *Ny analyse* ber om bekreftelse. *Avbryt* beholder resultatet, og en bekreftelse tømmer resultatet og flytter fokus til starten | bestått | |

**Avvik fra rammene:** *Analyser* ble trykket én gang i produksjonen med CV-en og annonsen fra `testdata/par-2-it-support`. Skjermbildet `docs/skjermbilder/resultat-egen-cv.png` er fra dette kallet. Det ga ett betalt kall til OpenAI, ca. 0,02 kr (SM-8), med bare fiktive data. Kallet er ikke en del av kontrollene over.

**NFR-5** er avgjort 2026-12-05 av Kevin og Sondre: bestått, med de små språkfeilene i merknaden i `verifisering-sm-9.md`.

**Konklusjon del 2:** alle ni kravene er bestått (FR-1, FR-3, FR-4, FR-5, FR-13 og FR-18 til FR-21). Ført per krav i `verifisering-sm-9.md`.
