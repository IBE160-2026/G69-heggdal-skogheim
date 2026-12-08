# Disposisjon for refleksjonsrapporten

**Status:** bygget om etter emnets mal 2026-12-05 (Sondre, med Claude). Første utkast var fra 2026-12-03. Kevin og Sondre skriver selve teksten. Disposisjonen samler punktene fra `issues.md`, retroene, vurderingene og endringsforslagene, med kilde per punkt.

**Krav fra emnet:**
- Rapporten følger malen `reflection-report-template.md`, og overskriftene under er malens.
- Lengden er 3000–5000 ord, og ordantallet oppgis til slutt.
- Fristen er 2026-12-15, samme dag som appen.
- Rapporten teller 30 % av karakteren. Appen og repoet teller 70 % (sensorveiledningen for del 1).

**Merket «Mangler stoff»:** avsnitt der det ennå ikke finnes punkter i repoet. Der skriver dere ut fra egne erfaringer.

**Venter på:**
- Story 5.3: medstudenttesten og den endelige verifiseringstabellen.
- ~~Story 5.4: resultatet for brevet med egen CV.~~ Ferdig 2026-12-05: F (se avsnitt 3.1, kandidat 1 og «Videre arbeid»).

Tallene under gjelder 2026-12-05. Sluttallene fra 5.1 står i `vurdering-5-1-gap.md` og i correct-course 2026-12-05 (`sprint-change-proposal-2026-12-05.md`).

---

## 1. Gruppeinformasjon

- **Gruppenavn:** G69
- **Gruppemedlemmer:** Kevin Heggdal og Sondre Skogheim. Student-ID eller e-post fyller dere inn selv. Det skal ikke inn i repoet.
- **Dato:** innleveringsdatoen.

---

## 2. Utviklingsprosessen

### 2.1 Oversikt over prosjektet

- **Målet** (product brief og PRD §1): en CV-assistent som sammenligner CV-en med en stillingsannonse uten å dikte opp.
- **Levert for egen CV i v1:** gap-analysen og nøkkelordene. Brevet, CV-forbedringene og ATS-forslagene er slått av for egen CV, også på serveren.
  - Kilder: `README.md` («Hva egen CV får i v1»), `sprint-change-proposal-2026-12-01.md` (brevet), `sprint-change-proposal-2026-12-02.md` (CV-forbedringene og ATS).
- **Demoeksempelet** har alle fire fanene.
- **Verifiseringen:** status per krav står i `verifisering-sm-9.md`. Ta med andelen bestått, ikke bestått og kuttet når 5.3 er ferdig.

### 2.2 Arbeidsmetodikk

- **Arbeidsdelingen:**
  - Kevin hadde målingene og kjøreboka.
  - Sondre hadde de fleste storyene i appen, kontrollene og produksjonen.
  - Skriv hvordan beslutninger ble tatt mellom dere.
- **Samarbeidsverktøy:**
  - Git og GitHub: én grein og én PR per story, ca. 86 PR-er og ca. 570 commits fra 2026-09-07.
  - Gjennomgang av den andres PR før fletting.
  - Discord for meldinger, og for nøkler som ble slettet etterpå.
  - Hvordan det fungerte: **mangler stoff**.
- **Bruk av KI i prosessen:**
  - Claude Code med BMAD-skills for planlegging, kode, tester og gjennomgang.
  - Sesjonslogger per person i `.logs/`, med åpne punkter i `issues.md`.
  - Sikkerhetsregler: nøkler ble aldri delt i chat eller repo, KI fikk aldri flette eller pushe til main, og bare fiktive testdata ble brukt.

### 2.3 Teknologi og verktøy

- **Frontend:** Next.js 16, React og TypeScript, med Tailwind CSS, shadcn/Radix og lucide-ikoner.
- **Backend:** API-ruter i Next.js og Vercel AI SDK. Validering med zod. Filinnlesing med pdfjs-dist og mammoth.
- **Database:** ingen. Appen lagrer ingenting (PRD §6, `kontroll-5-2.md`).
- **Språkmodell i appen:** OpenAI `gpt-4.1-mini-2025-04-14` med temperatur 0 og `store: false`. Mistral ble vurdert.
- **KI-verktøy i utviklingen:** Claude Code.
- **Andre verktøy:** VS Code, BMAD, Vitest og Testing Library, ESLint, Vercel og GitHub.

