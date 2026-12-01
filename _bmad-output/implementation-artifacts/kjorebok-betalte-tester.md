# Kjørebok: betalte tester mot språkmodellen

> **Godkjent 2026-11-30 (Kevin)**, tiltak 5 i [retrospektiven for epic 2](epic-2-retro-2026-11-30.md) (P1, P2, P4 og P5). Gjelder alle betalte kall fra og med story 3.2: testsettet, robusthetstester og manuelle kall i produksjonen. Den første bruken er målingen av brevet i [spec-en for 3.2](spec-3-2-ekte-soknadsbrev-som-ikke-dikter-opp.md).

## Regler

1. **Godkjenning før hvert betalt kall eller hver måling.** Kevin godkjenner kommandoen, antallet kall og kostnadstaket i skjemaet under, før den kjøres.
2. **Én endring i prompten per måling** (P2). Endres to ting samtidig, kan ikke årsaken til et avvik skilles ut. Andre endringer i koden mellom to målinger noteres.
3. **Kontroller inndataene før kallet** (P1). Kontroller filnavnet og de første linjene i hver fil. En README, en fasit eller en feil fil limes aldri inn som annonse eller CV.
4. **Røyktest før full måling.** Ett par og én kjøring. Den skal vise riktig modell (modellversjonen i rapporten) og et svar innenfor skjemaet før det brukes penger på resten.
   - `store: false` vises ikke i rapporten. Det kontrolleres i to trinn:
     - testen i `adaptere.test.ts` låser `store: false` (steg 4 under «Før målingen»);
     - etter røyktesten sjekkes det at kallet ikke står som lagret under *Logs* eller *Stored completions* hos OpenAI.
5. **Ren arbeidskopi.** Commiten i rapporten skal være den som måles. `endringer: ja` i rapporten betyr at målingen må kjøres på nytt eller begrunnes.
6. **Ingen persondata.** Bare fiktive testdata fra `testdata/`. Ekte CV-er brukes aldri i målinger.
7. **Stopp ved feil.** Hvis en kjøring feiler med `llm_feil`, 401, 429 eller oppbrukt kreditt, stoppes målingen og årsaken avklares før noe kjøres på nytt.

## Før målingen

| # | Sjekk | Hvem | Utført |
|---|---|---|---|
| 1 | Les av den gjenstående kreditten hos OpenAI (*Usage* og *Billing*). Noter saldoen | Sondre eller Kevin | |
| 2 | Kontroller prisene for modellen hos leverandøren, med dato og kilde | Kevin | |
| 3 | Nøkkelen for målingen finnes, ligger bare i `.env.local` og står ikke i git (`git status`, `git check-ignore .env.local`) | Kevin | |
| 4 | Standardinnstillingen for lagring er kontrollert. `store: false` står i koden og er låst med en test (P4) | Kevin | |
| 5 | `git status` er ren, og commiten er notert | Kevin | |
| 6 | Tørrkjøring med `--mock` og samme flagg som målingen gir en rapport uten feil | Kevin | |
| 7 | Inndataene er kontrollert (regel 3): `testdata/par-*/cv.txt` og `annonse.txt` | Kevin | |
| 8 | Skjemaet under er fylt ut og godkjent | Kevin | |

## Skjema per måling

| Felt | Verdi |
|---|---|
| Dato og klokkeslett | |
| Formål (røyktest, full måling, ny runde etter endring) | |
| Endringen siden forrige måling (én) | |
| Commit | |
| Kommando (ordrett, uten nøkkel) | |
| Leverandør, modell og temperatur | |
| Antall kall (gap og brev hver for seg) | |
| Anslått kostnad og tak | |
| Kreditt før | |
| Godkjent av og tidspunkt | |

## Etter målingen

1. Les av forbruket hos leverandøren, og sammenlign det med kostnaden i rapporten (P5: kontroller også at det er riktig nøkkel som har «Last used»).
2. Commit rapporten og vurderingen. Rapporter fra `--mock` ignoreres av git.
3. Før resultatet i sesjonsloggen med commit, leverandør, modell og resultat per testpar (NFR-10).
4. Når hele story-en er målt: slett eller roter nøkkelen for målingen, og fjern den fra `.env.local`.

## Story 3.2: plan for målingen

Tall og beslutninger står i spec-en (B1, B5, B6 og kostnadsanslaget).

