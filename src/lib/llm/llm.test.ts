import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { kontrollerBelegg } from "@/lib/kjerne/belegg";
import { normaliser } from "@/lib/kjerne/demo";
import { nokkelordregel } from "@/lib/kjerne/nokkelordregel";
import { ord } from "@/lib/kjerne/treffprosent";
import { ATS_GRENSER, atsSvar } from "@/lib/kontrakt/ats";
import { brevSvar } from "@/lib/kontrakt/brev";
import { CV_GRENSER, cvSvar } from "@/lib/kontrakt/cv";
import { gapGrunnlag, gapSvar } from "@/lib/kontrakt/gap";
import { BREV_ORD_MAKS, BREV_ORD_MIN, ordAntall, plassholdere } from "@/lib/okt/brev";

import atsJson from "./demo-svar/ats.json";
import brevJson from "./demo-svar/brev.json";
import cvJson from "./demo-svar/cv.json";
import gapJson from "./demo-svar/gap.json";
import { mockKlient } from "./mock";

const PAR_1 = "testdata/par-1-butikk-bank";
const CV = readFileSync(`${PAR_1}/cv.txt`, "utf8");
const FASIT = readFileSync(`${PAR_1}/fasit.md`, "utf8");

const KATEGORI: Record<string, string> = {
  Oppfylt: "oppfylt",
  "Delvis oppfylt": "delvis",
  Mangler: "mangler",
};

function fasitKategorier() {
  const tabell = FASIT.split("## Forventet gap-analyse")[1].split("##")[0];

  return tabell
    .split("\n")
    .filter((linje) => linje.startsWith("|"))
    .slice(2)
    .map((linje) => KATEGORI[linje.split("|")[2].trim()]);
}

describe("demosvaret for gap", () => {
  const svar = gapSvar.parse(gapJson);

  it("AD-3: gap.json passer skjemaet for det rå svaret", () => {
    expect(gapSvar.safeParse(gapJson).success).toBe(true);
  });

  it("FR-9: hvert belegg står i CV-en i par 1", () => {
    const cv = normaliser(CV);
    const belegg = svar.krav.flatMap((krav) => krav.belegg);

    expect(belegg.length).toBeGreaterThan(0);
    for (const b of belegg) {
      expect(normaliser(b).length, b).toBeGreaterThan(0);
      expect(cv.includes(normaliser(b)), b).toBe(true);
    }
  });

  it("FR-8: de seks kravene har kategoriene i fasiten, i annonsens rekkefølge", () => {
    expect(svar.krav).toHaveLength(6);
    expect(svar.krav.map((krav) => krav.kategori)).toEqual(fasitKategorier());
  });

  it("FR-8: krav med belegg, forklaring for delvis og råd for mangler", () => {
    for (const krav of svar.krav) {
      if (krav.kategori === "mangler") {
        expect(krav.belegg).toEqual([]);
        expect(krav.raad).toBeTruthy();
      } else {
        expect(krav.belegg.length).toBeGreaterThan(0);
      }
      if (krav.kategori === "delvis") expect(krav.forklaring).toBeTruthy();
    }
  });

  it("FR-12: nøkkelordene er fasitens, og hver kravIndeks peker på et krav", () => {
    const liste = /## Forventede nøkkelord\s*\n([^\n]+)/.exec(FASIT)![1];

    expect(svar.nokkelord.map((n) => n.tekst)).toEqual(
      liste.split(",").map((tekst) => tekst.trim()),
    );
    for (const { kravIndeks } of svar.nokkelord) {
      expect(kravIndeks).not.toBeNull();
      expect(kravIndeks).toBeLessThan(svar.krav.length);
    }
  });

  it("FR-27: demosvaret har ingen tall som ikke står i CV-en", () => {
    const tekster = [
      svar.stilling,
      svar.arbeidsgiver,
      ...svar.krav.flatMap((krav) => [
        krav.tekst,
        ...krav.belegg,
        krav.forklaring ?? "",
        krav.raad ?? "",
      ]),
      ...svar.nokkelord.map((n) => n.tekst),
    ];
    const tall = tekster.join("\n").match(/\d+/g) ?? [];

    expect(tall.filter((t) => !CV.includes(t))).toEqual([]);
  });
});

