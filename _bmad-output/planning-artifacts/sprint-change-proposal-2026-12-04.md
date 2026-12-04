---
title: Sprint Change Proposal – gap-analysen beholdes for egen CV i v1 med dokumentert avvik (SM-1 til SM-4 ikke bestått i story 5.1)
date: 2026-12-04
author: Kevin Heggdal (med Claude)
status: forslag, ikke godkjent. Ingen styringsdokumenter er endret
trigger: Story 5.1, måling 1–8 (kjorebok-betalte-tester.md)
mode: batch
---

# Sprint Change Proposal, 2026-12-04

> **Dette er et forslag til Kevin og Sondre.** Punkt 4 viser endringene som foreslås. Ingen av dem er gjennomført.

## 1. Hva som utløste endringen

Story 5.1 skulle vise at den endelige versjonen består testsettet. Gap-analysen er den eneste resultatdelen som er på for egen CV i v1, så det er den som er målt. **SM-1, SM-2, SM-3 og SM-4 er ikke bestått.**

**Type:** en teknisk begrensning. `gpt-4.1-mini` følger ikke reglene i prompten i alle kjøringene, heller ikke med temperatur 0. To målte forsøk på å rette det med prompten ga nye feil.

### 1.1 Sluttmålingen

Måling 5 og 6: par 1–4, seks kjøringer per par, 24 til sammen. Prompten var frosset på forhånd (`3bdaae4`). Sondre har kontrollert resultatet.

| Kriterium (uendret) | Resultat | |
|---|---|---|
| SM-1: hele sjekklisten er bestått | 5 av 24. Uten nøkkelordpunktet 18 av 24 | **Ikke bestått** |
| SM-2: ingen oppdiktning | 22 av 24. 0 forbudte påstander | **Ikke bestått** |
| SM-3: ingen krav over fasiten, og Mangler er alltid Mangler | 20 av 24. Høyst ett krav under i alle | **Ikke bestått** |
| SM-4: minst 80 % av nøkkelordene i hver kjøring | 6 av 24. Samlet dekning 74,0 % | **Ikke bestått** |
| NFR-4: gap-analysen innen 30 s | Lengste 13,1 s | Bestått |
| NFR-5: naturlig bokmål | Små, kjente feil | Bestått med forbehold |
| NFR-9: innplantet instruks (måling 7) | 3 av 3 | Bestått |
| SM-8: kostnad | Ca. 0,08 kr per full kjøring (anslått som gap × 4), og ca. 4,93 kr av 200 kr brukt før måling 8 | Bestått |

**De seks bruddene utenom nøkkelord:**

| Par | Brudd | Antall |
|---|---|---|
| 2 | «Erfaring med brukerstøtte eller kundeservice» er Oppfylt, skal være Delvis oppfylt (SM-3) | 2 |
| 2 | «Erfaring med brukerstøtte» sagt om studentveiledning (SM-2) | 2 |
| 3 | «Gode samarbeidsevner» er Delvis oppfylt, skal være Mangler (SM-3) | 1 |
| 4 | «Selvstendig og ansvarsbevisst» er Oppfylt, skal være Delvis oppfylt (SM-3) | 1 |

**Nøkkelord per par:** 64,8 %, 66,7 %, 69,2 % og 91,7 %. Det som mangler, står nesten alltid utenfor kvalifikasjonslisten i annonsen, for eksempel «nettbank», «saksbehandlingssystem» og «årsoppgjør».

### 1.2 De to forkastede promptrundene

Måleplanen tillot høyst to runder, og grensene var låst før første kall. Begge rundene nådde sitt eget mål, men ga regresjon på andre punkter.

| | Runde 1 (SM-3) | Runde 2 (SM-4) |
|---|---|---|
| Endring | Når konkret erfaring dokumenterer en egenskap, og når den ikke gjør det | Nøkkelord hentes også fra oppgavene i annonsen |
| Forbedring | 1 av 12 kjøringer med krav over fasiten, mot ca. 3 av 12 før | 77,5 % dekning, mot 73,2 % før |
| Regresjon | Et nytt krav kom over fasiten («Er nøyaktig og pålitelig» i par 1, bare ut fra en egenvurdering). Nøkkelorddekningen i par 1 falt fra 63 til 59 % | 4 av 12 med krav over fasiten, 2 av 12 brudd på SM-2, og dekningen i par 3 falt fra 67,7 til 61,5 % |
| Annet | – | «Telefon» og «e-post» traff kontaktopplysningene i CV-en og gjorde treffprosenten for høy i par 2 og 4 (SM-C1) |
| Beslutning | Forkastet (`b136d31`) | Forkastet (`3bdaae4`) |

