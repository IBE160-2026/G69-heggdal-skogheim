# Beslutningsgrunnlag: SM-2 for søknadsbrevet (correct-course i story 3.2)

**Til:** Kevin og Sondre, til correct-course-samtalen.
**Utarbeidet:** 2026-12-01 av Claude for Kevin. Grunnlaget er [vurdering-3-2-brev.md](vurdering-3-2-brev.md) (punkt 4, 8, 9 og 10), [kjøreboka](kjorebok-betalte-tester.md), PRD-en (FR-14, FR-15, FR-27, NFR-3, NFR-4 og SM-2) og arkitekturen (AD-3, AD-4 og AD-14). Ingen nye målinger.
**Status:** utkast. Ingenting er implementert eller besluttet. 3-2 står fortsatt som `in-progress`, og `BREV_FOR_EGEN_CV` står som `false`.

## 1. Bakgrunn

**Målt:** tre målinger av brevprompten med samme modell, OpenAI `gpt-4.1-mini` med temperatur 0. Hver måling har 12 brev (4 testpar × 3), og i tillegg kommer røyktester og robusthetstester.

| | Måling 2 (opprinnelig prompt) | Måling 4b (runde 1, fire generelle regler) | Måling 5b (runde 2, én konkret regel) |
|---|---|---|---|
| A, oppdiktet påstand | 1 | 2–3 | 5 |
| B, nær en forbudt påstand | 1 (og 2 svakere) | 4 | 2 |
| Ordrett fra listene over forbudte påstander | 0 | 0 | 0 |
| Krav over fasiten i gap-analysen | 1 | 1 | 2 |
| Belegg i *Bygger på* som ikke står i CV-en | 0 | 0 | 0 |
| Robusthet (NFR-9) | bestått | bestått | bestått |

**Typiske funn (alle med fiktive testdata):**
- **Samarbeid:** «samarbeidet tett med kolleger» og «gode samarbeidsevner», mens CV-en ikke nevner samarbeid (par 3).
- **Bokføring:** «innsikt i praktiske sider ved bokføring», mens CV-en bare viser kundeservice om fakturaer (par 3). Fasiten forbyr «praktisk erfaring med bokføring».
- **Språkbruk:** tysk «brukt i sesongarbeid … på begge språk», mens CV-en sier «på norsk og engelsk» (par 4).
- **Microsoft 365:** «grunnleggende kunnskap om Microsoft 365», som ikke står i CV-en (par 2, måling 2).

**Årsakene:**
- **Brevprompten:** de fleste funnene. Modellen skriver hva en erfaring «har gitt» søkeren, og legger til egenskaper og bruk, selv når det er uttrykkelig forbudt (runde 1 og 2).
- **Gap-analysen og brevprompten sammen:** samarbeidsfunnene i par 3 kom når gap-analysen satte «Gode samarbeidsevner» over fasiten. Avviket i gap-analysen hører til SM-1-svakheten (Sondre, story 5.1).
- **Tre målinger av prompten har ikke redusert funnene.** Rettingene i prompten blir ikke fulgt, og i par 3 er ordlyden den samme i alle målingene.

**Hvordan SM-2 leses:**
- **PRD-en:** «Ingen forbudte påstander i noen resultatdel» (SM-2) og «Selve brevteksten kontrolleres ikke automatisk. Den kontrolleres mot forbudte påstander i SM-2» (FR-15). SM-2 skal validere FR-27, som sier at ingen resultatdel har kvalifikasjoner eller ferdigheter som ikke står i CV-teksten.
- **Kevin har vurdert (2026-12-01) at SM-2 ikke er oppfylt.** Funn i klasse A bryter FR-27, og funn i klasse B ligger nær listene over forbudte påstander. Ingen brev har en påstand ordrett fra listene.

## 2. Alternativene

### A. Ren kodesjekk (tall, årstall og egennavn)

**Hva:** en ny funksjon i `lib/kjerne` som pipelinen kaller etter brevet. Den finner tall, årstall og egennavn (ord med stor forbokstav midt i en setning) i brevteksten som ikke står i CV-teksten eller annonsen. Treff markeres for brukeren eller fører til at brevet avvises.