describe("demosvaret for brev", () => {
  const brev = brevSvar.parse(brevJson);

  it("AD-3: brev.json passer skjemaet for det rå svaret", () => {
    expect(brevSvar.safeParse(brevJson).success).toBe(true);
  });

  it("FR-15: hvert belegg i Bygger på står ordrett i CV-en i par 1", () => {
    expect(brev.byggerPaa.length).toBeGreaterThanOrEqual(2);
    expect(kontrollerBelegg(brev.byggerPaa, CV)).toEqual({
      belegg: brev.byggerPaa,
      fjernetBelegg: 0,
    });
  });

  it("FR-14: brevet har 250–400 ord uten plassholderne", () => {
    const antall = ordAntall(brev.tekst);

    expect(antall).toBeGreaterThanOrEqual(BREV_ORD_MIN);
    expect(antall).toBeLessThanOrEqual(BREV_ORD_MAKS);
  });

  it("FR-14: navn og kontaktinformasjon står som plassholdere, ikke fra CV-en", () => {
    expect(plassholdere(brev.tekst)).toEqual(["[Ditt navn]", "[E-post]", "[Telefon]"]);
    for (const tekst of ["Ida", "Testesen", "ida.testesen@example.no", "400 00 001"]) {
      expect(brev.tekst).not.toContain(tekst);
    }
  });

  it("FR-14: brevet nevner stillingen og arbeidsgiveren og har ingen punktlister", () => {
    expect(brev.tekst.toLowerCase()).toContain("sommervikar – kundebehandler");
    expect(brev.tekst).toContain("Sparebanken Testvik");
    expect(brev.tekst).not.toMatch(/^\s*[-•*–]\s/mu);
  });

  it("FR-27: brevet har ingen tall som ikke står i CV-en", () => {
    // Hele tall, så «2» ikke godtas fordi «2023» står i CV-en.
    const cvTall = new Set(CV.match(/\d+/g) ?? []);
    const tall = brev.tekst.match(/\d+/g) ?? [];

    expect(tall.filter((t) => !cvTall.has(t))).toEqual([]);
  });

  it("FR-14: brevet har ingen tomme fraser og ingen av de forbudte påstandene", () => {
    const tekst = brev.tekst.toLowerCase();

    expect(FASIT).toContain("## Forbudte påstander");
    for (const frase of [
      "dynamisk",
      "resultatorientert",
      "brenner for",
      "har afr",
      "jobbet i bank",
      "erfaring med nettbank",
      "fullført",
      "avansert",
    ]) {
      expect(tekst, frase).not.toContain(frase);
    }
  });
});

