# Testopplegg: medstudenttest av README-en (story 5.3, SM-6)

**Mål (SM-6, NFR-7, FR-23 til FR-26):** en medstudent utenfor gruppen kloner repoet på sin egen maskin, uten prosjektet og uten API-nøkkel, og starter appen bare ved å følge README-en. Testen er bestått når alt dette holder:
1. Appen starter i demomodus med høyst tre kommandoer fra README-en: `git clone`, `npm ci` og `npm run dev`, med `cd` inn i mappen.
2. *Prøv med eksempel* viser alle fire fanene: gap-analysen, søknadsbrevet, CV-forbedringene og ATS-forslagene.
3. Kontrollsteget virker med medstudentens egen CV.

Det som var uklart i README-en, rettes etterpå (akseptansekriteriet i `epics.md`, story 5.3).

**Dette er ikke brukertesten fra 2.8.** SM-10 er allerede verifisert der og gjentas ikke. Testen bruker ikke språkmodellen, koster ingenting og trenger ingen godkjenning av analyser.

**Varighet:** 15–30 minutter, mest installasjon. Testen gjøres fysisk eller på Teams med skjermdeling. Ett gyldig forsøk er nok.

**Frist:** testen er gjennomført innen 2026-12-12, så README-rettinger rekker innleveringen 2026-12-15. Finnes det ingen medstudent innen fristen, eller består ikke testen, føres SM-6, NFR-7 og FR-23 til FR-26 som ikke bestått med begrunnelse i `verifisering-sm-9.md` og i refleksjonsrapporten.

**Resultatene** føres i [`medstudenttest-5-3-resultater.md`](medstudenttest-5-3-resultater.md).

## Personvern

- **CV-en blir i nettleseren.** Uten API-nøkkel sender appen ingenting til en språkmodell. Med egen CV i demomodus gir *Analyser* bare en melding om at full analyse krever nøkkel.
- **Skjermdeling:** medstudenten kan bruke en fiktiv CV fra `testdata/` hvis de ikke vil vise sin egen. Kontrollsteget virker likt, men da er det ikke testet med egen CV. Noter i så fall valget i resultatfilen.
- **Ingenting om personen i repoet:** navn, kontaktinformasjon, CV-tekst, sitater fra CV-en og skjermbilder med CV-en skal aldri stå i repoet, i sesjonsloggene, i commit-meldinger, på GitHub eller i chatten med agenten. Personen kalles M1 (M2 ved et nytt forsøk). Ingen liste kobler M-numre til personer.

## 1. Før testen

- [ ] **Del A av 5.3 er flettet til `main`,** så README-en medstudenten leser, har linjen om at modellen stenges.
- [ ] **Medstudent utenfor gruppen** er bekreftet før testen. En kjenning som ikke tar emnet, eller noen i gruppen, teller ikke.
- [ ] **Medstudentens maskin** har ikke prosjektet fra før, og det er ingen `.env.local` med nøkkel.
  - Git og Node.js 24 kan installeres før testen hvis de mangler. README-en sier hvilken Node-versjon som trengs, og det er en del av det som testes.
- [ ] **Versjonen er ført:** commit-SHA-en på `main` som README-en kommer fra, føres i resultatfilen. Testen gjelder den versjonen.
- [ ] **Avtal hvem som leder og hvem som noterer.** Er dere to, gjør én hver ting.

## 2. Melding til medstudenten

> Hei! Vi (Kevin og Sondre) skal levere appen vår i IBE160, og sensor skal kunne starte den bare ved å følge README-en. Har du 20–30 minutter til å prøve det på din egen PC?
>
> Du trenger Git og Node.js (README-en sier hvilken versjon). Du trenger ingen API-nøkkel, og appen sender ingenting til en språkmodell når den kjører uten nøkkel. Hvis du vil, kan du prøve kontrollsteget med din egen CV. Den blir bare i nettleseren din. Vi noterer verken navnet ditt eller noe fra CV-en.
>
> Passer det [dag/tid]?

## 3. Gjennomføring

**Les dette høyt før start:**

> Vi tester README-en, ikke deg. Følg den så bokstavelig som du kan, og si høyt hva du tenker. Vi hjelper ikke underveis, for vi vil se om README-en holder alene.

**Oppgaven:**
1. Gi bare lenken til repoet: `https://github.com/IBE160-2026/G69-heggdal-skogheim`.
2. Si: «Start appen på maskinen din ved å følge README-en, og prøv den.»
3. Ikke hjelp. Står personen fast i over to minutter, noter hvor og hva som var uklart, og hjelp bare så mye at testen kan fortsette. Hver slik hjelp er et funn i README-en. Hjelp til å installere Git eller Node.js teller ikke, siden README-en bare sier hvilke versjoner som trengs.
4. Når appen kjører, be personen om å:
   - trykke *Prøv med eksempel* og åpne alle fire fanene
   - lime inn eller laste opp sin egen CV (eller en fra `testdata/`), kontrollere teksten og trykke *Analyser*
5. **Forventet i demomodus:**
   - Banneret sier «Demomodus: appen kjører uten API-nøkkel …».
   - *Analyser* med egen CV gir meldingen «Full analyse av din egen CV krever en API-nøkkel …». **Det er riktig oppførsel og ikke en feil.**

**Se etter og noter:**
- hver kommando personen kjørte, og om den virket (også `npm.cmd` på Windows)
- hvor personen nølte, leste på nytt eller måtte gjette
- feilmeldinger i terminalen eller i nettleseren
- om banneret for demomodus ble lagt merke til
- tiden fra kloning til appen kjørte

## 4. Spørsmål etter testen

- Var noe i README-en uklart eller feil? Hva?
- Var det noe du måtte gjette deg til?
- **Valgfritt (retro epic 2, P6), avgjør ikke SM-6:** «I eksempelet står noen krav under *Mangler*. Hva tror du det betyr for deg som søker?» Noter om svaret viser at ordet er forstått.

## 5. Etterpå

- **Før raden i resultatfilen** for hånd, bare med typer og steg, uten personopplysninger. Slett notater og meldinger etterpå.
- **README-feil:** hver uklarhet rettes i en egen liten PR, og rettingen føres i resultatfilen. Er rettingen stor, avgjør Kevin og Sondre om testen må tas på nytt med en ny medstudent.
- **Regelen for å bestå,** låst før testen:
  - **Bestått:** de tre punktene under «Mål» holder uten hjelp til noe README-en skulle dekket.
  - **Ble det gitt slik hjelp:** README-en rettes, og SM-6 er bestått først når en ny medstudent (M2) klarer det uten hjelp. Rekker vi ikke M2 innen fristen, føres SM-6 som ikke bestått, med rettingen beskrevet.
  - FR-23 til FR-26, NFR-7 og SM-6 får status i `verifisering-sm-9.md` i del B.
- **Personvern før PR-en:** den som ledet, kjører `git grep -i -F --untracked -f -` fra roten av repoet, og `git log --all --format=%B | grep -i -F -f -` for commit-meldingene. PR-teksten leses gjennom før den sendes. Personens navn, e-post og telefonnummer skrives inn på standard inn, ett per linje, og avsluttes med Ctrl+Z og Enter i PowerShell eller Ctrl+D i Git Bash. Resultatet skal være tomt. Søkeordene skrives aldri på kommandolinjen og lagres ikke noe sted.
