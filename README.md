# CV-assistent: se hva CV-en din dekker i en stillingsannonse

Gruppe G69 (Kevin Heggdal og Sondre Skogheim) i **IBE160 Programmering med KI** ved Høgskolen i Molde, høsten 2026.

Appen er for studenter og nyutdannede som søker jobb. Brukeren laster opp CV-en og limer inn en stillingsannonse. Appen viser krav for krav om CV-en dekker kravet (**Oppfylt**, **Delvis oppfylt** eller **Mangler**), siterer ordrett fra CV-en som belegg og gir ærlige råd der noe mangler. Belegget kontrolleres i kode, så et sitat som ikke står i CV-en, blir fjernet. Kjente svakheter står i [`kjente-svakheter-2-4.md`](_bmad-output/implementation-artifacts/kjente-svakheter-2-4.md). Appen har også et søknadsbrev, CV-forbedringer og ATS-forslag. I v1 vises de bare for eksempelet, se under.

| Forside | *Prøv med eksempel*: alle fire fanene | Egen CV i v1: bare gap-analysen |
|---|---|---|
| ![Forsiden med introteksten, personvernboksen, CV-panelet og annonsefeltet](docs/skjermbilder/forside.png) | ![Eksempelet med søknadsbrevet åpent og fanene for gap-analyse, søknadsbrev, CV-forbedringer og ATS-forslag](docs/skjermbilder/eksempel-brev.png) | ![Resultatet for en fiktiv CV fra testdata, med merknaden om at de andre delene bare vises i eksempelet, og gap-analysen med belegg fra CV-en](docs/skjermbilder/resultat-egen-cv.png) |

Skjermbildene er tatt 2026-12-08 i produksjonen (`f6debd2`), med fiktive data.

## Prøv appen

**Publisert:** https://g69-cv-assistent.vercel.app

- Trykk **Prøv med eksempel** øverst til høyre for å se alle fire fanene med en fiktiv CV og annonse: gap-analysen, søknadsbrevet, CV-forbedringene og ATS-forslagene. Det koster ingenting og sender ingenting til språkmodellen.
- Med egen CV: last opp en PDF, DOCX eller TXT, eller lim inn teksten, kontroller teksten, lim inn annonsen, kryss av for personvern og trykk **Analyser**. Fødselsnumre fjernes automatisk.
- Hver fane kan redigeres, kopieres som ren tekst og genereres på nytt.

**Hva egen CV får i v1:** gap-analysen. Søknadsbrevet er av for egen CV, fordi målingene viste at språkmodellen fortsatt kan dikte opp påstander (SM-2, se [beslutningsgrunnlaget](_bmad-output/implementation-artifacts/beslutningsgrunnlag-3-2-sm-2.md)). Story 5.4 prøvde en sterkere modell (`gpt-4.1`) for brevet. Målingen fant ingen oppdiktede eller forbudte påstander, men flere små udokumenterte utvidelser og en feil stillingstittel, og brevet besto ikke kriteriet. Derfor forblir det av (se [vurderingen](_bmad-output/implementation-artifacts/vurdering-5-4-brev.md)). CV-forbedringene er også av for egen CV, fordi to målinger fant udokumenterte påstander (story 4.1, se [vurderingen](_bmad-output/implementation-artifacts/vurdering-4-1-cv.md)). Det samme gjelder ATS-forslagene (story 4.2, se [vurderingen](_bmad-output/implementation-artifacts/vurdering-4-2-ats.md)). Flaggene står i [`src/lib/kontrakt/egenCvFlagg.ts`](src/lib/kontrakt/egenCvFlagg.ts) og [`src/lib/okt/brevFlagg.ts`](src/lib/okt/brevFlagg.ts).

Den publiserte appen bruker OpenAI `gpt-4.1-mini`. CV-teksten sendes til OpenAI og lagres ikke av appen. Bruk gjerne testdataene i [`testdata/`](testdata/) i stedet for en ekte CV.

