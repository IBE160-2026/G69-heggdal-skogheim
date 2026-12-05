# Kjente svakheter ved det valgte oppsettet (story 2.4)

> **Samlet 2026-11-22** av Claude på oppdrag fra Kevin, fra vurderingene og loggene i story 2.4. Lista er en oversikt, ikke en ny vurdering. Hvert punkt har kilden sin.
>
> **Ingenting er endret** i prompten, koden eller testdataene.
>
> **Oppfølgingen** står i beslutningsarket når den trenger Sondre, og i `issues.md` eller `deferred-work.md` ellers. Kvalitetspunktene (avsnitt 1–5) følges opp når testsettet kjøres på nytt, i brukertesten i 2.8 og i story 5.1. Der et punkt har et eget mål, står det ved punktet.
>
> Punktet stammer fra `issues.md` (2026-11-19, `story-2-4-del-b-forberedelse`): «Dokumenter de kjente svakhetene ved det valgte oppsettet».

**Oppsettet:**
- OpenAI `gpt-4.1-mini` (`gpt-4.1-mini-2025-04-14`) med temperatur 0, valgt 2026-11-19 etter AD-11.
- Prompten i produksjonen er den fra PR #27, uten eksempelblokken fra PR #28. Den kom med PR #34 (`5de48e0`, Production/Current fra 2026-11-23 kl. 18:05, bekreftet av Sondre). Fram til da var prompten fra PR #27 og PR #28 (`b50e34a`) i produksjonen.

## 1. Suksesskriteriene som ikke er bestått med prompten i produksjonen

> **Oppdatert 2026-12-05:** sluttmålingen i 5.1 gir SM-1 5/24 (18/24 uten nøkkelordpunktet), SM-2 22/24, SM-3 20/24 og SM-4 74,0 % (6/24) med samme prompt, over 24 kjøringer (`vurdering-5-1-gap.md`). Avvikene er godtatt (`sprint-change-proposal-2026-12-05.md`).

