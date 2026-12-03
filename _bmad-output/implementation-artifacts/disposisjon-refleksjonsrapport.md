# Disposisjon for refleksjonsrapporten

**Status:** utkast 2026-12-03 (Sondre, med Claude). Kevin og Sondre skriver selve teksten. Disposisjonen samler punktene fra `issues.md`, retroen for epic 2, vurderingene og endringsforslagene, med kilde per punkt.

**Før dere skriver:** kravene til rapporten fra emnet (lengde, faste overskrifter, om KI-bruk skal beskrives) ligger ikke i repoet. Sjekk dem i oppgaveteksten, og flytt punktene under inn i den strukturen som kreves. Rekkefølgen her er bare et forslag.

**Venter på:**
- Story 5.1, som gir de endelige tallene for SM-1 til SM-4 og SM-8.
- Story 5.3, som gir medstudenttesten og den endelige verifiseringstabellen.

Tallene under er de som gjelder 2026-12-03.

## 1. Hva vi lovet, og hva vi leverte

- **Målet:** fra product brief og PRD §1, en CV-assistent som sammenligner CV-en med en annonse uten å dikte opp.
- **Det som ble levert for egen CV i v1:** gap-analysen og nøkkelordene. Brevet, CV-forbedringene og ATS-forslagene er slått av for egen CV.
  - Kilder: `README.md` («Hva egen CV får i v1»), `sprint-change-proposal-2026-12-01.md` (brevet), `sprint-change-proposal-2026-12-02.md` (CV-forbedringene).
- **Demoeksempelet:** har alle fire fanene.
- **Verifiseringen:** status per krav står i `verifisering-sm-9.md`. Ta med andelen bestått, ikke bestått og kuttet når 5.3 er ferdig.

## 2. Suksessmålene som ikke ble nådd

Hvert punkt bør si hva målet var, hva vi målte, hvorfor det er godtatt, og hva vi ville gjort annerledes.

- **SM-1 til SM-3 (gap-analysen), godtatt avvik:**
  - SM-3 var 9 av 12 med prompten i produksjonen, med tre krav over fasiten.
  - FR-8: 9 av 42 gap-kjøringer har ett krav over fasiten.
  - Kilder: `kjente-svakheter-2-4.md`, `beslutningsark-2-4-sondre.md`, retro-tiltak 7, `verifisering-sm-9.md` (FR-8).
  - Skal stå tydelig, slik begge `issues.md` sier.
- **SM-4 (nøkkelord), ikke oppfylt:**
  - Dekningen var 67, 67, 69 og 92 % mot kravet på 80 %.
  - Treffprosenten for par 2 var 25 % mot 11 % i fasiten.
  - Kilder: Kevins logg 992 og `verifisering-sm-9.md` (FR-11).
- **SM-2 for brevet:**
  - Kravet ble ikke oppfylt etter tre versjoner av prompten.
  - Brevet ble derfor slått av for egen CV (correct-course 2026-12-01). Story 5.4 prøver en sterkere modell eller et kontrollkall.
  - Kilder: `vurdering-3-2-brev.md`, `beslutningsgrunnlag-3-2-sm-2.md`.
- **SM-2 for CV-forbedringene:**
  - Første måling ga 10 A og 19 B. Runde 1 ga 0 A og 6 B.
  - 36 av 46 forslag var uten reell nytte.
  - CV-forbedringene ble slått av for egen CV (correct-course 2026-12-02).
  - Kilde: `vurdering-4-1-cv.md`.
- **SM-2 for ATS-forslagene:**
  - Én målerunde ga 6 A og 15 B i 36 forslag, og alle 8 kjøringene med svar hadde funn. Bare 8 av 36 forslag hadde nytte.
  - Det typiske funnet var at annonsens ord ble skrevet inn i den nærmeste CV-linjen, for eksempel «Windows og Linux» som ble «Windows og Microsoft 365».
  - 5 av 13 kall ga `ugyldig_svar`, og NFR-9 er ikke bekreftet for ATS.
  - ATS ble slått av for egen CV (correct-course 2026-12-03).
  - Kilde: `vurdering-4-2-ats.md` og punkt 7 i `sprint-change-proposal-2026-12-02.md`.
- **SM-10 (brukertesten):**
  - 2 av 3 svarte ja, akkurat på grensen, og T4 hadde et forbehold.
  - Det ble 7 analyser mot maks 6.
  - T1 var en kjenning, ikke en medstudent.
  - T3 innvendte at ChatGPT kan gjøre det samme.
  - Kilder: `brukertest-2-8-resultater.md`, `beslutningsgrunnlag-2-8-sm-10.md`, retro P6.

**Refleksjon å skrive ut:**
- Det var en gjennomgående erfaring at en liten modell med temperatur 0 holder seg til belegget når den bare skal klassifisere (gap). Når den skal skrive fritt (brev og CV-forbedringer), legger den til ting.
- Vi valgte å slå av funksjoner i stedet for å vise noe som dikter opp. Hvorfor var det riktig for et verktøy for jobbsøkere?

