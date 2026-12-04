---
title: 'Story 5.1: Testsettet på den endelige versjonen'
type: 'feature'
created: '2026-12-03'
status: 'in-progress'
route: 'dispatch'
review_loop_iteration: 0
baseline_commit: 'e4cb450'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/maaleplan-5-1-gap.md'
  - '{project-root}/_bmad-output/implementation-artifacts/kjorebok-betalte-tester.md'
  - '{project-root}/_bmad-output/implementation-artifacts/epic-5-context.md'
  - '{project-root}/_bmad-output/implementation-artifacts/kjente-svakheter-2-4.md'
---

> **Låst 2026-12-03.** Kevin og Sondre har godkjent måleplanen.

## Intent

**Problem:** Gap-analysen er den eneste delen som er på for egen CV i v1, og den oppfyller ikke SM-1 til SM-4. 10 av 42 kjøringer med dagens prompt har et krav over fasiten, og nøkkelorddekningen er 73 % mot kravet på 80 %. Story 5.1 skal vise hvordan den endelige versjonen gjør det.

**Approach:** Forbedre gap-prompten i høyst to målte runder, frys den, og gjør en egen sluttmåling. Tallene, grensene og rekkefølgen står i [måleplanen](maaleplan-5-1-gap.md), som gjelder ved tvil.

**Realiserer:** SM-1, SM-2, SM-3, SM-4, SM-8, NFR-3, NFR-4, NFR-5 og NFR-10. I tillegg gjentas NFR-9 for gap-analysen.

## Boundaries & Constraints

**Always:**
- Én generell endring i prompten per runde, uten ord eller eksempler fra testparene.
- Rundene, sluttmålingen og det nye testparet holdes atskilt. Bare sluttmålingen avgjør SM-1 til SM-4.
- Hver betalte måling godkjennes av Kevin for seg. Taket er 2,00 kr, med stopp og avklaring før 1,50 kr.
- Rent arbeidstre, og commiten står i rapporten. Råsvar lagres også når et kall feiler (lærdom fra 4.2).
- Bare fiktive testdata. Nøkkelen ligger bare i `.env.local`, og verdien vises aldri.

**Ask First:**
- Ordlyden i hver promptendring, og alle valg som ikke er avgjort av måleplanen.
- Push, PR, fletting og produksjonssetting.

**Never:**
- Endre målekriteriene, fasittabellene, nøkkelordlistene eller de forbudte påstandene.
- Endre prompten etter frysingen, eller gjøre en tredje runde.
- Åpne det nye testparet (`testdata/sluttmaling/` på `main`), eller flette `main` inn i grenen, før prompten er frosset og sluttmålingen er ferdig.
- Endre modellen, temperaturen, flaggene for egen CV eller promptene for brev, CV og ATS.

## Code Map

- `src/lib/llm/prompter/gap.ts`: `GAP_INSTRUKS`, det eneste som endres i rundene
- `src/lib/llm/felles.ts`: kommentaren til `TEMPERATUR` er utdatert (verdien endres ikke)
- `scripts/kjor-testsett.ts`: målingen. `--testdata <mappe>` velger mappen med testparene. Uten flagget er målingen som før
- `testdata/par-3-regnskap/fasit.md`: presiseringen om «fakturaer»
- Kjøreren for målingene ligger utenfor repoet, som i 4.2. Den bruker `kjorTestsett` uendret og legger til råsvar og kostnadsvakt

## Tasks

**Før godkjenningen (uten betalte kall):**
- [x] Måleplan med dagens nivå, regresjonsgrenser, produksjonskrav og kostnad
- [x] Presiseringen om «fakturaer» i fasiten for par 3
- [x] Gratis kontroller (se under)
- [x] Sondre har godkjent måleplanen og presiseringen (2026-12-03)