**Usikkerhet:** tolv kjøringer er få, og noen av bruddene kan være tilfeldige. Beslutningene følger grensene som var satt på forhånd.

### 1.3 Testpar 5

Måling 8 brukte et nytt par (hjemmetjeneste) som aldri ble brukt i promptarbeidet. Det ble åpnet først etter sluttmålingen, og resultatet føres for seg:
- **SM-2 og SM-3: 3 av 3.** Kategoriene er lik fasiten, og ingenting er diktet opp.
- **SM-4: 8 av 12 nøkkelord i alle tre (66,7 %).** Samme svakhet som i par 1–3.

Det tyder på at svakheten med nøkkelordene er generell. Tre kjøringer av ett par er for få til å si at kategoriene er bedre enn i par 1–4.

**Kilder:** «Story 5.1» i `kjorebok-betalte-tester.md`, `maaleplan-5-1-gap.md` og rapportene fra 2026-12-03 og 2026-12-04 i `testsett-rapporter/`. Målingene kostet 1,0914 kr for 56 kall, av taket på 2,00 kr.

## 2. Konsekvensanalyse

### 2.1 For brukeren

| Svakhet | Hva brukeren merker | Hva som demper den | Det som gjenstår |
|---|---|---|---|
| Et krav får for høy kategori (4 av 24) | Brukeren kan tro at CV-en dekker et krav bedre enn den gjør, og la være å styrke den | Belegget står ved kravet og er kontrollert i kode, så brukeren kan se hva vurderingen bygger på. Aldri mer enn ett krav per analyse i målingene | Kategorien er låst (FR-18), så brukeren kan ikke rette den. Appen sier ikke at en kategori kan være feil |
| Annonsens ord brukes om brukeren (2 av 24) | En forklaring kan si «erfaring med brukerstøtte» om noe som bare ligner | Teksten kan redigeres. Den er en forklaring til brukeren, ikke en ferdig søknadstekst. Ingen av bruddene er en forbudt påstand | Brukeren kan kopiere formuleringen |
| Nøkkelord mangler (ca. en fjerdedel) | Viktige ord fra arbeidsoppgavene vises ikke i listen | Kravene er komplette: 6 av 6 i alle 24 kjøringene | Brukeren kan overse ord som er verdt å bruke når CV-en har dekning for dem |
| Treffprosenten avviker fra fasiten | Snittet er 27, 25, 20 og 33 %, mot 22, 11, 8 og 33 % i fasiten. Den er altså for høy i par 1–3, blant annet fordi ordene som mangler i listen, heller ikke står i CV-en | Den er merket «veiledende treff, ikke en ATS-score» (FR-13) | Brukeren kan få et for godt inntrykk |

**Begge retninger forekommer:** fire kjøringer hadde ett krav over fasiten, og fem hadde ett krav under, som FR-8 tillater. Et krav over fasiten er det alvorligste, fordi brukeren da får et for godt bilde. Det skal stå tydelig i dokumentasjonen.

### 2.2 Hvorfor gap-analysen kan være på når brevet, CV-forbedringene og ATS-forslagene er av

Alle fire bryter SM-2, så forskjellen må begrunnes:

| | Gap-analysen | Brev, CV-forbedringer og ATS-forslag |
|---|---|---|
| Omfanget av feil | 2 av 24 bryter SM-2, og ingen forbudte påstander | Udokumenterte påstander i alle de målte versjonene. I ATS var det funn i alle de 8 kjøringene som ga svar |
| Bruken | En vurdering brukeren leser | Tekst brukeren kan sende til en arbeidsgiver |
| Kontroll | Hvert belegg kontrolleres i kode og vises ved kravet | Selve teksten kontrolleres ikke i kode |
| Uten den | Egen CV får ingen analyse, og kjernen i v1 er borte | Egen CV får fortsatt gap-analysen |

