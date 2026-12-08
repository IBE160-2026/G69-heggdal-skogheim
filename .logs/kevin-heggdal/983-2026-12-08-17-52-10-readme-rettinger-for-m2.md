# README-rettinger før M2

## 2026-12-08 kl. 17:52 — Kevin Heggdal

### Oppgave
M1 i medstudenttesten for story 5.3 del B er ikke gyldig, fordi en KI-assistent fulgte README-en for medstudenten og utførte det meste av punkt 2 og 3 i nettleseren. Kevin og Sondre beholder alle svarene fra M1 og de låste kriteriene, og tar en ny medstudent (M2). Før M2 skulle Kevin rette README-en og presisere testopplegget, slik Sondre har godkjent. Sondre har ansvaret for `medstudenttest-5-3-resultater.md`, `verifisering-sm-9.md`, `sprint-status.yaml` og den formelle avslutningen av 5.3 del B.

### Plan
- Vurderte M1 mot `medstudenttest-5-3-testopplegg.md` og akseptansekriteriet for 5.3:
  - Kommandoene utenom `cd` var 3: `git clone`, `npm ci` og `npm run dev`. `git --version` og `node -v` er sjekker av forutsetningene, og Node-installasjonen teller ikke.
  - KI-hjelpen gjaldt README-innhold, og KI-assistenten utførte punkt 2 og 3. Etter regelen i punkt 5 kreves M2.
  - M1 brukte Node 26 og en CV fra `testdata/` (par 2), ikke egen CV.
- Kevin stilte M1 ett oppfølgingsspørsmål. Svaret bekreftet at KI-assistenten utførte punkt 2 og 3 og hjalp med å formulere svarene.
- Rettingene ble godkjent av Sondre:
  1. Node-kravet.
  2. esbuild-advarselen, etter kontroll med en støttet Node-versjon.
  3. Melding B uten KI-assistenter, med datert presisering.
  4. De to README-punktene om Review Triage Log og «de fire testparene».
- Ikke endret: appens kode, `package.json`, promptene, akseptansekriteriene, beståttkriteriene og Sondres filer.

