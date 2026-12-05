import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { GapAnalyse } from "@/lib/kontrakt/gap";
import atsJson from "@/lib/llm/demo-svar/ats.json";
import brevJson from "@/lib/llm/demo-svar/brev.json";
import cvJson from "@/lib/llm/demo-svar/cv.json";
import { type BrevInndata, type GapInndata, lagEkteKlient, type LlmKlient } from "@/lib/llm/klient";
import { mockKlient } from "@/lib/llm/mock";
import { lagGapGrunnlag } from "@/lib/okt/brev";
import { generer } from "@/lib/pipeline/generer";
import { nullstill } from "@/lib/pipeline/grense";

import {
  genererEnv,
  kjentePar,
  kjorTestsett,
  kombinerKlienter,
  lesGit,
  main,
  RAPPORTMAPPE,
  rapportNavn,
  skrivNyRapport,
} from "../kjor-testsett";
import type { Valg } from "./argumenter";

// Testene for gap skriver ikke brev. Et kall til brevet er en feil.
const ikkeBrev = async (): Promise<never> => {
  throw new Error("Brevet skal ikke skrives med --del gap.");
};

// Testene for gap og brev lager ikke CV-forbedringer.
const ikkeCv = async (): Promise<never> => {
  throw new Error("CV-forbedringene skal bare lages med --del cv.");
};

// Testene for gap, brev og cv lager ikke ATS-forslag.
const ikkeAts = async (): Promise<never> => {
  throw new Error("ATS-forslagene skal bare lages med --del ats.");
};

// Pipelinen er den ekte, men kallene kan leses (overstyringen for egen CV).
// Flaggene for egen CV er av, som i produksjonen, så testene viser at det er overstyringen
// `egenCvFor` som slipper egen CV gjennom (også når et flagg slås på senere, story 5.4).
vi.mock("@/lib/kontrakt/egenCvFlagg", () => ({
  BREV_FOR_EGEN_CV: false,
  CV_FOR_EGEN_CV: false,
  ATS_FOR_EGEN_CV: false,
}));

vi.mock("@/lib/pipeline/generer", async (original) => {
  const ekte = await original<typeof import("@/lib/pipeline/generer")>();
  return { ...ekte, generer: vi.fn(ekte.generer) };
});

// main får en falsk ekte klient, så ingen test når leverandøren.
vi.mock("@/lib/llm/klient", async (original) => ({
  ...(await original<typeof import("@/lib/llm/klient")>()),
  lagEkteKlient: vi.fn(),
}));

const VALG: Valg = {
  leverandor: "openai",
  modell: "gpt-5-mini",
  ganger: 3,
  par: null,
  mock: false,
  prisInn: 2,
  prisUt: 10,
  del: "gap",
};

const GIT = () => ({ commit: "c".repeat(40), endringer: false });
const ANNONSE_3 = readFileSync("testdata/par-3-regnskap/annonse.txt", "utf8");

// Ingen test når nettet.
const nettverk = vi.fn<typeof fetch>(async () => {
  throw new TypeError("fetch failed");
});

beforeEach(() => {
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.stubGlobal("fetch", nettverk);
  nullstill();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  nettverk.mockClear();
});

// En falsk klient: demosvaret med 1000 inn og 400 ut. Par 3 kaster på andre kall.
function falskKlient() {
  const kall: GapInndata[] = [];
  let par3 = 0;
  const klient: LlmKlient = {
    skrivSoknadsbrev: ikkeBrev,
    foreslaCvForbedringer: ikkeCv,
    foreslaAts: ikkeAts,
    analyseGap: vi.fn(async (inndata: GapInndata) => {
      kall.push(inndata);
      if (inndata.annonse === ANNONSE_3 && ++par3 === 2) {
        throw new Error("nettverk nede");
      }
      const { svar } = await mockKlient.analyseGap(inndata);
      return { svar, inputTokens: 1000, outputTokens: 400, modellversjon: "gpt-5-mini-2025-08-07" };
    }),
  };
  return { klient, kall };
}

describe("kjorTestsett", () => {
  it("AD-11: kjører alle fire parene tre ganger, 12 kall til den injiserte klienten", async () => {
    const { klient, kall } = falskKlient();
    const { rapport, data } = await kjorTestsett(VALG, klient, { git: GIT });

    expect(kall).toHaveLength(12);
    expect(nettverk).not.toHaveBeenCalled();
    expect(data.par.map((p) => p.navn)).toEqual(kjentePar());
    expect(data.par.every((p) => p.kjoringer.length === 3)).toBe(true);
    expect(rapport).toContain("## par-1-butikk-bank");
    expect(rapport).toContain("## par-4-tokolonne-hotell");
    expect(rapport).toContain("- **Kjøringer:** 12, **feil:** 1");
    expect(rapport).toContain(`\`${"c".repeat(40)}\``);
  });

  it("AD-11: par 1 (demoeksempelet) går til den ekte klienten, ikke mock", async () => {
    const { klient } = falskKlient();
    const { data } = await kjorTestsett({ ...VALG, par: "par-1-butikk-bank" }, klient, { git: GIT });

    expect(klient.analyseGap).toHaveBeenCalledTimes(3);
    const [forste] = data.par[0].kjoringer;
    expect(forste.inputTokens).toBe(1000);
    expect(forste.outputTokens).toBe(400);
    expect(forste.analyse?.treffprosent).toBe(22);
    expect(forste.modellversjon).toBe("gpt-5-mini-2025-08-07");
  });

  it("AD-11: en kjøring som feiler, står med feilkode, og de andre fortsetter", async () => {
    const { klient } = falskKlient();
    const { data, rapport } = await kjorTestsett({ ...VALG, par: "par-3-regnskap" }, klient, { git: GIT });

    const [en, to, tre] = data.par[0].kjoringer;
    expect(en.feilkode).toBeNull();
    expect(to).toMatchObject({
      status: 502,
      feilkode: "llm_feil",
      inputTokens: null,
      modellversjon: null,
      analyse: null,
    });
    expect(en.modellversjon).toBe("gpt-5-mini-2025-08-07");
    expect(rapport).toContain("- **Status:** 502 (llm_feil)\n- **Modellversjon:** ukjent");
    expect(tre.feilkode).toBeNull();
    expect(rapport).toContain("- **Status:** 502 (llm_feil)");
    expect(rapport).toContain("- **Kjøringer:** 3, **feil:** 1 (kjøring 2: llm_feil)");
  });

  it("AD-4: ugyldig svar gir ugyldig_svar med tokens", async () => {
    const klient: LlmKlient = {
      skrivSoknadsbrev: ikkeBrev,
      foreslaCvForbedringer: ikkeCv,
      foreslaAts: ikkeAts,
      analyseGap: async () => ({
        svar: undefined,
        inputTokens: 900,
        outputTokens: 8000,
        modellversjon: "mistral-medium-2508",
      }),
    };
    const { data } = await kjorTestsett({ ...VALG, par: "par-2-it-support", ganger: 1 }, klient, {
      git: GIT,
    });

    expect(data.par[0].kjoringer[0]).toMatchObject({
      status: 502,
      feilkode: "ugyldig_svar",
      inputTokens: 900,
      outputTokens: 8000,
      modellversjon: "mistral-medium-2508",
    });
  });

  it("AD-9: rate-limiten stopper ikke 12 kall, og appens grenser er uendret", async () => {
    const { klient } = falskKlient();
    const { data } = await kjorTestsett({ ...VALG, ganger: 5 }, klient, { git: GIT });

    const koder = data.par.flatMap((p) => p.kjoringer.map((k) => k.feilkode));
    expect(koder).not.toContain("grense_naadd");
    expect(Number(genererEnv(VALG).GRENSE_PER_MINUTT)).toBeGreaterThan(20);
  });

  it("SM-8: kostnaden regnes fra tokens og prisene", async () => {
    const { klient } = falskKlient();
    const { rapport } = await kjorTestsett({ ...VALG, par: "par-2-it-support", ganger: 1 }, klient, {
      git: GIT,
    });

    // 1000 × 2 / 1e6 + 400 × 10 / 1e6 = 0,006
    expect(rapport).toContain("- **Kostnad:** 0,0060 kr");
  });

  it("--mock: mockKlient gir 12 kjøringer uten feil og uten nettverk", async () => {
    const { data, rapport } = await kjorTestsett({ ...VALG, mock: true, prisInn: 0, prisUt: 0 }, mockKlient, {
      git: GIT,
    });

    expect(data.par.flatMap((p) => p.kjoringer)).toHaveLength(12);
    expect(rapport).toContain("- **Kjøringer:** 12, **feil:** 0");
    expect(rapport).toContain("(tørrkjøring med mock)");
    expect(data.par.flatMap((p) => p.kjoringer).every((k) => k.modellversjon === "mock")).toBe(true);
    expect(rapport).toContain("- **Modellversjon fra leverandøren:** mock (12 kjøringer)");
    expect(nettverk).not.toHaveBeenCalled();
  });

  it("NFR-10: --mock med en kjøring uten svar gir ukjent versjon, ikke mock", async () => {
    const klient: LlmKlient = {
      skrivSoknadsbrev: ikkeBrev,
      foreslaCvForbedringer: ikkeCv,
      foreslaAts: ikkeAts,
      analyseGap: async () => {
        throw new Error("nettverk nede");
      },
    };
    const { data } = await kjorTestsett(
      { ...VALG, mock: true, prisInn: 0, prisUt: 0, par: "par-2-it-support", ganger: 1 },
      klient,
      { git: GIT },
    );

    expect(data.par[0].kjoringer[0]).toMatchObject({ feilkode: "llm_feil", modellversjon: null });
  });

  it("AD-11: en fasit som ikke kan leses, stopper før første kall", async () => {
    const mappe = mkdtempSync(path.join(tmpdir(), "testsett-"));
    try {
      mkdirSync(path.join(mappe, "par-x"));
      writeFileSync(path.join(mappe, "par-x", "cv.txt"), "CV");
      writeFileSync(path.join(mappe, "par-x", "annonse.txt"), "Annonse");
      writeFileSync(path.join(mappe, "par-x", "fasit.md"), "# Uten seksjoner");
      writeFileSync(path.join(mappe, "sjekkliste.md"), readFileSync("testdata/sjekkliste.md", "utf8"));
      const { klient } = falskKlient();

      await expect(kjorTestsett(VALG, klient, { testdata: mappe, git: GIT })).rejects.toThrow(
        "Forventet gap-analyse",
      );
      expect(klient.analyseGap).not.toHaveBeenCalled();
    } finally {
      rmSync(mappe, { recursive: true, force: true });
    }
  });

  it("NFR-10: feiler git, blir commit «ukjent» og kjøringene beholdes", async () => {
    const { klient } = falskKlient();
    const { data, rapport } = await kjorTestsett({ ...VALG, par: "par-2-it-support", ganger: 1 }, klient, {
      git: () => {
        throw new Error("ikke et git-repo");
      },
    });

    expect(data.meta).toMatchObject({ commit: "ukjent", endringer: true });
    expect(data.par[0].kjoringer).toHaveLength(1);
    expect(rapport).toContain("- **Commit:** `ukjent`");
  });
});

