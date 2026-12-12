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
- **Personvernkontrollen, oppdatert etter Kevins forsøk:**
  - **Søket i filene:** kontrollsøket på Kevins etternavn ga treff, så innlesingen virket. Søket med opplysningene om M1 ga først exitkode 0, med synlige treff på et fiktivt fornavn i BMADs testkode. Treffene gjelder etter det Kevin så ikke M1, men de er ikke avklart fil for fil ennå. Et nytt søk uten fornavnet alene ga exitkode 1, altså ingen treff. Kontrollen er ikke ferdig.
  - **Søket i commit-meldingene:** `grep.exe` fra Git for Windows feilet i Windows PowerShell 5.1. Første forsøk ga «Interrupted system call», og det andre ga exitkode 768. Årsaken er ikke undersøkt nærmere. Grep leste ikke søkeordene pålitelig fra konsollen, så metoden ble byttet ut.
  - **Ny metode:** et skript i Windows PowerShell 5.1 uten grep, uten rør inn på standard inn og uten midlertidig fil. Det ligger utenfor repoet. Søkeordene leses skjult med `Read-Host -AsSecureString`, og `git log --all` leses som UTF-8. Sammenligningen tar ikke hensyn til store og små bokstaver, og utskriften er bare commit-hash og søkeordets nummer. Exitkodene er 0 for treff, 1 for ingen treff og 2 for feil.
  - **Prøven med ufarlige data** (`-Testord`, PowerShell 5.1.26100):
    - Skriptet søkte i 664 commit-meldinger.
    - Treffene var 4 for `heggdal` og 105 for `MÅLING`, og begge tallene stemte med `git log --all -i -F --grep`. Det viser at både store og små bokstaver og æøå virker.
    - Et ord som ikke finnes, ga 0 treff og exitkode 1.
    - Omformingen av den skjulte inndataen ble prøvd for seg, også med en tom linje.
    - En første prøve med `-File` var ugyldig, fordi lista med testord ble sendt som én tekst. Den ble gjentatt med `-Command`.
  - **`medstudenttest-5-3-testopplegg.md`, punkt 5:** problemet med grep er ført inn, med den nye metoden for PowerShell. Opplegget sier også at et treff på et fornavn alene er avklart først når filene er listet med `git grep -l` og det er bekreftet at treffet ikke gjelder personen. Kravene er uendret.
  - **Skriptet** (inneholder ingen personopplysninger):

    ```powershell
    # Søker etter søkeord i alle commit-meldinger (git log --all) i repoet i gjeldende mappe.
    # Bare Windows PowerShell 5.1 og git.exe: ingen grep.exe, ingen rør inn på standard inn, ingen midlertidig fil.
    # Interaktivt (uten -Testord): søkeordene leses skjult med Read-Host -AsSecureString, ett per linje,
    # og en tom linje avslutter. De vises ikke på skjermen, havner ikke i historikken og skrives ikke til fil.
    # Utskriften viser bare commit-hash og søkeordets nummer, aldri søkeordet eller teksten som traff.
    # Exitkode som grep: 0 = treff, 1 = ingen treff, 2 = feil.
    param([string[]]$Testord)

    $ErrorActionPreference = 'Stop'
    try {
        if (-not (Test-Path .git)) { throw 'Kjør skriptet fra roten av repoet.' }

        $ord = @()
        if ($Testord) {
            $ord = $Testord
        } else {
            $i = 1
            while ($true) {
                $s = Read-Host -AsSecureString "Søkeord $i (tom linje = ferdig)"
                $t = [Net.NetworkCredential]::new('', $s).Password
                $s.Dispose()
                if ([string]::IsNullOrEmpty($t)) { break }
                $ord += $t.Trim()
                $i++
            }
        }
        if ($ord.Count -eq 0) { throw 'Ingen søkeord.' }

        # git skriver UTF-8. Uten dette leser PowerShell 5.1 utdataene med konsollens tegntabell, og æøå blir feil.
        $forrige = [Console]::OutputEncoding
        [Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
        try {
            # %x1e skiller commits, %x1f skiller hash og melding.
            $raa = (& git log --all --format='%H%x1f%B%x1e') -join "`n"
            if ($LASTEXITCODE -ne 0) { throw "git log feilet med kode $LASTEXITCODE." }
        } finally {
            [Console]::OutputEncoding = $forrige
        }

        $commits = $raa -split [char]0x1e | Where-Object { $_.Trim() }
        $treff = 0
        foreach ($c in $commits) {
            $deler = $c.Trim() -split [char]0x1f, 2
            $hash = $deler[0].Substring(0, 7)
            $melding = $deler[1]
            for ($n = 0; $n -lt $ord.Count; $n++) {
                if ($melding.IndexOf($ord[$n], [StringComparison]::OrdinalIgnoreCase) -ge 0) {
                    "Treff: commit $hash, søkeord nr. $($n + 1)"
                    $treff++
                }
            }
        }
        "Søkte i $($commits.Count) commit-meldinger med $($ord.Count) søkeord. Treff: $treff."
        $ord = $null; $t = $null
        if ($treff -gt 0) { exit 0 } else { exit 1 }
    } catch {
        "Feil: $($_.Exception.Message)"
        exit 2
    }
    ```
- **Testantallet:** `README.md` sier nå «1588 enhets- og komponenttester», etter Sondres godkjenning. Sondre har rettet tallet i `verifisering-sm-9.md` og disposisjonen på sin gren, og de filene er ikke endret her.
- **Fra Sondre:** M1 er ferdig dokumentert av Sondre, og testen gjaldt commit `2130cd1`. M2 bør helst ta IBE160 dette semesteret. Kravene til testpersonen og beståttkriteriene er uendret.
- **Personvernkontrollen, resultat** (Kevin, i et eget PowerShell-vindu, søkeordene bare skrevet inn):
  - **Filene:** fornavnet alene ga ett treff, i `.claude/skills/bmad-forge-idea/scripts/tests/test_resolve_personas.py`. Treffet er falskt positivt. Fila kom inn med `0dcc9c7` 2026-10-27, «Legg til BMAD-oppsett», som Sondres installasjon av BMAD (92 filer under `.claude/skills/bmad*`). Den er ikke endret siden og er en enhetstest for BMADs personas, lagt inn før testopplegget fantes. Ingen andre filer ga treff. Søket med resten av opplysningene om M1 ga exitkode 1.
  - **Commit-meldingene** (med skriptet): kontrollsøket på `Heggdal` ga 4 treff og exitkode 0. Søket med opplysningene om M1 i 666 commit-meldinger ga ingen treff. 666 er de 664 fra prøven og `1226084` og `2ed104f`.
  - **Opprydding:** den midlertidige fila fra forsøket med grep er slettet, og vinduet er lukket.
  - **Ikke dekket:** sluttkontrollen fant at `origin/main` hadde fått tre commits fra Sondre etter søket (`7824ff9`, `a3a1d09` og fletten `12bbd2d`, PR #102). De fører M1 inn i `medstudenttest-5-3-resultater.md`, og verken meldingene eller filene var med i søket. Søket må derfor gjentas når grenen er oppdatert mot `origin/main`.
- **Sluttkontrollen før push:**
  - Grenen er 8 commits foran `origin/main` og 3 bak. En prøvefletting med `git merge-tree` gir ingen konflikt, fordi PR #102 endrer andre filer.
  - Grenen endrer 4 filer: `README.md`, `medstudenttest-5-3-testopplegg.md`, denne loggen og `issues.md`. Ingen av Sondres filer, ingen kode, ingen `package.json` og ingen prompter er endret.
  - `lint` og `typecheck` er grønne, `npm test` ga 1588 av 1588, og `git diff --check` er ren.
  - Alle lokale lenker finnes. Skanningen av diffen etter nøkler og personopplysninger ga ingen treff.
- **Rebase på `origin/main` @ `12bbd2d` (PR #102), godkjent av Kevin:**
  - Rebasen er bare lokal og ga ingen konflikter. Grenen er nå 9 commits foran `origin/main` og 0 bak.
  - `git range-diff` viser «=» for alle 9 commits, og hele diffen mot `origin/main` er identisk med diffen før rebasen.
  - Commitene på grenen endrer bare de 4 filene våre, ingen av Sondres.
  - `git diff --check` er ren, og arbeidskopien er ren.
  - En lokal reservegren, `backup-for-rebase-readme`, peker på de gamle commitene og er ikke pushet.
  - Hashene over i denne loggen er fra før rebasen. Slik svarer de til de nye:

    | Før | Etter | Commit |
    |---|---|---|
    | `166b092` | `41255b2` | README-rettinger og presisert testopplegg |
    | `43bedad` | `c04bd87` | Logg |
    | `73fb328` | `397ae62` | esbuild-advarselen for begge npm-versjonene |
    | `b43b075` | `e306296` | Logg |
    | `eae2f00` | `69a42ee` | Kommandoen for personvernsøket rettet |
    | `c19db36` | `c9fd8fa` | Logg |
    | `1226084` | `012b593` | 1588 tester og søkemetoden for PowerShell 5.1 |
    | `2ed104f` | `8325acc` | Logg |
    | `f2b5f5b` | `52b6af1` | Logg |
- **Personvernkontrollen etter rebasen** (Kevin, i et eget PowerShell-vindu, med grenen på `036efb9` og Sondres PR #102 med):
  - **Filene:** `git grep` ga exitkode 0, men bare med treff i `.claude/skills/bmad-forge-idea/scripts/tests/test_resolve_personas.py`, som er avklart som falskt positivt over. Det var ingen nye treff, heller ikke i `medstudenttest-5-3-resultater.md`.
  - **Commit-meldingene** (med skriptet): 680 commit-meldinger søkt med 7 søkeord ga 0 treff og exitkode 1. De 680 er alle greinene, også Sondres tre commits fra PR #102 og reservegrenen.
  - **Konklusjon:** søket etter M1 i filene og i commit-meldingene er bestått, og alle treff er avklart. PR-teksten leses gjennom av Kevin før den sendes, og det er det siste kravet i punkt 5.
  - **Reservegrenen** `backup-for-rebase-readme` er slettet etter en ny kontroll. `git range-diff` viste «=» for alle 9 commits, og `README.md` og testopplegget var like på reservegrenen og på grenen.
- **Push og PR, godkjent av Kevin:**
  - Rett før pushen var `origin/main` fortsatt `12bbd2d`, og skanningen av den siste loggcommiten `6e9600a` ga ingen treff.
  - Grenen er pushet, og PR #103 er opprettet mot `main`: https://github.com/IBE160-2026/G69-heggdal-skogheim/pull/103. GitHub CLI finnes ikke på maskinen, så PR-en ble opprettet via GitHub-APIet med legitimasjonen git bruker.
  - PR-teksten er godkjent av Kevin med én presisering: M1 brukte Node 26, men årsaken er ukjent, fordi KI-assistenten anbefalte 24.x. Den gamle formuleringen i README-en var uansett upresis.
  - Status ved opprettelsen: åpen, kan flettes, CI-jobben `kontroll` i kø, og Vercel Preview Comments vellykket.
  - Sondre gjennomgår PR-en og fletter. Agenten fletter ikke.
- **Kontrollene:**
  - `lint` og `typecheck` er grønne, `npm test` ga 1588 av 1588, og `git diff --check` er ren.
  - Alle lokale lenker i de to filene finnes.
  - Skanningen av diffen etter nøkler, e-post, telefonnumre, fødselsnumre og brukernavn i stier ga ingen treff.
- **Ingen betalte kall.** Resultatfila, verifiseringstabellen og `sprint-status.yaml` er ikke endret.
- **`issues.md`:** tre punkter er lukket: Review Triage Log, «de fire testparene» og testantallet. Punktet om personvernkontrollen er oppdatert og står åpent. Punktene om DPF og SM-3 har fått Sondres bekreftelse som merknad.

### Åpne punkter
- **PR #103** venter på Sondres gjennomgang og fletting.
- **M2 innen 2026-12-12:**
  - Testen tas etter at README-PR-en er flettet, med melding B slik den står nå.
  - Personen bør helst ta IBE160 dette semesteret.
  - Commit-SHA-en føres, og egen CV brukes hvis personen vil.
  - Rekker vi ikke M2, føres SM-6 som ikke bestått.

## 2026-12-12 kl. 21:15 — Kevin Heggdal

### Oppgave
Kontrollere Sondres PR #105 (M2, SM-6, story 5.3 og epic 5) og PR #106 (PowerShell-linjen i README-en), gjennomføre personvernsøket med opplysningene om M2, flette PR-ene og få lokal `main` i takt. Deretter føre logg og `issues.md` før arbeidet med refleksjonsrapporten fortsetter.

### Plan
- Gjennomgangen av PR-ene og statusen på `main` var i lesemodus.
- Personvernsøket følger punkt 5 i [`medstudenttest-5-3-testopplegg.md`](../../_bmad-output/implementation-artifacts/medstudenttest-5-3-testopplegg.md). Kevin kjørte det selv i et eget PowerShell-vindu, og søkeordene er ikke delt med agenten.
- Sondre fører resultatene, `verifisering-sm-9.md` og statusene. Kevin fører bare sin egen logg og `issues.md`.

### Resultat
- **Gjennomgangen av PR #105** (`4b3270f`, 7 dokumentasjonsfiler):
  - SM-6 er riktig ført som ikke bestått etter den låste regelen. M2 klarte de tre punktene, men fikk KI-hjelp til PowerShell-feilen, som README-en dekker.
  - Agenten anbefalte først bestått, fordi opplysningene den hadde da, sa at M2 ikke hadde fått hjelp. Oppfølgingen viste KI-hjelpen, og anbefalingen falt bort.
  - Alle rader i `verifisering-sm-9.md` har endelig status, så SM-9 kan stå som bestått. Story 5.3 og epic 5 kan stå som `done`.
  - Fem valgfrie forbedringer ble vurdert og droppet. Ingen av dem påvirket konklusjonen.
- **Gjennomgangen av PR #106** (`1be2e59`, bare `README.md`): linjen om `npm.cmd` er flyttet til rett over kommandoene, og den sier at ExecutionPolicy ikke trenger å endres. Endringen er riktig og avgrenset.
- **Personvernsøket** (Kevin, før flettingen):
  - **Avvik:** opplegget sier at søket kjøres før PR-en. Her var PR-ene allerede opprettet, så søket ble kjørt på grenene på GitHub før flettingen.
  - **Filene:** kontrollsøket ga treff og exitkode 0. Søket etter M2 på `origin/story-5-3-m2` og `origin/readme-powershell-linje` ga ingen treff og exitkode 1.
  - **Commit-meldingene** (med skriptet over): kontrollsøket ga 4 treff og exitkode 0. Søket etter M2 i 680 commit-meldinger med 5 søkeord ga 0 treff og exitkode 1.
  - **PR-tekstene:** agenten så ingen personopplysninger i titlene og beskrivelsene, men kjenner ikke opplysningene om M2. Kevin har lest dem manuelt og bekrefter at det ikke var funn av personopplysninger om M2.
- **Testmaterialet** fra medstudenttestingen er slettet. Det er bekreftet av Kevin, og ikke teknisk kontrollert av agenten.
- **Flettingen:** Kevin flettet PR #106 (`5587154`) og deretter PR #105 (`cc3c4fc`), begge 2026-12-12 kl. 21:10. Sondre er informert.
- **Lokal `main`** er oppdatert med `git pull --ff-only` til `cc3c4fc`, er lik `origin/main` og hadde rent arbeidstre.
- **Kontrollen etter flettingen:**
  - Innholdet på `main` er likt det som ble gjennomgått. CI og Vercel er grønne på `cc3c4fc`, produksjonen svarer, og ingen PR-er er åpne.
  - Story 5.1–5.4 og epic 5 er `done`. Ingen stories er åpne.
  - Alle 91 grenene på GitHub utenom `main` er flettet. Lokalt har bare `logg-5-1-etter-fletting` en egen commit (`a209c3a`), og loggteksten i den står på `main`.
  - Innholdet i stashen fra 2.8 kom inn på `main` med PR #53. Ingen grener og ingen stash er slettet.
- **`issues.md`:** M2-punktet er lukket. De to Safari-punktene er lukket som ikke prøvd, ikke som løst. Opprydding av lokale grener og stashen er ført som nytt åpent punkt. Punktene om `EXPERIENCE.md` og logg 989 er lukket.
- **To dokumentasjonsrettelser i PR #108,** anbefalt av Sondre og godkjent av Kevin:
  - `EXPERIENCE.md`, punkt 5 for forberedelsessiden, stemmer nå med komponenttabellen og `kanGaaTilbake`: *Tilbake til resultatet* vises når det finnes en kjøring, også mens resultatet genereres og etter en feil.
  - Logg 989: brukernavnet er fjernet fra fem filstier i engangsskriptet. Stiene ligger fortsatt i git-historikken, som ikke er skrevet om.
- **Avklart med Sondre:** produksjonsmiljøet i Vercel står uendret til etter sensuren, retroen for epic 5 er grunnlag for 7.1–7.3 i refleksjonsrapporten, og SM-6 omtales i rapporten, for eksempel i 4.2 eller 7.2.
- **Ingen betalte kall.** Ingen kode er endret. Av dokumentene er bare `EXPERIENCE.md`, logg 989, denne loggen og `issues.md` endret av Kevin og agenten.

### Åpne punkter
- **Opprydding til slutt:** lokale grener og `stash@{0}` slettes først når Kevin godkjenner det. De flettede grenene på GitHub (B9) er slettet av Sondre 2026-12-12 (PR #107).
- Punktene om refleksjonsrapporten står fortsatt åpne i `issues.md`.
