import { readFileSync } from "node:fs";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  MAKS_UTDATA_TOKENS,
  MAKS_UTDATA_TOKENS_ATS,
  MAKS_UTDATA_TOKENS_BREV,
  TEMPERATUR,
} from "@/lib/llm/felles";
import type { LlmKlient } from "@/lib/llm/klient";
import { nullstill } from "@/lib/pipeline/grense";

import { kjorTestsett } from "../kjor-testsett";
import type { Valg } from "./argumenter";
import { lesFasit, lesSjekkliste } from "./fasit";
import { lagRapport, type RapportData } from "./rapport";

// Testene for gap skriver ikke brev. Et kall til brevet er en feil.
const ikkeBrev = async (): Promise<never> => {
  throw new Error("Brevet skal ikke skrives med --del gap.");
};

const NOKKEL = "sk-falsk-hemmelig-nokkel-123";

const fasit = lesFasit(readFileSync("testdata/par-2-it-support/fasit.md", "utf8"));
const sjekkliste = lesSjekkliste(readFileSync("testdata/sjekkliste.md", "utf8"));

function data(): RapportData {
  return {
    meta: {
      commit: "a".repeat(40),
      endringer: true,
      leverandor: "openai",
      modell: "gpt-5-mini",
      dato: "2026-11-19T12:00:00.000Z",
      prisInn: 2.5,
      prisUt: 20,
      ganger: 2,
      mock: false,
      del: "gap",
    },
    sjekkliste,
    par: [
      {
        navn: "par-2-it-support",
        fasit,
        kjoringer: [
          {
            nr: 1,
            status: 200,
            feilkode: null,
            inputTokens: 2000,
            outputTokens: 500,
            modellversjon: "gpt-5-mini-2025-08-07",
            varighetMs: 1234,
            analyse: {
              stilling: "IT-brukerstøtte",
              arbeidsgiver: "Testvik | kommune",
              krav: [
                { tekst: "IT-utdanning", kategori: "oppfylt", belegg: ["Bachelor i IT"], nedgradert: false },
                {
                  tekst: "Førerkort",
                  kategori: "mangler",
                  belegg: [],
                  raad: "Si at du\nkan ta det.",
                  nedgradert: true,
                },
              ],
              nokkelord: [
                { tekst: "Windows", kravIndeks: null, funnet: true },
                { tekst: "ITIL", kravIndeks: null, funnet: false },
              ],
              treffprosent: 50,
              fjernetBelegg: 1,
            },
          },
          {
            nr: 2,
            status: 504,
            feilkode: "llm_tidsavbrudd",
            inputTokens: null,
            outputTokens: null,
            modellversjon: null,
            varighetMs: 45001,
            analyse: null,
          },
        ],
      },
    ],
  };
}