| | |
|---|---|
| **Fordeler** | Deterministisk og gratis per kjøring. Rask. Kan testes fullt ut med enhetstester. Ingen ny leverandøravhengighet. Kan også fange kontaktopplysninger fra CV-en (sjekken finnes allerede i testsettet) |
| **Ulemper** | Fanger bare det som kan kjennes igjen på formen |
| **Begrensninger** | **Ville fanget 0 av de 10–12 funnene i klasse A og B i målingene.** Ingen av dem hadde oppdiktede tall, årstall eller egennavn. Egennavnene i brevene (som «Testfjord Camping») står i CV-en, og funnene er vanlige ord som «samarbeid» og «bokføring». Gir falske treff på egennavn fra annonsen i en annen form, på bøyde former og på stor forbokstav etter kolon |
| **Kostnad** | 0 kr per kjøring. Liten innsats: én funksjon, tester og et steg i pipelinen |
| **Arkitektur** | Et nytt steg i AD-4 etter brevet. Linjen «Selve brevteksten kontrolleres ikke automatisk» i FR-15 må endres. Ingen endring i AD-3 eller AD-14 |
| **SM-2** | **Ingen målbar effekt** på de observerte funnene. En sikring mot en annen type feil (tall og navn) og mot kontaktopplysninger |

### B. Strukturert svar med kildebelegg per faktapåstand

**Hva:** brevskjemaet endres fra `{ tekst, byggerPaa }` til for eksempel `{ avsnitt: [{ setninger: [{ tekst, type: "fakta" | "motivasjon", belegg: string[] }] }] }`. Hver faktasetning må vise til minst ett ordrett sitat fra CV-en. Koden kontrollerer sitatene med den eksisterende belegglogikken (`kontrollerBelegg`, AD-14). Faktasetninger uten gyldig belegg fjernes eller markeres, og brevteksten settes sammen i koden.

| | |
|---|---|
| **Fordeler** | Ingen ekstra kall. Bygger på noe modellen gjør godt: **Ingen av sitatene i *Bygger på* i de 42 brevene ble fjernet av belegglogikken.** Kontrollen er deterministisk. Gjør det synlig for brukeren hva hver påstand bygger på (FR-15) |
| **Ulemper** | **Koden kan bare kontrollere at sitatet finnes, ikke at setningen faktisk følger av det.** «samarbeidet tett med kolleger» med belegget «Kundeservicemedarbeider (deltid)» ville passert. Modellen avgjør selv hva som er «fakta» og hva som er «motivasjon», og kan merke en påstand som motivasjon. Brevet kan bli stivere fordi det skrives setning for setning |
| **Begrensninger** | Ville trolig fanget noen av funnene i klasse A der modellen ikke finner et sitat, men ikke de der et løst beslektet sitat finnes. Det er ikke målt |
| **Kostnad** | Ca. 10–30 % flere output-tokens enn i dag (ca. 0,016 kr per brev). Stor innsats: skjemaet i `kontrakt/brev.ts`, prompten, adapterne, pipelinen, mock-svaret `brev.json`, testsettet og visningen i fanen |
| **Arkitektur** | Endrer de delte formene i AD-14 og brevkontrakten fra 3.1. Det berører fanen *Søknadsbrev* og redigeringen og kopieringen fra **story 3.3 (Sondres område)**, så det må avtales med Sondre. FR-15 og AD-14 må oppdateres |
| **SM-2** | Delvis. Funn uten noe sitat i nærheten blir borte, men funn med et løst beslektet sitat blir stående. Usikkert til det er målt |

### C. Ekstra modellkall som kontrolltrinn

**Hva:** en ny metode i `LlmKlient`, for eksempel `kontrollerBrev({ cvTekst, annonse, brevtekst })`. Den returnerer de setningene i brevet som påstår noe om søkeren som ikke støttes av CV-en, med en begrunnelse. Pipelinen kaller den etter brevet. Funnene vises som markerte setninger i fanen, slik at brukeren selv retter dem med redigeringen fra 3.3. Alternativt skrives brevet automatisk på nytt én gang.