## 3. Valg av språkmodell og personvern

- **Leverandørvalget (AD-11):**
  - Fem målerunder mellom Mistral og OpenAI.
  - Valget falt på OpenAI `gpt-4.1-mini` med temperatur 0.
  - `gpt-5-mini` krevde verifisert organisasjon og ignorerte temperaturen.
  - Kilder: `vurdering-2-4-leverandorvalg-runde-1.md` til `-5.md`, `vurdering-2-4-leverandorvalg.md`.
- **Tredjelandsoverføringen:**
  - OpenAI ligger i USA, med OpenAI Ireland Ltd. som avtalepart. PRD §6 foretrekker EU/EØS når kvaliteten er god nok.
  - Hvorfor valgte vi likevel OpenAI, og hvordan står det i personvernboksen (FR-5)?
  - Kilder: Kevins logg 992 og PRD §6.
- **Lagring hos leverandøren:**
  - `store: false` kom sent, og 56 forespørsler med fiktive data ble lagret (retro P4).
  - Perioden for misbrukslogger er bare dokumentert for OpenAI (30 dager). Mistral oppgir ingen, og teksten ble rettet 2026-12-03 (`deferred-work.md`).
- **Kontrollen i 5.2:**
  - Ingen tekst fra CV eller annonse i loggene, ingen IP-adresse i Vercel, ingen lagring i nettleseren, og ingen nøkkel i bundle eller historikk.
  - Kilde: `kontroll-5-2.md`.

## 4. Kostnad og betalte tester

- **Kostnad per kjøring:** ca. 0,05 kr for gap, brev og CV samlet, mot kravet på 1 kr (NFR-3, SM-8). Endelig tall kommer fra 5.1.
- **Kjøreboka for betalte tester:**
  - Kevin godkjenner hver måling, og hver måling har et tak og en stopp.
  - Inndataene kontrolleres før kallet, og prompten endres bare én gang per måling.
  - Kilder: `kjorebok-betalte-tester.md`, retro P1 og P2.
- **Feilen med inndataene:**
  - README-en ble limt inn i stedet for testfilen.
  - Det kostet tre dager og en unødvendig endring i prompten (retro P1).

## 5. Arbeidsprosessen med BMAD og KI

- **Hva virket (retro P7):**
  - Spec før kode, med beslutninger fra mennesker i en låst del.
  - Gjennomgang i tre lag med triagelogg.
  - Beslutningsark med anbefalinger.
  - Frysen av produksjonen under brukertesten.
  - At mennesker rettet faktafeil fra KI-en (README mot PRD §1, PR #50).
- **Hva ikke virket:**
  - Endringer i prompten ble målt samlet (P2).
  - 12 av 12 på én kjøring var delvis flaks (P3).
  - En feil nøkkel i Vercel ga 502 i produksjonen (P5).
- **Correct-course:**
  - Tre endringsforslag: 2026-11-18 (faglærers tilbakemelding), 2026-12-01 (brevet) og 2026-12-02 (CV-forbedringene).
  - Hva det betyr at planen ble endret etter målingene, ikke på grunn av tid.
- **Sporbarhet (NFR-10):**
  - Stikkprøven 2026-12-03 viser at 1.2, 1.5 og 1.6 kan følges fra FR-ID til test og commit (`verifisering-sm-9.md`).
  - Sesjonslogger, ca. 1540 tester med FR-ID i navnet, og spec per story.
- **Arbeidsdelingen:**
  - Kevin hadde målingene og kjøreboka. Sondre hadde de fleste storyene i appen, kontrollene og produksjonen.
  - Hvordan beslutninger ble tatt mellom dere.
- **Sikkerhetsregler i samarbeidet med KI:**
  - Nøkler ble aldri delt i chat eller repo.
  - KI fikk aldri flette eller pushe til main.
  - Bare fiktive testdata ble brukt.
- **Egen vurdering:** hva KI var god til (kode, tester, gjennomgang, dokumentasjon), og hvor mennesker måtte korrigere (fakta, klassifisering av funn, avgjørelser).

## 6. Hva vi ville gjort annerledes

- Sjekket standardene for lagring hos leverandøren og kontrollert inndataene før første betalte kall (P1, P4).
- Målt over flere kjøringer fra starten (P3, retro-tiltak 3).
- Rekruttert medstudenter én om gangen og spurt direkte om «Mangler» (P6).
- Vurdert en sterkere modell for de friere tekstene tidligere, i stedet for flere runder med prompten (3.2, 4.1).
- Eventuelt hatt en retrospektiv for epic 1 også (retroen for epic 2, åpent spørsmål).

## 7. Konklusjon

- **Kort status:** hva sensor kan stole på, med henvisning til verifiseringstabellen, og hva som er kjente svakheter.
- **Videre arbeid:**
  - Story 5.4 (brevet for egen CV).
  - Sterkere modell for CV-forbedringene.
  - Eventuelt en EU-leverandør.
