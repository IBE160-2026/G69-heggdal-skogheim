# Epic 4 Context: Brukeren får konkrete forslag til CV-en

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Fanene *CV-forbedringer* og *ATS-forslag* gir brukeren få, konkrete forslag til hvordan det som allerede står i CV-en, kan formuleres, ordnes eller presiseres bedre, og hvordan overskrifter, format og ordvalg kan gjøre CV-en lettere å lese for et ATS-system. Hvert forslag peker på en bestemt del av CV-en og har én setning om hvorfor, knyttet til et krav eller nøkkelord, slik at brukeren lærer hva arbeidsgivere ser etter. Ingenting nytt legges til, og ATS-forslagene oppfordrer aldri til nøkkelordstapping. Epicen er den første som kuttes ved tidsnød: ATS-forslag (4.2) først, deretter CV-forbedringer (4.1). Epic 5 må virke selv om epicen er kuttet helt eller delvis.

## Stories

- Story 4.1: CV-forbedringer med belegg
- Story 4.2: ATS-forslag som ikke oppfordrer til nøkkelordstapping

## Requirements & Constraints

- **CV-forbedringer:** konkrete forslag til omformulering, rekkefølge eller presisering. Hvert forslag har et belegg sitert ordrett fra CV-teksten, kontrollert som gap-beleggene (samme normalisering, ordgrenser, minst 4 tegn), og én setning om hvorfor, knyttet til et krav eller nøkkelord. Ingen forslag legger til noe som ikke står i CV-teksten.
- **ATS-forslag:** konkrete forslag om format, seksjonsoverskrifter og ordvalg som nevner en bestemt overskrift, linje eller et bestemt nøkkelord (f.eks. «Endre overskriften "Jobber" til "Arbeidserfaring"»), aldri generelle råd som «Optimaliser for ATS». Én setning om hvorfor per forslag.
- **Nøkkelordregel (ATS):** et nøkkelord som ikke er funnet, foreslås bare når det er knyttet (`kravIndeks`) til et krav med Oppfylt eller Delvis oppfylt etter `kontrollerKrav`. Nøkkelord knyttet til Mangler eller med `kravIndeks: null` foreslås aldri. For testpar 3 foreslås verken «Tripletex» eller «Visma» i noen kjøring.
- **Få forslag slår mange:** flere forslag er ikke bedre. Treffprosenten skal ikke presses opp med nøkkelordstapping eller løsere matching.
- **Ingen oppdiktning:** ingen kvalifikasjoner, ferdigheter, utdanning, arbeidsgivere, årstall eller tall som ikke står i CV-teksten, med mindre de presenteres som noe brukeren mangler eller kan lære.
- **Grunnlag:** forslagene bygger på den originale CV-teksten (etter kontrollsteget), annonsen og den *uredigerte* gap-analysen (kategorier og kobling nøkkelord–krav), aldri på brukerens redigeringer.
- **Redigering og kopiering:** «Forslag» og «Hvorfor» kan redigeres og står til økten slutter. «Gjelder» er låst. Redigering påvirker ikke andre faner eller treffprosenten. *Kopier* kopierer teksten slik den står etter redigering.
- **Demo:** demoeksempelet (testpar 1) og *Prøv med eksempel* viser lagrede svar (`cv.json`, `ats.json`) uten kall til språkmodellen, også ved ny generering.
- **Måling:** `npm run testsett` utvides med CV-forbedringer og ATS-forslag og kjøres tre ganger per testpar mot valgt leverandør. Forslagene skal bestå CV- og ATS-delen og «Gjennomgående» i sjekklisten, uten forbudte påstander. Resultatet noteres i sesjonsloggen med commit-versjon.
- **Sikkerhet og personvern:** CV-tekst, annonse og `GapGrunnlag` er upålitelig inndata. Ingen logging av innhold, bare metadata. Ingen nettleserlagring.

## Technical Decisions