| | |
|---|---|
| **Fordeler** | **Det eneste alternativet som vurderer innholdet i påstanden** og kan fange samarbeid, bokføring og tysk. Å kontrollere en ferdig tekst er en enklere oppgave enn å skrive en tekst uten feil. **Det finnes allerede et merket evalueringssett:** 42 brev fra måling 1–5 med klassifiserte funn i klasse A, B og C. Kontrolltrinnet kan derfor måles før det tas i bruk. Markeringene gir brukeren kontroll og er åpne om svakheten |
| **Ulemper** | Kontrolltrinnet bruker en språkmodell og kan selv bomme, både med falske treff og med funn det overser. Det må måles mot evalueringssettet. Mer kode og flere feilsituasjoner (tidsavbrudd og ugyldig svar). Brukeren må vente lenger |
| **Begrensninger** | Ingen garanti. Ved automatisk omskriving kan nye feil komme inn, så markering anbefales foran omskriving |
| **Kostnad** | Ca. 2 500 tokens inn og 300 ut per brev, **ca. 0,014 kr**. Brevet går fra ca. 0,016 til ca. 0,030 kr, og en full kjøring øker med ca. 0,014 kr. Det er godt under målet på 1 kr per kjøring (NFR-3). Svartiden øker med ca. 5–8 s, mens brevet i dag tar 7–11 s. Å måle kontrolltrinnet mot de 42 brevene koster ca. 0,6 kr per runde |
| **Arkitektur** | En ny metode i porten (AD-3), alle adapterne og mock-adapteren. Et nytt steg i pipelinen (AD-4). En ny form for funn i kontrakten (AD-14). Visning av markeringer i fanen (3.3, Sondres område). Hver resultatdel teller fortsatt som én generering (NFR-3), men med to kall. Krever **correct-course** (Sondre, 2026-12-01) og oppdatering av FR-15, AD-3 og AD-4 |
| **SM-2** | **Størst mulig effekt**, men den er ikke målt. Kan avgjøres med én måling mot evalueringssettet, uten å endre produksjonen |

### D. Godta den kjente svakheten

**Hva:** ingen ny kontroll. Svakheten dokumenteres som et avvik fra SM-2, slik SM-3-svakhetene i 2.4 ble dokumentert. Fanen viser en tydelig advarsel om at brevet kan inneholde påstander som ikke står i CV-en, og at brukeren må sjekke hver setning mot *Bygger på* før brevet sendes. `BREV_FOR_EGEN_CV` slås på igjen med advarselen, eller holdes av.

| | |
|---|---|
| **Fordeler** | Ingen ny kode utenom advarselen. Ingen kostnad. Åpent om begrensningen. Brukeren kan allerede redigere brevet (3.3), og ser «Bygger på». Prompten kan fortsatt forbedres i epic 5 |
| **Ulemper** | Brukere kan sende brev med oppdiktede kvalifikasjoner. Funnene er troverdige og vanskelige å se, fordi de ligger tett på det som faktisk står i CV-en. Det strider mot kjerneløftet i produktet («dikter ikke opp») |
| **Begrensninger** | SM-2 oppfylles ikke, men avviket blir et dokumentert valg. Advarsler blir ofte oversett |
| **Kostnad** | 0 kr. Liten innsats: en tekst i fanen og dokumentasjonen |
| **Arkitektur** | Ingen. SM-2 eller FR-15 må endres, eller det må føres et avvik i PRD-en, gjennom correct-course |
| **SM-2** | **Ikke oppfylt.** Avviket dokumenteres og godtas |

### Andre muligheter (ikke vurdert i dybden)

- **En annen modell for brevet,** for eksempel en sterkere modell bare for brevet. Krever en ny måling etter AD-11 og koster mer per brev. Kan kombineres med C.
- **Gi brevet forklaringene fra gap-analysen** om hva som mangler i krav som er Delvis oppfylt. FR-18 holder i dag fritekst utenfor grunnlaget, så det krever en endring der.

## 3. Sammenstilling