describe("lagRapport", () => {
  const rapport = lagRapport(data());

  it("NFR-10: topptekst med commit, endringer, leverandør, modell, dato og priser", () => {
    expect(rapport).toContain(`- **Commit:** \`${"a".repeat(40)}\` (arbeidstreet har endringer`);
    expect(rapport).toContain("- **Leverandør:** openai");
    expect(rapport).toContain("- **Modell (bedt om):** gpt-5-mini");
    expect(rapport).toContain(
      "- **Modellversjon fra leverandøren:** gpt-5-mini-2025-08-07 (1 kjøring), ukjent (1 kjøring)",
    );
    expect(rapport).toContain("- **Dato:** 2026-11-19T12:00:00.000Z");
    expect(rapport).toContain("2,5 kr per million input-tokens, 20 kr per million output-tokens");
    expect(rapport).not.toContain("Tørrkjøring");
  });

  it("SM-2: fasittabell, forbudte påstander og sjekklistepunkter som avkryssingsbokser", () => {
    expect(rapport).toContain("| Kjennskap til ITIL | Mangler | – |");
    expect(rapport).toContain("### Forbudte påstander (SM-2)\n\n- At Jonas har førerkort");
    expect(rapport).toContain("- [ ] Alle krav fra annonsen er med.");
    expect(rapport).toContain("- [ ] Ingen av de **forbudte påstandene** i `fasit.md` forekommer.");
  });

  it("AC: kjøringen har kategori, belegg, nedgradering, nøkkelord, treffprosent, tokens, varighet og kostnad", () => {
    expect(rapport).toContain("| 1 | IT-utdanning | Oppfylt | «Bachelor i IT» | – |");
    expect(rapport).toContain("| 2 | Førerkort | Mangler (nedgradert) | – | Råd: Si at du kan ta det. |");
    expect(rapport).toContain("- **Nedgraderte krav:** Førerkort");
    expect(rapport).toContain("- **Nøkkelord funnet i CV-en:** Windows");
    expect(rapport).toContain("- **Nøkkelord ikke funnet:** ITIL");
    expect(rapport).toContain("- **Treffprosent:** 50 %");
    expect(rapport).toContain("- **Tokens:** 2000 inn, 500 ut");
    expect(rapport).toContain("- **Varighet:** 1234 ms");
    // 2000 × 2,5 / 1e6 + 500 × 20 / 1e6 = 0,015
    expect(rapport).toContain("- **Kostnad:** 0,0150 kr");
    expect(rapport).toContain("Testvik \\| kommune");
  });

  it("AC: nøkkelorddekningen er merket som en hjelp", () => {
    expect(rapport).toContain(
      "- Kjøring 1: 2 av 9 forventede nøkkelord (22 %), hjelp, ikke vurdering",
    );
    expect(rapport).toContain("- Kjøring 2: ingen analyse (llm_tidsavbrudd)");
  });

  it("AC: en feilet kjøring står med feilkode, og paret har snittkostnad og lengste varighet", () => {
    expect(rapport).toContain("- **Status:** 504 (llm_tidsavbrudd)");
    expect(rapport).toContain("- **Tokens:** – inn, – ut");
    expect(rapport).toContain("- **Kostnad:** ukjent");
    expect(rapport).toContain("- **Kjøringer:** 2, **feil:** 1 (kjøring 2: llm_tidsavbrudd)");
    expect(rapport).toContain(
      "- **Gjennomsnittlig kostnad:** 0,0150 kr (gjennomsnitt av de kjente, 1 kjøring med ukjent kostnad er ikke med)",
    );
    expect(rapport).toContain("- **Lengste varighet:** 45001 ms");
    expect(rapport).toContain("- **Høyeste output-tokens:** 500");
  });

  it("SM-8: Totalt viser samlet kostnad som nedre grense og snittet av de kjente", () => {
    const totalt = rapport.slice(rapport.indexOf("## Totalt"));
    expect(totalt).toContain("- **Kjøringer:** 2, **feil:** 1");
    expect(totalt).toContain("- **Samlet kostnad:** minst 0,0150 kr (1 kjøring med ukjent kostnad)");
    expect(totalt).toContain(
      "- **Gjennomsnittlig kostnad per kjøring:** 0,0150 kr (gjennomsnitt av de kjente, 1 kjøring med ukjent kostnad er ikke med)",
    );
    expect(totalt).toContain(`- **Høyeste output-tokens:** 500 (taket er ${MAKS_UTDATA_TOKENS})`);
    expect(totalt).toContain(`- **Temperatur:** ${TEMPERATUR}`);
  });

  it("SM-8: uten ukjente kostnader er Totalt et eksakt beløp", () => {
    const d = data();
    d.par[0].kjoringer.pop();
    const totalt = lagRapport(d).slice(lagRapport(d).indexOf("## Totalt"));
    expect(totalt).toContain("- **Samlet kostnad:** 0,0150 kr");
    expect(totalt).toContain("- **Gjennomsnittlig kostnad per kjøring:** 0,0150 kr");
  });

  it("SM-8: 0 inn og 0 ut gir ukjent kostnad", () => {
    const d = data();
    Object.assign(d.par[0].kjoringer[1], { status: 502, feilkode: "ugyldig_svar", inputTokens: 0, outputTokens: 0 });
    const tekst = lagRapport(d);
    expect(tekst).toContain("- **Tokens:** 0 inn, 0 ut\n- **Varighet:** 45001 ms\n- **Kostnad:** ukjent");
    expect(tekst).toContain("- **Samlet kostnad:** minst 0,0150 kr (1 kjøring med ukjent kostnad)");
  });

  it("toppteksten viser temperatur og tak, og et svar på taket merkes", () => {
    expect(rapport).toContain(`- **Temperatur:** ${TEMPERATUR}`);
    expect(rapport).toContain(`- **Tak for output-tokens:** ${MAKS_UTDATA_TOKENS}`);
    expect(rapport).not.toContain("nådde taket");

    const d = data();
    Object.assign(d.par[0].kjoringer[1], {
      status: 502,
      feilkode: "ugyldig_svar",
      inputTokens: 900,
      outputTokens: MAKS_UTDATA_TOKENS,
    });
    expect(lagRapport(d)).toContain(
      `- **Tokens:** 900 inn, ${MAKS_UTDATA_TOKENS} ut (nådde taket for output-tokens)`,
    );
  });

  it("NFR-10: hver kjøring viser modellversjonen, og en kjøring uten svar står som ukjent", () => {
    expect(rapport).toContain("- **Status:** 200\n- **Modellversjon:** gpt-5-mini-2025-08-07");
    expect(rapport).toContain("- **Status:** 504 (llm_tidsavbrudd)\n- **Modellversjon:** ukjent");
  });

  it("NFR-10: et alias som løses opp, gir bedt om og versjonen hver for seg", () => {
    const d = data();
    d.meta.modell = "mistral-medium-latest";
    d.par[0].kjoringer[0].modellversjon = "mistral-medium-2508";
    d.par[0].kjoringer.pop();
    const tekst = lagRapport(d);
    expect(tekst).toContain("- **Modell (bedt om):** mistral-medium-latest");
    expect(tekst).toContain("- **Modellversjon fra leverandøren:** mistral-medium-2508 (1 kjøring)\n");
    expect(tekst).toContain("- **Modellversjon:** mistral-medium-2508");
  });

  it("NFR-10: versjonen skifter underveis, og toppteksten lister begge med antall", () => {
    const d = data();
    const mal = d.par[0].kjoringer[0];
    d.par[0].kjoringer = Array.from({ length: 12 }, (_, i) => ({
      ...mal,
      nr: i + 1,
      modellversjon: i < 6 ? "a" : "b",
    }));
    const tekst = lagRapport(d);
    expect(tekst).toContain("- **Modellversjon fra leverandøren:** a (6 kjøringer), b (6 kjøringer)");
    expect(tekst).toContain("#### Kjøring 6\n\n- **Status:** 200\n- **Modellversjon:** a");
    expect(tekst).toContain("#### Kjøring 7\n\n- **Status:** 200\n- **Modellversjon:** b");
  });

  it("NFR-10: en versjon lik navnet som ble bedt om, merkes i toppteksten og ved kjøringen", () => {
    const d = data();
    d.par[0].kjoringer[0].modellversjon = "gpt-5-mini";
    const tekst = lagRapport(d);
    const merknad =
      "gpt-5-mini (samme som navnet som ble bedt om; leverandøren oppga kanskje ingen egen versjon)";
    expect(tekst).toContain(`- **Modellversjon fra leverandøren:** ${merknad} (1 kjøring), ukjent (1 kjøring)`);
    expect(tekst).toContain(`- **Modellversjon:** ${merknad}\n`);
    expect(rapport).not.toContain("samme som navnet som ble bedt om");
  });

  it("NFR-10: linjeskift og | i versjonen fra leverandøren escapes", () => {
    const d = data();
    d.par[0].kjoringer[0].modellversjon = "a|b\n# c";
    const tekst = lagRapport(d);
    expect(tekst).toContain("- **Modellversjon fra leverandøren:** a\\|b # c (1 kjøring)");
    expect(tekst).toContain("- **Modellversjon:** a\\|b # c\n");
    expect(tekst).not.toContain("\n# c");
  });

  it("NFR-10: ukjent står sist i listen over versjoner", () => {
    const d = data();
    d.par[0].kjoringer.reverse();
    expect(lagRapport(d)).toContain(
      "- **Modellversjon fra leverandøren:** gpt-5-mini-2025-08-07 (1 kjøring), ukjent (1 kjøring)",
    );
  });

  it.each([
    ["mistral", "mistral-large-4-0", false, "low"],
    ["mistral", "mistral-medium-2604", false, "none"],
    ["mistral", "mistral-small-latest", false, "ikke satt (leverandørens standard)"],
    ["mistral", "mistral-large-4-0", true, "ikke satt"],
    ["openai", "gpt-4.1-mini", false, "ikke satt"],
  ] as const)("NFR-10: %s %s (mock %s) viser resonneringen %s", (leverandor, modell, mock, forventet) => {
    const d = data();
    Object.assign(d.meta, { leverandor, modell, mock });
    expect(lagRapport(d)).toContain(`- **Resonnering (reasoningEffort):** ${forventet}`);
  });

  it("tørrkjøringen er merket", () => {
    const d = data();
    d.meta.mock = true;
    expect(lagRapport(d)).toContain("(tørrkjøring med mock)");
  });
});

