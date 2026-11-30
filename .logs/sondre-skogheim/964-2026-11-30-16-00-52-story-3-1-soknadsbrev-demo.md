# Story 3.1: Søknadsbrevet for demoeksempelet

## 2026-11-30 kl. 16:00 — Sondre Skogheim

### Oppgave
Story 3.1: fanen *Søknadsbrev* for demoeksempelet, med lagret brev, API-rute og *Bygger på* kontrollert i kode.

### Plan
- bmad-build med [spec-3-1-soknadsbrevet-for-demoeksempelet.md](../../_bmad-output/implementation-artifacts/spec-3-1-soknadsbrevet-for-demoeksempelet.md) og [epic-3-context.md](../../_bmad-output/implementation-artifacts/epic-3-context.md).
- Sondres valg:
  - Fanen vises bare for eksempelet til 3.2 er ferdig.
  - Spec-en holdes samlet.

### Resultat
- **Brevet:** `brev.json` (309 ord, sju belegg fra CV-en i par 1).
- **Rute og pipeline:** `POST /api/generer/brev`, med `kontrollerKrav` på grunnlaget og beleggkontroll av *Bygger på*.
- **Tilstand:**
  - resultatdelen `brev`
  - kontrollerte faner
  - `BrevFane` med venting, feil, ordteller og plassholdere
- **Sjekker:** lint, typecheck, 1067 tester og build er grønne.
- **Gjennomgang i tre lag:**
  - 5 rettinger
  - 3 utsatt til 3.2 og 3.3 (`deferred-work.md`)
  - 8 avvist
- **Status:** story 3.1 står som `review`. Commit `c7b0fb2` på grenen `story-3.1-soknadsbrevet-for-demoeksempelet`.

### Åpne punkter
- Manuell sjekk i forhåndsvisningen: *Prøv med eksempel*, deretter *Søknadsbrev* (lys og mørk modus, mobilbredde) før PR-en flettes.
- Sett 3-1 til `done` etter flettingen.

## 2026-11-30 kl. 22:49 — Sondre Skogheim

### Oppgave
Avslutte 3.1 etter flettingen og svare Kevin før 3.2.

### Plan
- Sette 3-1 til `done` og svare på Kevins spørsmål om fordelingen, nøkkelen og R7.

### Resultat
- PR #54 er flettet (`02e0bbf`), og 3-1 er satt til `done` i `sprint-status.yaml`.
- **Avtalt med Kevin:**
  - Kevin tar 3.2 og Sondre 3.3.
  - Kevin fjerner `visBrev`-sperren i 3.2.
  - R7 (egen teller for kjøringen) flyttes til 3.3.
- Sondre lager nøkkelen `kevin-maaling-3-2` hos OpenAI og sjekker kreditten. Målingen er anslått til ca. 1,70 kr, med et tak på 3 kr.

### Åpne punkter
- R7 (egen teller for kjøringen) tas i 3.3 (Sondre).
- Slett `kevin-maaling-3-2` hos OpenAI når målingen i 3.2 er ferdig.

## 2026-11-30 kl. 22:54 — Sondre Skogheim

### Oppgave
Lage målenøkkelen for 3.2 og sjekke kreditten.

### Plan
- Nøkkelen lages hos OpenAI og sendes til Kevin i en direktemelding.

### Resultat
- Nøkkelen `kevin-maaling-3-2` er laget på nytt, etter at den første ikke ble kopiert og ble slettet. Den er sendt til Kevin i en direktemelding på Discord.
- Kreditten er sjekket, og svarene på Kevins seks punkter er sendt.

### Åpne punkter
- Slett direktemeldingen med nøkkelen når Kevin har bekreftet at den virker.
- Neste økt: story 3.3 (Sondre).
