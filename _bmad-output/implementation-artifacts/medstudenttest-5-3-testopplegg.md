# Testopplegg: medstudenttest av README-en (story 5.3, SM-6)

**Mål (SM-6, NFR-7, FR-23 til FR-26):** en medstudent utenfor gruppen kloner repoet på sin egen maskin, uten prosjektet og uten API-nøkkel, og starter appen bare ved å følge README-en. Testen er bestått når alt dette holder:
1. Appen starter i demomodus med høyst tre kommandoer fra README-en: `git clone`, `npm ci` og `npm run dev`, med `cd` inn i mappen.
2. *Prøv med eksempel* viser alle fire fanene: gap-analysen, søknadsbrevet, CV-forbedringene og ATS-forslagene.
3. Kontrollsteget virker med medstudentens egen CV.

Det som var uklart i README-en, rettes etterpå (akseptansekriteriet i `epics.md`, story 5.3).

**Dette er ikke brukertesten fra 2.8.** SM-10 er allerede verifisert der og gjentas ikke. Testen bruker ikke språkmodellen, koster ingenting og trenger ingen godkjenning av analyser.

> **Endret 2026-12-05, før testen (Kevin og Sondre):** testen gjøres **skriftlig**. Kevin sender oppgaven og skjemaet på melding, medstudenten gjør testen alene, og svarer på skjemaet etterpå. Opprinnelig skulle en av oss se på, fysisk eller på Teams med skjermdeling.
> - **Grunnen:** det er lettere å få noen til å stille opp før fristen, og testen ligner mer på det sensor gjør: alene, uten hjelp fra gruppen.
> - **Det vi taper:** vi ser ikke hvor personen nøler, leser på nytt eller gjetter. Vi får bare det personen selv husker og forteller, og vi kan ikke kontrollere at README-en ble fulgt bokstavelig. Dette føres som en svakhet i resultatfilen og i refleksjonsrapporten.
> - **Uendret:** målet, de tre punktene for å bestå og regelen i punkt 5.

> **Presisert 2026-12-08, etter M1 og før M2 (Kevin og Sondre):** melding B sier nå uttrykkelig at KI-assistenter ikke skal brukes, og spørsmål 11 spør om det.
> - **Grunnen:** M1 brukte en KI-assistent. Den leste README-en og ga stegene ett om gangen, og den utførte det meste av punkt 2 og 3 i nettleseren. Etter regelen i punkt 5 gir M1 ikke SM-6 bestått. Alle svarene fra M1 beholdes og føres i resultatfilen.
> - **Uendret:** målet, de tre punktene for å bestå og regelen i punkt 5. Presiseringen gjelder fra M2. M2 får README-en med rettingene etter M1.

**Varighet:** 15–30 minutter for medstudenten, mest installasjon. Ett gyldig forsøk er nok.

**Frist:** testen er gjennomført innen 2026-12-12, så README-rettinger rekker innleveringen 2026-12-15. Finnes det ingen medstudent innen fristen, eller består ikke testen, føres SM-6, NFR-7 og FR-23 til FR-26 som ikke bestått med begrunnelse i `verifisering-sm-9.md` og i refleksjonsrapporten.

**Resultatene** føres i [`medstudenttest-5-3-resultater.md`](medstudenttest-5-3-resultater.md).

## Personvern

- **CV-en blir i nettleseren.** Uten API-nøkkel sender appen ingenting til en språkmodell. Med egen CV i demomodus gir *Analyser* bare en melding om at full analyse krever nøkkel.
- **Fiktiv CV er greit:** medstudenten kan bruke en CV fra `testdata/`. Kontrollsteget virker likt, men da er det ikke testet med egen CV. Noter i så fall valget i resultatfilen.
- **Skjermbildene fra medstudenten** skal bare vise appen med eksempelet, aldri en CV. De committes ikke. De brukes bare til å bekrefte svarene og slettes etterpå.
- **Ingenting om personen i repoet:** navn, kontaktinformasjon, CV-tekst, sitater fra CV-en og skjermbilder med CV-en skal aldri stå i repoet, i sesjonsloggene, i commit-meldinger, på GitHub eller i chatten med agenten. Personen kalles M1 (M2 ved et nytt forsøk). Ingen liste kobler M-numre til personer.

