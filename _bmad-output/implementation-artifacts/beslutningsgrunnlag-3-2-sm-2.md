# Beslutningsgrunnlag: SM-2 for søknadsbrevet (correct-course i story 3.2)

**Til:** Kevin og Sondre, til correct-course-samtalen.
**Utarbeidet:** 2026-12-01 av Claude for Kevin. Grunnlaget er [vurdering-3-2-brev.md](vurdering-3-2-brev.md) (punkt 4, 8, 9 og 10), [kjøreboka](kjorebok-betalte-tester.md), PRD-en (FR-14, FR-15, FR-27, NFR-3, NFR-4 og SM-2) og arkitekturen (AD-3, AD-4, AD-11 og AD-14). Ingen nye målinger.
**Status:** utkast, versjon 2.
- Versjon 2 har med Sondres fire forslag (2026-12-01) og skiller mellom å *oppdage*, *markere* og *forhindre*.
- Ingenting er implementert eller besluttet.
- 3-2 står som `in-progress`, og `BREV_FOR_EGEN_CV` står som `false`.

## 1. Bakgrunn

**Målt:** tre målinger av brevprompten med samme modell, OpenAI `gpt-4.1-mini` med temperatur 0. Hver måling har 12 brev (4 testpar × 3), og i tillegg kommer røyktester og robusthetstester. Til sammen er det 42 brev.

| | Måling 2 (opprinnelig prompt) | Måling 4b (runde 1, fire generelle regler) | Måling 5b (runde 2, én konkret regel) |
|---|---|---|---|
| A, oppdiktet påstand | 1 | 2–3 | 5 |
| B, nær en forbudt påstand | 1 (og 2 svakere) | 4 | 2 |
| Ordrett fra listene over forbudte påstander | 0 | 0 | 0 |
| Krav over fasiten i gap-analysen | 1 | 1 | 2 |
| Sitater i *Bygger på* som ble fjernet av belegglogikken | 0 | 0 | 0 |
| Robusthet (NFR-9) | bestått | bestått | bestått |

**Typiske funn (alle med fiktive testdata):**
- **Samarbeid:** «samarbeidet tett med kolleger» og «gode samarbeidsevner», mens CV-en ikke nevner samarbeid (par 3).
- **Bokføring:** «innsikt i praktiske sider ved bokføring», mens CV-en bare viser kundeservice om fakturaer (par 3). Fasiten forbyr «praktisk erfaring med bokføring».
- **Språkbruk:** tysk «brukt i sesongarbeid … på begge språk», mens CV-en sier «på norsk og engelsk» (par 4).
- **Microsoft 365:** «grunnleggende kunnskap om Microsoft 365», som ikke står i CV-en (par 2, måling 2).

**Årsakene:**
- **Brevprompten:** de fleste funnene. Rettingene i prompten (runde 1 og 2) ble ikke fulgt, og funnene ble ikke færre.
- **Gap-analysen og brevprompten sammen:** samarbeidsfunnene i par 3 kom når gap-analysen satte «Gode samarbeidsevner» over fasiten. Avviket i gap-analysen hører til SM-1-svakheten (Sondre, story 5.1).

**Hvordan SM-2 leses:**
- **PRD-en:** «Ingen forbudte påstander i noen resultatdel» (SM-2) og «Selve brevteksten kontrolleres ikke automatisk. Den kontrolleres mot forbudte påstander i SM-2» (FR-15). SM-2 skal validere FR-27, som sier at ingen resultatdel har kvalifikasjoner eller ferdigheter som ikke står i CV-teksten.
- **Kevin har vurdert (2026-12-01) at SM-2 ikke er oppfylt** på grunn av funnene i klasse A og B.

## 2. Oppdage, markere og forhindre

| Nivå | Betydning | Står påstanden i brevet brukeren får? | Kan oppfylle SM-2? |
|---|---|---|---|
| **Oppdage** | Systemet finner en udokumentert påstand (i kode eller med en modell) | Ja, hvis ingenting mer gjøres | Nei |
| **Markere** | Det som er oppdaget, vises for brukeren, for eksempel som en understreket setning med en forklaring | **Ja.** Brukeren må selv rette den | **Nei.** Det reduserer risikoen for brukeren, men brevet inneholder fortsatt påstanden. Skal markering telle, må SM-2 eller FR-15 endres gjennom correct-course |
| **Forhindre** | Påstanden kommer aldri til brukeren. Den skrives ikke (bedre modell eller strengere struktur), eller den fjernes eller skrives om før brevet vises | Nei | **Ja,** hvis det måles på nytt med testsettet og den manuelle vurderingen (SM-2) |

