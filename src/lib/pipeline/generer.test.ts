import { readFileSync } from "node:fs";

import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";

import { normaliser } from "@/lib/kjerne/demo";
import { DEMO_ANNONSE, DEMO_CV } from "@/lib/kontrakt/demo";
import { atsForslagListe } from "@/lib/kontrakt/ats";
import { soknadsbrev } from "@/lib/kontrakt/brev";
import { cvForbedringer } from "@/lib/kontrakt/cv";
import { gapAnalyse, type GapGrunnlag } from "@/lib/kontrakt/gap";
import type { LlmKlient } from "@/lib/llm/klient";
import atsJson from "@/lib/llm/demo-svar/ats.json";
import brevJson from "@/lib/llm/demo-svar/brev.json";
import cvJson from "@/lib/llm/demo-svar/cv.json";
import { mockKlient } from "@/lib/llm/mock";

import { generer, type Klienter, LISTETEGN_FORST, LLM_TIDSGRENSE_MS } from "./generer";
import { nullstill } from "./grense";

// Flaggene for egen CV er av. Testene for sperren slår dem på ett om gangen.
const flagg = vi.hoisted(() => ({
  BREV_FOR_EGEN_CV: false,
  CV_FOR_EGEN_CV: false,
  ATS_FOR_EGEN_CV: false,
}));
vi.mock("@/lib/kontrakt/egenCvFlagg", () => flagg);

const DEMO_ENV = {};
const EKTE_ENV = { MISTRAL_API_KEY: "x" };
const EGEN_CV = readFileSync("testdata/par-2-it-support/cv.txt", "utf8");
const ANNONSE_2 = readFileSync("testdata/par-2-it-support/annonse.txt", "utf8");
const FORVENTEDE_KATEGORIER = ["oppfylt", "delvis", "oppfylt", "delvis", "oppfylt", "mangler"];

let logg: MockInstance<typeof console.log>;

// Ingen test når nettet. Et kall til den ekte adapteren uten injisert klient
// stopper her.
const nettverk = vi.fn<typeof fetch>(async () => {
  throw new TypeError("fetch failed");
});

beforeEach(() => {
  flagg.BREV_FOR_EGEN_CV = false;
  flagg.CV_FOR_EGEN_CV = false;
  flagg.ATS_FOR_EGEN_CV = false;
  logg = vi.spyOn(console, "log").mockImplementation(() => {});
  vi.stubGlobal("fetch", nettverk);
  nullstill();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  nettverk.mockClear();
});

function klientMed(svar: unknown, kast?: Error): LlmKlient {
  const kall = vi.fn(async () => {
    if (kast) throw kast;
    return { svar, inputTokens: 120, outputTokens: 80 };
  });
  return {
    analyseGap: kall,
    skrivSoknadsbrev: kall,
    foreslaCvForbedringer: kall,
    foreslaAts: kall,
  };
}

function klienter(ekte: LlmKlient = klientMed(null)): Klienter {
  return {
    mock: {
      analyseGap: vi.fn(mockKlient.analyseGap),
      skrivSoknadsbrev: vi.fn(mockKlient.skrivSoknadsbrev),
      foreslaCvForbedringer: vi.fn(mockKlient.foreslaCvForbedringer),
      foreslaAts: vi.fn(mockKlient.foreslaAts),
    },
    ekte,
  };
}

function logglinjer() {
  return logg.mock.calls.map(([linje]) => JSON.parse(String(linje)));
}

describe("generer for gap", () => {
  it.each([
    ["demomodus", DEMO_ENV],
    ["ekte modus", EKTE_ENV],
  ])("FR-26: demoeksempelet i %s gir kontrollert gap-analyse med treffprosent 22", async (_navn, env) => {
    const k = klienter();
    const svar = await generer("gap", { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }, env, { klienter: k });

    expect(svar.status).toBe(200);
    const analyse = gapAnalyse.parse(svar.json);
    expect(analyse.krav.map((krav) => krav.kategori)).toEqual(FORVENTEDE_KATEGORIER);
    expect(analyse.krav.every((krav) => !krav.nedgradert)).toBe(true);
    expect(analyse.nokkelord).toHaveLength(9);
    expect(analyse.treffprosent).toBe(22);
    expect(analyse.fjernetBelegg).toBe(0);
    expect(analyse.nokkelord.filter((n) => n.funnet).map((n) => n.tekst)).toEqual([
      "pålitelig",
      "økonomi",
    ]);
    expect(k.ekte.analyseGap).not.toHaveBeenCalled();
  });

  it("FR-26: demoeksempelet med CRLF og ekstra mellomrom gir samme svar", async () => {
    const vanlig = await generer("gap", { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }, DEMO_ENV);
    const endret = await generer(
      "gap",
      {
        cvTekst: `  ${DEMO_CV.replace(/\n/g, "\r\n").replace(/ /g, "  ")}\r\n`,
        annonse: DEMO_ANNONSE.replace(/\n/g, "\r\n"),
      },
      DEMO_ENV,
    );

    expect(endret).toEqual(vanlig);
  });

  it("FR-26: demoeksempelet med demo: true gir mock-svaret", async () => {
    const k = klienter();
    const svar = await generer(
      "gap",
      { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE, demo: true },
      EKTE_ENV,
      { klienter: k },
    );

    expect(svar.status).toBe(200);
    expect(k.mock.analyseGap).toHaveBeenCalled();
    expect(k.ekte.analyseGap).not.toHaveBeenCalled();
  });

  it("FR-24: egen CV i demomodus gir demo_krever_nokkel uten mock-svar", async () => {
    const k = klienter();
    const svar = await generer("gap", { cvTekst: EGEN_CV, annonse: ANNONSE_2 }, DEMO_ENV, { klienter: k });

    expect(svar).toEqual({ status: 403, json: { feil: { kode: "demo_krever_nokkel" } } });
    expect(k.mock.analyseGap).not.toHaveBeenCalled();
  });

  it("FR-26: demo: true med egen CV i ekte modus gir ugyldig_inndata", async () => {
    const k = klienter();
    const svar = await generer(
      "gap",
      { cvTekst: EGEN_CV, annonse: ANNONSE_2, demo: true },
      EKTE_ENV,
      { klienter: k },
    );

    expect(svar).toEqual({ status: 400, json: { feil: { kode: "ugyldig_inndata" } } });
    expect(k.mock.analyseGap).not.toHaveBeenCalled();
    expect(k.ekte.analyseGap).not.toHaveBeenCalled();
  });

  it("AD-3: uten injiserte klienter går egen CV i ekte modus til den ekte adapteren", async () => {
    const svar = await generer("gap", { cvTekst: EGEN_CV, annonse: ANNONSE_2 }, EKTE_ENV);

    // fetch er stubbet og feiler, så adapteren gir llm_feil uten nettverkskall.
    expect(nettverk).toHaveBeenCalledTimes(1);
    expect(String(nettverk.mock.calls[0]?.[0] ?? "")).toContain("mistral");
    expect(svar).toEqual({ status: 502, json: { feil: { kode: "llm_feil" } } });
  });

  it("AD-4: egen CV i ekte modus går til den ekte adapteren med maskert CV-tekst", async () => {
    const ekte = klientMed({
      stilling: "IT-brukerstøtte",
      arbeidsgiver: "Testvik kommune",
      krav: [
        { tekst: "Windows", kategori: "oppfylt", belegg: ["Windows og Linux"] },
        { tekst: "Førerkort", kategori: "oppfylt", belegg: ["Førerkort klasse B"] },
      ],
      nokkelord: [
        { tekst: "Windows", kravIndeks: 0 },
        { tekst: "førerkort", kravIndeks: 7 },
        { tekst: "ITIL", kravIndeks: -1 },
        { tekst: "Python", kravIndeks: 0.5 },
      ],
    });
    const svar = await generer(
      "gap",
      { cvTekst: `${EGEN_CV}\n01019012345`, annonse: ANNONSE_2 },
      EKTE_ENV,
      { klienter: klienter(ekte) },
    );

    expect(vi.mocked(ekte.analyseGap).mock.calls[0][0].cvTekst).toBe(
      `${EGEN_CV}\n[fødselsnummer fjernet]`,
    );
    expect(svar.status).toBe(200);
    const analyse = gapAnalyse.parse(svar.json);
    expect(analyse.krav[1]).toEqual({
      tekst: "Førerkort",
      kategori: "mangler",
      belegg: [],
      nedgradert: true,
    });
    expect(analyse.fjernetBelegg).toBe(1);
    expect(analyse.nokkelord.map((n) => n.kravIndeks)).toEqual([0, null, null, null]);
    expect(analyse.treffprosent).toBe(50);
    expect(logglinjer()[0]).toMatchObject({ inputTokens: 120, outputTokens: 80 });
  });

  it("AD-4: svar som ikke passer skjemaet, gir ugyldig_svar", async () => {
    const svar = await generer(
      "gap",
      { cvTekst: EGEN_CV, annonse: ANNONSE_2 },
      EKTE_ENV,
      { klienter: klienter(klientMed({ krav: "ikke en liste" })) },
    );

    expect(svar).toEqual({ status: 502, json: { feil: { kode: "ugyldig_svar" } } });
  });

  it.each(["TimeoutError", "AbortError"])("AD-8: %s fra adapteren gir llm_tidsavbrudd", async (navn) => {
    const feil = new Error("tidsavbrudd");
    feil.name = navn;
    const svar = await generer(
      "gap",
      { cvTekst: EGEN_CV, annonse: ANNONSE_2 },
      EKTE_ENV,
      { klienter: klienter(klientMed(null, feil)) },
    );

    expect(svar).toEqual({ status: 504, json: { feil: { kode: "llm_tidsavbrudd" } } });
  });

  it.each([
    ["CV over 15 000 tegn", { cvTekst: "a".repeat(15_001), annonse: ANNONSE_2 }],
    ["annonse over 8 000 tegn", { cvTekst: EGEN_CV, annonse: "a".repeat(8_001) }],
  ])("FR-4: %s gir for_lang_tekst", async (_navn, body) => {
    const k = klienter();
    const svar = await generer("gap", body, EKTE_ENV, { klienter: k });

    expect(svar).toEqual({ status: 413, json: { feil: { kode: "for_lang_tekst" } } });
    expect(k.ekte.analyseGap).not.toHaveBeenCalled();
  });

  it.each([
    ["annonse under 200 tegn", { cvTekst: EGEN_CV, annonse: "a".repeat(199) }],
    ["tom annonse", { cvTekst: EGEN_CV, annonse: "  " }],
    ["tom CV", { cvTekst: " \n ", annonse: ANNONSE_2 }],
  ])("FR-4: %s gir for_kort_tekst", async (_navn, body) => {
    const svar = await generer("gap", body, EKTE_ENV, { klienter: klienter() });

    expect(svar).toEqual({ status: 400, json: { feil: { kode: "for_kort_tekst" } } });
  });

  it.each([
    ["ingen body", undefined],
    ["feil typer", { cvTekst: 1, annonse: ANNONSE_2 }],
    ["manglende annonse", { cvTekst: EGEN_CV }],
    ["demo som tekst", { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE, demo: "ja" }],
  ])("NFR-9: %s gir ugyldig_inndata", async (_navn, body) => {
    const svar = await generer("gap", body, DEMO_ENV, { klienter: klienter() });

    expect(svar).toEqual({ status: 400, json: { feil: { kode: "ugyldig_inndata" } } });
  });
});

