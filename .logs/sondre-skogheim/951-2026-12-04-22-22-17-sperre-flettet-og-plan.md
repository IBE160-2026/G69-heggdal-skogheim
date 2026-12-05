# Sperren for brevet flettet, frister og plan for innleveringen

## 2026-12-04 kl. 22:22 — Sondre Skogheim

### Oppgave
Avslutte arbeidet etter retroen: få sperren for brevet (PR #82) og statusen for tiltak 8 flettet, notere fristene og legge planen for resten av prosjektet.

### Plan
- Kontrollere flettingen av PR #82 og rydde lokalt.
- Sette retrotiltak 8 til `done` etter Sondres bekreftelse, i en egen PR.
- Notere innleveringsfristen og avklare rekkefølgen for det som gjenstår.

### Resultat
- **PR #82 (sperren for brevet):** flettet i `ddd71e0`. Første «merget nå» kom før PR-en faktisk var flettet. Det ble oppdaget ved kontrollen, og den lokale grenen var allerede slettet uten at noe gikk tapt.
- **PR #83:** flettet i `5fa87d3`. `epic-4-retro-item-8-sperre-på-serveren-for-søknadsbrevet-med` er `done` (`sprint_status.py --set-action-status`, bekreftet av Sondre), og punktet i `issues.md` er oppdatert. Sikkerhetssjekken stoppet det første forsøket, fordi Sondre ikke hadde bekreftet akkurat den endringen.
- **Frister:**
  - Både løsningen og refleksjonsrapporten skal leveres 2026-12-15.
  - Sensurfristen er ikke kjent. Med vanlig sensurtid på tre uker kommer sensuren rundt 5. januar 2027, like før `gpt-4.1-mini` stenges 2027-01-14.
- **Beslutning (Sondre):** alt gjøres ferdig 2026-12-05, også story 5.4. Forslaget om å droppe 5.4 ble avvist.
- **Rekkefølge for 2026-12-05:**
  1. Kevins PR for 5.1.
  2. Correct-course for SM-1 til SM-4.
  3. `verifisering-sm-9.md`, og 5.1 satt til `done`.
  4. 5.4 og 5.3 parallelt.
  5. Refleksjonsrapporten til slutt. Den kan fullføres fram til 15. desember.
- Ingen kodeendringer etter PR #82. Ingen meldinger til Kevin i denne delen av økten.
- **Etterpå:**
  - Loggen er flettet i PR #84 (`154ef24`).
  - Sondre fikk forklart hvorfor README-linjen trengs: OpenAI slår av `gpt-4.1-mini-2025-04-14` 2027-01-14, og da slutter analysen med egen CV å virke, mens eksempelet fortsatt virker.
  - Det er fortsatt bare README-linjen som er anbefalt, ikke bytte til `gpt-6-luna`, fordi et bytte ville kreve en ny måling.
  - Sondre sa seg enig.

### Åpne punkter
- README-linjen i 5.3 om at `gpt-4.1-mini` stenges 2027-01-14 (anbefalt, fordi sensurfristen er ukjent).
- Sjekk kravene til refleksjonsrapporten i oppgaveteksten: lengde, overskrifter og om bruken av KI skal beskrives.
- Oppdater `disposisjon-refleksjonsrapport.md` med sluttallene fra 5.1, testpar 5, retroen for epic 3 og 4 og resultatet av 5.4.