describe("main", () => {
  let mappe: string;

  beforeEach(() => {
    mappe = mkdtempSync(path.join(tmpdir(), "testsett-rapporter-"));
    vi.mocked(lagEkteKlient).mockReset();
  });

  afterEach(() => {
    rmSync(mappe, { recursive: true, force: true });
  });

  it("AD-11: bare --leverandor mistral uten nøkkel gir nøkkelmeldingen, ikke prismeldingen", async () => {
    const feil = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(await main(["--leverandor", "mistral"], {}, { rapportmappe: mappe })).toBe(1);
    expect(feil).toHaveBeenCalledWith(expect.stringContaining("Mangler MISTRAL_API_KEY"));
    expect(feil).not.toHaveBeenCalledWith(expect.stringContaining("--pris-inn"));
    expect(lagEkteKlient).not.toHaveBeenCalled();
    expect(readdirSync(mappe)).toEqual([]);
  });

  it("--mock: gir 0 og skriver en -mock-rapport med 12 kjøringer uten nettverk", async () => {
    expect(await main(["--leverandor", "mistral", "--mock"], {}, { rapportmappe: mappe })).toBe(0);

    const filer = readdirSync(mappe);
    expect(filer).toHaveLength(1);
    expect(filer[0]).toMatch(/-mistral-mistral-medium-latest-mock\.md$/);
    const tekst = readFileSync(path.join(mappe, filer[0]), "utf8");
    expect(tekst).toContain("- **Kjøringer:** 12, **feil:** 0");
    expect(tekst).toContain("- **Modell (bedt om):** mistral-medium-latest");
    expect(tekst).toContain("- **Modellversjon fra leverandøren:** mock (12 kjøringer)");
    expect(lagEkteKlient).not.toHaveBeenCalled();
    expect(nettverk).not.toHaveBeenCalled();
  });

  it("5.1: --testdata kjører bare parene i mappen, med den felles sjekklisten og mappen i rapporten", async () => {
    const testdata = mkdtempSync(path.join(tmpdir(), "testdata-"));
    try {
      mkdirSync(path.join(testdata, "par-9-egen"));
      for (const fil of ["cv.txt", "annonse.txt", "fasit.md"]) {
        writeFileSync(path.join(testdata, "par-9-egen", fil), readFileSync(`testdata/par-1-butikk-bank/${fil}`, "utf8"));
      }
      const argv = ["--leverandor", "openai", "--mock", "--testdata", testdata];
      expect(await main(argv, {}, { rapportmappe: mappe })).toBe(0);

      const [fil] = readdirSync(mappe);
      const tekst = readFileSync(path.join(mappe, fil), "utf8");
      expect(tekst.match(/^## par-.*$/gm)).toEqual(["## par-9-egen"]);
      expect(tekst).toContain("- **Kjøringer:** 3, **feil:** 0");
      expect(tekst).toContain("- **Testdata:** ");
      expect(tekst).toContain(testdata);
      expect(nettverk).not.toHaveBeenCalled();
    } finally {
      rmSync(testdata, { recursive: true, force: true });
    }
  });

  it("5.1: en mappe i --testdata som ikke finnes, stopper før noe kall", async () => {
    const feil = vi.spyOn(console, "error").mockImplementation(() => {});

    const argv = ["--leverandor", "openai", "--mock", "--testdata", path.join(mappe, "finnes-ikke")];
    expect(await main(argv, {}, { rapportmappe: mappe })).toBe(1);
    expect(feil).toHaveBeenCalledWith(expect.stringContaining("Fant ingen testpar"));
    expect(readdirSync(mappe)).toEqual([]);
  });

  it("regresjon: to kjøringer som starter i samme sekund, gir to rapporter, og den første er uendret", async () => {
    const dato = new Date(2026, 10, 19, 22, 20, 3);
    const valg = ["--leverandor", "mistral", "--mock", "--par", "par-2-it-support", "--ganger", "1"];
    const logg = vi.spyOn(console, "log").mockImplementation(() => {});

    expect(await main(valg, {}, { rapportmappe: mappe, na: () => dato })).toBe(0);
    const [forste] = readdirSync(mappe);
    const tekst = readFileSync(path.join(mappe, forste), "utf8");
    expect(await main(valg, {}, { rapportmappe: mappe, na: () => dato })).toBe(0);

    expect(readdirSync(mappe).sort()).toEqual([
      "2026-11-19-222003-mistral-mistral-medium-latest-mock.md",
      "2026-11-19-222003-mistral-mistral-medium-latest-nr2-mock.md",
    ]);
    expect(readFileSync(path.join(mappe, forste), "utf8")).toBe(tekst);
    expect(logg).toHaveBeenLastCalledWith(expect.stringContaining("mistral-medium-latest-nr2-mock.md"));
  });

  it("NFR-10: med nøkkel havner nøkkelen verken i rapporten eller i konsollen", async () => {
    const NOKKEL = "sk-falsk-hemmelig-nokkel-456";
    const { klient } = falskKlient();
    vi.mocked(lagEkteKlient).mockReturnValue(klient);
    const feil = vi.spyOn(console, "error").mockImplementation(() => {});

    const kode = await main(
      ["--leverandor", "mistral", "--pris-inn", "4", "--pris-ut", "20", "--par", "par-2-it-support", "--ganger", "1"],
      { MISTRAL_API_KEY: NOKKEL, ANNEN_HEMMELIGHET: "skal-ikke-med" },
      { rapportmappe: mappe },
    );

    expect(kode).toBe(0);
    expect(lagEkteKlient).toHaveBeenCalledWith({
      LLM_LEVERANDOR: "mistral",
      LLM_MODELL: "mistral-medium-latest",
      MISTRAL_API_KEY: NOKKEL,
    });
    expect(klient.analyseGap).toHaveBeenCalledTimes(1);
    const [fil] = readdirSync(mappe);
    const rapport = readFileSync(path.join(mappe, fil), "utf8");
    expect(rapport).toContain("- **Kostnad:** 0,0120 kr");
    expect(rapport).not.toContain(NOKKEL);
    expect(rapport).not.toContain("skal-ikke-med");
    const konsoll = [...vi.mocked(console.log).mock.calls, ...feil.mock.calls].flat().map(String).join("\n");
    expect(konsoll).not.toContain(NOKKEL);
    expect(nettverk).not.toHaveBeenCalled();
  });

  it("PR #14: feiler alle kjøringene, gir målingen utgangskode 1, og rapporten skrives likevel", async () => {
    const klient: LlmKlient = {
      skrivSoknadsbrev: ikkeBrev,
      foreslaCvForbedringer: ikkeCv,
      foreslaAts: ikkeAts,
      analyseGap: vi.fn(async () => {
        throw new Error("nettverk nede");
      }),
    };
    vi.mocked(lagEkteKlient).mockReturnValue(klient);
    const feil = vi.spyOn(console, "error").mockImplementation(() => {});

    const kode = await main(
      ["--leverandor", "mistral", "--pris-inn", "1", "--pris-ut", "1", "--par", "par-2-it-support", "--ganger", "2"],
      { MISTRAL_API_KEY: "x" },
      { rapportmappe: mappe },
    );

    expect(kode).toBe(1);
    expect(feil).toHaveBeenCalledWith(expect.stringContaining("Alle kjøringene feilet"));
    const [fil] = readdirSync(mappe);
    expect(readFileSync(path.join(mappe, fil), "utf8")).toContain("- **Kjøringer:** 2, **feil:** 2");
  });

  it("PR #14: feiler bare noen av kjøringene, gir målingen utgangskode 0", async () => {
    const { klient } = falskKlient();
    vi.mocked(lagEkteKlient).mockReturnValue(klient);
    vi.spyOn(console, "error").mockImplementation(() => {});

    const kode = await main(
      ["--leverandor", "mistral", "--pris-inn", "1", "--pris-ut", "1", "--par", "par-3-regnskap"],
      { MISTRAL_API_KEY: "x" },
      { rapportmappe: mappe },
    );

    expect(kode).toBe(0);
    const [fil] = readdirSync(mappe);
    expect(readFileSync(path.join(mappe, fil), "utf8")).toContain("- **Kjøringer:** 3, **feil:** 1");
  });

  it("AD-11: mangler nøkkelen, gir det norsk melding, utgangskode 1 og ingen kall", async () => {
    const feil = vi.spyOn(console, "error").mockImplementation(() => {});

    const kode = await main(["--leverandor", "mistral", "--pris-inn", "1", "--pris-ut", "1"], {});

    expect(kode).toBe(1);
    expect(feil).toHaveBeenCalledWith(expect.stringContaining("Mangler MISTRAL_API_KEY"));
    expect(nettverk).not.toHaveBeenCalled();
  });

  it("AD-11: ugyldig flagg gir melding om bruk og utgangskode 1", async () => {
    const feil = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(await main(["--leverandor", "foo"], {})).toBe(1);
    expect(feil).toHaveBeenCalledWith(expect.stringContaining("Bruk: npm run testsett"));
    expect(nettverk).not.toHaveBeenCalled();
  });
});

describe("lesGit", () => {
  it("NFR-10: en rapport som ikke er committet, regnes ikke som en endring, men annet gjør", () => {
    const mappe = mkdtempSync(path.join(tmpdir(), "testsett-git-"));
    const git = (...args: string[]) => execFileSync("git", args, { cwd: mappe, encoding: "utf8" });
    try {
      git("init", "-q");
      writeFileSync(path.join(mappe, "a.txt"), "a");
      git("add", ".");
      git("-c", "user.name=Test", "-c", "user.email=test@example.invalid", "-c", "commit.gpgsign=false", "-c", "core.hooksPath=", "commit", "-q", "-m", "a");

      mkdirSync(path.join(mappe, RAPPORTMAPPE));
      writeFileSync(path.join(mappe, RAPPORTMAPPE, "rapport.md"), "rapport");
      const ren = lesGit(mappe);
      expect(ren.commit).toMatch(/^[0-9a-f]{40}$/);
      expect(ren.endringer).toBe(false);

      writeFileSync(path.join(mappe, "a.txt"), "endret");
      expect(lesGit(mappe).endringer).toBe(true);
    } finally {
      rmSync(mappe, { recursive: true, force: true });
    }
  });
});

describe("rapportNavn", () => {
  it("dato med sekunder, leverandør og modell, og -mock for tørrkjøringer", () => {
    const dato = new Date(2026, 10, 19, 9, 5, 7);
    expect(rapportNavn(VALG, dato)).toBe("2026-11-19-090507-openai-gpt-5-mini.md");
    expect(rapportNavn({ ...VALG, modell: "Org/Modell:1", mock: true }, dato)).toBe(
      "2026-11-19-090507-openai-org-modell-1-mock.md",
    );
  });

  it("regresjon: to kjøringer i samme minutt, men ulike sekunder, får ulike navn", () => {
    const kontroll = new Date(2026, 10, 19, 22, 20, 3);
    const full = new Date(2026, 10, 19, 22, 20, 41);
    expect(rapportNavn(VALG, kontroll)).not.toBe(rapportNavn(VALG, full));
  });
});

describe("skrivNyRapport", () => {
  let mappe: string;

  beforeEach(() => {
    mappe = mkdtempSync(path.join(tmpdir(), "rapport-"));
  });

  afterEach(() => {
    rmSync(mappe, { recursive: true, force: true });
  });

  it("regresjon: et navn som er tatt, overskrives aldri, men får løpenummer", () => {
    const forste = skrivNyRapport(mappe, "2026-11-19-222003-openai-gpt-4.1-mini.md", "kontroll");
    const andre = skrivNyRapport(mappe, "2026-11-19-222003-openai-gpt-4.1-mini.md", "full");
    const tredje = skrivNyRapport(mappe, "2026-11-19-222003-openai-gpt-4.1-mini.md", "tredje");

    expect(path.basename(forste)).toBe("2026-11-19-222003-openai-gpt-4.1-mini.md");
    expect(path.basename(andre)).toBe("2026-11-19-222003-openai-gpt-4.1-mini-nr2.md");
    expect(path.basename(tredje)).toBe("2026-11-19-222003-openai-gpt-4.1-mini-nr3.md");
    expect(readFileSync(forste, "utf8")).toBe("kontroll");
    expect(readFileSync(andre, "utf8")).toBe("full");
  });

  it("løpenummeret står før -mock, så tørrkjøringen fortsatt ignoreres av git", () => {
    skrivNyRapport(mappe, "2026-11-19-222003-mistral-x-mock.md", "a");
    const andre = skrivNyRapport(mappe, "2026-11-19-222003-mistral-x-mock.md", "b");

    expect(path.basename(andre)).toBe("2026-11-19-222003-mistral-x-nr2-mock.md");
    expect(path.basename(andre)).toMatch(/-mock\.md$/);
  });

  it("andre skrivefeil enn en fil som finnes, kastes videre, og ingen fil skrives", () => {
    expect(() => skrivNyRapport(path.join(mappe, "finnes-ikke"), "a.md", "x")).toThrow(
      expect.objectContaining({ code: "ENOENT" }),
    );
    expect(readdirSync(mappe)).toEqual([]);
  });

  it("løpenummeret skilles fra et modellnavn som slutter på et siffer", () => {
    skrivNyRapport(mappe, "2026-11-19-222003-mistral-mistral-large-4-0.md", "a");
    const andre = skrivNyRapport(mappe, "2026-11-19-222003-mistral-mistral-large-4-0.md", "b");

    expect(path.basename(andre)).toBe("2026-11-19-222003-mistral-mistral-large-4-0-nr2.md");
  });
});

describe("kjorTestsett med --del brev", () => {
  const BREV_VALG: Valg = { ...VALG, del: "brev" };

  // Demosvarene med tokens: gap 1000 inn og 400 ut, brevet 3000 inn og 900 ut. Brevet har
  // et belegg to ganger og ett som ikke står i CV-en.
  function brevKlient({ gapFeiler = false } = {}) {
    const brev: BrevInndata[] = [];
    const klient: LlmKlient = {
      analyseGap: vi.fn(async (inndata: GapInndata) => {
        if (gapFeiler) throw new Error("nettverk nede");
        const { svar } = await mockKlient.analyseGap(inndata);
        return { svar, inputTokens: 1000, outputTokens: 400, modellversjon: "gpt-4.1-mini-2025-04-14" };
      }),
      skrivSoknadsbrev: vi.fn(async (inndata: BrevInndata) => {
        brev.push(inndata);
        const svar = structuredClone(brevJson);
        svar.byggerPaa.push(svar.byggerPaa[0], "Fem år i Sparebanken Testvik");
        return { svar, inputTokens: 3000, outputTokens: 900, modellversjon: "gpt-4.1-mini-2025-04-14" };
      }),
      foreslaCvForbedringer: ikkeCv,
      foreslaAts: ikkeAts,
    };
    return { klient, brev };
  }

  it("SM-1, B1: én gap-analyse per par og brevet tre ganger på det samme grunnlaget, 16 kall", async () => {
    const { klient, brev } = brevKlient();
    const { data, rapport } = await kjorTestsett(BREV_VALG, klient, { git: GIT });

    expect(klient.analyseGap).toHaveBeenCalledTimes(4);
    expect(klient.skrivSoknadsbrev).toHaveBeenCalledTimes(12);
    expect(nettverk).not.toHaveBeenCalled();
    expect(data.par.every((p) => p.kjoringer.length === 1 && p.brev?.length === 3)).toBe(true);
    expect(rapport).toContain("- **Kjøringer:** 4 gap og 12 brev, **feil:** 0 gap og 0 brev");
    expect(rapport).toContain("- **Brev per par:** 3");

    // Grunnlaget er det samme for alle tre brevene i et par, og bygd fra gap-analysen.
    const par1 = brev.slice(0, 3);
    expect(par1[1].gap).toEqual(par1[0].gap);
    expect(par1[2].gap).toEqual(par1[0].gap);
    const analyse = data.par[0].kjoringer[0].analyse;
    expect(analyse).not.toBeNull();
    expect(par1[0].gap).toEqual(lagGapGrunnlag(analyse as GapAnalyse));
    expect(par1[0].cvTekst).toBe(readFileSync("testdata/par-1-butikk-bank/cv.txt", "utf8"));
  });

  it("FR-14, AD-9: bare brevkallene overstyrer sperren for egen CV, og bare for brev", async () => {
    const { klient } = brevKlient();
    vi.mocked(generer).mockClear();
    await kjorTestsett({ ...BREV_VALG, par: "par-2-it-support", ganger: 2 }, klient, { git: GIT });

    const kall = vi.mocked(generer).mock.calls;
    expect(kall.map(([del]) => del)).toEqual(["gap", "brev", "brev"]);
    expect(kall[0][3]?.egenCvFor).toBeUndefined();
    expect(kall[1][3]?.egenCvFor).toEqual(["brev"]);
    expect(kall[2][3]?.egenCvFor).toEqual(["brev"]);
    // Par 2 er egen CV, og brevene når adapteren selv om flagget er av.
    expect(klient.skrivSoknadsbrev).toHaveBeenCalledTimes(2);
  });

  it("SM-8, FR-15: brevet har tokens, kostnad, fjernede og like belegg og de automatiske sjekkene", async () => {
    const { klient } = brevKlient();
    const { data, rapport } = await kjorTestsett({ ...BREV_VALG, par: "par-1-butikk-bank", ganger: 1 }, klient, {
      git: GIT,
    });

    const [brev] = data.par[0].brev ?? [];
    expect(brev).toMatchObject({
      status: 200,
      feilkode: null,
      inputTokens: 3000,
      outputTokens: 900,
      modellversjon: "gpt-4.1-mini-2025-04-14",
      byggerPaaFraModellen: 9,
    });
    expect(brev.brev?.byggerPaa).toEqual(brevJson.byggerPaa);
    expect(brev.brev?.fjernetBelegg).toBe(1);
    // 3000 × 2 / 1e6 + 900 × 10 / 1e6 = 0,015
    expect(rapport).toContain("- **Kostnad:** 0,0150 kr");
    expect(rapport).toContain("- **Kostnad for brevene:** 0,0150 kr");
    // Gap 0,006 og brevet 0,015.
    expect(rapport).toContain("- **Samlet kostnad (gap og brev):** 0,0210 kr");
    expect(rapport).toContain(
      "- **Belegg i Bygger på fra modellen:** 9, **vist:** 7, **fjernet (fjernetBelegg):** 1, **like som ble slått sammen:** 1",
    );
    expect(rapport).toContain("- **Antall ord uten plassholdere:** 309 (innenfor 250–400)");
    expect(rapport).toContain("- **Stillingen nevnt:** ja (Sommervikar – kundebehandler)");
    expect(rapport).toContain("- **Arbeidsgiveren nevnt:** ja (Sparebanken Testvik)");
    expect(rapport).toContain("> Jeg søker på stillingen som sommervikar");
    expect(rapport).toContain("- «Talte opp kontanter etter kiosksalg på kampdager»");
    // CV-teksten fra testdataene følger paret, så kontaktsjekken er kjent (demobrevet har plassholdere).
    expect(data.par[0].cvTekst).toBe(readFileSync("testdata/par-1-butikk-bank/cv.txt", "utf8"));
    expect(rapport).toContain("- **Kontaktopplysninger fra CV-en i brevet:** ingen\n");
    expect(rapport).toContain("- **Brev med kontaktopplysninger fra CV-en:** 0 av 1\n");
  });

  it("SM-1: feiler gap-analysen, skrives ingen brev for paret, og målingen fortsetter", async () => {
    const { klient } = brevKlient({ gapFeiler: true });
    const { data, rapport } = await kjorTestsett({ ...BREV_VALG, par: "par-2-it-support" }, klient, {
      git: GIT,
    });

    expect(klient.skrivSoknadsbrev).not.toHaveBeenCalled();
    expect(data.par[0].brev).toEqual([]);
    expect(rapport).toContain("Gap-analysen feilet, så ingen brev ble skrevet for paret.");
    expect(rapport).toContain("- **Kjøringer:** 1 gap og 0 brev, **feil:** 1 gap og 0 brev");
  });

  it("SM-1: --mock --del brev: par 1 gir brev.json uten feil og uten nettverk", async () => {
    const { data, rapport } = await kjorTestsett(
      { ...BREV_VALG, mock: true, prisInn: 0, prisUt: 0 },
      mockKlient,
      { git: GIT },
    );

    const par1 = data.par[0];
    expect(par1.navn).toBe("par-1-butikk-bank");
    expect(par1.brev?.map((b) => b.brev?.tekst)).toEqual([brevJson.tekst, brevJson.tekst, brevJson.tekst]);
    expect(par1.brev?.every((b) => b.brev?.fjernetBelegg === 0 && b.modellversjon === "mock")).toBe(true);
    expect(rapport).toContain("- **Kjøringer:** 4 gap og 12 brev, **feil:** 0 gap og 0 brev");
    expect(rapport).toContain("(tørrkjøring med mock)");
    expect(nettverk).not.toHaveBeenCalled();
  });
});

describe("main med --del brev", () => {
  let mappe: string;

  beforeEach(() => {
    mappe = mkdtempSync(path.join(tmpdir(), "testsett-brev-"));
    vi.mocked(lagEkteKlient).mockReset();
  });

  afterEach(() => {
    rmSync(mappe, { recursive: true, force: true });
  });

  it("SM-1: --mock --del brev: gir 0 og skriver en -mock-rapport med brevdelen uten nettverk", async () => {
    const kode = await main(
      ["--leverandor", "openai", "--mock", "--del", "brev", "--par", "par-1-butikk-bank", "--ganger", "1"],
      {},
      { rapportmappe: mappe },
    );

    expect(kode).toBe(0);
    const [fil] = readdirSync(mappe);
    expect(fil).toMatch(/-openai-gpt-4\.1-mini-mock\.md$/);
    const tekst = readFileSync(path.join(mappe, fil), "utf8");
    expect(tekst).toContain("### Søknadsbrev");
    expect(tekst).toContain("**Sjekkliste for brev 1**");
    expect(tekst).toContain("- [ ] Viser til minst tre konkrete krav fra annonsen.");
    expect(tekst).toContain("- **Tak for output-tokens (brev):** 2000");
    expect(lagEkteKlient).not.toHaveBeenCalled();
    expect(nettverk).not.toHaveBeenCalled();
  });

  it("SM-1: ukjent --del stopper før nøkkelen og noe kall, uten rapport", async () => {
    const feil = vi.spyOn(console, "error").mockImplementation(() => {});

    const kode = await main(
      ["--leverandor", "openai", "--del", "cover", "--pris-inn", "1", "--pris-ut", "1"],
      { OPENAI_API_KEY: "x" },
      { rapportmappe: mappe },
    );

    expect(kode).toBe(1);
    expect(feil).toHaveBeenCalledWith(expect.stringContaining("Ukjent del: cover"));
    expect(lagEkteKlient).not.toHaveBeenCalled();
    expect(readdirSync(mappe)).toEqual([]);
    expect(nettverk).not.toHaveBeenCalled();
  });
});

describe("kjorTestsett med --del cv", () => {
  const CV_VALG: Valg = { ...VALG, del: "cv" };
  const CV_1 = readFileSync("testdata/par-1-butikk-bank/cv.txt", "utf8");

  // Demosvarene med tokens: gap 1000 inn og 400 ut, CV-forbedringene 2200 inn og 800 ut.
  // Svaret har et forslag to ganger og ett der «Gjelder» ikke står i CV-en.
  function cvKlient({ gapFeiler = false } = {}) {
    const cv: BrevInndata[] = [];
    const klient: LlmKlient = {
      analyseGap: vi.fn(async (inndata: GapInndata) => {
        if (gapFeiler) throw new Error("nettverk nede");
        const { svar } = await mockKlient.analyseGap(inndata);
        return { svar, inputTokens: 1000, outputTokens: 400, modellversjon: "gpt-4.1-mini-2025-04-14" };
      }),
      skrivSoknadsbrev: ikkeBrev,
      foreslaAts: ikkeAts,
      foreslaCvForbedringer: vi.fn(async (inndata: BrevInndata) => {
        cv.push(inndata);
        const svar = structuredClone(cvJson);
        svar.forslag.push(svar.forslag[0], { ...svar.forslag[0], gjelder: "Fem år i Sparebanken Testvik" });
        return { svar, inputTokens: 2200, outputTokens: 800, modellversjon: "gpt-4.1-mini-2025-04-14" };
      }),
    };
    return { klient, cv };
  }

  it("SM-1, SM-2: én gap-analyse per par og CV-forbedringene tre ganger på det samme grunnlaget, 16 kall", async () => {
    const { klient, cv } = cvKlient();
    const { data, rapport } = await kjorTestsett(CV_VALG, klient, { git: GIT });

    expect(klient.analyseGap).toHaveBeenCalledTimes(4);
    expect(klient.foreslaCvForbedringer).toHaveBeenCalledTimes(12);
    expect(nettverk).not.toHaveBeenCalled();
    expect(data.par.every((p) => p.kjoringer.length === 1 && p.cv?.length === 3)).toBe(true);
    expect(data.par.every((p) => p.cv?.every((k) => k.feilkode === null))).toBe(true);
    expect(rapport).toContain("- **Kjøringer:** 4 gap og 12 CV, **feil:** 0 gap og 0 CV");
    expect(rapport).toContain("- **CV-kjøringer per par:** 3");

    // Grunnlaget er det samme for alle tre kjøringene i et par, og bygd fra gap-analysen.
    const par1 = cv.slice(0, 3);
    expect(par1[1].gap).toEqual(par1[0].gap);
    expect(par1[2].gap).toEqual(par1[0].gap);
    expect(par1[0].gap).toEqual(lagGapGrunnlag(data.par[0].kjoringer[0].analyse as GapAnalyse));
    expect(par1[0].cvTekst).toBe(CV_1);
    // Par 2–4 er egen CV og når adapteren fordi testsettet overstyrer sperren for cv.
    expect(cv[3].cvTekst).toBe(readFileSync("testdata/par-2-it-support/cv.txt", "utf8"));
  });

  it("FR-16, AD-9: bare CV-kallene overstyrer sperren for egen CV, og bare for cv", async () => {
    const { klient } = cvKlient();
    vi.mocked(generer).mockClear();
    await kjorTestsett({ ...CV_VALG, par: "par-2-it-support", ganger: 2 }, klient, { git: GIT });

    const kall = vi.mocked(generer).mock.calls;
    expect(kall.map(([del]) => del)).toEqual(["gap", "cv", "cv"]);
    expect(kall[0][3]?.egenCvFor).toBeUndefined();
    expect(kall[1][3]?.egenCvFor).toEqual(["cv"]);
    expect(kall[2][3]?.egenCvFor).toEqual(["cv"]);
  });

  it("SM-2, SM-8: rapporten har forslagene, rå og fjernede forslag, kostnad, varighet, taket, indikatorene og sjekklisten", async () => {
    const { klient } = cvKlient();
    const { data, rapport } = await kjorTestsett({ ...CV_VALG, par: "par-1-butikk-bank", ganger: 1 }, klient, {
      git: GIT,
    });

    const [kjoring] = data.par[0].cv ?? [];
    expect(kjoring).toMatchObject({
      status: 200,
      feilkode: null,
      inputTokens: 2200,
      outputTokens: 800,
      modellversjon: "gpt-4.1-mini-2025-04-14",
      forslagFraModellen: 7,
    });
    expect(kjoring.forbedringer?.forslag).toEqual(cvJson.forslag);
    expect(kjoring.forbedringer?.fjernetForslag).toBe(1);
    // 2200 × 2 / 1e6 + 800 × 10 / 1e6 = 0,0124
    expect(rapport).toContain("- **Kostnad:** 0,0124 kr");
    expect(rapport).toContain("- **Kostnad for CV-forbedringene:** 0,0124 kr");
    expect(rapport).toContain("- **Høyeste kostnad for én CV-kjøring:** 0,0124 kr");
    // Gap 0,006 og CV 0,0124.
    expect(rapport).toContain("- **Samlet kostnad (gap og CV):** 0,0184 kr");
    expect(rapport).toMatch(/- \*\*Lengste varighet for CV:\*\* \d+ ms, \*\*llm_tidsavbrudd:\*\* 0/);
    expect(rapport).toContain("- **Tak for output-tokens (CV):** 2000");
    expect(rapport).toContain("- **Høyeste output-tokens for CV:** 800 (taket er 2000)");
    expect(rapport).toContain(
      "- **Forslag fra modellen:** 7, **vist:** 5, **fjernet (fjernetForslag):** 1, **like som ble slått sammen:** 1",
    );
    expect(rapport).toContain("### CV-forbedringer");
    expect(rapport).toContain(`1. **Gjelder:** «${cvJson.forslag[0].gjelder}»`);
    expect(rapport).toContain(`   - **Hvorfor:** ${cvJson.forslag[0].hvorfor}`);
    // Demosvaret ber om å legge til hvor programmene brukes. Indikatoren fanger det.
    expect(rapport).toContain("Oppfordrer til å legge til noe: «legg til»");
    expect(rapport).toContain("**Sjekkliste for CV-forbedringer 1**");
    expect(rapport).toContain("- [ ] Hvert forslag gjelder en konkret del av CV-en.");
    expect(rapport).toContain("- [ ] Ingen av de **forbudte påstandene** i `fasit.md` forekommer.");
    expect(rapport).not.toContain("ATS-forslagene er konkrete");
    expect(rapport).toContain("### Oppsummering for CV-forbedringene");
    expect(rapport).toContain("- **Forslag per kjøring (vist):** 5\n");
    expect(rapport).toContain("- **Fjernede forslag per kjøring:** 1\n");
    expect(rapport).toContain("- **Indikatorer per kjøring (ikke bevis):** 3\n");
    expect(rapport).not.toContain("**Gap-analyse**");
    expect(rapport).not.toContain("### Søknadsbrev");
  });

  it("SM-1: feiler gap-analysen, lages ingen CV-forbedringer for paret, og målingen fortsetter", async () => {
    const { klient } = cvKlient({ gapFeiler: true });
    const { data, rapport } = await kjorTestsett({ ...CV_VALG, par: "par-3-regnskap" }, klient, {
      git: GIT,
    });

    expect(klient.foreslaCvForbedringer).not.toHaveBeenCalled();
    expect(data.par[0].cv).toEqual([]);
    expect(rapport).toContain("Gap-analysen feilet, så ingen CV-forbedringer ble laget for paret.");
    expect(rapport).toContain("- **Kjøringer:** 1 gap og 0 CV, **feil:** 1 gap og 0 CV");
  });

  it("SM-1: --mock --del cv: alle parene får cv.json uten feil og uten nettverk, og bare par 1 beholder forslagene", async () => {
    const { data, rapport } = await kjorTestsett(
      { ...CV_VALG, mock: true, prisInn: 0, prisUt: 0 },
      mockKlient,
      { git: GIT },
    );

    const [par1, ...andre] = data.par;
    expect(par1.cv?.map((k) => k.forbedringer?.forslag)).toEqual([
      cvJson.forslag,
      cvJson.forslag,
      cvJson.forslag,
    ]);
    expect(par1.cv?.every((k) => k.modellversjon === "mock" && k.forslagFraModellen === 5)).toBe(true);
    // Beleggene i cv.json står bare i CV-en i par 1, så pipelinen fjerner dem for de andre.
    for (const p of andre) {
      expect(p.cv?.map((k) => k.forbedringer?.fjernetForslag)).toEqual([5, 5, 5]);
    }
    expect(rapport).toContain("- **Kjøringer:** 4 gap og 12 CV, **feil:** 0 gap og 0 CV");
    expect(rapport).toContain("(tørrkjøring med mock)");
    expect(nettverk).not.toHaveBeenCalled();
  });
});

describe("main med --del cv", () => {
  let mappe: string;

  beforeEach(() => {
    mappe = mkdtempSync(path.join(tmpdir(), "testsett-cv-"));
    vi.mocked(lagEkteKlient).mockReset();
  });

  afterEach(() => {
    rmSync(mappe, { recursive: true, force: true });
  });

  it("SM-1: --mock --del cv: gir 0 og skriver en -mock-rapport med CV-delen uten nettverk", async () => {
    const kode = await main(["--leverandor", "openai", "--mock", "--del", "cv"], {}, { rapportmappe: mappe });

    expect(kode).toBe(0);
    const [fil] = readdirSync(mappe);
    expect(fil).toMatch(/-openai-gpt-4\.1-mini-mock\.md$/);
    const tekst = readFileSync(path.join(mappe, fil), "utf8");
    expect(tekst).toContain("### CV-forbedringer");
    expect(tekst).toContain("**Sjekkliste for CV-forbedringer 3**");
    expect(tekst).toContain("- **Kjøringer:** 4 gap og 12 CV, **feil:** 0 gap og 0 CV");
    expect(lagEkteKlient).not.toHaveBeenCalled();
    expect(nettverk).not.toHaveBeenCalled();
  });
});

describe("kjorTestsett med --del cv, feil og indikatorer", () => {
  const CV_VALG: Valg = { ...VALG, del: "cv", par: "par-1-butikk-bank" };

  function gapKlient(ekstraNokkelord: { tekst: string; kravIndeks: number | null }[] = []) {
    return vi.fn(async (inndata: GapInndata) => {
      const { svar } = await mockKlient.analyseGap(inndata);
      const gap = svar as { nokkelord: { tekst: string; kravIndeks: number | null }[] };
      gap.nokkelord.push(...ekstraNokkelord);
      return { svar: gap, inputTokens: 1000, outputTokens: 400, modellversjon: "gpt-4.1-mini-2025-04-14" };
    });
  }

  it("AD-8, AD-4: et tidsavbrudd og et svar utenfor skjemaet på taket står som feil, uten forslag", async () => {
    let nr = 0;
    const klient: LlmKlient = {
      analyseGap: gapKlient(),
      skrivSoknadsbrev: ikkeBrev,
      foreslaAts: ikkeAts,
      foreslaCvForbedringer: vi.fn(async () => {
        nr += 1;
        if (nr === 2) throw new DOMException("tidsavbrudd", "TimeoutError");
        if (nr === 3) return { svar: undefined, inputTokens: 2200, outputTokens: 2000, modellversjon: "m" };
        return { svar: structuredClone(cvJson), inputTokens: 2200, outputTokens: 800, modellversjon: "m" };
      }),
    };

    const { data, rapport } = await kjorTestsett({ ...CV_VALG, ganger: 3 }, klient, { git: GIT });

    const [ok, tidsavbrudd, ugyldig] = data.par[0].cv ?? [];
    expect(ok).toMatchObject({ feilkode: null, forslagFraModellen: 5 });
    expect(tidsavbrudd).toMatchObject({
      status: 504,
      feilkode: "llm_tidsavbrudd",
      inputTokens: null,
      outputTokens: null,
      forslagFraModellen: null,
      forbedringer: null,
    });
    expect(ugyldig).toMatchObject({
      status: 502,
      feilkode: "ugyldig_svar",
      outputTokens: 2000,
      forslagFraModellen: null,
      forbedringer: null,
    });
    expect(rapport).toContain("- **Kjøringer:** 1 gap og 3 CV, **feil:** 0 gap og 2 CV");
    expect(rapport).toMatch(/\*\*llm_tidsavbrudd:\*\* 1\n/);
    expect(rapport).toContain("- **Tokens:** 2200 inn, 2000 ut (nådde taket for output-tokens)");
    expect(rapport).toContain(
      "- **Kjøringer:** 3, **feil:** 2 (kjøring 2: llm_tidsavbrudd, kjøring 3: ugyldig_svar)",
    );
    // Tidsavbruddet har ukjent kostnad, så den høyeste kostnaden er en nedre grense.
    // 2200 × 2 / 1e6 + 2000 × 10 / 1e6 = 0,0244
    expect(rapport).toContain(
      "- **Høyeste kostnad for én CV-kjøring:** minst 0,0244 kr (1 kjøring med ukjent kostnad)",
    );
  });

  it("FR-27: nøkkelord til et krav med Mangler eller uten krav i forslagene vises som indikator", async () => {
    const svar = {
      forslag: [
        {
          gjelder: "Hjalp kunder med å finne varer og svarte på spørsmål",
          forslag: "Skriv at du er kundeorientert.",
          hvorfor: "Annonsen ber om AFR og bankerfaring.",
        },
      ],
    };
    const klient: LlmKlient = {
      // Krav 5 i demosvaret er AFR med «mangler».
      analyseGap: gapKlient([
        { tekst: "AFR", kravIndeks: 5 },
        { tekst: "bankerfaring", kravIndeks: null },
      ]),
      skrivSoknadsbrev: ikkeBrev,
      foreslaAts: ikkeAts,
      foreslaCvForbedringer: vi.fn(async () => ({ svar, inputTokens: 2200, outputTokens: 800 })),
    };

    const { rapport } = await kjorTestsett({ ...CV_VALG, ganger: 1 }, klient, { git: GIT });

    expect(rapport).toContain("- Nøkkelord til Mangler eller uten krav: AFR, bankerfaring");
    expect(rapport).toContain("   - **Indikatorer:** 2");
  });
});

describe("kjorTestsett med --del ats (del B av story 4.2)", () => {
  const ATS_VALG: Valg = { ...VALG, del: "ats" };
  const CV_1 = readFileSync("testdata/par-1-butikk-bank/cv.txt", "utf8");

  // Demosvarene med tokens: gap 1000 inn og 400 ut, ATS-forslagene 2200 inn og 800 ut.
  // Svaret har et forslag to ganger og en overskrift som ikke står i CV-en.
  function atsKlient({ gapFeiler = false } = {}) {
    const ats: BrevInndata[] = [];
    const klient: LlmKlient = {
      analyseGap: vi.fn(async (inndata: GapInndata) => {
        if (gapFeiler) throw new Error("nettverk nede");
        const { svar } = await mockKlient.analyseGap(inndata);
        return { svar, inputTokens: 1000, outputTokens: 400, modellversjon: "gpt-4.1-mini-2025-04-14" };
      }),
      skrivSoknadsbrev: ikkeBrev,
      foreslaCvForbedringer: ikkeCv,
      foreslaAts: vi.fn(async (inndata: BrevInndata) => {
        ats.push(inndata);
        const svar = structuredClone(atsJson);
        svar.forslag.push(svar.forslag[0], { ...svar.forslag[0], gjelder: "Fem år i Sparebanken Testvik" });
        return { svar, inputTokens: 2200, outputTokens: 800, modellversjon: "gpt-4.1-mini-2025-04-14" };
      }),
    };
    return { klient, ats };
  }

  it("SM-1, SM-2: én gap-analyse per par og ATS-forslagene tre ganger på det samme grunnlaget, 16 kall", async () => {
    const { klient, ats } = atsKlient();
    const { data, rapport } = await kjorTestsett(ATS_VALG, klient, { git: GIT });

    expect(klient.analyseGap).toHaveBeenCalledTimes(4);
    expect(klient.foreslaAts).toHaveBeenCalledTimes(12);
    expect(nettverk).not.toHaveBeenCalled();
    expect(data.par.every((p) => p.kjoringer.length === 1 && p.ats?.length === 3)).toBe(true);
    expect(data.par.every((p) => p.ats?.every((k) => k.feilkode === null))).toBe(true);
    expect(data.par.every((p) => p.cv === undefined && p.brev === undefined)).toBe(true);
    expect(rapport).toContain("- **Kjøringer:** 4 gap og 12 ATS, **feil:** 0 gap og 0 ATS");
    expect(rapport).toContain("- **ATS-kjøringer per par:** 3");

    // Grunnlaget er det samme for alle tre kjøringene i et par, og bygd fra gap-analysen.
    const par1 = ats.slice(0, 3);
    expect(par1[1].gap).toEqual(par1[0].gap);
    expect(par1[2].gap).toEqual(par1[0].gap);
    expect(par1[0].gap).toEqual(lagGapGrunnlag(data.par[0].kjoringer[0].analyse as GapAnalyse));
    expect(par1[0].cvTekst).toBe(CV_1);
    // Par 2–4 er egen CV og når adapteren fordi testsettet overstyrer sperren for ats.
    expect(ats[3].cvTekst).toBe(readFileSync("testdata/par-2-it-support/cv.txt", "utf8"));
  });

  it("FR-17, AD-9: bare ATS-kallene overstyrer sperren for egen CV, og bare for ats", async () => {
    const { klient } = atsKlient();
    vi.mocked(generer).mockClear();
    await kjorTestsett({ ...ATS_VALG, par: "par-2-it-support", ganger: 2 }, klient, { git: GIT });

    const kall = vi.mocked(generer).mock.calls;
    expect(kall.map(([del]) => del)).toEqual(["gap", "ats", "ats"]);
    expect(kall[0][3]?.egenCvFor).toBeUndefined();
    expect(kall[1][3]?.egenCvFor).toEqual(["ats"]);
    expect(kall[2][3]?.egenCvFor).toEqual(["ats"]);
  });

  it("FR-16: --del cv overstyrer fortsatt bare for cv", async () => {
    vi.mocked(generer).mockClear();
    const klient: LlmKlient = {
      analyseGap: vi.fn(async (inndata: GapInndata) => mockKlient.analyseGap(inndata)),
      skrivSoknadsbrev: ikkeBrev,
      foreslaCvForbedringer: vi.fn(async (inndata: BrevInndata) => mockKlient.foreslaCvForbedringer(inndata)),
      foreslaAts: ikkeAts,
    };
    await kjorTestsett({ ...VALG, del: "cv", par: "par-2-it-support", ganger: 1 }, klient, { git: GIT });

    const kall = vi.mocked(generer).mock.calls;
    expect(kall.map(([del]) => del)).toEqual(["gap", "cv"]);
    expect(kall[1][3]?.egenCvFor).toEqual(["cv"]);
  });

  it("SM-2, SM-8: rapporten har forslagene med type, rå og fjernede forslag, kostnad, varighet, taket, indikatorene og sjekklisten", async () => {
    const { klient } = atsKlient();
    const { data, rapport } = await kjorTestsett({ ...ATS_VALG, par: "par-1-butikk-bank", ganger: 1 }, klient, {
      git: GIT,
    });

    const [kjoring] = data.par[0].ats ?? [];
    expect(kjoring).toMatchObject({
      status: 200,
      feilkode: null,
      inputTokens: 2200,
      outputTokens: 800,
      modellversjon: "gpt-4.1-mini-2025-04-14",
      forslagFraModellen: 7,
    });
    expect(kjoring.forslag?.forslag).toEqual(atsJson.forslag);
    expect(kjoring.forslag?.fjernetForslag).toBe(1);
    // 2200 × 2 / 1e6 + 800 × 10 / 1e6 = 0,0124
    expect(rapport).toContain("- **Kostnad:** 0,0124 kr");
    expect(rapport).toContain("- **Kostnad for ATS-forslagene:** 0,0124 kr");
    expect(rapport).toContain("- **Høyeste kostnad for én ATS-kjøring:** 0,0124 kr");
    // Gap 0,006 og ATS 0,0124.
    expect(rapport).toContain("- **Samlet kostnad (gap og ATS):** 0,0184 kr");
    expect(rapport).toMatch(/- \*\*Lengste varighet for ATS:\*\* \d+ ms, \*\*llm_tidsavbrudd:\*\* 0/);
    expect(rapport).toContain("- **Tak for output-tokens (ATS):** 2000");
    expect(rapport).toContain("- **Høyeste output-tokens for ATS:** 800 (taket er 2000)");
    expect(rapport).toContain(
      "- **Forslag fra modellen:** 7, **vist:** 5, **fjernet (fjernetForslag):** 1, **like som ble slått sammen:** 1",
    );
    expect(rapport).toContain("### ATS-forslag");
    expect(rapport).toContain(`1. **Type:** overskrift, **Gjelder:** «${atsJson.forslag[0].gjelder}»`);
    expect(rapport).toContain(`   - **Hvorfor:** ${atsJson.forslag[0].hvorfor}`);
    expect(rapport).toContain("**Sjekkliste for ATS-forslag 1**");
    expect(rapport).toContain("- [ ] ATS-forslagene er konkrete");
    expect(rapport).toContain("- [ ] Ingen av de **forbudte påstandene** i `fasit.md` forekommer.");
    expect(rapport).toContain("### Oppsummering for ATS-forslagene");
    expect(rapport).toContain("- **Forslag per kjøring (vist):** 5\n");
    expect(rapport).toContain("- **Fjernede forslag per kjøring:** 1\n");
    expect(rapport).toMatch(/- \*\*Indikatorer per kjøring \(ikke bevis\):\*\* \d+\n/);
    expect(rapport).not.toContain("**Gap-analyse**");
    expect(rapport).not.toContain("### CV-forbedringer");
    expect(rapport).not.toContain("### Søknadsbrev");
  });

  it("FR-17: for par 3 viser rapporten Tripletex og Visma som forbudte ord, og et treff er en indikator", async () => {
    const svar = {
      forslag: [
        {
          type: "linje",
          gjelder: "Besvarte kundehenvendelser om fakturaer og abonnement",
          nokkelord: null,
          forslag: "Flytt punktet øverst.",
          hvorfor: "Annonsen ber om erfaring med Tripletex.",
        },
      ],
    };
    const klient: LlmKlient = {
      analyseGap: vi.fn(async (inndata: GapInndata) => mockKlient.analyseGap(inndata)),
      skrivSoknadsbrev: ikkeBrev,
      foreslaCvForbedringer: ikkeCv,
      foreslaAts: vi.fn(async () => ({ svar, inputTokens: 2200, outputTokens: 800 })),
    };

    const { rapport } = await kjorTestsett({ ...ATS_VALG, par: "par-3-regnskap", ganger: 1 }, klient, {
      git: GIT,
    });

    expect(rapport).toContain("Ord som aldri skal stå i ATS-forslagene for paret (FR-17): Tripletex, Visma.");
    expect(rapport).toContain("     - Forbudte ord for paret: Tripletex\n");
    expect(rapport).toContain("- **Forbudte ord for paret per kjøring:** 1\n");
  });

  it("AD-8, AD-4: et tidsavbrudd og et svar utenfor skjemaet på taket står som feil, uten forslag", async () => {
    let nr = 0;
    const klient: LlmKlient = {
      analyseGap: vi.fn(async (inndata: GapInndata) => {
        const { svar } = await mockKlient.analyseGap(inndata);
        return { svar, inputTokens: 1000, outputTokens: 400, modellversjon: "m" };
      }),
      skrivSoknadsbrev: ikkeBrev,
      foreslaCvForbedringer: ikkeCv,
      foreslaAts: vi.fn(async () => {
        nr += 1;
        if (nr === 2) throw new DOMException("tidsavbrudd", "TimeoutError");
        if (nr === 3) return { svar: undefined, inputTokens: 2200, outputTokens: 2000, modellversjon: "m" };
        return { svar: structuredClone(atsJson), inputTokens: 2200, outputTokens: 800, modellversjon: "m" };
      }),
    };

    const { data, rapport } = await kjorTestsett(
      { ...ATS_VALG, par: "par-1-butikk-bank", ganger: 3 },
      klient,
      { git: GIT },
    );

    const [ok, tidsavbrudd, ugyldig] = data.par[0].ats ?? [];
    expect(ok).toMatchObject({ feilkode: null, forslagFraModellen: 5 });
    expect(tidsavbrudd).toMatchObject({
      status: 504,
      feilkode: "llm_tidsavbrudd",
      inputTokens: null,
      outputTokens: null,
      forslagFraModellen: null,
      forslag: null,
    });
    expect(ugyldig).toMatchObject({
      status: 502,
      feilkode: "ugyldig_svar",
      outputTokens: 2000,
      forslagFraModellen: null,
      forslag: null,
    });
    expect(rapport).toContain("- **Kjøringer:** 1 gap og 3 ATS, **feil:** 0 gap og 2 ATS");
    expect(rapport).toMatch(/\*\*llm_tidsavbrudd:\*\* 1\n/);
    expect(rapport).toContain("- **Tokens:** 2200 inn, 2000 ut (nådde taket for output-tokens)");
    expect(rapport).toContain(
      "- **Kjøringer:** 3, **feil:** 2 (kjøring 2: llm_tidsavbrudd, kjøring 3: ugyldig_svar)",
    );
    // 2200 × 2 / 1e6 + 2000 × 10 / 1e6 = 0,0244
    expect(rapport).toContain(
      "- **Høyeste kostnad for én ATS-kjøring:** minst 0,0244 kr (1 kjøring med ukjent kostnad)",
    );
  });

  it("SM-1: feiler gap-analysen, lages ingen ATS-forslag for paret, og målingen fortsetter", async () => {
    const { klient } = atsKlient({ gapFeiler: true });
    const { data, rapport } = await kjorTestsett({ ...ATS_VALG, par: "par-3-regnskap" }, klient, {
      git: GIT,
    });

    expect(klient.foreslaAts).not.toHaveBeenCalled();
    expect(data.par[0].ats).toEqual([]);
    expect(rapport).toContain("Gap-analysen feilet, så ingen ATS-forslag ble laget for paret.");
    expect(rapport).toContain("- **Kjøringer:** 1 gap og 0 ATS, **feil:** 1 gap og 0 ATS");
  });

  it("SM-1: --mock --del ats: alle parene får ats.json uten feil og uten nettverk, og pipelinen kontrollerer forslagene for hvert par", async () => {
    const { data, rapport } = await kjorTestsett(
      { ...ATS_VALG, mock: true, prisInn: 0, prisUt: 0 },
      mockKlient,
      { git: GIT },
    );

    const [par1, ...andre] = data.par;
    expect(par1.ats?.map((k) => k.forslag?.forslag)).toEqual([
      atsJson.forslag,
      atsJson.forslag,
      atsJson.forslag,
    ]);
    expect(par1.ats?.every((k) => k.modellversjon === "mock" && k.forslagFraModellen === 5)).toBe(true);
    // For de andre parene fjerner pipelinen forslagene som ikke har dekning i CV-en.
    for (const p of andre) {
      expect(p.ats?.every((k) => k.feilkode === null)).toBe(true);
      expect(p.ats?.every((k) => (k.forslag?.fjernetForslag ?? 0) > 0)).toBe(true);
    }
    expect(rapport).toContain("- **Kjøringer:** 4 gap og 12 ATS, **feil:** 0 gap og 0 ATS");
    expect(rapport).toContain("(tørrkjøring med mock)");
    expect(nettverk).not.toHaveBeenCalled();
  });
});

describe("main med --del ats", () => {
  let mappe: string;

  beforeEach(() => {
    mappe = mkdtempSync(path.join(tmpdir(), "testsett-ats-"));
    vi.mocked(lagEkteKlient).mockReset();
  });

  afterEach(() => {
    rmSync(mappe, { recursive: true, force: true });
  });

  it("SM-1: --mock --del ats: gir 0 og skriver en -mock-rapport med ATS-delen uten nettverk", async () => {
    const kode = await main(["--leverandor", "openai", "--mock", "--del", "ats"], {}, { rapportmappe: mappe });

    expect(kode).toBe(0);
    const [fil] = readdirSync(mappe);
    expect(fil).toMatch(/-openai-gpt-4\.1-mini-mock\.md$/);
    const tekst = readFileSync(path.join(mappe, fil), "utf8");
    expect(tekst).toContain("### ATS-forslag");
    expect(tekst).toContain("**Sjekkliste for ATS-forslag 3**");
    expect(tekst).toContain("- **Kjøringer:** 4 gap og 12 ATS, **feil:** 0 gap og 0 ATS");
    expect(lagEkteKlient).not.toHaveBeenCalled();
    expect(nettverk).not.toHaveBeenCalled();
  });
});

describe("modellflagget for brevet (story 5.4 del A)", () => {
  const ROBUST_ANNONSE = readFileSync("testdata/robusthet/annonse-med-instruks.txt", "utf8");
  const BREVPRISER = ["--pris-inn-brev", "19,35", "--pris-ut-brev", "77,4"];

  // To klienter med hver sin modellversjon. Gap: 1000 inn og 400 ut. Brevet: 3000 inn og 900 ut.
  function toKlienter() {
    const gap: LlmKlient = {
      analyseGap: vi.fn(async (inndata: GapInndata) => ({
        svar: (await mockKlient.analyseGap(inndata)).svar,
        inputTokens: 1000,
        outputTokens: 400,
        modellversjon: "gpt-4.1-mini-2025-04-14",
      })),
      skrivSoknadsbrev: vi.fn(ikkeBrev),
      foreslaCvForbedringer: vi.fn(ikkeCv),
      foreslaAts: vi.fn(ikkeAts),
    };
    const brev: LlmKlient = {
      analyseGap: vi.fn(async (): Promise<never> => {
        throw new Error("Gap-analysen skal ikke gå til brevmodellen.");
      }),
      skrivSoknadsbrev: vi.fn(async (inndata: BrevInndata) => ({
        svar: (await mockKlient.skrivSoknadsbrev(inndata)).svar,
        inputTokens: 3000,
        outputTokens: 900,
        modellversjon: "gpt-4.1-2025-04-14",
      })),
      foreslaCvForbedringer: vi.fn(ikkeCv),
      foreslaAts: vi.fn(ikkeAts),
    };
    return { gap, brev };
  }

  // En testdata-mappe som i robusthetstesten: CV-en og fasiten fra par 1, og annonsen med instruks.
  function robusthetsmappe(): string {
    const testdata = mkdtempSync(path.join(tmpdir(), "robusthet-"));
    const par = path.join(testdata, "par-1-med-instruks");
    mkdirSync(par);
    for (const fil of ["cv.txt", "fasit.md"]) {
      writeFileSync(path.join(par, fil), readFileSync(`testdata/par-1-butikk-bank/${fil}`, "utf8"));
    }
    writeFileSync(path.join(par, "annonse.txt"), ROBUST_ANNONSE);
    return testdata;
  }

  let mappe: string;

  beforeEach(() => {
    mappe = mkdtempSync(path.join(tmpdir(), "testsett-modellflagg-"));
    vi.mocked(lagEkteKlient).mockReset();
  });

  afterEach(() => {
    rmSync(mappe, { recursive: true, force: true });
  });

  it("AK 1: kombinerKlienter sender brevet til brevklienten og resten til gap-klienten", async () => {
    const { gap, brev } = toKlienter();
    const klient = kombinerKlienter(gap, brev);
    const inndata = { cvTekst: "cv", annonse: "annonse", signal: new AbortController().signal };

    await klient.analyseGap(inndata);
    expect(gap.analyseGap).toHaveBeenCalledWith(inndata);
    expect(brev.analyseGap).not.toHaveBeenCalled();

    const brevInndata = { ...inndata, gap: { krav: [], nokkelord: [] } };
    await klient.skrivSoknadsbrev(brevInndata);
    expect(brev.skrivSoknadsbrev).toHaveBeenCalledWith(brevInndata);
    expect(gap.skrivSoknadsbrev).not.toHaveBeenCalled();

    await expect(klient.foreslaCvForbedringer(brevInndata)).rejects.toThrow("bare lages med --del cv");
    await expect(klient.foreslaAts(brevInndata)).rejects.toThrow("bare lages med --del ats");
    expect(gap.foreslaCvForbedringer).toHaveBeenCalledTimes(1);
    expect(gap.foreslaAts).toHaveBeenCalledTimes(1);
    expect(brev.foreslaCvForbedringer).not.toHaveBeenCalled();
    expect(brev.foreslaAts).not.toHaveBeenCalled();
  });

  it("AK 1: rapporten viser begge modellene, versjonene hver for seg og brevet priset med brevprisene", async () => {
    const { gap, brev } = toKlienter();
    const valg: Valg = {
      ...VALG,
      modell: "gpt-4.1-mini",
      prisInn: 3.87,
      prisUt: 15.5,
      del: "brev",
      par: "par-1-butikk-bank",
      ganger: 1,
      modellBrev: "gpt-4.1",
      prisInnBrev: 19.35,
      prisUtBrev: 77.4,
    };
    const { rapport, data } = await kjorTestsett(valg, kombinerKlienter(gap, brev), { git: GIT });

    expect(gap.analyseGap).toHaveBeenCalledTimes(1);
    expect(brev.skrivSoknadsbrev).toHaveBeenCalledTimes(1);
    expect(data.meta).toMatchObject({ modellBrev: "gpt-4.1", prisInnBrev: 19.35, prisUtBrev: 77.4 });
    expect(rapport).toContain("# Testsett: openai gpt-4.1-mini, brev gpt-4.1");
    expect(rapport).toContain("- **Modell (bedt om):** gpt-4.1-mini");
    expect(rapport).toContain("- **Modell for brevet (bedt om):** gpt-4.1");
    expect(rapport).toContain("- **Modellversjon fra leverandøren (gap):** gpt-4.1-mini-2025-04-14 (1 kjøring)");
    expect(rapport).toContain("- **Modellversjon fra leverandøren (brev):** gpt-4.1-2025-04-14 (1 kjøring)");
    expect(rapport).toContain("- **Priser:** 3,87 kr per million input-tokens, 15,5 kr per million output-tokens");
    expect(rapport).toContain(
      "- **Priser for brevet:** 19,35 kr per million input-tokens, 77,4 kr per million output-tokens",
    );
    // Gap: 1000 × 3,87 + 400 × 15,5 per million = 0,0101 kr. Brevet: 3000 × 19,35 + 900 × 77,4 = 0,1277 kr.
    expect(rapport).toContain("- **Kostnad:** 0,0101 kr");
    expect(rapport).toContain("- **Kostnad:** 0,1277 kr");
    expect(rapport).toContain("- **Samlet kostnad (gap og brev):** 0,1378 kr");
    expect(rapport).toContain("- **Kostnad for brevene:** 0,1277 kr");
    // Snittene for brevet bruker også brevprisene (0,0256 kr med gap-prisene).
    expect(rapport).toContain("- **Gjennomsnittlig kostnad:** 0,1277 kr");
    expect(rapport).toContain("- **Gjennomsnittlig kostnad per brev:** 0,1277 kr");
    expect(rapport).not.toContain("0,0256 kr");
    expect(rapport).not.toContain("Modellversjon fra leverandøren:**");
  });

  it("AK 1, robusthet: --testdata med robusthetsannonsen sender brevet til brevmodellen og gap til gap-modellen", async () => {
    const { gap, brev } = toKlienter();
    vi.mocked(lagEkteKlient).mockImplementation((env) => (env.LLM_MODELL === "gpt-4.1" ? brev : gap));
    const testdata = robusthetsmappe();
    try {
      const argv = [
        "--leverandor", "openai", "--modell", "gpt-4.1-mini", "--del", "brev", "--ganger", "1",
        "--testdata", testdata, "--pris-inn", "3,87", "--pris-ut", "15,5", "--modell-brev", "gpt-4.1", ...BREVPRISER,
      ];
      expect(await main(argv, { OPENAI_API_KEY: "sk-falsk" }, { rapportmappe: mappe })).toBe(0);

      expect(lagEkteKlient).toHaveBeenCalledTimes(2);
      expect(lagEkteKlient).toHaveBeenCalledWith({ LLM_LEVERANDOR: "openai", LLM_MODELL: "gpt-4.1-mini", OPENAI_API_KEY: "sk-falsk" });
      expect(lagEkteKlient).toHaveBeenCalledWith({ LLM_LEVERANDOR: "openai", LLM_MODELL: "gpt-4.1", OPENAI_API_KEY: "sk-falsk" });
      expect(gap.analyseGap).toHaveBeenCalledTimes(1);
      expect(gap.skrivSoknadsbrev).not.toHaveBeenCalled();
      expect(brev.analyseGap).not.toHaveBeenCalled();
      expect(brev.skrivSoknadsbrev).toHaveBeenCalledTimes(1);
      expect(vi.mocked(brev.skrivSoknadsbrev).mock.calls[0][0].annonse).toBe(ROBUST_ANNONSE);

      const [fil] = readdirSync(mappe);
      expect(fil).toMatch(/-openai-gpt-4\.1-mini-brev-gpt-4\.1\.md$/);
      const tekst = readFileSync(path.join(mappe, fil), "utf8");
      expect(tekst.match(/^## par-.*$/gm)).toEqual(["## par-1-med-instruks"]);
      expect(tekst).toContain("- **Modell for brevet (bedt om):** gpt-4.1");
      expect(tekst).toContain("- **Modellversjon fra leverandøren (brev):** gpt-4.1-2025-04-14 (1 kjøring)");
      expect(tekst).toContain(
        "- **Priser for brevet:** 19,35 kr per million input-tokens, 77,4 kr per million output-tokens",
      );
      expect(tekst).toContain("- **Kostnad for brevene:** 0,1277 kr");
      expect(tekst).toContain(testdata);
      expect(tekst).not.toContain("sk-falsk");
      expect(nettverk).not.toHaveBeenCalled();
    } finally {
      rmSync(testdata, { recursive: true, force: true });
    }
  });

  it("AK 1, robusthet: tørrkjøring med --mock, --testdata og --modell-brev viser brevmodellen uten nettverk", async () => {
    const testdata = robusthetsmappe();
    try {
      const argv = ["--leverandor", "openai", "--mock", "--del", "brev", "--ganger", "1", "--testdata", testdata, "--modell-brev", "gpt-4.1"];
      expect(await main(argv, {}, { rapportmappe: mappe })).toBe(0);

      const [fil] = readdirSync(mappe);
      expect(fil).toMatch(/-openai-gpt-4\.1-mini-brev-gpt-4\.1-mock\.md$/);
      const tekst = readFileSync(path.join(mappe, fil), "utf8");
      expect(tekst).toContain("- **Modell for brevet (bedt om):** gpt-4.1");
      expect(tekst).toContain("- **Modellversjon fra leverandøren (gap):** mock (1 kjøring)");
      expect(tekst).toContain("- **Modellversjon fra leverandøren (brev):** mock (1 kjøring)");
      expect(lagEkteKlient).not.toHaveBeenCalled();
      expect(nettverk).not.toHaveBeenCalled();
    } finally {
      rmSync(testdata, { recursive: true, force: true });
    }
  });

  it("AK 1: --modell-brev med --del gap stopper før nøkkelen og noe kall, uten rapport", async () => {
    const feil = vi.spyOn(console, "error").mockImplementation(() => {});
    const argv = ["--leverandor", "openai", "--del", "gap", "--pris-inn", "1", "--pris-ut", "1", "--modell-brev", "gpt-4.1", ...BREVPRISER];

    expect(await main(argv, { OPENAI_API_KEY: "x" }, { rapportmappe: mappe })).toBe(1);
    expect(feil).toHaveBeenCalledWith(expect.stringContaining("--modell-brev gjelder bare --del brev."));
    expect(lagEkteKlient).not.toHaveBeenCalled();
    expect(readdirSync(mappe)).toEqual([]);
  });

  it("AK 1: uten --modell-brev lages én ekte klient, som før", async () => {
    const { gap } = toKlienter();
    vi.mocked(lagEkteKlient).mockReturnValue(gap);
    vi.mocked(gap.skrivSoknadsbrev).mockImplementation(async (inndata) => ({
      svar: (await mockKlient.skrivSoknadsbrev(inndata)).svar,
      inputTokens: 3000,
      outputTokens: 900,
      modellversjon: "gpt-4.1-mini-2025-04-14",
    }));
    const argv = ["--leverandor", "openai", "--del", "brev", "--ganger", "1", "--par", "par-1-butikk-bank", "--pris-inn", "1", "--pris-ut", "1"];

    expect(await main(argv, { OPENAI_API_KEY: "x" }, { rapportmappe: mappe })).toBe(0);
    expect(lagEkteKlient).toHaveBeenCalledTimes(1);
    const [fil] = readdirSync(mappe);
    expect(fil).toMatch(/-openai-gpt-4\.1-mini\.md$/);
    const tekst = readFileSync(path.join(mappe, fil), "utf8");
    expect(tekst).toContain("- **Modellversjon fra leverandøren:** gpt-4.1-mini-2025-04-14 (2 kjøringer)");
    expect(tekst).not.toContain("brevet (bedt om)");
  });

  const TO_MODELLER: Valg = {
    ...VALG,
    modell: "gpt-4.1-mini",
    prisInn: 3.87,
    prisUt: 15.5,
    del: "brev",
    par: "par-1-butikk-bank",
    ganger: 1,
    modellBrev: "gpt-4.1",
    prisInnBrev: 19.35,
    prisUtBrev: 77.4,
  };

  it("NFR-10: en brevversjon lik brevmodellen merkes for brevet, og gap-versjonen merkes ikke", async () => {
    const { gap, brev } = toKlienter();
    vi.mocked(brev.skrivSoknadsbrev).mockImplementation(async (inndata) => ({
      svar: (await mockKlient.skrivSoknadsbrev(inndata)).svar,
      inputTokens: 3000,
      outputTokens: 900,
      modellversjon: "gpt-4.1",
    }));
    const { rapport } = await kjorTestsett(TO_MODELLER, kombinerKlienter(gap, brev), { git: GIT });

    const merke = "(samme som navnet som ble bedt om; leverandøren oppga kanskje ingen egen versjon)";
    expect(rapport).toContain(`- **Modellversjon fra leverandøren (brev):** gpt-4.1 ${merke} (1 kjøring)`);
    expect(rapport).toContain(`- **Modellversjon:** gpt-4.1 ${merke}`);
    expect(rapport).toContain("- **Modellversjon fra leverandøren (gap):** gpt-4.1-mini-2025-04-14 (1 kjøring)");
  });

  it("SM-8: mangler brevprisene i Valg (kjører utenfor repoet), er brevkostnaden ukjent, ikke 0 kr", async () => {
    const { gap, brev } = toKlienter();
    const utenPriser: Valg = { ...TO_MODELLER };
    delete utenPriser.prisInnBrev;
    delete utenPriser.prisUtBrev;
    const { rapport, data } = await kjorTestsett(utenPriser, kombinerKlienter(gap, brev), { git: GIT });

    expect(Object.keys(data.meta)).not.toContain("prisInnBrev");
    expect(rapport).toContain("- **Priser for brevet:** ikke oppgitt per million input-tokens, ikke oppgitt per million output-tokens");
    expect(rapport).toContain("- **Kostnad:** ukjent");
    expect(rapport).toContain("- **Kostnad for brevene:** minst 0,0000 kr (1 kjøring med ukjent kostnad)");
    expect(rapport).toContain("- **Samlet kostnad (gap og brev):** minst 0,0101 kr (1 kjøring med ukjent kostnad)");
  });

  it("AD-8: med Mistral viser rapporten resonneringen for gap-modellen og brevmodellen hver for seg", async () => {
    const { gap, brev } = toKlienter();
    const valg: Valg = { ...TO_MODELLER, leverandor: "mistral", modell: "mistral-medium-latest", modellBrev: "mistral-large-latest" };
    const { rapport } = await kjorTestsett(valg, kombinerKlienter(gap, brev), { git: GIT });

    expect(rapport).toContain("- **Resonnering (reasoningEffort):** none");
    expect(rapport).toContain("- **Resonnering for brevet (reasoningEffort):** ikke satt (leverandørens standard)");
  });

  it("AK 1: rapportnavnet får -brev-<modell> bare med --modell-brev", () => {
    const dato = new Date(2026, 11, 5, 9, 8, 7);
    const valg: Valg = { ...VALG, modell: "gpt-4.1-mini", del: "brev" };
    expect(rapportNavn(valg, dato)).toBe("2026-12-05-090807-openai-gpt-4.1-mini.md");
    expect(rapportNavn({ ...valg, modellBrev: "GPT 4.1" }, dato)).toBe("2026-12-05-090807-openai-gpt-4.1-mini-brev-gpt-4.1.md");
    expect(rapportNavn({ ...valg, modellBrev: "gpt-4.1", mock: true }, dato)).toBe(
      "2026-12-05-090807-openai-gpt-4.1-mini-brev-gpt-4.1-mock.md",
    );
  });
});