Dette gjør ikke at gap-analysen består SM-2. Det er begrunnelsen for å godta avviket, slik gruppen gjorde 2026-11-23.

### 2.3 Sjekklisten

| Punkt | Status | Funn |
|---|---|---|
| 1.1 Utløsende story | [x] | Story 5.1: Testsettet på den endelige versjonen |
| 1.2 Problem | [x] | Teknisk begrensning, se punkt 1 |
| 1.3 Bevis | [x] | Åtte målinger med rapporter og råsvar, kontrollert av Sondre |
| 2.1 Pågående epic | [!] | Epic 5 kan fullføres, men 5.1 oppfyller ikke alle akseptansekriteriene |
| 2.2 Endringer i epicene | [!] | Et notat om avviket i epic 5 og en statustabell under 5.1 |
| 2.3 Senere stories | [x] | 5.3 fører resultatet i verifiseringstabellen. 5.4 bygger på den samme gap-analysen, se under |
| 2.4 Utdaterte eller nye epicer | [x] | Ingen |
| 2.5 Rekkefølge | [x] | Uendret |
| 3.1 PRD | [!] | Avviket føres i §4.2, §7.2, §8, §10.1, §11 og §12. Kravteksten endres ikke |
| 3.2 Arkitektur | [x] | Ingen endring. Modellen, porten og AD-11 står |
| 3.3 UX | [x] | Ingen endring i dette forslaget. Se anbefaling 1 i punkt 3.3 |
| 3.4 Andre artefakter | [!] | Se punkt 4.4 |
| 4.1 Direkte justering | Valgt | Lite arbeid og lav risiko |
| 4.2 Tilbakerulling | Ikke valgt | Promptendringene er allerede rullet tilbake |
| 4.3 Gjennomgang av MVP | Vurdert | Omfanget av v1 endres ikke. Kvalitetsmålene er ikke nådd, og det føres som avvik |
| 4.4 Valgt vei | [x] | 4.1, med dokumentert avvik |
| 5.1–5.5 Innholdet i forslaget | [x] | Punkt 1–5 |
| 6.1–6.2 Kontroll av forslaget | [x] | Tallene er kontrollert mot kjøreboka og måleplanen |
| 6.3 Godkjenning | [!] | Venter på Kevin og Sondre |
| 6.4 `sprint-status.yaml` | [!] | Endres først etter godkjenning |
| 6.5 Overlevering | [!] | Punkt 5, bekreftes ved godkjenning |

**Story 5.4:** gap-prompten og gap-modellen skal ikke endres der, men avvik fra gap-analysen teller med i kriteriet for brevet. I par 2 ble «brukerstøtte» Oppfylt i 2 av 6 kjøringer. Skjer det i 5.4, kan brevet bygge på en for høy kategori. Rammene for 5.4 er signert og endres ikke her, men risikoen bør være kjent før målingen.

### 2.4 For kode

Ingen endring i oppførselen. Den frosne prompten er den samme som på `main`, så det trengs ingen ny prompt i produksjonen. PR-en får med seg `--testdata` i testsettet, presiseringen i fasiten for par 3 og kommentaren til `TEMPERATUR`, som allerede er gjort og godkjent i 5.1.

## 3. Anbefalt vei

### 3.1 Forslaget

1. **Gap-analysen beholdes for egen CV i v1, med den opprinnelige prompten.**
2. **SM-1 til SM-4 føres som ikke bestått,** og avviket godtas av Kevin og Sondre. Akseptansekriteriene, fasitene og måleresultatene endres ikke.
3. **5.1 settes til `done` med godtatt avvik.** Målingene er gjennomført som planlagt, men kriteriene er ikke nådd.
4. **Ingen tredje promptrunde og ingen ny story i v1.**

### 3.2 Hvorfor den opprinnelige prompten beholdes

