import { describe, expect, it } from "vitest";

import { cvSomTekst, fjernetForslagTekst, INGEN_FORSLAG } from "./cvTekst";

describe("cvSomTekst", () => {
  it("FR-16: Gjelder, Forslag og Hvorfor per forslag, og en tom linje mellom forslagene", () => {
    const tekst = cvSomTekst({
      forslag: [
        { gjelder: "Kasserer", forslag: "  Flytt opp.\n", hvorfor: "Krav i annonsen. " },
        { gjelder: "Kundeservice", forslag: "Presens.", hvorfor: "Jobben pågår." },
      ],
      fjernetForslag: 1,
    });

    expect(tekst).toBe(
      [
        "Gjelder: Kasserer",
        "Forslag: Flytt opp.",
        "Hvorfor: Krav i annonsen.",
        "",
        "Gjelder: Kundeservice",
        "Forslag: Presens.",
        "Hvorfor: Jobben pågår.",
      ].join("\n"),
    );
  });

  it("UX-DR17: uten forslag kopieres teksten for den tomme tilstanden", () => {
    expect(cvSomTekst({ forslag: [], fjernetForslag: 2 })).toBe(INGEN_FORSLAG);
  });
});

describe("fjernetForslagTekst", () => {
  it("UX-DR17: entall og flertall", () => {
    expect(fjernetForslagTekst(1)).toBe(
      "1 forslag ble fjernet fordi belegget ikke fantes i CV-en.",
    );
    expect(fjernetForslagTekst(3)).toBe(
      "3 forslag ble fjernet fordi beleggene ikke fantes i CV-en.",
    );
  });
});