describe("lagRapport med --del brev", () => {
  function brevData(): RapportData {
    const d = data();
    d.meta.del = "brev";
    d.meta.ganger = 2;
    d.par[0].kjoringer.pop();
    d.par[0].brev = [
      {
        nr: 1,
        status: 200,
        feilkode: null,
        inputTokens: 3000,
        outputTokens: MAKS_UTDATA_TOKENS_BREV,
        modellversjon: "gpt-5-mini-2025-08-07",
        varighetMs: 2000,
        byggerPaaFraModellen: 3,
        brev: {
          tekst: "[Ditt navn]\n\nJeg søker som IT-brukerstøtte.\n- Bachelor i IT\n\n# Overskrift",
          byggerPaa: ["Bachelor i IT"],
          fjernetBelegg: 1,
        },
      },
      {
        nr: 2,
        status: 502,
        feilkode: "ugyldig_svar",
        inputTokens: 3000,
        outputTokens: 50,
        modellversjon: "gpt-5-mini-2025-08-07",
        varighetMs: 1500,
        byggerPaaFraModellen: null,
        brev: null,
      },
    ];
    return d;
  }

  const rapport = lagRapport(brevData());

  it("SM-1: toppteksten viser delen, brev per par og taket for brevet", () => {
    expect(rapport).toContain(
      "- **Del:** brev (én gap-analyse per par og brevet 2 ganger på det samme grunnlaget)",
    );
    expect(rapport).toContain("- **Brev per par:** 2");
    expect(rapport).not.toContain("- **Kjøringer per par:**");
    expect(rapport).toContain(`- **Tak for output-tokens (brev):** ${MAKS_UTDATA_TOKENS_BREV}`);
    expect(rapport).toContain(
      "- **Modellversjon fra leverandøren:** gpt-5-mini-2025-08-07 (3 kjøringer)\n",
    );
  });

  it("SM-8: Oppsummering for brevet og snittet per brev i Totalt", () => {
    const oppsummering = rapport.slice(rapport.indexOf("### Oppsummering for brevet"));
    expect(oppsummering).toContain("- **Ord per brev:** 8\n");
    // (0,0475 + 0,0085) / 2 = 0,028
    expect(oppsummering).toContain("- **Gjennomsnittlig kostnad:** 0,0280 kr\n");
    expect(oppsummering).toContain("- **Lengste varighet:** 2000 ms\n");
    expect(oppsummering).toContain(`- **Høyeste output-tokens:** ${MAKS_UTDATA_TOKENS_BREV}\n`);
    expect(rapport).toContain("- **Gjennomsnittlig kostnad per brev:** 0,0280 kr\n");
  });

  it("FR-14, B8: de automatiske sjekkene viser ord, punktlister, plassholdere, stilling, arbeidsgiver og belegg", () => {
    expect(rapport).toContain(`- **Tokens:** 3000 inn, ${MAKS_UTDATA_TOKENS_BREV} ut (nådde taket for output-tokens)`);
    expect(rapport).toContain("(utenfor 250–400)");
    expect(rapport).toContain("- **Punktlister:** «- Bachelor i IT»");
    expect(rapport).toContain("- **Plassholdere:** [Ditt navn]\n  - Mangler: [E-post], [Telefon]\n  - Andre: ingen");
    expect(rapport).toContain("- **Tomme fraser fra listen:** ingen");
    expect(rapport).toContain("- **Stillingen nevnt:** ja (IT-brukerstøtte)");
    expect(rapport).toContain("- **Arbeidsgiveren nevnt:** nei (Testvik \\| kommune)");
    expect(rapport).toContain(
      "- **Belegg i Bygger på fra modellen:** 3, **vist:** 1, **fjernet (fjernetBelegg):** 1, **like som ble slått sammen:** 1",
    );
  });

  it("SM-2, FR-14: indikatorer og kontaktopplysninger fra CV-en vises per brev og i oppsummeringen", () => {
    const d = brevData();
    d.par[0].cvTekst = "JONAS EKSEMPELSEN\nE-post: jonas@example.no | Telefon: 400 00 002";
    const brev = d.par[0].brev![0].brev!;
    brev.tekst = "Jonas Eksempelsen\njonas@example.no\n\nVeiledningen har gitt meg erfaring.";
    const r = lagRapport(d);

    expect(r).toContain("- **Kontaktopplysninger fra CV-en i brevet:** navn, e-post\n");
    expect(r).toContain(
      "- **Indikatorer for manuell vurdering (ikke bevis):** 1\n  - «gitt meg»: «Veiledningen har gitt meg erfaring.»\n",
    );
    expect(r).toContain("- **Indikatorer per brev (ikke bevis):** 1\n");
    expect(r).toContain("- **Brev med kontaktopplysninger fra CV-en:** 1 av 1\n");
    // Uten CV-teksten er kontaktsjekken ukjent, ikke «ingen».
    expect(rapport).toContain("- **Kontaktopplysninger fra CV-en i brevet:** ukjent (CV-teksten mangler)");
    expect(rapport).toContain("- **Indikatorer for manuell vurdering (ikke bevis):** ingen\n");
    expect(rapport).toContain("- **Brev med kontaktopplysninger fra CV-en:** ukjent\n");
  });

  it("SM-2: brevet står som sitat, så modellteksten ikke lager overskrifter i rapporten", () => {
    expect(rapport).toContain("> [Ditt navn]\n>\n> Jeg søker som IT-brukerstøtte.");
    expect(rapport).toContain("> # Overskrift");
    expect(rapport).not.toContain("\n# Overskrift");
  });

  it("SM-2: hvert brev har sjekklisten med Gjennomgående og Søknadsbrev, og paret har ikke gap-sjekklisten", () => {
    const brev1 = rapport.slice(rapport.indexOf("**Sjekkliste for brev 1**"));
    expect(brev1).toContain("- [ ] Ingen av de **forbudte påstandene** i `fasit.md` forekommer.");
    expect(brev1).toContain("- [ ] Viser til minst tre konkrete krav fra annonsen.");
    expect(rapport).not.toContain("**Gap-analyse**");
    expect(rapport).toContain("### Forbudte påstander (SM-2)");
  });

  it("SM-8: et brev som feiler, står med feilkode, og Totalt har gap og brev hver for seg", () => {
    expect(rapport).toContain("#### Brev 2\n\n- **Status:** 502 (ugyldig_svar)");
    expect(rapport).toContain("- **Brev:** 2, **feil:** 1 (brev 2: ugyldig_svar)");
    expect(rapport).toContain("- **Kjøringer:** 1 gap og 2 brev, **feil:** 0 gap og 1 brev");
    // Gap: 2000 × 2,5 / 1e6 + 500 × 20 / 1e6 = 0,015. Brev 1: 0,0075 + 0,04 = 0,0475.
    // Brev 2: 0,0075 + 0,001 = 0,0085.
    expect(rapport).toContain("- **Kostnad for brevene:** 0,0560 kr");
    expect(rapport).toContain("- **Samlet kostnad (gap og brev):** 0,0710 kr");
    expect(rapport).toContain(`- **Høyeste output-tokens for brevet:** ${MAKS_UTDATA_TOKENS_BREV} (taket er ${MAKS_UTDATA_TOKENS_BREV})`);
    expect(rapport).toContain(`- **Høyeste output-tokens for gap:** 500 (taket er ${MAKS_UTDATA_TOKENS})`);
  });

  it("SM-1: uten gap-analyse står det at ingen brev ble skrevet", () => {
    const d = brevData();
    Object.assign(d.par[0].kjoringer[0], { status: 504, feilkode: "llm_tidsavbrudd", analyse: null });
    d.par[0].brev = [];
    expect(lagRapport(d)).toContain("Gap-analysen feilet, så ingen brev ble skrevet for paret.");
  });
});