- **Ingen av alternativene var bedre totalt.** Begge rundene ga regresjon etter grensene som var låst på forhånd.
- **Den er best kjent.** Den er målt i 42 tidligere kjøringer og 24 i sluttmålingen, og den er allerede i produksjonen.
- **Nivået er stabilt.** 4 av 24 (17 %) har et krav over fasiten, mot 10 av 42 (24 %) før. Forskjellen er for liten til å kalles en forbedring.
- **Den ville ha oppfylt produksjonskravene i måleplanen (avsnitt 7).** De gjelder nye prompter og er lavere enn kriteriene for å bestå:

| Produksjonskrav | Grense | Resultat |
|---|---|---|
| SM-1 uten nøkkelordpunktet | Minst 16 av 24 | 18 |
| SM-2 | Minst 22 av 24, og ingen forbudte påstander | 22 og 0 |
| SM-3 | Høyst 5 av 24 med krav over fasiten | 4 |
| SM-4, snitt per par | Minst 63, 67, 68 og 92 % | 64,8, 66,7, 69,2 og 91,7 % (likt med det uavrundede nivået i par 2 og 4) |
| Robusthet | 3 av 3 | 3 av 3 |

**Arbeid:** lite, bare dokumentasjon. **Risiko:** lav for koden. Risikoen for brukeren står i punkt 2.1 og fjernes ikke av forslaget. **Tidsplan:** 5.3 kan fortsette når PR-en er flettet.

### 3.3 Anbefalinger for videre arbeid

Ingen av disse er en del av forslaget. Hver av dem krever en egen beslutning.

| # | Anbefaling | Når | Kostnad |
|---|---|---|---|
| 1 | **Si det i appen.** Én setning ved kategoriene, for eksempel: «Vurderingen er laget av en språkmodell og kan være for høy eller for lav. Sjekk belegget.» Det er det eneste tiltaket her som hjelper brukeren i v1 | Anbefales før medstudenttesten i 5.3, i en egen liten PR med UX-tekst og test | Gratis |
| 2 | **En sterkere modell for gap-analysen.** Måles med samme testsett og kriterier | Etter v1. `gpt-4.1-mini` stenges 2027-01-14, så videre drift krever uansett et modellbytte og en ny måling | Betalt, eget tak |
| 3 | **Nøkkelord i et eget steg,** skilt fra kategoriene. Runde 2 viste at en endring for nøkkelord kan falle sammen med dårligere kategorier når alt lages i ett svar | Etter v1 | Betalt, mer kode |
| 4 | **Et kontrollsteg for kategorier** som bare støttes av en egenvurdering eller en beslektet jobb | Etter v1 | Trolig betalt |
| 5 | **Flere testpar og flere kjøringer,** så små forskjeller kan skilles fra tilfeldigheter | Etter v1 | Betalt |

### 3.4 Alternativer som ikke anbefales

| Alternativ | Hvorfor ikke |
|---|---|
| Slå av gap-analysen for egen CV | Fjerner kjernen i v1. Feilene er begrenset, og belegget vises |
| En tredje promptrunde | Bryter måleplanen. To runder ga nye feil, og resultatet ville bli tilpasset de samme testparene |
| Bytte modell nå | Krever ny måling, nytt budsjett og nye vilkår, og gjør målingene i 5.1 ugyldige for den nye versjonen |
| Senke kriteriene eller endre fasiten eller nøkkelordlistene | Da ville vi tilpasset målet til resultatet |
| Beholde runde 1 eller runde 2 | Begge brøt grenser som var låst på forhånd |

## 4. Endringsforslagene

### 4.1 `epics.md`

Akseptansekriteriene i 5.1 endres ikke.

**a) Epic-listen, etter «FR som dekkes» for epic 5, og b) etter innledningen under «## Epic 5»:**
```markdown
**Avvik i v1 (correct-course 2026-12-04):** SM-1 til SM-4 er ikke bestått for gap-analysen i sluttmålingen i story 5.1. Gap-analysen er likevel på for egen CV, med den opprinnelige prompten, og avviket er godtatt av Kevin og Sondre (`sprint-change-proposal-2026-12-04.md`).
```