**Måleresultatene for gap-analysen** (sluttmålingen i story 5.1, 24 kjøringer med frosset prompt): sjekklisten er bestått i 5 av 24 kjøringer (SM-1), ingen oppdiktning i 22 av 24 (SM-2), riktig kategori i 20 av 24 (SM-3), og 74 % av de forventede nøkkelordene er funnet, mot målet på 80 % (SM-4). Ingen av de fire målene er nådd, og avvikene er godtatt som kjente svakheter. Kriteriene er ikke endret i ettertid. Et testpar som aldri ble brukt i promptarbeidet (testpar 5), ga ingen oppdiktning og riktig kategori i 3 av 3. Svartiden var høyst 13,1 s (krav: 30 s). En analyse koster ca. 0,02 kr (krav: høyst 1 kr). Se [vurderingen](_bmad-output/implementation-artifacts/vurdering-5-1-gap.md) og [verifiseringen av alle krav](_bmad-output/implementation-artifacts/verifisering-sm-9.md).

**Modellen stenges 2027-01-14.** OpenAI fjerner `gpt-4.1-mini-2025-04-14` den dagen. Gap-analysen av egen CV virker til da. Etterpå gir *Analyser* en feilmelding. **Prøv med eksempel** virker alltid, fordi eksempelet bruker lagrede svar og ikke kaller modellen. Se [`kjente-svakheter-2-4.md`](_bmad-output/implementation-artifacts/kjente-svakheter-2-4.md), avsnitt 10.

## Kjøre appen lokalt

**Krav:** Node.js 24, versjon 24.15 eller nyere, ikke 25 eller 26 (`"engines": { "node": ">=24.15 <25" }`), og npm. Velg versjon 24 når du laster ned Node.js, ikke den nyeste. Med en annen versjon gir `npm ci` advarselen EBADENGINE. Eldre 24-versjoner gir den fordi jsdom krever 24.15.

Tre kommandoer, `git clone`, `npm ci` og `npm run dev`, med `cd` inn i mappen etter kloningen. **På Windows i PowerShell:** får du feilen «running scripts is disabled on this system», bruk `npm.cmd` i stedet for `npm` (`npm.cmd ci` og `npm.cmd run dev`). Du trenger ikke endre ExecutionPolicy.

```bash
git clone https://github.com/IBE160-2026/G69-heggdal-skogheim.git
cd G69-heggdal-skogheim
npm ci
npm run dev
```

Åpne http://localhost:3000. Uten API-nøkkel kjører appen i **demomodus**: et banner sier fra, og **Prøv med eksempel** virker fullt ut med alle fire fanene. Med egen CV i demomodus virker kontrollsteget, men analysen krever en nøkkel. Du trenger ingen `.env`-fil for å prøve appen.

Med nyere npm avslutter `npm ci` med en advarsel om at `esbuild` har et installasjonsskript som ikke er godkjent: «1 package has install scripts not yet covered by allowScripts», med `esbuild@0.28.2 (postinstall: node install.js)` på linjen under. Den er ventet. Nyere npm kjører ikke installasjonsskript som ikke er godkjent, så skriptet til esbuild hoppes over. Advarselen hindrer ikke oppstarten, for `npm run dev` bruker ikke esbuild. Bare testverktøyene bruker den (`npm test` og `npm run testsett`), og de virker også uten skriptet. Du trenger ikke godkjenne skriptet for å prøve appen. Kommandoen advarselen foreslår, varierer med npm-versjonen: `npm install-scripts approve` eller `npm approve-scripts`.

Kontrollert 2026-12-08 i en ny klone med Node 24.19.0, både med npm 11.17.0 og med npm 11.21.3, som var versjonen i medstudenttesten. Advarselen kom med begge. Med begge virket `npm ci`, `npm run dev`, `npm test` og en tørrkjøring av testsettet med `--mock`. Skriptet ble ikke godkjent.

### Miljøvariabler (valgfrie)

For ekte analyse kopierer du [`.env.example`](.env.example) til `.env.local` og fyller inn en nøkkel. `.env.local` er ignorert av git.

