# Rapporter fra testsettet

Hver fil er rapporten fra én kjøring av `npm run testsett` (`scripts/kjor-testsett.ts`). Filnavnet er tidspunkt, leverandør og modell, og eventuelt resultatdel og type kjøring. Filer som slutter på `-raasvar.json`, har råsvarene fra modellen. Alle testdata er fiktive.

Rapportene er grunnlaget. Vurderingen av dem, med klasser, kriterier og beslutninger, står i vurderingsfilene i `_bmad-output/implementation-artifacts/`. Kostnad og godkjenning per måling står i `kjorebok-betalte-tester.md`.

## De endelige målingene

Disse avgjør status i `verifisering-sm-9.md`.

| Hva | Rapporter | Vurdering |
|---|---|---|
| **Gap-analysen, sluttmålingen i story 5.1** (frosset prompt, 24 kjøringer) | Måling 5: `2026-12-04-161701-…-gap.md`. Måling 6: `2026-12-04-161854-…-gap.md` | `vurdering-5-1-gap.md` |
| Gap-analysen, robusthet (5.1, måling 7) | `2026-12-04-162047-…-robusthet-gap.md` | `vurdering-5-1-gap.md` |
| Gap-analysen, testpar 5 (5.1, måling 8) | `2026-12-04-165737-…-gap.md` | `vurdering-5-1-gap.md` |
| **Søknadsbrevet med `gpt-4.1`, story 5.4 (E)** | Røyktest `2026-12-05-151537-…`, full måling `2026-12-05-152723-…`, robusthet `2026-12-05-152855-…-robusthet.md` | `vurdering-5-4-brev.md` |

## Tidligere målinger

Disse er beholdt som dokumentasjon av hvordan vi kom fram. De avgjør ikke status for den endelige versjonen.

| Story | Rapporter | Vurdering |
|---|---|---|
| 2.4, valg av leverandør (Mistral og OpenAI, flere runder) | `2026-11-19-*` | `vurdering-2-4-kontroll-temperatur-0.md`, `vurdering-2-4-kontroll-ny-prompt.md` |
| 2.4, ny prompt | `2026-11-20-182613-…` | `vurdering-2-4-kontroll-ny-prompt.md` |
| 2.4, uten eksempelblokken, og B4 del 2 i produksjonen | `2026-11-23-183801-…`, `2026-11-23-183949-b4-del-2-produksjon.json` | `vurdering-2-4-uten-eksempelblokk.md` |
| 3.2, søknadsbrevet (måling 2, 4 og 5) | `2026-12-01-143326-…` til `2026-12-01-151953-…` | `vurdering-3-2-brev.md` |
| 4.1, CV-forbedringer (første måling og runde 1) | `2026-12-01-224742-…`, `2026-12-02-181559-…`, `2026-12-02-181759-…`, `2026-12-02-200643-…` til `2026-12-02-200909-…` | `vurdering-4-1-cv.md` |
| 4.2, ATS-forslag | `2026-12-03-142822-…` til `2026-12-03-150047-…` (filene med `-fjernet` er vedlegg om filteret) | `vurdering-4-2-ats.md` |
| 5.1, måling 1–4 (utgangspunkt og to promptrunder, begge forkastet) | `2026-12-03-163444-…`, `2026-12-04-151258-…`, `2026-12-04-153235-…`, `2026-12-04-154633-…` | `vurdering-5-1-gap.md`, `kjorebok-betalte-tester.md` |

## Tørrkjøringer

Kjøringer med `--mock` er tørrkjøringer uten nøkkel og uten kostnad. De får `-mock` i filnavnet, ignoreres av git og ligger derfor ikke i repoet. De er ikke målinger.