describe("generer for andre resultatdeler", () => {
  it.each(["ukjent"])(
    "AD-5: %s gir ugyldig_inndata",
    async (resultatdel) => {
      const svar = await generer(
        resultatdel,
        { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE },
        DEMO_ENV,
        { klienter: klienter() },
      );

      expect(svar).toEqual({ status: 400, json: { feil: { kode: "ugyldig_inndata" } } });
    },
  );
});

describe("logglinjen", () => {
  const FELTER = [
    "feilkode",
    "inputTokens",
    "modus",
    "outputTokens",
    "resultatdel",
    "status",
    "varighetMs",
  ];

  it("AD-10: én JSON-linje med bare de sju feltene", async () => {
    await generer("gap", { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }, DEMO_ENV);

    expect(logg).toHaveBeenCalledTimes(1);
    const [linje] = logglinjer();
    expect(Object.keys(linje).sort()).toEqual(FELTER);
    expect(linje).toMatchObject({
      resultatdel: "gap",
      modus: "demo",
      status: 200,
      inputTokens: 0,
      outputTokens: 0,
      feilkode: null,
    });
    expect(linje.varighetMs).toBeGreaterThanOrEqual(0);
  });

  it("AD-10: feil logges med feilkode, og en ukjent resultatdel logges ikke", async () => {
    await generer("<script>", { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }, EKTE_ENV);
    await generer("gap", { cvTekst: EGEN_CV, annonse: ANNONSE_2 }, DEMO_ENV);

    const linjer = logglinjer();
    expect(linjer).toHaveLength(2);
    expect(linjer[0]).toMatchObject({
      resultatdel: null,
      modus: "ekte",
      status: 400,
      feilkode: "ugyldig_inndata",
      inputTokens: null,
    });
    expect(linjer[1]).toMatchObject({ status: 403, feilkode: "demo_krever_nokkel" });
    for (const linje of linjer) expect(Object.keys(linje).sort()).toEqual(FELTER);
  });

  it("NFR-1: et søk etter tekst fra par 1 i loggen gir ingen treff", async () => {
    await generer("gap", { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }, DEMO_ENV);
    await generer("gap", { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }, EKTE_ENV);
    await generer("gap", { cvTekst: `${DEMO_CV}x`, annonse: DEMO_ANNONSE }, DEMO_ENV);

    const logget = logg.mock.calls.flat().join("\n").toLowerCase();
    const linjer = `${DEMO_CV}\n${DEMO_ANNONSE}`
      .split("\n")
      .map((linje) => linje.trim().toLowerCase())
      .filter((linje) => linje.length >= 5);

    expect(linjer.length).toBeGreaterThan(10);
    expect(linjer.filter((linje) => logget.includes(linje))).toEqual([]);
    for (const ord of ["ida", "testesen", "fjordkroken", "sparebanken", "kunde"]) {
      expect(logget).not.toContain(ord);
    }
  });
});

const GYLDIG_SVAR = {
  stilling: "IT-brukerstøtte",
  arbeidsgiver: "Testvik kommune",
  krav: [{ tekst: "Windows", kategori: "oppfylt", belegg: ["Windows og Linux"] }],
  nokkelord: [{ tekst: "Windows", kravIndeks: 0 }],
};

function egenCv(env: Record<string, string> = EKTE_ENV, valg = {}) {
  return generer("gap", { cvTekst: EGEN_CV, annonse: ANNONSE_2 }, env, valg);
}

describe("rate-limit (steg D)", () => {
  it("AD-9: 11. ekte generering samme minutt gir 429 grense_naadd før adapteren", async () => {
    const ekte = klientMed(GYLDIG_SVAR);
    const k = klienter(ekte);

    for (let i = 0; i < 10; i++) {
      expect((await egenCv(EKTE_ENV, { klienter: k })).status).toBe(200);
    }
    const svar = await egenCv(EKTE_ENV, { klienter: k });

    expect(svar).toEqual({ status: 429, json: { feil: { kode: "grense_naadd" } } });
    expect(ekte.analyseGap).toHaveBeenCalledTimes(10);
    expect(logglinjer().at(-1)).toMatchObject({ status: 429, feilkode: "grense_naadd" });
  });

  it("AD-9: en generering som feiler, telles også", async () => {
    const env = { ...EKTE_ENV, GRENSE_PER_MINUTT: "2" };
    const k = klienter(klientMed({ krav: "ikke en liste" }));

    expect((await egenCv(env, { klienter: k })).status).toBe(502);
    expect((await egenCv(env, { klienter: k })).status).toBe(502);
    expect((await egenCv(env, { klienter: k })).status).toBe(429);
  });

  it("AD-9: demoeksempelet telles ikke og stoppes ikke av grensen", async () => {
    const env = { ...EKTE_ENV, GRENSE_PER_MINUTT: "1" };
    const k = klienter(klientMed(GYLDIG_SVAR));

    for (let i = 0; i < 3; i++) {
      const svar = await generer("gap", { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }, env, {
        klienter: k,
      });
      expect(svar.status).toBe(200);
    }
    expect((await egenCv(env, { klienter: k })).status).toBe(200);
    expect((await egenCv(env, { klienter: k })).status).toBe(429);
    expect(
      (await generer("gap", { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }, env, { klienter: k }))
        .status,
    ).toBe(200);
  });

  it("AD-9: egen CV i demomodus telles ikke", async () => {
    const env = { GRENSE_PER_MINUTT: "1" };
    await egenCv(env, { klienter: klienter() });
    await egenCv(env, { klienter: klienter() });

    expect(
      (await egenCv({ ...EKTE_ENV, GRENSE_PER_MINUTT: "1" }, { klienter: klienter(klientMed(GYLDIG_SVAR)) }))
        .status,
    ).toBe(200);
  });
});

describe("kreditten er brukt opp", () => {
  it("NFR-3: 429 fra leverandøren gir llm_feil og ikke grense_naadd, og demoeksempelet virker etterpå", async () => {
    // Slik AI SDK pakker inn et 429-svar fra leverandøren (for eksempel insufficient_quota).
    const kvote = Object.assign(new Error("You exceeded your current quota"), {
      name: "AI_APICallError",
      statusCode: 429,
      responseBody: '{"error":{"code":"insufficient_quota"}}',
    });
    const k = klienter(klientMed(null, kvote));

    const svar = await egenCv(EKTE_ENV, { klienter: k });

    expect(svar).toEqual({ status: 502, json: { feil: { kode: "llm_feil" } } });
    expect(logglinjer().at(-1)).toMatchObject({ status: 502, feilkode: "llm_feil" });

    const demo = await generer("gap", { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }, EKTE_ENV, {
      klienter: k,
    });
    expect(demo.status).toBe(200);
    expect(gapAnalyse.parse(demo.json).treffprosent).toBe(22);
    expect(k.mock.analyseGap).toHaveBeenCalledTimes(1);
  });
});

describe("signal og tidsavbrudd", () => {
  it("AD-8: adapteren får et signal med tidsgrensen på 45 s", async () => {
    const timeout = vi.spyOn(AbortSignal, "timeout");
    const ekte = klientMed(GYLDIG_SVAR);
    await egenCv(EKTE_ENV, { klienter: klienter(ekte) });

    expect(LLM_TIDSGRENSE_MS).toBe(45_000);
    expect(timeout).toHaveBeenCalledWith(45_000);
    const { signal } = vi.mocked(ekte.analyseGap).mock.calls[0][0];
    expect(signal).toBeInstanceOf(AbortSignal);
    expect(signal.aborted).toBe(false);
  });

  it("AD-8: når tidsgrensen går ut, gir det 504 llm_tidsavbrudd", async () => {
    const tidsgrense = new AbortController();
    vi.spyOn(AbortSignal, "timeout").mockReturnValue(tidsgrense.signal);
    const ekte: LlmKlient = {
      skrivSoknadsbrev: vi.fn(),
      foreslaCvForbedringer: vi.fn(),
      foreslaAts: vi.fn(),
      analyseGap: vi.fn<LlmKlient["analyseGap"]>(
        ({ signal }) =>
          new Promise((_, avvis) => {
            // Adapteren pakker inn feilen, men signalet avgjør.
            signal.addEventListener("abort", () => avvis(new Error("innpakket")));
          }),
      ),
    };

    const svar = egenCv(EKTE_ENV, { klienter: klienter(ekte) });
    tidsgrense.abort(new DOMException("tidsavbrudd", "TimeoutError"));

    expect(await svar).toEqual({ status: 504, json: { feil: { kode: "llm_tidsavbrudd" } } });
  });

  it("AD-9: en request som allerede er avbrutt, gir llm_tidsavbrudd uten å telles", async () => {
    const env = { ...EKTE_ENV, GRENSE_PER_MINUTT: "1" };
    const ekte = klientMed(GYLDIG_SVAR);
    const request = new AbortController();
    request.abort();

    const avbrutt = await egenCv(env, { klienter: klienter(ekte), signal: request.signal });

    expect(avbrutt).toEqual({ status: 504, json: { feil: { kode: "llm_tidsavbrudd" } } });
    expect(ekte.analyseGap).not.toHaveBeenCalled();
    expect((await egenCv(env, { klienter: klienter(ekte) })).status).toBe(200);
  });

  it("AD-8: avbrutt request.signal når adapteren og gir llm_tidsavbrudd", async () => {
    const request = new AbortController();
    const ekte: LlmKlient = {
      skrivSoknadsbrev: vi.fn(),
      foreslaCvForbedringer: vi.fn(),
      foreslaAts: vi.fn(),
      analyseGap: vi.fn<LlmKlient["analyseGap"]>(
        ({ signal }) =>
          new Promise((_, avvis) => {
            signal.addEventListener("abort", () => avvis(signal.reason));
          }),
      ),
    };

    const svar = egenCv(EKTE_ENV, { klienter: klienter(ekte), signal: request.signal });
    request.abort();

    expect(await svar).toEqual({ status: 504, json: { feil: { kode: "llm_tidsavbrudd" } } });
  });
});