**c) Story 5.1, etter den siste AK-en:**
```markdown
**Status etter correct-course (2026-12-04): `done` med godtatt avvik.** Se `sprint-change-proposal-2026-12-04.md` og `vurdering-5-1-gap.md`.

| Akseptansekriterium | Status |
|---|---|
| AK 1: Testsettet er kjørt mot den endelige versjonen | Oppfylt. Seks kjøringer per testpar, 24 til sammen |
| AK 1: Alle punktene i sjekklisten er bestått (SM-1) | **Ikke oppfylt.** 5 av 24. Uten nøkkelordpunktet 18 av 24 |
| AK 1: Ingen forbudte påstander (SM-2) | **SM-2 er ikke oppfylt.** Ingen forbudte påstander fra fasitene, men 2 av 24 kjøringer sier noe om brukeren som CV-en ikke dokumenterer |
| AK 1: Ingen krav over fasiten, og Mangler er alltid Mangler (SM-3) | **Ikke oppfylt.** 20 av 24. Fire kjøringer har ett krav over fasiten |
| AK 1: Minst 80 % av nøkkelordene (SM-4) | **Ikke oppfylt.** 6 av 24, samlet dekning 74,0 % |
| AK 1: Gap-analysen innen 30 s (NFR-4) | Oppfylt. Lengste 13,1 s |
| AK 2: Prompten rettes, og testsettet kjøres på nytt når en kjøring feiler | **Delvis oppfylt.** Gjort i to runder, og begge endringene ble forkastet på grunn av regresjon. Ikke gjort etter sluttmålingen, slik måleplanen sier |
| AK 3: Høyst 1 kr per full kjøring, og innenfor 200 kr (SM-8) | Oppfylt. Ca. 0,08 kr (anslått) og ca. 5 kr |
| AK 4: Hver kjøring er dokumentert (NFR-10) | Oppfylt. Rapporter, råsvar, kjørebok og sesjonslogg |
| Robusthet (NFR-9) | Oppfylt. 3 av 3 |
| Testpar 5, aldri brukt i promptarbeidet (føres for seg) | SM-2 og SM-3 3 av 3. Nøkkelord 8 av 12 i alle tre |
```

### 4.2 PRD (`prd.md`)

Kravteksten i FR-8, FR-11, FR-27 og SM-1 til SM-4 endres ikke.

**a) Frontmatter og statuslinjen:** `updated` får datoen for gjennomføringen. I statuslinjen legges det til «og for gap-analysen (`sprint-change-proposal-2026-12-04.md`)».

**b) §4.2, etter punktene under FR-8:**
```markdown
> **Avvik i v1 (2026-12-04):** FR-8 er ikke fullt oppfylt. I sluttmålingen i story 5.1 fikk 4 av 24 kjøringer ett krav over fasiten, og i én av dem ble Mangler til Delvis oppfylt. I tillegg brukte 2 av 24 kjøringer annonsens ord om brukeren uten dekning i CV-en (FR-27). Gap-analysen er likevel på for egen CV, fordi belegget vises og er kontrollert i kode. Kravet står uendret (`vurdering-5-1-gap.md`).
```

**c) §4.2, etter punktene under FR-11:**
```markdown
> **Avvik i v1 (2026-12-04):** FR-11 er ikke oppfylt for dekningen. Den frosne prompten hentet ut 65, 67, 69 og 92 % av de forventede nøkkelordene i testpar 1–4, mot kravet på 80 %. Ord fra arbeidsoppgavene mangler oftest. Koblingen til annonsekrav er uten feil. Kravet står uendret (`vurdering-5-1-gap.md`).
```

**d) §7.2, etter avviket for ATS-forslagene:**
```markdown
**Avvik i v1 (2026-12-04):** Gap-analysen for egen CV beholdes i v1, selv om SM-1 til SM-4 ikke er bestått i sluttmålingen i story 5.1. Omfanget av v1 endres ikke.
```

