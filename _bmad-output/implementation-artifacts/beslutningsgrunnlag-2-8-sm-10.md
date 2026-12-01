# Beslutningsgrunnlag: SM-10 og avslutningen av story 2.8

**Til:** Kevin og Sondre, til den felles gjennomgangen av resultatene.
**Utarbeidet:** 2026-11-30, ut fra [resultatfilen](brukertest-2-8-resultater.md) og den vedtatte [spec-en](spec-2-8-brukertest-med-medstudenter.md). Ingen nye opplysninger er lagt til.
**Status:** gjennomgått av Kevin og Sondre 2026-11-30. Beslutningene står i punkt 6 og i punkt 7 i resultatfilen. Begge har godkjent dem. Sondre signerte i PR-en for avslutningen (#50).

## 1. Fakta

| | T2 | T3 | T4 |
|---|---|---|---|
| Gyldig etter de fire kriteriene i spec-en | ja | ja | ja |
| Hovedspørsmålet | ja | nei | ja |
| Type erfaring / kategori i appen / står i CV-en | kassebetjening / Delvis oppfylt / ja | — | frivillig verv / Oppfylt, med forbehold (A3) / ja |
| Analyser | 3 | 1 | 3 |
| Ville brukt appen | ja | nei | ja |

- **Versjonssjekken** er bestått 2026-11-30 kl. 14:31 CET (Sondre). Det har ikke vært noen kritiske feil, og alle testene er gjort på V1.
- **Opptelling:** 2 ja, 0 fra «Mangler», 1 nei og 0 uklare.
- **Funn for SM-1:** ingen.
- **«Mangler»:** ingen av T2–T4 rapporterte uttrykkelig at de leste «Mangler» som «du mangler erfaringen» (funnet fra T1). Det betyr ikke at det er bekreftet at de forsto kategorien riktig, fordi ingen ble spurt direkte og testene ble gjort uten observasjon (punkt 6 i resultatfilen).
- **Personvernsjekken** er gjort i arbeidstreet, i git-historikken (334 commits) og i PR #46 og #47. Ingen personopplysninger fra testpersonene ble funnet. Begrensning: to e-postadresser er ukjente og ikke søkt etter.
- **Fristen** 2026-12-01 er holdt.

## 2. Det spec-en sier

- **Regelen for svarene:** svaret føres som ja, nei eller uklart. «Uklart betyr at personen ikke gir et tydelig ja eller nei etter oppfølgingen «Ville du sagt ja eller nei?».»
- **Oppfølgingen etter ja** (kategori og om erfaringen står i CV-en) brukes til å skille et ja fra «Mangler» og telle det for seg. Den er ikke et vilkår for at et ja teller.
- **Minst to ja:** SM-10 er oppfylt. **Færre enn to ja:** Kevin og Sondre vurderer om prompten eller visningen skal endres, før epic 3 flettes. I begge tilfellene settes 2-8 til `done` etterpå.
- **Budsjettet:** 3–6 analyser. Flere skal avklares med Kevin før den neste invitasjonen. Budsjettet er ikke ett av de fire kriteriene for en gyldig test.
- Regelen for svarene står i den låste delen av spec-en («frozen-after-approval»). Den kan bare endres ved en ny forhandling mellom Kevin og Sondre.

## 3. Spørsmål til avgjørelse

### S1. Hvordan føres T4?

T4 svarte et tydelig ja. Oppfølgingen kobler imidlertid ikke erfaringen entydig til ett krav, og personen reagerte på at appen ikke kalte erfaringen et frivillig verv (A3).

| Alternativ | Hva det betyr | Følge |
|---|---|---|
| **A. Ja, med forbeholdet dokumentert** | Følger regelen i spec-en slik den står | SM-10 er oppfylt (2 av 3), og forbeholdet står i konklusjonen og i refleksjonsrapporten |
| B. Uklart | Krever at regelen for uklart tolkes annerledes enn den står, etter at resultatet er kjent | SM-10 er ikke oppfylt (1 av 3), og vurderingen av prompten eller visningen må føres før epic 3 flettes |
| C. Ja, og en ekstra test (T5) for å gjøre resultatet sikrere | Spec-en krever det ikke | Krever en ny godkjenning av analyser og går forbi fristen 2026-12-01 |

**Det spec-en tilsier:** alternativ A. Et tydelig ja er ikke «uklart» etter definisjonen. Hvis B velges, er det en endring av den låste regelen i ettertid, og det må i så fall føres som en endring av spec-en med begrunnelse.

### S2. Godtas avviket med 7 analyser (A1)?

- Kevin har godkjent den sjuende analysen i ettertid (2026-11-30). Sondre bekrefter eller har innvendinger.
- Avviket påvirker ikke om testene er gyldige.
- Kostnaden er ikke lest av i OpenAI. Med anslaget fra C4 i story 2.4 (ca. 0,002 USD per analyse) blir det rundt 0,014 USD til sammen, men det er et anslag.
- Årsaken: alle tre invitasjonene ble sendt samtidig, og to personer analyserte tre ganger. Regelen om godkjenning før hver invitasjon fanget derfor ikke opp avviket.
- Mulig lærdom for senere tester: sende invitasjonene én om gangen, eller gjøre grensen per person tydeligere i meldingen.

### S3. Hvor sikker er konklusjonen?

Dette skal stå i konklusjonen, uansett hva som avgjøres i S1:
- Resultatet ligger akkurat på grensen. Med ett ja færre er SM-10 ikke oppfylt.
- Svarene er selvrapporterte, testene er gjort hjemmefra uten observasjon, og utvalget er bare tre personer.
- To av testpersonene analyserte flere ganger (A2). For T4 er det ikke oppgitt hvilken analyse svaret bygger på.

### S4. Hva gjøres med tilbakemeldingene?

Tilbakemeldingene i punkt 6 i resultatfilen er ikke et vilkår for `done`:
- T2: hvordan studiefag vurderes, et tydeligere skille mellom krav og fordeler, oppfølgingsspørsmål og konkrete forslag til forbedring
- T3: vanlig ChatGPT oppleves som nok
- T4: appen navngir ikke typen erfaring

Det skal avgjøres om de føres inn i epic 3 (søknadsbrevet), i epic 5 eller i `deferred-work.md`. Det skal også avgjøres om funnet om «Mangler» fra T1 fortsatt skal vurderes. T2–T4 verken bekrefter eller avkrefter det, fordi ingen rapporterte misforståelsen, men ingen ble heller spurt direkte.

## 4. Etter gjennomgangen

1. Beslutningene i S1–S4 føres i punkt 7 i resultatfilen, og SM-10-boksen krysses av.
2. Beslutningene føres i begge sesjonsloggene, slik spec-en krever ved færre enn to ja. Det anbefales uansett.
3. Det lages en egen PR for avslutningen: spec-en og `sprint-status.yaml` settes til `done` for 2-8, og loggene oppdateres.

## 5. Signatur

| | Beslutning S1 | S2 | S4 | Dato |
|---|---|---|---|---|
| Kevin | A godkjent | godkjent | godkjent, som i punkt 6 | 2026-11-30 |
| Sondre | A godkjent | godkjent | godkjent, som i punkt 6 | 2026-11-30 |

Sondre har fylt ut sin rad i PR-en for avslutningen (#50). **«Mangler»-endringen (S4) er allerede flettet** i PR #49 (2026-11-30): under overskriften Mangler står «Står ikke i CV-en. Har du erfaringen, trykk *Endre CV-tekst* og legg den inn.» (`spec-mangler-forklaring.md`).

## 6. Beslutninger (Kevin og Sondre, 2026-11-30)

- **S1:** alternativ A.
  - T4 føres som ja, med forbeholdet A3 dokumentert.
  - Regelen i den låste delen av spec-en er ikke endret.
  - SM-10 er oppfylt med 2 av 3 ja.
- **S2:** avviket med 7 analyser er godkjent av begge.
  - Det påvirker ikke om testene er gyldige.
  - Sondre anslår ekstrakostnaden til rundt 1 øre.
  - Lærdom: ved senere tester sendes invitasjonene én om gangen.
- **S3:** begge er enige i vurderingen i punkt 3. Resultatet ligger akkurat på grensen, utvalget er tre personer, og svarene er selvrapporterte. Dette tas med i refleksjonsrapporten.
- **S4:**
  - **«Mangler» (T1):**
    - Sondre gjør en liten endring på en egen gren før epic 3 flettes. Teksten skal gjøre det tydelig at «Mangler» betyr at CV-en ikke nevner kravet, ikke at personen mangler erfaringen.
    - T2–T4 verken bekrefter eller avkrefter funnet fra T1.
    - Endringen er ikke en del av story 2.8.
    - **Løst 2026-11-30** i PR #49 (`dc9298a`): under overskriften Mangler står nå «Står ikke i CV-en. Har du erfaringen, trykk Endre CV-tekst og legg den inn.» Rettingen ble gjort etter testperioden.
  - **Skillet mellom krav og fordeler (T2):** føres i `deferred-work.md` og håndteres i epic 5. Det er den kjente svakheten fra story 2.4.
  - **Mer konkrete forslag til forbedring (T2):** dekkes av epic 4. Det gjøres ingen egen endring.
  - **At appen ikke navngir typen erfaring (T4):** føres i `deferred-work.md` med lav prioritet.
  - **At vanlig ChatGPT dekker det samme behovet (T3):** tas med i refleksjonsrapporten.
    - I gjennomgangen ble det vist til avsnittet «Hvorfor ikke bare bruke en generell chatbot?».
    - Avsnittet står i § 1 i PRD-en, ikke i README-en (kontrollert 2026-11-30).
  - **Ikke avgjort:** studiefag og oppfølgingsspørsmål (T2). De står bare som tilbakemeldinger i resultatfilen.
