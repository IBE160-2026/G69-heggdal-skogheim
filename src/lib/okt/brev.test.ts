import { describe, expect, it } from "vitest";

import type { GapAnalyse } from "@/lib/kontrakt/gap";

import { lagGapGrunnlag, ordAntall, plassholdere } from "./brev";

describe("plassholdere", () => {
  it("UX-DR16: plassholderne uten duplikater, i den rekkefølgen de står", () => {
    expect(
      plassholdere("[Ditt navn]\n[E-post] | [Telefon]\n\nHilsen\n[Ditt navn]"),
    ).toEqual(["[Ditt navn]", "[E-post]", "[Telefon]"]);
  });

  it("UX-DR16: uten plassholdere gir en tom liste", () => {
    expect(plassholdere("Et brev uten noe å fylle inn.")).toEqual([]);
  });

  it("UX-DR16: klammer over flere linjer eller over 40 tegn er ikke plassholdere", () => {
    expect(plassholdere(`[to\nlinjer] [${"a".repeat(41)}] []`)).toEqual([]);
  });

  it("UX-DR16: klammer uten bokstaver er ikke plassholdere og telles som ord", () => {
    expect(plassholdere("Siden [2023] har jeg [Ditt navn]")).toEqual(["[Ditt navn]"]);
    expect(ordAntall("Siden [2023] har jeg [Ditt navn]")).toBe(4);
  });
});

describe("ordAntall", () => {
  it("UX-DR16: plassholderne telles ikke", () => {
    expect(ordAntall("[Ditt navn]\n[E-post] | [Telefon]\n\nJeg søker på stillingen.")).toBe(4);
  });

  it("UX-DR16: tankestreker og skilletegn alene er ikke ord", () => {
    expect(ordAntall("Sommervikar – kundebehandler , . ")).toBe(2);
  });

  it("UX-DR16: tom tekst har 0 ord", () => {
    expect(ordAntall("  \n ")).toBe(0);
  });
});

describe("lagGapGrunnlag", () => {
  it("AD-5: bare de låste feltene tas med, uten forklaring, råd, nedgradert og funnet", () => {
    const gap: GapAnalyse = {
      stilling: "Stilling",
      arbeidsgiver: "Arbeidsgiver",
      krav: [
        {
          tekst: "Krav",
          kategori: "delvis",
          belegg: ["Belegg"],
          forklaring: "Fritekst",
          nedgradert: false,
        },
        { tekst: "Mangler", kategori: "mangler", belegg: [], raad: "Råd", nedgradert: true },
      ],
      nokkelord: [{ tekst: "ord", kravIndeks: 0, funnet: true }],
      treffprosent: 100,
      fjernetBelegg: 0,
    };

    expect(lagGapGrunnlag(gap)).toEqual({
      krav: [
        { tekst: "Krav", kategori: "delvis", belegg: ["Belegg"] },
        { tekst: "Mangler", kategori: "mangler", belegg: [] },
      ],
      nokkelord: [{ tekst: "ord", kravIndeks: 0 }],
    });
  });
});