| Variabel | Betydning | Standard |
|---|---|---|
| `LLM_LEVERANDOR` | `openai` eller `mistral` | `mistral` (se under) |
| `OPENAI_API_KEY` / `MISTRAL_API_KEY` | Nøkkelen til den valgte leverandøren. Uten nøkkel: demomodus | tom |
| `LLM_MODELL` | Modellnavnet | `gpt-4.1-mini` (OpenAI), `mistral-medium-latest` (Mistral) |
| `GRENSE_PER_MINUTT` / `GRENSE_PER_DOGN` | Grenser for antall analyser | 10 per minutt, 200 per døgn |

Nøkkelen leses bare på serveren og sendes aldri til nettleseren.

**Hvorfor Mistral er standard lokalt:** arkitekturen satte Mistral som standard fordi en leverandør i EU ble foretrukket, og valget skulle avgjøres ved måling. Målingen i story 2.4 valgte OpenAI, fordi Mistral ikke besto kravet til riktig kategori (SM-3). Den publiserte appen setter derfor `LLM_LEVERANDOR=openai` i Vercel. Standarden i koden er ikke endret, så lokalt uten `LLM_LEVERANDOR` viser personvernboksen Mistral. Sett `LLM_LEVERANDOR=openai` for å kjøre som den publiserte appen.

## Tester og kvalitetssjekker

```bash
npm test            # Vitest: 1588 enhets- og komponenttester
npm run lint        # ESLint, også regler for lag og forbudte klasser
npm run typecheck   # TypeScript
npm run build       # produksjonsbygg
```

De samme fire kjøres i GitHub Actions på hver PR ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)). Nesten alle testnavnene starter med kravet de tester (for eksempel `FR-9:` eller `UX-DR10:`), så testene kan spores tilbake til PRD-en eller UX-spesifikasjonen. Testene trenger verken nøkkel eller nettverk.

Kvaliteten på svarene fra språkmodellen måles med testsettet under, mot fasitene i [`testdata/`](testdata/) og sjekklisten i [`testdata/sjekkliste.md`](testdata/sjekkliste.md).

### Testsettet (måling av språkmodellen)

`npm run testsett` kjører testpar 1–4, som ligger rett under `testdata/`, tre ganger gjennom den samme pipelinen som appen (testpar 5 kjøres med `--testdata`, se under), og skriver en rapport til [`testsett-rapporter/`](testsett-rapporter/). Standard er gap-analysen, med kategorier, belegg, nøkkelord, treffprosent, tokens, varighet og kostnad. Med `--del brev`, `--del cv` eller `--del ats` lages gap-analysen én gang per par, og så måles den valgte delen med sjekklisten og indikatorer for mulige udokumenterte påstander. Skriptet kjøres ikke i CI. Betalte målinger følger [kjøreboka](_bmad-output/implementation-artifacts/kjorebok-betalte-tester.md).

```bash
# Tørrkjøring uten nøkkel og uten nettverk (demosvaret for alle parene)
npm run testsett -- --leverandor mistral --mock

# Ekte måling. Nøkkelen (MISTRAL_API_KEY eller OPENAI_API_KEY) leses fra .env.local.
npm run testsett -- --leverandor openai --pris-inn <kr> --pris-ut <kr>
```

- `--leverandor mistral|openai` er påkrevd.
- `--pris-inn` og `--pris-ut` er kroner per million input- og output-tokens. De er påkrevd ved ekte kjøring og står ikke i koden.
- `--modell <navn>`, `--ganger <antall>` (standard 3), `--par <mappe>` (for eksempel `par-2-it-support`) og `--del gap|brev|cv|ats` (standard `gap`) er valgfrie.
- `--testdata <mappe>` bruker en annen mappe med testpar. Testpar 5 ligger i `testdata/sluttmaling/` og ble holdt utenfor promptarbeidet. Det ble bare kjørt i sluttmålingen i story 5.1, med `--testdata testdata/sluttmaling`.
- `--modell-brev <navn>` sender brevkallene til en egen modell med samme leverandør, og gjelder bare `--del brev`. Gap-analysen bruker fortsatt `--modell`. Ved ekte kjøring kreves `--pris-inn-brev` og `--pris-ut-brev`, og rapporten viser begge modellene og priser brevet for seg (story 5.4).