## 1. Før testen

- [ ] **Denne endringen er flettet til `main`,** så README-en og opplegget medstudenten møter, er de som gjelder.
- [ ] **Medstudent utenfor gruppen** er bekreftet. En kjenning som ikke tar emnet, eller noen i gruppen, teller ikke.
- [ ] **Medstudentens maskin** har ikke prosjektet fra før, og det er ingen `.env.local` med nøkkel. Spør om dette i meldingen.
- [ ] **Versjonen er ført:** commit-SHA-en på `main` når meldingen sendes, føres i resultatfilen. Testen gjelder den versjonen.

## 2. Meldingene

Kevin sender **melding A** først. Når personen har sagt ja, sender han **melding B** med oppgaven og skjemaet.

**Melding A, invitasjon:**

> Hei! Vi (Kevin og Sondre) leverer snart en app i IBE160. Sensor skal kunne starte den på sin egen PC bare ved å følge README-en på GitHub. Har du 20–30 minutter til å prøve det, så vi ser om README-en holder?
>
> Du trenger Git og Node.js (README-en sier hvilken versjon). Du trenger ingen API-nøkkel, og appen sender ingenting til en språkmodell når den kjører uten nøkkel. Hvis du vil, kan du prøve med din egen CV. Den blir bare i nettleseren din, og vi noterer verken navnet ditt eller noe fra CV-en. Du kan også bruke en fiktiv CV fra prosjektet.
>
> Du gjør det når det passer deg, innen [dato]. Kan du være med?

**Melding B, oppgaven og skjemaet:**

> Takk! Vi tester README-en, ikke deg. Gjør dette alene, og spør oss ikke underveis, fordi vi vil se om README-en holder uten hjelp. Ikke bruk KI-assistenter (som ChatGPT, Claude eller Copilot) eller hjelp fra andre, verken til å lese README-en, kjøre kommandoene, bruke appen eller svare på skjemaet. Hjelp til å installere Git eller Node.js er greit. Står du helt fast, skriv det ned i skjemaet og stopp der.
>
> Repoet: https://github.com/IBE160-2026/G69-heggdal-skogheim
>
> 1. Start appen på maskinen din ved å følge README-en, så bokstavelig som du kan. Noter hver kommando du kjører.
> 2. Når appen kjører: trykk *Prøv med eksempel* og åpne alle fire fanene.
> 3. Lim inn eller last opp en CV (din egen eller en fra mappen `testdata/`), sjekk at teksten ble riktig, lim inn en annonse og trykk *Analyser*. Får du en melding om at full analyse krever en API-nøkkel, er det riktig.
> 4. Ta gjerne ett skjermbilde av eksempelet med fanene synlige. Ikke ta skjermbilde av en CV.
>
> Svar på dette når du er ferdig (kopier og fyll inn):
>
> 1. Hadde du prosjektet eller en API-nøkkel på maskinen fra før? (ja/nei)
> 2. Operativsystem, og Node-versjon (`node -v`):
> 3. Hvilke kommandoer kjørte du, i rekkefølge? Virket alle? (skriv dem)
> 4. Startet appen, og så du banneret om demomodus? (ja/nei)
> 5. Viste *Prøv med eksempel* alle fire fanene? (ja/nei)
> 6. Kunne du lime inn eller laste opp en CV og se teksten i kontrollsteget? (ja/nei) Brukte du egen CV eller en fra `testdata/`?
> 7. Ga *Analyser* meldingen om at det krever en API-nøkkel? (ja/nei)
> 8. Omtrent hvor lang tid tok det fra du klonet til appen kjørte?
> 9. Fikk du feilmeldinger? Hvilke? (skriv dem, ikke lim inn noe fra CV-en)
> 10. Var noe i README-en uklart eller feil, eller måtte du gjette deg til noe? Hvor?
> 11. Brukte du en KI-assistent, eller spurte du noen om hjelp underveis? Til hva?
> 12. I eksempelet står noen krav under *Mangler*. Hva tror du det betyr for deg som søker?

## 3. Når svaret kommer

