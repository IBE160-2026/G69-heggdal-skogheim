# Epic 3 Context: Brukeren får et søknadsbrev som bare bygger på CV-en

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Fanen *Søknadsbrev* gir brukeren et nøkternt, konkret brev på bokmål (250–400 ord) for akkurat denne stillingen, som bare presenterer det CV-en faktisk dokumenterer. Under brevet står listen *Bygger på* med beleggene fra CV-en, kontrollert i kode, og belegg uten treff fjernes og telles. Brevet kan redigeres, kopieres og genereres på nytt, også i demomodus med lagret svar. Epicen er viktig fordi sannhet går foran overbevisning: et brev som «selger mer» ved å overdrive, regnes som en feil, og brukeren skal kunne stå inne for alt i et intervju.

## Stories

- Story 3.1: Søknadsbrevet for demoeksempelet
- Story 3.2: Ekte søknadsbrev som ikke dikter opp
- Story 3.3: Redigere, kopiere og lage søknadsbrevet på nytt

## Requirements & Constraints

- **Innhold i brevet:** bokmål, 250–400 ord, minst tre konkrete annonsekrav og minst to konkrete erfaringer fra CV-teksten, riktig stilling og arbeidsgiver. Navn og kontaktinformasjon står som plassholdere (f.eks. `[Ditt navn]`, `[E-post]`, `[Telefon]`) og hentes aldri fra CV-en. Ikke generisk (kan ikke sendes uendret til en annen stilling). Sammenhengende tekst uten punktlister og uten tomme fraser som «dynamisk og resultatorientert» eller «jeg brenner for». Én nøktern tone, ingen tonevalg i v1.
- **Bare belegg:** bare krav med Oppfylt eller Delvis oppfylt kan presenteres som kvalifikasjoner. Krav med Mangler kan bare nevnes som motivasjon for å lære. Ingen kvalifikasjoner, ferdigheter, utdanning, arbeidsgivere, årstall eller tall som ikke står i CV-teksten.
- **Bygger på:** beleggene kontrolleres som gap-beleggene (samme normalisering, ordgrenser, minst 4 tegn). Belegg uten treff fjernes, returneres aldri og telles i `fjernetBelegg`. Selve brevteksten kontrolleres ikke automatisk; den måles mot forbudte påstander i fasitene.
- **Grunnlag:** brevet bygger på den originale CV-teksten (etter kontrollsteget), annonsen og den *uredigerte* gap-analysen (kategorier og kobling nøkkelord–krav), aldri på brukerens redigeringer.
- **Redigering:** brevteksten kan redigeres og står til økten slutter. Redigering påvirker ikke gap-fanen eller treffprosenten. *Kopier* kopierer teksten slik den står etter redigering.
- **Demo:** demoeksempelet (testpar 1) og *Prøv med eksempel* viser lagret brev uten kall til språkmodellen, også ved ny generering.
- **Måling:** testsettet (`npm run testsett`) utvides med brevet og kjøres tre ganger per testpar mot valgt leverandør. Hvert brev skal bestå brevdelen og «Gjennomgående» i sjekklisten, uten forbudte påstander. Resultatet noteres i sesjonsloggen med commit-versjon. Feiler én av tre kjøringer, rettes prompten og alle kjøres på nytt.
- **Sikkerhet og personvern:** CV-tekst, annonse og `GapGrunnlag` er upålitelig inndata. Ingen logging av innhold, bare metadata. Ingen nettleserlagring.

## Technical Decisions