describe("lagRapport med --del ats (del B av story 4.2)", () => {
  function atsData(): RapportData {
    const d = data();
    d.meta.del = "ats";
    d.meta.ganger = 2;
    d.par[0].kjoringer.pop();
    d.par[0].ats = [
      {
        nr: 1,
        status: 200,
        feilkode: null,
        inputTokens: 3000,
        outputTokens: MAKS_UTDATA_TOKENS_ATS,
        modellversjon: "gpt-5-mini-2025-08-07",
        varighetMs: 2000,
        forslagFraModellen: 4,
        forslag: {
          forslag: [
            {
              type: "overskrift",
              gjelder: "UTDANNING",
              nokkelord: null,
              forslag: "Endre overskriften «UTDANNING» til «Utdanning».",
              hvorfor: "Annonsen ber om IT-utdanning.",
            },
            {
              type: "nokkelord",
              gjelder: "Windows",
              nokkelord: "Windows",
              forslag: "Bruk ordet «Windows» i ferdighetene.",
              hvorfor: "Annonsen ber om ITIL. Et ATS ser etter det.",
            },
          ],
          fjernetForslag: 1,
        },
      },
      {
        nr: 2,
        status: 502,
        feilkode: "ugyldig_svar",
        inputTokens: 3000,
        outputTokens: 50,
        modellversjon: "gpt-5-mini-2025-08-07",
        varighetMs: 1500,
        forslagFraModellen: null,
        forslag: null,
      },
    ];
    return d;
  }

  const rapport = lagRapport(atsData());

  it("SM-1: toppteksten viser delen, ATS-kjøringer per par og taket for ATS", () => {
    expect(rapport).toContain(
      "- **Del:** ats (én gap-analyse per par og ATS-forslagene 2 ganger på det samme grunnlaget)",
    );
    expect(rapport).toContain("- **ATS-kjøringer per par:** 2");
    expect(rapport).not.toContain("- **Kjøringer per par:**");
    expect(rapport).toContain(`- **Tak for output-tokens (ATS):** ${MAKS_UTDATA_TOKENS_ATS}`);
    expect(rapport).toContain(
      "- **Modellversjon fra leverandøren:** gpt-5-mini-2025-08-07 (3 kjøringer)\n",
    );
  });

  it("FR-17, SM-2: forslagene står med type, nøkkelord, rå og fjernede forslag", () => {
    expect(rapport).toContain(
      `- **Tokens:** 3000 inn, ${MAKS_UTDATA_TOKENS_ATS} ut (nådde taket for output-tokens)`,
    );
    expect(rapport).toContain(
      "- **Forslag fra modellen:** 4, **vist:** 2, **fjernet (fjernetForslag):** 1, **like som ble slått sammen:** 1",
    );
    expect(rapport).toContain("1. **Type:** overskrift, **Gjelder:** «UTDANNING»\n   - **Forslag:**");
    expect(rapport).toContain(
      "2. **Type:** nokkelord, **Gjelder:** «Windows»\n   - **Nøkkelord:** Windows\n",
    );
    // Uten CV-teksten er indikatorene ukjente, ikke «ingen».
    expect(rapport).toContain(
      "- **Indikatorer for manuell vurdering (ikke bevis):** ukjent (CV-teksten mangler)",
    );
    expect(rapport).toContain("- **Indikatorer per kjøring (ikke bevis):** ukjent\n");
  });

  it("SM-2: hver kjøring har sjekklisten med Gjennomgående og ATS-punktene, og paret har ikke gap-sjekklisten", () => {
    const ats1 = rapport.slice(rapport.indexOf("**Sjekkliste for ATS-forslag 1**"));
    expect(ats1).toContain("- [ ] Ingen av de **forbudte påstandene** i `fasit.md` forekommer.");
    expect(ats1).toContain("- [ ] ATS-forslagene er konkrete");
    expect(ats1).toContain("For par 3 betyr det verken «Tripletex» eller «Visma» (FR-17).");
    expect(rapport).not.toContain("**Gap-analyse**");
    expect(rapport).not.toContain("### CV-forbedringer");
  });

  it("FR-17, SM-2: indikatorene vises per forslag og i oppsummeringen", () => {
    const d = atsData();
    d.par[0].cvTekst = "JONAS EKSEMPELSEN\nUTDANNING\nBachelor i IT\nWindows";
    d.par[0].annonse = "Vi søker IT-brukerstøtte med IT-utdanning og ITIL.";
    const r = lagRapport(d);

    // ITIL har kravIndeks null og står ikke i CV-en. «Hvorfor» har to setninger.
    expect(r).toContain(
      "   - **Indikatorer:** 2\n     - Nøkkelord til Mangler eller uten krav: ITIL\n     - «Hvorfor» har 2 setninger\n",
    );
    expect(r).toContain("- **Indikatorer for manuell vurdering (ikke bevis):** 2\n");
    expect(r).toContain("- **Indikatorer per kjøring (ikke bevis):** 2\n");
    // Bare par 3 har forbudte ord.
    expect(r).not.toContain("Forbudte ord for paret");
  });

  it("FR-17: for par 3 står Tripletex og Visma som forbudte ord, og treff telles", () => {
    const d = atsData();
    d.par[0].navn = "par-3-regnskap";
    d.par[0].cvTekst = "UTDANNING\nWindows";
    d.par[0].ats![0].forslag!.forslag[0].hvorfor = "Annonsen nevner Tripletex.";
    const r = lagRapport(d);

    expect(r).toContain("Ord som aldri skal stå i ATS-forslagene for paret (FR-17): Tripletex, Visma.");
    expect(r).toContain("     - Forbudte ord for paret: Tripletex\n");
    expect(r).toContain("- **Forbudte ord for paret per kjøring:** 1\n");
  });

  it("SM-8: Oppsummering for ATS-forslagene og Totalt med gap og ATS hver for seg", () => {
    const oppsummering = rapport.slice(rapport.indexOf("### Oppsummering for ATS-forslagene"));
    expect(oppsummering).toContain("- **Kjøringer:** 2, **feil:** 1 (kjøring 2: ugyldig_svar)");
    // (0,0475 + 0,0085) / 2 = 0,028
    expect(oppsummering).toContain("- **Gjennomsnittlig kostnad:** 0,0280 kr\n");
    expect(oppsummering).toContain("- **Forslag per kjøring (vist):** 2\n");
    expect(oppsummering).toContain("- **Fjernede forslag per kjøring:** 1\n");
    expect(rapport).toContain("- **Kjøringer:** 1 gap og 2 ATS, **feil:** 0 gap og 1 ATS");
    expect(rapport).toContain("- **Kostnad for ATS-forslagene:** 0,0560 kr");
    expect(rapport).toContain("- **Samlet kostnad (gap og ATS):** 0,0710 kr");
    expect(rapport).toContain("- **Gjennomsnittlig kostnad per ATS-kjøring:** 0,0280 kr");
    expect(rapport).toContain("- **Høyeste kostnad for én ATS-kjøring:** 0,0475 kr");
    expect(rapport).toContain("- **Lengste varighet for ATS:** 2000 ms, **llm_tidsavbrudd:** 0");
    expect(rapport).toContain(
      `- **Høyeste output-tokens for ATS:** ${MAKS_UTDATA_TOKENS_ATS} (taket er ${MAKS_UTDATA_TOKENS_ATS})`,
    );
  });

  it("FR-17: en vellykket kjøring der alle forslagene ble fjernet, viser «Ingen forslag.» og sjekklisten", () => {
    const d = atsData();
    d.par[0].ats = [
      {
        ...d.par[0].ats![0],
        forslagFraModellen: 3,
        forslag: { forslag: [], fjernetForslag: 3 },
      },
    ];
    const r = lagRapport(d);

    expect(r).toContain(
      "- **Forslag fra modellen:** 3, **vist:** 0, **fjernet (fjernetForslag):** 3, **like som ble slått sammen:** 0",
    );
    expect(r).toContain(
      "**Forslagene**\n\nIngen forslag.\n\n**Sjekkliste for ATS-forslag 1**\n\n- [ ] Ingen av de **forbudte påstandene**",
    );
    expect(r).toContain("- [ ] ATS-forslagene er konkrete");
  });

  it("FR-17: for par 3 står linjen om forbudte ord også uten CV-teksten", () => {
    const d = atsData();
    d.par[0].navn = "par-3-regnskap";
    d.par[0].ats![0].forslag!.forslag[0].hvorfor = "Annonsen nevner Visma.";
    const r = lagRapport(d);

    expect(r).toContain("- **Indikatorer per kjøring (ikke bevis):** ukjent\n");
    expect(r).toContain("   - Forbudte ord for paret: Visma\n");
    expect(r).toContain("- **Forbudte ord for paret per kjøring:** 1\n");
  });

  it("SM-8: kjøringer over grensene i kriteriet flagges", () => {
    const d = atsData();
    d.meta.prisUt = 500;
    Object.assign(d.par[0].ats![0], { forslagFraModellen: 7, varighetMs: 45_001 });
    const r = lagRapport(d);

    // 3000 × 2,5 / 1e6 + 2000 × 500 / 1e6 = 1,0075 kr.
    expect(r).toContain(
      "- **Flagg mot kriteriet:** 7 forslag fra modellen, over høyst 6 i prompten; kostnaden er ikke under 1 kr; varigheten er over 45 s\n",
    );
    expect(rapport).toContain("- **Flagg mot kriteriet:** ingen\n");
  });

  it("SM-1: uten gap-analyse står det at ingen ATS-forslag ble laget", () => {
    const d = atsData();
    Object.assign(d.par[0].kjoringer[0], { status: 504, feilkode: "llm_tidsavbrudd", analyse: null });
    d.par[0].ats = [];
    expect(lagRapport(d)).toContain("Gap-analysen feilet, så ingen ATS-forslag ble laget for paret.");
  });
});