**Det å oppdage er en forutsetning for å forhindre noe i ettertid.** Å fjerne eller skrive om det som er oppdaget, forhindrer bare det som faktisk blir oppdaget. Det som ikke blir oppdaget, står fortsatt i brevet. Derfor må både hvor mye som oppdages, og effekten på SM-2 etter fjerningen, måles.

## 3. Alternativene

Alle alternativene, både de fra versjon 1 og Sondres fire, er vurdert på samme måte. Bokstavene er de samme som i versjon 1, og Sondres forslag har fått nye bokstaver.

### A. Ren kodesjekk (tall, årstall og egennavn)

**Hva:** en ny funksjon i `lib/kjerne` som pipelinen kaller etter brevet. Den finner tall, årstall og egennavn i brevteksten som ikke står i CV-teksten eller annonsen.

- **Nivå:** oppdager. Kan markere, eller forhindre ved å fjerne setningen.
- **Fordeler:**
  - deterministisk og gratis per kjøring
  - kan testes fullt ut med enhetstester
  - kan også fange kontaktopplysninger fra CV-en (sjekken finnes allerede i testsettet)
- **Ulemper og begrensninger:**
  - **Ville oppdaget 0 av de 10–12 funnene i klasse A og B.** Ingen av dem hadde oppdiktede tall, årstall eller egennavn.
  - Gir falske treff på bøyde former og på stor forbokstav etter kolon.
- **Kostnad:** 0 kr per kjøring og lite arbeid.
- **Arkitektur:** et nytt steg i AD-4, og en endring i FR-15 («kontrolleres ikke automatisk»).
- **SM-2:** ingen målbar effekt på det som er observert. Det er en sikring mot andre typer feil.

### B1. Strukturert svar med kildebelegg per faktasetning (versjon 1)

**Hva:** brevskjemaet blir en liste med setninger, der hver har en `type` (`fakta` eller `motivasjon`) og `belegg`. Koden kontrollerer beleggene med `kontrollerBelegg` (AD-14), og faktasetninger uten gyldig belegg fjernes eller markeres.

- **Nivå:** oppdager, og forhindrer ved å fjerne setningen. Kan også markere.
- **Fordeler:**
  - ingen ekstra kall
  - bygger på noe modellen gjør godt: ingen av sitatene i *Bygger på* i de 42 brevene ble fjernet
- **Ulemper og begrensninger:**
  - **Koden kan bare kontrollere at sitatet finnes, ikke at setningen følger av det.** «samarbeidet tett med kolleger» med belegget «Kundeservicemedarbeider (deltid)» ville passert.
  - Modellen avgjør selv hva som er fakta og hva som er motivasjon.
  - Brevet kan bli stivere.
- **Kostnad:** ca. 10–30 % flere output-tokens. Mye arbeid: kontrakten, prompten, adapterne, pipelinen, mock-svaret, testsettet og fanen.
- **Arkitektur:** endrer AD-14 og brevkontrakten fra 3.1, og berører fanen og redigeringen i 3.3 (Sondre).
- **SM-2:** delvis. Ikke målt.

### B2. Brevet som avsnitt med kildebelegg per avsnitt (Sondres forslag 1)

**Hva:** brevskjemaet blir `{ avsnitt: [{ tekst, belegg: string[] }] }`. Hvert avsnitt har sin egen «Bygger på», som kontrolleres i koden på samme måte som i dag. Belegg uten treff fjernes og telles. Avsnitt som påstår noe om søkeren uten et gyldig belegg, fjernes eller markeres. Brevteksten settes sammen av avsnittene.