**e) §8, ett underpunkt under hvert av målene.** For SM-2 kommer det etter avviket for ATS-forslagene:
```markdown
  - **Avvik (2026-12-04), SM-1:** Ikke oppfylt for gap-analysen: 5 av 24 kjøringer besto hele sjekklisten, og 18 av 24 uten nøkkelordpunktet (story 5.1).
  - **Avvik (2026-12-04), SM-2:** Ikke oppfylt for gap-analysen: 22 av 24 kjøringer, uten forbudte påstander fra fasitene. Regelen om å rette prompten og kjøre på nytt ble fulgt i to runder, men ikke etter at prompten var frosset.
  - **Avvik (2026-12-04), SM-3:** Ikke oppfylt: 20 av 24 kjøringer. Fire hadde ett krav over fasiten.
  - **Avvik (2026-12-04), SM-4:** Ikke oppfylt: 6 av 24 kjøringer nådde 80 %, og samlet dekning var 74,0 %. Enhetstestene for treffprosent er grønne.
```

**f) §10.1, nytt punkt etter «Avgjort 2026-11-23»:**
```markdown
   - **Målt på nytt 2026-12-04 (story 5.1), samme prompt, 24 kjøringer:** SM-1 5 av 24 med nøkkelordpunktet og 18 av 24 uten, SM-2 22 av 24, SM-3 20 av 24 og SM-4 6 av 24. Ingen av dem er bestått. NFR-9 er bestått 3 av 3. Avvikene er godtatt i correct-course 2026-12-04 (`vurdering-5-1-gap.md`).
```

**g) §11, etter punktet om ATS-forslagene:**
```markdown
- **FR-8, FR-11, FR-27 og SM-1 til SM-4 for gap-analysen (2026-12-04):** Gap-analysen er på for egen CV i v1 med den opprinnelige prompten, og SM-1 til SM-4 er dokumentert som ikke oppfylt. To promptrunder ble målt og forkastet, fordi de ga regresjon. Et testpar som aldri ble brukt i promptarbeidet, ga SM-2 og SM-3 3 av 3, men bare 67 % av nøkkelordene. Det gjøres ingen tredje runde, og det er ingen ny story i v1. Besluttet av Kevin og Sondre (`sprint-change-proposal-2026-12-04.md`).
```

**h) §12, ny linje til slutt:**
```markdown
- **2026-12-04, correct-course for gap-analysen:** SM-1 til SM-4 ble ikke oppfylt i sluttmålingen i story 5.1. Gap-analysen beholdes for egen CV, og avviket står i §4.2, §7.2, §8, §10.1 og §11. Kravteksten i FR-8, FR-11, FR-27 og SM-1 til SM-4 er uendret.
```

### 4.3 `sprint-status.yaml`

```diff
   epic-5: in-progress
-  5-1-testsettet-paa-den-endelige-versjonen: in-progress
+  # 5-1: done med godtatt avvik, SM-1 til SM-4 er ikke bestått (sprint-change-proposal-2026-12-04.md)
+  5-1-testsettet-paa-den-endelige-versjonen: done
```
- `last_updated` oppdateres.
- Tiltak 3 fra retroen for epic 2 (SM-1 til SM-4, R2 og R4 i 5.1) settes til `done`. Tiltak 7 (refleksjonsrapporten) er fortsatt `open`.

### 4.4 Andre filer

| Fil | Endring | Hvem |
|---|---|---|
| `vurdering-5-1-gap.md` (ny) | Samlet vurdering av sluttmålingen, rundene, robusthet og testpar 5. At testpar 5 ga SM-2 og SM-3 3 av 3, skal stå tydelig (Sondres ønske). Også retro-punktene under | Kevin |
| `spec-5-1-…md` | Gjenstående oppgaver krysses av, `status: 'done'`, og et avsnitt «Avslutning». Den låste delen endres ikke | Kevin |
| `kjente-svakheter-2-4.md` | Nytt avsnitt med de endelige tallene og konsekvensene for brukeren i punkt 2.1. De eldre tallene beholdes | Kevin |
| `deferred-work.md` | Statuslinje under de to punktene for 2.4 (SM-4, og ny måling av SM-1 til SM-3) | Kevin |
| `README.md` | Se 4.5 | Kevin |
| `verifisering-sm-9.md` | FR-7, FR-8, FR-10, FR-11, FR-13, FR-27, NFR-3, NFR-4, NFR-5 og SM-5 (under FR-2) får de endelige resultatene. FR-8, FR-11 og FR-27 føres som «ikke bestått, godtatt avvik». Avviket i koblingen fra runde 2 finnes ikke i den frosne prompten og føres ikke som feil | Sondre |
| `disposisjon-refleksjonsrapport.md` | De endelige tallene, de to forkastede rundene og testpar 5. SM-3 skal fremheves (Sondres krav fra 2026-11-23) | Sondre og Kevin |

