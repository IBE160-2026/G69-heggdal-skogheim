import { describe, expect, it } from "vitest";

import brevJson from "@/lib/llm/demo-svar/brev.json";

import { sjekkBrev } from "./brevsjekk";

const PAR_1 = { stilling: "Sommervikar – kundebehandler", arbeidsgiver: "Sparebanken Testvik" };

describe("sjekkBrev", () => {
  it("FR-14: demobrevet består de automatiske sjekkene", () => {
    expect(sjekkBrev(brevJson.tekst, PAR_1)).toEqual({
      ord: 309,
      ordInnenfor: true,
      punktlinjer: [],
      plassholdere: ["[Ditt navn]", "[E-post]", "[Telefon]"],
      manglerPlassholdere: [],
      andrePlassholdere: [],
      tommeFraser: [],
      stillingNevnt: true,
      arbeidsgiverNevnt: true,
    });
  });

  it("FR-14: punktlister, manglende og andre plassholdere og tomme fraser oppdages", () => {
    const tekst = [
      "[Ditt navn]",
      "[Firma]",
      "Jeg er dynamisk og Resultatorientert, og jeg brenner for kunder.",
      "- Kasse",
      "  • Kontanter",
      "1. Kundeservice",
      "2) Excel",
      "Søknad på stillingen som sommervikar – kundebehandler",
    ].join("\n");

    const sjekk = sjekkBrev(tekst, { stilling: "Kundebehandler i bank", arbeidsgiver: "" });

    expect(sjekk.punktlinjer).toEqual(["- Kasse", "• Kontanter", "1. Kundeservice", "2) Excel"]);
    expect(sjekk.manglerPlassholdere).toEqual(["[E-post]", "[Telefon]"]);
    expect(sjekk.andrePlassholdere).toEqual(["[Firma]"]);
    expect(sjekk.tommeFraser).toEqual(["dynamisk", "resultatorientert", "brenner for"]);
    expect(sjekk.ordInnenfor).toBe(false);
    expect(sjekk.stillingNevnt).toBe(false);
    expect(sjekk.arbeidsgiverNevnt).toBeNull();
  });

  it("FR-14: stillingen og arbeidsgiveren finnes uten store bokstaver og bindestreker", () => {
    const sjekk = sjekkBrev("Jeg søker som it brukerstøtte i Nordvest testkommune.", {
      stilling: "IT-brukerstøtte",
      arbeidsgiver: "Nordvest Testkommune",
    });

    expect(sjekk.stillingNevnt).toBe(true);
    expect(sjekk.arbeidsgiverNevnt).toBe(true);
    // Et ord som bare starter likt, er ikke nok.
    expect(sjekkBrev("Testkommunene", { stilling: "", arbeidsgiver: "Testkommune" }).arbeidsgiverNevnt).toBe(
      false,
    );
  });

  it("FR-14: arbeidsgiveren i genitiv regnes som nevnt, men bare med s på det siste ordet", () => {
    expect(sjekkBrev("Jeg vil jobbe i Sparebanken Testviks kundesenter.", PAR_1).arbeidsgiverNevnt).toBe(true);
    expect(sjekkBrev("Sparebankens Testvik", PAR_1).arbeidsgiverNevnt).toBe(false);
  });

  it("FR-14: en dato med punktum og månedsnavn er ikke en punktliste", () => {
    const tekst = "30. november 2026\n1. Desember 2026\n1. Kundeservice\n2) januar";

    expect(sjekkBrev(tekst, PAR_1).punktlinjer).toEqual(["1. Kundeservice", "2) januar"]);
  });

  it("FR-14: tomme fraser gir bare treff fra starten av et ord, også i bøyde former", () => {
    expect(sjekkBrev("En aerodynamisk sykkel.", PAR_1).tommeFraser).toEqual([]);
    expect(sjekkBrev("Dynamiske team og den perfekte kandidaten.", PAR_1).tommeFraser).toEqual([
      "dynamisk",
      "perfekte kandidat",
    ]);
  });
});
