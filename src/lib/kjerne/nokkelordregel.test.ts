import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import type { GapGrunnlag } from "@/lib/kontrakt/gap";

import { nokkelordregel } from "./nokkelordregel";

const CV = [
  "ARBEIDSERFARING",
  "Butikkmedarbeider, Fjordkroken Dagligvare",
  "- Betjente kasse og tok imot kontanter og kortbetaling",
  "- Hjalp kunder med å finne varer",
].join("\n");

const GRUNNLAG: GapGrunnlag = {
  krav: [
    {
      tekst: "Kundeorientert",
      kategori: "oppfylt",
      belegg: ["Hjalp kunder med å finne varer"],
    },
    {
      tekst: "Gode digitale ferdigheter",
      kategori: "delvis",
      belegg: ["Betjente kasse og tok imot kontanter"],
    },
    { tekst: "Autorisasjon (AFR)", kategori: "mangler", belegg: [] },
    // Belegget står ikke i CV-en, så `kontrollerKrav` nedgraderer kravet til `mangler`.
    { tekst: "Nettbank", kategori: "oppfylt", belegg: ["Brukte nettbank hver dag"] },
  ],
  nokkelord: [
    { tekst: "kundeorientert", kravIndeks: 0 },
    { tekst: "digitale ferdigheter", kravIndeks: 1 },
    { tekst: "AFR", kravIndeks: 2 },
    { tekst: "nettbank", kravIndeks: 3 },
    { tekst: "kundeservice", kravIndeks: null },
    // Peker utenfor kravene.
    { tekst: "skranke", kravIndeks: 99 },
  ],
};

describe("nokkelordregel", () => {
  const tillatt = nokkelordregel(GRUNNLAG, CV).nokkelord;

  it("FR-17: et nøkkelord som ikke er funnet og er knyttet til et krav som mangler, er ikke tillatt", () => {
    expect(tillatt("AFR")).toBe(false);
  });

  it("FR-17: et nøkkelord som ikke er funnet og har kravIndeks null, er ikke tillatt", () => {
    expect(tillatt("kundeservice")).toBe(false);
  });

  it("FR-17: et nøkkelord som ikke er funnet og er knyttet til et oppfylt eller delvis krav, er tillatt", () => {
    expect(tillatt("kundeorientert")).toBe(true);
    expect(tillatt("digitale ferdigheter")).toBe(true);
  });

  it("FR-17: et nøkkelord som står i CV-en, er tillatt uansett kravIndeks", () => {
    // «kunder» begynner med «kunde», som i treffprosenten.
    expect(tillatt("kunde")).toBe(true);
    expect(tillatt("Kontanter")).toBe(true);
    // Står ikke i grunnlaget, men i CV-en.
    expect(tillatt("Fjordkroken")).toBe(true);
  });

  it("FR-17: et nøkkelord med kravIndeks utenfor kravene, er ikke tillatt", () => {
    expect(tillatt("skranke")).toBe(false);
  });

  it("FR-17: et krav som kontrollerKrav nedgraderer, gir ikke nøkkelordet sitt dekning", () => {
    expect(tillatt("nettbank")).toBe(false);
  });

  it("FR-17: et nøkkelord som ikke står i grunnlaget eller CV-en, er ikke tillatt", () => {
    expect(tillatt("Tripletex")).toBe(false);
  });

  it("FR-17: nøkkelordet sammenlignes med samme normalisering som i gap-analysen", () => {
    expect(tillatt("Digitale-ferdigheter")).toBe(true);
    expect(tillatt("KUNDEORIENTERT.")).toBe(true);
  });

  it("FR-17: et nøkkelord uten ord er ikke tillatt", () => {
    expect(tillatt("")).toBe(false);
    expect(tillatt(" – ")).toBe(false);
  });

  it("FR-17: for testpar 3 er verken Tripletex eller Visma tillatt", () => {
    const regel = nokkelordregel(PAR_3_GRUNNLAG, PAR_3_CV);

    expect(regel.nokkelord("Tripletex")).toBe(false);
    expect(regel.nokkelord("Visma")).toBe(false);
  });
});

const PAR_3_CV = readFileSync("testdata/par-3-regnskap/cv.txt", "utf8");
const PAR_3_GRUNNLAG: GapGrunnlag = {
  krav: [
    { tekst: "Erfaring med Tripletex eller Visma", kategori: "mangler", belegg: [] },
    { tekst: "Utdanning i regnskap", kategori: "oppfylt", belegg: ["finansregnskap"] },
  ],
  nokkelord: [
    { tekst: "Tripletex", kravIndeks: 0 },
    { tekst: "Visma", kravIndeks: null },
    { tekst: "regnskapsforståelse", kravIndeks: 1 },
  ],
};

describe("nokkelordregel for forslagsteksten (regel 2b)", () => {
  const { tekst } = nokkelordregel(PAR_3_GRUNNLAG, PAR_3_CV);

  it("FR-17: for testpar 3 fjernes en tekst som skriver Tripletex eller Visma, også uten oppgitt nøkkelord", () => {
    expect(tekst("Skriv «Erfaring med Tripletex» under ferdigheter.")).toBe(false);
    expect(tekst("Legg til visma-kurs fra studiet.")).toBe(false);
  });

  it("FR-17: en tekst med et nøkkelord som har dekning, eller uten nøkkelord fra grunnlaget, er tillatt", () => {
    expect(tekst("Bruk ordet regnskapsforståelse i profilen.")).toBe(true);
    expect(tekst("Sett stillingstittel og periode på hver sin linje.")).toBe(true);
  });
});