### Resultat
- **Grenen og versjonen:** grenen `readme-rettinger-for-m2` er laget fra `main` @ `685b8ea` (PR #101 flettet). PR #100 med oppryddingen er bevart på `main`.
- **Commit:** `166b092` er bare lokal, ikke pushet.
- **Kontrollen av esbuild:** gjort i en ny klone fra GitHub i scratchpad med Node 24.19.0 og npm 11.17.0, uten `.env.local`.
  - `npm ci` virket. Advarslene var «install scripts not yet covered by allowScripts» for `esbuild@0.28.2` og en `deprecated`-advarsel for eslint 9. Det var ingen feil.
  - `npm run dev` startet appen, og forsiden ga 200 med demokomponenten.
  - esbuild virker uten postinstall-skriptet: `transformSync` gikk, `tsx` startet, og `npm test` ga 1588 av 1588.
  - En tørrkjøring av testsettet med `--leverandor mistral --mock` ga 12 kjøringer og 0 feil, uten nøkkel og nettverk.
  - esbuild brukes bare av `tsx` og `vitest`/`vite`. `npm run dev` er `next dev` og bruker den ikke.
  - **Etter den nøyaktige advarselen fra M1** (Windows, Node v26.14.0, npm 11.21.3: `npm warn install-scripts … esbuild@0.28.2 (postinstall: node install.js)`, med forslaget `npm install-scripts ls` eller `npm install-scripts approve <pkg>`) ble kontrollen gjentatt i den samme klonen med `npx npm@11.21.3 ci` på Node 24.19.0. Advarselen kom ordrett likt også på støttet Node-versjon, og uten EBADENGINE. Med npm 11.17.0 er ordlyden den samme, men prefikset er `allow-scripts` og forslaget er `npm approve-scripts`. Advarselen følger altså npm-versjonen, ikke Node-versjonen. Etter installasjonen med npm 11.21.3 ga `npm run dev` 200 med demokomponenten, esbuild `transformSync` gikk, `npm test` ga 1588 av 1588, og tørrkjøringen med `--mock` ga 12 kjøringer og 0 feil. Skriptet ble ikke godkjent, og ingen npm-innstillinger ble endret. Node 24.15.0 nøyaktig er ikke prøvd. 24.19.0 er innenfor `>=24.15 <25`.
  - Observasjon: `next dev` lager en usporet `AGENTS.md` i en ny klone (Next 16.4). Den er ufarlig, og ingenting er endret for den.
- **`README.md`:**
  - Kravet er nå «Node.js 24, versjon 24.15 eller nyere, ikke 25 eller 26», med en setning om å velge versjon 24 ved nedlasting. README-en sier også at EBADENGINE kommer med alle andre versjoner.
  - Et nytt avsnitt forklarer esbuild-advarselen: hva den betyr, at den følger nyere npm, at den ikke hindrer oppstarten, og at skriptet ikke trenger godkjenning. Begge formene av kommandoen nevnes (`npm install-scripts approve` og `npm approve-scripts`), og kontrollen med npm 11.17.0 og 11.21.3 står med dato.
  - Testsettet: testpar 1–4 er standard, og testpar 5 kjøres med `--testdata`.
  - Review Triage Log: README-en nevner at seksjonen heter Review Findings i noen spec-er, og forklarer de tre spec-ene uten seksjonen. Spec-en for 2.4 del C deler gjennomgangen med spec-en for SM-1, 5.4 del A har funnene under Review Findings, og 5.1 er en måling med kontrollen i `vurdering-5-1-gap.md`. «I hver spec» er endret til «i spec-ene».
- **`medstudenttest-5-3-testopplegg.md`:**
  - En datert presisering 2026-12-08, etter M1 og før M2, med grunnen. Målet, de tre punktene og regelen i punkt 5 er uendret.
  - Melding B forbyr KI-assistenter og hjelp fra andre. Hjelp til å installere Git eller Node.js er fortsatt greit.
  - Spørsmål 11 spør om KI-assistenter.
  - **Punkt 5, personvernkontrollen:** kommandoen for commit-meldingene er rettet, med en datert merknad. Den gamle kommandoen, `git log … | grep -f -`, kunne ikke virke, fordi røret tar standard inn som grep trenger til søkeordene. Nå skrives meldingene til en midlertidig fil utenfor repoet med `git log --all --format=%B --output=<fil>`, fila søkes med `grep -i -F -n -f - <fil>` og slettes etterpå. Hva som søkes etter, kravet om tomt resultat og regelen om at søkeordene ikke lagres, er uendret. Kevin kjører kontrollen selv i et eget PowerShell-vindu, med et kontrollsøk på `Heggdal` først.
- **Kontrollene:**
  - `lint` og `typecheck` er grønne, `npm test` ga 1588 av 1588, og `git diff --check` er ren.
  - Alle lokale lenker i de to filene finnes.
  - Skanningen av diffen etter nøkler, e-post, telefonnumre, fødselsnumre og brukernavn i stier ga ingen treff.
- **Ingen betalte kall.** Resultatfila, verifiseringstabellen og `sprint-status.yaml` er ikke endret.
- **`issues.md`:** to punkter er lukket, Review Triage Log og «de fire testparene». Punktene om DPF og SM-3 har fått Sondres bekreftelse som merknad.

### Åpne punkter
- **Før PR-en:** Kevin kjører personvernsøket fra punkt 5 i opplegget med navnet og kontaktinformasjonen til M1 på standard inn. Det kan ikke agenten gjøre.
- **M2 innen 2026-12-12:**
  - Testen tas etter at README-PR-en er flettet, med melding B slik den står nå.
  - Commit-SHA-en føres, og egen CV brukes hvis personen vil.
  - Rekker vi ikke M2, føres SM-6 som ikke bestått.
- **Nytt funn, ikke rettet:** `README.md` sier «1573 enhets- og komponenttester», men `npm test` gir 1588. Det hører ikke til de godkjente rettingene, så det avklares med Sondre.
