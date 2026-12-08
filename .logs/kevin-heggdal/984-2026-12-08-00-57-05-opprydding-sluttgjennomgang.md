# Opprydding etter sluttgjennomgangen (Kevins del)

## 2026-12-08 kl. 00:57 — Kevin Heggdal

### Oppgave
Kevin ville følge opp sin del av sluttgjennomgangen mens medstudenttesten pågår: rydde i sin `issues.md` og i `deferred-work.md`, rette utdaterte statuser og små dokumentasjonsfeil som Sondre ikke har tatt, og se på restene fra 2.7, robusthetstesten og retroene. Målet er toppkarakter, så alle relevante funn skulle følges opp. Det skulle skilles tydelig mellom løst, godtatt avvik, ikke lenger aktuelt og videre arbeid.

### Plan
- Sammenlignet Sondres `sluttgjennomgang-2026-12-05.md` (flettet i PR #95, PR #96 også flettet, ingen åpne PR-er) med Claudes gjennomgang. Det som er fordelt til Kevin: `deferred-work.md`, Kevins `issues.md` og dokumentasjonsfeil utenfor PR 1–3.
- Kontrollerte hvert punkt mot koden, testene og senere stories på `main` @ `2130cd1`, også de fem uavklarte punktene, før status ble satt.
- Kevin godkjente planen 2026-12-08 med disse beslutningene:
  - Like krav: godtatt avvik.
  - Brukstak hos OpenAI: ingen egen grense, kreditten er taket.
  - Grensene 10/200/8000: beholdes.
  - Tom kravliste: `ugyldig_svar` beholdes, og en egen melding er videre arbeid.
  - Spørsmål 6 (README-innlimingen): lukkes uten svar.
  - Rapporten fra testsettet: «N krav (fasiten har M)» er videre arbeid.
  - Felles dialogkomponent: videre arbeid.
  - Tilbakemeldingene fra T2: videre arbeid.
- Ikke endret: hoved-README-en, appens kode, promptene, testopplegget, Sondres filer, disposisjonen og verifiseringstabellen. Medstudenttesten pågår.

### Resultat
- Grenen `opprydding-kevin` er laget fra `main` @ `2130cd1`. Commit `9ed9f20` (docs) og denne loggen er ikke pushet.
- **`deferred-work.md`:**
  - Alle 47 punktene har fått status med dato og henvisning: 23 løst, 3 delvis løst, 4 godtatt avvik, 1 ikke rettet med vilje, 1 ikke avklart og 15 videre arbeid.
  - Fire nye punkter: tom kravliste, «N krav (fasiten har M)», felles dialogkomponent og tilbakemeldingene fra T2.
  - En oversikt øverst. Ingen funn er slettet. Den eneste fjernede linjen er statusen for `maxOutputTokens`, som står uendret i den nye linjen med et tillegg.
- **De fem uavklarte punktene:**
  - Fokustestene er løst (`4bc9953`, `kontrollFeltMedFokus`).
  - Datotabellen i PDF er ikke avklart: testen prøver skjøting av ord, ikke kolonneregelen.
  - NVDA og VoiceOver er delvis løst. PDF i Safari er ikke prøvd, demovarselet er ikke dokumentert, og dialogen er ikke nevnt for seg.
  - De manuelle testene for 1.6 er delvis løst: bestått i headless Edge 2026-11-19, Safari ikke prøvd.
  - *Prøv igjen* i brevfanen var allerede lukket i 3.3.
- **`EXPERIENCE.md`:** linjen for *Tilbake til resultatet* i komponenttabellen følger nå `kanGaaTilbake`: alternativ A i 2.7 og R6. `updated` er satt til 2026-12-08.
- **`testdata/robusthet/README.md`:**
  - En merknad om at fila ikke er testinndata, med henvisning til punkt 3 i `kjorebok-betalte-tester.md`.
  - Et avsnitt om at en tom kravliste gir `ugyldig_svar`.
  - Testinndataene, det forventede resultatet og resultattabellen er uendret.
- **Kevins `issues.md`:**
  - 21 punkter er lukket, og merknaden på hvert punkt sier hvordan: løst, godtatt avvik, avgjort, ikke lenger aktuelt, lukket uten svar, delvis løst eller flyttet til videre arbeid.
  - 13 punkter som var lukket tidligere, men sto under Åpne, er flyttet til Løst.
  - En forklaring under Løst sier at bare «løst» betyr at saken er gjort.
  - Safari-punktene og punktene om refleksjonsrapporten står fortsatt åpne, med oppdateringer.
- **Kontroller:**
  - Lint, typecheck og `git diff --check` er grønne, og `npm test` ga 1588 av 1588.
  - Alle filene det vises til, finnes.
  - Skanningen av diffen fant ingen nøkler, e-postadresser, brukernavn i stier eller personopplysninger.
- Ingen betalte kall.

### Åpne punkter
- `EXPERIENCE.md`, punkt 5 i oppsummeringen av forberedelsessiden, sier fortsatt «Finnes det resultater fra før». Ikke rettet, fordi bare linjen i komponenttabellen var godkjent. Avgjøres med Sondre.
- DPF-statusen til OpenAI og historikken til SM-3 skal inn i disposisjonen etter avtale med Sondre (punktene står fortsatt åpne i `issues.md`).
- Etter medstudenttesten:
  - `README.md` sier at hver spec har Review Triage Log, men `spec-5-1-…` og `spec-2-4-del-c-nokkel-bare-i-vercel…` har ikke det.
  - `README.md` sier «de fire testparene», men testpar 5 finnes også.