- **Før svaret i resultatfilen** med bare typer og steg, uten personopplysninger. Slett meldingene og skjermbildene etterpå.
- **Kevin kan stille ett oppfølgingsspørsmål** hvis et svar er uklart, for eksempel hvilken kommando som feilet. Han hjelper ikke med selve oppsettet.
- **Hjelp:** svarer personen ja på spørsmål 11, og hjelpen gjaldt noe README-en skulle dekket, gjelder regelen i punkt 5. Hjelp til å installere Git eller Node.js teller ikke, siden README-en bare sier hvilke versjoner som trengs.

## 4. Valgfritt spørsmål om «Mangler»

Spørsmål 12 er fra retroen for epic 2 (P6) og avgjør ikke SM-6. Noter om svaret viser at ordet er forstått.

## 5. Etterpå

- **README-feil:** hver uklarhet rettes i en egen liten PR, og rettingen føres i resultatfilen. Er rettingen stor, avgjør Kevin og Sondre om testen må tas på nytt med en ny medstudent.
- **Regelen for å bestå,** låst før testen:
  - **Bestått:** de tre punktene under «Mål» holder uten hjelp til noe README-en skulle dekket.
  - **Ble det gitt slik hjelp:** README-en rettes, og SM-6 er bestått først når en ny medstudent (M2) klarer det uten hjelp. Rekker vi ikke M2 innen fristen, føres SM-6 som ikke bestått, med rettingen beskrevet.
  - FR-23 til FR-26, NFR-7 og SM-6 får status i `verifisering-sm-9.md` i del B.
- **Personvern før PR-en:** Kevin kjører `git grep -i -F --untracked -f -` fra roten av repoet. For commit-meldingene skriver han først meldingene til en midlertidig fil utenfor repoet med `git log --all --format=%B --output=<fil>`, søker i fila med `grep -i -F -n -f - <fil>`, og sletter den etterpå. I PowerShell kalles grep med `& "C:\Program Files\Git\usr\bin\grep.exe"`. Fila inneholder bare commit-meldingene, ikke søkeordene. PR-teksten leses gjennom før den sendes. Personens navn, e-post og telefonnummer skrives inn på standard inn, ett per linje, og avsluttes med Ctrl+Z og Enter i PowerShell eller Ctrl+D i Git Bash. Resultatet skal være tomt. Søkeordene skrives aldri på kommandolinjen og lagres ikke noe sted.
  - **Kommandoen rettet 2026-12-08, før kontrollen ble kjørt:** den opprinnelige kommandoen for commit-meldingene, `git log --all --format=%B | grep -i -F -f -`, kan ikke virke. Røret gjør loggen til standard inn for grep, og da kan ikke søkeordene leses inn der. Bare måten kommandoen kjøres på er endret. Hva som søkes etter og hvor, og kravene om tomt resultat og om at søkeordene ikke lagres, er uendret.
  - **Metoden i Windows PowerShell 5.1, 2026-12-08:** søket i commit-meldingene med `grep.exe` fra Git for Windows feilet i PowerShell 5.1. Første forsøk ga «Interrupted system call», og det andre ga exitkode 768. Grep leste altså ikke søkeordene pålitelig fra konsollen. I PowerShell gjøres søket derfor med et skript uten grep og uten midlertidig fil:
    - Skriptet leser søkeordene skjult med `Read-Host -AsSecureString`.
    - Det henter meldingene med `git log --all` som UTF-8 og sammenligner uten hensyn til store og små bokstaver.
    - Det skriver bare commit-hash og søkeordets nummer, aldri søkeordet eller teksten som traff.

    Metoden er prøvd med ufarlige ord, og antallet treff stemte med `git log --all -i -F --grep`. Skriptet og prøven står i sesjonsloggen `983-2026-12-08-17-52-10-readme-rettinger-for-m2.md`.
  - **Treff i filene som ikke gjelder personen:** et fornavn alene kan finnes i filer som ikke har med testen å gjøre, som fiktive navn i BMADs testkode. Et slikt treff er avklart først når filene er listet med `git grep -l`, og det er bekreftet at treffet ikke gjelder personen. Kontrollen er ikke ferdig før alle treff er avklart og commit-meldingene er kontrollert.