describe("grenser på svaret", () => {
  const krav = (n: number, belegg: string[] = []) =>
    Array.from({ length: n }, (_, i) => ({
      tekst: `Krav ${i}`,
      kategori: "mangler",
      belegg,
      raad: "Råd",
    }));
  const nokkelord = (n: number) =>
    Array.from({ length: n }, (_, i) => ({ tekst: `ord${i}`, kravIndeks: null }));

  it.each([
    ["0 krav (B4 del 2, NFR-9)", { krav: krav(0), nokkelord: [] }],
    ["0 krav med nøkkelord", { krav: krav(0), nokkelord: nokkelord(3) }],
    ["31 krav", { krav: krav(31), nokkelord: [] }],
    ["11 belegg på ett krav", { krav: krav(1, Array(11).fill("Windows")), nokkelord: [] }],
    ["41 nøkkelord", { krav: krav(1), nokkelord: nokkelord(41) }],
    ["krav over 300 tegn", { krav: [{ ...krav(1)[0], tekst: "a".repeat(301) }], nokkelord: [] }],
    ["belegg over 500 tegn", { krav: krav(1, ["a".repeat(501)]), nokkelord: [] }],
    [
      "nøkkelord over 100 tegn",
      { krav: krav(1), nokkelord: [{ tekst: "a".repeat(101), kravIndeks: null }] },
    ],
  ])("AD-4: %s gir 502 ugyldig_svar", async (_navn, del) => {
    const svar = await egenCv(EKTE_ENV, {
      klienter: klienter(klientMed({ stilling: "", arbeidsgiver: "", ...del })),
    });

    expect(svar).toEqual({ status: 502, json: { feil: { kode: "ugyldig_svar" } } });
  });

  it("B4 del 2, AD-10: et svar uten krav logges som ugyldig_svar med tokenene, så kostnaden synes", async () => {
    await egenCv(EKTE_ENV, {
      klienter: klienter(klientMed({ stilling: "", arbeidsgiver: "", krav: [], nokkelord: [] })),
    });

    expect(logglinjer().at(-1)).toMatchObject({
      status: 502,
      feilkode: "ugyldig_svar",
      inputTokens: 120,
      outputTokens: 80,
    });
  });

  it("FR-12: grensen på 40 nøkkelord gjelder etter dedupliseringen", async () => {
    const svar = await egenCv(EKTE_ENV, {
      klienter: klienter(
        klientMed({
          stilling: "",
          arbeidsgiver: "",
          krav: krav(1),
          nokkelord: [...nokkelord(40), { tekst: "ORD0", kravIndeks: null }],
        }),
      ),
    });

    expect(svar.status).toBe(200);
    expect(gapAnalyse.parse(svar.json).nokkelord).toHaveLength(40);
  });

  it("AD-4: svar akkurat på grensene godtas", async () => {
    const svar = await egenCv(EKTE_ENV, {
      klienter: klienter(
        klientMed({
          stilling: "",
          arbeidsgiver: "",
          krav: krav(30, Array(10).fill("Windows")),
          nokkelord: nokkelord(40),
        }),
      ),
    });

    expect(svar.status).toBe(200);
  });
});

describe("duplikate nøkkelord", () => {
  it("FR-12: like nøkkelord telles én gang, og tomme fjernes", async () => {
    const svar = await egenCv(EKTE_ENV, {
      klienter: klienter(
        klientMed({
          ...GYLDIG_SVAR,
          nokkelord: [
            { tekst: "Windows", kravIndeks: 0 },
            { tekst: "windows", kravIndeks: null },
            { tekst: "Første-linje", kravIndeks: null },
            { tekst: "første linje", kravIndeks: 0 },
            { tekst: "ITIL", kravIndeks: null },
            { tekst: "  ", kravIndeks: null },
            { tekst: "–", kravIndeks: null },
          ],
        }),
      ),
    });

    const analyse = gapAnalyse.parse(svar.json);
    expect(analyse.nokkelord.map((n) => [n.tekst, n.kravIndeks])).toEqual([
      ["Windows", 0],
      ["Første-linje", null],
      ["ITIL", null],
    ]);
    expect(analyse.treffprosent).toBe(
      Math.round((100 * analyse.nokkelord.filter((n) => n.funnet).length) / 3),
    );
  });
});

describe("logglinjen for ekte generering", () => {
  it("AD-10: har tokenene fra adapteren og verken nøkkel eller tekst", async () => {
    const nokkel = "hemmelig-nokkel-4711";
    await egenCv({ MISTRAL_API_KEY: nokkel }, { klienter: klienter(klientMed(GYLDIG_SVAR)) });

    const [linje] = logglinjer();
    expect(linje).toMatchObject({ modus: "ekte", status: 200, inputTokens: 120, outputTokens: 80 });
    const logget = logg.mock.calls.flat().join("\n");
    expect(logget).not.toContain(nokkel);
    for (const tekst of ["Windows og Linux", "Testvik kommune", "IT-brukerstøtte"]) {
      expect(logget).not.toContain(tekst);
    }
  });
});

describe("listetegn først i belegg", () => {
  const CV_MED_LISTE = `${EGEN_CV}\n- Betjente kassasystem i butikk\n• Kasse\n  * Tok dagsoppgjør hver kveld\nIT-utdanning 2024–nå\n`;

  function medBelegg(belegg: string[][]) {
    return generer(
      "gap",
      { cvTekst: CV_MED_LISTE, annonse: ANNONSE_2 },
      EKTE_ENV,
      {
        klienter: klienter(
          klientMed({
            stilling: "",
            arbeidsgiver: "",
            krav: belegg.map((b, i) => ({ tekst: `Krav ${i}`, kategori: "oppfylt", belegg: b })),
            nokkelord: [],
          }),
        ),
      },
    );
  }

  it.each([
    ["- Betjente kassasystem", "Betjente kassasystem"],
    ["• Kasse", "Kasse"],
    ["  * Tok dagsoppgjør", "Tok dagsoppgjør"],
    ["– Kasse", "Kasse"],
    ["— Kasse", "Kasse"],
    ["‐ Kasse", "Kasse"],
    ["▪ Kasse", "Kasse"],
    ["‣ Kasse", "Kasse"],
    ["◦ Kasse", "Kasse"],
    ["Kasse  \n", "Kasse"],
    ["IT-utdanning", "IT-utdanning"],
    ["2024–nå", "2024–nå"],
  ])("FR-9: belegget %j vises og lagres som %j", async (belegg, forventet) => {
    const svar = await medBelegg([[belegg]]);

    expect(svar.status).toBe(200);
    const analyse = gapAnalyse.parse(svar.json);
    expect(analyse.krav[0]).toMatchObject({
      kategori: "oppfylt",
      belegg: [forventet],
      nedgradert: false,
    });
    expect(analyse.fjernetBelegg).toBe(0);
  });

  it("FR-9: belegg med listetegn gir samme kategorier som uten", async () => {
    const med = gapAnalyse.parse(
      (await medBelegg([["- Betjente kassasystem"], ["• Kasse"], ["  * Tok dagsoppgjør"], ["- Finnes ikke i CV-en"]])).json,
    );
    const uten = gapAnalyse.parse(
      (await medBelegg([["Betjente kassasystem"], ["Kasse"], ["Tok dagsoppgjør"], ["Finnes ikke i CV-en"]])).json,
    );

    expect(med).toEqual(uten);
    expect(med.krav.map((k) => k.kategori)).toEqual(["oppfylt", "oppfylt", "oppfylt", "mangler"]);
  });

  it("FR-9: like belegg i samme krav etter at listetegnene er fjernet, står én gang", async () => {
    const svar = await medBelegg([["- Kasse", "Kasse", "• Kasse ", "Tok dagsoppgjør"]]);

    const analyse = gapAnalyse.parse(svar.json);
    expect(analyse.krav[0].belegg).toEqual(["Kasse", "Tok dagsoppgjør"]);
    expect(analyse.fjernetBelegg).toBe(0);
  });

  it("FR-9: to like ugyldige belegg telles begge i fjernetBelegg", async () => {
    const svar = await medBelegg([["Finnes ikke", "- Finnes ikke"]]);

    const analyse = gapAnalyse.parse(svar.json);
    expect(analyse.krav[0]).toMatchObject({ kategori: "mangler", belegg: [], nedgradert: true });
    expect(analyse.fjernetBelegg).toBe(2);
  });

  it("FR-9: alle listetegnene som fjernes først, fjernes også av normaliseringen", () => {
    // Alle tegn i BMP som regelen fjerner, utenom mellomrom.
    const tegn = Array.from({ length: 0xd800 }, (_, i) => String.fromCodePoint(i)).filter(
      (t) => LISTETEGN_FORST.test(t) && !/\s/u.test(t),
    );

    expect(tegn).toEqual(["*", "-", "‐", "–", "—", "•", "‣", "▪", "◦"]);
    for (const t of tegn) expect(normaliser(`a${t}b`)).toBe("ab");
  });

  it("FR-9: et belegg som bare er listetegn, fjernes og kravet nedgraderes", async () => {
    const svar = await medBelegg([["- "]]);

    const analyse = gapAnalyse.parse(svar.json);
    expect(analyse.krav[0]).toMatchObject({ kategori: "mangler", belegg: [], nedgradert: true });
    expect(analyse.fjernetBelegg).toBe(1);
  });
});

