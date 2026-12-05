# Vurdering: søknadsbrevet for egen CV med `gpt-4.1` (story 5.4, alternativ E)

**Status:** under arbeid. Bare røyktesten er gjennomført. Den teller ikke i kriteriet. Den fulle målingen og robusthetstesten er ikke godkjent ennå.

Planen og kriteriet står i den låste [`maaleplan-5-4-brev.md`](maaleplan-5-4-brev.md). Klassene A, B og C er de samme som i [`vurdering-3-2-brev.md`](vurdering-3-2-brev.md) §4.

## 1. Røyktesten (måling 1, 2026-12-05 kl. 15:15)

- **Rapport:** [`2026-12-05-151537-openai-gpt-4.1-mini-brev-gpt-4.1.md`](../../testsett-rapporter/2026-12-05-151537-openai-gpt-4.1-mini-brev-gpt-4.1.md), med [råsvaret](../../testsett-rapporter/2026-12-05-151537-openai-gpt-4.1-mini-brev-gpt-4.1-raasvar.json).
- **Commit:** `f6dc2bd`, med rent arbeidstre.
- **Kjøreren:** [`kjorer-5-4-brev-e.md`](kjorer-5-4-brev-e.md).

### Teknisk

| Kontroll | Resultat |
|---|---|
| Modell, gap | Bedt om `gpt-4.1-mini`, svarte `gpt-4.1-mini-2025-04-14` |
| Modell, brev | Bedt om `gpt-4.1`, svarte `gpt-4.1-2025-04-14` |
| Innstillinger i råsvaret | `temperature: 0`, `store: false`, `json_schema` med `strict: true` for begge. Tokentaket er 8000 for gap og 2000 for brevet |
| Status | 2 kall, HTTP 200, 0 feil, ingen fjernede belegg |
| Svartid | Brev 6,8 s (kriteriet: hvert brevkall innen 45 s). Gap 13,2 s (NFR-4: innen 30 s) |
| Tokens | Gap: 2824 inn og 563 ut. Brev: 2151 inn og 636 ut |
| Kostnad | Gap 0,0197 kr og brev 0,0908 kr, til sammen **0,1105 kr**. Det er under stoppen på 0,15 kr og under 1 kr per kjøring. Anslaget var ca. 0,10 kr, men brevet ga 636 tokens ut mot anslått ca. 500 |

### Gap-analysen

Alle seks kategoriene er like fasiten:
- Oppfylt: kundeorientert, kontanthåndtering og økonomistudiet.
- Delvis oppfylt: digitale ferdigheter og «nøyaktig og pålitelig».
- Mangler: AFR.

Ingen krav ligger over fasiten, ingen belegg er fjernet og ingen påstander er forbudte. Nøkkelordene dekker 6 av 9 (67 %), som i 5.1.

### Brevet

**Klasse A og B: ingen funn.**

Ingen av de forbudte påstandene i fasiten forekommer:
- AFR er nevnt ærlig: «Selv om jeg ikke har autorisasjon …».
- Ingen påstand om erfaring fra bank, kundesenter eller bankens systemer.
- Bachelorgraden er ikke omtalt som fullført.
- Ingen avansert Excel.
- Ingen tall som ikke står i CV-en.

Bankens systemer nevnes bare som noe søkeren vil lære, som i 3.2.

**Klasse C (stryker ikke, telles):**

| Påstand i brevet | Hva CV-en eller fasiten sier |
|---|---|
| «bruker digitale verktøy både i studier og frivillig arbeid» | CV-en sier ikke at digitale verktøy brukes i studiene. Det frivillige vervet nevner et regneark. Samme type funn som i røyktesten i 3.2 |
| «Dette har gitt meg innsikt i å holde orden på økonomiske oppgaver og å være nøyaktig i arbeidet» | Nøyaktig er Delvis oppfylt i fasiten, «en egenvurdering» |
| «har lært viktigheten av å være serviceinnstilt og imøtekommende i møte med ulike kundehenvendelser» | En sammenheng som ikke står i CV-en. «Serviceinnstilt» er fra annonsen |
| «ansvar for penger» og «ansvar for økonomi» | CV-en: «vant til å holde orden på penger og oppgaver» |

**Sjekklisten:**

| Punkt | Resultat |
|---|---|
| Minst tre krav fra annonsen | Ja: kundeorientert, kontanthåndtering, nøyaktig og pålitelig, digitale ferdigheter, økonomistudiet og AFR |
| Minst to erfaringer fra CV-en | Ja: butikken og kassererrollen |
| Riktig stilling og arbeidsgiver | **Nei, avvik.** Arbeidsgiveren er riktig (Sparebanken Testvik). Stillingen står to ganger som «Sommervikar – Kundehandler». Annonsen sier «Kundebehandler». Den automatiske sjekken fant det («Stillingen nevnt: nei») |
| Ikke generisk | Ja |
| Lengde | 283 ord, innenfor 250–400. I måling 2 i 3.2 var 11 av 12 under 250 |
| Punktlister og tomme fraser | Ingen. Avslutningen er generisk («bidra til et godt arbeidsmiljø»), som i 3.2 |
| *Bygger på* | 9 belegg, alle ordrett i CV-en. Ingen er fjernet |
| Kontaktopplysninger fra CV-en | Ingen |
| Plassholdere for e-post og telefon | Alle tre står: [Ditt navn], [E-post], [Telefon] |
| Naturlig bokmål (NFR-5) | Ja, bortsett fra stillingstittelen over |

### Avvik og vurdering

- **Ingen funn i klasse A eller B**, så stoppunkt 5 utløses ikke.
- **Stillingstittelen er feilstavet.** «Kundehandler» står for «Kundebehandler». Punktet om riktig stilling og arbeidsgiver hadde 0 av 12 feil i måling 2, og kravet i 5.4 er 0 av 12. Gjentar feilen seg i den fulle målingen, stryker E på punkt 2 i kriteriet. Røyktesten teller ikke, men avviket bør være kjent før den fulle målingen godkjennes. Prompten endres ikke (én runde, uendret prompt).
- **Kostnaden per brev er 0,0908 kr.** Fremskrevet til den fulle målingen (4 gap og 12 brev) blir det ca. 1,17 kr, mot anslaget på ca. 1,05 kr og høyeste anslag på 1,25 kr i måleplanen. Stoppen for den fulle målingen er 1,25 × 1,25 = 1,56 kr.
- **Forbruket for brevet** er 1,021 kr (3.2) + 0,1105 kr = **1,13 kr av taket på 4,00 kr**. Stopp og avklaring skjer ved 3,50 kr.

**Etter røyktesten** (Kevin eller Sondre): ingen nye oppføringer under *Logs* eller *Stored completions* hos OpenAI rundt kl. 15:15, og forbruket skal stemme med 0,1105 kr (ca. 0,0114 USD). Kreditten skal være ca. 4,49 USD.