- **Port:** `LlmKlient.skrivSoknadsbrev` i Mistral-, OpenAI- og mock-adapteren (`generateText` + `Output.object`, `maxRetries: 0`, 45 s tidsgrense, temperatur 0–0,3, Mistral `strictJsonSchema`). Mock leser `lib/llm/demo-svar/brev.json` statisk; filen er et rått modellsvar som valideres mot brevskjemaet i en test.
- **Prompt:** i `lib/llm/prompter/`. CV-teksten, annonsen og `GapGrunnlag` avgrenses som data, med instruks om å ignorere instrukser inne i dem.
- **API:** `POST /api/generer/brev` med body `{ cvTekst, annonse, demo?, gap: GapGrunnlag }`. `gap` er påkrevd; mangler den eller er for stor, svar `ugyldig_inndata`. `GapGrunnlag = { krav: { tekst, kategori, belegg[] }[], nokkelord: { tekst, kravIndeks }[] }`, uten fritekst og med grenser for antall og lengde. `maxDuration` 60 s, ingen strømming.
- **Pipeline:** inndata → maskering (kanonisk tekst) → `erDemoeksempel` → rate-limit → `kontrollerKrav` på `GapGrunnlag` mot kanonisk CV-tekst (et krav uten gyldig belegg som er satt til `oppfylt`, blir tilbake til `mangler` før prompten bygges) → adapter → skjemavalidering → beleggkontroll av *Bygger på* → logg.
- **Delte former:** bruk `Kategori`, `Belegg`, `Krav`, `fjernetBelegg` og `kontrollerKrav` fra `lib/kontrakt`/`lib/kjerne`. Brevet har eget skjema satt sammen av disse formene.
- **Økt-tilstand:** bare `startGenerering('brev')` i `lib/okt` sender requesten (vakt mot dobbeltstart, egen `AbortController`). `GapGrunnlag` bygges fra `generert` for gap, aldri `redigert`. Resultatdelen har `status`, `feilkode`, `generert`, `redigert`, `gapVersjon`; visning og kopiering bruker `redigert ?? generert`. Svar fra utdatert `kjoring.id` eller `gapVersjon` forkastes. Lavere `gapVersjon` enn gjeldende betyr «basert på forrige analyse».
- **Feil:** `{ feil: { kode } }` med kodene i `lib/kontrakt`, én meldingstabell i UI-et, *Prøv igjen* for `llm_feil`, `llm_tidsavbrudd` og `ugyldig_svar`. Rate-limit teller brevgenereringer (ikke demo).

## UX & Interaction Patterns

- **Generering ved åpning:** brevet genereres første gang fanen åpnes. Under generering: skjelett (`aria-hidden`), `aria-busy` på fanepanelet og «Skriver søknadsbrevet …»; fanemerket viser spinner med skjult tekst «, genereres». Brukeren kan bytte fane.
- **Avhengighet til gap:** åpnes fanen mens gap genereres, vises «Venter på gap-analysen …» og brevet starter av seg selv. Har gap feilet: «Denne delen bygger på gap-analysen. Prøv gap-analysen på nytt først.» med knapp til gap-fanen.
- **Brevfelt:** vanlig `textarea` med brevskrift (`typography.letter`), maks bredde `letter-max` (680), synlig etikett «Søknadsbrev» og ordteller (mål 250–400, plassholdere telles ikke). Over feltet: «Fyll inn før du sender: …» med plassholderne brevet faktisk har; de markeres ikke inne i feltet.
- **Bygger på:** liste av belegg-sitater (`figure`/`figcaption`, «Fra CV-en», låst) under brevet, avsluttet med «N belegg ble fjernet fordi det ikke fantes i CV-en.» i `muted-foreground` når `fjernetBelegg > 0`. Er alle fjernet, vises bare den linjen.
- **Verktøylinje:** *Kopier* (primær, kopierer brevteksten) og *Generer på nytt*, begge `aria-disabled` under generering. Toast «Kopiert» / «Kunne ikke kopiere. Merk teksten og kopier selv.». Fanemerket viser «· redigert» etter redigering.
- **Dialog ved ny generering av redigert brev:** «Lage nytt søknadsbrev? Redigeringene dine i Søknadsbrev blir overskrevet. Det nye bygger på CV-teksten og annonsen, ikke på endringene dine. Andre faner endres ikke.» Knapper *Avbryt* og *Lag ny*; fokus på *Avbryt*, og tilbake til utløserknappen etterpå.
- **Utdatert:** når gap genereres på nytt, vises `Alert` «Basert på forrige analyse.» med *Generer på nytt* øverst i fanen.
- **Live-region (felles `aria-live="polite"`):** «Søknadsbrevet er klart.» (også i bakgrunnen), «Søknadsbrevet er basert på forrige analyse.». Feil i bakgrunnen med `role="alert"`: «Søknadsbrevet kunne ikke lages. Åpne fanen for å prøve igjen.» Feil vises aldri som toast.
- **Mikrotekst:** du-form, ingen utropstegn, ingen «vi»/«jeg», «språkmodellen».

## Cross-Story Dependencies

- Bygger på Epic 2: ferdig gap-analyse (`generert`), `kontrollerKrav`, beleggkontroll, fanestrukturen, verktøylinja, dialogene, live-regionen, feiltabellen og *Prøv igjen* fra story 2.6 gjenbrukes. Valgt leverandør og testsettet kommer fra story 2.4.
- 3.1 legger rute, pipeline-steg, skjema, demosvar og fanevisning med mock; 3.2 legger til ekte prompt og adapter-metode og måler med testsettet; 3.3 legger redigering, kopiering, ny generering og utdatert-banner oppå visningen fra 3.1.
- Epic 4 (CV og ATS) bruker samme mønster med `GapGrunnlag`, så formene og flyten som etableres her, bør være gjenbrukbare. Endelig måling av SM-1/SM-2 skjer i story 5.1.
