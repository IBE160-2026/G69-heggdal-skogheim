# Sluttgjennomgang før innlevering (2026-12-05)

**Grunnlag:** Fem hjelpeagenter gikk gjennom repoet etter de sju kriteriene i sensorveiledningen for del 1. Hver agent hadde sin del:
- prosess og sporbarhet
- åpne punkter og utsatt arbeid
- en ny kloning der README-en ble fulgt bokstavelig
- kodekvalitet og ryddighet
- samsvar og UX

Claude kontrollerte de viktigste funnene selv (2026-12-05, `main` @ `f5be21f`). Ingenting er rettet ennå. Kevin og Sondre avgjør hva som rettes.

**Status:** avgjort 2026-12-05. Kevin og Sondre er enige i alle punktene og vil rette dem, ikke føre dem som kjente svakheter. Arbeidet er delt i tre PR-er (se «Utført» nederst).

## Det som holder

- **Sensor-testen er bestått.** En ny kloning uten nøkkel fungerte etter README-en:
  - `npm ci` ga 0 sårbarheter.
  - `npm test` ga 1573 tester, alle grønne.
  - lint, typecheck og build var grønne.
  - Appen starter i demomodus, og `/api/status` svarer `demo`.
  - Alle 44 relative lenker i README-en virker.
- **Ingen hemmeligheter** i filene eller historikken. Bare `.env.example` er committet, og alle verdiene i den er tomme. `sk-`-strengene er falske testverdier.
- **Ingen filer som ikke hører hjemme:** ingen byggefiler, ingen `node_modules`, ingen TODO-er, ingen utkommentert kode og ingen avhengigheter som ikke er i bruk.
- **Commit-historikken** har 628 commits fra 2026-09-07 til 2026-12-05 og 113 PR-er. Meldingene er beskrivende, og begge har commits over tid.
- **Kuttene er beskrevet og begrunnet.** Brevet, CV-forbedringene og ATS for egen CV står i README, PRD §7.2 og endringsforslagene. Alt annet fra brief-en er levert.
- **Tilgjengeligheten er dokumentert** i `kontroll-5-2.md`: tastatur, NVDA, VoiceOver, 320/360 px og 200 % zoom.
- **Feilmeldingene** dekker alle de 8 feilkodene og de 3 filfeilene, på norsk og i du-form.
- **Tallene stemmer på tvers av dokumentene:** modellen, datoen modellen stenges, SM-1 til SM-4 og utfallet av 5.4.

## A. Kan koste karakter. Bør rettes før innlevering