Rapporter fra ekte målinger committes. [`testsett-rapporter/README.md`](testsett-rapporter/README.md) viser hvilke rapporter som er de endelige. Tørrkjøringer får `-mock` i filnavnet og ignoreres av git. Loggen fra en tørrkjøring med `--mock` viser `"modus":"ekte"`. Det er ventet: skriptet setter en falsk nøkkel, så par 2–4 ikke avvises med `demo_krever_nokkel`, men når mock-klienten. Rapporten er merket som tørrkjøring i overskriften og i en merknad. Fremgangsmåten og leverandørvalget står i kjørebøkene for story 2.4 ([del B](_bmad-output/implementation-artifacts/kjorebok-2-4-del-b.md), [del C](_bmad-output/implementation-artifacts/kjorebok-2-4-del-c.md)) og i [vurderingen av leverandørvalget](_bmad-output/implementation-artifacts/vurdering-2-4-leverandorvalg.md).

## Mappestruktur

```
src/
  app/                 Next.js App Router: siden og API-rutene (/api/status, /api/generer/[resultatdel])
  components/          React-komponenter. ui/ er shadcn/ui
  lib/
    kontrakt/          Typer og zod-skjemaer som deles mellom klient og server
    kjerne/            Ren logikk uten I/O: beleggkontroll, treffprosent, maskering av fødselsnummer
    innlesing/         Lesing av PDF, DOCX og TXT i nettleseren
    llm/               Port mot språkmodellen, adaptere for OpenAI og Mistral, prompter og demosvar
    pipeline/          Fast rekkefølge per kall: validering, grenser, språkmodell, kontroll
    okt/               Tilstanden i økten (useReducer), ingenting lagres
scripts/               Testsettet
testdata/              Fem fiktive testpar med fasit (par 5 i sluttmaling/), og robusthetstester
testsett-rapporter/    Resultatene fra målingene
docs/skjermbilder/     Skjermbildene i denne README-en
_bmad-output/          Planlegging og gjennomføring med BMAD (se under)
.logs/                 Sesjonslogger og åpne punkter per person
```

Lagene og reglene mellom dem står i [arkitekturen](_bmad-output/planning-artifacts/architecture/architecture-G69-heggdal-skogheim-2026-11-03/ARCHITECTURE-SPINE.md), og ESLint håndhever dem.

## Prosess og dokumentasjon

