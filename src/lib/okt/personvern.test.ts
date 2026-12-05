import { describe, expect, it } from "vitest";

import { lagringstekst, overforingstekst } from "./personvern";

const DEMO_SENDES =
  "I demomodus sendes ingenting til en språkmodell. Eksempelet bruker lagrede svar.";
const LAGRER_INGENTING = "Appen lagrer ingenting, og alt er borte når du lukker fanen.";

describe("overforingstekst", () => {
  it("FR-5: EU-leverandør får ingen setning om EØS", () => {
    expect(
      overforingstekst(
        {
          navn: "Mistral AI",
          land: "Frankrike",
          tredjeland: false,
        },
        "ekte",
      ),
    ).toBe("CV-teksten sendes til Mistral AI i Frankrike.");
  });

  it("FR-5: tredjeland får setningen om EØS", () => {
    expect(
      overforingstekst({ navn: "Leverandør", land: "USA", tredjeland: true }, "ekte"),
    ).toBe(
      "CV-teksten sendes til Leverandør i USA. Det betyr at opplysningene overføres ut av EØS.",
    );
  });

  it("FR-5: uten status er teksten generell, uten leverandør og land", () => {
    expect(overforingstekst(null, null)).toBe(
      "CV-teksten sendes til en ekstern språkmodell.",
    );
  });

  it("FR-5: i demomodus sendes ingenting, og teksten nevner verken leverandør eller land", () => {
    expect(
      overforingstekst({ navn: "OpenAI", land: "USA", tredjeland: true }, "demo"),
    ).toBe(DEMO_SENDES);
    expect(overforingstekst(null, "demo")).toBe(DEMO_SENDES);
  });
});

describe("lagringstekst", () => {
  it("FR-5: leverandøren nevnes ved navn i setningen om misbruk", () => {
    expect(
      lagringstekst({ navn: "OpenAI", land: "USA", tredjeland: true }, "ekte"),
    ).toBe(
      `${LAGRER_INGENTING} OpenAI kan likevel beholde teksten i opptil 30 dager for å oppdage misbruk.`,
    );
  });

  it("FR-5: Mistral AI oppgir ingen periode, så setningen nevner ingen", () => {
    expect(
      lagringstekst({ navn: "Mistral AI", land: "Frankrike", tredjeland: false }, "ekte"),
    ).toBe(
      `${LAGRER_INGENTING} Mistral AI kan likevel behandle teksten for å oppdage misbruk.`,
    );
  });

  it("FR-5: uten status står «Språkmodellen» i stedet for navnet", () => {
    expect(lagringstekst(null, null)).toBe(
      `${LAGRER_INGENTING} Språkmodellen kan likevel behandle teksten for å oppdage misbruk.`,
    );
  });

  it("FR-5: i demomodus nevnes verken leverandør eller lagringsperiode", () => {
    expect(
      lagringstekst({ navn: "OpenAI", land: "USA", tredjeland: true }, "demo"),
    ).toBe(LAGRER_INGENTING);
    expect(lagringstekst(null, "demo")).toBe(LAGRER_INGENTING);
  });
});
