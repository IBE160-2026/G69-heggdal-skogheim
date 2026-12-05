# Epic 5 Context: Sensor kan verifisere at løsningen holder det den lover

<!-- Compiled from planning artifacts. Edit freely. Regenerate with compile-epic-context if planning docs change. -->

## Goal

Epic 5 er den siste samlede kontrollen før innleveringen 2026-12-15. Sensor skal kunne stole på at appen ikke dikter opp, at løftene om personvern, sikkerhet og tilgjengelighet holder på den publiserte appen, og at hvert krav kan følges fra brief via PRD og stories til kode og tester. Epicen måler og dokumenterer, og bygger nesten ingenting nytt. Unntaket er story 5.4, som prøver å slå på søknadsbrevet for egen CV igjen. Epicen må virke selv om epic 3 og 4 er delvis slått av. I v1 får egen CV bare gap-analysen, og brev, CV-forbedringer og ATS-forslag vises bare for demoeksempelet.

## Stories

- Story 5.1: Testsettet på den endelige versjonen (done med godtatte avvik)
- Story 5.2: Personvern, hemmeligheter, robusthet og tilgjengelighet er kontrollert (done)
- Story 5.3: Medstudenttest og verifiseringstabellen
- Story 5.4: Søknadsbrev for egen CV med sterkere modell eller kontrollkall

## Requirements & Constraints

- **Ærlig rapportering:** Resultatene føres som bestått, ikke bestått eller kuttet. Kriteriene endres aldri etter at tallene er sett, og en måling framstilles aldri som bestått når den ikke er det. Avvik godtas eksplisitt av Sondre og Kevin og dokumenteres.
- **Kjent status fra sluttmålingen (5.1, frosset prompt, OpenAI `gpt-4.1-mini-2025-04-14`, temperatur 0, 24 kjøringer):** SM-1 5/24, SM-2 22/24, SM-3 20/24 og SM-4 6/24 (74,0 %). Alle er godtatt som kjente svakheter. NFR-4 er bestått (lengste 13,1 s), NFR-9 3/3, og SM-8 er ca. 0,08 kr per full kjøring og ca. 4,99 kr totalt. Disse tallene brukes videre i 5.3 og i refleksjonsrapporten.
- **Kuttede krav i v1:** FR-14 og FR-15 (brev for egen CV, kan slås på bare via 5.4), og FR-16 og FR-17 (CV- og ATS-forslag for egen CV). Disse føres som «kuttet» eller «ikke bestått, godtatt avvik» i verifiseringen, ikke som bestått.
- **Medstudenttest (SM-6, NFR-7):** En medstudent utenfor gruppen kloner repoet på en maskin uten prosjektet og uten nøkkel, og starter appen i demomodus med høyst tre kommandoer fra README-en. README-en har den publiserte Vercel-adressen. *Prøv med eksempel* viser alle resultatdelene som er bygget, og kontrollsteget virker med medstudentens egen CV. Det som var uklart i README-en, rettes.
- **Verifisering per krav (SM-9):** Hver konsekvens som kan testes i FR-1 til FR-27 og NFR-1 til NFR-10 verifiseres slik PRD-ens verifiseringstabell sier: manuell test i nettleseren (FR-1, FR-3 til FR-5 og FR-18 til FR-21), automatiske tester (FR-2, FR-6, FR-9, FR-12), testsettet og sjekklisten (FR-7, FR-8, FR-10, FR-11, FR-13 til FR-17 og FR-27), SM-7 for FR-22, SM-6 og flyttesten med mock for FR-23 til FR-26, gjennomgang av kode, logger, bundle og Git-historikk for NFR-1 og NFR-2, og så videre. Resultatet noteres per krav i sesjonsloggen. Det løpende arbeidsdokumentet er `verifisering-sm-9.md`.
- **Sporbarhet (NFR-10):** Tre tilfeldig valgte stories skal kunne følges til FR-ID-ene, til tester med FR-ID i navnet (`FR-12: ...`) og til commits som viser til storyen.
- **Story 5.4, rammer som er låst:**
  - Kostnadstaket er 4 kr samlet for alle målingene av brevet, også de 1,02 kr fra 3.2. Målingen stoppes og avklares med Kevin når forbruket når 3,50 kr.
  - Hver betalt måling godkjennes separat etter `kjorebok-betalte-tester.md`.
  - Rekkefølgen er først E (`gpt-4.1` for brevet, med den opprinnelige brevprompten fra måling 2 i 3.2), og så C-fjerne (et kontrollkall som fjerner setninger CV-en ikke støtter) bare hvis E ikke består. Hvert alternativ får høyst én runde. C-omskrive, C-markere og A er ikke med.
  - Markering teller ikke for SM-2. SM-2 og FR-15 endres ikke.
  - Gap-prompten og gap-modellen endres ikke.
  - Kriteriet for å bestå: ingen funn i klasse A eller B i de 12 brevene og i robusthetsbrevet (den manuelle vurderingen avgjør), ingen tilbakegang på sjekklisten mot måling 2 i 3.2, under 1 kr per kjøring og svar innen 45 s.
  - Består ingen av dem, forblir `BREV_FOR_EGEN_CV` `false`, og avviket står. Det signerte beslutningsgrunnlaget (`beslutningsgrunnlag-3-2-sm-2.md`) gjelder.
