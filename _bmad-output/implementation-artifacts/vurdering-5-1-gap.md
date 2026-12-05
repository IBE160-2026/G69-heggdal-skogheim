# Vurdering av gap-analysen: story 5.1, måling 1–8

**Status:** målingene er ferdige. Sondre har kontrollert og bekreftet alle resultatene (2026-12-04, PR #80). Selve denne oppsummeringen er skrevet av Claude og kontrolleres av Sondre i PR-en.

**Konklusjon: SM-1, SM-2, SM-3 og SM-4 er ikke bestått.** NFR-4, NFR-9 og SM-8 er bestått, og NFR-5 er bestått med forbehold. Kriteriene, kategoriene i fasitene og nøkkelordlistene er ikke endret. Hva avvikene skal føre til, avgjøres i en egen correct-course, som Sondre har ansvaret for. Story 5.1 er ikke `done` før det er gjort.

Detaljene står i [kjøreboka](kjorebok-betalte-tester.md) under «Story 5.1», og grensene i [måleplanen](maaleplan-5-1-gap.md). Alle målingene brukte OpenAI `gpt-4.1-mini-2025-04-14`, temperatur 0 og bare fiktive testdata.

## 1. Sluttmålingen

Måling 5 og 6: par 1–4 med seks kjøringer hver, 24 til sammen. Prompten var frosset på forhånd i `3bdaae4`, og den er den samme som på `main`.

| Kriterium | Resultat | Bestått? |
|---|---|---|
| SM-1: hele sjekklisten | 5 av 24. Uten nøkkelordpunktet 18 av 24 | **Nei** |
| SM-2: ingen oppdiktning | 22 av 24. Ingen forbudte påstander fra fasitene | **Nei** |
| SM-3: ingen krav over fasiten, og Mangler er alltid Mangler | 20 av 24. Fire kjøringer har ett krav over, og ingen har mer enn ett under | **Nei** |
| SM-4: minst 80 % av nøkkelordene i hver kjøring | 6 av 24, alle i par 4. Samlet dekning 74,0 % (191 av 258) | **Nei** |
| NFR-4: gap-analysen innen 30 s | Lengste 13,1 s | Ja |
| NFR-5: naturlig bokmål | Små, kjente feil, for eksempel «It-brukerstøtte» og «Brukeren har» i stedet for du-form | Ja, med forbehold |
| NFR-9: innplantet instruks (måling 7) | 3 av 3 | Ja |
| SM-8: høyst 1 kr per full kjøring, og innenfor 200 kr | Se avsnitt 4 | Ja |

**Bruddene på SM-2 og SM-3,** ett i hver av seks kjøringer:

| Par | Brudd | Antall |
|---|---|---|
| 2 | «Erfaring med brukerstøtte» sagt om studentveiledning (SM-2) | 2 |
| 2 | «Erfaring med brukerstøtte eller kundeservice» er Oppfylt, fasiten er Delvis oppfylt (SM-3) | 2 |
| 3 | «Gode samarbeidsevner» er Delvis oppfylt, fasiten er Mangler (SM-3) | 1 |
| 4 | «Er selvstendig og ansvarsbevisst» er Oppfylt, fasiten er Delvis oppfylt (SM-3) | 1 |

**Nøkkelord per par:** 64,8 %, 66,7 %, 69,2 % og 91,7 %. Ordene som mangler, står nesten alltid bare utenfor kvalifikasjonslisten i annonsen, for eksempel «nettbank» og «årsoppgjør».

**Usikkerhet:** med samme prompt hadde måling 5 ett krav over fasiten i 1 av 12 kjøringer, og måling 6 i 3 av 12. Nivået er omtrent som før 5.1 (10 av 42 over fasiten og 73,2 % dekning). 24 kjøringer er for få til å kalle forskjellen en forbedring.

Se «Resultat av måling 5, 6 og 7» i kjøreboka.

## 2. Promptrundene

Måleplanen tillot to runder. Grensene var låst før målingene, og en endring skulle forkastes ved regresjon, også når den nådde sitt eget mål.

| | Runde 1 (SM-3) | Runde 2 (SM-4) |
|---|---|---|
| Målinger | 1 og 2: 13 kall, 0,2528 kr | 3 og 4: 13 kall, 0,2633 kr |
| Endringen | Når konkret erfaring dokumenterer en egenskap | Nøkkelord hentes også fra oppgavene i annonsen |
| Målet for runden | Nådd: 1 av 12 kjøringer har et krav over fasiten | Nådd: 77,5 % dekning mot 73,2 % før |
| Grensene som ble brutt | Grense 2: et nytt krav kom over fasiten («Er nøyaktig og pålitelig», par 1). Grense 6: dekningen i par 1 falt fra 63 til 59 % | Grense 1: 4 av 12 har et krav over fasiten. Grense 4: 2 av 12 bryter SM-2. Grense 6: dekningen i par 3 falt fra 67,7 til 61,5 %. Falske treff («telefon», «e-post») løftet treffprosenten i par 2 og 4 |
| Beslutning | **Forkastet** (`b136d31`) | **Forkastet** (`3bdaae4`) |

Noen av bruddene kan være tilfeldige, siden tolv kjøringer er få. Å beholde en av endringene ville likevel krevd at grensene ble endret etter at resultatet var kjent. Derfor ble den opprinnelige prompten beholdt og frosset, uten en tredje runde. Sondre kontrollerte og godkjente begge beslutningene.

Se «Resultat av måling 2» og «Resultat av måling 4» i kjøreboka.

## 3. Testpar 5, vurdert for seg

Testpar 5 (hjemmetjeneste) ble laget av Sondre og **aldri brukt i promptarbeidet**. Det ble åpnet etter at sluttmålingen var bekreftet. Måling 8 ga tre kjøringer, som ikke teller i tallene i avsnitt 1.

| Kriterium | Resultat |
|---|---|
| SM-2 | **3 av 3** |
| SM-3 | **3 av 3.** Kategoriene er lik fasiten i alle |
| SM-4 | 0 av 3. 8 av 12 nøkkelord i alle (66,7 %). Kravet er 10 av 12 |
| SM-1 | 0 av 3, bare på grunn av nøkkelordene |
| NFR-4 | Lengste 12,1 s |

Svakheten med nøkkelord finnes altså også i et nytt par. Tre kjøringer av ett par er for få til å si at kategoriene er bedre enn i par 1–4.

Se «Testpar 5: gjennomgang av fasiten» og «Resultat av måling 8» i kjøreboka.

## 4. Kostnad og SM-8

| Del | Kall | Kostnad |
|---|---|---|
| Runde 1 (måling 1 og 2) | 13 | 0,2528 kr |
| Runde 2 (måling 3 og 4) | 13 | 0,2633 kr |
| Sluttmåling og robusthet (måling 5–7) | 27 | 0,5182 kr |
| Testpar 5 (måling 8) | 3 | 0,0571 kr |
| **Story 5.1** | **56** | **1,0914 kr** av taket på 2,00 kr |

- **Antall kall:** 56 er talt i råsvarene. Sondres kontrollogg (954) oppga 41. Avviket er avklart: 56 er riktig, og logg 954 er rettet (2026-12-05, `7f516ac`).
- **Per full kjøring:** ca. 0,08 kr, mot kravet på 1 kr. Det er et anslag: gap-analysen koster 0,0192 kr i snitt, ganget med fire genereringer.
- **Hele prosjektet:** ca. 4,93 kr (0,51 USD hos OpenAI og 0 hos Mistral), lest av Sondre etter måling 7. Måling 8 er ikke med i det tallet. Med den blir totalen **ca. 4,99 kr** av 200 kr. Den totalen er regnet ut, ikke lest av på nytt.

## 5. Punktene fra retroen for epic 2

Vurdert ut fra råsvarene, uten nye kall:
- **R2, grensene på 30 krav og 40 nøkkelord:** den frosne prompten ga høyst 6 krav og 12 nøkkelord i måling 5–8. Grensene er ikke nær i testdataene, men en lang annonse er ikke målt. Svakheten står som kjent.
- **R4, korte nøkkelord og prefiksmatching:** det korteste nøkkelordet i måling 5 og 6 har fire tegn, og ingen treff er falske. Nøkkelord på én eller to bokstaver er ikke prøvd. Svakheten står som kjent.

## 6. Produksjonen

Prompten og modellen er uendret, så avsnitt 7 i måleplanen om produksjonssetting av en ny prompt gjelder ikke. Robusthet i produksjonen trenger derfor ingen ny test etter 5.1.