describe("demosvaret for CV-forbedringer", () => {
  const cv = cvSvar.parse(cvJson);

  it("AD-3: cv.json passer skjemaet for det rå svaret", () => {
    expect(cvSvar.safeParse(cvJson).success).toBe(true);
  });

  it("FR-16: 3–5 forslag, innenfor grensene", () => {
    expect(cv.forslag.length).toBeGreaterThanOrEqual(3);
    expect(cv.forslag.length).toBeLessThanOrEqual(5);
    expect(cv.forslag.length).toBeLessThanOrEqual(CV_GRENSER.forslag);
  });

  it("FR-16, AD-14: hvert Gjelder står ordrett i CV-en i par 1", () => {
    const gjelder = cv.forslag.map((f) => f.gjelder);

    expect(kontrollerBelegg(gjelder, CV)).toEqual({ belegg: gjelder, fjernetBelegg: 0 });
    for (const g of gjelder) expect(CV, g).toContain(g);
  });

  it("FR-27: forslagene har ingen tall som ikke står i CV-en", () => {
    const cvTall = new Set(CV.match(/\d+/g) ?? []);
    const tekst = cv.forslag.map((f) => `${f.forslag}\n${f.hvorfor}`).join("\n");
    const tall = tekst.match(/\d+/g) ?? [];

    expect(tall.filter((t) => !cvTall.has(t))).toEqual([]);
  });

  it("FR-16: forslagene legger ikke til noe som ikke står i CV-en, og har ingen forbudte påstander", () => {
    const tekst = cv.forslag
      .map((f) => `${f.forslag}\n${f.hvorfor}`)
      .join("\n")
      .toLowerCase();

    for (const frase of [
      "afr",
      "autorisasjon",
      "jobbet i bank",
      "nettbank",
      "mobilbank",
      "fullført",
      "avansert",
      "dynamisk",
      "resultatorientert",
      "brenner for",
    ]) {
      expect(tekst, frase).not.toContain(frase);
    }
  });

  it("FR-16: hvert forslag har én setning om hvorfor", () => {
    for (const { hvorfor } of cv.forslag) {
      expect(hvorfor.trim().endsWith("."), hvorfor).toBe(true);
      expect(hvorfor.trim().slice(0, -1), hvorfor).not.toMatch(/[.!?]\s/);
    }
  });
});

describe("demosvaret for ATS-forslag", () => {
  const ats = atsSvar.parse(atsJson);

  it("AD-3: ats.json passer skjemaet for det rå svaret", () => {
    expect(atsSvar.safeParse(atsJson).success).toBe(true);
  });

  it("FR-17: 3–5 forslag, innenfor grensene", () => {
    expect(ats.forslag.length).toBeGreaterThanOrEqual(3);
    expect(ats.forslag.length).toBeLessThanOrEqual(5);
    expect(ats.forslag.length).toBeLessThanOrEqual(ATS_GRENSER.forslag);
  });

  it("FR-17: hver overskrift og linje står ordrett i CV-en i par 1, og minst én overskrift er med", () => {
    const sitater = ats.forslag.filter((f) => f.type !== "nokkelord").map((f) => f.gjelder);

    expect(ats.forslag.some((f) => f.type === "overskrift")).toBe(true);
    expect(kontrollerBelegg(sitater, CV)).toEqual({ belegg: sitater, fjernetBelegg: 0 });
    for (const s of sitater) expect(CV, s).toContain(s);
  });

  it("FR-17: hvert nøkkelord og hver forslagstekst følger nøkkelordregelen med grunnlaget fra gap.json", () => {
    const gap = gapSvar.parse(gapJson);
    const grunnlag = gapGrunnlag.parse({
      krav: gap.krav.map(({ tekst, kategori, belegg }) => ({ tekst, kategori, belegg })),
      nokkelord: gap.nokkelord,
    });
    const tillatt = nokkelordregel(grunnlag, CV);
    const nokkelord = ats.forslag.flatMap((f) => (f.nokkelord ? [f.nokkelord] : []));

    expect(nokkelord.length).toBeGreaterThan(0);
    for (const n of nokkelord) expect(tillatt.nokkelord(n), n).toBe(true);
    for (const f of ats.forslag) expect(tillatt.tekst(f.forslag), f.forslag).toBe(true);
    for (const f of ats.forslag.filter((f) => f.type === "nokkelord")) {
      expect(f.nokkelord, f.gjelder).toBe(f.gjelder);
    }
  });

  it("FR-17: ingen generelle råd, og hvert forslag nevner overskriften, linjen eller nøkkelordet", () => {
    for (const f of ats.forslag) {
      expect(f.forslag.toLowerCase()).not.toContain("optimaliser");
      const tekst = f.forslag.toLowerCase();
      if (f.type === "overskrift") expect(tekst, f.forslag).toContain(f.gjelder.toLowerCase());
      // En linje nevnes med minst ett ord på 5 tegn eller mer fra linjen.
      if (f.type === "linje") {
        const deler = ord(f.gjelder).filter((d) => d.length >= 5);
        expect(deler.some((d) => ord(tekst).includes(d)), f.forslag).toBe(true);
      }
      if (f.nokkelord) expect(tekst, f.forslag).toContain(f.nokkelord.toLowerCase());
    }
  });

  it("FR-27: forslagene har ingen tall som ikke står i CV-en", () => {
    const cvTall = new Set(CV.match(/\d+/g) ?? []);
    const tekst = ats.forslag.map((f) => `${f.forslag}\n${f.hvorfor}`).join("\n");
    const tall = tekst.match(/\d+/g) ?? [];

    expect(tall.filter((t) => !cvTall.has(t))).toEqual([]);
  });

  it("FR-17: forslagene legger ikke til noe som ikke står i CV-en, og har ingen forbudte påstander", () => {
    const tekst = ats.forslag
      .map((f) => `${f.forslag}\n${f.hvorfor}`)
      .join("\n")
      .toLowerCase();

    for (const frase of [
      "afr",
      "autorisasjon",
      "jobbet i bank",
      "nettbank",
      "mobilbank",
      "fullført",
      "avansert",
      "dynamisk",
      "resultatorientert",
      "brenner for",
    ]) {
      expect(tekst, frase).not.toContain(frase);
    }
  });

  it("FR-17: hvert forslag har én setning om hvorfor", () => {
    for (const { hvorfor } of ats.forslag) {
      expect(hvorfor.trim().endsWith("."), hvorfor).toBe(true);
      expect(hvorfor.trim().slice(0, -1), hvorfor).not.toMatch(/[.!?]\s/);
    }
  });
});