### 2.4 Utviklingsfaser

Malen ber om *alle* stegene og promptene. Vis til der de ligger, i stedet for å lime dem inn:
- sesjonsloggene i `.logs/`
- specene per story i `_bmad-output/implementation-artifacts/`
- PR-beskrivelsene

**Fase 1: Planlegging**
- Product brief, research, PRD, UX-design, arkitektur og epics med stories (`_bmad-output/planning-artifacts/`).
- Faglærers tilbakemelding førte til correct-course 2026-11-18.
- Hvordan dere brukte KI her, med eksempler på prompter fra loggene: **mangler stoff**. Velg 2–3 typiske.

**Fase 2: Utvikling**
- Fem epics:
  1. Innlesing og maskering
  2. Gap-analysen og leverandørvalget
  3. Brevet
  4. CV-forbedringer og ATS
  5. Testsett, kontroll og medstudenttest
- Arbeidsflyten per story: spec før kode, med beslutninger fra mennesker i en låst del. Deretter bmad-build, gjennomgang i tre lag med triagelogg, PR, gjennomgang hos den andre og fletting.
- Betalte målinger etter kjøreboka (`kjorebok-betalte-tester.md`).
- Retroer: epic 2 (`epic-2-retro-2026-11-30.md`) og epic 3–4 (`epic-3-4-retro-2026-12-04.md`).
- Fire correct-course: 2026-11-18, 2026-12-01, 2026-12-02 og 2026-12-05. Det betyr at planen ble endret etter målingene, ikke på grunn av tid.

---

## 3. Utfordringer og løsninger

### 3.1 Tekniske utfordringer

Velg 2–3. For hver: problem, løsning og hva KI-en gjorde.

**Kandidat 1: Modellen diktet opp i brevet og CV-forbedringene**
- **Problem:**
  - Brevet oppfylte ikke SM-2 etter tre versjoner av prompten (`vurdering-3-2-brev.md`).
  - CV-forbedringene ga 10 A og 19 B i første måling og 0 A og 6 B i runde 1. 36 av 46 forslag var uten reell nytte (`vurdering-4-1-cv.md`).
  - ATS-forslagene ga 6 A og 15 B i 36 forslag. Annonsens ord ble skrevet inn i den nærmeste CV-linjen (`vurdering-4-2-ats.md`).
- **Løsning:**
  - Delene ble slått av for egen CV (correct-course 2026-12-01, 2026-12-02 og 2026-12-03).
  - Senere kom en sperre på serveren for brevet (retro epic 3–4, F1, `spec-retro-f1-brevsperre-egen-cv.md`).
  - **Story 5.4** prøvde en sterkere modell for brevet (E, `gpt-4.1`, uendret prompt). Resultatet:
    - Ingen funn i klasse A eller B i 13 brev. Lengden, plassholderne og grammatikken ble bedre.
    - Klasse C økte, fra 10 funn i 7 av 12 brev i 3.2 til 2–4 funn i hvert av de 12 brevene.
    - En systematisk tittelfeil («Kundehandler» for «Kundebehandler» i alle fem brevene for par 1) stoppet E på punkt 2 i kriteriet.
    - Kevin og Sondre valgte sammen F framfor C-fjerne (beslutning 5 i `maaleplan-5-4-brev.md`). Brevet forblir av for egen CV (`vurdering-5-4-brev.md`).
- **KI sin rolle:**
  - Den lille modellen holder seg til belegget når den bare klassifiserer (gap), men legger til ting når den skriver fritt.
  - Den sterkere modellen diktet ikke opp, men skrev lengre og la oftere til små egenskaper og sammenhenger som CV-en ikke dokumenterer (klasse C). Det er et poeng til refleksjonen: bedre på det som ble målt strengt, ikke på alt.
  - Claude fant sperrehullet i retroen.