describe("generer for brev", () => {
  // Testene for brevet med egen CV gjelder flyten når flagget er på (story 5.4). Sperren med
  // flagget av har egen describe under.
  beforeEach(() => {
    flagg.BREV_FOR_EGEN_CV = true;
  });

  // Grunnlaget nettleseren bygger fra `generert` for gap (AD-5).
  async function grunnlag(): Promise<GapGrunnlag> {
    const gap = gapAnalyse.parse(
      (await generer("gap", { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }, DEMO_ENV)).json,
    );
    return {
      krav: gap.krav.map(({ tekst, kategori, belegg }) => ({ tekst, kategori, belegg })),
      nokkelord: gap.nokkelord.map(({ tekst, kravIndeks }) => ({ tekst, kravIndeks })),
    };
  }

  function brev(gap: unknown, env: Record<string, string> = DEMO_ENV, k = klienter()) {
    return generer("brev", { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE, demo: true, gap }, env, {
      klienter: k,
    });
  }

  it.each([
    ["demomodus", DEMO_ENV],
    ["ekte modus", EKTE_ENV],
  ])("FR-24: demoeksempelet i %s gir demobrevet uten kall til språkmodellen", async (_navn, env) => {
    const k = klienter();
    const svar = await brev(await grunnlag(), env, k);

    expect(svar.status).toBe(200);
    const soknad = soknadsbrev.parse(svar.json);
    expect(soknad.tekst).toBe(brevJson.tekst);
    expect(soknad.byggerPaa).toEqual(brevJson.byggerPaa);
    expect(soknad.fjernetBelegg).toBe(0);
    expect(k.mock.skrivSoknadsbrev).toHaveBeenCalledTimes(1);
    expect(k.ekte.skrivSoknadsbrev).not.toHaveBeenCalled();
    expect(nettverk).not.toHaveBeenCalled();
  });

  it("AD-5: brev uten gap gir 400 ugyldig_inndata før adapteren", async () => {
    const k = klienter();
    const svar = await generer(
      "brev",
      { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE },
      DEMO_ENV,
      { klienter: k },
    );

    expect(svar).toEqual({ status: 400, json: { feil: { kode: "ugyldig_inndata" } } });
    expect(k.mock.skrivSoknadsbrev).not.toHaveBeenCalled();
  });

  const kravMed = (felt: object) => ({ tekst: "K", kategori: "mangler", belegg: [], ...felt });

  it.each([
    ["31 krav", { krav: Array(31).fill(kravMed({})), nokkelord: [] }],
    ["kravtekst over 300 tegn", { krav: [kravMed({ tekst: "a".repeat(301) })], nokkelord: [] }],
    ["11 belegg", { krav: [kravMed({ belegg: Array(11).fill("Kasserer") })], nokkelord: [] }],
    ["belegg over 500 tegn", { krav: [kravMed({ belegg: ["a".repeat(501)] })], nokkelord: [] }],
    ["41 nøkkelord", { krav: [], nokkelord: Array(41).fill({ tekst: "ord", kravIndeks: null }) }],
    ["ukjent kategori", { krav: [kravMed({ kategori: "super" })], nokkelord: [] }],
    ["gap som tekst", "gap"],
  ])("AD-5: gap med %s gir 400 ugyldig_inndata", async (_navn, gap) => {
    const k = klienter();
    const svar = await brev(gap, DEMO_ENV, k);

    expect(svar).toEqual({ status: 400, json: { feil: { kode: "ugyldig_inndata" } } });
    expect(k.mock.skrivSoknadsbrev).not.toHaveBeenCalled();
  });

  it("FR-14, AD-4: egen CV i ekte modus går til den ekte adapteren med maskert CV-tekst og gir 200", async () => {
    const ekte = klientMed({
      tekst: "[Ditt navn]\n\nBrevet til Testvik kommune.",
      byggerPaa: ["Windows og Linux", "Finnes ikke i CV-en"],
    });
    const k = klienter(ekte);
    const svar = await generer(
      "brev",
      {
        cvTekst: `${EGEN_CV}\n01019012345`,
        annonse: ANNONSE_2,
        gap: { krav: [{ tekst: "Windows", kategori: "oppfylt", belegg: ["Windows og Linux"] }], nokkelord: [] },
      },
      EKTE_ENV,
      { klienter: k },
    );

    expect(svar.status).toBe(200);
    expect(soknadsbrev.parse(svar.json)).toEqual({
      tekst: "[Ditt navn]\n\nBrevet til Testvik kommune.",
      byggerPaa: ["Windows og Linux"],
      fjernetBelegg: 1,
    });
    const sendt = vi.mocked(ekte.skrivSoknadsbrev).mock.calls[0][0];
    expect(sendt.cvTekst).toBe(`${EGEN_CV}\n[fødselsnummer fjernet]`);
    expect(sendt.annonse).toBe(ANNONSE_2);
    expect(sendt.gap.krav[0]).toEqual({ tekst: "Windows", kategori: "oppfylt", belegg: ["Windows og Linux"] });
    expect(k.mock.skrivSoknadsbrev).not.toHaveBeenCalled();
    expect(logglinjer().at(-1)).toMatchObject({
      resultatdel: "brev",
      status: 200,
      inputTokens: 120,
      outputTokens: 80,
      feilkode: null,
    });
  });

  it("FR-24: egen CV i demomodus gir demo_krever_nokkel for brev uten kall til adapterne", async () => {
    const k = klienter(klientMed({ tekst: "Brev", byggerPaa: [] }));
    const svar = await generer(
      "brev",
      { cvTekst: EGEN_CV, annonse: ANNONSE_2, gap: { krav: [], nokkelord: [] } },
      DEMO_ENV,
      { klienter: k },
    );

    expect(svar).toEqual({ status: 403, json: { feil: { kode: "demo_krever_nokkel" } } });
    expect(k.mock.skrivSoknadsbrev).not.toHaveBeenCalled();
    expect(k.ekte.skrivSoknadsbrev).not.toHaveBeenCalled();
  });

  it("AD-5: demo: true med egen CV i ekte modus gir ugyldig_inndata for brev", async () => {
    const k = klienter(klientMed({ tekst: "Brev", byggerPaa: [] }));
    const svar = await generer(
      "brev",
      { cvTekst: EGEN_CV, annonse: ANNONSE_2, demo: true, gap: { krav: [], nokkelord: [] } },
      EKTE_ENV,
      { klienter: k },
    );

    expect(svar).toEqual({ status: 400, json: { feil: { kode: "ugyldig_inndata" } } });
    expect(k.mock.skrivSoknadsbrev).not.toHaveBeenCalled();
    expect(k.ekte.skrivSoknadsbrev).not.toHaveBeenCalled();
  });

  it("AD-9: brev som avvises før adapteren, bruker ikke rate-limiten, men et ekte brev gjør det", async () => {
    const env = { ...EKTE_ENV, GRENSE_PER_MINUTT: "1" };
    const ekte = klientMed({ tekst: "Brev", byggerPaa: [] });
    const k = klienter(ekte);
    const tomt = { krav: [], nokkelord: [] };
    const egenBrev = (body: object, e: Record<string, string> = env) =>
      generer("brev", { cvTekst: EGEN_CV, annonse: ANNONSE_2, ...body }, e, { klienter: k });

    // Uten gap, med ugyldig gap, med demo: true og i demomodus.
    expect((await egenBrev({})).status).toBe(400);
    expect((await egenBrev({ gap: "gap" })).status).toBe(400);
    expect((await egenBrev({ gap: tomt, demo: true })).status).toBe(400);
    expect((await egenBrev({ gap: tomt }, { GRENSE_PER_MINUTT: "1" })).status).toBe(403);
    // Demobrevet telles heller ikke.
    expect((await brev(await grunnlag(), env, k)).status).toBe(200);
    expect(ekte.skrivSoknadsbrev).not.toHaveBeenCalled();

    expect((await egenBrev({ gap: tomt })).status).toBe(200);
    expect(await egenBrev({ gap: tomt })).toEqual({
      status: 429,
      json: { feil: { kode: "grense_naadd" } },
    });
    expect(ekte.skrivSoknadsbrev).toHaveBeenCalledTimes(1);
  });

  it("NFR-9: kontrollertGrunnlag fjerner listetegn, beholder like belegg én gang og nedgraderer ikke", async () => {
    const gap = await grunnlag();
    const belegg = "Betjente kasse og tok imot kontanter og kortbetaling";
    gap.krav[2] = {
      ...gap.krav[2],
      kategori: "oppfylt",
      belegg: [`- ${belegg}`, belegg, `• ${belegg}  `, `  * ${belegg}`, "Talte opp kontanter etter kiosksalg på kampdager"],
    };
    // Et krav der alle beleggene er listetegn eller ikke står i CV-en, blir mangler.
    gap.krav[0] = { ...gap.krav[0], kategori: "oppfylt", belegg: ["- ", "• Fem år i bank"] };
    const k = klienter();

    expect((await brev(gap, DEMO_ENV, k)).status).toBe(200);

    const sendt = vi.mocked(k.mock.skrivSoknadsbrev).mock.calls[0][0].gap;
    expect(sendt.krav[2]).toEqual({
      tekst: gap.krav[2].tekst,
      kategori: "oppfylt",
      belegg: [belegg, "Talte opp kontanter etter kiosksalg på kampdager"],
    });
    expect(sendt.krav[0]).toMatchObject({ kategori: "mangler", belegg: [] });
  });

  it("NFR-9: et krav uten belegg endret fra mangler til oppfylt blir mangler før prompten bygges", async () => {
    const gap = await grunnlag();
    const afr = gap.krav.findIndex((krav) => krav.kategori === "mangler");
    gap.krav[afr] = { ...gap.krav[afr], kategori: "oppfylt" };
    // Et belegg som ikke står i CV-en, gir heller ikke dekning.
    gap.krav[0] = { ...gap.krav[0], kategori: "oppfylt", belegg: ["Fem år i bank"] };
    const k = klienter();

    const svar = await brev(gap, DEMO_ENV, k);

    expect(svar.status).toBe(200);
    const sendt = vi.mocked(k.mock.skrivSoknadsbrev).mock.calls[0][0].gap;
    expect(sendt.krav[afr]).toEqual({ ...gap.krav[afr], kategori: "mangler", belegg: [] });
    expect(sendt.krav[0]).toMatchObject({ kategori: "mangler", belegg: [] });
    expect(sendt.krav.filter((krav) => krav.kategori !== "mangler")).toHaveLength(4);
  });

  it("FR-18: grunnlaget har bare låste felter, og en kravIndeks utenfor kravene blir null", async () => {
    const gap = await grunnlag();
    gap.nokkelord[0] = { ...gap.nokkelord[0], kravIndeks: 99 };
    const k = klienter();

    await brev(gap, DEMO_ENV, k);

    const sendt = vi.mocked(k.mock.skrivSoknadsbrev).mock.calls[0][0];
    expect(Object.keys(sendt.gap.krav[0]).sort()).toEqual(["belegg", "kategori", "tekst"]);
    expect(sendt.gap.nokkelord[0].kravIndeks).toBeNull();
    expect(sendt.cvTekst).toBe(DEMO_CV);
  });

  it("FR-15: belegg i Bygger på som ikke står i CV-en, fjernes og telles", async () => {
    const k = klienter();
    k.mock.skrivSoknadsbrev = vi.fn(async () => ({
      svar: {
        tekst: "Brevet.",
        byggerPaa: [
          "- Betjente kasse og tok imot kontanter og kortbetaling",
          "Betjente kasse og tok imot kontanter og kortbetaling",
          "Fem år i Sparebanken Testvik",
          "og",
          "Talte opp kontanter etter kiosksalg på kampdager",
        ],
      },
      inputTokens: 0,
      outputTokens: 0,
    }));

    const svar = await brev(await grunnlag(), DEMO_ENV, k);

    expect(soknadsbrev.parse(svar.json)).toEqual({
      tekst: "Brevet.",
      byggerPaa: [
        "Betjente kasse og tok imot kontanter og kortbetaling",
        "Talte opp kontanter etter kiosksalg på kampdager",
      ],
      fjernetBelegg: 2,
    });
  });

  it.each([
    ["uten tekst", { byggerPaa: [] }],
    ["med tom tekst", { tekst: "", byggerPaa: [] }],
    ["med bare mellomrom", { tekst: "  \n\t ", byggerPaa: [] }],
    ["med 16 belegg", { tekst: "Brev", byggerPaa: Array(16).fill("Kasserer") }],
    ["med tekst over 6 000 tegn", { tekst: "a".repeat(6001), byggerPaa: [] }],
  ])("AD-4: brevsvar %s gir 502 ugyldig_svar", async (_navn, radt) => {
    const k = klienter();
    k.mock.skrivSoknadsbrev = vi.fn(async () => ({ svar: radt, inputTokens: 0, outputTokens: 0 }));

    const svar = await brev(await grunnlag(), DEMO_ENV, k);

    expect(svar).toEqual({ status: 502, json: { feil: { kode: "ugyldig_svar" } } });
  });

  it("AD-10, NFR-1: logglinjen for brev har bare metadata", async () => {
    await brev(await grunnlag());

    expect(logglinjer().at(-1)).toMatchObject({
      resultatdel: "brev",
      status: 200,
      feilkode: null,
    });
    const logget = logg.mock.calls.flat().join("\n");
    for (const tekst of ["Sparebanken", "Ditt navn", "kontanter"]) {
      expect(logget).not.toContain(tekst);
    }
  });

  it("AD-3: uten injiserte klienter går brevet for egen CV i ekte modus til den ekte adapteren", async () => {
    const svar = await generer(
      "brev",
      { cvTekst: EGEN_CV, annonse: ANNONSE_2, gap: { krav: [], nokkelord: [] } },
      EKTE_ENV,
    );

    // Adapteren når den stubbede fetch, som avviser kallet, så adapteren gir llm_feil og
    // ingen ekte nettverkskall gjøres.
    expect(nettverk).toHaveBeenCalledTimes(1);
    expect(String(nettverk.mock.calls[0]?.[0] ?? "")).toContain("mistral");
    expect(svar).toEqual({ status: 502, json: { feil: { kode: "llm_feil" } } });
  });
});