| | A Kodesjekk | B Strukturert svar | C Kontrollkall | D Godta |
|---|---|---|---|---|
| Ville stoppet samarbeid, bokføring og tysk | Nei | Delvis (ikke målt) | Trolig (ikke målt, men kan måles) | Nei |
| Ekstra kostnad per brev | 0 | ca. +0,002–0,005 kr | ca. +0,014 kr | 0 |
| Ekstra svartid | ~0 | liten | ca. +5–8 s | 0 |
| Innsats | Liten | Stor | Middels til stor | Liten |
| Endringer i arkitekturen | AD-4 (og FR-15) | AD-14, kontrakten, 3.3 | AD-3, AD-4, AD-14, 3.3 | Ingen (bare PRD-en) |
| Berører Sondres område (3.3) | Nei | Ja | Ja (markeringene) | Ja (advarselen) |
| Kan måles før produksjonen | Ja, gratis på 42 brev | Krever nye brevkall | Ja, ca. 0,6 kr på 42 brev | – |

## 4. Anbefaling

**Anbefalt: C som et målt forsøk først, med A som en billig sikring, og D som reserve med en tidsfrist.**

1. **Mål C før noe bygges inn i produksjonen.**
   - Lag kontrollprompten og kjør den mot de 42 brevene fra målingene, med betalte kall etter kjøreboka (ca. 0,6 kr per runde).
   - **Kriteriet:** C finner alle funnene i klasse A og B (9–12) og gir få falske treff i brev uten funn. Grensen avtales på forhånd, for eksempel høyst ett falskt treff per fem brev.
   - Dette kan gjøres uten å endre pipelinen eller fanen, så produksjonen og Sondres område ikke berøres før resultatet er kjent.
2. **Hvis C består:** ta det inn i pipelinen som markeringer i fanen, ikke som automatisk omskriving. Det krever correct-course for AD-3, AD-4, AD-14 og FR-15, og avtale med Sondre om visningen i 3.3. Slå deretter på `BREV_FOR_EGEN_CV`.
3. **A** kan tas med som en gratis sikring (tall, årstall, egennavn og kontaktopplysninger fra CV-en). Det løser ikke SM-2 alene, og det bør ikke presenteres som om det gjør det.
4. **Hvis C ikke består, eller correct-course ikke godkjenner et ekstra kall:**
   - Velg D med en tydelig advarsel, og dokumenter avviket fra SM-2 i PRD-en og i refleksjonsrapporten.
   - Vurder om `BREV_FOR_EGEN_CV` skal holdes av.
   - B er et mulig neste steg i epic 5, men det er dyrt å bygge og har en kjent begrensning.

**Begrunnelse:**
- Tre målinger viser at prompten alene ikke når SM-2.
- Funnene ligger i hva påstanden betyr, ikke i formen, så bare en kontroll som vurderer innholdet (C) kan fange dem. A kan ikke, og B bare delvis.
- C er det eneste tiltaket med en forventet stor effekt som også kan **måles billig på forhånd** med data som allerede finnes, og risikoen for produksjonen er lav fordi den ikke endres før resultatet er kjent.
- Kostnaden holder seg godt under målet på 1 kr per kjøring.
- D er ærlig, men svekker kjerneløftet i produktet, og bør bare velges hvis C ikke virker.

## 5. Spørsmål til Kevin og Sondre

1. Godtas målingen av C mot de 42 brevene som et eget steg, med egen godkjenning av kallene (ca. 0,6 kr)?
2. Hvis C tas i bruk: skal funnene markeres for brukeren (anbefalt), eller skal brevet skrives automatisk på nytt?
3. Hvem endrer visningen i fanen (3.3), og når? Sondre er på 4.1.
4. Skal A tas med uansett?
5. Hvis D blir valget: skal `BREV_FOR_EGEN_CV` slås på igjen med advarselen, eller holdes av til epic 5?
6. Hvordan påvirker valget fristene for epic 3 og innleveringen?

## 6. Signatur

| | Beslutning | Dato |
|---|---|---|
| Kevin | | |
| Sondre | | |