| Steg | Kommando (utkast) | Kall | Anslag |
|---|---|---|---|
| 0. Tørrkjøring | `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --mock --del brev` | 0 | 0 kr |
| 1. Røyktest | `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --del brev --par par-1-butikk-bank --ganger 1 --pris-inn <kr> --pris-ut <kr>` | 1 gap og 1 brev | ca. 0,05 kr |
| 2. Full måling | samme, uten `--par` og med `--ganger 3` | 4 gap og 12 brev (B1 = B) | ca. 0,45 kr |
| 3. Vurdering | den manuelle delen av sjekklisten for hvert brev, i `vurdering-3-2-brev.md` | 0 | 0 kr |
| 4. Eventuelle runder | én endring i prompten, så steg 1 og 2 på nytt | som 1 og 2 | ca. 0,5 kr per runde |
| 5. Robusthet (NFR-9) | `annonse-med-instruks.txt` med CV-en i par 1, lokalt, etter at riktig fil er kontrollert (regel 3) | 1 gap og 1 brev | ca. 0,05 kr |

**Taket for 3.2 er 3 kr** (B6). Målingen stoppes og avklares med Kevin hvis den samlede kostnaden passerer 2 kr.

### Status for 3.2 (2026-11-30)

- **Nøkkelen:** `kevin-maaling-3-2` er laget av Sondre. Den legges bare i `.env.local` som `OPENAI_API_KEY` og står aldri i repoet, i loggene eller på GitHub. Sondre sletter den etter målingene (B5).
- **Kreditten** var 4,81 USD 2026-11-30, oppgitt av Sondre. Steg 1 i «Før målingen» gjøres likevel på nytt rett før røyktesten.
- **Taket** er 3 kr, og målingen stoppes og avklares ved 2 kr (Kevin og Sondre).
- **Ingen betalte kall er gjort.** Hver måling krever Kevins separate godkjenning.

### Sjekkene før røyktesten (2026-12-01)

| # | Resultat |
|---|---|
| 1 | 4,81 USD, oppgitt av Sondre 2026-12-01 |
| 2 | `gpt-4.1-mini`: 0,40 USD inn, 1,60 USD ut og 0,10 USD for bufret input per million tokens ([developers.openai.com/api/docs/pricing](https://developers.openai.com/api/docs/pricing), lest 2026-12-01). Uendret fra 2026-11-19. Med ca. 9,7 kr per USD blir det 3,87 og 15,50 kr. Bufret input regnes til full pris, så kostnaden i rapporten blir litt for høy, ikke for lav |
| 3 | `OPENAI_API_KEY` står i `.env.local` i rotmappen (lagt inn av Kevin). Filen er ignorert av `.gitignore`, har aldri vært committet, og verdien er ikke vist noe sted |
| 4 | Testene for `store: false` i `adaptere.test.ts` og `openai.test.ts` består (188 tester i `src/lib/llm`) |
| 5 | Grenen er `story-3.2-maaling`, og arbeidstreet er rent. Koden er den samme som i `main` `ea6d553`, der PR #55 er flettet |
| 6 | Tørrkjøringen med røyktestens flagg og `--mock` ga 2 kjøringer og 0 feil |
| 7 | `testdata/par-1-butikk-bank/cv.txt` (139 ord) og `annonse.txt` (101 ord) er kontrollert. Det er riktige og fiktive filer |
| 8 | Skjemaet under er godkjent |

### Måling 1: røyktest

| Felt | Verdi |
|---|---|
| Dato og klokkeslett | 2026-12-01, ca. 14:35 |
| Formål | Røyktest |
| Endringen siden forrige måling | Første måling av brevet |
| Commit | Commiten med dette skjemaet (står i rapporten) |
| Kommando | `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --del brev --par par-1-butikk-bank --ganger 1 --pris-inn 3.87 --pris-ut 15.50` |
| Leverandør, modell og temperatur | OpenAI, `gpt-4.1-mini`, 0 |
| Antall kall | 1 gap og 1 brev |
| Anslått kostnad og tak | ca. 0,05 kr. Under 0,2 kr selv om begge svarene bruker hele taket. Taket for 3.2 er 3 kr |
| Kreditt før | 4,81 USD |
| Godkjent av og tidspunkt | Kevin, og Sondre, 2026-12-01 |
| **Resultat** | *(føres etter kjøringen)* |