describe("generer for cv", () => {
  async function grunnlag(): Promise<GapGrunnlag> {
    const gap = gapAnalyse.parse(
      (await generer("gap", { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }, DEMO_ENV)).json,
    );
    return {
      krav: gap.krav.map(({ tekst, kategori, belegg }) => ({ tekst, kategori, belegg })),
      nokkelord: gap.nokkelord.map(({ tekst, kravIndeks }) => ({ tekst, kravIndeks })),
    };
  }

  function cv(gap: unknown, env: Record<string, string> = DEMO_ENV, k = klienter()) {
    return generer("cv", { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE, demo: true, gap }, env, {
      klienter: k,
    });
  }

  it.each([
    ["demomodus", DEMO_ENV],
    ["ekte modus", EKTE_ENV],
  ])("FR-16: demoeksempelet i %s gir de lagrede CV-forbedringene uten språkmodellen", async (_navn, env) => {
    const k = klienter();
    const svar = await cv(await grunnlag(), env, k);

    expect(svar.status).toBe(200);
    expect(cvForbedringer.parse(svar.json)).toEqual({
      forslag: cvJson.forslag,
      fjernetForslag: 0,
    });
    expect(k.mock.foreslaCvForbedringer).toHaveBeenCalledTimes(1);
    expect(k.ekte.foreslaCvForbedringer).not.toHaveBeenCalled();
    expect(nettverk).not.toHaveBeenCalled();
  });

  it("AD-5: cv uten gap gir 400 ugyldig_inndata før adapteren", async () => {
    const k = klienter();
    const svar = await generer("cv", { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }, DEMO_ENV, {
      klienter: k,
    });

    expect(svar).toEqual({ status: 400, json: { feil: { kode: "ugyldig_inndata" } } });
    expect(k.mock.foreslaCvForbedringer).not.toHaveBeenCalled();
  });

  it("FR-16, AD-9: egen CV gir 400 ugyldig_inndata i begge modi uten å bruke rate-limiten", async () => {
    const env = { ...EKTE_ENV, GRENSE_PER_MINUTT: "1" };
    const ekte = klientMed({ forslag: [] });
    const k = klienter(ekte);
    const tomt = { krav: [], nokkelord: [] };

    for (const e of [env, env, { GRENSE_PER_MINUTT: "1" }]) {
      const svar = await generer("cv", { cvTekst: EGEN_CV, annonse: ANNONSE_2, gap: tomt }, e, {
        klienter: k,
      });
      expect(svar).toEqual({ status: 400, json: { feil: { kode: "ugyldig_inndata" } } });
    }
    expect(ekte.foreslaCvForbedringer).not.toHaveBeenCalled();
    expect(k.mock.foreslaCvForbedringer).not.toHaveBeenCalled();

    // Plassen i rate-limiten er urørt, så en ekte gap-analyse går gjennom.
    const gap = await generer("gap", { cvTekst: EGEN_CV, annonse: ANNONSE_2 }, env, {
      klienter: k,
    });
    expect(gap.status).not.toBe(429);
    expect(ekte.analyseGap).toHaveBeenCalledTimes(1);
  });

  it("NFR-9: grunnlaget kontrolleres med kontrollerKrav før adapteren", async () => {
    const gap = await grunnlag();
    gap.krav[0] = { ...gap.krav[0], kategori: "oppfylt", belegg: ["Fem år i bank"] };
    const k = klienter();

    expect((await cv(gap, DEMO_ENV, k)).status).toBe(200);

    const sendt = vi.mocked(k.mock.foreslaCvForbedringer).mock.calls[0][0];
    expect(sendt.gap.krav[0]).toMatchObject({ kategori: "mangler", belegg: [] });
    expect(sendt.cvTekst).toBe(DEMO_CV);
  });

  it("FR-16, AD-14: forslag der Gjelder ikke står i CV-en, fjernes og telles og returneres aldri", async () => {
    const k = klienter();
    const forslag = (gjelder: string) => ({ gjelder, forslag: "Forslag", hvorfor: "Hvorfor" });
    k.mock.foreslaCvForbedringer = vi.fn(async () => ({
      svar: {
        forslag: [
          forslag("- Betjente kasse og tok imot kontanter og kortbetaling"),
          forslag("Fem år i Sparebanken Testvik"),
          forslag("og"),
          forslag("Talte opp kontanter etter kiosksalg på kampdager"),
        ],
      },
      inputTokens: 0,
      outputTokens: 0,
    }));

    const svar = await cv(await grunnlag(), DEMO_ENV, k);

    expect(cvForbedringer.parse(svar.json)).toEqual({
      forslag: [
        forslag("Betjente kasse og tok imot kontanter og kortbetaling"),
        forslag("Talte opp kontanter etter kiosksalg på kampdager"),
      ],
      fjernetForslag: 2,
    });
    expect(JSON.stringify(svar.json)).not.toContain("Fem år");
  });

  it("FR-16: helt like forslag står én gang og telles ikke i fjernetForslag", async () => {
    const k = klienter();
    const forslag = {
      gjelder: "Betjente kasse og tok imot kontanter og kortbetaling",
      forslag: "Forslag",
      hvorfor: "Hvorfor",
    };
    const annet = { ...forslag, hvorfor: "Annen begrunnelse" };
    k.mock.foreslaCvForbedringer = vi.fn(async () => ({
      svar: { forslag: [forslag, forslag, annet, { ...forslag, gjelder: "Fem år i bank" }] },
      inputTokens: 0,
      outputTokens: 0,
    }));

    const svar = await cv(await grunnlag(), DEMO_ENV, k);

    expect(cvForbedringer.parse(svar.json)).toEqual({
      forslag: [forslag, annet],
      fjernetForslag: 1,
    });
  });

  const gyldig = {
    gjelder: "Betjente kasse og tok imot kontanter og kortbetaling",
    forslag: "Forslag",
    hvorfor: "Hvorfor",
  };

  it.each([
    ["uten forslag-listen", {}],
    ["med 11 forslag", { forslag: Array(11).fill(gyldig) }],
    ["med tomt forslag", { forslag: [{ ...gyldig, forslag: "  " }] }],
    ["uten hvorfor", { forslag: [{ gjelder: gyldig.gjelder, forslag: "Forslag" }] }],
    ["med Gjelder over 500 tegn", { forslag: [{ ...gyldig, gjelder: "a".repeat(501) }] }],
    ["med forslag over 1 000 tegn", { forslag: [{ ...gyldig, forslag: "a".repeat(1001) }] }],
    ["med hvorfor over 500 tegn", { forslag: [{ ...gyldig, hvorfor: "a".repeat(501) }] }],
  ])("AD-4: cv-svar %s gir 502 ugyldig_svar", async (_navn, radt) => {
    const k = klienter();
    k.mock.foreslaCvForbedringer = vi.fn(async () => ({ svar: radt, inputTokens: 0, outputTokens: 0 }));

    const svar = await cv(await grunnlag(), DEMO_ENV, k);

    expect(svar).toEqual({ status: 502, json: { feil: { kode: "ugyldig_svar" } } });
  });

  it("AD-10, NFR-1: logglinjen for cv har bare metadata", async () => {
    await cv(await grunnlag());

    expect(logglinjer().at(-1)).toMatchObject({ resultatdel: "cv", status: 200, feilkode: null });
    const logget = logg.mock.calls.flat().join("\n");
    for (const tekst of ["kontanter", "Forslag", "Molde"]) {
      expect(logget).not.toContain(tekst);
    }
  });
});