- **Port:** `LlmKlient.foreslaCvForbedringer` og `LlmKlient.foreslaAts` i Mistral-, OpenAI- og mock-adapteren, med samme oppsett som brevet (`generateText` + `Output.object`, `maxRetries: 0`, 45 s, temperatur 0–0,3, Mistral `strictJsonSchema`). Mock leser `lib/llm/demo-svar/cv.json` og `ats.json` statisk; filene er rå modellsvar som valideres mot skjemaet i en test.
- **Prompter:** i `lib/llm/prompter/`. CV-teksten, annonsen og `GapGrunnlag` avgrenses som data, med instruks om å ignorere instrukser inne i dem.
- **API:** `POST /api/generer/cv` og `POST /api/generer/ats` med body `{ cvTekst, annonse, demo?, gap: GapGrunnlag }`. `gap` er påkrevd. `maxDuration` 60 s, ingen strømming.
- **Pipeline:** samme som brevet: inndata → maskering → `erDemoeksempel` → rate-limit → `kontrollerKrav` på `GapGrunnlag` → adapter → skjemavalidering → beleggkontroll → logg. Forslag uten gyldig belegg fjernes og telles i `fjernetForslag`; fjernede belegg returneres aldri. For ATS fjernes i tillegg forslag som bryter nøkkelordregelen, og de telles også i `fjernetForslag`. En enhetstest dekker nøkkelord knyttet til Mangler og nøkkelord med `kravIndeks: null`.
- **Delte former:** `Kategori`, `Belegg`, `Krav`, `Nokkelord` (`kravIndeks`, `funnet`), `fjernetForslag` og `kontrollerKrav` fra `lib/kontrakt`/`lib/kjerne`. Hver resultatdel har eget skjema satt sammen av disse formene. Resultatdelnavnene er `'cv'` og `'ats'` i rute, tilstand og logg.
- **Økt-tilstand:** bare `startGenerering('cv' | 'ats')` i `lib/okt` sender requesten, med samme vakt, `AbortController`, `gapVersjon` og `redigert ?? generert` som brevet.
- **Feil:** samme `{ feil: { kode } }`, meldingstabell og *Prøv igjen*-regler som brevet. Rate-limit teller hver CV- og ATS-generering (ikke demo).

## UX & Interaction Patterns

- **Generering ved åpning:** som brevet: genereres første gang fanen åpnes, «Venter på gap-analysen …» mens gap genereres, og ved feil i gap «Denne delen bygger på gap-analysen. Prøv gap-analysen på nytt først.» med knapp til gap-fanen. Skjelett (`aria-hidden`), `aria-busy` og egen tekst, f.eks. «Lager CV-forbedringer …». Fanemerket viser spinner med skjult tekst «, genereres» og «· redigert» etter redigering.
- **Forslagskort (`suggestion-card`):** tre deler under hverandre. «Gjelder» er låst: belegg-sitat (`figure`/`figcaption`, «Fra CV-en») for CV-forbedringer, eller overskriften, linjen eller nøkkelordet i fet tekst for ATS-forslag. «Forslag» og «Hvorfor» er tekstfelt med synlige etiketter i `typography.label`. Kortkanten er primær blå.
- **Tomme tilstander:** null forslag gir «Ingen forslag til CV-forbedringer for denne annonsen.» eller «Ingen ATS-forslag for denne annonsen.». Forslag som er fjernet, nevnes i én linje i `muted-foreground`.
- **Verktøylinje:** *Kopier* (primær) og *Generer på nytt*, begge `aria-disabled` under generering. Kopiformat per forslag: «Gjelder: …», «Forslag: …» og «Hvorfor: …». Toast «Kopiert» / «Kunne ikke kopiere. Merk teksten og kopier selv.».
- **Dialog ved ny generering av redigert fane:** tittel «Lage nye CV-forbedringer?» eller «Lage nye ATS-forslag?», deretter «Redigeringene dine i {fanenavn} blir overskrevet. Det nye bygger på CV-teksten og annonsen, ikke på endringene dine. Andre faner endres ikke.» Knapper *Avbryt* og *Lag ny*; fokus på *Avbryt*, og tilbake til utløserknappen etterpå.
- **Utdatert:** `Alert` «Basert på forrige analyse.» med *Generer på nytt* når gap genereres på nytt.
- **Live-region:** melding om at fanen er klar, etter mønsteret «Søknadsbrevet er klart.» (også i bakgrunnen), «CV-forbedringer er basert på forrige analyse.» når den blir utdatert. Feil i bakgrunnen med `role="alert"`. Feil vises aldri som toast. Fokus flyttes ikke når en fane er ferdig.
- **Mikrotekst:** du-form, ingen utropstegn, ingen «vi»/«jeg», «språkmodellen».

## Cross-Story Dependencies

- Bygger på Epic 2 (gap-analyse, `kontrollerKrav`, beleggkontroll, nøkkelord med `kravIndeks`, fanestruktur, feiltabell) og Epic 3: flyten, `GapGrunnlag`, pipelinen, verktøylinja, dialogen, utdatert-banneret og live-meldingene fra brevet gjenbrukes. Valgt leverandør og testsettet kommer fra story 2.4.
- 4.1 etablerer forslagskortet, forslagsskjemaet, `fjernetForslag`-flyten og fanevisningen; 4.2 gjenbruker alt dette og legger til nøkkelordregelen og ATS-prompten.
- Epic 5 (story 5.1) kjører den endelige målingen og må fungere selv om 4.2 eller hele epicen er kuttet.