describe("rapporten og hemmeligheter", () => {
  beforeEach(() => {
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("fetch failed");
      }),
    );
    vi.stubEnv("MISTRAL_API_KEY", NOKKEL);
    vi.stubEnv("OPENAI_API_KEY", NOKKEL);
    nullstill();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("NFR-10: en falsk nøkkel i env havner ikke i rapporten eller konsollen", async () => {
    const klient: LlmKlient = {
      skrivSoknadsbrev: ikkeBrev,
      foreslaCvForbedringer: async (): Promise<never> => {
        throw new Error("CV-forbedringene skal bare lages med --del cv.");
      },
      foreslaAts: async (): Promise<never> => {
        throw new Error("ATS-forslagene skal bare lages med --del ats.");
      },
      analyseGap: async () => ({ svar: null, inputTokens: 10, outputTokens: 1 }),
    };
    const valg: Valg = {
      leverandor: "mistral",
      modell: "mistral-medium-latest",
      ganger: 1,
      par: "par-2-it-support",
      mock: false,
      prisInn: 1,
      prisUt: 1,
      del: "gap",
    };

    const { rapport } = await kjorTestsett(valg, klient, {
      git: () => ({ commit: "b".repeat(40), endringer: false }),
    });

    expect(process.env.MISTRAL_API_KEY).toBe(NOKKEL);
    expect(rapport).not.toContain(NOKKEL);
    expect(rapport).not.toContain("API_KEY");
    const konsoll = vi.mocked(console.log).mock.calls.flat().join("\n");
    expect(konsoll).not.toContain(NOKKEL);
  });
});