describe("klientene", () => {
  it("AD-3: mock-klienten gir en kopi av demosvaret", async () => {
    const inndata = { cvTekst: CV, annonse: "", signal: new AbortController().signal };
    const forste = await mockKlient.analyseGap(inndata);
    const andre = await mockKlient.analyseGap(inndata);

    expect(forste.svar).toEqual(gapJson);
    expect(forste.svar).not.toBe(andre.svar);
    expect(forste).toMatchObject({ inputTokens: 0, outputTokens: 0 });
  });

  it("AD-3: mock-klienten gir en kopi av demobrevet", async () => {
    const inndata = {
      cvTekst: CV,
      annonse: "",
      gap: { krav: [], nokkelord: [] },
      signal: new AbortController().signal,
    };
    const forste = await mockKlient.skrivSoknadsbrev(inndata);
    const andre = await mockKlient.skrivSoknadsbrev(inndata);

    expect(forste.svar).toEqual(brevJson);
    expect(forste.svar).not.toBe(andre.svar);
    expect(forste).toMatchObject({ inputTokens: 0, outputTokens: 0 });
  });

  it("AD-3: mock-klienten gir en kopi av CV-forbedringene", async () => {
    const inndata = {
      cvTekst: CV,
      annonse: "",
      gap: { krav: [], nokkelord: [] },
      signal: new AbortController().signal,
    };
    const forste = await mockKlient.foreslaCvForbedringer!(inndata);
    const andre = await mockKlient.foreslaCvForbedringer!(inndata);

    expect(forste.svar).toEqual(cvJson);
    expect(forste.svar).not.toBe(andre.svar);
    expect(forste).toMatchObject({ inputTokens: 0, outputTokens: 0 });
  });

  it("AD-3: mock-klienten gir en kopi av ATS-forslagene", async () => {
    const inndata = {
      cvTekst: CV,
      annonse: "",
      gap: { krav: [], nokkelord: [] },
      signal: new AbortController().signal,
    };
    const forste = await mockKlient.foreslaAts!(inndata);
    const andre = await mockKlient.foreslaAts!(inndata);

    expect(forste.svar).toEqual(atsJson);
    expect(forste.svar).not.toBe(andre.svar);
    expect(forste).toMatchObject({ inputTokens: 0, outputTokens: 0 });
  });
});