Vi bruker [BMAD](https://github.com/bmad-code-org/BMAD-METHOD) med Claude Code. Planen er laget først, og hver story bygges fra den.

**Planlegging** ([`_bmad-output/planning-artifacts/`](_bmad-output/planning-artifacts/)):

| Dokument | Innhold |
|---|---|
| [Product brief](_bmad-output/planning-artifacts/briefs/brief-G69-heggdal-skogheim-2026-09-17/brief.md) | Problem, målgruppe og avgrensning |
| [Research](_bmad-output/planning-artifacts/research/research-og-brainstorming.md) | Tekstuttrekk, norsk språk, kostnad, personvern, brukerbehov og lignende løsninger |
| [PRD](_bmad-output/planning-artifacts/prds/prd-G69-heggdal-skogheim-2026-10-29/prd.md) | Krav (FR, NFR) og suksessmål (SM) |
| [UX: DESIGN.md](_bmad-output/planning-artifacts/ux-designs/ux-G69-heggdal-skogheim-2026-10-30/DESIGN.md) og [EXPERIENCE.md](_bmad-output/planning-artifacts/ux-designs/ux-G69-heggdal-skogheim-2026-10-30/EXPERIENCE.md) | Utseende, oppførsel, tekster og tilgjengelighet, med [skisser](_bmad-output/planning-artifacts/ux-designs/ux-G69-heggdal-skogheim-2026-10-30/mockups/) |
| [Arkitektur](_bmad-output/planning-artifacts/architecture/architecture-G69-heggdal-skogheim-2026-11-03/ARCHITECTURE-SPINE.md) ([oversikt](_bmad-output/planning-artifacts/architecture/architecture-G69-heggdal-skogheim-2026-11-03/ARKITEKTUR-OVERSIKT.md)) | Arkitekturbeslutninger (AD-1 til AD-15) med begrunnelse |
| [Epics og stories](_bmad-output/planning-artifacts/epics.md) | Stories med akseptansekriterier, sporet til FR, NFR, AD og UX-DR |
| [Endringsforslag 2026-11-18](_bmad-output/planning-artifacts/sprint-change-proposal-2026-11-18.md) | Planen endret etter tilbakemelding fra faglærer |
| [Endringsforslag 2026-12-01](_bmad-output/planning-artifacts/sprint-change-proposal-2026-12-01.md) | Søknadsbrevet for egen CV tatt ut av v1 (SM-2), ny story 5.4 |
| [Endringsforslag 2026-12-02](_bmad-output/planning-artifacts/sprint-change-proposal-2026-12-02.md) | CV-forbedringene og ATS-forslagene for egen CV tatt ut av v1 (SM-2) |
| [Endringsforslag 2026-12-05](_bmad-output/planning-artifacts/sprint-change-proposal-2026-12-05.md) | Sluttmålingen av gap-analysen (story 5.1): SM-1 til SM-4 godtatt som kjente svakheter |

**Gjennomføring** ([`_bmad-output/implementation-artifacts/`](_bmad-output/implementation-artifacts/)):

- [`sprint-status.yaml`](_bmad-output/implementation-artifacts/sprint-status.yaml) viser status for hver story.
- Hver story har en **spec** (`spec-*.md`). Spec-en er godkjent av en av oss før koden skrives, og den er instruksen KI-agenten implementerer fra. Seksjonen **Review Triage Log** viser hvert funn fra kodegjennomgangen og hva vi gjorde med det: rettet, utsatt eller avvist med begrunnelse. Se for eksempel [story 2.6](_bmad-output/implementation-artifacts/spec-2-6-redigere-kopiere-og-generere-gap-analysen-paa-nytt.md). I noen spec-er heter seksjonen **Review Findings**. Tre spec-er har ingen slik seksjon:
  - [Spec-en for 2.4 del C](_bmad-output/implementation-artifacts/spec-2-4-del-c-nokkel-bare-i-vercel-og-forbruk-per-nokkel.md) deler gjennomgangen med [spec-en for SM-1](_bmad-output/implementation-artifacts/spec-2-4-sm-1-fasit-par-3-samarbeid.md), og triageloggen står der.
  - [Spec-en for 5.4 del A](_bmad-output/implementation-artifacts/spec-5-4-del-a-modellflagg-for-brevet.md) har funnene under **Review Findings**.
  - [Spec-en for 5.1](_bmad-output/implementation-artifacts/spec-5-1-testsettet-paa-den-endelige-versjonen.md) er en måling og har ingen triagelogg. Kontrollen av målingen står i [vurderingen](_bmad-output/implementation-artifacts/vurdering-5-1-gap.md).
- [`deferred-work.md`](_bmad-output/implementation-artifacts/deferred-work.md) samler funn vi har valgt å utsette.
- [`verifisering-sm-9.md`](_bmad-output/implementation-artifacts/verifisering-sm-9.md) viser hvordan hvert krav (FR-1 til FR-27, NFR-1 til NFR-10) og hvert suksessmål (SM-1 til SM-10) er verifisert, og status (SM-9).
- [`kjente-svakheter-2-4.md`](_bmad-output/implementation-artifacts/kjente-svakheter-2-4.md) samler svakhetene vi har godtatt, med målt nivå.
- Retrospektiver: [epic 2](_bmad-output/implementation-artifacts/epic-2-retro-2026-11-30.md) og [epic 3 og 4](_bmad-output/implementation-artifacts/epic-3-4-retro-2026-12-04.md).
- [Disposisjonen for refleksjonsrapporten](_bmad-output/implementation-artifacts/disposisjon-refleksjonsrapport.md).

**KI-bruken og beslutningene:**

- **Sesjonslogger:** [`.logs/sondre-skogheim/`](.logs/sondre-skogheim/) og [`.logs/kevin-heggdal/`](.logs/kevin-heggdal/). Hver økt med KI har en logg med oppgave, plan, resultat og åpne punkter. Nyeste logg har lavest nummer. Commits med meldingen «Logg: …» er disse loggene.
- **Promptene til KI-agenten:** vi har ikke lagret chatten ordrett. Det vi ba agenten om, står i tre lag: spec-en for hver story (intensjonen er låst etter godkjenning, se `<frozen-after-approval>`), oppgaven øverst i hver sesjonslogg, og de faste instruksene i [`CLAUDE.md`](CLAUDE.md). Promptene som appen sender til språkmodellen, står i [`src/lib/llm/prompter/`](src/lib/llm/prompter/).
- **Åpne punkter:** [`.logs/sondre-skogheim/issues.md`](.logs/sondre-skogheim/issues.md) og [`.logs/kevin-heggdal/issues.md`](.logs/kevin-heggdal/issues.md). Vi bruker disse i stedet for GitHub Issues.
- **Arbeidsflyt per story:** egen gren, spec, implementering med KI, kodegjennomgang i tre lag (Blind Hunter, Edge Case Hunter og Verification Gap), retting, PR og manuell test før fletting.
- **Eksempler på at vi har overstyrt eller rettet KI-agenten (Claude Code):**
  - **Funn fra kodegjennomgangen avvist:** Review Triage Log i spec-ene viser funn vi avviste med begrunnelse, for eksempel funn 12 i [spec-en for 5.3](_bmad-output/implementation-artifacts/spec-5-3-medstudenttest-forberedelse.md).
  - **Feil tall fra agenten:** kontrolloggen for 5.1 sa 41 kall. Kevin sjekket råsvarene, fant 56, og tallet ble rettet ([Kevins logg](.logs/kevin-heggdal/986-2026-12-03-15-54-57-story-5-1-planlegging.md)).
  - **Feil fakta om dokumentasjonen:** Kevin rettet en faktafeil fra agenten om hvor avsnittet om generelle chatboter står. Det står i PRD §1, ikke i README-en (PR #50, [retroen for epic 2](_bmad-output/implementation-artifacts/epic-2-retro-2026-11-30.md)).
  - **Beslutninger tatt av oss, ikke av agenten:** agenten la fram alternativer, og vi valgte, for eksempel F i stedet for et nytt kontrollkall i story 5.4 ([måleplanen](_bmad-output/implementation-artifacts/maaleplan-5-4-brev.md), beslutning 5) og løsning B for [fasiten for par 3](_bmad-output/implementation-artifacts/beslutningsgrunnlag-2-4-fasit-par-3.md). Hver betalt måling ble godkjent for seg i [kjøreboka](_bmad-output/implementation-artifacts/kjorebok-betalte-tester.md).
- **Eksempler på at vi har korrigert språkmodellen i appen:**
  - [Leverandørvalget](_bmad-output/implementation-artifacts/vurdering-2-4-leverandorvalg.md): vi målte begge leverandørene i fem runder i stedet for å velge på synsing.
  - Vi regnet en formulering fra modellen som oppdiktning (SM-2) og rettet prompten.
  - Brevet, CV-forbedringene og ATS-forslagene ble slått av for egen CV da målingene viste oppdiktning, i stedet for å senke kravet.
- **Agentinstruksene:** [`CLAUDE.md`](CLAUDE.md) og BMAD-skillene i [`.claude/skills/`](.claude/skills/).

## Medlemmer

- Kevin Heggdal
- Sondre Skogheim