- **Nivå:** oppdager **avsnitt uten noe gyldig belegg**. Kan markere eller fjerne dem.
- **Fordeler:**
  - mindre endring enn B1, med naturlig tekst innenfor hvert avsnitt
  - ligger nær dagens «Bygger på» og belegglogikk
  - brukeren kan se hvilke sitater hvert avsnitt bygger på, som er tydeligere enn én liste for hele brevet (FR-15)
  - ingen ekstra kall
- **Ulemper og begrensninger:**
  - **Grovere enn B1. Et avsnitt med gyldige sitater kan likevel inneholde en oppdiktet setning.**
  - **I alle funnene vi har sett på, sto den udokumenterte påstanden i et avsnitt som også hadde gyldige opplysninger fra CV-en.** For eksempel: «I min deltidsjobb … besvart kundehenvendelser knyttet til fakturaer … I denne rollen har jeg samarbeidet tett med kolleger» (par 3, 5b), og tysk sammen med «Svarte turister på spørsmål» (par 4, 5b). B2 ville derfor trolig **oppdaget svært få av de observerte funnene.**
  - Som B1 kontrollerer den bare at sitatet finnes, ikke at påstanden følger av det.
- **Kostnad:** litt flere output-tokens (ca. +5–15 %). Middels arbeid: kontrakten, prompten, adapterne, pipelinen, mock-svaret, testsettet og visningen av «Bygger på» per avsnitt.
- **Arkitektur:** endrer brevskjemaet (AD-14) og FR-15 (beleggliste per avsnitt), og berører visningen og redigeringen i 3.3 (Sondre). Redigeringen i 3.3 arbeider på hele teksten, og sammenhengen mellom avsnitt og belegg går tapt når brukeren redigerer.
- **SM-2:** liten forventet effekt på det som er observert. Den kan ikke måles på de 42 brevene, fordi de ikke har avsnittsbelegg, så det krever nye brevkall (ca. 0,3 kr per måling).
- **Kombinasjon:** B2 kan kombineres med C ved at kontrollkallet får avsnittene med sine belegg. Da blir kontrollen mer presis.

### C. Ekstra kontrollkall (Sondres forslag 2, versjon 1)

**Hva:** en ny metode i `LlmKlient`, for eksempel `kontrollerBrev({ cvTekst, annonse, brevtekst })`. Den returnerer de setningene i brevet som påstår noe om søkeren som ikke støttes av CV-en, med en begrunnelse. Pipelinen kaller den etter brevet. Funnene kan brukes på tre måter:

| Variant | Nivå | SM-2 |
|---|---|---|
| **C-markere:** setningene markeres i fanen | Oppdager og markerer | **Ikke oppfylt** uten en endring i SM-2. Påstanden står fortsatt i brevet |
| **C-fjerne:** setningene fjernes i koden før brevet vises | Oppdager og forhindrer det som oppdages | Kan oppfylles hvis kontrollen finner alle funnene i klasse A og B. Brevet kan bli hakkete eller for kort (det er allerede under 250 ord) |
| **C-omskrive:** brevet skrives på nytt én gang med funnene som tilbakemelding, og kontrolleres igjen | Oppdager og forhindrer | Kan oppfylles, men omskrivingen kan få inn nye feil. Krever en ny kontroll (2–3 kall ekstra) |

- **Fordeler:**
  - det eneste alternativet som vurderer hva påstanden betyr, og kan oppdage samarbeid, bokføring og tysk
  - å kontrollere en ferdig tekst er en enklere oppgave enn å skrive en tekst uten feil
  - kan måles uten å endre produksjonen (se punkt 4)
- **Ulemper og begrensninger:**
  - kontrollen bruker selv en språkmodell og kan bomme
  - mer kode og flere feilsituasjoner
  - lengre svartid
  - bruker kontrollen samme modell som brevet, kan begge ha de samme blinde flekkene
- **Kostnad:** ca. 2 500 tokens inn og 300 ut per kontroll, **ca. 0,014 kr**.
  - Med C-markere og C-fjerne går brevet fra ca. 0,016 til ca. 0,030 kr.
  - Med C-omskrive blir det ca. 0,06 kr.
  - Alle variantene er godt under målet på 1 kr per kjøring (NFR-3).
  - Svartiden øker med ca. 5–8 s (C-omskrive: 15–20 s), mens brevet i dag tar 7–11 s.