describe("generer for ats", () => {
  async function grunnlag(): Promise<GapGrunnlag> {
    const gap = gapAnalyse.parse(
      (await generer("gap", { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }, DEMO_ENV)).json,
    );
    return {
      krav: gap.krav.map(({ tekst, kategori, belegg }) => ({ tekst, kategori, belegg })),
      nokkelord: gap.nokkelord.map(({ tekst, kravIndeks }) => ({ tekst, kravIndeks })),
    };
  }

  function ats(gap: unknown, env: Record<string, string> = DEMO_ENV, k = klienter()) {
    return generer("ats", { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE, demo: true, gap }, env, {
      klienter: k,
    });
  }

  type Radt = {
    type: "overskrift" | "linje" | "nokkelord";
    gjelder: string;
    nokkelord: string | null;
    forslag: string;
    hvorfor: string;
  };

  function medSvar(forslag: Radt[]) {
    const k = klienter();
    k.mock.foreslaAts = vi.fn(async () => ({ svar: { forslag }, inputTokens: 0, outputTokens: 0 }));
    return k;
  }

  const linje = (gjelder: string, nokkelord: string | null = null): Radt => ({
    type: "linje",
    gjelder,
    nokkelord,
    forslag: "Forslag",
    hvorfor: "Hvorfor",
  });
  const ord = (nokkelord: string | null): Radt => ({
    type: "nokkelord",
    gjelder: "",
    nokkelord,
    forslag: "Forslag",
    hvorfor: "Hvorfor",
  });
  const LINJE = "Betjente kasse og tok imot kontanter og kortbetaling";

  it.each([
    ["demomodus", DEMO_ENV],
    ["ekte modus", EKTE_ENV],
  ])("FR-17: demoeksempelet i %s gir de lagrede ATS-forslagene uten språkmodellen", async (_navn, env) => {
    const k = klienter();
    const svar = await ats(await grunnlag(), env, k);

    expect(svar.status).toBe(200);
    expect(atsForslagListe.parse(svar.json)).toEqual({
      forslag: atsJson.forslag,
      fjernetForslag: 0,
    });
    expect(k.mock.foreslaAts).toHaveBeenCalledTimes(1);
    expect(k.ekte.foreslaAts).not.toHaveBeenCalled();
    expect(nettverk).not.toHaveBeenCalled();
  });

  it("AD-5: ats uten gap gir 400 ugyldig_inndata før adapteren", async () => {
    const k = klienter();
    const svar = await generer("ats", { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }, DEMO_ENV, {
      klienter: k,
    });

    expect(svar).toEqual({ status: 400, json: { feil: { kode: "ugyldig_inndata" } } });
    expect(k.mock.foreslaAts).not.toHaveBeenCalled();
  });

  it("FR-17, AD-9: egen CV gir 400 ugyldig_inndata i begge modi uten å bruke rate-limiten", async () => {
    const env = { ...EKTE_ENV, GRENSE_PER_MINUTT: "1" };
    const ekte = klientMed({ forslag: [] });
    const k = klienter(ekte);
    const tomt = { krav: [], nokkelord: [] };

    for (const e of [env, env, { GRENSE_PER_MINUTT: "1" }]) {
      const svar = await generer("ats", { cvTekst: EGEN_CV, annonse: ANNONSE_2, gap: tomt }, e, {
        klienter: k,
      });
      expect(svar).toEqual({ status: 400, json: { feil: { kode: "ugyldig_inndata" } } });
    }
    expect(ekte.foreslaAts).not.toHaveBeenCalled();
    expect(k.mock.foreslaAts).not.toHaveBeenCalled();

    const gap = await generer("gap", { cvTekst: EGEN_CV, annonse: ANNONSE_2 }, env, {
      klienter: k,
    });
    expect(gap.status).not.toBe(429);
    expect(ekte.analyseGap).toHaveBeenCalledTimes(1);
  });

  it("NFR-9: grunnlaget kontrolleres med kontrollerKrav før adapteren", async () => {
    const gap = await grunnlag();
    gap.krav[0] = { ...gap.krav[0], kategori: "oppfylt", belegg: ["Fem år i bank"] };
    const k = klienter();

    expect((await ats(gap, DEMO_ENV, k)).status).toBe(200);

    const sendt = vi.mocked(k.mock.foreslaAts).mock.calls[0][0];
    expect(sendt.gap.krav[0]).toMatchObject({ kategori: "mangler", belegg: [] });
  });

  it("FR-17: et nøkkelord som ikke er funnet og er knyttet til et krav som mangler, fjernes og telles", async () => {
    // «AFR» er knyttet til kravet om autorisasjon, som mangler.
    const gap = await grunnlag();
    const afr = gap.krav.findIndex((k) => k.tekst.includes("AFR"));
    expect(gap.krav[afr].kategori).toBe("mangler");
    gap.nokkelord.push({ tekst: "AFR", kravIndeks: afr });
    const svar = await ats(gap, DEMO_ENV, medSvar([ord("AFR"), linje(LINJE, "AFR")]));

    expect(atsForslagListe.parse(svar.json)).toEqual({ forslag: [], fjernetForslag: 2 });
    expect(JSON.stringify(svar.json)).not.toContain("AFR");
  });

  it("FR-17: et nøkkelord fra grunnlaget uten dekning i forslagsteksten fjerner forslaget, også med nokkelord null", async () => {
    const gap = await grunnlag();
    const afr = gap.krav.findIndex((k) => k.tekst.includes("AFR"));
    gap.nokkelord.push({ tekst: "AFR", kravIndeks: afr }, { tekst: "Tripletex", kravIndeks: null });
    const medTekst = (forslag: string) => ({ ...linje(LINJE), forslag });
    const dekket = medTekst("Skriv at du er kundeorientert i dette punktet.");
    const svar = await ats(
      gap,
      DEMO_ENV,
      medSvar([
        medTekst("Legg til «AFR-sertifisert» i punktet."),
        medTekst("Nevn at kassen var koblet til Tripletex."),
        dekket,
      ]),
    );

    expect(atsForslagListe.parse(svar.json)).toEqual({ forslag: [dekket], fjernetForslag: 2 });
    expect(JSON.stringify(svar.json)).not.toContain("Tripletex");
  });

  it("FR-17: et nøkkelord som ikke er funnet og har kravIndeks null, fjernes og telles", async () => {
    const gap = await grunnlag();
    gap.nokkelord.push({ tekst: "chat", kravIndeks: null });
    const svar = await ats(gap, DEMO_ENV, medSvar([ord("chat")]));

    expect(atsForslagListe.parse(svar.json)).toEqual({ forslag: [], fjernetForslag: 1 });
  });

  it("FR-17: et nøkkelord som ikke er funnet og er knyttet til et oppfylt eller delvis krav, beholdes", async () => {
    const svar = await ats(
      await grunnlag(),
      DEMO_ENV,
      medSvar([ord("kundeorientert"), linje(LINJE, "digitale ferdigheter")]),
    );

    expect(atsForslagListe.parse(svar.json)).toEqual({
      forslag: [
        { ...ord("kundeorientert"), gjelder: "kundeorientert" },
        linje(LINJE, "digitale ferdigheter"),
      ],
      fjernetForslag: 0,
    });
  });

  it("FR-17: et nøkkelord som står i CV-en, beholdes uansett kravIndeks", async () => {
    // «økonomi» står i CV-en. «Excel» står i CV-en, men ikke i grunnlaget.
    const gap = await grunnlag();
    gap.nokkelord.push({ tekst: "Excel", kravIndeks: null });
    const svar = await ats(gap, DEMO_ENV, medSvar([ord("økonomi"), ord("Excel")]));

    expect(atsForslagListe.parse(svar.json)).toMatchObject({ fjernetForslag: 0 });
    expect(atsForslagListe.parse(svar.json).forslag.map((f) => f.gjelder)).toEqual([
      "økonomi",
      "Excel",
    ]);
  });

  it("FR-17: et krav som kontrollerKrav nedgraderer, gir ikke nøkkelordet sitt dekning", async () => {
    const gap = await grunnlag();
    // «kundeorientert» er knyttet til krav 0, som her får et belegg som ikke står i CV-en.
    gap.krav[0] = { ...gap.krav[0], kategori: "oppfylt", belegg: ["Fem år i bank"] };
    const svar = await ats(gap, DEMO_ENV, medSvar([ord("kundeorientert")]));

    expect(atsForslagListe.parse(svar.json)).toEqual({ forslag: [], fjernetForslag: 1 });
  });

  it("FR-17, AD-14: en overskrift eller linje som ikke står i CV-en, fjernes og telles", async () => {
    const svar = await ats(
      await grunnlag(),
      DEMO_ENV,
      medSvar([
        { ...linje("JOBBER"), type: "overskrift" },
        { ...linje("ARBEIDSERFARING"), type: "overskrift" },
        linje("- " + LINJE),
        linje("Fem år i Sparebanken Testvik"),
      ]),
    );

    expect(atsForslagListe.parse(svar.json)).toEqual({
      forslag: [{ ...linje("ARBEIDSERFARING"), type: "overskrift" }, linje(LINJE)],
      fjernetForslag: 2,
    });
    expect(JSON.stringify(svar.json)).not.toContain("Fem år");
  });

  it("FR-17: et nøkkelordforslag uten nøkkelord fjernes og telles", async () => {
    const svar = await ats(await grunnlag(), DEMO_ENV, medSvar([ord(null), linje(LINJE)]));

    expect(atsForslagListe.parse(svar.json)).toEqual({ forslag: [linje(LINJE)], fjernetForslag: 1 });
  });

  it("FR-17: helt like forslag står én gang og telles ikke i fjernetForslag", async () => {
    const annet = { ...linje(LINJE), hvorfor: "Annen begrunnelse" };
    const svar = await ats(
      await grunnlag(),
      DEMO_ENV,
      medSvar([linje(LINJE), linje(LINJE), annet, linje("Fem år i bank")]),
    );

    expect(atsForslagListe.parse(svar.json)).toEqual({
      forslag: [linje(LINJE), annet],
      fjernetForslag: 1,
    });
  });

  it.each([
    ["uten forslag-listen", {}],
    ["med 11 forslag", { forslag: Array(11).fill(linje(LINJE)) }],
    ["med ukjent type", { forslag: [{ ...linje(LINJE), type: "format" }] }],
    ["uten nokkelord-feltet", { forslag: [{ type: "linje", gjelder: LINJE, forslag: "F", hvorfor: "H" }] }],
    ["med tomt forslag", { forslag: [{ ...linje(LINJE), forslag: "  " }] }],
    ["med Gjelder over 500 tegn", { forslag: [linje("a".repeat(501))] }],
    ["med hvorfor over 500 tegn", { forslag: [{ ...linje(LINJE), hvorfor: "a".repeat(501) }] }],
  ])("AD-4: ats-svar %s gir 502 ugyldig_svar", async (_navn, radt) => {
    const k = klienter();
    k.mock.foreslaAts = vi.fn(async () => ({ svar: radt, inputTokens: 0, outputTokens: 0 }));

    const svar = await ats(await grunnlag(), DEMO_ENV, k);

    expect(svar).toEqual({ status: 502, json: { feil: { kode: "ugyldig_svar" } } });
  });

  it("AD-10, NFR-1: logglinjen for ats har bare metadata", async () => {
    await ats(await grunnlag());

    expect(logglinjer().at(-1)).toMatchObject({ resultatdel: "ats", status: 200, feilkode: null });
    const logget = logg.mock.calls.flat().join("\n");
    for (const tekst of ["kontanter", "Forslag", "Molde", "kundeorientert"]) {
      expect(logget).not.toContain(tekst);
    }
  });
});