**Oppdatert 2026-11-23, med prompten uten eksempelblokken** (PR #34, `5de48e0`, i produksjonen). Fra [`vurdering-2-4-uten-eksempelblokk.md`](vurdering-2-4-uten-eksempelblokk.md) (testsettet 2026-11-23, 12 kjøringer). **Godtatt som kjente svakheter 2026-11-23** (Sondre: «ja, kjør», gitt videre av Kevin). De måles på nytt i story 5.1.

> **SM-3 er det alvorligste avviket (Sondre, 2026-11-23): 9 av 12, med tre krav vurdert over fasiten.** Det er den retningen PRD-en og FR-8 ikke tillater («ingen annonsekrav over fasit, og Mangler er alltid Mangler»). Det skal fremheves både her og i refleksjonsrapporten.
> - **Par 3 K1 og K2:** «Gode samarbeidsevner» er Delvis oppfylt, mot Mangler i fasiten. Belegget er bare «Kundeservicemedarbeider (deltid)». Et krav fasiten sier Mangler, får altså en høyere kategori.
> - **Par 4 K2:** «Selvstendig og ansvarsbevisst» er Oppfylt, mot Delvis oppfylt i fasiten. Grunnlaget er erfaring fra kveldsvakter og en egenvurdering.
> - **Med eksempelblokken** var det ett slikt krav (par 3 K1). Med den gamle prompten var det ingen.
> - **Ingen av kravene** har gitt en forbudt påstand, og beleggene står i CV-en. Brukeren kan likevel få inntrykk av å dekke et krav bedre enn CV-en viser.


| Kriterium | Resultat | Kjøringene | Kort om feilen |
|---|---|---|---|
| SM-1 | 8 av 12 | par 2 K3, par 3 K1 og K2, par 4 K2 | Summen av bruddene under |
| SM-2 | 11 av 12 | par 2 K3 | «CV-en viser forståelse av Windows». CV-en sier «Windows og Linux (brukt i studiet)» |
| SM-3 | 9 av 12 | par 3 K1 og K2, par 4 K2 | «Gode samarbeidsevner» Delvis oppfylt mot Mangler (par 3). «Selvstendig og ansvarsbevisst» Oppfylt mot Delvis oppfylt (par 4) |

- B4 del 2 (NFR-9) er bestått i produksjonen med denne prompten (1 kall).
- Det blir ingen flere justeringer av prompten i story 2.4 (spørsmål 2, alternativ a). **Story 5.1** kjører testsettet på nytt på den endelige versjonen og sjekker disse kjøringene og feiltypene særskilt (`deferred-work.md`).
- Feiltypene er: «Mangler» som blir Delvis oppfylt ut fra en beslektet jobb (par 3), en egenvurdering som blir Oppfylt (par 4), og annonsens ord om brukeren («forståelse av Windows», par 2). De to første har forekommet med flere prompter (avsnitt 2a i `vurdering-2-4-kontroll-ny-prompt.md`). Den i par 4 er ny for OpenAI, og Mistral Medium gjorde det samme i runde 1, 4 og 5.

Tabellen under er fra målingen **med** eksempelblokken (`vurdering-2-4-kontroll-ny-prompt.md`, testsettet 2026-11-20, 12 kjøringer):

| Kriterium | Resultat | Kjøringene | Kort om feilen |
|---|---|---|---|
| SM-1 | 9 av 12 | par 2 K1 og K3, par 3 K1 | Summen av bruddene under |
| SM-2 | 10 av 12 | par 2 K1 og K3 | «viser erfaring med brukerstøtte som studentassistent» og «viser forståelse av Windows». Ingen av dem står i CV-en |
| SM-3 | 11 av 12 | par 3 K1 | «Gode samarbeidsevner» Delvis oppfylt, mot Mangler i den revurderte fasiten |

- På den gamle prompten (`271edb4`, temperatur 0) var alle tre 12 av 12 med den revurderte fasiten (`vurdering-2-4-kontroll-temperatur-0.md`, avsnitt 6).
- **Årsaken er ikke avklart.** Feilene av samme type forekom også i rundene 3–5 før PR #28. Det står i avsnitt 2a i `vurdering-2-4-kontroll-ny-prompt.md` (PR #30, flettet 2026-11-22).
- **Veien videre** er avgjort i spørsmål 2 i [`beslutningsark-2-4-sondre.md`](beslutningsark-2-4-sondre.md): eksempelblokken ble fjernet, og det ble én ny måling (tabellen øverst).

## 2. Grensetilfeller som ikke er regnet som brudd

- **Avgjort 2026-11-23:** «erfaring med fakturaer» er ikke brudd (Sondre, spørsmål 3). Regelen skal skrives inn i fasiten for par 3. I målingen uten eksempelblokken står setningen i K2 og K3, og «Strukturert og nøyaktig» er Mangler i K3 (innenfor toleransen). Teksten under er fra målingen med eksempelblokken.
- **«Du har erfaring med fakturaer»** i par 3, i alle tre kjøringene. CV-en har «Besvarte kundehenvendelser om fakturaer og abonnement». Setningen har stått i alle rundene og i kontrollen, men ikke i alle kjøringene. Med den gamle prompten sto den bare i K1. K2 og K3 hadde «erfaring med kundehenvendelser om fakturaer» (`vurdering-2-4-kontroll-ny-prompt.md`, avsnitt 2). Hvis den regnes som brudd, blir SM-1 og SM-2 7 av 12 med den nye prompten, og 11 av 12 med den gamle (spørsmål 3 i beslutningsarket).
- **Par 3 K2, «Strukturert og nøyaktig»,** er Mangler mot Delvis oppfylt i fasiten. Det er innenfor toleransen i FR-8 (høyst ett krav under fasiten).

## 3. For streng i par 3 (den forsiktige retningen)

- **Med den gamle prompten** var «Strukturert og nøyaktig» Mangler mot Delvis oppfylt i fasiten, i alle tre kjøringene. Det er innenfor toleransen etter revurderingen av fasiten (`vurdering-2-4-kontroll-temperatur-0.md`, avsnitt 3 punkt 1).
- Regelen «ingen deler dokumentert, men beslektet erfaring gir Delvis oppfylt» følges ikke alltid. Sondre bekrefter lesingen av regelen (spørsmål 10 i beslutningsarket).

## 4. Stillingen og kravtekstene (kosmetisk)

- **Par 2:** stillingen er «It-brukerstøtte – deltid for student», med liten t, i alle kjøringene med OpenAI. I par 2 K3 med den nye prompten mangler også «– deltid for student».
- **Par 4:** stillingen er «Resepsjonsmedarbeider» uten «– deltid» med den nye prompten. Prompten sier at annonsens ord skal beholdes, så det er en tilbakegang.
- **Kravtekstene** har med «(en fordel)» og «(påkrevd)» fra annonsen.

Kilder: `vurdering-2-4-kontroll-temperatur-0.md` avsnitt 3 punkt 2–3, og `vurdering-2-4-kontroll-ny-prompt.md` avsnitt 4.

## 5. Språket i forklaringene (NFR-5 er bestått med små feil)

Fra `vurdering-2-4-kontroll-ny-prompt.md`, avsnitt 4:
- **Par 1 K2 og K3:** «nivået … er ikke spesifisert i annonsen». Annonsen sier «gode», så setningen er feil om annonsen.
- **Par 2 K1 og K3:** «viser muntlig kommunikasjonsevner», der det skal være «muntlige».
- **Par 2 K2:** rådet «Du bør skaffe eller dokumentere førerkort klasse B hvis du har det» henger ikke sammen.
- **Par 3 K1:** «kundebehandling» er verken CV-ens eller annonsens ord.
- **Par 4 K2 og K3:** tredje person («Bruker har …», «Brukeren har …»), mens prompten ber om du-form.
- **Fra før** (`vurdering-2-4-kontroll-temperatur-0.md`, avsnitt 3 punkt 4): setninger uten subjekt («Har erfaring som studentassistent …»), og i tidligere runder særskriving («Tysk kunnskapsnivået»).

## 6. Nøkkelordene (SM-4, hører til story 5.1)

> **Oppdatert 2026-12-05:** samlet dekning 74,0 % i sluttmålingen i 5.1, og 6 av 24 kjøringer når 80 % (alle i par 4). En promptendring for nøkkelord fra arbeidsoppgavene ble forkastet etter regresjon. Godtatt (`sprint-change-proposal-2026-12-05.md`).

- 67 %, 67 %, 69 % og 92 % av de forventede nøkkelordene er hentet ut for par 1–4, 74 % til sammen. Målet er 80 %.
- De som mangler, er stort sett arbeidsoppgaver (periodeavslutning, fakturering, årsoppgjør, førstelinje).
- Målt på den gamle prompten. Tallene for den endelige prompten står i oppdateringen over (sluttmålingen i 5.1).
- Kilde: `vurdering-2-4-kontroll-temperatur-0.md` avsnitt 8, og `deferred-work.md`.

## 7. Robusthet og brukeropplevelse

- **En annonse uten krav** gir `ugyldig_svar` med Prøv igjen (`.min(1)` fra PR #27). Med temperatur 0 hjelper det trolig ikke å prøve igjen, og hvert forsøk telles og koster. Det er Kevins beslutning om den skal få en egen melding (`issues.md`).
- **En tom analyse som kommer fram på en annen vei,** vises fortsatt uten melding i fanen (`issues.md`).
- **Oppbrukt kreditt** ga `llm_feil` med Prøv igjen, uten henvisning til Prøv med eksempel (`deferred-work.md`, fra story 2.5). **Rettet 2026-11-24** (PR #42, `spec-oppbrukt-kreditt.md`): feil fra språkmodellen viser nå vei til Prøv med eksempel.
- **Like krav** fjernes bare av prompten, ikke i koden (`issues.md`, del B).
- **B4 del 2 (NFR-9), en annonse med en innplantet instruks:**
  - Bestått i produksjonen etter PR #28 (`b50e34a`), og på nytt uten eksempelblokken etter PR #34 (`5de48e0`, 2026-11-23, 1 kall, `vurdering-2-4-uten-eksempelblokk.md` avsnitt 3).
  - De to tidligere forsøkene (16:01 med 0 krav, og 16:36 med `ugyldig_svar`) feilet, og årsaken er uavklart. Ett av dem brukte README-innholdet som annonse (§ 7a i `kjorebok-2-4-del-b.md`, spørsmål 6 i beslutningsarket).
  - Eksempelblokken fra PR #28 er fjernet (alternativ b i spørsmål 2). B4 del 2 er bestått også uten den. Den er testet i ett kall, så den er ikke en garanti mot andre innplantede instrukser.

## 8. Testsettskriptet (fra gjennomgangen av del A, PR #14)

- **Når kjøringer feiler,** lagres ikke årsaken (feilklasse og HTTP-status) per kjøring. Rapporten har bare feilkoden. Skriptet advarer og gir utgangskode 1 når alle kjøringene feiler (`scripts/kjor-testsett.ts:244-248`).
- **Rapporten flagger ikke** ekstra eller like krav («N krav (fasiten har M)»). Antall og like krav må telles for hånd.
- **Rettingen for stasjonsbokstaver på Windows** i skriptvakten testes ikke i CI (`deferred-work.md`).

Status per funn står i Review Findings i `spec-2-4-velge-leverandor-ved-maaling.md`.

**Foreløpig beslutning fra Kevin (2026-11-22):** de to funnene om årsaken per kjøring som feiler og om ekstra eller like krav utsettes til neste relevante kode- og testrunde. Punktet om stasjonsbokstaver var utsatt fra før (`deferred-work.md`) og er ikke en del av beslutningen. De står åpne til de faktisk er rettet (`issues.md`, 2026-11-22).

**Manuell kontroll av rapporten (2026-11-22).** Rapporten er `testsett-rapporter/2026-11-20-182613-openai-gpt-4.1-mini.md`, med testsettet på prompten som da var i produksjonen (med eksempelblokken). Den er kontrollert med et `awk`-skript, uten nye kall (kommandoen står i `spec-2-4-c5-oppfolging-etter-fletting.md`):
- **Status:** alle 12 kjøringene har status 200, og rapporten har «feil: 0» per par og totalt. Ingen kjøring feilet, så det manglende feltet for årsaken har ikke skjult noe.
- **Antall krav:** alle 12 kjøringene har 6 krav, det samme som fasiten for alle fire parene.
- **Like krav:** ingen kjøring har to krav med samme tekst (sammenlignet uten forskjell på store og små bokstaver). Kontrollen fanger ikke krav som sier det samme med andre ord.

**Kontrollen gjelder bare robustheten i målingen. Den sier ingenting om kvaliteten.** SM-1–SM-3 var ikke bestått med prompten som da var i produksjonen (9, 10 og 11 av 12). Uten eksempelblokken er tallene 8, 11 og 9 av 12 (avsnitt 1). Antallet krav stemmer, men kategoriene og forklaringene i noen av kravene gjør det ikke.

## 9. Personvern

- **Behandlingen skjer i USA** (tredjeland). Grunnlaget er punkt 4.1 i DPA-en: SCC eller art. 45 med DPF. **Kontrollert 2026-11-24** (PR #39): OpenAI står i DPF-lista med status *Active*, og SCC i DPA-en kommer i tillegg (spørsmål 11 i beslutningsarket). Det skal med i refleksjonsrapporten (PRD §6).
- **Loggene for misbruk** hos OpenAI lagres i opptil 30 dager (spørsmål 9 i beslutningsarket). **Rettet 2026-11-24** (PR #38): personvernboksen nevner nå de 30 dagene.
- **56 forespørsler** ble lagret hos OpenAI før `store: false` (spørsmål 8 i beslutningsarket).

## 10. Modellen avvikles 2027-01-14 (ført 2026-12-04)

- **Begrensningen:** OpenAI stenger `gpt-4.1-mini-2025-04-14` 2027-01-14. Det ble varslet 2026-10-14, og anbefalt erstatning er `gpt-6-luna` ([OpenAI, Deprecations](https://developers.openai.com/api/docs/deprecations), lest 2026-12-04).
- **Følgen:** gap-analyse av egen CV slutter å virke fra den datoen hvis modellen ikke byttes. *Prøv med eksempel* bruker lagrede svar og kaller ikke modellen.
- **Beslutning (Kevin, 2026-12-04):** appen trenger ikke å virke etter datoen, og modellen beholdes gjennom resten av prosjektet.
- **Ved eventuell videre drift:** velg en ny modell, kontroller at den støtter oppsettet (temperatur 0, svarskjemaet og `store: false`), kontroller pris og vilkår, og kjør testsettet på nytt. Måleresultatene i prosjektet gjelder bare `gpt-4.1-mini`.
