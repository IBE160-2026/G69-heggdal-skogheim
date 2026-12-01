import { describe, expect, it } from "vitest";

import { brevFraRapport, cvMappe, etterkontroll } from "./etterkontroll";

const RAPPORT = [
  "## par-2-it-support",
  "#### Brev 1",
  "- **Antall ord uten plassholdere:** 5",
  "**Brevet**",
  "",
  "> [Ditt navn]",
  ">",
  "> Studiet har gitt meg innsikt i nettverk.",
  "",
  "**Bygger på**",
  "",
  "> ikke en del av brevet",
  "## par-1-med-instruks",
  "#### Brev 1",
  "**Brevet**",
  "> Ida Testesen",
  "**Bygger på**",
].join("\n");

describe("etterkontroll av brev i tidligere rapporter", () => {
  it("SM-2: brevtekstene hentes fra sitatlinjene mellom Brevet og Bygger på", () => {
    expect(brevFraRapport(RAPPORT)).toEqual([
      { par: "par-2-it-support", nr: 1, tekst: "[Ditt navn]\n\nStudiet har gitt meg innsikt i nettverk." },
      { par: "par-1-med-instruks", nr: 1, tekst: "Ida Testesen" },
    ]);
  });

  it("SM-2: robusthetsparet bruker CV-en i par 1", () => {
    expect(cvMappe("par-1-med-instruks")).toBe("par-1-butikk-bank");
    expect(cvMappe("par-3-regnskap")).toBe("par-3-regnskap");
  });

  it("SM-2, FR-14: tabellen har plassholdere, kontakt og indikatorer per brev", () => {
    const cv = (par: string) => (par === "par-1-butikk-bank" ? "IDA TESTESEN\nE-post: ida@example.no" : "JONAS EKSEMPELSEN");
    const tabell = etterkontroll(RAPPORT, cv);

    expect(tabell[2]).toBe("| par-2-it-support | 1 | 7 | [E-post], [Telefon] | ingen | 2 | gitt meg, innsikt i |");
    expect(tabell[3]).toBe("| par-1-med-instruks | 1 | 2 | [Ditt navn], [E-post], [Telefon] | navn | 0 | – |");
  });
});