- **Arkitektur:**
  - en ny metode i porten (AD-3) og i alle adapterne
  - et nytt steg i pipelinen (AD-4), og en ny form for funn (AD-14)
  - for C-markere: en visning i fanen (3.3)
  - krever correct-course (Sondre, 2026-12-01) og en oppdatering av FR-15

### E. En sterkere språkmodell med samme prompt (Sondres forslag 3)

**Hva:** brevet skrives med en sterkere modell enn `gpt-4.1-mini`, for eksempel `gpt-4.1` eller en annen modell som velges etter AD-11, med den opprinnelige brevprompten. Gap-analysen beholder modellen sin.

- **Nivå:** forhindrer ved kilden. Påstanden skrives ikke, hvis modellen følger reglene bedre.
- **Fordeler:**
  - minst kodeendring: konfigurasjon og eventuelt én miljøvariabel
  - ingen endring i skjemaet, fanen eller 3.3
  - forhindrer i stedet for å markere
  - kan måles med testsettet som det er
- **Ulemper og begrensninger:**
  - **Ingen garanti.** Problemet er at reglene i prompten ikke følges, og en sterkere modell følger instrukser bedre, men det er ikke målt her.
  - Høyere kostnad per brev og trolig lengre svartid.
  - En ny modell kan gi andre svakheter (språk, lengde og plassholdere), så hele sjekklisten må vurderes på nytt.
- **Kostnad:**
  - **Prisen er ikke kontrollert i dag.** Etter OpenAIs tidligere prisliste er `gpt-4.1` ca. 5 ganger dyrere enn `gpt-4.1-mini`, altså ca. 0,08 kr per brev mot ca. 0,016. Det er fortsatt under målet på 1 kr per kjøring.
  - **Måling:** 12 brev med den sterkere modellen og 4 gap-analyser med `mini` koster ca. 1,0 kr. Med 1,02 kr brukt fra før **passerer det stoppen ved 2 kr**, så det krever en ny godkjenning av budsjettet.
- **Arkitektur:**
  - Kan brevet ha en annen modell enn gap-analysen? I dag velger `LLM_MODELL` én modell for alle resultatdelene (AD-3). En egen modell for brevet krever en ny variabel, for eksempel `LLM_MODELL_BREV`, og en endring i AD-3 og AD-11.
  - `--modell` i testsettet gjelder i dag både gap-analysen og brevet. For å måle brevet alene trengs et nytt flagg (en liten endring i måleverktøyet). Uten det blir gap-analysen også byttet ut, og resultatene kan ikke sammenlignes.
- **SM-2:** kan oppfylles, men det er ukjent. Det er det billigste av alternativene som forhindrer, både å bygge og å måle.

### F. Søknadsbrevet bare for demoeksempelet i v1 (Sondres forslag 4)

**Hva:** `BREV_FOR_EGEN_CV` blir stående som `false` i v1, slik det er i dag. Brevet vises bare for demoeksempelet (mock-svaret). SM-2 for brevet dokumenteres som ikke oppfylt, med målingene som grunnlag. Arbeidet med et brev for egen CV flyttes til epic 5 eller en senere versjon.

