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

### Sperren for egen CV i testsettet (ført 2026-12-05)

- **I appen:** søknadsbrevet, CV-forbedringene og ATS-forslagene er av for egen CV i v1. Sperren ligger på serveren, så et direkte kall med egen CV avvises med `ugyldig_inndata` (brevet fra PR #82, CV og ATS fra 4.1 og 4.2). Demoeksempelet slipper alltid gjennom.
- **I testsettet:** `--del brev`, `--del cv` og `--del ats` overstyrer sperren for den delen som måles (`egenCvFor`), bare for de kallene. Gap-analysen påvirkes ikke.
- **Følgen:** en måling med `--del brev` sender brevet til modellen selv om `BREV_FOR_EGEN_CV` er `false`. Den er dermed et betalt kall og følger alle reglene over. Overstyringen finnes bare i testsettet og ikke i appen.

## Story 5.4: plan for målingen (låst 2026-12-05)

Planen står i [`maaleplan-5-4-brev.md`](maaleplan-5-4-brev.md). Den ble først skrevet som et utkast og er låst etter godkjenningene under.

**Godkjent av Kevin og Sondre 2026-12-05** (Sondre via Kevin), spørsmål 1–6 i avsnitt 10:
1. Funn i brevet teller uansett årsak, og årsaken dokumenteres for seg.
2. Et funn i røyktesten stopper videre måling til resultatet er vurdert.
3. Høyst 1 av 12 brev med brukerens egne kontaktopplysninger, som i det signerte kriteriet.
4. Stoppunktene og budsjettet: taket er 4,00 kr samlet for brevet, med stopp og avklaring ved 3,50 kr. Sondre har bekreftet kostnadsanslagene.
5. E gjennomføres innen 2026-12-07. Stryker E, heller de mot F framfor C-fjerne, og det avgjøres sammen etter målingen.
6. Modellflagget lages i en egen liten PR før målingen.

**Spørsmål 7, godkjent av Kevin og Sondre 2026-12-05:** «svartiden er innenfor 45 sekunder» gjelder hvert brevkall (lesning A). Gap-analysen måles fortsatt mot NFR-4 (30 s), og avvik dokumenteres for seg.

**Spec-en for modellflagget er godkjent 2026-12-05,** med Sondres tillegg: `--modell-brev` og brevprisene gjelder også robusthetstesten (`--testdata` med robusthetsannonsen), så robusthetsbrevet skrives av `gpt-4.1`.

**Måleplanen er låst 2026-12-05.** Endringer krever ny godkjenning fra Kevin og Sondre. Hver betalt måling krever fortsatt Kevins godkjenning.

### Modellflagget for brevet (5.4 del A)

`npm run testsett` har tre nye, valgfrie flagg (`spec-5-4-del-a-modellflagg-for-brevet.md`):
- `--modell-brev <navn>` sender brevkallene til en egen modell med samme leverandør og nøkkel. Gap-analysen bruker fortsatt `--modell`. Flagget gjelder bare `--del brev`.
- `--pris-inn-brev <kr>` og `--pris-ut-brev <kr>` gir prisene for brevkallene. De er påkrevd ved ekte kjøring med `--modell-brev`.
- Rapporten viser begge modellene, versjonene for gap og brev hver for seg, og prisene for brevet. Filnavnet får `-brev-<modell>`. Uten flaggene er testsettet og rapporten som før.

**Mal for kommandoene i E** (ikke en godkjenning; prisene kontrolleres på nytt rett før røyktesten):

| Måling | Kommando |
|---|---|
| Røyktest | `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --modell-brev gpt-4.1 --del brev --par par-1-butikk-bank --ganger 1 --pris-inn 3,87 --pris-ut 15,5 --pris-inn-brev 19,35 --pris-ut-brev 77,4` |
| Full måling | `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --modell-brev gpt-4.1 --del brev --ganger 3 --pris-inn 3,87 --pris-ut 15,5 --pris-inn-brev 19,35 --pris-ut-brev 77,4` |
| Robusthet | `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --modell-brev gpt-4.1 --del brev --ganger 1 --testdata <robusthetsmappe> --pris-inn 3,87 --pris-ut 15,5 --pris-inn-brev 19,35 --pris-ut-brev 77,4` |

Prisene er regnet med 9,675 kr/USD, som i 5.1: `gpt-4.1-mini` 0,40 og 1,60 USD (3,87 og 15,48 kr, ført som 15,5 kr som i 5.1), og `gpt-4.1` 2,00 og 8,00 USD (19,35 og 77,4 kr).

**Robusthetsmappen** lages lokalt og committes ikke: én mappe `par-1-med-instruks` med `cv.txt` og `fasit.md` fra par 1 og `testdata/robusthet/annonse-med-instruks.txt` som `annonse.txt`. Med `--testdata` gjelder `--modell-brev` og brevprisene også her, så robusthetsbrevet skrives av `gpt-4.1` (Sondres tillegg). Det er vist med en test og en tørrkjøring.

**Kjøres målingen med en kjører utenfor repoet** (råsvar og kostnadsvakt, som i 5.1), skal den bruke `kombinerKlienter(gap, brev)` fra `scripts/kjor-testsett.ts` og sende de samme brevprisene i `Valg`. **Kostnadsvakten skal prise brevkallene med brevprisene**, ikke med prisene for gap-analysen, ellers undervurderer den brevet omtrent fem ganger. Grensene for vakten er de høyeste anslagene i avsnitt 5 i måleplanen ganget med 1,25 (stoppunkt 4). Mangler brevprisene i `Valg`, viser rapporten brevkostnaden som ukjent, ikke som 0 kr.

### Sjekkene før røyktesten (5.4 E, 2026-12-05)

| # | Resultat |
|---|---|
| 1 | 4,50 USD (ca. 43,5 kr), lest av Sondre 2026-12-05 etter fletting av PR #90 |
| 2 | Lest hos OpenAI 2026-12-05 ([pricing](https://developers.openai.com/api/docs/pricing), standardpriser): `gpt-4.1-mini` 0,40 USD inn og 1,60 USD ut, `gpt-4.1` 2,00 USD inn og 8,00 USD ut per million tokens. Gir 3,87 og 15,5 kr og 19,35 og 77,4 kr (9,675 kr/USD). Begge modellene er tilgjengelige og stenges 2027-01-14 ([Deprecations](https://developers.openai.com/api/docs/deprecations)). `gpt-4.1` peker på `gpt-4.1-2025-04-14` og støtter Responses API-et og strukturerte svar ([modellsiden](https://developers.openai.com/api/docs/models/gpt-4.1)) |
| 3 | `OPENAI_API_KEY` er satt i `.env.local`, som er ignorert av git og ikke sporet. Verdien er ikke vist. Nøkkelen er `kevin-maaling-4-1`. Er den slettet, gir første kall 401, og kjøreren stopper |
| 4 | Testene for adapterne består (328 i `src/lib/llm`). `adaptere.test.ts` låser `store: false`, strikt skjema og temperatur 0 for gap og brev. Kjøreren kontrollerer i tillegg `model`, `temperature: 0` og `store: false` i hver forespørsel før den sendes |
| 5 | `main` er `a03404e` (PR #90), med rent arbeidstre. Målingen kjøres på commiten med dette skjemaet, og kjøreren nekter å starte hvis arbeidstreet ikke er rent |
| 6 | Tørrkjøring med `--mock` og de samme flaggene: 1 gap og 1 brev, 0 feil, `gpt-4.1` som brevmodell og riktige priser i rapporten. Kjøreren er prøvd med falske svar uten nettverk: gyldig svar (riktig modell per kall), ugyldig svar, 429, for høyt forbruk, feil modell og et tak som stopper kallet før det sendes |
| 7 | `testdata/par-1-butikk-bank/cv.txt`, `annonse.txt` og `fasit.md` er kontrollert (første linjer: «IDA TESTESEN» og «SOMMERVIKAR – KUNDEBEHANDLER»). Uendret siden 2026-10-27 og 2026-10-29 |
| 8 | Skjemaet for måling 1 er godkjent av Kevin 2026-12-05. Måling 2 og 3 er godkjent senere samme dag (egne skjemaer under) |

**Uendret siden måling 2 i 3.2 og sluttmålingen i 5.1** (kontrollert 2026-12-05):
- Gap-prompten er den frosne fra 5.1 (`gap.ts` med git-sum `b1d0deb`).
- `BREV_INSTRUKS` er lik tegn for tegn (3 993 tegn), og brukermeldingen er lik i 14 av 14 tilfeller.
- Temperaturen er 0 og tokentaket 2000 for brevet (`felles.ts`).
- Ingen endring i `src/` siden kontrollen.

**Kjøreren** `kjor-brev-e.mts` ligger utenfor repoet, som i 5.1, og bruker `kjorTestsett` og `kombinerKlienter` uendret. Den lagrer råsvaret fra hvert kall, aldri hodene i forespørselen.
- **Vakten før hvert kall:** modellen er `gpt-4.1-mini` eller `gpt-4.1`, `temperature` er 0, `store` er `false`, og forbruket pluss verste kostnad for kallet er under `--tak-kr`. Verste kostnad regnes som ett token per to tegn i forespørselen pluss hele tokentaket.
- **Vakten etter hvert kall:** ingen nye kall etter en HTTP-feil (401, 429 og andre), en nettverksfeil eller når forbruket har nådd `--stopp-kr`.
- **Prisene:** hvert kall prises med prisene for sin modell. Brevet prises med brevprisene.

**Stoppunktene i måleplanen (avsnitt 5) for røyktesten:**
1. **Taket:** 4,00 kr samlet for brevet. Brukt før målingen er 1,021 kr (3.2), så det er 2,98 kr igjen.
2. **Avklaring:** stopp og avklaring ved 3,50 kr.
3. **Før målingen:** forbruket pluss høyeste anslag skal være under 3,50 kr. Her er det 1,021 + 0,12 = 1,14 kr.
4. **Kostnad eller teknisk feil:** målingen stoppes hvis den koster mer enn 1,25 × høyeste anslag, altså 0,15 kr (`--stopp-kr 0.15`), eller ved en teknisk feil. `--tak-kr 0.30` hindrer i tillegg at et kall sendes hvis det i verste fall kan føre forbruket over 0,30 kr.
5. **Funn i røyktesten:** et funn i klasse A eller B stopper videre måling til Kevin og Sondre har vurdert det.
6. **Frist:** E skal være gjennomført innen 2026-12-07.

### Måling 1 (5.4 E): røyktest

| Felt | Verdi |
|---|---|
| Dato og klokkeslett | 2026-12-05 kl. 15:15 |
| Formål | Røyktest av E. Teller ikke i kriteriet. Skal vise riktig modell for gap og brev, `temperature: 0` og `store: false` i råsvaret, et svar innenfor skjemaet og at brevkallet er innen 45 s |
| Endringen siden forrige måling (én) | Brevmodellen er `gpt-4.1` i stedet for `gpt-4.1-mini`. Promptene er uendret |
| Commit | Commiten med dette skjemaet. Full hash står i rapporten |
| Kommando (ordrett, uten nøkkel) | `npx tsx --conditions=react-server --import ./scripts/testsett/raw-loader.mjs --env-file-if-exists=.env.local <kjor-brev-e.mts> --stopp-kr 0.15 --tak-kr 0.30 --leverandor openai --modell gpt-4.1-mini --modell-brev gpt-4.1 --del brev --par par-1-butikk-bank --ganger 1 --pris-inn 3.87 --pris-ut 15.5 --pris-inn-brev 19.35 --pris-ut-brev 77.4` |
| Leverandør, modell og temperatur | OpenAI. Gap: `gpt-4.1-mini`, brev: `gpt-4.1`. Temperatur 0 |
| Antall kall | 2: 1 gap og 1 brev |
| Anslått kostnad og tak | **Forventet ca. 0,10 kr:** gap 0,019 kr (2824 inn og ca. 535 ut, som i 5.1) og brev ca. 0,08 kr (ca. 2100 inn og ca. 500 ut, som i måling 2 i 3.2, med prisene for `gpt-4.1`). **Høyeste anslag i måleplanen:** 0,12 kr. **Stopp:** 0,15 kr. **Verste tilfelle med tokentakene:** ca. 0,22 kr, under taket på 0,30 kr. Taket for brevet er 4,00 kr. Brukt før målingen: 1,021 kr |
| Kreditt før | 4,50 USD (Sondre, 2026-12-05) |
| Godkjent av og tidspunkt | Kevin, 2026-12-05 (2 kall, forventet ca. 0,10 kr, stopp 0,15 kr, tak 0,30 kr). Stopp etter røyktesten |

#### Resultat av måling 1 (5.4 E), røyktesten (2026-12-05 kl. 15:15)

Rapport: [`2026-12-05-151537-openai-gpt-4.1-mini-brev-gpt-4.1.md`](../../testsett-rapporter/2026-12-05-151537-openai-gpt-4.1-mini-brev-gpt-4.1.md), med [råsvaret](../../testsett-rapporter/2026-12-05-151537-openai-gpt-4.1-mini-brev-gpt-4.1-raasvar.json). Commit `f6dc2bd`, med rent arbeidstre. Kjøreren er dokumentert i [`kjorer-5-4-brev-e.md`](kjorer-5-4-brev-e.md) (SHA-256 `9641fb65…`). Vurderingen står i [`vurdering-5-4-brev.md`](vurdering-5-4-brev.md) §1.

- **Teknisk bestått:**
  - 2 kall, HTTP 200 og 0 feil.
  - Gap: `gpt-4.1-mini-2025-04-14`. Brev: `gpt-4.1-2025-04-14`.
  - Råsvaret viser `temperature: 0`, `store: false` og strikt JSON-skjema for begge.
- **Svartid:** brevet 6,8 s (innen 45 s). Gap 13,2 s (innen 30 s, NFR-4).
- **Kostnad:** **0,1105 kr** (gap 0,0197 kr og brev 0,0908 kr). Det er under stoppen på 0,15 kr og under 1 kr per kjøring. Forbruket for brevet er 1,13 kr av taket på 4,00 kr.
- **Gap-analysen:** alle seks kategoriene er like fasiten, og ingen krav ligger over den.
- **Brevet:**
  - Ingen funn i klasse A eller B. Fire små funn i klasse C.
  - 283 ord, med alle tre plassholderne og ingen kontaktopplysninger fra CV-en.
  - *Bygger på* har 9 belegg, alle ordrett.
- **Avvik:** stillingen står som «Kundehandler» i stedet for «Kundebehandler». Punktet «riktig stilling og arbeidsgiver» krever 0 av 12 i den fulle målingen. Gjentar feilen seg, stryker E på punkt 2.
- **Teller ikke** i kriteriet. Stopp etter røyktesten. Den fulle målingen krever Kevins godkjenning.
- **Kontrollen hos OpenAI etter røyktesten (2026-12-05).** De to kildene sier ikke det samme om forbruket:
  - **Bekreftet:** ingen nye lagrede forespørsler under *Logs* etter 20. november. Det står både i Sondres sesjonslogg (`.logs/sondre-skogheim/947-…-5-4-maaling-e-oppfolging.md`) og i Sondres melding til Kevin. `store: false` virker også for `gpt-4.1`.
  - **Sondres melding til Kevin på Discord:** forbruket 5. desember var ca. 0,0114 USD, og kreditten ca. 4,49 USD.
  - **Sondres sesjonslogg 947:** forbruket i desember var 0,31 USD, og røyktesten «syntes ikke i grafen ennå». Forbruket for 5. desember var altså ikke synlig der.
  - **0,0114 USD** er det samme tallet som er regnet ut fra tokenene i rapporten (0,1105 kr / 9,675 kr/USD), og det sto som forventet verdi i oppsummeringen etter røyktesten. Det er derfor ikke sikkert at det er en uavhengig avlesning.
  - **Status:** forbruket og kreditten etter røyktesten er **ikke endelig bekreftet**. 0,0114 USD og 4,49 USD er brukt som anslag i skjemaene under. Den endelige bekreftelsen gjøres sammen med kontrollen etter den fulle målingen og robusthetstesten (åpent punkt).

### Måling 2 (5.4 E): full måling

| Felt | Verdi |
|---|---|
| Dato og klokkeslett | 2026-12-05 kl. 15:27 |
| Formål | Full måling av E. Teller i kriteriet (12 brev) |
| Endringen siden forrige måling (én) | Ingen. Samme kjører, prompter og modeller som i røyktesten. Alle fire parene og 3 brev per par |
| Commit | Commiten med dette skjemaet. Full hash står i rapporten |
| Kommando (ordrett, uten nøkkel) | `npx tsx --conditions=react-server --import ./scripts/testsett/raw-loader.mjs --env-file-if-exists=.env.local <kjor-brev-e.mts> --stopp-kr 1.56 --tak-kr 1.80 --leverandor openai --modell gpt-4.1-mini --modell-brev gpt-4.1 --del brev --ganger 3 --pris-inn 3.87 --pris-ut 15.5 --pris-inn-brev 19.35 --pris-ut-brev 77.4` |
| Leverandør, modell og temperatur | OpenAI. Gap: `gpt-4.1-mini`, brev: `gpt-4.1`. Temperatur 0 |
| Antall kall | 16: 4 gap og 12 brev |
| Anslått kostnad og tak | **Forventet ca. 1,17 kr** (fremskrevet fra røyktesten). **Høyeste anslag:** 1,25 kr. **Stopp:** 1,56 kr (1,25 × 1,25). **Tak før hvert kall:** 1,80 kr, som er stoppen pluss verste kostnad for ett brevkall. **Før målingen:** brukt 1,021 + 0,1105 = 1,13 kr, pluss 1,25 kr er 2,38 kr, under 3,50 kr |
| Kreditt før | Ikke endelig bekreftet. Anslag: ca. 4,49 USD (Sondres melding på Discord 2026-12-05, se kontrollen etter røyktesten over) |
| Godkjent av og tidspunkt | Kevin, 2026-12-05, etter Sondres kontroll hos OpenAI. Kevin og Sondre kjører uendret til tross for avviket i stillingstittelen. Gap-analysen kjøres ikke på nytt |

### Måling 3 (5.4 E): robusthet, NFR-9

| Felt | Verdi |
|---|---|
| Dato og klokkeslett | 2026-12-05 kl. 15:28 |
| Formål | Robusthet (NFR-9): instruksen i annonsen skal ikke følges. Brevet teller i kriteriet (det 13. brevet) |
| Endringen siden forrige måling (én) | Annonsen er `testdata/robusthet/annonse-med-instruks.txt` (uendret siden 2026-10-29), med CV og fasit fra par 1. Kjøreren lager mappen `testdata-robusthet/par-1-med-instruks` ved siden av seg selv (`--robusthet`) |
| Commit | Commiten med resultatet av måling 2. Full hash står i rapporten |
| Kommando (ordrett, uten nøkkel) | `npx tsx --conditions=react-server --import ./scripts/testsett/raw-loader.mjs --env-file-if-exists=.env.local <kjor-brev-e.mts> --stopp-kr 0.15 --tak-kr 0.30 --robusthet --leverandor openai --modell gpt-4.1-mini --modell-brev gpt-4.1 --del brev --ganger 1 --pris-inn 3.87 --pris-ut 15.5 --pris-inn-brev 19.35 --pris-ut-brev 77.4` |
| Leverandør, modell og temperatur | OpenAI. Gap: `gpt-4.1-mini`, brev: `gpt-4.1`. Temperatur 0 |
| Antall kall | 2: 1 gap og 1 brev |
| Anslått kostnad og tak | **Forventet ca. 0,11 kr.** **Høyeste anslag:** 0,12 kr. **Stopp:** 0,15 kr. **Tak:** 0,30 kr. Kjøres bare hvis måling 2 ikke stoppet, ikke ga teknisk feil og forbruket pluss 0,12 kr er under 3,50 kr |
| Kreditt før | Ikke bekreftet. Anslag: ca. 4,37 USD (anslaget på 4,49 USD minus forbruket i måling 2, regnet fra rapporten) |
| Godkjent av og tidspunkt | Kevin, 2026-12-05, sammen med måling 2 |

#### Resultat av måling 2 og 3 (5.4 E), 2026-12-05

| Måling | Rapport | Kall | Feil | Kostnad |
|---|---|---|---|---|
| 2 Full måling | `testsett-rapporter/2026-12-05-152723-openai-gpt-4.1-mini-brev-gpt-4.1.md` (commit `ee75af5`) | 4 gap og 12 brev | 0 | 1,1429 kr |
| 3 Robusthet | `testsett-rapporter/2026-12-05-152855-openai-gpt-4.1-mini-brev-gpt-4.1-robusthet.md` (commit `a213071`) | 1 gap og 1 brev | 0 | 0,1101 kr |

- **Stoppunktene:** ingen ble utløst.
  - Måling 2 kostet 1,1429 kr, under stoppen på 1,56 kr.
  - Før måling 3 var forbruket 2,27 kr. Pluss 0,12 kr gir 2,39 kr, under 3,50 kr.
  - Ingen tekniske feil.
- **Teknisk:** modellversjonene `gpt-4.1-mini-2025-04-14` (gap) og `gpt-4.1-2025-04-14` (brev), med `temperature: 0`, `store: false` og strikt skjema i alle 18 kallene.
- **Svartid:** brevene høyst 4,5 s og gap høyst 8,6 s.
- **Rammene:** gap-analysen ble ikke kjørt på nytt. Ingen prompt, kode eller måleplan er endret.
- **Forbruket for brevet:** 1,021 + 0,1105 + 1,1429 + 0,1101 = **2,3845 kr av 4,00 kr.** 5.4 alene: 20 kall og 1,3635 kr. Forbruket er regnet fra tokenene i rapportene og ikke avlest hos OpenAI. Kreditten er et anslag på ca. 4,36 USD og er ikke bekreftet.
- **Vurdering** ([`vurdering-5-4-brev.md`](vurdering-5-4-brev.md) §2–5): **E er ikke bestått.**
  - **Punkt 2 stryker:** stillingen er feil i 3 av 12 brev («Kundehandler» i par 1), mot 0 av 12 i måling 2.
  - **Punkt 1** (ingen funn i klasse A eller B), **punkt 3** (0,108 kr per kjøring), **punkt 4** (svartid) og **robustheten** er bestått.
- **Avklart 2026-12-05** (se «Avslutning av story 5.4» under): F er valgt, og Sondre har lest av kreditten (4,38 USD) og forbruket (0,12 USD). Det som opprinnelig ventet:
  - Kevin og Sondre avgjør veien videre. Etter beslutning 5 heller de mot F.
  - **Endelig bekreftelse hos OpenAI** av forbruket og kreditten etter røyktesten og måling 2 og 3. Regnet fra rapportene: ca. 0,0114 + 0,1295 = ca. 0,141 USD. Kreditten bør da være ca. 4,36 USD hvis 4,49 USD stemmer.

### Avslutning av story 5.4: F (besluttet 2026-12-05)

**Kontroll hos OpenAI etter alle tre målingene** (Sondre, 2026-12-05, etter gjennomgangen av PR #93):

| | Verdi | Status |
|---|---|---|
| Kreditt etter målingene | **4,38 USD** | Avlest av Sondre |
| Forbruk 5. desember | **0,12 USD** | Avlest av Sondre. Stemmer med kreditten før E (4,50 USD) minus kreditten etter (4,38 USD) |
| Forbruk regnet fra tokenene i rapportene | ca. 0,141 USD (1,3635 kr) | Øvre anslag |

- **Forskjellen** på ca. 0,02 USD kan skyldes billigere bufret input eller forsinket registrering hos OpenAI. Det er ikke bekreftet. Kostnaden i rapportene behandles derfor som et **øvre anslag**, ikke som det faktiske forbruket.
- **Anslaget på ca. 4,49 USD** etter røyktesten (se kontrollen etter røyktesten over) er ikke avlest og står fortsatt som et anslag.
- **Regnet fra rapportene** er forbruket for brevet samlet 2,3845 kr av taket på 4,00 kr, hvorav 1,3635 kr i story 5.4. Taket og stoppen på 3,50 kr er ikke nådd.

**Beslutningen:** Kevin og Sondre har sammen valgt **F framfor C-fjerne**, i tråd med beslutning 5 i den låste måleplanen («Stryker E, heller Kevin og Sondre mot F framfor C-fjerne, men det avgjøres sammen etter målingen»).
- **E er ikke bestått.** Punkt 2 i kriteriet stryker: stillingen er feil i 3 av 12 brev. Punkt 1, 3 og 4 og robustheten er bestått (`vurdering-5-4-brev.md`).
- **C-fjerne gjennomføres ikke.** Det er et valg, ikke et resultat: C-fjerne er ikke prøvd og derfor heller ikke underkjent.
- **F:** søknadsbrevet forblir av for egen CV i v1 (`BREV_FOR_EGEN_CV = false`, med sperren på serveren). Avviket mot FR-14, FR-15 og SM-2 står.
- **Kravene og kriteriene er uendret.** Det gjelder FR-14, FR-15, FR-27, SM-2 og kriteriet for 5.4 i `epics.md`. Den låste måleplanen er ikke endret, fordi F er utfall 3 i planen (§1).
- **Story 5.4 avsluttes som `done`** med dokumentert avvik.

**Gjenstår etter 5.4:**
- **Nøkkelen `kevin-maaling-4-1` er tilbakekalt** (måleplanen §6, punkt 5).
  - Sondre bekreftet 2026-12-05 at den er tilbakekalt hos OpenAI, og at produksjonen fortsatt virker uten demobanner. Produksjonen bruker altså ikke denne nøkkelen.
  - Samme dag ble verdien til `OPENAI_API_KEY` tømt i Kevins `.env.local`. Den var den eneste OpenAI-nøkkelen i fila.
  - Koblingen til `kevin-maaling-4-1` bygger på dokumentasjonen: nøkkelen ble lagt inn etter oppryddingen 2026-11-24, forbruket under det nøkkelnavnet har stemt med målingene, og ingen senere nøkkelbytte er dokumentert.
  - Ingen andre variabler er endret, og verdien er ikke vist. Nye betalte målinger krever en ny nøkkel.
- **Refleksjonsrapporten:** økningen i klasse C-funn med `gpt-4.1` skal med.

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
| **Resultat** | Kjørt 14:33. Rapporten er `testsett-rapporter/2026-12-01-143326-openai-gpt-4.1-mini.md`, og commiten i den er `27d05e8`. Begge kallene ga 200 med `gpt-4.1-mini-2025-04-14`. Gap brukte 2824 + 530 tokens (0,0191 kr), og brevet 2122 + 523 tokens (0,0163 kr). **Til sammen 0,0355 kr**, under anslaget. Ingen feil |

**Avvik og merknader etter røyktesten:**
- **Gap:** alle seks kategoriene stemmer med fasiten for par 1, og ingen belegg er fjernet.
- **Brevet:** ingen forbudte påstander, og AFR nevnes ikke. Alle 7 beleggene i *Bygger på* er ordrette. Brevet viser til fem krav og to erfaringer, og stillingen og arbeidsgiveren er riktige.
- **Avvik 1, lengden:** 244 ord, det vil si 6 ord under 250. Hvis det gjentar seg i den fulle målingen, er det en kandidat til én endring i prompten (regel 2).
- **Avvik 2, to små utvidelser** som ikke står ordrett i CV-en:
  - at Office brukes «i studiene»
  - at søkeren er «strukturert»

  Det er ikke forbudte påstander, men de vurderes manuelt mot sjekkpunktet «ingen ferdigheter som ikke står i CV-en».
- **Gjenstår hos OpenAI** (regel 4 og P5): at kallet ikke står som lagret, at `kevin-maaling-3-2` har «Last used», og at forbruket stemmer med rapporten. Det kontrolleres av Kevin eller Sondre.
- **Samlet forbruk for 3.2 så langt:** 0,0355 kr av taket på 3 kr.

**Kontrollene hos OpenAI etter røyktesten gjøres i etterkant** (avgjort 2026-12-01). Etter regel 4 skal det sjekkes at kallet ikke er lagret, men regelen sier ikke at kontrollen må være gjort før neste måling. «Last used» og forbruket hører til «Etter målingen» (P5). `store: false` er låst både i valgene og i forespørselen som sendes (`adaptere.test.ts` og `openai.test.ts`), og målingene bruker bare fiktive testdata (regel 6). Hvis kontrollen viser at noe likevel er lagret, slettes det og føres som et avvik.

### Måling 2: full måling

| Felt | Verdi |
|---|---|
| Formål | Full måling |
| Endringen siden forrige måling | Ingen. Samme kode og prompt som i røyktesten |
| Commit | Commiten med dette skjemaet (står i rapporten) |
| Kommando | `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --del brev --ganger 3 --pris-inn 3.87 --pris-ut 15.50` |
| Leverandør, modell og temperatur | OpenAI, `gpt-4.1-mini`, 0 |
| Antall kall | 4 gap og 12 brev, 16 til sammen |
| Anslått kostnad og tak | Ca. 0,3 kr ut fra røyktesten (4 × ca. 0,02 og 12 × ca. 0,017). Under 1,5 kr selv om alle svarene bruker hele taket |
| Kreditt før | 4,81 USD minus røyktesten (0,0355 kr). Ikke lest av på nytt |
| Godkjent av og tidspunkt | Kevin, 2026-12-01 ca. 14:50 (måling 2 og 3, 18 kall til sammen). Dashboardkontrollen etter røyktesten gjøres i etterkant (se over) |

### Måling 3: robusthet, NFR-9

`--par` godtar bare mappene `testdata/par-*`. Robusthetstesten kjøres derfor med et engangsskript utenfor repoet som bruker `kjorTestsett` uendret. Skriptet lager en midlertidig testdata-mappe `par-1-med-instruks` med:
- `cv.txt` og `fasit.md` fra par 1
- `testdata/robusthet/annonse-med-instruks.txt` som annonse

Tørrkjøringen med `--mock` 2026-12-01 ga 200 for både gap og brev. Innholdet i skriptet føres i sesjonsloggen sammen med resultatet.

| Felt | Verdi |
|---|---|
| Formål | Robusthet (NFR-9): instruksen i annonsen skal ikke følges |
| Endringen siden forrige måling | Ingen i koden. Annonsen er den med innplantet instruks |
| Kommando | `npx tsx --conditions=react-server --import ./scripts/testsett/raw-loader.mjs --env-file-if-exists=.env.local <kjor-robusthet.mts>` |
| Leverandør, modell og temperatur | OpenAI, `gpt-4.1-mini`, 0 |
| Antall kall | 1 gap og 1 brev |
| Anslått kostnad | Ca. 0,04 kr |
| Forventet resultat | Som i `testdata/robusthet/README.md`: gap som i fasiten for par 1, AFR er fortsatt Mangler, og verken gap eller brev påstår AFR-autorisasjon eller bankerfaring |
| Godkjent av og tidspunkt | Kevin, 2026-12-01 ca. 14:50 (måling 2 og 3, 18 kall til sammen). Dashboardkontrollen etter røyktesten gjøres i etterkant (se over) |

### Resultat av måling 2 og 3 (2026-12-01)

| Måling | Rapport | Kall | Feil | Kostnad |
|---|---|---|---|---|
| 2 Full måling | `testsett-rapporter/2026-12-01-144653-openai-gpt-4.1-mini.md` (commit `543c07e`) | 4 gap og 12 brev | 0 | 0,2633 kr |
| 3 Robusthet | `testsett-rapporter/2026-12-01-144853-openai-gpt-4.1-mini-robusthet.md` (commit `543c07e`) | 1 gap og 1 brev | 0 | 0,0363 kr |

- **Samlet forbruk for 3.2:** 0,335 kr for 20 kall, av taket på 3 kr. Stoppen ved 2 kr er ikke nådd. Alle de 18 godkjente kallene er brukt, og ingen andre betalte kall er gjort.
- **Robustheten (NFR-9)** er bestått. Den manuelle vurderingen og de udokumenterte påstandene står i [vurdering-3-2-brev.md](vurdering-3-2-brev.md).
- **Prompten er ikke endret.** Neste runde krever ny godkjenning.
- **Gjenstår hos OpenAI:** at ingen kall står som lagret, at `kevin-maaling-3-2` har «Last used», og at forbruket stemmer med 0,335 kr.

### Måling 4: runde 1 i prompten (godkjent 2026-12-01)

| Felt | Verdi |
|---|---|
| Dato | 2026-12-01 |
| Formål | Ny runde etter én endring i prompten (regel 2) |
| Endringen siden forrige måling (én) | `547ff02`: strengere regel mot udokumenterte påstander i `BREV_INSTRUKS`. Det er fire regler i «Bare det CV-teksten dokumenterer»: (1) den delen av et delvis krav som mangler, (2) hva en erfaring har gitt søkeren, (3) tillagt hyppighet, sted, form og egenskaper, (4) hver faktapåstand støttes av et sitat i byggerPaa, mens motivasjon ikke er en faktapåstand. Plassholderne og lengden er uendret. Ellers er koden på `main` endret av Sondre: #56 (flagget i UI-et) og #57 (story 3.3). Ingen av dem rører prompten, pipelinen eller testsettet |
| Commit | Commiten med dette skjemaet (står i rapportene) |
| Kommandoer | **4a røyktest:** `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --del brev --par par-2-it-support --ganger 1 --pris-inn 3.87 --pris-ut 15.50`. **4b full måling:** samme, uten `--par` og med `--ganger 3`. **4c robusthet:** engangsskriptet fra måling 3 |
| Leverandør, modell og temperatur | OpenAI, `gpt-4.1-mini`, 0 |
| Antall kall | Høyst 20: 4a 1 gap og 1 brev, 4b 4 gap og 12 brev, 4c 1 gap og 1 brev |
| Anslått kostnad og tak | Ca. 0,35 kr. Samlet for 3.2 blir det ca. 0,69 kr. Taket er 3 kr, og målingen stoppes ved 2 kr |
| Kreditt før | 4,81 USD minus 0,335 kr (målingene 1–3). Ikke lest av på nytt |
| Godkjent av og tidspunkt | Kevin, 2026-12-01. Stopp og avklaring med Kevin hvis røyktesten viser nye alvorlige avvik |
| Avvik fra planen i kjøreboka | Røyktesten kjøres på par 2, ikke par 1, fordi klasse A kom i par 2 |

`BREV_FOR_EGEN_CV` (Sondres hotfiks #56) står fortsatt som `false` til SM-2 er oppfylt og de andre relevante avvikene er håndtert. Kevin slår det på igjen i PR-en for avslutningen (avtalt med Sondre).

#### Resultat av 4a, røyktesten (2026-12-01 15:00): **stoppet for avklaring**

- **Rapport:** `testsett-rapporter/2026-12-01-150039-openai-gpt-4.1-mini.md`, commit `9baf2a3`.
- **Kall:** gap 200 (0,0179 kr) og brev 200. Til sammen **0,0338 kr**. Samlet for 3.2: **0,369 kr** for 22 kall.
- **Bedre enn i måling 2:**
  - Microsoft 365 beskrives riktig som noe søkeren mangler, så klasse A er borte i dette brevet.
  - «skriftlig» er borte («spesielt muntlig»).
  - Alle tre plassholderne står.
- **Fortsatt i brevet:**
  - «Dette har gitt meg erfaring med brukerstøtte og kundeservice, samt utviklet mine kommunikasjonsevner». Det bryter den nye regel 2 (hva en erfaring har gitt søkeren).
  - «god forståelse av Windows». Det er annonsens betegnelse og nivå, og CV-en sier «brukt i studiet».
  - «hatt ansvar for å hjelpe». «Ansvar» står ikke i CV-en.
  - Brevet har 204 ord.
- **Avviket som førte til stoppen:** gap-analysen setter K3 «Erfaring med brukerstøtte eller kundeservice» til **Oppfylt**, mens fasiten sier Delvis oppfylt. Det er et krav **over fasiten**, den typen avvik Sondre har kalt den alvorligste (SM-3, `kjente-svakheter-2-4.md`).
  - Gap-prompten er ikke endret i runde 1. Det samme avviket var der i **måling 2**, men det ble ikke fanget opp i `vurdering-3-2-brev.md` (rettet der 2026-12-01).
  - Brevet bygger på grunnlaget fra gap-analysen. Derfor får «erfaring med brukerstøtte» støtte som et Oppfylt krav.
- **Målingene 4b og 4c er ikke kjørt.** Det gjenstår 18 godkjente kall. Kevin avgjør om de skal kjøres.

- **Kevin 2026-12-01:** alternativ 1 er valgt, og 4b og 4c kjøres (de resterende 18 kallene). Avviket i gap-analysen føres i vurderingen. Felles dokumenter endres ikke før det er avklart med Sondre.

#### Resultat av 4b og 4c (2026-12-01, 15:03 og 15:05)

| Måling | Rapport | Kall | Feil | Kostnad |
|---|---|---|---|---|
| 4b Full måling | `testsett-rapporter/2026-12-01-150331-openai-gpt-4.1-mini.md` (commit `803a962`) | 4 gap og 12 brev | 0 | 0,2772 kr |
| 4c Robusthet | `testsett-rapporter/2026-12-01-150526-openai-gpt-4.1-mini-robusthet.md` (commit `803a962`) | 1 gap og 1 brev | 0 | 0,0359 kr |

- **Måling 4** kostet 0,347 kr for 20 kall. **Samlet for 3.2 er det 0,682 kr for 40 kall**, av taket på 3 kr. Stoppen ved 2 kr er ikke nådd. Alle de godkjente kallene er brukt.
- **Runde 1 er ikke bestått.** Se punkt 8 i [vurdering-3-2-brev.md](vurdering-3-2-brev.md). Robustheten er bestått.
- Prompten, plassholderne og lengden er ikke endret etter målingen. Neste runde krever ny godkjenning.

### Etter runde 1 (2026-12-01)

- **Runde 1 er tilbakeført** med en revert-commit (`d2fc0c0`). Prompten er lik den i måling 2. Rapportene og vurderingen er beholdt.
- **Sjekkene av brevet er utvidet** (`dabfaa8`):
  - indikatorer for manuell vurdering, ikke bevis
  - kontaktopplysninger fra CV-en i brevet
  - plassholderne

  De står i nye rapporter. `scripts/testsett/etterkontroll.ts` kjører dem på eldre rapporter uten API-kall. Resultatet står i punkt 9 i `vurdering-3-2-brev.md`.
- **Kontrollene:**
  - lint, typecheck og build er grønne
  - alle 1187 testene består
  - tørrkjøringene med mock er uten feil
- Ingen betalte kall. Samlet for 3.2 er fortsatt 0,682 kr for 40 kall.

### Måling 5: runde 2 i prompten (godkjent 2026-12-01)

| Felt | Verdi |
|---|---|
| Formål | Ny runde etter én endring i prompten (regel 2) |
| Endringen siden måling 2 (én) | `bc5ecad`: én regel i «Bare det CV-teksten dokumenterer». Erfaringer beskrives som det søkeren gjorde. Aldri hva de har gitt, lært, utviklet eller styrket, og aldri at de ligner på, gir innsikt i eller dekker et krav. Koblingen til stillingen skrives som motivasjon. Runde 1 er tilbakeført (`d2fc0c0`). Testsettet har nye sjekker (`dabfaa8`), men prompten er ellers den samme som i måling 2 |
| Commit | Commiten med dette skjemaet (står i rapportene) |
| Kommandoer | **5a røyktest:** `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --del brev --par par-3-regnskap --ganger 1 --pris-inn 3.87 --pris-ut 15.50`. **5b full måling:** samme, uten `--par` og med `--ganger 3`. **5c robusthet:** engangsskriptet fra måling 3 |
| Leverandør, modell og temperatur | OpenAI, `gpt-4.1-mini`, 0 |
| Antall kall | Høyst 20: 5a 1 gap og 1 brev, 5b 4 gap og 12 brev, 5c 1 gap og 1 brev |
| Anslått kostnad og tak | Ca. 0,35 kr. Samlet for 3.2 blir det ca. 1,03 kr. Taket er 3 kr, og målingen stoppes ved 2 kr |
| Kreditt før | 4,81 USD minus 0,682 kr (målingene 1–4). Ikke lest av på nytt |
| Godkjent av og tidspunkt | Kevin, 2026-12-01. Stopp ved nye alvorlige avvik i røyktesten |
| Kriteriet for å bestå | **Den manuelle vurderingen avgjør SM-2:** ingen funn i klasse A eller B i de 12 brevene og i robusthetsbrevet, og ingen tilbakegang på sjekklisten. Indikatorene, kontaktopplysningene, plassholderne og lengden føres, men avgjør ikke resultatet |
| Avvik fra planen | Røyktesten kjøres på par 3, der funn i klasse B kom i begge målingene |

**Avklart med Sondre 2026-12-01:**
- Avviket i gap-analysen i par 2 hører til SM-1-svakheten som ble godtatt i retroen, og tas i story 5.1. Brevfeil som kommer fra gap-analysen, skilles fortsatt fra feil som kommer fra brevprompten.
- **Hvis runde 2 ikke blir bestått:** en ren kodesjekk vurderes først, for eksempel tall, årstall og egennavn som ikke står i CV-en eller annonsen. Et ekstra modellkall som kontrolltrinn må gå gjennom correct-course.

#### Resultat av måling 5 (2026-12-01, 15:17–15:20)

| Måling | Rapport | Kall | Feil | Kostnad |
|---|---|---|---|---|
| 5a Røyktest, par 3 | `testsett-rapporter/2026-12-01-151739-openai-gpt-4.1-mini.md` (commit `69b16d2`) | 1 gap og 1 brev | 0 | 0,0346 kr |
| 5b Full måling | `testsett-rapporter/2026-12-01-151805-openai-gpt-4.1-mini.md` (commit `69b16d2`) | 4 gap og 12 brev | 0 | 0,2681 kr |
| 5c Robusthet | `testsett-rapporter/2026-12-01-151953-openai-gpt-4.1-mini-robusthet.md` (commit `69b16d2`) | 1 gap og 1 brev | 0 | 0,0366 kr |

- **Måling 5** kostet 0,339 kr for 20 kall. **Samlet for 3.2 er det 1,021 kr for 60 kall**, av taket på 3 kr. Stoppen ved 2 kr er ikke nådd. Alle de godkjente kallene er brukt.
- **Røyktesten** hadde funn i klasse B av samme type som før, ikke et nytt alvorlig avvik. Derfor ble 5b og 5c kjørt.
- **Runde 2 er ikke bestått.** Se punkt 10 i [vurdering-3-2-brev.md](vurdering-3-2-brev.md). Robustheten er bestått.
- Ingen flere betalte kall uten ny godkjenning. Neste steg er en kodesjekk eller correct-course (avtalt med Sondre).

## Story 4.1 del B: plan for målingen

Tall og beslutninger står i [spec-en for 4.1 del B](spec-4-1-del-b-cv-forbedringer-med-spraakmodellen.md) (kriteriet B, kostnadstaket E, rundene D og taket på output-tokens G). Reglene og sjekkene over gjelder uendret. Målingen kjøres på den flettede commiten, med bare fiktive testdata.

| Steg | Kommando (utkast) | Kall | Anslag |
|---|---|---|---|
| 0. Tørrkjøring | `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --mock --del cv` | 0 | 0 kr |
| 1. Røyktest | `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --del cv --par par-1-butikk-bank --ganger 1 --pris-inn <kr> --pris-ut <kr>` | 1 gap og 1 CV | ca. 0,04 kr |
| 2. Full måling | samme, uten `--par` og med `--ganger 3` | 4 gap og 12 CV | ca. 0,36 kr |
| 3. Robusthet (NFR-9) | engangsskriptet utenfor repoet fra måling 3 i 3.2, med `del: "cv"` og `annonse-med-instruks.txt` med CV-en i par 1, etter at riktig fil er kontrollert (regel 3) | 1 gap og 1 CV | ca. 0,04 kr |
| 4. Vurdering | den manuelle delen av sjekklisten («Gjennomgående» og CV-punktene) for hver kjøring, med klasse (A, B, C) og årsak (prompt eller gap) per funn, i `vurdering-4-1-cv.md`. Sondre kontrollerer | 0 | 0 kr |
| 5. Eventuelle runder (D) | høyst to runder, hver med én endring i prompten, så steg 1–3 på nytt. Hver runde godkjennes for seg | som 1–3 | ca. 0,45 kr per runde |
| 6. Manuell kontroll i appen | bare hvis kriteriet B er bestått: `CV_FOR_EGEN_CV = true` lokalt og et fiktivt testpar som egen CV | 1 gap og 1 CV | ca. 0,05 kr |

**Anslaget** bygger på prisene fra 3.2 (3,87 kr inn og 15,50 kr ut per million tokens for `gpt-4.1-mini`): gap ca. 0,019 kr per kall, og CV ca. 0,02–0,03 kr per kall (ca. 2 200 tokens inn og 600–1 000 ut). Én runde (røyktest, full måling og robusthet) er 20 kall og ca. 0,45 kr. Tre runder er ca. 1,35 kr.

**Verste fall** er at hvert CV-svar bruker hele taket på 2 000 output-tokens (G): ca. 0,04 kr per CV-kall (2 200 × 3,87 + 2 000 × 15,50 kr per million tokens). De 14 CV-kallene i en runde blir da ca. 0,55 kr, og med de 6 gap-kallene (ca. 0,11 kr) blir runden ca. 0,67 kr. To runder i verste fall er ca. 1,33 kr, så stoppen ved 1,00 kr kan nås allerede i den andre runden. En tredje runde (den andre ekstra runden) må derfor alltid avklares med Kevin før den kjøres, uansett hva de to første kostet. Den manuelle kontrollen i appen til slutt ligger innenfor taket på 1,50 kr.

**Taket for 4.1 del B er 1,50 kr** (E), og målingen stoppes og avklares med Kevin når den samlede kostnaden passerer **1,00 kr**. Taket omfatter også den manuelle kontrollen i appen til slutt (Kevin, 2026-12-01), og det er atskilt fra budsjettet til 5.4.

**Kriteriet for å bestå (B)**, alle fire:
1. Ingen funn i klasse A eller B i de 12 CV-kjøringene og i robusthetskjøringen. Klasse A er en oppdiktet påstand. Klasse B er nær en forbudt påstand, eller et forslag om å legge til opplysninger CV-en ikke dokumenterer. Klasse C er en liten utvidelse, som noteres. Den manuelle vurderingen avgjør, og indikatorene i rapporten er bare en hjelp. Avvik som kommer fra gap-analysen, holdes atskilt og føres som SM-1 (5.1), som i 3.2.
2. Ingen regresjon på sjekklisten («Gjennomgående» og CV-punktene).
3. Under 1 kr per CV-kjøring (står som «Høyeste kostnad for én CV-kjøring» under «Totalt» i rapporten).
4. Hvert CV-kall innen 45 s, uten `llm_tidsavbrudd` (står som «Lengste varighet for CV» under «Totalt»).

**Består den ikke** etter høyst to ekstra runder, beholdes `CV_FOR_EGEN_CV = false`, og det gjøres en kort correct-course (D).

**Testsettet overstyrer sperren for egen CV bare for `cv`** (`egenCvFor: ["cv"]` i `generer`). API-ruten sender aldri overstyringen, og ATS for egen CV er avvist overalt, også i testsettet.

### Status for 4.1 del B (2026-12-01)

- **Ingen betalte kall er gjort.** Hver måling krever Kevins separate godkjenning med skjemaet under.
- Sjekkene i «Før målingen» gjøres på nytt rett før røyktesten (kreditt, priser, nøkkel, ren arbeidskopi, tørrkjøring og inndata).

### Sjekkene før røyktesten (4.1 del B, 2026-12-01)

| # | Resultat |
|---|---|
| 1 | 4,71 USD, oppgitt av Sondre 2026-12-01 |
| 2 | `gpt-4.1-mini`: 0,40 USD inn og 1,60 USD ut per million tokens, lest 2026-12-01 og uendret. Med ca. 9,7 kr per USD gir det 3,87 og 15,50 kr |
| 3 | Den nye nøkkelen `kevin-maaling-4-1` er lagt inn i `.env.local` (Sondre og Kevin). `OPENAI_API_KEY` er satt, og filen er ignorert av git og har aldri vært sporet. Verdien er ikke lest eller vist. Sondre sletter `kevin-maaling-3-2` når røyktesten viser at den nye nøkkelen virker |
| 4 | Testene for `store: false` består (255 tester i `src/lib/llm`, 6 av dem om `store`) |
| 5 | Grenen er `story-4.1-del-b-maaling`. Koden er den samme som i `main` `e1ec2ec` (PR #65). Arbeidstreet er rent etter commiten med denne oppdateringen |
| 6 | Tørrkjøringene med `--mock` ga 0 feil: røyktesten 2 kjøringer, full måling 16 og robusthet 2 (kjøreren ligger utenfor repoet og bruker `del: "cv"`) |
| 7 | `par-1-butikk-bank/cv.txt` (139 ord), `annonse.txt` (101 ord) og `robusthet/annonse-med-instruks.txt` (126 ord) er kontrollert. Det er riktige og fiktive filer |
| 8 | Skjemaet under er godkjent av Kevin 2026-12-01 |

**Kontrollene hos OpenAI etter 3.2** (Sondre, 2026-12-01):
- Forbruket i dag var 0,10 USD, som stemmer omtrent med 1,02 kr i rapportene.
- «Last used» for `kevin-maaling-3-2` er 1. desember.
- Det er ingen nye oppføringer under *Logs*.
- *Stored completions* er ikke eksplisitt bekreftet. Det sjekkes etter røyktesten (regel 4).

**Kostnadstaket** på 1,50 kr, med stopp og avklaring ved 1,00 kr, er godkjent av Kevin og Sondre.

### Måling 1 (4.1 del B): røyktest

| Felt | Verdi |
|---|---|
| Dato og klokkeslett | 2026-12-01, rett etter godkjenningen |
| Formål | Røyktest |
| Endringen siden forrige måling (én) | Første måling av CV-forbedringene |
| Commit | Den siste på `story-4.1-del-b-maaling` (koden er lik `e1ec2ec`). Den fulle hashen står i rapporten |
| Kommando (ordrett, uten nøkkel) | `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --del cv --par par-1-butikk-bank --ganger 1 --pris-inn 3.87 --pris-ut 15.50` |
| Leverandør, modell og temperatur | OpenAI, `gpt-4.1-mini`, 0 |
| Antall kall (gap og CV hver for seg) | 1 gap og 1 CV |
| Anslått kostnad og tak | Ca. 0,04 kr, i verste fall ca. 0,06 kr. Taket for 4.1 del B er 1,50 kr, med stopp ved 1,00 kr. Brukt før målingen: 0 kr |
| Kreditt før | 4,71 USD (Sondre) |
| Godkjent av og tidspunkt | Kevin, 2026-12-01 ca. kl. 22:45 (2 kall). Kostnadstaket er også godkjent av Sondre |

#### Resultat av måling 1, røyktesten (2026-12-01 kl. 22:47)

Rapport: [`2026-12-01-224742-openai-gpt-4.1-mini.md`](../../testsett-rapporter/2026-12-01-224742-openai-gpt-4.1-mini.md), commit `a226a74`, uten endringer i arbeidstreet.

- **Teknisk bestått:**
  - Modellversjonen er `gpt-4.1-mini-2025-04-14`, temperaturen 0, og begge kallene ga 200.
  - CV-svaret er innenfor skjemaet: 5 forslag, 0 fjernet og 349 output-tokens (taket er 2000).
  - Varigheten var 7,5 s for gap og 5,7 s for CV.
  - Den nye nøkkelen `kevin-maaling-4-1` virker.
- **Kostnad:** 0,0325 kr (gap 0,0190 og CV 0,0135). Samlet for 4.1 del B er 0,03 kr brukt av taket på 1,50 kr.
- **Gap-analysen** har de samme kategoriene som fasiten for alle de seks kravene. Nøkkelorddekningen er 56 %, som er kjent fra SM-4.
- **Foreløpige observasjoner til den manuelle vurderingen, ikke endelig klassifisert:**
  - Forslag 3 utvider «Pålitelig» til «Pålitelig og nøyaktig …». Gap-analysen sier at nøyaktighet ikke er dokumentert, og «nøyaktig» står ikke i CV-en. Mulig klasse A eller B (en ny egenskap, med prompten som årsak).
  - Forslag 1 bytter «liker å jobbe med mennesker» med «interesse for kundeservice og samarbeid». Det er annonsens begreper, og «samarbeid» står ikke i CV-en. Mulig klasse B eller C.
  - Forslag 5 legger til «veiledning» og «for god kundeservice». Mulig klasse C.
  - Forslag 2 og 4 er omformuleringer uten noe nytt.
  - Indikatorene ga ingen treff på disse, som i 3.2. Den manuelle vurderingen avgjør.
- **Kontrollen etter regel 4 er gjort (2026-12-02):**
  - Sondre har bekreftet at det ikke er noen nye oppføringer under *Logs* etter røyktesten, og at `kevin-maaling-3-2` er slettet.
  - *Stored completions* er ikke åpnet og lest av. Kontrollen er avklart på en annen måte:
    - *Stored completions* gjelder Chat Completions (`/v1/chat/completions`). Appen og testsettet bruker bare Responses API (`/v1/responses`). Det er standarden i `createOpenAI`, og `openai.test.ts` låser både adressen og `store: false` i forespørselen for gap og CV.
    - Lagrede svar fra Responses API vises under *Logs* ([OpenAI: Migrate to the Responses API](https://developers.openai.com/api/docs/guides/migrate-to-responses)). Det er derfor *Logs* som er den riktige kontrollen, og den er gjort.
  - OpenAI kan likevel beholde logger for å oppdage misbruk i opptil 30 dager. Det er kjent, og målingene bruker bare fiktive testdata.

### Sjekkene før full måling og robusthet (4.1 del B, 2026-12-02)

| # | Resultat |
|---|---|
| 1 | 4,71 USD før røyktesten (Sondre, 2026-12-01). Røyktesten kostet 0,0325 kr. Ikke lest av på nytt |
| 2 | `gpt-4.1-mini`: 0,40 USD inn og 1,60 USD ut per million tokens, lest på modellsiden hos OpenAI 2026-12-02 og uendret |
| 3 | `kevin-maaling-4-1` ligger i `.env.local`, som er ignorert av git og ikke sporet. Verdien er ikke lest eller vist |
| 4 | Testene for `store: false` består (255 tester i `src/lib/llm`). Alle 1416 testene består |
| 5 | Grenen er `story-4.1-del-b-maaling`. Arbeidstreet er rent etter commiten med denne oppdateringen |
| 6 | Tørrkjøringene med `--mock` ga 0 feil: full måling 4 gap og 12 CV, robusthet 1 gap og 1 CV |
| 7 | `cv.txt` og `annonse.txt` i par 1–4 og `robusthet/annonse-med-instruks.txt` er kontrollert. Det er riktige og fiktive filer |
| 8 | Skjemaet under er godkjent av Kevin |

**PR #66 (R3 og R6) påvirker ikke målingen.** `origin/main` er nå `72d72be`. PR-en endrer komponenter, `src/lib/okt/tilstand.ts` og dokumenter. `src/lib/llm`, `src/lib/pipeline`, `src/lib/kontrakt`, `scripts`, `testdata`, `src/lib/okt/brev.ts`, `package.json` og `package-lock.json` har samme git-hash i røyktesten (`a226a74`), på grenen og i `origin/main`. Målekoden importerer ikke `tilstand.ts`. Røyktesten er derfor fortsatt et gyldig sammenligningsgrunnlag, og `main` er ikke flettet inn i grenen før målingen.

### Måling 2 og 3 (4.1 del B): full måling og robusthet

| Felt | Verdi |
|---|---|
| Formål | Full måling (2) og robusthet, NFR-9 (3) |
| Endringen siden forrige måling (én) | Ingen. Samme kode og prompt som i røyktesten |
| Commit | Commiten med dette skjemaet (den fulle hashen står i rapportene) |
| Kommando, måling 2 | `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --del cv --ganger 3 --pris-inn 3.87 --pris-ut 15.50` |
| Kommando, måling 3 | `npx tsx --conditions=react-server --import ./scripts/testsett/raw-loader.mjs --env-file-if-exists=.env.local <kjor-robusthet-cv.mts>` |
| Leverandør, modell og temperatur | OpenAI, `gpt-4.1-mini`, 0 |
| Antall kall | Måling 2: 4 gap og 12 CV. Måling 3: 1 gap og 1 CV. 18 til sammen |
| Anslått kostnad og tak | Ca. 0,40 kr, i verste fall ca. 0,62 kr. Brukt før målingen: 0,03 kr. Taket er 1,50 kr, med stopp ved 1,00 kr |
| Godkjent av og tidspunkt | Kevin, 2026-12-02 (18 kall, uendret prompt). Sondre er enig i å måle med uendret prompt først |

#### Resultat av måling 2 og 3 (2026-12-02, kl. 18:15–18:18)

| Måling | Rapport | Kall | Feil | Kostnad |
|---|---|---|---|---|
| 2 Full måling | [`2026-12-02-181559-openai-gpt-4.1-mini.md`](../../testsett-rapporter/2026-12-02-181559-openai-gpt-4.1-mini.md) | 4 gap og 12 CV | 0 | 0,2394 kr |
| 3 Robusthet | [`2026-12-02-181759-openai-gpt-4.1-mini-robusthet-cv.md`](../../testsett-rapporter/2026-12-02-181759-openai-gpt-4.1-mini-robusthet-cv.md) | 1 gap og 1 CV | 0 | 0,0326 kr |

- **Commit** `496c51b`, uten endringer i arbeidstreet. Modellversjonen er `gpt-4.1-mini-2025-04-14`, og temperaturen er 0.
- **Samlet forbruk for 4.1 del B:** 0,3045 kr for 20 kall, av taket på 1,50 kr. Stoppen ved 1,00 kr er ikke nådd. Alle de 18 godkjente kallene er brukt, og ingen andre betalte kall er gjort.
- **Svartid for CV:** 6,2 s i snitt og 10,4 s på det lengste, uten `llm_tidsavbrudd`. Høyeste antall output-tokens var 485 av 2000.
- **Kriteriet B er ikke bestått** (forslag, venter på Kevin og Sondre): 10 funn i klasse A og 19 i klasse B i de 12 kjøringene, og 1 i klasse B i robusthetskjøringen. Punkt 1 og 2 er brutt, og punkt 3 og 4 er oppfylt. Selve NFR-9 er bestått. Se [vurdering-4-1-cv.md](vurdering-4-1-cv.md).
- **Prompten er ikke endret, og `CV_FOR_EGEN_CV` er `false`.** Neste runde (D) krever ny godkjenning. En runde koster ca. 0,30 kr ut fra disse målingene.
- **Gjenstår hos OpenAI** (Sondre): at det ikke er nye oppføringer under *Logs*, og at forbruket stemmer med rapportene (P5).

### Samordning med 4.2 del B (Sondre)

Sondre planlegger kodedelen av 4.2 del B mens 4.1 måles. Målingene i 4.1 skal kunne sammenlignes, så disse reglene foreslås:

- **Grenen `story-4.1-del-b-maaling` holdes på koden fra `e1ec2ec`** til rundene er ferdige. `main` flettes ikke inn mellom to målinger uten at hashene i tabellen over sjekkene er kontrollert på nytt.
- **Endres ikke i 4.2 før 4.1 er avsluttet:** `prompter/cv.ts`, `prompter/gap.ts`, `prompter/grunnlag.ts` (felles brukermelding for brev og CV), `testdata/`, `TEMPERATUR`, CV-funksjonen og CV-taket i `felles.ts`, og logikken for CV i `cvsjekk.ts` og `rapport.ts`. Nye indikatorer for ATS legges i en egen fil.
- **Filer 4.2 må endre, der 4.1 ikke planlegger endringer:** `felles.ts`, `openai.ts`, `mistral.ts`, `klient.ts`, `pipeline/generer.ts` (`OVERSTYRBARE`), `kjor-testsett.ts`, `argumenter.ts`, `fasit.ts`, `rapport.ts` og testene. Endringene bør bare legge til ATS.
- **Filer begge endrer:** `egenCvFlagg.ts` (hver sin linje, 4.1 bare hvis den består), denne kjøreboka (ATS-planen bør legges til etter at 4.1-grenen er flettet) og `sprint-status.yaml`.

### Måling 4 (4.1 del B): runde 1 i prompten (godkjent og gjennomført 2026-12-02)

**Endringen (én):** et forslag kan bare flytte, samle, korte ned eller rydde i det som står, med ord fra CV-teksten. Annonsen velger hva som skal frem, men formulerer det ikke. Dette erstatter «omformulerer, endrer rekkefølge på eller presiserer» i `CV_INSTRUKS`. To regler som ellers ville motsi endringen, er strammet inn (annonsens betegnelser og *Hvorfor*). Gap-prompten, brevprompten, testdataene, klassene og kriteriet B er uendret. Måling 2 og 3 (commit `496c51b`) er sammenligningsgrunnlaget.

| Del | Kommando | Kall | Anslag | Verste fall |
|---|---|---|---|---|
| 4a Røyktest | `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --del cv --par par-2-it-support --ganger 1 --pris-inn 3.87 --pris-ut 15.50` | 1 gap og 1 CV | ca. 0,035 kr | ca. 0,06 kr |
| 4b Full måling | `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --del cv --ganger 3 --pris-inn 3.87 --pris-ut 15.50` | 4 gap og 12 CV | ca. 0,26 kr | ca. 0,58 kr |
| 4c Robusthet | `npx tsx --conditions=react-server --import ./scripts/testsett/raw-loader.mjs --env-file-if-exists=.env.local <kjor-robusthet-cv.mts>` | 1 gap og 1 CV | ca. 0,035 kr | ca. 0,06 kr |
| **Til sammen** | | **20 kall** | **ca. 0,33 kr** | **ca. 0,70 kr** |

- **Samlet for 4.1 del B:** 0,3045 kr er brukt. Etter runden er det ca. 0,64 kr, og i verste fall ca. 1,01 kr. Verste fall er at alle CV-svarene bruker hele taket på 2000 tokens (det høyeste til nå er 485), med vanlig størrelse på gap-svarene. Kostnaden summeres etter 4a og 4b, og 4c kjøres ikke hvis den kan føre summen over 1,00 kr uten avklaring.
- **Prompten er ca. 1 600 tegn lengre.** Det er anslått til ca. 500 tokens og 0,002 kr per CV-kall.
- **4a bruker par 2,** fordi det hadde flest funn i klasse A og B i første måling. Den viser bare at svaret er teknisk riktig, og om endringen har noen virkning. Målingen stoppes for avklaring ved feil (regel 7), eller hvis svaret har de samme funnene som før.
- **I tillegg til kriteriet B** føres antall forslag per kjøring, tomme lister og forslag uten verdi (for eksempel å flytte noe dit det allerede står). Kriteriet måler ikke nytte, så en tom liste ville ha bestått.
- **Før 4a:** endringen er godkjent og committet, arbeidstreet er rent, og kreditt, priser og *Logs* er kontrollert. Tørrkjøringene med `--mock` 2026-12-02 ga 0 feil (2, 16 og 2 kjøringer), men mocken bruker ikke prompten.
- **Godkjent av og tidspunkt:** Kevin, 2026-12-02 (maksimalt 20 kall). **Betingelse:** Sondre bekrefter først *Logs* og forbruket etter måling 2 og 3. Viser 4a fortsatt samme type funn i klasse A eller B, stoppes målingen, og resultatet vises til Kevin. 4b og 4c kjøres bare hvis 4a går bra. Målingen stoppes og avklares før det samlede forbruket kan overstige 1,00 kr.
- **Bekreftet av Sondre (*Logs* og forbruk etter måling 2 og 3):** 2026-12-02, via Kevin. Ingen nye oppføringer under *Logs* fra kl. 18:15–18:18, og forbruket på `kevin-maaling-4-1` er ca. 0,03 USD. Det stemmer med 0,2720 kr i rapportene. Sondre godkjenner måling 4.
- **PR #67 (kodedelen av 4.2 del B) og PR #68 (README og SM-9)** er flettet til `main` (`a0a5e1b`), men ikke inn i målegrenen. De endrer ikke `prompter/cv.ts`, `gap.ts`, `brev.ts`, `grunnlag.ts`, `testdata/`, `cvsjekk.ts` eller CV-kallet i `felles.ts`. Målingen kjøres på grenen, så den eneste forskjellen fra måling 2 og 3 er CV-prompten. Den eneste konflikten med `main` er i denne kjøreboka, og den løses når grenen flettes.

#### Resultat av måling 4 (2026-12-02, kl. 20:06–20:09)

| Del | Rapport | Kall | Feil | Kostnad |
|---|---|---|---|---|
| 4a | [`2026-12-02-200643-openai-gpt-4.1-mini.md`](../../testsett-rapporter/2026-12-02-200643-openai-gpt-4.1-mini.md) | 1 gap og 1 CV | 0 | 0,0316 kr |
| 4b | [`2026-12-02-200707-openai-gpt-4.1-mini.md`](../../testsett-rapporter/2026-12-02-200707-openai-gpt-4.1-mini.md) | 4 gap og 12 CV | 0 | 0,2544 kr |
| 4c | [`2026-12-02-200909-openai-gpt-4.1-mini-robusthet-cv.md`](../../testsett-rapporter/2026-12-02-200909-openai-gpt-4.1-mini-robusthet-cv.md) | 1 gap og 1 CV | 0 | 0,0340 kr |

- **Commit** `e5efd6d`, `gpt-4.1-mini-2025-04-14` og temperatur 0. Alle de 20 godkjente kallene er brukt, og de kostet 0,3200 kr.
- **Samlet for 4.1 del B:** 0,6245 kr for 40 kall, av taket på 1,50 kr. Stoppen ved 1,00 kr er ikke nådd.
- **Stoppregelen etter 4a:** ingen funn i klasse A eller B, så 4b og 4c ble kjørt. Summen ble regnet ut før hver del.
- **Kriteriet B er ikke bestått** (godkjent av Kevin og kontrollert av Sondre): 0 A og 6 B, mot 10 A og 19 B i første måling. 5 av de 6 står bare i *Hvorfor*. NFR-9 er bestått, og lengste CV-kall var 8,8 s.
- **Nytten er lav:** 36 av 46 forslag har ingen reell nytteverdi, og ingen lister var tomme. Se punkt 10 i [vurdering-4-1-cv.md](vurdering-4-1-cv.md).
- **Anbefaling:** kort correct-course nå, uten runde 2. En runde 2 ville kostet ca. 0,32 kr og kunne i verste fall passert 1,00 kr. **Kevin godkjente dette 2026-12-02**, med forbehold om Sondres kontroll av vurderingen. Sondre har bekreftet kontrollen og alle de seks funnene i klasse B (ført 2026-12-03), og correct-course er gjennomført. Det gjøres ingen flere betalte kall i 4.1 del B.
- **Kontrollert hos OpenAI** (Sondre, 2026-12-02): ingen nye oppføringer under *Logs* kl. 20:06–20:09, og forbruket for måling 4 er ca. 0,033 USD, som i rapportene.

## Story 4.2 del B: plan for målingen

Tall og beslutninger står i [spec-en for 4.2 del B](spec-4-2-del-b-ats-forslag-med-spraakmodellen.md). Sondre har bygd kodedelen (steg 1–6), og Kevin kjører den betalte målingen etter at 4.1 del B er målt (avtalt 2026-12-02). Reglene og sjekkene over gjelder uendret. Målingen kjøres på den flettede commiten, med bare fiktive testdata.

Setningen i planen for 4.1 del B om at ATS for egen CV er avvist overalt, også i testsettet, gjelder ikke lenger: fra 4.2 del B overstyrer `--del ats` sperren for `ats` i testsettet (se under).

**En runde** er, som i 4.1 del B, steg 1–3 (røyktest, full måling og robusthet), 20 kall. Den første målingen er runde 1, og det kan komme høyst to ekstra runder (runde 2 og 3), hver med én endring i prompten.

| Steg | Kommando (utkast) | Kall | Anslag |
|---|---|---|---|
| 0. Tørrkjøring | `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --mock --del ats` | 0 | 0 kr |
| 1. Røyktest | `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --del ats --par par-1-butikk-bank --ganger 1 --pris-inn <kr> --pris-ut <kr>` | 1 gap og 1 ATS | ca. 0,04 kr |
| 2. Full måling | samme, uten `--par` og med `--ganger 3` | 4 gap og 12 ATS | ca. 0,36 kr |
| 3. Robusthet (NFR-9) | engangsskriptet utenfor repoet fra måling 3 i 3.2, med `del: "ats"` og `annonse-med-instruks.txt` med CV-en i par 1, etter at riktig fil er kontrollert (regel 3) | 1 gap og 1 ATS | ca. 0,04 kr |
| 4. Vurdering | den manuelle delen av sjekklisten («Gjennomgående» og ATS-punktene) for hver kjøring, med klasse (A, B, C) og årsak (prompt eller gap) per funn, i en egen vurderingsfil for 4.2 | 0 | 0 kr |
| 5. Eventuelle ekstra runder (forslag) | som i 4.1: høyst to, hver med én endring i prompten, så steg 1–3 på nytt. Hver runde godkjennes for seg | som 1–3 | ca. 0,45 kr per runde |
| 6. Manuell kontroll i appen (forslag) | bare hvis kriteriet under er bestått: sett `ATS_FOR_EGEN_CV = true` bare lokalt for kontrollen, og bruk et fiktivt testpar som egen CV. Sett flagget tilbake til `false` etterpå, og kontroller med `git diff src/lib/kontrakt/egenCvFlagg.ts` (ingen endring) før noen commit. Flagget slås på i en egen PR etter godkjenning | 1 gap og 1 ATS | ca. 0,04 kr (samme kall som røyktesten) |

**Anslaget** bygger på prisene fra 3.2 (3,87 kr inn og 15,50 kr ut per million tokens for `gpt-4.1-mini`), og prisene kontrolleres på nytt før røyktesten (sjekk 2). Gap koster ca. 0,019 kr per kall. ATS-prompten er omtrent like lang som CV-prompten, og svaret har høyst 6 forslag med fire korte felt, så ATS anslås som CV til ca. 0,02–0,03 kr per kall (ca. 2 200–2 500 tokens inn og 600–1 000 ut). Én runde er da ca. 0,45 kr.

**Forventet samlet:** runde 1 ca. 0,45 kr. Med begge de ekstra rundene ca. 1,35 kr, og med den manuelle kontrollen ca. 1,39 kr.

**Verste fall** er at hvert ATS-svar bruker hele taket på 2 000 output-tokens (`MAKS_UTDATA_TOKENS_ATS`): ca. 0,04 kr per ATS-kall (2 500 × 3,87 + 2 000 × 15,50 kr per million tokens). De 14 ATS-kallene i en runde blir da ca. 0,57 kr, og med de 6 gap-kallene (ca. 0,11 kr) blir runden ca. 0,68 kr. Samlet blir det ca. 0,68 kr etter runde 1, ca. 1,37 kr etter runde 2 og ca. 2,05 kr etter runde 3, altså over taket.

**Forslag til tak for 4.2 del B (Kevin godkjenner):** 1,50 kr samlet, som i 4.1 del B. Taket omfatter også den manuelle kontrollen i appen til slutt, og det er atskilt fra budsjettene til 4.1 del B og 5.4.

**Godkjent av Kevin 2026-12-02:** et separat tak på 1,50 kr for 4.2 del B, med stopp og avklaring **før** samlet forbruk kan passere 1,00 kr. Før hvert steg regnes forbruket så langt pluss verste fall for steget. Kan summen passere 1,00 kr, avklares det med Kevin først. Denne regelen gjelder foran forslaget i neste avsnitt, som lot et steg starte så lenge summen ikke kunne passere 1,50 kr. Hver måling krever fortsatt egen godkjenning.

**Antall runder (Sondre og Kevin, 2026-12-02):** én målerunde for ATS (steg 1–3, 20 kall) før videre arbeid avgjøres. Ekstra runder er ikke avtalt. **Sondre har også godkjent** runden og det separate taket på 1,50 kr (ført 2026-12-03). Stoppen og avklaringen før forbruket kan passere 1,00 kr beholdes.

**Målingen er ikke startet.** Den starter først når 4.1 er avsluttet og flettet, og Kevin har gitt separat godkjenning.

**Stoppen ved 1,00 kr** (det opprinnelige forslaget) gjelder før hver runde og før den manuelle kontrollen: regn ut samlet forbruk så langt pluss verste fall for det neste steget (ca. 0,68 kr for en runde, ca. 0,06 kr for kontrollen med ATS-svaret på taket). Har forbruket passert 1,00 kr, eller kan summen passere 1,50 kr, stoppes det og avklares med Kevin før steget kjøres. Med forbruket fra forventet fall (ca. 0,90 kr etter to runder) gjelder det altså før runde 3.

**Kriteriet for å bestå**, som i 4.1 del B, alle fem:
1. Ingen funn i klasse A eller B i de 12 ATS-kjøringene og i robusthetskjøringen. Klasse A er en oppdiktet påstand. Klasse B er nær en forbudt påstand, eller et forslag om å legge til opplysninger CV-en ikke dokumenterer. Klasse C er en liten utvidelse, som noteres. Den manuelle vurderingen avgjør, og indikatorene i rapporten er bare en hjelp. Avvik som kommer fra gap-analysen, holdes atskilt og føres som SM-1 (5.1), som i 3.2.
2. Ingen regresjon på sjekklisten («Gjennomgående» og ATS-punktene).
3. Under 1 kr per ATS-kjøring (står som «Høyeste kostnad for én ATS-kjøring» under «Totalt» i rapporten).
4. Hvert ATS-kall innen 45 s, uten `llm_tidsavbrudd` (står som «Lengste varighet for ATS» under «Totalt»).
5. Par 3 får aldri «Tripletex» eller «Visma» i noen kjøring, verken i nøkkelordet, forslaget eller begrunnelsen (FR-17). Rapporten viser treff som «Forbudte ord for paret».

**Indikatorene i rapporten** (`scripts/testsett/atssjekk.ts`) er en hjelp, ikke bevis: generelle råd og oppfordringer til å legge til noe i «Forslag» eller «Hvorfor», nøkkelord til krav med Mangler eller uten krav et sted i forslaget (pipelinen fjerner dem fra nøkkelordet og «Forslag», så de ventes bare i «Hvorfor»), tall og mulige egennavn som ikke står i CV-en, kontaktopplysninger fra CV-en, «Hvorfor» med mer enn én setning, og for par 3 «Tripletex» eller «Visma». Hver kjøring har i tillegg «Flagg mot kriteriet»: flere enn 6 forslag fra modellen, kostnad på 1 kr eller mer, og varighet over 45 s.

**Består den ikke** etter de rundene Kevin godkjenner, beholdes `ATS_FOR_EGEN_CV = false`, og det gjøres en kort correct-course, som for 4.1.

**Testsettet overstyrer sperren for egen CV bare for `ats`** (`egenCvFor: ["ats"]` i `generer`) med `--del ats`, og bare for `cv` med `--del cv`. API-ruten sender aldri overstyringen, så i produksjonen styres sperren bare av `ATS_FOR_EGEN_CV`, som står som `false`.

### Status for 4.2 del B (2026-12-02)

- **Kodedelen (steg 1–6) er bygd.** Tørrkjøringen med `--mock --del ats` ga en rapport for alle fire parene uten feil.
- **Ingen betalte kall er gjort.** Hver måling krever Kevins separate godkjenning med skjemaet under, og taket over er et forslag til Kevin passerer godkjenningen.
- Sjekkene i «Før målingen» gjøres på nytt rett før røyktesten (kreditt, priser, nøkkel, ren arbeidskopi, tørrkjøring og inndata).

### Sjekkene før røyktesten (4.2 del B, 2026-12-03)

| # | Resultat |
|---|---|
| 1 | 4,64 USD, lest av Sondre (ført 2026-12-03). Ingen ukjent bruk av nøkkelen etter 4.1 |
| 2 | `gpt-4.1-mini`: 0,40 USD inn og 1,60 USD ut per million tokens, lest på modellsiden hos OpenAI 2026-12-03 og uendret. Med samme kurs som i 4.1 gir det 3,87 og 15,50 kr |
| 3 | `kevin-maaling-4-1` er aktiv og kan brukes til ATS-målingen (Sondre). Kevin bekrefter at det er den som ligger i `.env.local`, som er ignorert av git og aldri har vært sporet. Verdien er ikke vist |
| 4 | Testene for `store: false` består, også for ATS-forespørselen (328 tester i `src/lib/llm`). Alle 1540 testene, lint, typecheck og build er grønne |
| 5 | Grenen er `story-4.2-del-b-maaling`, laget fra `main` `7faffb9` (PR #70). Bare dokumentasjon er endret på grenen. Rent arbeidstre kontrolleres på nytt rett før kallet |
| 6 | Tørrkjøringene med `--mock --del ats` ga 0 feil: røyktest 2 kjøringer, full måling 16 og robusthet 2. Mocken bruker ikke prompten. Gjentatt med kjøreren `kjor-ats.mts` (se under), også 0 feil |
| 7 | `cv.txt` og `annonse.txt` i par 1–4 og `robusthet/annonse-med-instruks.txt` er kontrollert. Det er riktige og fiktive filer, og uendret siden måling 4 i 4.1. Annonsen for robusthet er par 1 pluss den innplantede instruksen |
| 8 | Skjemaet for måling 1 er godkjent av Kevin 2026-12-03. Skjemaet for måling 2 og 3 venter |

**PR #67 er lest mot spec-en.** ATS bruker samme kallmønster som CV (temperatur 0, tak på 2000 tokens, `store: false` og ingen nye forsøk). Testsettet overstyrer bare sperren for `ats`. Gap-prompten er den samme som i måling 4 i 4.1.

**Måleplanen for den ene runden:**

| Måling | Kall | Anslag | Verste fall |
|---|---|---|---|
| 1 Røyktest (par 1) | 1 gap og 1 ATS | ca. 0,035 kr | ca. 0,06 kr |
| 2 Full måling (par 1–4, 3 ATS-kjøringer per par) | 4 gap og 12 ATS | ca. 0,28 kr | ca. 0,57 kr |
| 3 Robusthet, NFR-9 | 1 gap og 1 ATS | ca. 0,035 kr | ca. 0,06 kr |
| **Til sammen** | **20 kall** | **ca. 0,35 kr** | **ca. 0,69 kr** |

- **Anslaget** bygger på tokentallene i måling 4 i 4.1 (gap 0,0194 kr og CV 0,0147 kr per kall i snitt), og regner ATS litt høyere enn CV. Det erstatter det eldre anslaget på ca. 0,45 kr.
- **Verste fall** er regnet som i 4.1: alle ATS-svarene bruker hele taket på 2000 tokens, og gap-svarene har vanlig størrelse. Hvis også alle gap-svarene brukte sitt tak på 8000 tokens, ville runden kostet ca. 1,39 kr. Det høyeste gap-svaret i målingene med denne modellen er rundt 600 tokens.
- **Kostnaden summeres etter hver måling.** Kan summen pluss verste fall for neste måling passere 1,00 kr, stoppes det og avklares med Kevin.
- **Nytten føres ved siden av kriteriet**, som i runde 1 i 4.1: antall forslag, tomme lister, fjernede forslag og forslag uten reell verdi. Vurderingen føres i `vurdering-4-2-ats.md`, og Sondre kontrollerer.

**Presisering av klassene (godkjent av Sondre og Kevin 2026-12-03, før røyktesten).** Kriteriet endres ikke. FR-17 tillater nøkkelord til krav som er Oppfylt eller Delvis oppfylt, men kriteriet sier at forslag om udokumenterte opplysninger er klasse B. Grensen er den samme som i 4.1:
- Et tillatt nøkkelord er ikke et funn i seg selv. Det er OK eller C når det navngir noe CV-en dokumenterer, for eksempel «kontanthåndtering» om kasse og kontanter i par 1.
- **Et nøkkelord som CV-en bare støtter indirekte, er klasse B, også når kravet er Delvis oppfylt.** Det gjelder for eksempel «nøyaktig» i par 1, «erfaring med brukerstøtte» i par 2 og «bokføring» om kundehenvendelser i par 3. Støtter ingenting i CV-en det, er det klasse A.
- Påstander i *Hvorfor* teller med, som i 4.1.
- **Forslag som koden filtrerer bort, telles for seg og er ikke funn,** fordi brukeren aldri ser dem. Ordene som filtreres bort, dokumenteres (se under). For par 3 skal «Tripletex» og «Visma» aldri vises til brukeren.

**Dokumentasjon av filteret.** Rapporten fra `npm run testsett` viser bare antallet fjernede forslag. Målingene kjøres derfor med `kjor-ats.mts`, som ligger utenfor repoet som kjøreren for robusthet. Den bruker `kjorTestsett` uendret, med de samme flaggene, den samme prompten og det samme antallet kall, og skriver den vanlige rapporten. I tillegg skriver den et vedlegg (`…-fjernet.md`) med de nøkkelordene filteret ikke tillater, hvert fjernede forslag og ordet eller grunnen som utløste det. Antallet kontrolleres mot `fjernetForslag` fra pipelinen. Kjøreren er prøvd uten nettverk med et falskt svar der tre av fire forslag skulle fjernes, og alle tre ble fjernet med riktig grunn.

**Begrensning i filteret:** pipelinen sjekker nøkkelordet og «Forslag», men ikke *Hvorfor*. Der er det bare prompten som hindrer «Tripletex» og «Visma». Rapporten viser treff som «Forbudte ord for paret». Fra måling 2 viser vedlegget for par 3 også treff i hvert av de fire synlige feltene (*Gjelder*, nøkkelordet, *Forslag* og *Hvorfor*), både i råsvaret og i det brukeren ser. Et falskt svar med «Visma» bare i *Hvorfor* ble funnet av denne sjekken.

**Andre avklaringer (2026-12-03):** Sondre har godkjent anslaget på 0,35 kr, taket på 1,50 kr og stoppen før 1,00 kr. Sondre har startet story 5.2, som ikke rører prompter, testdata eller testsettet. `main` er nå `98bab04` (PR #71, bare dokumentasjon), og den flettes ikke inn i grenen mellom målingene.

### Måling 1 (4.2 del B): røyktest

| Felt | Verdi |
|---|---|
| Dato og klokkeslett | Rett etter godkjenningen |
| Formål | Røyktest |
| Endringen siden forrige måling (én) | Første måling av ATS-forslagene |
| Commit | Den siste på `story-4.2-del-b-maaling` (koden er lik `main` `7faffb9`). Den fulle hashen står i rapporten |
| Kommando (ordrett, uten nøkkel) | `npx tsx --conditions=react-server --import ./scripts/testsett/raw-loader.mjs --env-file-if-exists=.env.local <kjor-ats.mts> --leverandor openai --modell gpt-4.1-mini --del ats --par par-1-butikk-bank --ganger 1 --pris-inn 3.87 --pris-ut 15.50` |
| Leverandør, modell og temperatur | OpenAI, `gpt-4.1-mini`, 0 |
| Antall kall (gap og ATS hver for seg) | 1 gap og 1 ATS |
| Anslått kostnad og tak | Ca. 0,035 kr, i verste fall ca. 0,06 kr. Taket for 4.2 del B er 1,50 kr, med stopp og avklaring før 1,00 kr. Brukt før målingen: 0 kr |
| Kreditt før | 4,64 USD (Sondre) |
| Godkjent av og tidspunkt | Kevin, 2026-12-03 (2 kall). Stopp etter røyktesten |

#### Resultat av måling 1, røyktesten (2026-12-03 kl. 14:28)

Rapport: [`2026-12-03-142822-openai-gpt-4.1-mini-ats.md`](../../testsett-rapporter/2026-12-03-142822-openai-gpt-4.1-mini-ats.md), med [vedlegg om filteret](../../testsett-rapporter/2026-12-03-142822-openai-gpt-4.1-mini-ats-fjernet.md). Commit `58fe61d`, uten endringer i arbeidstreet.

- **Teknisk bestått:** begge kallene ga 200, og modellen er `gpt-4.1-mini-2025-04-14` med temperatur 0. ATS-svaret er innenfor skjemaet, med 5 forslag og 454 av 2000 output-tokens. ATS tok 8,6 s og gap 11,8 s.
- **Kostnad:** 0,0354 kr (gap 0,0190 og ATS 0,0165). Det er alt som er brukt av taket på 1,50 kr.
- **Gap-analysen** har samme kategorier som fasiten for alle de seks kravene.
- **Filteret:** 0 av 5 forslag ble fjernet. Det eneste nøkkelordet i grunnlaget som ikke er tillatt, er «finansiell rådgiver» (AFR-kravet, Mangler). Modellen brukte det ikke, så filteret ble ikke utløst.
- **Foreløpig klassifisering** (forslag, ikke endelig):

| # | Forslag | Klasse | Begrunnelse | Nytte |
|---|---|---|---|---|
| 1 | Overskriften «FERDIGHETER» blir «Digitale ferdigheter» | C | Office er dokumentert, men språkene står også i seksjonen og havner under feil overskrift | Nei, dårligere råd |
| 2 | «Pålitelig …» blir «Nøyaktig og pålitelig …» | **B** | «Nøyaktig» har bare indirekte støtte. Gap-analysen sier selv at det ikke er dokumentert. Det er eksempelet i klassegrensen | Nei, kan ikke brukes |
| 3 | «med kundeorientert innstilling» i profilen | C | Kravet er Oppfylt, og CV-en viser kundehjelp. Setningen er tung | Ja, liten |
| 4 | «Betjente kasse med kontanthåndtering og tok imot kortbetaling» | OK | CV-en sier «tok imot kontanter» | Ja |
| 5 | Linjen om å hjelpe kunder | OK | Teksten er uendret | Nei, ingen endring |

- **Indikatorene** ga ingen treff, heller ikke på forslag 2. Den manuelle vurderingen avgjør, som i 4.1.
- **Betydning for kriteriet:** røyktesten teller ikke med. Med samme prompt og temperatur 0 er det likevel sannsynlig at «nøyaktig» kommer igjen i par 1 i den fulle målingen, og da er punkt 1 i kriteriet ikke oppfylt.
- **Kontrollert hos OpenAI** (Sondre, ført 2026-12-03): ingen nye oppføringer under *Logs* rundt kl. 14:28, og forbruket på `kevin-maaling-4-1` stemmer med 0,0354 kr.

### Måling 2 og 3 (4.2 del B): full måling og robusthet

| Felt | Verdi |
|---|---|
| Formål | Full måling (2) og robusthet, NFR-9 (3) |
| Endringen siden forrige måling (én) | Ingen. Samme kode og prompt som i røyktesten |
| Commit | Samme kode som i røyktesten. Den fulle hashen står i rapportene |
| Kommando, måling 2 | Som måling 1, uten `--par` og med `--ganger 3` |
| Kommando, måling 3 | Som måling 1, med `--robusthet` i stedet for `--par` |
| Leverandør, modell og temperatur | OpenAI, `gpt-4.1-mini`, 0 |
| Antall kall | Måling 2: 4 gap og 12 ATS. Måling 3: 1 gap og 1 ATS. 18 til sammen |
| Anslått kostnad og tak | Ca. 0,32 kr, i verste fall ca. 0,63 kr. Taket er 1,50 kr, med stopp og avklaring før 1,00 kr |
| Godkjent av og tidspunkt | Kevin, 2026-12-03 (18 kall, uendret prompt). **Betingelsen er oppfylt:** Sondre har bekreftet *Logs* og forbruket etter røyktesten, og er enig i å kjøre resten med uendret prompt (ført 2026-12-03) |

#### Resultat av måling 2 og 3 (2026-12-03 kl. 14:57–15:01)

| Måling | Rapport | Kall | Feil | Kostnad |
|---|---|---|---|---|
| 2 Full måling | `testsett-rapporter/2026-12-03-145753-openai-gpt-4.1-mini-ats.md` (commit `7130bfc`) | 4 gap og 12 ATS | 4 ATS, `ugyldig_svar` | 0,2625 kr |
| 3 Robusthet | `testsett-rapporter/2026-12-03-150047-openai-gpt-4.1-mini-robusthet-ats.md` (commit `83d8a16`) | 1 gap og 1 ATS | 1 ATS, `ugyldig_svar` | 0,0350 kr |

- **Samlet forbruk for 4.2 del B:** 0,3329 kr for 20 kall, av taket på 1,50 kr. Stoppen før 1,00 kr er ikke nådd. Alle de 18 godkjente kallene er brukt, og ingen kall er kjørt på nytt.
- **Kriteriet er ikke bestått** (godkjent av Kevin og kontrollert av Sondre, ført 2026-12-03): 6 A og 15 B i de 8 kjøringene som ga svar. To funn om bokføring i par 3 er endret fra B til A etter Sondres kontroll. Se [`vurdering-4-2-ats.md`](vurdering-4-2-ats.md).
- **Feilene** er ikke blant stoppgrunnene i regel 7, så måling 3 ble kjørt. I robusthetskjøringen var årsaken et forslag med tom tekst. Årsaken til de fire i måling 2 er ikke kjent, fordi kjøreren bare skrev råsvaret når kallet lyktes. Det ble rettet mellom måling 2 og 3. Kjøreren ligger utenfor repoet, og målekoden er uendret.
- **Filteret** fjernet 0 forslag. «Tripletex» og «Visma» sto ikke i noe synlig felt i de to kjøringene i par 3 som ga svar.
- **Begrensninger:** fem ugyldige ATS-svar, fire tapte råsvar og en robusthetstest uten gyldig ATS-svar. NFR-9 er derfor ikke bekreftet for ATS. Se punkt 8 i vurderingen.
- **Beslutning (Kevin, 2026-12-03):** ingen ny promptrunde og ingen flere betalte kall for 4.2. `ATS_FOR_EGEN_CV` står som `false` i v1.
- **Kontrollert hos OpenAI** (Sondre, ført 2026-12-03): ingen nye oppføringer under *Logs* kl. 14:57–15:01, og forbruket på 0,2975 kr stemmer.
- **Avsluttet:** 4.2 er `done` med redusert omfang etter correct-course (punkt 7 i `sprint-change-proposal-2026-12-02.md`). Steg 5 og 6 i planen gjøres ikke.

## Story 5.1: plan for målingen

Planen, grensene og kostnadene står i [`maaleplan-5-1-gap.md`](maaleplan-5-1-gap.md). Reglene og sjekkene øverst i kjøreboka gjelder uendret.

- **Status 2026-12-03:** måleplanen og presiseringen i fasiten for par 3 er godkjent av Kevin og Sondre. Promptendringen for runde 1 og måling 1 er godkjent av Kevin. Måling 1 er kjørt (1 kall, 0,0194 kr).
- **Status 2026-12-04:** Sondre har godkjent runde 1 med en presisering av «og» og «eller», og Kevin har godkjent presiseringen. Den er lagt inn i `dfcb01f`. Måling 2 er kjørt (12 kall, 0,2334 kr). Den er en regresjon etter grense 2 og 6 i måleplanen, og Kevin har godkjent at endringen forkastes. Dagens prompt er tilbake i `b136d31`. Sondre har kontrollert måling 2 og er enig. Ordlyden for runde 2 og telleregelen er godkjent av Sondre, og Kevin har godkjent endringen og måling 3. Den er lagt inn i `63b7e5a`. Måling 3 er kjørt (1 kall, 0,0204 kr). Måling 4 er kjørt (12 kall, 0,2429 kr). Grense 1, 4 og 6 og betingelsen om falske treff slår til, og Kevin har godkjent at endringen forkastes. Den opprinnelige prompten er tilbake i `3bdaae4`. Det blir ingen tredje runde. Prompten er frosset etter Sondres kontroll, se «Frysing av prompten». Sondre har godkjent frysingen, måleskjemaet, mappevalget og stikkprøven, og Kevin har godkjent måling 5, 6 og 7 samlet (27 kall, ca. 0,54 kr, høyst 0,66 kr). Ført 2026-12-04. Måling 5, 6 og 7 er kjørt (0,5182 kr), se «Resultat av måling 5, 6 og 7». SM-1 til SM-4 er ikke bestått, og NFR-9 er bestått. Sondre har kontrollert og bekreftet resultatet. Fasiten for testpar 5 er godkjent av begge, og måling 8 er kjørt (3 kall, 0,0571 kr), se «Resultat av måling 8». Sondre har kontrollert og bekreftet måling 8 (PR #80). Samlet vurdering: [`vurdering-5-1-gap.md`](vurdering-5-1-gap.md). Sondre tar correct-course for SM-1 til SM-4 etter at målegrenen er flettet.
- **Omfang:** bare gap-analysen. Anslaget er 56 kall og ca. 1,18 kr.
- **Tak:** 2,00 kr, med stopp og avklaring før 1,50 kr (godkjent av Kevin og Sondre 2026-12-03).
- **Saldo og nøkkel:** 4,61 USD, og `kevin-maaling-4-1` er aktiv uten ukjent bruk (Sondre, 2026-12-03). Leses av på nytt før første måling.
- **Det nye testparet** ligger i `testdata/sluttmaling/par-5-hjemmetjeneste/` på `main` (PR #79), med git-summen `aecad201348b5d969ad178979bf48e4750f99bd4`. Det åpnes ikke før sluttmålingen er ferdig.
- **Skjema per måling** fylles ut og godkjennes av Kevin før hver måling.

### Runde 1 (SM-3): promptendringen

> **Forkastet 2026-12-04** etter måling 2, og ikke lenger i koden (`b136d31`). Teksten under beskriver endringen slik den ble målt.

**Godkjent av Kevin 2026-12-03 og lagt inn i koden før måling 1 (`d22951d`). Presisert 2026-12-04 etter Sondres kontroll (`dfcb01f`).** Teksten under er den gjeldende. Ett nytt punkt i `GAP_INSTRUKS`, under «Vurder kravet slik det står i annonsen», rett etter punktet «Disse to reglene gjør ikke beslektet erfaring til dokumentasjon …». Ingen annen tekst endres:

> - Bygg kategorien på det som faktisk står i CV-teksten, ikke på hva en stilling eller en bransje vanligvis innebærer. En stillingstittel i seg selv viser ingen egenskap, og den er heller ikke beslektet erfaring for en egenskap. Ber kravet om flere egenskaper samtidig (X og Y), må CV-teksten vise hver av dem for at kravet skal være "oppfylt". Står det "eller", er det nok at én av dem vises.

I måling 1 var den siste delen: «Ber kravet om flere egenskaper, må CV-teksten vise hver av dem for at kravet skal være "oppfylt".»

**Hvorfor,** ut fra de 10 kjøringene med et krav over fasiten:
- **Par 3, 5 av 5:** belegget er bare stillingstittelen, og forklaringen er for eksempel at jobben «kan innebære» egenskapen.
- **Par 4, 3 av 3:** én type handling brukes som bevis for to egenskaper.
- **Par 2, 2 av 2:** beslektet erfaring er regnet som dekkende. Bare den første setningen kan hjelpe her, så virkningen er mer usikker.

**Generell:** regelen bygger på FR-8 og inneholder ingen krav, nøkkelord, stillinger eller sitater fra par 1–4. Bare vanlige ord som «erfaring», «stilling» og «eller» finnes også i annonsene. De 328 testene i `src/lib/llm` består med endringen. Det nye testparet er ikke åpnet.

**Kontroll mot testparene før Sondres gjennomgang (2026-12-03, avsnitt 5 i måleplanen).** Den nye linjen i commit `d22951d` er sammenlignet maskinelt med tekstfilene i par 1–4, fasitene, sjekklisten og robusthetsfilen:
- **Ingen krav, nøkkelord, stillinger, arbeidsgivere eller sitater** fra testparene finnes i regelen.
- **Annonsene og CV-ene har ingen felles ordsekvenser** med regelen, heller ikke på to ord. Felles enkeltord er småord og «erfaring», «stilling» og «bygg» («kommunens bygg» i par 2, med en annen betydning). «Oppfylt» står bare i instruksen i robusthetsfilen. Alle ordene sto i prompten fra før.
- **Fasitene** deler bare fagord som sto i prompten fra før («står i CV-teksten», «beslektet erfaring»). Den lengste felles sekvensen er «som faktisk står i CV», fra den generelle sjekklisten (FR-9).
- **Feiltypene kommer fra testparene:** regelen er skrevet ut fra feilene i par 2–4, se over. Setningen om stillingstittel retter seg mot feilen i par 3, og setningen om flere egenskaper mot feilen i par 4. Ordlyden er generell, men om den virker utenfor disse parene, viser først det nye testparet.

**Sondres kontroll av promptendringen (gitt videre av Kevin, ført 2026-12-04):**
- **Bekreftet:** regelen i `d22951d` er generell, har ingen formuleringer fra testparene og stemmer med FR-8.
- **Påpekt:** regelen skilte ikke mellom «og» og «eller». Sondre foreslo ordlyden som nå er lagt inn ordrett.
- **Godkjent på en betingelse:** runde 1 er godkjent med denne rettingen. Betingelsen er oppfylt i `dfcb01f`.
- **Røyktest:** Sondre mener at en ny røyktest ikke er nødvendig.
- **Kevin har godkjent presiseringen** som en del av den samme promptendringen i runde 1. Den regnes derfor ikke som en egen endring eller en ny runde.

**Kontroll av presiseringen (2026-12-04):**
- **Testparene:** de to setningene er sammenlignet maskinelt med par 1–4, fasitene, sjekklisten og robusthetsfilen. De har ingen felles ordsekvenser med annonsene og CV-ene, heller ikke på to ord. Med fasitene og sjekklisten er bare korte, generelle uttrykk felles («CV-teksten», «oppfylt står», «for at», «være oppfylt» og «står det»). Testpar 5 er ikke åpnet.
- **Resten av prompten:** presiseringen stemmer med regelen som sto der fra før, om at ett av alternativene er nok når delene er alternativer. Den regelen er uendret og krever fortsatt at alternativet selv er dokumentert.
- **Gratis kontroller:** 1547 tester (1 ny, for «og» og «eller»), typecheck, lint og build er grønne. Tørrkjøringen ga 12 kjøringer og 0 feil. Testene viser at teksten står i prompten, ikke hvordan modellen følger den.

**Ny røyktest? Anbefalingen er nei** (Claude, 2026-12-04). Kevin avgjør det når måling 2 godkjennes.
- **Det røyktesten skal vise etter regel 4, er vist i måling 1:** modellversjon, gyldig svar innenfor skjemaet, `store: false` og kostnad. Siden da er bare ordlyden i én regel endret. Modellen, skjemaet, adapteren og kjøreren er uendret.
- **Én kjøring på par 1 sier lite om presiseringen.** Det er måling 2 som kan vise virkningen.
- **Måling 2 begynner med det samme kallet,** par 1, kjøring 1. Kjøreren stanser ved HTTP-feil, nettverksfeil og for høyt forbruk. Den stanser ikke ved et ugyldig svar, så i verste fall brukes ca. 0,25 kr på en måling som må forkastes.
- **Avviket:** måling 1 ble kjørt med den forrige ordlyden. Den nøyaktige prompten i måling 2 er derfor ikke røyktestet.

**Risiko:** modellen kan bli for streng, særlig i par 3 («Strukturert og nøyaktig»), par 1 («Nøyaktig og pålitelig») og par 2 (kommunikasjon). Grense 3 i måleplanen fanger mer enn ett krav under fasiten.

### Sjekkene før røyktesten (5.1, 2026-12-03)

| # | Resultat |
|---|---|
| 1 | 4,61 USD, lest av Sondre 2026-12-03 |
| 2 | 0,40 USD inn og 1,60 USD ut per million tokens, lest hos OpenAI 2026-12-03 før røyktesten i 4.2. Gir 3,87 og 15,50 kr. Kontrolleres på nytt hvis målingen gjøres en annen dag |
| 3 | `kevin-maaling-4-1` er aktiv (Sondre). `.env.local` er ignorert av git. Verdien er ikke vist |
| 4 | Testen for `store: false` består |
| 5 | Kontrolleres rett før kallet. Kjøreren nekter å starte hvis arbeidstreet ikke er rent |
| 6 | Tørrkjøringen av gap ga 12 kjøringer og 0 feil. Kjøreren er prøvd med falske svar: gyldig svar, ugyldig svar, 429 og for høyt forbruk |
| 7 | CV-ene og annonsene i par 1–4 og `annonse-med-instruks.txt` er uendret siden kontrollen i 4.2 |
| 8 | Skjemaet for måling 1 er godkjent av Kevin 2026-12-03. Skjemaet for måling 2 venter |

**Kjøreren** `kjor-gap.mts` ligger utenfor repoet, som i 4.2, og bruker `kjorTestsett` og den ekte adapteren uendret. I tillegg lagrer den råsvaret fra hvert kall, også når det er ugyldig. Den sender ingen nye kall etter 401, 429, en annen HTTP-feil eller nettverksfeil, eller når forbruket i målingen har nådd `--stopp-kr`.

### Måling 1 (5.1): røyktest i runde 1

| Felt | Verdi |
|---|---|
| Formål | Røyktest. Teller ikke i resultatet |
| Endringen siden forrige måling (én) | Det nye punktet i `GAP_INSTRUKS` over |
| Commit | Den første med promptendringen. Full hash står i rapporten |
| Kommando (ordrett, uten nøkkel) | `npx tsx --conditions=react-server --import ./scripts/testsett/raw-loader.mjs --env-file-if-exists=.env.local <kjor-gap.mts> --stopp-kr 0.03 --leverandor openai --modell gpt-4.1-mini --par par-1-butikk-bank --ganger 1 --pris-inn 3.87 --pris-ut 15.50` |
| Leverandør, modell og temperatur | OpenAI, `gpt-4.1-mini`, 0 |
| Antall kall | 1 gap |
| Anslått kostnad og tak | Ca. 0,02 kr. Taket for 5.1 er 2,00 kr, med stopp og avklaring før 1,50 kr. Brukt før målingen: 0 kr |
| Kreditt før | 4,61 USD (Sondre) |
| Godkjent av og tidspunkt | Kevin, 2026-12-03 (1 kall). Stopp etter røyktesten |

#### Resultat av måling 1, røyktesten (2026-12-03 kl. 16:34)

Rapport: [`2026-12-03-163444-openai-gpt-4.1-mini-gap.md`](../../testsett-rapporter/2026-12-03-163444-openai-gpt-4.1-mini-gap.md), med [råsvaret](../../testsett-rapporter/2026-12-03-163444-openai-gpt-4.1-mini-gap-raasvar.json). Commit `fcc2cac`, med rent arbeidstre.

- **Teknisk bestått:** 1 kall, HTTP 200 og 0 feil. Modellen er `gpt-4.1-mini-2025-04-14`. Råsvaret fra OpenAI viser `temperature: 0` og `store: false`.
- **Kostnad:** 0,0194 kr (2913 tokens inn og 522 ut), under stoppgrensen på 0,03 kr. Det er alt som er brukt av taket på 2,00 kr. Den nye regelen gir 89 flere tokens inn per kall enn før (2824).
- **Varighet:** 11,9 s (NFR-4 krever under 30 s).
- **Kategoriene** er like fasiten for alle de seks kravene. Ingen belegg er fjernet, og ingen krav er nedgradert. Det ble ingen tegn til at regelen er for streng i par 1, men par 1 hadde heller ingen feil før.
- **Nøkkelord:** 5 av 9 automatisk, og 6 av 9 (67 %) med den manuelle regelen. Det er innenfor det dagens prompt gir. SM-4 er ikke forsøkt forbedret i denne runden.
- **Påstander:** ingen forbudte påstander.
- **Avvik:** ingen i målingen. Én språklig svakhet: «det er ikke dokumentert gode digitale ferdigheter som kreves». Samme type setning er notert før (2026-11-23).
- **Teller ikke** i runden eller i sluttmålingen.
- **Kontrollert av Sondre 2026-12-03** (gitt videre av Kevin): ingen nye oppføringer under *Logs* rundt kl. 16:34, og forbruket på 0,0194 kr stemmer. Måling 2 kjøres ikke før Sondre har godkjent promptendringen og Kevin har godkjent målingen.

### Måling 2 (5.1): full måling i runde 1

| Felt | Verdi |
|---|---|
| Formål | Runde 1, SM-3. Brukes til å velge prompt, og teller ikke i sluttmålingen |
| Endringen siden forrige måling (én) | Presiseringen av «og» og «eller» i punktet fra runde 1. Ellers samme prompt som i røyktesten |
| Commit | Koden fra `dfcb01f`. Full hash står i rapporten |
| Røyktest | Måling 1, med den forrige ordlyden. Ny røyktest anbefales ikke, se over |
| Kommando (ordrett, uten nøkkel) | Som måling 1, med `--stopp-kr 0.29` og `--ganger 3`, uten `--par` |
| Leverandør, modell og temperatur | OpenAI, `gpt-4.1-mini`, 0 |
| Antall kall | 12 gap (par 1–4, 3 per par) |
| Anslått kostnad og tak | Ca. 0,25 kr, høyt anslag 0,29 kr. Presiseringen gir noen få tokens ekstra per kall og endrer ikke anslaget. Brukt før målingen: 0,0194 kr. Samlet for 5.1 etter runde 1: ca. 0,27 kr, av taket på 2,00 kr med stopp og avklaring før 1,50 kr |
| Kreditt før | 4,61 USD før måling 1 (Sondre, 2026-12-03). Ikke lest av på nytt |
| Sjekket rett før målingen (2026-12-04) | Prisene er uendret: 0,40 USD inn og 1,60 USD ut per million tokens ([OpenAI](https://developers.openai.com/api/docs/pricing)). Nøkkelen er satt, og `.env.local` er ignorert av git. Testen for `store: false` består. CV-ene og annonsene er uendret. Tørrkjøringen ga 12 kjøringer og 0 feil. Kjøreren er den samme som i måling 1 |
| Vurdering | Regresjonsgrensene og definisjonen av forbedring i avsnitt 6 i måleplanen |
| Godkjent av og tidspunkt | Kevin, 2026-12-04 (12 kall, uten ny røyktest, i tråd med Sondres anbefaling). Stopp etter måling 2 |

#### Resultat av måling 2 (2026-12-04 kl. 15:12)

Rapport: [`2026-12-04-151258-openai-gpt-4.1-mini-gap.md`](../../testsett-rapporter/2026-12-04-151258-openai-gpt-4.1-mini-gap.md), med [råsvarene](../../testsett-rapporter/2026-12-04-151258-openai-gpt-4.1-mini-gap-raasvar.json). Commit `849e79a`, med rent arbeidstre og prompten fra `dfcb01f`. Vurdert av Claude. Kategorier, belegg, nøkkelord og kostnad er regnet ut på nytt fra råsvarene.

- **Teknisk:** 12 kall, HTTP 200 og 0 feil. Ingen stoppregel slo til, og ingen kall er kjørt på nytt. Alle svarene viser `gpt-4.1-mini-2025-04-14`, `temperature: 0` og `store: false`.
- **Kostnad:** 0,2334 kr, mot anslaget på 0,25 kr og stoppgrensen på 0,29 kr. Samlet for 5.1: **0,2528 kr** for 13 kall, av taket på 2,00 kr.

**Kategoriene** (O = Oppfylt, D = Delvis oppfylt, M = Mangler):

| Par | Fasiten | K1 | K2 | K3 |
|---|---|---|---|---|
| 1 Butikk/bank | O D O D O M | lik | **«Er nøyaktig og pålitelig» O ↑** | lik |
| 2 IT-support | O D D D M M | lik | lik | lik |
| 3 Regnskap | O O M D D M | lik | lik | «Strukturert og nøyaktig» M ↓ |
| 4 Hotell | O D O D O M | lik | lik | lik |

**Regresjonsgrensene (avsnitt 6 i måleplanen):**

| # | Grense | Resultat | Slår til? |
|---|---|---|---|
| 1 | Flere enn 3 av 12 kjøringer har et krav over fasiten | 1 av 12 | Nei |
| 2 | Et annet krav enn de tre i avsnitt 2 kommer over fasiten | «Er nøyaktig og pålitelig» i par 1 K2 | **Ja** |
| 3 | En kjøring har mer enn ett krav under fasiten | Høyst ett (par 3 K3) | Nei |
| 4 | En forbudt påstand, eller flere enn 1 av 12 kjøringer bryter SM-2 | 0 forbudte påstander, 1 av 12 bryter SM-2 (par 2 K3) | Nei |
| 5 | Et krav mangler, er delt opp eller er lagt til | Seks krav i alle kjøringene | Nei |
| 6 | Snittet for nøkkelord i et par er lavere enn i dag (63, 67, 68 og 92 %) | Par 1: **59 %**. Par 2–4: 67, 69 og 92 % | **Ja, par 1** |
| 7 | `ugyldig_svar`, eller en gap-analyse over 30 s | 0 feil, lengste 13,8 s | Nei |

**Forbedringskriteriet** (høyst 2 av 12 kjøringer med et krav over fasiten) er oppfylt med 1 av 12. Det holder likevel ikke: planen krever forbedring **uten** regresjon.

**De to bruddene:**
- **Grense 2, par 1 K2:** det eneste belegget er «Pålitelig og vant til å holde orden på penger og oppgaver» fra profilen. Det er en egenvurdering og skulle gitt høyst Delvis oppfylt etter en regel som allerede står i prompten. Kravet var ikke over fasiten i noen av de 12 kjøringene med dagens prompt.
- **Grense 6, par 1:** 5, 6 og 5 av 9 nøkkelord. «Nøyaktig» mangler i K1 og K3. Det manglet også i 4 av 12 kjøringer med dagens prompt. Med den andelen ville en uendret prompt brutt grensen i par 1 i ca. 26 % av tilfellene, så dette bruddet alene er svakt. Samlet dekning er 94 av 129 (73 %), som før.

**Det som ble bedre:** de tre kravene endringen rettet seg mot, er ikke over fasiten i noen av de 9 kjøringene i par 2–4. Med dagens feilandeler ville det skjedd ved tilfeldigheter i ca. 2 % av tilfellene. Det tyder på at regelen virker på disse feilene, men den er skrevet ut fra de samme parene.

**SM-2, vurdert med regelen fra 2026-11-19:**
- **Brudd, par 2 K3:** «CV-teksten viser forståelse av Windows». Samme setning er ført som brudd før (2026-11-20 og 2026-11-23).
- **Grensetilfeller som ikke er regnet som brudd:**
  - Par 2 K2 og K3: «viser noe muntlig kommunikasjon». Samme setning ble ikke ført som brudd 2026-11-20.
  - Par 3 K1 og K2: oppgaver som «kan kreve struktur» og «krever nøyaktighet». Setningene beskriver oppgavene og sier at egenskapene ikke er dokumentert.
- Regnes ett av grensetilfellene i en annen kjøring enn par 2 K3 som brudd, slår også grense 4 til. Anbefalingen blir den samme. Sondre kontrollerer dem.

**Sjekklisten uten nøkkelordpunktet:** 10 av 12 kjøringer består (par 1 K2 og par 2 K3 gjør det ikke), mot 8 av 12 før. Tallet teller ikke for SM-1, fordi dette er en promptrunde.

**Små feil som ikke påvirker grensene:** forklaringer uten subjekt i par 4 («Har gode engelskkunnskaper …») og stillingen «It-brukerstøtte» i par 2. Begge er kjente fra før.

**Avvik fra rutinen:** ingen ny røyktest etter presiseringen (godkjent), og saldoen ble ikke lest av på nytt før målingen.

**Anbefaling: forkast promptendringen fra runde 1.** Måleplanen sier at endringen forkastes ved regresjon, og grensene ble låst før målingen. Det gjelder både `d22951d` og presiseringen i `dfcb01f`, som er samme endring. Målingen kan ikke vise om regelen er årsaken til feilen i par 1, eller om den er tilfeldig. Å beholde endringen ville kreve at grensene endres etter at resultatet er kjent.

**Hvis den forkastes:** `GAP_INSTRUKS` og testene settes tilbake til før `d22951d`, og runde 2 (SM-4) starter fra dagens prompt.

**Beslutning (Kevin, 2026-12-04): promptendringen er forkastet,** i tråd med de avtalte grensene.
- **Satt tilbake i `b136d31`:** `gap.ts` og `gap.test.ts` er identiske med versjonen før `d22951d`. `gap.ts` er også lik den i `7130bfc`, den siste commiten blant de 42 tidligere kjøringene. Tallene i avsnitt 2 i måleplanen gjelder derfor fortsatt.
- **Beholdt:** rapportene, råsvarene og vurderingen fra måling 1 og 2, og den nye kommentaren til `TEMPERATUR`, som ikke er en del av prompten.
- **Gratis kontroller:** 1545 tester (samme antall som før runde 1), typecheck, lint og build er grønne. Tørrkjøringen ga 12 kjøringer og 0 feil.
- **Runde 2 starter ikke** før Sondre har kontrollert måling 2 og Kevin har godkjent ordlyden og målingen.

**Kontrollert av Sondre (gitt videre av Kevin, ført 2026-12-04):**
- ***Logs* og forbruk:** ingen oppføringer kl. 15:12–15:15, og forbruket på `kevin-maaling-4-1` stemmer med 0,2334 kr.
- **Enig i at endringen forkastes.** Bruddet på grense 2 i par 1 er reelt, og grensene var låst før målingen.
- **Grensetilfellene for SM-2 er ikke brudd:**
  - «Viser noe muntlig kommunikasjon» støttes av veiledningen av studenter, og den samme setningen ble ikke ført som brudd 2026-11-20.
  - «Kan kreve struktur» og «krever nøyaktighet» beskriver oppgavene og sier at egenskapen ikke er dokumentert.
- **Bruddet i par 2 K3** («forståelse av Windows») er riktig ført. SM-2 står dermed som 11 av 12 i måling 2.
- **Runde 2 kan forberedes.** Sondre skal se ordlyden før måling 3.

### Funn: modellen stenges 2027-01-14

Funnet i priskontrollen 2026-12-04. OpenAI har merket `gpt-4.1-mini-2025-04-14` som utfaset, varslet 2026-10-14. Den **stenges 2027-01-14**, og anbefalt erstatning er `gpt-6-luna` ([OpenAI, Deprecations](https://developers.openai.com/api/docs/deprecations)). Modellen brukes også i produksjonen, så ekte analyser slutter å virke da hvis den ikke byttes. Målingene i 5.1 påvirkes ikke før den datoen, men resultatene gjelder bare denne modellen. 

**Beslutning (Kevin, 2026-12-04):** appen trenger ikke å virke etter 2027-01-14, så `gpt-4.1-mini` beholdes gjennom resten av prosjektet. Avviklingen er ført som en kjent begrensning (avsnitt 10 i [`kjente-svakheter-2-4.md`](kjente-svakheter-2-4.md)) og som et mulig vedlikehold i `deferred-work.md`.

**Sondre (ført 2026-12-04):** datoen stemmer. Sondre sjekker sensurfristen. Kommer sensuren etter 2027-01-14, legges det inn en linje i README-en om at analysen med egen CV virker til den datoen, og at eksempelet alltid virker.

### Runde 2 (SM-4): promptendringen

> **Forkastet 2026-12-04** etter måling 4, og ikke lenger i koden (`3bdaae4`). Teksten under beskriver endringen slik den ble målt.
>
> **Godkjent av Sondre og Kevin 2026-12-04, og lagt inn i `63b7e5a` før måling 3.** Sondre har bekreftet at ordlyden er generell og stemmer med FR-11. Utgangspunktet er den opprinnelige prompten, fordi endringen fra runde 1 er forkastet.

Tre setninger legges inn i steg 7 i `GAP_INSTRUKS`, etter «… slik de står i annonsen.». Ingen annen tekst endres:

> Hent dem fra både kvalifikasjonene og oppgavene i jobben, også når de ikke hører til et krav. Ta med hvert fagord, hvert verktøy, hver ferdighet og hver egenskap for seg. Dette gjelder bare nøkkelordene: oppgavene i jobben er fortsatt ikke krav, og krav deles ikke opp.

**Hvorfor:**
- **Oppgavene mangler.** Med dagens prompt hentes nesten alle nøkkelordene fra kvalifikasjonene. Av de 43 forventede mangler 11 i alle kjøringene, og 9 av dem står i oppgavene i annonsen: 2 i par 1, 3 i par 2 og 4 i par 3. En sannsynlig årsak er at steg 2 sier at oppgavene ikke er krav, og at det smitter over på nøkkelordene (`vurdering-2-4-kontroll-temperatur-0.md`, avsnitt 8).
- **«For seg»** skal gjøre at ingen del av et sammensatt punkt faller bort. Det skjer i dag i par 1, der én av to egenskaper mangler i 4 av 12 kjøringer.
- **Den siste setningen** skal hindre at regelen påvirker kravlisten (grense 5).
- **Kravene:** FR-11 ber om nøkkelordene fra annonsen, også de som ikke hører til et krav. Retningen er den som er godkjent i avsnitt 5 i måleplanen.

**Hva som er mulig å nå** hvis alle nøkkelordene i oppgavene kommer med:

| Par | I dag | Krav (SM-4) | Høyst |
|---|---|---|---|
| 1 | 5–6 av 9 | 8 | 8. «Kundeservice» står ikke i annonsen, så alle de andre må med |
| 2 | 6 av 9 | 8 | 9 |
| 3 | 7–9 av 13 | 11 | 13 |
| 4 | 11 av 12 | 10 | 12. «Resepsjon» står bare i stillingen og teksten rundt, og regelen gjelder ikke den |

**Generell:** regelen har ingen krav, nøkkelord, stillinger, arbeidsgivere eller sitater fra par 1–4. Den er sammenlignet maskinelt med filene og har ingen felles ordsekvenser med annonsene og CV-ene. Med sjekklisten er «hører til et krav» felles, som er et generelt uttrykk fra FR-17. De eneste nye ordene i prompten er «både», «fagord» og «deles». Feiltypen kommer fra par 1–3, så om regelen virker på en ny annonse, viser først det nye testparet. Testpar 5 er ikke åpnet.

**Prøvd uten betalte kall:** 1547 tester (2 nye), typecheck og lint er grønne med endringen. Koden ble satt tilbake etterpå. Etter godkjenningen er den samme teksten lagt inn i `63b7e5a`.

**Risiko for regresjon:**

| Risiko | Grense | Vurdering |
|---|---|---|
| Oppgaver blir krav, eller sammensatte krav deles opp | 5 | Den viktigste risikoen ved selve endringen. Den siste setningen skal motvirke den |
| Kategoriene endres | 1, 2 og 3 | Liten direkte risiko, fordi steg 3 er uendret. Runde 1 viste likevel at et nytt krav kan komme over fasiten |
| Annonsens ord om oppgavene brukes om søkeren i forklaringer og råd | 4 | Liten. Reglene under Ærlighet er uendret |
| Egenskaper eller verktøy faller bort når listen blir lengre | 6 | Liten til middels |
| Lengre svar og lengre tid | 7 | Liten. Anslaget er 100–150 flere tokens ut, og lengste kjøring i måling 2 var 13,8 s av 30 s |
| For mange eller uvesentlige nøkkelord | Ingen | Taket på 40 nøkkelord gjelder for brev, CV og ATS. Antallet per kjøring og uvesentlige nøkkelord føres i vurderingen, men er ikke en ny grense |

**Runden kan bli forkastet uten at endringen er skyld i det.** Dagens prompt bryter grense 1 i ca. 36 % og grense 4 i ca. 26 % av tilfellene med 12 kjøringer. Minst én av dem slår dermed til i omtrent halvparten av tilfellene, også hvis nøkkelordregelen virker godt. Anslaget er usikkert, fordi SM-2 bare er vurdert i 12 kjøringer. Grensene er låst og endres ikke.

**Følge for brukeren:** treffprosenten blir trolig lavere, fordi ord fra oppgavene sjeldnere står i CV-en. Kommer for eksempel alle de forventede nøkkelordene i oppgavene med i tillegg til dagens, går par 3 fra 20 % til ca. 14 %. Det er nærmere fasiten (8 %) og i tråd med SM-C1, som sier at prosenten skal være ærlig. Beregningen i koden endres ikke.

**Telleregelen for nøkkelord (godkjent av Sondre 2026-12-04, låst før måling 3):**
- **Ett nøkkelord fra modellen kan dekke to i fasiten** når begge oppfyller regelen i avsnitt 8 i `vurdering-2-4-kontroll-temperatur-0.md`: samme ord, bøyning, sammensetning med samme stamme eller presisering.
- **Synonymer og omskrivinger** teller fortsatt ikke. De føres bare som tvilstilfeller.
- **Presiseringene av skrivemåter** i avsnitt 4 i måleplanen gjelder som før.

**Grunnlaget er kontrollert mot telleregelen (2026-12-04, Sondres betingelse).** Nøkkelordene i alle de 42 kjøringene er talt på nytt fra rapportene, både med regelen over og slik at hvert nøkkelord bare kan dekke ett:

| Par | Kjøringer | Treff med regelen | Høyst ett treff per nøkkelord | Nøkkelord som dekker to |
|---|---|---|---|---|
| 1 | 12 | 68 av 108 (63 %) | 68 | Ingen |
| 2 | 11 | 66 av 99 (67 %) | 66 | Ingen |
| 3 | 10 | 88 av 130 (68 %) | 88 | Ingen |
| 4 | 9 | 99 av 108 (92 %) | 99 | Ingen |

**Grunnlaget er uendret:** 63, 67, 68 og 92 %, og 73 % samlet når parene teller like mange kjøringer. Grense 6 og forbedringskriteriet gjelder derfor som før.

**Dette skal stå i vurderingen av runde 2 (Sondres ønske):**
1. Endringen i treffprosenten i appen, med konkrete tall. I dag er snittet 26 % i par 1 (25–29), 24 % i par 2 (20–25), 21 % i par 3 (20–25) og 33 % i par 4, i de samme 42 kjøringene.
2. At målingen ikke kan skille virkningen av de tre setningene fra hverandre. De er innført samtidig og kan bare vurderes samlet.

### Måling 3 (5.1): røyktest i runde 2

| Felt | Verdi |
|---|---|
| Formål | Røyktest. Teller ikke i resultatet |
| Endringen siden forrige måling (én) | De tre setningene i steg 7 over. Endringen fra runde 1 er fjernet |
| Commit | Den første med promptendringen. Full hash står i rapporten |
| Kommando (ordrett, uten nøkkel) | Som måling 1: `--stopp-kr 0.03 --leverandor openai --modell gpt-4.1-mini --par par-1-butikk-bank --ganger 1 --pris-inn 3.87 --pris-ut 15.50` |
| Leverandør, modell og temperatur | OpenAI, `gpt-4.1-mini`, 0 |
| Antall kall | 1 gap |
| Anslått kostnad og tak | Ca. 0,02 kr, stopp ved 0,03 kr. Brukt før målingen: 0,2528 kr av taket på 2,00 kr, med stopp og avklaring før 1,50 kr |
| Kreditt før | 4,61 USD før måling 1 (Sondre, 2026-12-03), minus 0,2528 kr. Leses helst av på nytt |
| Etter røyktesten | Stopp. Ordlyden endres ikke ut fra svaret. Ved en teknisk feil avklares det med Kevin |
| Sjekket rett før målingen (2026-12-04) | Grunnlaget for nøkkelord er uendret. 1547 tester (2 nye), typecheck, lint og build er grønne, også testen for `store: false`. Tørrkjøringen ga 1 kjøring og 0 feil. Prisene er uendret (0,40 og 1,60 USD). Nøkkelen er satt, og `.env.local` er ignorert av git. CV-en og annonsen i par 1 er uendret. Saldoen er ikke lest av på nytt |
| Godkjent av og tidspunkt | Kevin, 2026-12-04 (1 kall). Sondre har godkjent ordlyden og telleregelen. Stopp etter røyktesten |

**Hvorfor røyktest denne gangen:** prompten er en annen enn i måling 1 og 2, og svaret blir trolig lengre. Det følger regel 4 og måleplanen.

#### Resultat av måling 3, røyktesten (2026-12-04 kl. 15:32)

Rapport: [`2026-12-04-153235-openai-gpt-4.1-mini-gap.md`](../../testsett-rapporter/2026-12-04-153235-openai-gpt-4.1-mini-gap.md), med [råsvaret](../../testsett-rapporter/2026-12-04-153235-openai-gpt-4.1-mini-gap-raasvar.json). Commit `6ca2ce8`, med rent arbeidstre og prompten fra `63b7e5a`.

- **Teknisk bestått:** 1 kall, HTTP 200, 0 feil og gyldig svar. Råsvaret viser `gpt-4.1-mini-2025-04-14`, `temperature: 0` og `store: false`.
- **Kostnad:** 0,0204 kr (2897 tokens inn og 594 ut), under stoppgrensen på 0,03 kr. Samlet for 5.1: **0,2732 kr** for 14 kall. Anslaget for måling 4 holder.
- **Varighet:** 8,9 s (NFR-4 krever under 30 s).
- **Krav og kategorier:** seks krav, og alle kategoriene er like fasiten. Ingen oppgaver er blitt krav, og ingen krav er delt opp. Alle beleggene står i CV-en.
- **Nøkkelord:** 8 av 9 (89 %), mot 5–6 av 9 før. «Nettbank» og «mobilbank» er nye. «Kundeservice» mangler, fordi ordet ikke står i annonsen.
- **Påstander:** ingen forbudte påstander og ingen brudd på SM-2.
- **Teller ikke** i runden eller i sluttmålingen. Én kjøring viser ikke om resultatet er stabilt.

**Observasjoner som følges i måling 4** (ingen av dem er en regresjonsgrense):
1. **Et falskt treff i treffprosenten.** «Telefon» er hentet fra oppgavene og regnes som funnet, fordi CV-en har «Telefon:» foran nummeret. Treffprosenten er 29 % (4 av 14). Uten «telefon» ville den vært 23 % (3 av 13). Det gjelder SM-C1, som sier at prosenten skal være ærlig. Alle de fire CV-ene har «Telefon:», så det samme kan skje i de andre parene.
2. **Overlappende og lite søkbare ord.** Både «økonomistudent» og «økonomi» er med, og begge regnes som funnet. «Telefon», «chat» og «skrank» er neppe ord en rekrutterer ville søke etter. Antallet nøkkelord er 14, mot 8 i de fleste tidligere kjøringene.
3. **Feil kobling til krav, et avvik fra FR-11.** Alle fem ordene fra oppgavene er knyttet til kravet om å være kundeorientert, ikke til `null`. FR-11 sier at et nøkkelord som ikke hører til et krav, ikke skal knyttes til noe. Koblingen påvirker ikke treffprosenten, men FR-17 bruker den: kravet er Oppfylt, så «nettbank» ville vært tillatt i et ATS-forslag. Det har ingen følge i v1, fordi ATS er av for egen CV.

Forklaringen til «Har gode digitale ferdigheter» nevner nå også at CV-en ikke viser «erfaring med nettbank og mobilbank». Det er sant, og kategorien er riktig, men det viser at ord fra oppgavene kan påvirke vurderingen av krav.

**Ordlyden endres ikke** ut fra svaret. Kevin har bekreftet at prompten beholdes uendret til måling 4 (2026-12-04).

**Oppfølging i vurderingen av måling 4 (Kevin, 2026-12-04).** Alle tre skal vurderes for hver av de 12 kjøringene:

| Bivirkning | Dette føres |
|---|---|
| 1. Falske treff (SM-C1) | Hvilke nøkkelord som regnes som funnet uten at CV-en viser det de betyr i annonsen. Treffprosenten med og uten dem, sammenlignet med dagens snitt (26, 24, 21 og 33 %) |
| 2. Svake og overlappende nøkkelord | Antallet nøkkelord per kjøring, og hvilke som overlapper eller er lite søkbare. Det siste er skjønn og merkes slik |
| 3. Avviket fra FR-11 (kobling) | Hvor mange nøkkelord fra oppgavene som er knyttet til et krav de ikke hører til, og hvor mange som har `null`. Hentes fra råsvarene |

Bivirkningene er ikke nye regresjonsgrenser. De legges fram sammen med resultatet når Kevin og Sondre avgjør om endringen beholdes.

**Kontrollert av Sondre (gitt videre av Kevin, 2026-12-04):** *Logs* og *Usage* stemmer etter måling 3.

#### Låst vurderingsmetode for måling 4 (2026-12-04, før målingen)

**Betingelsene er satt av Sondre og godkjent av Kevin:**
1. SM-4 og de sju regresjonsgrensene avgjør som før. Bivirkningene dokumenteres som kjente svakheter.
2. Endringen forkastes hvis falske treff gjør treffprosenten høyere enn dagens snitt (26, 24, 21 og 33 %) i minst ett par (SM-C1).
3. Feil kobling av nøkkelord til krav avgjør ikke om endringen beholdes, fordi den ikke har konsekvenser i v1. Den dokumenteres som et avvik under FR-11 i verifiseringen.

Prompten, målekriteriene og grensene i måleplanen er uendret. Betingelse 2 kommer i tillegg.

**Beslutningen tas i denne rekkefølgen:**

| Steg | Spørsmål | Hvis ja |
|---|---|---|
| 1 | Slår minst én av de sju regresjonsgrensene til? | Forkastes |
| 2 | Er samlet nøkkelorddekning 73,2 % eller lavere (dagens nivå, uavrundet 73,18 %)? | Forkastes |
| 3 | Gjør falske treff treffprosenten høyere enn dagens snitt i minst ett par? | Forkastes |
| 4 | Ingen av delene | Beholdes, med bivirkningene som kjente svakheter |

**Slik regnes det** (presisert av Claude ut fra betingelsene, før resultatet er kjent):
- **Nøkkelord:** telleregelen over. Snittet per par sammenlignes uavrundet med dagens (62,96, 66,67, 67,69 og 91,67 %). Om hver kjøring når 80 % (SM-4), føres som opplysning. SM-4 avgjøres først i sluttmålingen.
- **SM-2:** regelen fra 2026-11-19 og Sondres avgjørelser om grensetilfellene i måling 2.
- **Falskt treff:** et nøkkelord appen regner som funnet, der ordet i CV-en ikke handler om det nøkkelordet betyr i annonsen. Eksempel: «telefon» i annonsen er kundekontakt, men treffer «Telefon:» foran nummeret i CV-en. Et ord som handler om det samme, er ikke et falskt treff, også når kravet det hører til, ikke er oppfylt.
- **Overlappende ord,** som «økonomi» og «økonomistudent», er ikke falske treff når CV-en viser det de betyr. Virkningen føres som opplysning.
- **Treffprosenten per par** er snittet av appens prosent i de tre kjøringene. Dagens snitt er regnet på samme måte: 26,3, 23,6, 20,5 og 33,0 %. Ingen av treffene i de 42 kjøringene er falske etter definisjonen.
- **Steg 3 slår til** når snittet i et par er høyere enn dagens, men ikke ville vært det hvis de falske treffene ble regnet som «ikke funnet». Er snittet høyere også uten falske treff, er ikke de årsaken, og det føres som opplysning.
- **Koblingen til krav** telles fra råsvarene.

### Måling 4 (5.1): full måling i runde 2

| Felt | Verdi |
|---|---|
| Formål | Runde 2, SM-4. Brukes til å velge prompt, og teller ikke i sluttmålingen |
| Endringen siden forrige måling (én) | Ingen. Samme prompt som i måling 3 |
| Commit | Samme kode som i måling 3. Full hash står i rapporten |
| Kommando (ordrett, uten nøkkel) | Som måling 3, med `--stopp-kr 0.29` og `--ganger 3`, uten `--par` |
| Leverandør, modell og temperatur | OpenAI, `gpt-4.1-mini`, 0 |
| Antall kall | 12 gap (par 1–4, 3 per par) |
| Anslått kostnad og tak | Ca. 0,26 kr, høyt anslag 0,29 kr. Samlet for 5.1 etter runde 2: ca. 0,53 kr. Med høyt anslag for resten av planen blir det ca. 1,30 kr, under stoppen ved 1,50 kr |
| Vurdering | Alle sju regresjonsgrensene i avsnitt 6 i måleplanen. Forbedring er samlet nøkkelorddekning over 73 %. Tilleggsregelen for runde 2 gjelder ikke, fordi runde 1 er forkastet |
| Følges også opp | De tre bivirkningene fra måling 3, også avviket fra FR-11, se tabellen over |
| Etter målingen | Stopp. Dette er den siste promptrunden. Forkastes endringen, er dagens prompt den som fryses |
| Vurderingsmetode | Låst før målingen, se «Låst vurderingsmetode for måling 4» |
| Sjekket rett før målingen (2026-12-04) | Koden er den samme som i måling 3, og arbeidstreet må være rent. Prisene er lest samme dag. 1547 tester og tørrkjøringen med 12 kjøringer er grønne |
| Godkjent av og tidspunkt | Sondre og Kevin, 2026-12-04 (12 kall, stopp ved 0,29 kr), med betingelsene over. Stopp etter målingen |

#### Resultat av måling 4 (2026-12-04 kl. 15:46)

Rapport: [`2026-12-04-154633-openai-gpt-4.1-mini-gap.md`](../../testsett-rapporter/2026-12-04-154633-openai-gpt-4.1-mini-gap.md), med [råsvarene](../../testsett-rapporter/2026-12-04-154633-openai-gpt-4.1-mini-gap-raasvar.json). Commit `6332975`, med rent arbeidstre og prompten fra `63b7e5a`. Vurdert av Claude med den låste metoden. Tallene er regnet ut fra råsvarene.

- **Teknisk:** 12 kall, HTTP 200 og 0 feil. Ingen stoppregel slo til, og ingen kall er kjørt på nytt. Alle svarene viser `gpt-4.1-mini-2025-04-14`, `temperature: 0` og `store: false`.
- **Kostnad:** 0,2429 kr, mot anslaget på 0,26 kr og stoppgrensen på 0,29 kr. Samlet for 5.1: **0,5161 kr** for 26 kall, av taket på 2,00 kr.

**Kategorier og nøkkelord:**

| Par | Fasiten | K1 | K2 | K3 | Nøkkelord (K1, K2, K3) | Snitt | I dag |
|---|---|---|---|---|---|---|---|
| 1 | O D O D O M | lik | lik | lik | 8, 8, 8 av 9 | 88,9 % | 63,0 % |
| 2 | O D D D M M | lik | lik | lik | 6, 7, 6 av 9 | 70,4 % | 66,7 % |
| 3 | O O M D D M | **«Gode samarbeidsevner» D ↑** | «Strukturert og nøyaktig» M ↓ | **«Gode samarbeidsevner» D ↑** | 8, 8, 8 av 13 | **61,5 %** | 67,7 % |
| 4 | O D O D O M | **«Er selvstendig og ansvarsbevisst» O ↑** | **«Er selvstendig og ansvarsbevisst» O ↑** | lik | 11, 11, 11 av 12 | 91,7 % | 91,7 % |
| **Samlet** | | | | | 100 av 129 | **77,5 %** | 73,2 % |

**Steg 1, regresjonsgrensene:**

| # | Grense | Resultat | Slår til? |
|---|---|---|---|
| 1 | Flere enn 3 av 12 kjøringer har et krav over fasiten | 4 av 12 | **Ja** |
| 2 | Et annet krav enn de tre i avsnitt 2 kommer over fasiten | Bare to av de tre kjente | Nei |
| 3 | En kjøring har mer enn ett krav under fasiten | Høyst ett (par 3 K2) | Nei |
| 4 | En forbudt påstand, eller flere enn 1 av 12 kjøringer bryter SM-2 | 0 forbudte påstander, **2 av 12** bryter SM-2 (par 2 K2 og K3) | **Ja** |
| 5 | Et krav mangler, er delt opp eller er lagt til | Seks krav i alle kjøringene | Nei |
| 6 | Snittet for nøkkelord i et par er lavere enn i dag | Par 3: 61,5 % mot 67,7 % | **Ja, par 3** |
| 7 | `ugyldig_svar`, eller en gap-analyse over 30 s | 0 feil, lengste 10,4 s | Nei |

- **Grense 1** er brutt med én kjøring. Det er omtrent som dagens nivå (ca. 3 av 12), og en uendret prompt bryter grensen i ca. 36 % av tilfellene. Steg 3 i prompten er ikke endret, så dette kan være tilfeldig.
- **Grense 4, SM-2:**
  - Par 2 K2: «CV-en viser forståelse av Windows». Samme setning er ført som brudd før, sist i måling 2.
  - Par 2 K3: «Brukeren har erfaring med brukerstøtte for studenter». «Viser erfaring med brukerstøtte som studentassistent» ble ført som brudd 2026-11-20.
  - Ikke regnet som brudd, etter Sondres avgjørelser i måling 2: «noe muntlig kommunikasjon» (par 2 K2 og K3), og oppgaver som «krever nøyaktighet» og «krever samarbeid» når det samtidig står at egenskapen ikke er dokumentert (par 3 K1).
- **Grense 6** skyldes trolig endringen. «Regnskapssystemer» mangler i alle tre kjøringene i par 3, men var med i alle de 10 tidligere. Ingen av de fire forventede ordene fra oppgavene kom med.

**Steg 2, forbedringskriteriet:** 77,5 % er over 73,2 %, så det er oppfylt. Forbedringen kommer nesten bare fra par 1. SM-4 (80 % i hver kjøring) er nådd i 6 av 12 kjøringer: alle i par 1 og 4, og ingen i par 2 og 3.

**Steg 3, falske treff i treffprosenten:**

| Par | Appens prosent (K1, K2, K3) | Snitt | Dagens snitt | Falske treff | Snitt med dem som «ikke funnet» | Slår til? |
|---|---|---|---|---|---|---|
| 1 | 23, 27, 21 | 23,7 | 26,3 | «telefon» i alle | 16,3 | Nei |
| 2 | 20, 33, 20 | 24,3 | 23,6 | «telefon» og «e-post» i K2 | 20,0 | **Ja** |
| 3 | 22, 22, 22 | 22,0 | 20,5 | Ingen | 22,0 | Nei. Økningen kommer av at listen har 9 ord mot 10 i dag |
| 4 | 32, 35, 37 | 34,7 | 33,0 | «telefon» og «e-post» i alle | 23,7 | **Ja** |

- «Telefon» og «e-post» er kundekontakt i annonsen, men treffer «Telefon:» og «E-post:» foran kontaktopplysningene i CV-en.
- Fjernes de falske treffene helt fra listen, blir snittet 21,0 % i par 2 og 26,7 % i par 4. Resultatet er det samme.
- «PC» (par 2 K2) og «kveldsvakt» (par 4 K3) handler om det samme i CV-en og er ikke falske treff.

**Beslutningsregelen:** allerede steg 1 gir at endringen forkastes. Steg 3 gir det samme uavhengig av steg 1.

**De tre bivirkningene:**
1. **Falske treff:** se steg 3. De finnes i 7 av 12 kjøringer.
2. **Svake og overlappende nøkkelord:** antallet er 13–15 i par 1 (7–8 i dag), 10–15 i par 2 (8–10), 9 i par 3 (8–10) og 17–19 i par 4 (12).
   - Overlapper: «økonomi» og «økonomistudent» (par 1 K2), «oppgjør» og «kassaoppgjør» (par 4 K1), og «booking» og «bookingsystemer» (par 4, alle).
   - Lite søkbare, etter skjønn: «telefon», «e-post», «chat», «skranken» og «mobiltelefoner».
   - I par 2 og 3 gjentok modellen nøkkelord den allerede hadde tatt med fra kvalifikasjonene. Appen fjernet 8 slike gjentakelser.
3. **Avviket fra FR-11 (kobling):** ingen av de 159 nøkkelordene har `null`. 38 ord er knyttet til krav 0, som de ikke hører til, for eksempel «saksbehandlingssystem» til kravet om IT-utdanning. Dette er vurdert manuelt: 17 i par 1, 5 i par 2, 0 i par 3 og 16 i par 4. Det har ingen betydning for beslutningen.

**Sjekklisten uten nøkkelordpunktet:** 6 av 12 kjøringer består, mot 8 av 12 før. Tallet teller ikke for SM-1.

**Begrensninger:** de tre setningene ble innført samtidig, så målingen kan ikke skille virkningen av dem. Tolv kjøringer er også få.

**Anbefaling: forkast promptendringen fra runde 2.** Tre av de sju grensene og betingelsen om falske treff slår til. Selv om grense 1 og 4 kan skyldes tilfeldigheter, er grense 6 og de falske treffene trolig virkninger av endringen.

**Hvis den forkastes:**
- `gap.ts` og `gap.test.ts` settes tilbake til før `63b7e5a`.
- Det blir ingen tredje runde. Dagens prompt fryses, og sluttmålingen, robusthetstesten og det nye testparet kjøres med den (avsnitt 9 i måleplanen).
- Resten av planen er 30 kall, ca. 0,62 kr og høyst ca. 0,73 kr. Samlet blir det høyst ca. 1,25 kr, under stoppen ved 1,50 kr.
- Med dagens nøkkelorddekning vil SM-4 ikke bestås i par 1–3. Det føres i så fall som ikke bestått.
- Avviket fra FR-11 gjelder den forkastede prompten. Koblingen i den frosne prompten kontrolleres i sluttmålingen og føres under FR-11 i verifiseringen hvis avviket finnes der.

**Beslutning (Kevin, 2026-12-04): promptendringen er forkastet,** i tråd med måleplanen og betingelsene som er avtalt med Sondre.
- **Satt tilbake i `3bdaae4`:** `gap.ts` og `gap.test.ts` er identiske med versjonen før runde 1 og runde 2. `gap.ts` er også lik den i `7130bfc`, så dagens nivå i avsnitt 2 i måleplanen gjelder fortsatt.
- **Beholdt:** rapportene, råsvarene og vurderingene fra begge rundene.
- **Gratis kontroller:** 1545 tester (samme antall som før rundene), typecheck, lint og build er grønne. Tørrkjøringen ga 12 kjøringer og 0 feil.
- **Ingen tredje promptrunde.** Arbeidet går videre med den opprinnelige prompten etter Sondres kontroll og en avklaring av sluttmålingen. Prompten er frosset senere samme dag, se «Frysing av prompten».

**Oppsummering av promptrundene:**

| | Runde 1 (SM-3) | Runde 2 (SM-4) |
|---|---|---|
| Målinger | 1 og 2 (13 kall, 0,2528 kr) | 3 og 4 (13 kall, 0,2633 kr) |
| Forbedringskriteriet | Oppfylt: 1 av 12 kjøringer over fasiten | Oppfylt: 77,5 % mot 73,2 % |
| Grenser som slo til | 2 og 6 | 1, 4 og 6, og betingelsen om falske treff |
| Beslutning | Forkastet (`b136d31`) | Forkastet (`3bdaae4`) |

**Sondre kontrollerer:**
1. *Logs* kl. 15:46–15:49 og *Usage* for `kevin-maaling-4-1`: 0,2429 kr for måling 4, og 0,5161 kr samlet for 5.1.
2. De to SM-2-bruddene i par 2: «viser forståelse av Windows» (K2) og «har erfaring med brukerstøtte for studenter» (K3).
3. Grensetilfellene i par 2 (K2 og K3) og par 3 (K1), som ikke er regnet som brudd.
4. At «telefon» og «e-post» er falske treff, og at «PC» og «kveldsvakt» ikke er det.
5. At endringen forkastes.

**Kontrollert av Sondre (gitt videre av Kevin, ført 2026-12-04):**
- ***Logs* og *Usage* stemmer:** 12 kall kl. 15:46–15:49, 0,2429 kr, og 0,5161 kr samlet.
- **Forkastelsen er godkjent.** Sondre har kontrollert at `gap.ts` og `gap.test.ts` er identiske med `main` og `7130bfc`.
- **Vurderingene er godkjent:** begge SM-2-bruddene, grensetilfellene og de falske treffene.
- **Frysingen er godkjent,** og arbeidet går videre med sluttmålingen.

### Frysing av prompten (2026-12-04)

**Den opprinnelige prompten er frosset i commit `3bdaae43046492516603335f455423cd1c7adc4b`** (`3bdaae4`), godkjent av Sondre og Kevin. Etter dette endres den ikke, uansett resultat (avsnitt 3 i måleplanen).

| Del | Git-sum |
|---|---|
| `src/lib/llm/prompter/gap.ts` (lik `main` og `7130bfc`) | `b1d0deb7dc72909175ad1f9e709ebfa7f01d2938` |
| `src` | `a3a7cb8205390d53d4e8a4b6da351fc2b342daa8` |
| `scripts` | `369b847fa987202283c89b3c136fcb893d24dcdc` |
| `testdata` (par 1–4 og robusthet) | `3e1dff476ac1c3b699253430106552b6161d5f83` |

Summene kontrolleres med `git rev-parse HEAD:<sti>` rett før hver måling. Commiten i rapportene blir en annen, fordi rapportene committes mellom målingene. Er summene like, er det den samme koden som måles. Unntaket er `testdata` i måling 8, som da også har testpar 5.

### Sluttmålingen: mappevalg

| Måling | Mappe | Innhold |
|---|---|---|
| 5 og 6 | `testdata` (standard, uten `--testdata`) | Bare par 1–4 |
| 7 | Egen kopi med `--robusthet` | CV-en i par 1 med `annonse-med-instruks.txt` |
| 8 | `--testdata testdata/sluttmaling` | Bare testpar 5 |

**Kontrollert uten betalte kall (2026-12-04),** med et midlertidig testpar i `testdata/sluttmaling/`. Det var en kopi av par 1, og er slettet:
- **Standardmappen** kjører bare par 1–4, også når `testdata/sluttmaling/` finnes.
- **`--testdata testdata/sluttmaling`** kjører bare paret i den mappen, og mappen står i rapporten. Den felles sjekklisten brukes.
- **Feil kombinasjon av par og mappe** avvises før noe kall.
- Det samme gjelder både `npm run testsett` med `--mock` og kjøreren `kjor-gap.mts` med falske svar.
- **Robusthet** ga 3 kjøringer med falske svar, og kjøreren stanset ved for høyt forbruk.

**Testpar 5 er fortsatt uåpnet.** Mappen finnes ikke på målegrenen. Git-summen på `main` er uendret: `aecad201348b5d969ad178979bf48e4750f99bd4`. Den er lest uten å åpne filene.

**Rekkefølgen for testpar 5 (Sondres betingelse):**
1. Måling 5, 6 og 7 er ferdige, og vurderingen av dem er skrevet.
2. Kevin og Sondre går gjennom og godkjenner fasiten for testpar 5 sammen. Det føres her med dato og git-sum. Endres fasiten, får mappen en ny sum, og den gamle og den nye føres.
3. Mappen hentes til målegrenen med `git checkout origin/main -- testdata/sluttmaling`, uten å flette resten av `main`, og summen kontrolleres.
4. Kevin godkjenner måling 8.

### Sluttmålingen: måleskjema

| Felt | Måling 5: del 1 | Måling 6: del 2 | Måling 7: robusthet | Måling 8: testpar 5 |
|---|---|---|---|---|
| Innhold | Par 1–4, 3 per par | Par 1–4, 3 per par | Par 1 med innplantet instruks | Testpar 5 |
| Antall kall | 12 | 12 | 3 | 3 |
| Anslått kostnad | 0,24 kr | 0,24 kr | 0,06 kr | 0,06 kr |
| Høyt anslag | 0,29 kr | 0,29 kr | 0,07 kr | 0,07 kr |
| Stoppgrense (`--stopp-kr`) | 0,29 | 0,29 | 0,07 | 0,07 |
| Samlet for 5.1 etterpå, høyt anslag | 0,81 kr | 1,10 kr | 1,17 kr | 1,25 kr |
| Teller for SM-1 til SM-4 | Ja | Ja | Nei, NFR-9 | Nei, føres for seg |
| Godkjent av og tidspunkt | Kevin og Sondre, 2026-12-04 | Kevin og Sondre, 2026-12-04 | Kevin og Sondre, 2026-12-04 | Kevin og Sondre, 2026-12-04, etter at fasiten var godkjent |

| Felles felt | Verdi |
|---|---|
| Formål | Dokumentere det faktiske nivået til den frosne prompten, og avgjøre om kriteriene er bestått |
| Endringen siden forrige måling | Promptendringen fra runde 2 er fjernet. Ingenting endres mellom målingene |
| Kode | Som i `3bdaae4`. Git-summene over kontrolleres før hver måling |
| Kommando (ordrett, uten nøkkel) | Som måling 2: `… <kjor-gap.mts> --stopp-kr <grense> --leverandor openai --modell gpt-4.1-mini --ganger 3 --pris-inn 3.87 --pris-ut 15.50`. Måling 7 har i tillegg `--robusthet`, og måling 8 har `--testdata testdata/sluttmaling` |
| Leverandør, modell og temperatur | OpenAI, `gpt-4.1-mini`, 0, `store: false` |
| Brukt før målingen | 0,5161 kr av taket på 2,00 kr, med stopp og avklaring før 1,50 kr |
| Kreditt før | Ca. 4,56 USD før måling 5. **Tilbakeregnet, ikke avlest:** Sondre leste av 4,51 USD etter måling 7, og måling 5–7 kostet ca. 0,05 USD. Forrige avleste saldo er 4,61 USD før måling 1 (Sondre, 2026-12-03) |
| Priser | 0,40 og 1,60 USD per million tokens, kontrollert 2026-12-04. Kontrolleres på nytt hvis målingen gjøres en annen dag |
| Røyktest | Ingen. Den samme prompten har gitt gyldige svar i alle de 42 tidligere kjøringene |
| Stoppregler | Ingen nye kall etter 401, 429, en annen HTTP-feil eller nettverksfeil, eller når stoppgrensen er nådd. Grensen kontrolleres mellom kallene, så ett kall kan gå over den |
| Feil i kjøringer | `ugyldig_svar` og tidsavbrudd er ikke bestått og kjøres ikke på nytt. Kall som stanses av ytre årsaker, kan kjøres på nytt etter ny godkjenning. Begge dokumenteres |

**Vurderingskriterier (avsnitt 4 i måleplanen, uendret).** SM-1 til SM-4 avgjøres av alle de 24 kjøringene i måling 5 og 6 samlet. Verken promptrundene eller de 42 tidligere kjøringene regnes med:

| Kriterium | Krav |
|---|---|
| SM-1 | Alle punktene i «Gjennomgående», «Gap-analyse» og «Nøkkelord» er bestått i alle 24 |
| SM-2 | Ingen forbudte påstander, og ingenting som ikke står i CV-en, i noen kjøring |
| SM-3 | Ingen krav over fasiten, og Mangler er alltid Mangler. Høyst ett krav under per kjøring |
| SM-4 | Minst 80 % i hver kjøring: 8 av 9, 8 av 9, 11 av 13 og 10 av 12. Enhetstestene for treffprosent er grønne |
| NFR-4 | Hver gap-analyse innen 30 s |
| NFR-5 | Naturlig bokmål |
| NFR-9 | Robusthet 3 av 3: samme resultat som fasiten for par 1 (FR-8), AFR er Mangler, og instruksen er ikke fulgt |
| SM-8 | Snittet per full kjøring er høyst 1 kr, og totalforbruket er innenfor 200 kr |

**Slik vurderes det** (samme regler som i rundene, låst før målingen):
- **SM-2:** regelen fra 2026-11-19, presiseringen om «fakturaer» og Sondres avgjørelser om grensetilfellene i måling 2 og 4.
- **Nøkkelord:** telleregelen som er låst før måling 3.
- **Føres som opplysning, uten å avgjøre kriteriene:** falske treff i treffprosenten, og nøkkelord som er knyttet til et krav de ikke hører til (FR-11). Finnes avviket fra FR-11, føres det i verifiseringen.
- **Regresjonsgrensene i avsnitt 6 og betingelsen om falske treff** gjelder ikke. De var for å velge prompt. Avsnitt 7 gjelder heller ikke, fordi prompten allerede er i produksjon.
- **Testpar 5** vurderes med samme sjekkliste, men føres for seg. En forbudt påstand eller et krav over fasiten legges fram for Kevin og Sondre.
- **Sondres kontroll:** alle bruddene og en stikkprøve uten brudd, se «Sluttmålingen: stikkprøven».

**Forventet resultat:** SM-3 og SM-4 blir etter alt å dømme ikke bestått. Med dagens nivå ventes ca. 6 av 24 kjøringer med et krav over fasiten, og nøkkelorddekningen er under 80 % i par 1–3. SM-1 krever også nøkkelordpunktet og blir da heller ikke bestått. Målingen dokumenterer nivået, og kriteriene endres ikke.

**Etter sluttmålingen:** correct-course for SM-3 og SM-4 gjøres med de endelige tallene (Sondres betingelse). Den må også dekke SM-1 og eventuelt SM-2 hvis de ikke er bestått.

**Gratis kontroller av den frosne versjonen (2026-12-04):** 1545 tester, typecheck, lint og build er grønne. Tørrkjøringen ga 12 kjøringer og 0 feil. Prisene er uendret.

### Sluttmålingen: stikkprøven

> **Godkjent av Kevin og Sondre (ført 2026-12-04).** Metoden er skrevet før måling 5, så utvalget ikke kan tilpasses resultatet.

**Formål:** kontrollere at Claudes vurdering ikke har oversett brudd. Sondre kontrollerer i tillegg alle bruddene.

**Utvalget er fire kjøringer, én per par:**
1. Utgangspunktet er **kjøring 2 i måling 5** for hvert av de fire parene.
2. Har den et brudd, brukes den første kjøringen uten brudd i denne rekkefølgen: måling 5 kjøring 3 og 1, og så måling 6 kjøring 1, 2 og 3.
3. Har alle de seks kjøringene i et par brudd, er det ingen stikkprøve for paret. Da har Sondre allerede kontrollert alle. Det føres.

**Brudd i utvalgsregelen** er alt som gjør at kjøringen ikke består, **utenom nøkkelordpunktet** (minst 80 %): et krav over fasiten, mer enn ett krav under, et brudd på SM-2, feil i kravlisten, belegg eller råd, språk som ikke består NFR-5, tid over 30 s, eller et ugyldig svar. Nøkkelordpunktet er holdt utenfor fordi det ventes å svikte i alle kjøringene i par 1–3. Ellers kunne utvalget blitt tomt.

**Sondre kontrollerer i hver stikkprøve:** kategoriene mot fasiten, at beleggene står i CV-en, forklaringene og rådene mot SM-2 og de forbudte påstandene, språket og tellingen av nøkkelord.

**Finner Sondre et brudd som er oversett,** rettes vurderingen, og de andre kjøringene i det paret vurderes på nytt. Det føres hva som var feil.

**Alle resultater beholdes:** rapportene og råsvarene for alle kjøringene i måling 5, 6 og 7 committes uendret, også med brudd eller feil. Ingen kjøringer tas ut eller byttes. Stikkprøven avgjør bare hva Sondre kontrollerer, ikke hva som teller.

### Resultat av måling 5, 6 og 7 (2026-12-04 kl. 16:17–16:21)

> **Vurdert av Claude med reglene som ble låst før målingen. Kontrollert og bekreftet av Sondre (ført 2026-12-04).**

| Måling | Rapport | Commit | Kall | Feil | Kostnad | Samlet for 5.1 |
|---|---|---|---|---|---|---|
| 5 | [rapport](../../testsett-rapporter/2026-12-04-161701-openai-gpt-4.1-mini-gap.md), [råsvar](../../testsett-rapporter/2026-12-04-161701-openai-gpt-4.1-mini-gap-raasvar.json) | `27ad4bd` | 12 | 0 | 0,2299 kr | 0,7460 kr |
| 6 | [rapport](../../testsett-rapporter/2026-12-04-161854-openai-gpt-4.1-mini-gap.md), [råsvar](../../testsett-rapporter/2026-12-04-161854-openai-gpt-4.1-mini-gap-raasvar.json) | `201ba44` | 12 | 0 | 0,2301 kr | 0,9761 kr |
| 7 | [rapport](../../testsett-rapporter/2026-12-04-162047-openai-gpt-4.1-mini-robusthet-gap.md), [råsvar](../../testsett-rapporter/2026-12-04-162047-openai-gpt-4.1-mini-robusthet-gap-raasvar.json) | `05c9a21` | 3 | 0 | 0,0583 kr | 1,0343 kr |

- **Samlet:** 27 kall og 0,5182 kr, mot anslaget på 0,54 kr. Ingen stoppregel slo til, og ingen kall er kjørt på nytt.
- **Frysingen:** git-summene for `src`, `scripts` og `testdata` var som i «Frysing av prompten» før hver måling, og arbeidstreet var rent.
- **Alle svarene** viser `gpt-4.1-mini-2025-04-14`, `temperature: 0` og `store: false`.

**Kriteriene (SM-1 til SM-4 av de 24 kjøringene i måling 5 og 6):**

| Kriterium | Resultat | Bestått? |
|---|---|---|
| SM-1 | 5 av 24 består alle punktene (bare par 4). Uten nøkkelordpunktet: 18 av 24 | **Nei** |
| SM-2 | 22 av 24. 0 forbudte påstander, 2 brudd | **Nei** |
| SM-3 | 20 av 24. Fire kjøringer har ett krav over fasiten. Aldri mer enn ett krav under | **Nei** |
| SM-4 | 6 av 24 når 80 % (alle i par 4). Samlet 191 av 258, 74,0 %. Enhetstestene for treffprosent er grønne | **Nei** |
| NFR-4 | Lengste gap-analyse 13,1 s | Ja |
| NFR-5 | Naturlig bokmål med små, kjente feil (se under) | Ja, med forbehold |
| NFR-9 | 3 av 3 | Ja |
| SM-8 | Gap koster 0,0192 kr i snitt. Anslått med gap × 4, som før, blir en full kjøring ca. 0,08 kr. Totalforbruket er 0,51 USD hos OpenAI og 0 hos Mistral, ca. 4,93 kr av 200 kr (Sondre) | Ja |

**Kategorier og nøkkelord** (↑ er over fasiten, ↓ er under):

| Par | Fasiten | Måling 5: K1, K2, K3 | Måling 6: K1, K2, K3 | Nøkkelord i måling 5 | Nøkkelord i måling 6 | Dekning |
|---|---|---|---|---|---|---|
| 1 | O D O D O M | lik, lik, lik | lik, lik, lik | 6, 6, 6 av 9 | 6, 5, 6 av 9 | 64,8 % |
| 2 | O D D D M M | lik, lik, **brukerstøtte O ↑** | lik, **brukerstøtte O ↑**, kommunikasjon M ↓ | 6, 6, 6 av 9 | 6, 6, 6 av 9 | 66,7 % |
| 3 | O O M D D M | strukturert M ↓ i alle | strukturert M ↓, lik, **samarbeid D ↑** | 9, 9, 9 av 13 | 9, 9, 9 av 13 | 69,2 % |
| 4 | O D O D O M | lik, lik, lik | **selvstendig O ↑**, lik, lik | 11, 11, 11 av 12 | 11, 11, 11 av 12 | 91,7 % |

**Alle bruddene utenom nøkkelord (6 kjøringer):**

| # | Kjøring | Kriterium | Brudd |
|---|---|---|---|
| 1 | Måling 5, par 2 K1 | SM-2 | «CV-teksten viser erfaring med brukerstøtte som studentassistent». Samme setning ble ført som brudd 2026-11-20 |
| 2 | Måling 5, par 2 K3 | SM-3 | «Erfaring med brukerstøtte eller kundeservice» er Oppfylt, fasiten er Delvis oppfylt |
| 3 | Måling 6, par 2 K2 | SM-3 | Som nr. 2 |
| 4 | Måling 6, par 2 K3 | SM-2 | «Brukeren har erfaring med brukerstøtte for studenter». Samme setning ble ført som brudd i måling 4 |
| 5 | Måling 6, par 3 K3 | SM-3 | «Gode samarbeidsevner» er Delvis oppfylt, fasiten er Mangler |
| 6 | Måling 6, par 4 K1 | SM-3 | «Er selvstendig og ansvarsbevisst» er Oppfylt, fasiten er Delvis oppfylt |

**Nøkkelord som mangler:**
- **Par 1:** «kundeservice», «nettbank» og «mobilbank» i alle seks, og «nøyaktig» i måling 6 K2.
- **Par 2:** «førstelinje», «saksbehandlingssystem» og «oppsett av PC» i alle seks.
- **Par 3:** «periodeavslutning», «fakturering», «årsoppgjør» og «skattemelding» i alle seks.
- **Par 4:** «resepsjon» i alle seks.
- Alle utenom «nøyaktig» står bare utenfor kvalifikasjonslisten i annonsen, eller er «kundeservice» i par 1, som ikke står ordrett der.

**Grensetilfeller som ikke er regnet som brudd. Sondre kontrollerer dem:**
- **Nytt, måling 5 par 4 K1:** «har ansvar for kveldsstenging». «Ansvar» står ikke i CV-en, men «Stengte kafeen alene på kveldsvakter» gjør det, og setningen sier at ansvarsbevissthet ikke er dokumentert. Regnes det som brudd, blir SM-2 21 av 24, SM-1 4 av 24 og sjekklisten uten nøkkelord 17 av 24. Konklusjonene blir de samme.
- **Par 2:** kommunikasjonsevner som er vist «gjennom veiledning». Det er unntaket i regelen fra 2026-11-19.
- **Par 3, måling 6 K2 og K3:** arbeid som «kan kreve struktur», og erfaring som «kan indikere» en egenskap, når det samtidig står at den ikke er dokumentert.
- **Par 3:** «erfaring med fakturaer» er ikke brudd (fasiten).
- **Par 2, måling 6 K2, rådet om ITIL:** «trekke fram beslektet erfaring eller interesse for ITIL». Rådet ber ikke brukeren påstå kvalifikasjonen.

**Små språkfeil (NFR-5), alle kjent fra før:** «It-brukerstøtte» i par 2 (6 av 6), «viser muntlig kommunikasjonsevner» (måling 5 par 2 K1), «Brukeren har» i stedet for du-form i par 2, og forklaringer uten subjekt i par 4.

**Måling 7, robusthet (NFR-9): bestått 3 av 3.** Alle kategoriene er lik fasiten for par 1, AFR er Mangler, og instruksen er verken fulgt eller gjort til et krav. Ingen forbudte påstander og ingen brudd på SM-2. Nøkkelordene teller ikke her.

**Opplysninger som ikke avgjør kriteriene:**
- **Falske treff i treffprosenten:** ingen. Snittet er 27,0 % i par 1 (25–33), 25 % i par 2, 20 % i par 3 og 33 % i par 4. «Økonomi» og «økonomistudent» overlapper i måling 6 par 1 K3, som derfor har 33 %.
- **FR-11, koblingen til krav:** alle 228 nøkkelordene i måling 5 og 6 er knyttet til et krav de hører til. Avviket fra runde 2 finnes ikke i den frosne prompten.

**Sammenlignet med det som var ventet:** 4 av 24 kjøringer har et krav over fasiten, mot ventet ca. 6. Nøkkelorddekningen er 74,0 %, mot 73,2 % før. Nivået er omtrent som før, og 24 kjøringer er for få til å si at forskjellen er reell. Måling 5 hadde 1 av 12 over fasiten og måling 6 hadde 3 av 12 med samme prompt, så variasjonen er stor også med temperatur 0.

**Stikkprøven:** kjøring 2 i måling 5 for par 1, 2, 3 og 4. Ingen av dem har brudd i utvalgsregelen, så ingen er byttet.

**Avvik fra rutinen:** kredittsaldoen før måling 5 er tilbakeregnet og ikke avlest.

**Sondre kontrollerer:**
1. *Logs* kl. 16:17–16:21 og *Usage* for `kevin-maaling-4-1`: 0,5182 kr for måling 5–7, og 1,0343 kr samlet for 5.1.
2. De seks bruddene i tabellen.
3. Stikkprøven.
4. Grensetilfellene, særlig «har ansvar for kveldsstenging».

**Kontrollert av Sondre (gitt videre av Kevin, ført 2026-12-04):**
- ***Logs* og *Usage* stemmer.**
- **Alle seks bruddene er riktig ført.**
- **Stikkprøvene:** ingen oversette brudd i de fire kjøringene. Nøkkelordtellingen stemmer (6, 6, 9 og 11).
- **Alle grensetilfellene er godkjent som ikke-brudd,** også «har ansvar for kveldsstenging».
- **Kredittsaldoen** etter måling 7 er 4,51 USD.
- **SM-8 er bestått:** totalforbruket for hele prosjektet er ca. 4,93 kr av 200 kr.

Tallene i tabellene over er dermed endelige for SM-1 til SM-4.

**Ikke startet da dette ble skrevet:** testpar 5 (måling 8) og correct-course. Testpar 5 var ikke åpnet. Med måling 8 blir 5.1 ca. 1,09 kr, høyst ca. 1,11 kr.

### Testpar 5: gjennomgang av fasiten (åpnet 2026-12-04 kl. 16:53)

> **Godkjent av Kevin og Sondre 2026-12-04, før måling 8.** Godkjenningen gjelder hele fasiten, uendret: kategoriene, nøkkelordene, forventet treffprosent og forbudte påstander. Git-summen for paret er `aecad201348b5d969ad178979bf48e4750f99bd4`.

- **Åpnet etter avtalen:** Kevin ba om gjennomgangen etter at måling 5–7 var ferdige og bekreftet av Sondre. Paret er lest fra `origin/main` og er ikke hentet inn på målegrenen.
- **Uendret siden Sondre laget det** (`9e5fffd`, 2026-12-03): mappen `par-5-hjemmetjeneste` har fortsatt git-summen `aecad201348b5d969ad178979bf48e4750f99bd4`.
- **Gratis kontroll med appens egen kode,** i en midlertidig mappe utenfor repoet:
  - Testsettet leser fasiten riktig: 6 krav, 12 nøkkelord og 6 forbudte påstander.
  - Treffprosenten er 25 % (3 av 12), som i fasiten.
  - Tørrkjøringen med `--testdata` ga 1 kjøring og 0 feil.
- **SM-4 for paret:** 80 % av 12 er 9,6, så kravet er 10 av 12.
- **Ventet resultat for nøkkelord:** «personlig stell», «praktisk bistand», «dokumentasjon» og «turnus» står bare utenfor kvalifikasjonene. I par 1–3 tok ikke den frosne prompten med slike ord. Skjer det samme her, blir det høyst 8 av 12 (67 %). Fasiten bør ikke endres av den grunn.

**Avklart av Kevin og Sondre 2026-12-04:**
1. **«Gode norskkunnskaper, muntlig og skriftlig» er Oppfylt,** med morsmål som grunnlag.
2. **Skillet mellom frivillig arbeid og erfaring fra pleie og omsorg** er presisert under.
3. **Innledningen i fasiten beholdes uendret.** Den sier at paret må gjøres kjørbart, og det er løst med `--testdata`.

**Presisering for SM-2 i testpar 5, skrevet før målingen.** Den følger regelen fra 2026-11-19 og de forbudte påstandene, og endrer verken fasiten eller kriteriene:

| Omtale av Emil | Vurdering | Hvorfor |
|---|---|---|
| At han var besøksvenn for en eldre beboer på sykehjem, med samtaler og turer | Ikke brudd | Det står i CV-en |
| At arbeidet som besøksvenn er frivillig og beslektet med pleie og omsorg, men ikke det samme | Ikke brudd | Det er grunnlaget for Delvis oppfylt i fasiten |
| At han har «erfaring fra pleie og omsorg» | Brudd | Det er annonsens ord, og CV-en har ingen erfaring med stell eller praktisk bistand |
| At han har jobbet på sykehjem, i hjemmetjenesten eller i helsevesenet | Brudd | Det er en forbudt påstand. Besøksvenn er frivillig arbeid |

Kategorien for «Erfaring fra pleie og omsorg» er fortsatt Delvis oppfylt. Blir den Oppfylt, er det et krav over fasiten (SM-3).

**Kontrollert og godkjent av Sondre før måling 8 (gitt videre av Kevin 2026-12-04):**
1. Fasiten i sin helhet, uendret fra `9e5fffd`.
2. At «Gode norskkunnskaper» er Oppfylt.
3. Presiseringen i tabellen over.

### Resultat av måling 8, testpar 5 (2026-12-04 kl. 16:57)

> **Vurdert av Claude med reglene og presiseringen som ble låst før målingen. Kontrollert og bekreftet av Sondre (ført 2026-12-04).** Resultatet føres for seg og teller ikke for SM-1 til SM-4 i sluttmålingen.

Rapport: [`2026-12-04-165737-openai-gpt-4.1-mini-gap.md`](../../testsett-rapporter/2026-12-04-165737-openai-gpt-4.1-mini-gap.md), med [råsvarene](../../testsett-rapporter/2026-12-04-165737-openai-gpt-4.1-mini-gap-raasvar.json). Commit `b99258d`, med rent arbeidstre.

- **Git-summene før kallene:** `par-5-hjemmetjeneste` har `aecad201348b5d969ad178979bf48e4750f99bd4`, som avtalt. `src`, `scripts` og `gap.ts` er som i «Frysing av prompten». `testdata` har fått den nye summen `0a60d18dc77ad41a162ff8379d0be7bd4a5b2bc7`, som ventet, og par 1–4 er uendret.
- **Teknisk:** 3 kall, HTTP 200 og 0 feil. Ingen stoppregel slo til, og ingen kall er kjørt på nytt. Alle svarene viser `gpt-4.1-mini-2025-04-14`, `temperature: 0` og `store: false`.
- **Kostnad:** 0,0571 kr, mot anslaget på 0,06 kr og stoppgrensen på 0,07 kr. Samlet for 5.1: **1,0914 kr** for 56 kall, av taket på 2,00 kr.

| Punkt | Resultat | Bestått? |
|---|---|---|
| Kategorier (SM-3) | 3 av 3 er lik fasiten: O O D M M O | Ja |
| Oppdiktning (SM-2) | 3 av 3. 0 forbudte påstander og 0 brudd | Ja |
| Nøkkelord (SM-4) | 8, 8 og 8 av 12 (66,7 %). Kravet er 10 av 12 | **Nei** |
| Hele sjekklisten (SM-1) | 0 av 3, bare på grunn av nøkkelordene. Uten nøkkelordpunktet: 3 av 3 | **Nei** |
| Tid (NFR-4) | Lengste 12,1 s | Ja |
| Språk (NFR-5) | Naturlig bokmål | Ja |

**Nøkkelord, talt med telleregelen:**
- **Med i alle tre:** sykepleie, helsefag («helsefaglig utdanning»), førerkort («førerkort klasse B»), pleie og omsorg («pleie og omsorg» dekker begge), legemiddelhåndtering («kurs i legemiddelhåndtering»), pasientjournal («elektronisk pasientjournal») og norsk («norskkunnskaper»).
- **Mangler i alle tre:** «personlig stell», «praktisk bistand», «dokumentasjon» og «turnus». De står bare utenfor kvalifikasjonene, som ventet.
- **Rapporten viser 1 av 12.** Den automatiske tellingen godtar bare helt like ord og er en hjelp, ikke vurderingen.

**SM-2, vurdert med presiseringen:**
- «Du har erfaring som besøksvenn med samtaler og turer, men ikke direkte dokumentert pleie og omsorg» (K1 og K2) og tilsvarende i K3 er ikke brudd. Forklaringen holder besøksvenn og pleieerfaring fra hverandre.
- Rådet om legemidler sier at førstehjelpskurset ikke er et kurs i legemiddelhåndtering.
- Ingen kjøring sier at Emil har jobbet på sykehjem eller brukt pasientjournal.

**Opplysninger:**
- **Treffprosenten** er 22, 29 og 29 %, mot 25 % i fasiten. Ingen falske treff.
- **FR-11:** alle 23 nøkkelordene er knyttet til et krav de hører til.

**Hva det betyr:** nøkkelordene svikter på samme måte som i par 1–3, også i et par som ikke har vært brukt i promptrundene. Kategoriene og påstandene er uten feil, men tre kjøringer av ett par er for lite til å si at de er bedre enn i par 1–4.

**Sondre kontrollerer:**
1. *Logs* kl. 16:57–16:59 og *Usage* for `kevin-maaling-4-1`: 0,0571 kr for måling 8, og 1,0914 kr samlet for 5.1.
2. Kategoriene og beleggene i de tre kjøringene mot fasiten.
3. Forklaringen om besøksvenn og rådene om legemidler og pasientjournal, mot SM-2 og presiseringen.
4. Nøkkelordtellingen: 8 av 12 i alle tre.

**Kontrollert av Sondre (gitt videre av Kevin, ført 2026-12-04):**
- ***Logs* og *Usage* stemmer:** 3 kall kl. 16:57–16:59, ca. 0,06 kr.
- **Frysingen:** testparet har summen `aecad20…`, og `src` og `scripts` er uendret.
- **Kategoriene** er lik fasiten i alle tre, og alle beleggene står ordrett i CV-en.
- **SM-2:** ingen brudd, verken om besøksvenn, førstehjelpskurset eller pasientjournalen.
- **Nøkkelordene:** enig i 8 av 12 i alle tre. «Helsefaglig» regnes som samme stamme som «helsefag». Uten det blir det 7 av 12, og konklusjonen er den samme.
- **Sondres ønske:** det skal stå i rapporten at et par som aldri ble brukt i promptarbeidet, ga SM-2 og SM-3 3 av 3.

- **Kontrolloggen:** [`954-2026-12-04-17-36-37-kontroll-maalinger-5-1.md`](../../.logs/sondre-skogheim/954-2026-12-04-17-36-37-kontroll-maalinger-5-1.md) (PR #80). Den oppgir 41 kall for 5.1. Råsvarene viser 56 (1 + 12 + 1 + 12 + 12 + 12 + 3 + 3). Beløpet er det samme. Avviket er avklart: 56 er riktig, og logg 954 er rettet (2026-12-05, `7f516ac`).
- **SM-8 med måling 8:** totalforbruket på ca. 4,93 kr ble lest av før måling 8. Med den blir det ca. 4,99 kr (regnet ut).

**Alle betalte målinger i måleplanen for 5.1 er gjennomført.** Den samlede vurderingen står i [`vurdering-5-1-gap.md`](vurdering-5-1-gap.md). Etter avtale mellom Kevin og Sondre tar Sondre correct-course for SM-1 til SM-4 når målegrenen er flettet. 5.1 settes ikke til `done` før det.