| # | Funn | Kriterium | Forslag |
|---|---|---|---|
| A1 | `planning-artifacts/architecture/technology.md` beskriver en annen app (nettbutikken «pytagoras-website-v2»). Fila ble lagt inn av faglærer 2026-11-12 (`7d46d43`), og ingenting i repoet forklarer den. Sensorveiledningen nevner «planleggingsdokumenter som beskriver en annen app» som varseltegn | 1 (30 %) | Flytt fila ut av `architecture/` eller legg en merknad øverst («referansemateriale fra faglærer, ikke vår arkitektur»). Avtal med Kevin hva dere velger |
| A2 | Del B av 5.3 er ikke gjort. 17 rader i `verifisering-sm-9.md` venter (FR-1, FR-3–5, FR-13, FR-18–21, FR-23–26 og NFR-7), og medstudenttesten er ikke gjennomført | 1, 2, 3 | Gjennomfør innen 2026-12-12 (allerede planlagt) |
| A3 | Skjermbildene i README-en er fra 2026-11-20. De viser bare én fane, og etter dem er personvernteksten, mørk modus, forklaringen under Mangler og fanene endret | 4, 6 | Ta nye: forsiden, gap-analysen og brevfanen i eksempelet (del B) |
| A4 | Introteksten i appen lover «et utkast til søknadsbrev» (`src/components/Forberedelse.tsx:23-24`). Med egen CV får brukeren bare gap-analysen, og fanene skjules uten noen melding (`Resultat.tsx:109`) | 2, 4 | Liten kodeendring: rett introteksten, og vis én linje på resultatsiden for egen CV om at de andre delene bare vises for eksempelet |
| A5 | PRD-en har utdatert tekst. Visjonen og brukerreisene UJ-1/UJ-2 (`prd.md:30, 42, 64, 72`) beskriver brevet for egen CV uten en merknad om avviket. Fire steder til er utdatert: §11 punkt 6, «Ingen intervjuer er gjort ennå» (`:489`), selv om SM-10 er gjort i 2.8; «FR-17 avgjøres etter målingen» (`:379`); §12 sier «§8 og §11» for 5.1 uten noe punkt i §11; og SM-8 mangler en resultatlinje | 1 | Avviksmerknader og rettinger, bare dokumentasjon |
| A6 | Arkitekturen har heller ikke fått utfallene. `ARKITEKTUR-OVERSIKT.md:82-86` sier at modell, region og IP-logging «ikke er bestemt ennå», og AD-11 har ikke resultatet (OpenAI). Flaggene for egen CV og sperren på serveren står ikke i arkitekturen, og `updated` står fortsatt på 2026-11-03 | 1, 5 | En «Utfall»-linje under AD-11, en kort merknad om flaggene og sperren, og ny dato |
| A7 | Eksemplene på at gruppen korrigerte KI i README-en handler alle om språkmodellen i appen, ikke om Claude Code. Det står heller ikke hvor promptene ligger | 1 | Lenk til 3–4 konkrete tilfeller der dere avviste eller overstyrte Claude (forkastede funn i triageloggene, Kevins retting av 41/56 kall i kontrolloggen, korrigeringen av README-en mot PRD-en i PR #50). Forklar at promptene er specene, `CLAUDE.md` og sesjonsloggene, og at «Logg:»-commitene er sesjonsloggene |
| A8 | Statusene stemmer ikke overalt. `spec-5-4-del-a-modellflagg-for-brevet.md` står som `review`, mens 5.4 er `done`. 2.4, 2.8 og 5.2 i `epics.md` mangler en statuslinje. `epics.md:820/833` sier «tre ganger per testpar», men 5.1 kjørte seks | 1 | Rett status og legg til korte statuslinjer med lenker |
| A9 | Fire setninger i `kjente-svakheter-2-4.md` er utdaterte: linje 92 (`llm_feil` ble rettet 2026-11-24), linje 118 (overføringsgrunnlaget er nå kontrollert, OpenAI står som *Active* i DPF), linje 119 (personvernboksen nevner nå 30 dager) og linje 85 | 1 | Oppdater med dato |
| A10 | `testdata/robusthet/README.md` beskriver forventet resultat fra før den nye prompten | 3 | Oppdater |
| A11 | Signaturlinjene i rundene for leverandørvalget (`vurdering-2-4-leverandorvalg*.md`) er tomme | 1 | Signer eller fjern |
| A12 | Personvernboksen i demomodus kan si at teksten sendes til leverandøren, selv om ingenting sendes (`deferred-work.md:124`). Lokalt viser `/api/status` Mistral. Sensor ser demomodus | 4 | Kontroller i nettleseren. Er det fortsatt slik, rett det eller før det som kjent svakhet |

## B. Bør rettes. Små forbedringer

| # | Funn | Forslag |
|---|---|---|
| B1 | `npm ci` på Node 24.14 gir advarsler (EBADENGINE fra jsdom, som krever 24.15 eller nyere) | README: «Node.js 24.15 eller nyere», og `engines: ">=24.15 <25"` |
| B2 | `verifisering-sm-9.md:58` oppgir både 0,05 og 0,08 kr per kjøring. I v1 koster en kjøring med egen CV ca. 0,02 kr (bare gap). Disposisjonen gjentar 0,08 | Én tydelig formulering: «v1 ca. 0,02 kr; med alle fire delene ca. 0,08 kr» |
| B3 | Antall tester varierer: «ca. 1500» i README-en, 1541 i verifiseringen og «1550 med FR-ID» i disposisjonen. Det riktige er 1573, og ca. 1515 av dem har en krav-ID i navnet | Bruk 1573 overalt, og «nesten alle med krav-ID» |
| B4 | README-en mangler noen avsnitt: måleresultatene (SM-1 til SM-4 og kostnaden), testpar 5 (README-en sier «fire testpar»), lenker til retroene og disposisjonen, og en forklaring på at standardleverandøren lokalt er Mistral mens den publiserte appen bruker OpenAI | Et kort avsnitt om måleresultatene og flere lenker |
| B5 | Appen har ingen egen `not-found.tsx` eller `error.tsx`, så Next.js viser sine engelske standardsider | To små filer med norsk tekst |
| B6 | `EXPERIENCE.md` er ikke oppdatert etter kuttene: resultatsiden for egen CV i v1 mangler | Én rad med en merknad om avviket |
| B7 | `testsett-rapporter/` har 59 filer uten en oversikt over hvilke som er de endelige | En `README.md` i mappen som peker på de endelige rapportene |
| B8 | Det står ingen steder at maskeringen og PDF-opplastingen ikke er prøvd i Safari, og 2.7 ikke på en ekte telefon | Før det som kjent svakhet i `kontroll-5-2.md` eller i verifiseringen |
| B9 | 87 av 89 greiner på GitHub er allerede flettet | Slett dem til slutt, etter at alt er flettet |
| B10 | Tørrkjøringen med `--mock` logger `"modus":"ekte"` | Før det som kjent svakhet eller rett det (liten endring i `scripts/`) |

## C. Kan droppes

- Eksporter som bare brukes i sin egen fil (9 stykker).
- Navnestilen på testfilene er ikke helt lik.
- `ugyldig_svar` mangler *Prøv med eksempel*.
- Vite-advarselen ved `npm test`.
- Kolonneoverskriften «Gjenstår i del B» i `kontroll-5-2.md`.

## Forslag til rekkefølge

1. **PR 1, bare dokumentasjon** (i dag): A1, A5–A11, B2–B4, B6–B8 og NFR-5 (`a8682dc`, ligger klar på greina `nfr-5-bestatt`).
2. **PR 2, liten kode** (bmad-build): A4, B1, B5, og eventuelt A12 og B10.
3. **PR 3, del B av 5.3** (etter testen): A2, A3 og A12 hvis det ikke er rettet i PR 2. Deretter settes 5.3 og epic 5 til `done`.
4. **Til slutt:** slett de gamle greinene (B9). Eventuelt en retro for epic 5, og deretter refleksjonsrapporten.

## Utført

| PR | Punkter | Status |
|---|---|---|
| PR 1, dokumentasjon (`nfr-5-bestatt`) | A1, A5–A11, B2–B4, B6–B8, NFR-5 og en samlet tabell for SM-1 til SM-10 i `verifisering-sm-9.md` | flettet (PR #95) |
| PR 2, liten kode (`sluttgjennomgang-pr2-kode`) | A4, B1, B5, A12 og B10 (B10 som forklaring i README-en) | flettet (PR #96) |
| PR 3, del B av 5.3 | A2 og A3 | flettet i tre deler: de manuelle kontrollene og skjermbildene (PR #101), M1 (PR #102), og M2 med de endelige statusene (2026-12-12). SM-6 er ikke bestått |

**Fordelt til Kevin** (avtalt 2026-12-05): oppryddingen i `deferred-work.md`, Kevins `issues.md` og dokumentasjonsfeilene hans Claude fant i filer som ikke er med i PR 1–3. B8 er ført i `kontroll-5-2.md`, ikke i `deferred-work.md`, for å unngå konflikter.

**Merknader om PR 1:**
- **A1:** fila er ikke flyttet. Den har fått en merknad øverst, fordi faglærer la den inn.
- **A11:** signaturlinjene er ikke signert i ettertid. De er erstattet med en forklaring: valget ble tatt samlet etter `vurdering-2-4-kontroll-temperatur-0.md`.
- **A2 (tallet):** 14 krav venter, ikke 17. NFR-4 og NFR-5 er bestått siden gjennomgangen ble skrevet.
