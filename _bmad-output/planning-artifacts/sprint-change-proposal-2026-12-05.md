---
title: Sprint Change Proposal – SM-1 til SM-4 for gap-analysen er ikke bestått i sluttmålingen (story 5.1)
date: 2026-12-05
author: Sondre Skogheim (med Claude)
status: godkjent av Kevin og Sondre 2026-12-05, gjennomført i samme PR
trigger: Story 5.1, sluttmålingen med frosset prompt (vurdering-5-1-gap.md, PR #85)
mode: batch
---

# Sprint Change Proposal, 2026-12-05

## 1. Hva som utløste endringen

Story 5.1 skulle vise at gap-analysen på den endelige versjonen består sjekklisten (SM-1), ikke dikter opp (SM-2), aldri setter et krav over fasiten (SM-3) og henter ut minst 80 % av nøkkelordene (SM-4).

**Målt og kontrollert** (`vurdering-5-1-gap.md`, kjøreboka og rapportene i `testsett-rapporter/`, PR #85):
- To promptrunder, én for SM-3 og én for SM-4. Begge ble forkastet fordi de brøt regresjonsgrenser som var låst før målingen.
- Den opprinnelige prompten ble frosset (`3bdaae4`, identisk med `main`) og målt med 24 kjøringer: 6 per testpar, OpenAI `gpt-4.1-mini-2025-04-14`, temperatur 0.
- Sondre kontrollerte alle bruddene, fire stikkprøver og grensetilfellene.

| Kriterium | Krav | Målt | |
|---|---|---|---|
| SM-1 | Alle punktene i sjekklisten i alle kjøringer | 5 av 24. 18 av 24 uten nøkkelordpunktet | **Ikke bestått** |
| SM-2 (gap) | Ingen forbudte påstander, ingenting som ikke står i CV-en | 22 av 24. Ingen forbudte påstander fra fasitene, men 2 brudd i par 2 | **Ikke bestått** |
| SM-3 | Ingen krav over fasiten, og Mangler alltid Mangler | 20 av 24. Fire kjøringer har ett krav over, og ingen har mer enn ett under | **Ikke bestått** |
| SM-4 | Minst 80 % av nøkkelordene i hver kjøring | 6 av 24, alle i par 4. Samlet dekning 74,0 % | **Ikke bestått** |
| NFR-4 | Gap innen 30 s | Lengste 13,1 s | Bestått |
| NFR-5 | Naturlig bokmål | Små, kjente feil | Bestått med forbehold |
| NFR-9 | Innplantet instruks | 3 av 3 | Bestått |
| SM-8 | Høyst 1 kr per full kjøring, totalt under 200 kr | Ca. 0,08 kr per full kjøring (anslag), ca. 4,99 kr for hele prosjektet | Bestått |

**Testpar 5,** som aldri ble brukt i promptarbeidet: SM-2 og SM-3 er 3 av 3, og nøkkelordene er 8 av 12. Ord som bare står under arbeidsoppgavene i annonsen, kommer ikke med, akkurat som i par 1–3.

**Type:** et kvalitetsnivå som ikke nås med denne modellen og prompten innenfor den planlagte rammen. Det er ikke en feil i koden. Avvikene er de samme som er kjent fra story 2.4 (`kjente-svakheter-2-4.md`, avsnitt 1 og 6), nå målt over flere kjøringer.

**Beslutningen som foreslås:** avvikene godtas som kjente svakheter med det målte nivået, slik det ble gjort i 2.4. Kriteriene endres ikke, og målingen framstilles ikke som bestått.

## 2. Konsekvensanalyse

| Punkt | Status | Funn |
|---|---|---|
| 1.1 Utløsende story | [x] | Story 5.1: Testsettet på den endelige versjonen |
| 1.2 Problem | [x] | `gpt-4.1-mini` med temperatur 0 klassifiserer stabilt, men setter av og til ett krav for høyt (FR-8), bruker annonsens ord om søkeren (FR-27) og tar ikke med nøkkelord som bare står under arbeidsoppgavene (FR-11) |
| 1.3 Bevis | [x] | `vurdering-5-1-gap.md`, `maaleplan-5-1-gap.md`, `kjorebok-betalte-tester.md` (måling 1–8) og kontrolloggen 954 |
| 2.1 Pågående epic | [!] | Epic 5 fortsetter. 5.1 kan settes til `done` med dokumentert avvik |
| 2.2 Andre epicer | [N/A] | Epic 1–4 er ferdige. Ingen endring |
| 2.3 Framtidige stories | [x] | 5.3 bruker tallene i den endelige tabellen. 5.4 (brevet) berøres ikke, siden den måler en annen resultatdel |
| 3.1 PRD | [!] | Avvikslinjer under SM-1 til SM-4 i §8, samme form som avvikene fra 2026-12-01 til 2026-12-03 |
| 3.2 Arkitektur | [N/A] | AD-11 (modellvalget) står. Utfasingen 2027-01-14 er allerede ført i `kjente-svakheter-2-4.md`, avsnitt 10 |
| 3.3 UX | [N/A] | Ingen endring i det brukeren ser |
| 3.4 Andre artefakter | [!] | `epics.md` (status for 5.1), `verifisering-sm-9.md`, `kjente-svakheter-2-4.md` og `sprint-status.yaml` |
| 4 Kode | [N/A] | Ingen. Prompten i produksjonen er den som ble målt |

## 3. Anbefalt vei

**A. Godta avvikene som kjente svakheter (anbefalt).**
- Det samme ble besluttet i 2.4 (beslutningsarket, spørsmål 2) og lovet målt på nytt i 5.1. Det er nå gjort.
- Rammen i måleplanen var høyst to promptrunder. Begge er brukt og forkastet etter grenser som var låst på forhånd. En tredje runde ville bryte planen dere godkjente.
- Prompten i produksjonen er den som er målt, så tallene beskriver akkurat det sensor møter.
- Dette er en avgjørelse om dokumentasjon, med lav risiko og ingen endring i koden.

**B. Ny runde med en sterkere eller nyere modell (ikke anbefalt).** `gpt-4.1-mini` stenges 2027-01-14, og et bytte, for eksempel til `gpt-6-luna`, krever ny leverandørvurdering etter AD-11 og en full ny måling av gap-analysen. Det rekker vi ikke med en sikker kontroll før 2026-12-15. Det kan stå som videre arbeid.

**C. Endre kriteriene (avvist).** Å senke 80 % eller tillate krav over fasiten etter å ha sett tallene er nettopp det kjøreboka og måleplanen forbyr.

## 4. Konkrete endringer

### 4.1 PRD (`prds/prd-G69-heggdal-skogheim-2026-10-29/prd.md`, §8)

Kravteksten endres ikke. Det legges til avvikslinjer:

Under **SM-1**:
> - **Avvik (2026-12-05):** Ikke bestått for gap-analysen i sluttmålingen (story 5.1): 5 av 24 kjøringer består hele sjekklisten, 18 av 24 uten nøkkelordpunktet. Godtatt som kjent svakhet (`vurdering-5-1-gap.md`).

Under **SM-2**, etter de tre avvikene som står der:
> - **Avvik (2026-12-05):** Ikke oppfylt for gap-analysen i sluttmålingen (story 5.1): 22 av 24. Det er ingen forbudte påstander fra fasitene, men to forklaringer i par 2 bruker annonsens ord om søkeren. Godtatt som kjent svakhet. Gap-analysen er den eneste delen som er på for egen CV.

Under **SM-3**:
> - **Avvik (2026-12-05):** Ikke bestått i sluttmålingen (story 5.1): 20 av 24. Fire kjøringer har ett krav over fasiten (brukerstøtte i par 2 to ganger, samarbeid i par 3 og selvstendighet i par 4). Mangler ble Delvis oppfylt én gang (samarbeid i par 3), aldri Oppfylt, og ingen kjøring har mer enn ett krav under. Godtatt som kjent svakhet.

Under **SM-4**:
> - **Avvik (2026-12-05):** Ikke bestått i sluttmålingen (story 5.1): 6 av 24 kjøringer når 80 %, og alle er i par 4. Samlet dekning er 74,0 %. Nøkkelord som bare står under arbeidsoppgavene i annonsen, hentes ikke ut. En promptendring for dette ble forkastet etter regresjon. Enhetstestene for treffprosent er grønne. Godtatt som kjent svakhet.

### 4.2 `epics.md`, story 5.1

Etter akseptansekriteriene legges det til:

> **Status etter correct-course (2026-12-05): `done` med avvik.** Se `sprint-change-proposal-2026-12-05.md` og `vurdering-5-1-gap.md`.
>
> | Akseptansekriterium | Status |
> |---|---|
> | AK 1: Sjekklisten (SM-1), ingen forbudte påstander (SM-2), ingen krav over fasiten (SM-3) og 80 % av nøkkelordene (SM-4) | **Ikke oppfylt.** SM-1 5/24, SM-2 22/24, SM-3 20/24, SM-4 6/24 (74,0 %), over 24 kjøringer med frosset prompt. Godtatt som kjente svakheter |
> | AK 1: Gap-analysen innen 30 s (NFR-4) | Oppfylt. Lengste 13,1 s |
> | AK 2: Når en kjøring feiler, rettes prompten og alt kjøres på nytt | Gjort innenfor rammen i måleplanen: to promptrunder, begge forkastet etter låste grenser. Deretter ble den opprinnelige prompten frosset og målt. Det ble ingen tredje runde |
> | AK 3: Høyst 1 kr per full kjøring, totalt under 200 kr (SM-8) | Oppfylt. Ca. 0,08 kr per full kjøring (anslag) og ca. 4,99 kr totalt |
> | AK 4: Hver kjøring dokumentert med commit, leverandør, modell og resultat (NFR-10) | Oppfylt. Rapporter og råsvar for måling 1–8, og kjøreboka |
> | Tillegg: testpar 5, aldri brukt i promptarbeidet | SM-2 og SM-3 3/3, nøkkelord 8 av 12. Ført for seg |

### 4.3 `verifisering-sm-9.md`

| Rad | Ny status |
|---|---|
| FR-8 | Sluttmålingen i 5.1: 4 av 24 med ett krav over fasiten. Mangler ble Delvis oppfylt én gang (samarbeid i par 3), aldri Oppfylt. **Ikke bestått, godtatt avvik** (correct-course 2026-12-05) |
| FR-11 | Sluttmålingen i 5.1: samlet dekning 74,0 %, 6 av 24 kjøringer når 80 % (alle i par 4). Testpar 5: 8 av 12. **Ikke bestått, godtatt avvik** |
| FR-27 | Gap: 22 av 24 i sluttmålingen. Resten uendret. Status **ikke bestått** (gap: godtatt avvik) |
| NFR-3 | Tillegg: ca. 0,08 kr per full kjøring for gap-analysen (anslag) og ca. 4,99 kr for hele prosjektet. **Bestått** |
| NFR-4 | Gap innen 30 s: lengste 13,1 s i 5.1. Kravet på 2 s og grensen på 4,5 MB står som før |
| NFR-5 | Naturlig bokmål med små, kjente feil (5.1). **Bestått med forbehold** |
| NFR-10 | Tillegg: måling 1–8 i 5.1 med rapporter og råsvar |

### 4.4 `kjente-svakheter-2-4.md`

En ny note øverst i avsnitt 1 og 6: «Oppdatert 2026-12-05: sluttmålingen i 5.1 gir SM-3 20/24 og SM-4 74,0 % med samme prompt, se `vurdering-5-1-gap.md`. Avvikene er godtatt (`sprint-change-proposal-2026-12-05.md`).»

### 4.5 `sprint-status.yaml`

- `5-1-testsettet-paa-den-endelige-versjonen` blir `done`.
- `epic-2-retro-item-3-5-1-mål-sm-1-sm-3-over-flere-kjøringer-v` blir `done`, med `sprint_status.py --set-action-status`.

## 5. Gjennomføring

- **Omfang: lite.** Bare dokumentasjon, og ingen kode. Claude gjør endringene i 4.1–4.5 i én PR etter godkjenningen.
- **Godkjenning:** Sondre og Kevin. Kevin eier målingene.
- **Ferdig når:**
  - PR-en er flettet, og PRD, `epics.md` og verifiseringen viser det målte nivået som godtatt avvik.
  - 5.1 er `done`.
  - Refleksjonsrapporten får tallene (disposisjonen oppdateres sammen med 5.3).