**Kandidat 2: Leverandørvalget**
- **Problem:** fem målerunder mellom Mistral og OpenAI.
- **Løsning:** OpenAI `gpt-4.1-mini` med temperatur 0 (AD-11).
- **KI sin rolle:** `gpt-5-mini` krevde verifisert organisasjon og ignorerte temperaturen.
- Kilder: `vurdering-2-4-leverandorvalg-runde-1.md` til `-5.md` og `vurdering-2-4-leverandorvalg.md`.

**Kandidat 3: Nøkkelord og krav over fasiten i sluttmålingen (5.1)**
- **Problem:** to promptrunder, én for SM-3 og én for SM-4.
- **Løsning:** begge ble forkastet etter regresjonsgrenser som var låst på forhånd, og prompten ble frosset og målt.
- **KI sin rolle:** **mangler stoff**.
- Kilder: `maaleplan-5-1-gap.md` og `vurdering-5-1-gap.md`.

**Andre mulige:**
- En feil nøkkel i Vercel ga 502 i produksjonen (retro P5).
- README-en ble limt inn i stedet for testfilen (retro P1, se 3.3).

### 3.2 Samarbeidsutfordringer

- **Mangler stoff.** Mulige tema:
  - koordinering av greiner, for eksempel konflikter i `deferred-work.md` mellom parallelle PR-er
  - hvem som eier målingene
  - rekruttering av medstudenter til testen (retro P6)

### 3.3 KI-spesifikke utfordringer