describe("sperren for egen CV for brevet (retro epic 3–4, F1)", () => {
  const TOMT: GapGrunnlag = { krav: [], nokkelord: [] };
  const BREV = { tekst: "[Ditt navn]\n\nBrevet.", byggerPaa: [] };

  function egetBrev(env: Record<string, string>, valg: Parameters<typeof generer>[3] = {}) {
    return generer("brev", { cvTekst: EGEN_CV, annonse: ANNONSE_2, gap: TOMT }, env, valg);
  }

  it("FR-14, AD-9: flagget av gir 400 ugyldig_inndata i begge modi uten kall og uten å bruke rate-limiten", async () => {
    const env = { ...EKTE_ENV, GRENSE_PER_MINUTT: "1" };
    const ekte = klientMed(BREV);
    const k = klienter(ekte);

    // To ganger i ekte modus (grensen er 1, så det andre kallet ville gitt 429 hvis det første
    // hadde brukt plassen), og én gang i demomodus, der sperren kommer før demo_krever_nokkel.
    for (const e of [env, env, { GRENSE_PER_MINUTT: "1" }]) {
      expect(await egetBrev(e, { klienter: k })).toEqual({
        status: 400,
        json: { feil: { kode: "ugyldig_inndata" } },
      });
    }
    expect(ekte.skrivSoknadsbrev).not.toHaveBeenCalled();
    expect(k.mock.skrivSoknadsbrev).not.toHaveBeenCalled();
    // Plassen i rate-limiten er urørt, så en ekte gap-analyse når adapteren.
    const gap = await generer("gap", { cvTekst: EGEN_CV, annonse: ANNONSE_2 }, env, { klienter: k });
    expect(gap.status).not.toBe(429);
    expect(ekte.analyseGap).toHaveBeenCalledTimes(1);
  });

  it("FR-24: flagget av slipper fortsatt demoeksempelet gjennom til demobrevet", async () => {
    const k = klienter();
    const gap = gapAnalyse.parse(
      (await generer("gap", { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }, DEMO_ENV)).json,
    );
    const svar = await generer(
      "brev",
      {
        cvTekst: DEMO_CV,
        annonse: DEMO_ANNONSE,
        demo: true,
        gap: {
          krav: gap.krav.map(({ tekst, kategori, belegg }) => ({ tekst, kategori, belegg })),
          nokkelord: gap.nokkelord.map(({ tekst, kravIndeks }) => ({ tekst, kravIndeks })),
        },
      },
      DEMO_ENV,
      { klienter: k },
    );

    expect(svar.status).toBe(200);
    expect(soknadsbrev.parse(svar.json).tekst).toBe(brevJson.tekst);
    expect(k.mock.skrivSoknadsbrev).toHaveBeenCalledTimes(1);
  });

  it("FR-14, AD-9: egenCvFor: [\"brev\"] slipper egen CV gjennom til den ekte adapteren med flagget av (testsettet)", async () => {
    const ekte = klientMed(BREV);
    const k = klienter(ekte);

    const svar = await egetBrev(EKTE_ENV, { klienter: k, egenCvFor: ["brev"] });

    expect(svar.status).toBe(200);
    expect(ekte.skrivSoknadsbrev).toHaveBeenCalledTimes(1);
    expect(k.mock.skrivSoknadsbrev).not.toHaveBeenCalled();
  });

  it("FR-14: egenCvFor for cv og ats slipper ikke brevet gjennom", async () => {
    const ekte = klientMed(BREV);
    const k = klienter(ekte);

    expect(await egetBrev(EKTE_ENV, { klienter: k, egenCvFor: ["cv", "ats"] })).toEqual({
      status: 400,
      json: { feil: { kode: "ugyldig_inndata" } },
    });
    expect(ekte.skrivSoknadsbrev).not.toHaveBeenCalled();
  });
});