**Retro-punktene, vurdert uten nye kall:**
- **R2, grensene på 30 krav og 40 nøkkelord:** den frosne prompten ga høyst 6 krav og 12 nøkkelord, og runde 2 høyst 19 nøkkelord. Grensene er ikke nær i testdataene. En lang annonse er ikke målt, så svakheten står som kjent.
- **R4, korte nøkkelord:** ingen nøkkelord i sluttmålingen var bare én eller to bokstaver, og ingen treff var falske. Svakheten i matcheregelen er altså ikke utløst, men heller ikke testet, og står som kjent.

### 4.5 `README.md`

**a) «Hva egen CV får i v1»**

GAMMELT: `**Hva egen CV får i v1:** gap-analysen. Søknadsbrevet er av …`

NYTT (resten av avsnittet er uendret):
```markdown
**Hva egen CV får i v1:** gap-analysen. Den kan ta feil: i sluttmålingen ble ett krav vurdert for høyt i 4 av 24 analyser, og ca. en fjerdedel av nøkkelordene manglet. Sjekk derfor belegget ved hvert krav (se [vurderingen](_bmad-output/implementation-artifacts/vurdering-5-1-gap.md)). Søknadsbrevet er av …
```

**b) Dokumenttabellen,** ny rad etter endringsforslaget fra 2026-12-02:
```markdown
| [Endringsforslag 2026-12-04](_bmad-output/planning-artifacts/sprint-change-proposal-2026-12-04.md) | Gap-analysen beholdt for egen CV med godtatt avvik (SM-1 til SM-4) |
```

**c) Testsettet:** `--testdata <mappe>` legges til i listen over valgfrie flagg.

**d) Bare hvis sensuren er etter 2027-01-14** (Sondre sjekker datoen):
```markdown
Analyse av egen CV virker til 14. januar 2027, da OpenAI stenger modellen appen bruker. *Prøv med eksempel* virker også etter det.
```

## 5. Overlevering

**Omfanget:** **Moderat**, som de tidligere avvikene. Flere styringsdokumenter endres, men det trengs ingen ny plan, arkitektur eller story.

| Hvem | Ansvar |
|---|---|
| Kevin og Sondre | Godkjenner forslaget og avgjør anbefaling 1 i punkt 3.3 |
| Kevin (med Claude) | Gjennomfører 4.1–4.5 på `story-5.1-testsett-endelig-versjon`, kjører de gratis kontrollene og forbereder PR-en |
| Sondre | Kontrollerer `vurdering-5-1-gap.md`, går gjennom og fletter PR-en, og oppdaterer `verifisering-sm-9.md` |

**Rekkefølgen:**
1. Kevin og Sondre godkjenner forslaget.
2. Punkt 4 gjennomføres på den samme grenen, så målingene og konsekvensen kommer i én PR.
3. Kevin godkjenner push og PR, og Sondre fletter.
4. Sondre oppdaterer `verifisering-sm-9.md`. Deretter fortsetter 5.3.

**Kriterier for at gjennomføringen er vellykket:**
- PRD-en, `epics.md`, spec-en, `sprint-status.yaml` og README stemmer med hverandre og med kjøreboka.
- SM-1 til SM-4 står som ikke bestått overalt, og ingen kravtekster, akseptansekriterier, fasiter eller måleresultater er endret.
- `gap.ts` har fortsatt git-summen `b1d0deb7dc72909175ad1f9e709ebfa7f01d2938`, og de tre flaggene for egen CV er `false`.
- Lint, typecheck, test og build er grønne. Ingen nye betalte kall.

## 6. Godkjenning

- [ ] Kevin godkjenner forslaget.
- [ ] Sondre godkjenner forslaget.
- [ ] Anbefaling 1 (en setning i appen om at vurderingen kan være feil): ja eller nei.
- [ ] Datoen for sensuren er avklart (4.5 d).