- **Språk:** Alt brukeren ser, og innholdet fra språkmodellen, er på naturlig bokmål (NFR-5).

## Technical Decisions

- **Testsettet:** `npm run testsett` (`scripts/kjor-testsett.ts`) krever nøkkel og kjører testparene mot leverandøren. Hver kjøring dokumenteres med commit-versjon, leverandør, modell og resultat per testpar. Kostnaden regnes ut fra loggførte tokens ganger leverandørens pris, med dato og kilde for prisen.
- **Port for språkmodellen:** `LlmKlient` har én metode per resultatdel. Adapterne bruker `generateText` og `Output.object`, med `maxRetries: 0`, tidsgrense 45 s og temperatur 0–0,3. `LLM_LEVERANDOR` og `LLM_MODELL` velger adapter og modell. Prompter ligger i `lib/llm/prompter/`, med avgrenset data og en instruks om å ignorere instrukser i dataene.
- **Story 5.4, endringer i koden:**
  - Testsettet får et eget modellflagg for brevet, så gap-analysen kan kjøre med `gpt-4.1-mini` og brevet med en annen modell i samme måling. Rapporten viser begge modellversjonene, og flagget dekkes av tester.
  - Består E, velges brevmodellen med en egen miljøvariabel (for eksempel `LLM_MODELL_BREV`), og AD-3 og AD-11 oppdateres.
  - Ved C-fjerne får porten en kontrollmetode, og pipelinen fjerner setningene før brevet vises. Da oppdateres AD-3, AD-4 og AD-14. Kontrollprompten utformes på måling 2 og 4b og testes uendret på måling 5b, røyktestene, robusthetstestene eller nye brev. Den låste fila med merkede setninger må være godkjent av Kevin og Sondre før målingen.
  - Serversperren finnes allerede: `kjorBrev` avviser egen CV når `BREV_FOR_EGEN_CV` er `false`.
- **Pipeline:** inndata → maskering → `erDemoeksempel` → rate-limit → `kontrollerKrav` på `GapGrunnlag` → adapter → skjema → beleggkontroll → treffprosent (bare gap) → logg av metadata.
- **Logging og personvern:** én JSON-linje per generering med `{ resultatdel, modus, status, varighetMs, inputTokens, outputTokens, feilkode }`. Aldri body, tekst, prompter, svar eller rå feilobjekter. Ingen nettleserlagring og ingen IP-adresser.
- **Miljø:** Nøkkelen finnes bare i Vercel Production. Preview kjører i demomodus. Mangler en nøkkel, starter appen i demomodus uten krasj. CI kjører `npm ci`, lint, `tsc --noEmit` og `vitest run` uten nøkkel.
- **Feilkoder:** `ugyldig_inndata`, `for_lang_tekst`, `for_kort_tekst`, `grense_naadd`, `llm_feil`, `llm_tidsavbrudd`, `ugyldig_svar` og `demo_krever_nokkel`. Hvert tilfelle i FR-22 må kunne fremkalles i test (SM-7).
- **Modellen fases ut:** `gpt-4.1-mini` stenges 2027-01-14. Et modellbytte for gap-analysen er videre arbeid, ikke en del av epicen.

## UX & Interaction Patterns

- Ved en manuell kontroll av brevet for egen CV (5.4) sjekkes fanen, ordtelleren (250–400 ord, plassholdere telles ikke), linjen «Fyll inn før du sender: …» og *Bygger på* med linjen om fjernede belegg.
- Tilgjengeligheten testes med tastatur alene, med NVDA og Firefox eller Chrome, med VoiceOver og Safari, i 320 og 360 px bredde og med 200 % tekstzoom. Ingenting skal gi sidelengs rulling. Testen ble gjort i 5.2, men gjentas hvis 5.4 endrer UI-et.

## Cross-Story Dependencies

- 5.3 bruker de endelige tallene fra 5.1 og funnene fra 5.2 (personvern, hemmeligheter, robusthet og tilgjengelighet) i verifiseringstabellen.
- Utfallet av 5.4 avgjør om FR-14, FR-15 og FR-27 for brevet føres som bestått eller som kuttet eller godtatt avvik i SM-9. Kjøres 5.4 etter 5.3, må verifiseringen oppdateres.
- SM-10 (tre medstudenter med egen CV) ble verifisert i story 2.8 og skal ikke gjentas her. Den føres bare i tabellen.
- Refleksjonsrapporten (frist 2026-12-15) bruker tallene og avvikene fra hele epicen.
