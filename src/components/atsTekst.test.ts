import { describe, expect, it } from "vitest";

import { atsSomTekst, fjernetAtsForslagTekst, INGEN_ATS_FORSLAG } from "./atsTekst";

describe("atsSomTekst", () => {
  it("FR-17: Gjelder, Forslag og Hvorfor per forslag, og en tom linje mellom forslagene", () => {
    const tekst = atsSomTekst({
      forslag: [
        {
          type: "overskrift",
          gjelder: "JOBBER",
          nokkelord: null,
          forslag: " Endre til «Arbeidserfaring».\n",
          hvorfor: "Vanlig seksjonsnavn. ",
        },
        {
          type: "nokkelord",
          gjelder: "kundeorientert",
          nokkelord: "kundeorientert",
          forslag: "Bruk ordet i profilen.",
          hvorfor: "Kravet er oppfylt.",
        },
      ],
      fjernetForslag: 1,
    });

    expect(tekst).toBe(
      [
        "Gjelder: JOBBER",
        "Forslag: Endre til «Arbeidserfaring».",
        "Hvorfor: Vanlig seksjonsnavn.",
        "",
        "Gjelder: kundeorientert",
        "Forslag: Bruk ordet i profilen.",
        "Hvorfor: Kravet er oppfylt.",
      ].join("\n"),
    );
  });

  it("UX-DR17: uten forslag kopieres teksten for den tomme tilstanden", () => {
    expect(atsSomTekst({ forslag: [], fjernetForslag: 2 })).toBe(INGEN_ATS_FORSLAG);
    expect(INGEN_ATS_FORSLAG).toBe("Ingen ATS-forslag for denne annonsen.");
  });
});

describe("fjernetAtsForslagTekst", () => {
  it("UX-DR17: entall og flertall", () => {
    expect(fjernetAtsForslagTekst(1)).toBe(
      "1 forslag ble fjernet fordi det ikke hadde dekning i CV-en.",
    );
    expect(fjernetAtsForslagTekst(4)).toBe(
      "4 forslag ble fjernet fordi de ikke hadde dekning i CV-en.",
    );
  });
});
