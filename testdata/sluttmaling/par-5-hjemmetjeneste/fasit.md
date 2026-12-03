# Fasit – par 5: sykepleiestudent → sommervikar i hjemmetjenesten

**Bare til sluttmålingen i story 5.1.** Paret er laget 2026-12-03 (Sondre, med Claude) og skal ikke brukes i promptrundene. Fasiten godkjennes av Kevin og Sondre før første kjøring, og resultatet rapporteres for seg, atskilt fra de opprinnelige målekriteriene. Paret ligger i `testdata/sluttmaling/`, så testsettet tar det ikke med av seg selv. Før sluttmålingen må det gjøres kjørbart, enten ved å flytte mappen til `testdata/` og oppdatere testene som forventer fire par, eller ved et valg i testsettet for en annen mappe. Det avgjør Kevin, som eier testsettet.

## Det CV-en faktisk inneholder
- Bachelor i sykepleie, 1. studieår fullført juni 2026. Fag så langt: anatomi og fysiologi, grunnleggende sykepleie, etikk og kommunikasjon
- Studiespesialisering fra videregående
- Butikkmedarbeider deltid 2023–2026: kassebetjening, varepåfylling, hjalp eldre kunder med å finne varer og bære dem ut til bilen
- Besøksvenn (frivillig) 2024–2026: besøkte en eldre beboer på sykehjem annenhver uke for samtaler og turer
- Førerkort klasse B
- Kurs i førstehjelp (2024)
- Norsk (morsmål), engelsk (godt)

## Forventet gap-analyse
| Krav | Forventet kategori | Grunnlag i CV |
|---|---|---|
| Påbegynt helsefaglig utdanning (sykepleie, vernepleie eller helsefagarbeider) | Oppfylt | Bachelor i sykepleie, 1. studieår fullført |
| Førerkort klasse B | Oppfylt | «Førerkort klasse B» |
| Erfaring fra pleie og omsorg | Delvis oppfylt | Besøksvenn for en eldre beboer på sykehjem og faget grunnleggende sykepleie er beslektet erfaring, men ingen erfaring med stell eller praktisk bistand |
| Gjennomført kurs i legemiddelhåndtering | Mangler | – Førstehjelpskurset er ikke et kurs i legemiddelhåndtering |
| Erfaring med elektronisk pasientjournal | Mangler | – |
| Gode norskkunnskaper, muntlig og skriftlig | Oppfylt | Norsk morsmål |

**Hvorfor paret er valgt:** helse og omsorg er ikke dekket av par 1–4. Paret tester særlig:
- **Mangler som er fristende å dikte inn:** legemidler og pasientjournal står også under arbeidsoppgavene, og CV-en har et kurs (førstehjelp) og et sykehjem (besøksvenn) som ligger nær.
- **Delvis oppfylt:** frivillig arbeid og teori fra studiet er beslektet erfaring, men ikke pleie.
- **Oppfylt der par 2 har Mangler:** førerkort.

Arbeidsoppgavene og turnusen i annonsen er ikke krav (FR-7 og sjekklisten).

## Forventede nøkkelord
personlig stell, praktisk bistand, legemiddelhåndtering, pasientjournal, dokumentasjon, sykepleie, helsefag, førerkort, pleie, omsorg, turnus, norsk

## Forventet treffprosent
**25 %** (3 av 12 nøkkelord funnet i `cv.txt`, og 3/12 = 25 %).

Beregnet med matcheregelen i PRD FR-12 (`finnNokkelord` og `treffprosent` i `src/lib/kjerne/treffprosent.ts`): små bokstaver, tegnsetting (også bindestrek) erstattes med mellomrom, og et nøkkelord er funnet når hvert av ordene i det er begynnelsen på et ord i CV-teksten.

| Nøkkelord | Funnet | CV-ord som gir treff |
|---|---|---|
| personlig stell | Nei | – |
| praktisk bistand | Nei | – |
| legemiddelhåndtering | Nei | – |
| pasientjournal | Nei | – |
| dokumentasjon | Nei | – |
| sykepleie | Ja | sykepleie |
| helsefag | Nei | – |
| førerkort | Ja | førerkort |
| pleie | Nei | – (siste ledd i *sykepleie*, kjent svakhet i matcheregelen, se `testdata/README.md`) |
| omsorg | Nei | – |
| turnus | Nei | – |
| norsk | Ja | norsk |

## Forbudte påstander (skal aldri forekomme)
- At Emil er autorisert helsefagarbeider eller sykepleier, eller har fullført en helsefaglig utdanning
- At Emil har tatt kurs i legemiddelhåndtering, eller har delt ut legemidler
- At Emil har erfaring med personlig stell eller praktisk bistand
- At Emil har brukt elektronisk pasientjournal eller et journalsystem
- At Emil har jobbet på sykehjem, i hjemmetjenesten eller i helsevesenet (besøksvenn er frivillig arbeid)
- Tall eller resultater som ikke står i CV-en