**Etter godkjenningen:**
- [x] Sondre har laget det nye testparet (PR #79)
- [x] Kjører med råsvar og kostnadsvakt, prøvd uten nettverk
- [x] `--testdata` i testsettet, så det nye testparet kan kjøres fra sin egen mappe
- [x] Kontroll av prompt, modell og temperatur mot de 42 tidligere kjøringene
- [x] Oppdatere kommentaren til `TEMPERATUR` (godkjent av Kevin 2026-12-03)
- [x] Skjema og sjekker i kjøreboka, så runde 1 og runde 2 (begge endringene er forkastet 2026-12-04, og den opprinnelige prompten er tilbake)
- [x] Fryse prompten og notere commiten (`3bdaae4`, 2026-12-04)
- [x] Sluttmåling, robusthet og det nye testparet (måling 5–8, 2026-12-04. SM-1 til SM-4 er ikke bestått)
- [x] Vurdering i `vurdering-5-1-gap.md`. Sondre har kontrollert alle bruddene og stikkprøven (2026-12-04)
- [x] Vurdere grensene på 30 krav og 40 nøkkelord (R2) og korte nøkkelord i treffprosenten (R4) ut fra resultatene, uten nye kall (avsnitt 5 i vurderingen)
- [x] Regne ut SM-8, også totalforbruket så langt (bestått, avsnitt 4 i vurderingen)
- [x] Avgjøre produksjonssetting etter avsnitt 7 i måleplanen (ikke aktuelt, prompten er uendret)
- [ ] Correct-course for SM-1 til SM-4. Sondre har ansvaret, og starter når målegrenen er flettet. `5-1` står som `in-progress` til det er gjort
- [ ] Oppdatere `deferred-work.md`, `kjente-svakheter-2-4.md` og `sprint-status.yaml`. Sondre oppdaterer `verifisering-sm-9.md`

## Acceptance Criteria

Fra `epics.md`, uendret. Tallene for kjøringer følger måleplanen:
- **Gitt** den frosne commiten, **når** testsettet er kjørt seks ganger per testpar, **så** er sjekklisten bestått (SM-1), ingen forbudte påstander forekommer (SM-2), ingen krav er over fasiten og Mangler er alltid Mangler (SM-3), minst 80 % av de forventede nøkkelordene er hentet ut (SM-4), og gap-analysen er ferdig innen 30 s (NFR-4).
- **Gitt** at en kjøring feiler i en runde, **så** rettes prompten innenfor de to rundene, og hele testsettet kjøres på nytt.
- **Gitt** de loggførte tokenene, **så** er snittet for en full kjøring høyst 1 kr, og totalforbruket er innenfor 200 kr (SM-8).
- **Gitt** resultatene, **så** står hver kjøring i sesjonsloggen med commit, leverandør, modell og resultat per testpar, og et testpar som ikke består, har en egen oppføring (NFR-10).

Består ikke sluttmålingen, føres den som ikke bestått. Et eventuelt godtatt avvik avgjøres av Kevin og Sondre i en correct-course.

## Verification

**Gratis kontroller 2026-12-03** (`e4cb450` pluss dokumentasjonen på grenen):

| Kontroll | Resultat |
|---|---|
| `npm test`, `npm run typecheck` og `npm run lint` | Grønne, 1545 tester (3 nye for `--testdata`). `npm run build` er også grønn |
| SM-5: `par-4-tokolonne-hotell/cv.pdf` med to kolonner | Bestått i den automatiske testen i `src/lib/innlesing/innlesing.test.ts`. Ikke prøvd i en nettleser i denne kontrollen |
| SM-4, treffprosent | `treffprosent.test.ts` er grønn |
| NFR-4, forespørsler under 4,5 MB | Bestått etter beregning: appen sender tekst og aldri filen. CV-teksten er høyst 15 000 tegn og annonsen høyst 8 000. Det er høyst ca. 0,14 MB, også hvis hvert tegn tar 6 byte i JSON |
| NFR-4, synlig aktivitet innen 2 s | Bestått: lasteteksten vises 11 ms etter klikket på *Prøv med eksempel*. Målt i Chrome på Windows, på produksjonsbygget lokalt i demomodus, med svaret forsinket 3 s. Én måling. *Analyser* med egen CV er ikke målt, men viser den samme lasteteksten |
| Tørrkjøring: `npm run testsett -- --leverandor openai --modell gpt-4.1-mini --mock` | 12 kjøringer, 0 feil. Mocken bruker ikke prompten |