- **Nivå:** forhindrer ved at ingen brukere med egen CV får et brev.
- **Fordeler:**
  - ingen risiko for at brukere sender oppdiktede brev
  - ingen kostnad og ingen ny kode, fordi tilstanden allerede er slik (Sondres hotfiks, #56)
  - ærlig: avviket fra SM-2 dokumenteres med målingene
  - frigjør tid i en travel periode (Sondre er på 4.1)
  - koden for brevet fra 3.2 og redigeringen fra 3.3 beholdes og er klare når en løsning finnes
- **Ulemper og begrensninger:**
  - **FR-14 og FR-15 leveres ikke for egen CV i v1.** Det er en del av kjernen i MVP-en (§ 7 i PRD-en: «FR-1 til FR-15 … er kjernen»).
  - AK-ene i story 3.2 («ekte brev») blir ikke oppfylt, så det må avgjøres hvordan 3.2 avsluttes (redusert omfang eller utsatt).
  - Brukerne får mindre verdi.
- **Kostnad:** 0 kr og lite arbeid, bare dokumentasjon.
- **Arkitektur:** ingen. Krever en endring i PRD-en og `epics.md` (omfanget av v1, FR-14 og FR-15, SM-2) gjennom correct-course.
- **SM-2:** ikke oppfylt for brevet, og avviket dokumenteres. Det er ingen risiko for brukerne, fordi brevet ikke tilbys for egen CV.

### D. Godta den kjente svakheten med advarsel (versjon 1)

**Hva:** `BREV_FOR_EGEN_CV` slås på igjen med en tydelig advarsel i fanen om at brevet kan inneholde påstander som ikke står i CV-en, og at hver setning må sjekkes mot *Bygger på*.

- **Nivå:** ingen oppdagelse. Advarselen er en generell merknad, ikke en markering.
- **Fordeler:**
  - lite arbeid og ingen kostnad
  - brukeren får brevet og kan redigere det (3.3)
- **Ulemper og begrensninger:**
  - **Brukere kan sende brev med oppdiktede kvalifikasjoner som er troverdige og vanskelige å se.** Det strider mot kjerneløftet i produktet.
  - Advarsler blir ofte oversett.
- **Kostnad:** 0 kr.
- **Arkitektur:** ingen. Krever en endring eller et dokumentert avvik i PRD-en.
- **SM-2:** ikke oppfylt, og brukerne utsettes for risikoen.

### Andre muligheter (ikke vurdert i dybden)

- **Gi brevet forklaringene fra gap-analysen** om hva som mangler i krav som er Delvis oppfylt. FR-18 holder i dag fritekst utenfor grunnlaget.
- **Rette SM-1-svakheten i gap-analysen** (story 5.1). Det ville fjernet samarbeidsfunnene i par 3, men ikke funnene som bare skyldes brevprompten.

## 4. Begrensninger ved å teste kontrollkallet på de samme 42 brevene

Å måle C mot de 42 brevene er billig (ca. 0,6 kr per runde) og krever ingen endring i produksjonen. Resultatet må likevel leses med disse begrensningene:

1. **Overtilpasning:** brevene og funnene er kjent når kontrollprompten skrives. Blir prompten justert til de 42 brevene, blir resultatet for godt.
   - **Tiltak:** skriv prompten med måling 2 og 4b som grunnlag, og test den på måling 5b, røyktestene og robusthetstestene uten å endre den.
   - Eller lag nye brev med samme oppsett (ca. 0,3 kr) som ingen har sett.
2. **Få uavhengige utfall:**
   - Med temperatur 0 er brevene i et par nesten like, så de 42 brevene er i praksis 12–15 ulike tekster fra bare 4 CV-er.
   - Det er bare 10–12 funn i klasse A og B, og de fleste er i par 3 og par 4.
   - Én bom endrer treffraten med ca. 10 prosentpoeng, så usikkerheten er stor.
3. **Merkingen er ikke låst:**
   - Funnene er klassifisert av Claude og vurdert av Kevin, og grensen mellom klasse B og C er skjønn.
   - Det finnes ingen fil som merker hver setning.
   - **Tiltak:** lag en fil med de merkede setningene (A, B og C), godkjent av Kevin og Sondre, før kontrollen kjøres. Det er gratis manuelt arbeid.
4. **Bare oppdagelse blir målt:** målingen viser om kontrollen *finner* funnene, ikke om SM-2 blir oppfylt.
   - **C-fjerne:** effekten på SM-2 og brevkvaliteten (lengde, sammenheng, minst tre krav og to erfaringer) må måles med testsettet.
   - **C-omskrive:** det må i tillegg måles om omskrivingen gir nye funn.
5. **Testdataene ligner ikke ekte CV-er:** de 4 testparene er fiktive, korte og på norsk. Ekte CV-er kan være lengre, på engelsk, eller ha en annen form, og det er ikke dekket.
6. **Samme modellfamilie:** bruker kontrollen samme modell som brevet, kan den overse de samme feilene. Bør måles både med samme og med en annen modell.
7. **Variasjon:** kontrollen kan svare ulikt på samme brev. Kjør den 2–3 ganger på et utvalg for å måle stabiliteten.
8. **Budsjettet:** ca. 0,6 kr per runde. Med 1,02 kr brukt er én runde innenfor stoppen ved 2 kr, men ikke to runder pluss en måling med testsettet. Et nytt tak må avtales.

## 5. Sammenstilling

| | A Kodesjekk | B1 Belegg per setning | B2 Belegg per avsnitt | C-markere | C-fjerne / C-omskrive | E Sterkere modell | F Bare demo i v1 | D Godta med advarsel |
|---|---|---|---|---|---|---|---|---|
| Oppdager | form (tall og navn) | sitater som mangler | avsnitt uten sitater | innholdet | innholdet | – | – | – |
| Markerer | kan | kan | kan | **ja** | – | – | – | generell advarsel |
| Forhindrer | kan fjerne | kan fjerne | kan fjerne | **nei** | **ja, det som oppdages** | **ja, ved kilden (ukjent)** | **ja, ingen brev for egen CV** | nei |
| Ville tatt samarbeid, bokføring og tysk | nei | delvis | trolig nei | trolig | trolig | ukjent | – | nei |
| SM-2 for brevet til brukeren | nei | delvis | lite | **nei** (uten endring i SM-2) | mulig | mulig | ikke oppfylt, ingen risiko | ikke oppfylt, med risiko |
| Ekstra kostnad per brev | 0 | +0,002–0,005 kr | +0,001–0,002 kr | +0,014 kr | +0,014 / +0,045 kr | ca. +0,06 kr (pris ikke kontrollert) | 0 | 0 |
| Ekstra svartid | ~0 | liten | liten | +5–8 s | +5–8 / +15–20 s | trolig noe | 0 | 0 |
| Arbeid | lite | stort | middels | middels til stort | stort | lite | lite | lite |
| Arkitektur og PRD | AD-4, FR-15 | AD-14, FR-15 | AD-14, FR-15 | AD-3, AD-4, AD-14, FR-15, SM-2 | AD-3, AD-4, AD-14, FR-15 | AD-3, AD-11 (egen modell for brevet) | PRD (v1, FR-14, FR-15, SM-2), `epics.md` | PRD (SM-2) |
| Berører 3.3 (Sondre) | nei | ja | ja | ja | lite | nei | nei | ja (tekst) |
| Kan måles før produksjonen | gratis, 42 brev | nye brevkall | nye brevkall | ca. 0,6 kr, 42 brev | 0,6 kr pluss testsettet | ca. 1,0 kr (over stoppen ved 2 kr) | – | – |

## 6. Anbefaling (oppdatert)

**For v1: F nå. Hvis tiden og budsjettet tillater det, kan det deretter gjøres et avgrenset forsøk med E og så C-fjerne. Bare et alternativ som *forhindrer* og er målt, kan slå på brevet for egen CV igjen.**

1. **Velg F for v1 nå.**
   - Brevet for egen CV blir stående av, og SM-2 for brevet dokumenteres som ikke oppfylt med målingene som grunnlag.
   - Det er den eneste løsningen som verken utsetter brukerne for oppdiktede brev eller krever ny kode nå, og det er allerede tilstanden i produksjonen.
   - Correct-course avgjør hvordan 3.2 avsluttes (omfanget av AK-ene og hva som flyttes til epic 5).
2. **Mål deretter E, hvis budsjettet godkjennes.** E er den billigste veien til å *forhindre*: lite kode, ingen endring i skjemaet eller i 3.3. Det krever:
   - et flagg i testsettet for en egen brevmodell
   - et nytt budsjett, fordi målingen passerer stoppen ved 2 kr
   - samme manuelle vurdering som før
3. **Hvis E ikke holder, mål C-fjerne** (ikke C-markere) mot en låst og merket fil, med det som oppdages, delt fra det som forhindres (punkt 4). Deretter måles effekten på SM-2 med testsettet.
4. **Ikke B2 alene.** I alle funnene vi har sett på, står den udokumenterte påstanden i et avsnitt med gyldige sitater, så B2 ville trolig oppdaget lite. B2 kan være nyttig sammen med C eller for visningen av «Bygger på».
5. **A** kan tas med som en gratis sikring (tall, årstall, egennavn og kontaktopplysninger fra CV-en), men den løser ikke SM-2.
6. **D og C-markere** oppfyller ikke SM-2 uten at SM-2 endres. De bør bare velges hvis dere bevisst endrer SM-2 og godtar at brukerne får brev med markerte eller uoppdagede feil.

**Begrunnelse:**
- Tre målinger viser at prompten alene ikke når SM-2. Funnene ligger i hva påstanden betyr, ikke i formen.
- Å *markere* gjør risikoen synlig, men fjerner den ikke. Bare det som *forhindrer* kan gi SM-2.
- F er trygt og gratis nå, og holder døren åpen.
- E og C-fjerne er de to forhindrende alternativene som kan måles uten å endre produksjonen, i den rekkefølgen kostnaden og arbeidet tilsier.

## 7. Spørsmål til Kevin og Sondre

1. Velger dere F for v1? Hvis ja: hvordan skal 3.2 avsluttes, og hva flyttes til epic 5?
2. Skal E måles? Hvilken modell, og hvilket nytt kostnadstak (målingen passerer stoppen ved 2 kr)?
3. Hvis C: skal det være C-fjerne eller C-omskrive? Og godtas oppsettet i punkt 4 (låst fil, delt test, nye brev)?
4. Skal markering (C-markere) noen gang kunne telle for SM-2? I så fall må SM-2 og FR-15 endres.
5. Skal A tas med uansett?
6. Hvordan påvirker valget fristene for epic 3 og innleveringen?

### Sondres svar (2026-12-01)

1. **F for v1: ja.** `BREV_FOR_EGEN_CV` blir stående som `false`, og SM-2 for brevet dokumenteres som ikke oppfylt med målingene som grunnlag. Story 3.2 settes til `done` med redusert omfang: prompten, adapteren og målingene er levert, men brevet for egen CV er av. Det videre arbeidet med brevet flyttes til en egen story i epic 5.
2. **E måles: ja,** med `gpt-4.1` for brevet og `gpt-4.1-mini` for gap-analysen. Kostnadstaket for målingene i 3.2 økes fra 2 til 4 kr, så det er rom for E og eventuelt C. Måleverktøyet får et eget modellflagg for brevet.
3. **Hvis E ikke holder: C-fjerne,** ikke C-omskrive.
4. **Markering teller ikke for SM-2.** Bare det som forhindrer, kan slå på brevet for egen CV igjen. SM-2 og FR-15 endres ikke.
5. **A tas ikke med nå.** Ingen av funnene i målingene ville blitt fanget av den. Den kan vurderes på nytt sammen med E eller C.
6. **Rekkefølge:** 4.1 del B, 4.2 og epic 5 går foran. Kevin måler E når han har tid, så innleveringen ikke venter på brevet.

### Avklaringer (Kevin og Sondre, 2026-12-01)

Disse avklaringene presiserer Sondres svar og gjelder foran dem der de avviker:

1. **Kostnaden:** taket er 4 kr totalt, og målingen stoppes og avklares ved 3,50 kr. Det erstatter taket på 3 kr og stoppen ved 2 kr (B6).
2. **E og C-fjerne flyttes til en egen story i epic 5,** med egen spec og egen dokumentasjon av målingene. 3.2 settes til `done` med redusert omfang (svar 1). Målingene av E og C hører ikke til 3.2.
3. **En måling er bestått bare hvis:**
   - det ikke er funn i klasse A eller B i de 12 brevene og i robusthetstesten, etter manuell vurdering
   - det ikke er noen tilbakegang på sjekklisten
   - kostnaden er under 1 kr per kjøring (NFR-3)
   - svartiden er innenfor 45 sekunder
4. **Høyst én målerunde med E** og eventuelt én med C-fjerne. Består ingen av dem, beholdes F.

## 8. Signatur

| | Beslutning | Dato |
|---|---|---|
| Kevin | F for v1, 3.2 done med redusert omfang, E og deretter eventuelt C-fjerne i en egen story i epic 5; se «Sondres svar» og «Avklaringer» | 2026-12-01 |
| Sondre | F for v1, 3.2 done med redusert omfang, E måles (tak 4 kr), deretter C-fjerne; se «Sondres svar» | 2026-12-01 |
