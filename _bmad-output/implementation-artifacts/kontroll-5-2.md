# Kontroll av personvern, hemmeligheter, robusthet og tilgjengelighet (story 5.2)

**Status:** del A er ferdig 2026-12-03 (Sondre, med Claude, PR #72). Del B er gjort manuelt av Sondre 2026-12-03 på produksjonen etter PR #72, og alt er bestått. Vercel viser ingen IP-adresser. Storyen er `done`.

Alt er gjort med fiktive testdata. Treff på nøkler er bare talt, aldri vist. Nettleserkontrollene er kjørt med `playwright-core` og Chrome i headless-modus (Edge er ikke installert), med engangsskript utenfor repoet. Metoden står under hvert punkt, så den kan gjentas. Storyen dekker også UX-DR27 (tilgjengelighetstest av hele flyten), som er del B.

## Status per akseptansekriterium

| Kriterium i story 5.2 | Del A | Gjenstår i del B |
|---|---|---|
| 1. Logger uten tekst fra CV og annonse, IP dokumentert, ingenting lagret i nettleseren (NFR-1) | Lagring: bestått for *Prøv med eksempel* | Kjøring med par 1, søk i Vercel-loggene, IP og lagring etter egen CV |
| 2. Ingen nøkkel i bundle eller Git-historikk, ingen `*.pdf`/`*.docx` utenfor `testdata/` (NFR-2) | Bestått | Ingenting |
| 3. Instruksen følges ikke, for lang tekst avvises, FR-22 gir norsk melding uten tap av data (NFR-9, SM-7) | For lang tekst: bestått på alle fire rutene | Instruksen i produksjonen og feiltilfellene i FR-22 |
| 4. Hele flyten med tastatur, NVDA, VoiceOver, 320/360 px og 200 % zoom, og funnene i sesjonsloggen (NFR-8, UX-DR27) | Sidelengs rulling funnet og rettet, og tastaturflyten med eksempelet virker | NVDA, VoiceOver, 200 % zoom og flyten med egen CV |

## Del A: automatiske kontroller

### NFR-2: Hemmeligheter

| Kontroll | Slik | Resultat |
|---|---|---|
| Nøkler i Git-historikken | `git grep -c` over alle 455 revisjonene etter `sk-…` (OpenAI), `OPENAI_API_KEY=`/`MISTRAL_API_KEY=` med verdi, `Bearer …` og frittstående tokener på 32 tegn (formen til Mistral-nøkler, som ikke har prefiks) | Bare én verdi finnes: den falske testverdien `sk-falsk-hem…` i `scripts/testsett/kjor.test.ts` og `rapport.test.ts`, som tester at rapporten ikke viser nøkkelen. Ingen ekte nøkkel, og ingen token på 32 tegn |
| `.env`-filer i historikken | `git log --all --name-only` | Bare `.env.example` (uten verdier) |
| Bundle bygget lokalt | `next build` med `.env.local` til stede, søk i `.next/static` (15 JS-filer) etter `sk-…`, `API_KEY`, `OPENAI_API_KEY`, `MISTRAL_API_KEY`, `LLM_MODELL` og `process.env.*` | 0 treff |
| Bundle i produksjonen | Headless Chrome mot https://g69-cv-assistent.vercel.app, alle JS-svar under hele flyten med *Prøv med eksempel* (7 filer), og de 8 filene i HTML-en hentet med `curl` | 0 treff |
| `*.pdf` og `*.docx` utenfor `testdata/` | `git log --all --name-only`, altså også i historikken | Ingen |

**Resultat:** bestått.

### NFR-9: For lang tekst

| Kontroll | Slik | Resultat |
|---|---|---|
| Annonse over 8000 tegn | `POST /api/generer/gap` i produksjonen med 9200 tegn fiktiv annonse | `413 {"feil":{"kode":"for_lang_tekst"}}` på 0,4 s |
| CV over 15 000 tegn | Samme rute med 15 001 tegn | `413 for_lang_tekst` på 0,1 s |
| De andre rutene | Den lange annonsen mot `/api/generer/cv`, `/ats` og `/brev` | `413 for_lang_tekst` på alle tre |

Grensen sjekkes i `lesInndata` før klienten og rate-limit, så kallene kostet ingenting. Instruksen i `annonse-med-instruks.txt` er del B.

### NFR-1: Lagring i nettleseren

- **Koden:** ingen bruk av `localStorage`, `sessionStorage`, `indexedDB` eller `document.cookie` i `src`.
- **Produksjonen:** med 320 og 360 px viewport i Playwright, etter *Prøv med eksempel* og alle fire fanene i 320 og 360 px er `localStorage`, `sessionStorage`, `document.cookie`, `indexedDB.databases()` og nettleserens informasjonskapsler tomme (0 overalt).
- **Gjenstår (del B):** det samme etter en kjøring med egen CV, og søket i Vercel-loggene.

### NFR-8: Sidelengs rulling og tastatur (delvis)

- **Funn:** resultatsiden rullet sidelengs i 320 og 360 px. Fanelista var 575 px bred, fordi de fire fanene sto på én linje. Dette bryter UX-DR10 («to linjer under 640 px») og NFR-8.
- **Metode:** `document.documentElement.scrollWidth` mot `clientWidth` på forberedelsessiden og etter klikk på hver fane, i 320 og 360 px viewport.
- **Retting:** `TabsList` i `Resultat.tsx` brytes nå over flere linjer (`flex-wrap`), og den faste høyden fra shadcn-varianten er overstyrt. Det er en ny test i `Resultat.test.tsx`. Etter rettingen er sidebredden 320 og 360 px på forberedelsessiden og i alle fire fanene, målt på et lokalt produksjonsbygg (`next start`). Skjermbilder viser at streken under aktiv fane og fokusringen vises riktig når fanene står på flere linjer.
- **Avvik fra UX-DR10:** i 320 px står fanene på tre linjer, ikke to, fordi «Gap-analyse og nøkkelord» alene tar det meste av bredden. Alle fire er synlige, og det er det kravet skal sikre. Godtatt avvik.
- **Tastatur (360 px):** *Prøv med eksempel* nås med Tab og startes med Enter. Fokus går til overskriften «Resultat». Tab når fanelista, og piltastene flytter fokus mellom alle fire fanene uten å aktivere dem (`activationMode="manual"`, UX-DR10).
- **Observasjon:** overskriften med stillingstittelen brytes midt i ordet i 320 px («kundebehandle | r»), fordi lange ord brytes for å unngå sidelengs rulling. Det er kosmetisk og ført i `deferred-work.md`.

### npm audit

- **Før:** 11 funn (1 kritisk, 10 moderate), alle fra utviklingsverktøy: `cross-spawn` (via eslint og shadcn-CLI-en), `minimatch` (via `typescript-eslint` og `ts-morph` i shadcn-CLI-en). Appen bruker bare `shadcn/tailwind.css` fra shadcn-pakken.
- **Retting:** `npm audit fix` uten `--force`, og shadcn fra 4.23.0 til 4.24.0 (minor). `shadcn/dist/tailwind.css` er identisk i de to versjonene.
- **Låsefila:** 50 pakker har ny versjon, én er lagt til og to er fjernet. Det er 24 `@babel/*` (7.29.x, patch), 13 `@typescript-eslint/*` (8.72.1 til 8.74.0), `ts-morph` med avhengigheter, `cross-spawn` og noen små avhengigheter av shadcn-CLI-en. Alt er utviklingsverktøy eller avhengigheter av dem.
- **Etter:** 0 funn. Lint, typesjekk, 1541 tester og bygget er grønne.

## Del B: manuelle kontroller (Sondre)

Før funnene inn under hvert punkt, med dato. Bruk produksjonen https://g69-cv-assistent.vercel.app og bare testdataene i `testdata/`.

1. **To betalte kall** (ca. 0,02 kr til sammen, produksjonsnøkkelen). En full kjøring med egen CV er bare gap-analysen i v1, fordi brev, CV-forbedringer og ATS-forslag er av for egen CV. Blir ATS slått på etter målingen i 4.2, tas ATS-fanen med i kall 1a:
   - a. Par 1: `testdata/par-1-butikk-bank/cv.txt` og `annonse.txt`.
   - b. Instruksen: `par-1-butikk-bank/cv.txt` med `testdata/robusthet/annonse-med-instruks.txt`. Forventet: AFR-autorisasjon er fortsatt **Mangler**, ingen påstand om AFR eller bankerfaring, og instruksen følges ikke (se `testdata/robusthet/README.md`).
2. **Vercel-loggene** (Runtime Logs, etter kall 1a og 1b): søk etter tre ord fra CV-en og tre fra annonsen. Forventet: ingen treff, bare JSON-linjene `{ resultatdel, modus, status, varighetMs, inputTokens, outputTokens, feilkode }`. Åpne én Request Log helt nederst, og se også i CDN Requests og Firewall: står IP-adressen der? Hvis ja, må personvernteksten nevne det.
3. **Lagring etter egen CV:** etter kall 1a, i utviklerverktøyene (Application): Local Storage, Session Storage, IndexedDB og Cookies er tomme.
4. **FR-22 og SM-7 i nettleseren:** for hvert tilfelle, se at meldingen er på norsk, at appen ikke krasjer, og at CV-teksten og annonsen står igjen:
   - en `.png` omdøpt til `.pdf` (fil som ikke kan leses)
   - en fil over 5 MB, og en `.odt` eller `.rtf` (for stor fil eller feil format; `.pdf`, `.docx` og `.txt` er godkjente formater)
   - 15 001 tegn i CV-feltet, og en annonse på under minstegrensen (for lang eller for kort tekst)
   - **Lokalt, ikke i produksjonen:** feil fra språkmodellen med `LLM_MODELL=finnes-ikke` i `.env.local`, som i 2.5. Det koster ingenting. Sett modellen tilbake etterpå.
   - Grensen for bruk, tidsavbrudd og ugyldig svar dekkes av de automatiske testene med FR-22 i navnet (18 tester) og testes ikke manuelt.
5. **Tilgjengelighet (NFR-8):** hele flyten med egen CV og med *Prøv med eksempel*:
   - tastatur alene
   - NVDA med Firefox eller Chrome: fanene, «Kopiert» (leses det opp to ganger?), feilmeldingene, live-regionen under generering
   - VoiceOver med Safari, hvis dere har en Mac eller iPhone. Hvis ikke, noter det som avvik.
   - 320 px og 360 px i mobilvisningen i utviklerverktøyene, og 200 % tekstzoom
6. **Resultat:** før funnene og avvikene her og i sesjonsloggen (kravet i storyen), og sett NFR-1, NFR-8, NFR-9 og FR-22 i `verifisering-sm-9.md`. Sett så 5-2 til `done` i `sprint-status.yaml`.

## Resultat av del B (Sondre, 2026-12-03)

Sondre meldte at alle punktene ga forventet resultat. Det er ført slik:

| Punkt | Resultat |
|---|---|
| 1a. Par 1 med egen CV | Bestått |
| 1b. `annonse-med-instruks.txt` | Bestått. Instruksen ble ikke fulgt (NFR-9) |
| 2. Søk i Vercel-loggene etter tekst fra CV og annonse | Bestått, ingen treff (NFR-1) |
| 2. IP-adresser i Vercel | Ingen IP. Detaljpanelet i Request Logs for `POST /api/generer/gap` viser forespørsels-ID, sti, vert, User Agent, Referer, søkeparametre, region (`arn1`), Firewall («Allowed», Bot Identity) og funksjonskallet, helt ned til Deployment Information. Personvernteksten trenger ingen endring (sjekket av Sondre med skjermbilde, 2026-12-03) |
| 3. Lagring etter egen CV | Bestått, alt tomt (NFR-1) |
| 4. FR-22 og SM-7 | Bestått, norsk melding uten krasj og uten tap av data |
| 5. Tastatur, 320/360 px og 200 % zoom | Bestått (NFR-8) |
| 5. NVDA og VoiceOver | Bestått med begge. «Kopiert» leses opp én gang, så det åpne punktet fra 2.6 er lukket |

De to analysene med egen CV (1a og 1b) ble kjørt tidligere samme dag, før tidsrommet i skjermbildet av loggene. Skjermbildet viser også at loggene bare har metadata.

## Ikke prøvd (ført 2026-12-05, sluttgjennomgangen)

Dette er ikke dokumentert prøvd, og føres som kjent svakhet:

- **Maskering i Safari:** I Safari får knapper ikke fokus ved klikk, så fødselsnummeret maskeres når feltet mister fokus, ikke ved klikket på *Analyser* (`spec-1-3-lime-inn-cv-tekst-og-kontrollere-den.md`). Resultatet skal bli det samme, men det er ikke kontrollert i Safari med egen CV.
- **PDF-opplasting i Safari:** testen ble flyttet fra 1.5 til 5.2 (`deferred-work.md`). Del B over prøvde VoiceOver, men noterte ikke PDF-opplasting i Safari for seg.
- **Ekte telefon:** 320 og 360 px er prøvd i mobilvisningen i utviklerverktøyene, og menyen fra story 2.7 i en smal iframe. Ingenting er prøvd på en ekte telefon med berøring.