- **Feil fakta fra KI:**
  - README-en stemte ikke med PRD §1 og ble rettet av mennesker (PR #50).
  - Antall kall i kontrolloggen for 5.1 var feil (41 i stedet for 56), og Kevin oppdaget det.
- **Feil i prosessen rundt KI-kall:**
  - README-en ble limt inn i stedet for testfilen. Det kostet tre dager og en unødvendig endring i prompten (retro P1).
  - Endringer i prompten ble målt samlet (P2).
  - 12 av 12 på én kjøring var delvis flaks (P3).
- **Inkonsistent kvalitet fra språkmodellen:** måling over flere kjøringer ble innført (retro-tiltak 3 og story 5.1).
- **Håndtering:**
  - kjøreboka for betalte tester, der Kevin godkjenner hver måling, og hver måling har et tak og en stopp
  - kontroll av inndata før kallet
  - én endring i prompten per måling

---

## 4. Kritisk vurdering av KI sin påvirkning

### 4.1 Fordeler med KI-assistanse

- **Effektivitet og produktivitet:**
  - KI var god til kode, tester, gjennomgang og dokumentasjon.
  - Eksempler: 1588 tester, nesten alle med krav-ID i navnet, og spec per story.
- **Læring og forståelse:** **mangler stoff**. Skriv hva dere lærte, for eksempel om evaluering av språkmodeller, personvern og testing.
- **Kvalitet på koden:**
  - Gjennomgangen i tre lag fant reelle feil før fletting (triageloggene i specene).
  - Retroen for epic 3–4 fant sperrehullet for brevet.

### 4.2 Begrensninger og ulemper

- **Kvalitet og pålitelighet:**
  - Språkmodellen i appen diktet opp (avsnitt 3.1).
  - Claude Code tok feil i fakta (avsnitt 3.3).
  - Funnene ble oppdaget med fasiter, A/B-klassifisering, stikkprøver og gjennomgang hos den andre.
- **Avhengighet og forståelse:** **mangler stoff**.
- **Kreativitet og problemløsning:** **mangler stoff**.

### 4.3 Sammenligning: med og uten KI

- **Mangler stoff.** Spørsmål å svare på:
  - Ville omfanget (fem epics, testsett, betalte målinger) vært mulig?
  - Hvilke deler hadde vært lettere uten KI, for eksempel å unngå oppdiktning i appen?

### 4.4 Samlet vurdering

- Var KI en netto positiv faktor?
- Den viktigste lærdommen kan være at mennesker må eie avgjørelsene og målekriteriene, og at kriteriene låses før man ser tallene (kjøreboka og måleplanen for 5.1).

---

## 5. Etiske implikasjoner

### 5.1 Ansvar og eierskap

- Dere er ansvarlige for koden. Det ble sikret ved at KI aldri flettet, hver PR ble gjennomgått, og avgjørelser ble tatt av mennesker (beslutningsark, låste deler i specene).
- Opphavsrett: **mangler stoff**.

### 5.2 Transparens

- KI-bruken er dokumentert i sesjonsloggene, specene, PR-ene og co-author-linjene i commitene.
- Overfor brukeren:
  - Personvernboksen sier hvilken leverandør som brukes (FR-5).
  - Kjente svakheter står åpent i README og i verifiseringstabellen.
- **Valget:** vi slo av funksjoner heller enn å vise noe som dikter opp. Begrunn hvorfor det var riktig for et verktøy for jobbsøkere.

### 5.3 Påvirkning på læring og kompetanse

- **Mangler stoff.**

### 5.4 Arbeidsmarkedet

- **Mangler stoff.**
- T3 i brukertesten innvendte at ChatGPT kan gjøre det samme (`brukertest-2-8-resultater.md`). Det kan brukes som innfallsvinkel.

### 5.5 Datasikkerhet og personvern

- **Data delt med KI-verktøy:**
  - Bare fiktive CV-er og annonser i testene.
  - Ingen nøkler i chat. `.env.local` ble aldri lest av Claude.
- **Tredjelandsoverføring:**
  - OpenAI ligger i USA, med OpenAI Ireland Ltd. som avtalepart. PRD §6 foretrekker EU/EØS når kvaliteten er god nok.
  - Hvorfor valgte vi likevel OpenAI? Kilder: Kevins logg 992 og PRD §6.
- **Lagring hos leverandøren:**
  - `store: false` kom sent, og 56 forespørsler med fiktive data ble lagret (retro P4).
  - Perioden for misbrukslogger er bare dokumentert for OpenAI (30 dager). Mistral oppgir ingen (`deferred-work.md`).
- **Tiltak i appen:**
  - maskering av fødselsnummer før kallet (FR-6)
  - ingen lagring i nettleseren
  - ingen CV-tekst i loggene
  - ingen IP-adresse i Vercel
  - ingen nøkkel i bundle eller historikk (`kontroll-5-2.md`)

---

## 6. Teknologiske implikasjoner

### 6.1 Kodekvalitet og vedlikehold

- **Mangler stoff.** Mulige poeng:
  - Lagdelingen (AD-2) gjør koden lett å følge.
  - Flaggene for egen CV ligger samlet i `egenCvFlagg.ts`.
  - Prompter og fasiter er versjonert sammen med testsettet.

### 6.2 Standarder og beste praksis

- **Utdaterte eller dårlige forslag:**
  - `gpt-5-mini` ignorerte temperaturen.
  - En promptendring brøt låste regresjonsgrenser (5.1).
  - Flere mangler ble først fanget i gjennomgangen. Se triageloggene.
- **Validering av forslag:**
  - Sporbarhet fra FR-ID til test og commit (NFR-10).
  - Stikkprøven 2026-12-03 for 1.2, 1.5 og 1.6 (`verifisering-sm-9.md`).

### 6.3 Fremtidig utvikling

- **Modellutfasing:** `gpt-4.1-mini` stenges 2027-01-14 (`kjente-svakheter-2-4.md`, avsnitt 10). Det viser hvor raskt grunnlaget under en KI-app endrer seg.
- Anbefalinger: **mangler stoff**.

---

## 7. Konklusjon og læring

### 7.1 Viktigste lærdommer

Kandidater:
1. Lås kriterier, antall runder og stopp før målingen (kjøreboka, `maaleplan-5-1-gap.md`).
2. Mål over flere kjøringer. Én kjøring kan være flaks (P3).
3. En liten modell klassifiserer godt, men skriver ikke fritt uten å dikte opp.
4. Spec før kode, med avgjørelser fra mennesker i en låst del.
5. Kontroller standardinnstillinger og inndata før første betalte kall (P1, P4).

### 7.2 Hva ville dere gjort annerledes?

- **Tekniske valg:** vurdert en sterkere modell for de friere tekstene tidligere, i stedet for flere runder med prompten (3.2, 4.1).
- **Bruk av KI:**
  - sjekket standardene for lagring hos leverandøren før første betalte kall (P4)
  - målt over flere kjøringer fra starten (P3, retro-tiltak 3)
  - kontrollert inndataene før kallet (P1)
- **Samarbeid og organisering:**
  - rekruttert medstudenter én om gangen og spurt direkte om «Mangler» (P6)
  - eventuelt hatt en retrospektiv for epic 1 også

### 7.3 Anbefalinger

- Bygg anbefalingene på 7.1 og 7.2. **Mangler stoff** utover det.

### 7.4 Personlig refleksjon (individuelt)

- **Kevin Heggdal:** skriver selv.
- **Sondre Skogheim:** skriver selv.

---

## 8. Vedlegg (valgfritt)

- Skjermbilder: `docs/skjermbilder/`. Nye kommer i 5.3.
- Lenke til GitHub-repoet.
- **Videre arbeid:**
  - brevet for egen CV: 5.4 endte med F. Neste forsøk kan være C-fjerne (et kontrollkall som fjerner udokumenterte påstander), som ikke ble prøvd
  - sterkere modell for CV-forbedringene og nøkkelorddekningen
  - eventuelt en EU-leverandør
  - modellbytte før 2027-01-14

---

## Tall som skal inn (stoff til 2.1, 3.1 og 4.2)

Hvert punkt bør si hva målet var, hva vi målte, hvorfor det er godtatt, og hva vi ville gjort annerledes.

- **SM-1 til SM-4 (gap-analysen), sluttmålingen i 5.1:**
  - 24 kjøringer med frosset prompt.
  - SM-1: 5 av 24, og 18 av 24 uten nøkkelordpunktet.
  - SM-2: 22 av 24.
  - SM-3: 20 av 24, med ett krav over fasiten i fire kjøringer.
  - SM-4: 6 av 24, med samlet dekning 74,0 %.
  - Godtatt som kjente svakheter (correct-course 2026-12-05). Skal stå tydelig, slik begge `issues.md` sier.
- **Testpar 5,** som aldri ble brukt i promptarbeidet: SM-2 og SM-3 3 av 3, og nøkkelordene 8 av 12.
- **NFR-4:** lengste gap-kjøring 13,1 s, mot kravet på 30 s.
- **Kostnad (SM-8, NFR-3):** ca. 0,02 kr per kjøring med egen CV i v1 (bare gap-analysen), og ca. 0,08 kr med alle fire delene, mot kravet på 1 kr. Ca. 4,99 kr for hele prosjektet til og med 5.1, og målingene i 5.4 i tillegg.
- **SM-2 for brevet, CV-forbedringene og ATS:** se avsnitt 3.1.
- **Story 5.4 (brevet med `gpt-4.1`):**
  - Ikke bestått på punkt 2 (feil stilling i 3 av 12 brev).
  - Punkt 1 (ingen funn i klasse A eller B), kostnaden (0,108 kr per kjøring), svartiden (høyst 6,8 s) og robustheten er bestått.
  - F er valgt, og brevet forblir av.
  - Forbruket 5. desember er avlest til 0,12 USD (rapportene regner 1,3635 kr, et øvre anslag). Det kommer i tillegg til ca. 4,99 kr over.
- **SM-10 (brukertesten i 2.8):**
  - 2 av 3 svarte ja, akkurat på grensen, og T4 hadde et forbehold.
  - Det ble 7 analyser mot maks 6.
  - T1 var en kjenning, ikke en medstudent.
  - Kilder: `brukertest-2-8-resultater.md`, `beslutningsgrunnlag-2-8-sm-10.md` og retro P6.
  - Medstudenttesten i 5.3 legges til her.