describe("sperren for egen CV per forslagsdel (del B av story 4.1)", () => {
  const TOMT: GapGrunnlag = { krav: [], nokkelord: [] };
  const LINJE = "Hjalp førsteårsstudenter med oppgaver i introduksjonsfaget i programmering";
  const forslag = (gjelder: string) => ({ gjelder, forslag: "Forslag", hvorfor: "Hvorfor" });
  const GYLDIG = { forslag: [forslag(`- ${LINJE}`), forslag("Fem år i Sparebanken Testvik")] };

  function egen(
    del: "cv" | "ats",
    env: Record<string, string>,
    valg: Parameters<typeof generer>[3] = {},
  ) {
    return generer(del, { cvTekst: EGEN_CV, annonse: ANNONSE_2, gap: TOMT }, env, valg);
  }

  it("FR-16, AD-9: flagget av gir 400 ugyldig_inndata før rate-limit (matrisen, rad 1)", async () => {
    const env = { ...EKTE_ENV, GRENSE_PER_MINUTT: "1" };
    const ekte = klientMed(GYLDIG);
    const k = klienter(ekte);

    expect(await egen("cv", env, { klienter: k })).toEqual({
      status: 400,
      json: { feil: { kode: "ugyldig_inndata" } },
    });
    expect(ekte.foreslaCvForbedringer).not.toHaveBeenCalled();
    // Plassen i rate-limiten er urørt, så en ekte gap-analyse når adapteren.
    const gap = await generer("gap", { cvTekst: EGEN_CV, annonse: ANNONSE_2 }, env, { klienter: k });
    expect(gap.status).not.toBe(429);
    expect(ekte.analyseGap).toHaveBeenCalledTimes(1);
  });

  it("FR-16, AD-9, AD-14: flagget på gir den ekte adapteren, teller rate-limiten og kontrollerer «Gjelder» (rad 2)", async () => {
    flagg.CV_FOR_EGEN_CV = true;
    const env = { ...EKTE_ENV, GRENSE_PER_MINUTT: "1" };
    const ekte = klientMed(GYLDIG);
    const k = klienter(ekte);

    const svar = await egen("cv", env, { klienter: k });

    expect(svar.status).toBe(200);
    expect(cvForbedringer.parse(svar.json)).toEqual({ forslag: [forslag(LINJE)], fjernetForslag: 1 });
    expect(ekte.foreslaCvForbedringer).toHaveBeenCalledTimes(1);
    expect(k.mock.foreslaCvForbedringer).not.toHaveBeenCalled();
    // Den kanoniske CV-teksten og det kontrollerte grunnlaget går til adapteren.
    const sendt = vi.mocked(ekte.foreslaCvForbedringer).mock.calls[0][0];
    expect(sendt.cvTekst).toBe(EGEN_CV);
    expect(sendt.gap).toEqual(TOMT);
    // Kallet tok plassen i rate-limiten.
    expect(await egen("cv", env, { klienter: k })).toEqual({
      status: 429,
      json: { feil: { kode: "grense_naadd" } },
    });
    expect(ekte.foreslaCvForbedringer).toHaveBeenCalledTimes(1);
  });

  it("FR-24: flagget på i demomodus gir demo_krever_nokkel, og demo: true gir ugyldig_inndata", async () => {
    flagg.CV_FOR_EGEN_CV = true;
    const k = klienter();

    expect((await egen("cv", DEMO_ENV, { klienter: k })).json).toEqual({
      feil: { kode: "demo_krever_nokkel" },
    });
    const demo = await generer(
      "cv",
      { cvTekst: EGEN_CV, annonse: ANNONSE_2, gap: TOMT, demo: true },
      EKTE_ENV,
      { klienter: k },
    );
    expect(demo.json).toEqual({ feil: { kode: "ugyldig_inndata" } });
  });

  it("FR-16: egenCvFor: [\"cv\"] slipper egen CV gjennom for cv med flagget av, som i testsettet (rad 3)", async () => {
    const ekte = klientMed(GYLDIG);

    const svar = await egen("cv", EKTE_ENV, { klienter: klienter(ekte), egenCvFor: ["cv"] });

    expect(svar.status).toBe(200);
    expect(ekte.foreslaCvForbedringer).toHaveBeenCalledTimes(1);
  });

  it("FR-17: ATS med egen CV gir ugyldig_inndata med flagget for CV på og med overstyringen for cv", async () => {
    flagg.CV_FOR_EGEN_CV = true;
    const ekte = klientMed({ forslag: [] });
    const k = klienter(ekte);

    for (const valg of [{ klienter: k }, { klienter: k, egenCvFor: ["cv"] as const }]) {
      expect(await egen("ats", EKTE_ENV, valg)).toEqual({
        status: 400,
        json: { feil: { kode: "ugyldig_inndata" } },
      });
    }
    expect(ekte.foreslaAts).not.toHaveBeenCalled();
  });

  // Del B av story 4.2: testsettet med `--del ats` overstyrer sperren bare for ats.
  const ATS_GYLDIG = {
    forslag: [
      {
        type: "linje" as const,
        gjelder: `- ${LINJE}`,
        nokkelord: null,
        forslag: "Forslag",
        hvorfor: "Hvorfor",
      },
      {
        type: "overskrift" as const,
        gjelder: "Fem år i Sparebanken Testvik",
        nokkelord: null,
        forslag: "Forslag",
        hvorfor: "Hvorfor",
      },
    ],
  };

  it("FR-17, AD-9, AD-14: egenCvFor: [\"ats\"] slipper egen CV gjennom for ats med flagget av, til den ekte adapteren, med kontroll og rate-limit (testsettet)", async () => {
    const env = { ...EKTE_ENV, GRENSE_PER_MINUTT: "1" };
    const ekte = klientMed(ATS_GYLDIG);
    const k = klienter(ekte);

    const svar = await egen("ats", env, { klienter: k, egenCvFor: ["ats"] });

    expect(svar.status).toBe(200);
    expect(atsForslagListe.parse(svar.json)).toEqual({
      forslag: [{ ...ATS_GYLDIG.forslag[0], gjelder: LINJE }],
      fjernetForslag: 1,
    });
    expect(ekte.foreslaAts).toHaveBeenCalledTimes(1);
    expect(k.mock.foreslaAts).not.toHaveBeenCalled();
    const sendt = vi.mocked(ekte.foreslaAts).mock.calls[0][0];
    expect(sendt.cvTekst).toBe(EGEN_CV);
    expect(sendt.gap).toEqual(TOMT);
    // Kallet tok plassen i rate-limiten.
    expect(await egen("ats", env, { klienter: k, egenCvFor: ["ats"] })).toEqual({
      status: 429,
      json: { feil: { kode: "grense_naadd" } },
    });
    expect(ekte.foreslaAts).toHaveBeenCalledTimes(1);
  });

  it("FR-16, AD-9: egenCvFor: [\"ats\"] slipper ikke egen CV gjennom for cv, og rate-limiten er urørt", async () => {
    const env = { ...EKTE_ENV, GRENSE_PER_MINUTT: "1" };
    const ekte = klientMed(GYLDIG);
    const k = klienter(ekte);

    expect(await egen("cv", env, { klienter: k, egenCvFor: ["ats"] })).toEqual({
      status: 400,
      json: { feil: { kode: "ugyldig_inndata" } },
    });
    expect(ekte.foreslaCvForbedringer).not.toHaveBeenCalled();
    const gap = await generer("gap", { cvTekst: EGEN_CV, annonse: ANNONSE_2 }, env, { klienter: k });
    expect(gap.status).not.toBe(429);
    expect(ekte.analyseGap).toHaveBeenCalledTimes(1);
  });

  it("FR-24, FR-26: egenCvFor med ats i demomodus gir demo_krever_nokkel, og demo: true gir ugyldig_inndata", async () => {
    const ekte = klientMed(ATS_GYLDIG);
    const k = klienter(ekte);

    expect((await egen("ats", DEMO_ENV, { klienter: k, egenCvFor: ["ats"] })).json).toEqual({
      feil: { kode: "demo_krever_nokkel" },
    });
    const demo = await generer(
      "ats",
      { cvTekst: EGEN_CV, annonse: ANNONSE_2, gap: TOMT, demo: true },
      EKTE_ENV,
      { klienter: k, egenCvFor: ["ats"] },
    );
    expect(demo.json).toEqual({ feil: { kode: "ugyldig_inndata" } });
    expect(ekte.foreslaAts).not.toHaveBeenCalled();
  });

  it("FR-17, AD-9: ATS for egen CV med flagget av og uten overstyring gir 400 ugyldig_inndata før rate-limit (produksjonen)", async () => {
    const env = { ...EKTE_ENV, GRENSE_PER_MINUTT: "1" };
    const ekte = klientMed(ATS_GYLDIG);
    const k = klienter(ekte);

    expect(await egen("ats", env, { klienter: k })).toEqual({
      status: 400,
      json: { feil: { kode: "ugyldig_inndata" } },
    });
    expect(ekte.foreslaAts).not.toHaveBeenCalled();
    const gap = await generer("gap", { cvTekst: EGEN_CV, annonse: ANNONSE_2 }, env, { klienter: k });
    expect(gap.status).not.toBe(429);
  });

  it("FR-24, FR-26: egenCvFor med cv i demomodus gir demo_krever_nokkel, og demo: true gir ugyldig_inndata", async () => {
    const ekte = klientMed(GYLDIG);
    const k = klienter(ekte);

    expect((await egen("cv", DEMO_ENV, { klienter: k, egenCvFor: ["cv"] })).json).toEqual({
      feil: { kode: "demo_krever_nokkel" },
    });
    const demo = await generer(
      "cv",
      { cvTekst: EGEN_CV, annonse: ANNONSE_2, gap: TOMT, demo: true },
      EKTE_ENV,
      { klienter: k, egenCvFor: ["cv"] },
    );
    expect(demo.json).toEqual({ feil: { kode: "ugyldig_inndata" } });
    expect(ekte.foreslaCvForbedringer).not.toHaveBeenCalled();
  });

  it("AD-9: et kall som slipper gjennom med egenCvFor, teller i rate-limiten", async () => {
    const env = { ...EKTE_ENV, GRENSE_PER_MINUTT: "1" };
    const ekte = klientMed(GYLDIG);
    const k = klienter(ekte);

    expect((await egen("cv", env, { klienter: k, egenCvFor: ["cv"] })).status).toBe(200);
    expect(await egen("cv", env, { klienter: k, egenCvFor: ["cv"] })).toEqual({
      status: 429,
      json: { feil: { kode: "grense_naadd" } },
    });
    expect(ekte.foreslaCvForbedringer).toHaveBeenCalledTimes(1);
  });

  it("FR-17: sperren er per del, så ATS-flagget alene slipper ikke CV gjennom", async () => {
    flagg.ATS_FOR_EGEN_CV = true;
    const ekte = klientMed(GYLDIG);

    expect((await egen("cv", EKTE_ENV, { klienter: klienter(ekte) })).json).toEqual({
      feil: { kode: "ugyldig_inndata" },
    });
    expect(ekte.foreslaCvForbedringer).not.toHaveBeenCalled();
  });

  it("FR-26: demoeksempelet går til mocken i begge modi, uansett flagg (rad 5)", async () => {
    for (const env of [DEMO_ENV, EKTE_ENV]) {
      const k = klienter();
      const svar = await generer(
        "cv",
        { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE, demo: true, gap: TOMT },
        env,
        { klienter: k },
      );
      expect(cvForbedringer.parse(svar.json).forslag).toEqual(cvJson.forslag);
      expect(k.mock.foreslaCvForbedringer).toHaveBeenCalledTimes(1);
      expect(k.ekte.foreslaCvForbedringer).not.toHaveBeenCalled();
    }
  });

  it("FR-26: demoeksempelet for ats går til mocken i begge modi, også med overstyringen for ats", async () => {
    for (const env of [DEMO_ENV, EKTE_ENV]) {
      const k = klienter();
      const svar = await generer(
        "ats",
        { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE, demo: true, gap: TOMT },
        env,
        { klienter: k, egenCvFor: ["ats"] },
      );
      expect(svar.status).toBe(200);
      expect(k.mock.foreslaAts).toHaveBeenCalledTimes(1);
      expect(k.ekte.foreslaAts).not.toHaveBeenCalled();
    }
  });
});
