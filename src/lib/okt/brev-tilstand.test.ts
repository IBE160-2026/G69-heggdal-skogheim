import { beforeAll, describe, expect, it } from "vitest";

import type { Soknadsbrev } from "@/lib/kontrakt/brev";
import type { GapAnalyse } from "@/lib/kontrakt/gap";
import { demoBrev, demoSvar } from "@/testhjelp/gap";

import {
  BREV_KLART,
  BREV_UTDATERT,
  erUtdatert,
  FANENAVN,
  reducer,
  redigerteFaner,
  startTilstand,
  synligResultat,
  visesRedigert,
  type OktTilstand,
} from "./tilstand";

let gap: GapAnalyse;
let brev: Soknadsbrev;

beforeAll(async () => {
  gap = await demoSvar();
  brev = await demoBrev();
});

// Eksempelet med ferdig gap-analyse i versjon 1.
function medGap(): OktTilstand {
  const valgt = reducer(startTilstand, { type: "eksempelValgt" });
  const merke = { resultatdel: "gap" as const, kjoringId: 1, gapVersjon: 1, foresporsel: 1 };
  const startet = reducer(valgt, { type: "genereringStartet", ...merke });
  return reducer(startet, { type: "genereringFerdig", ...merke, data: gap });
}

const BREV = { resultatdel: "brev" as const, kjoringId: 1, gapVersjon: 1, foresporsel: 2 };

function brevStartet(): OktTilstand {
  const bestilt = reducer(medGap(), { type: "delBestilt", resultatdel: "brev" });
  return reducer(bestilt, { type: "genereringStartet", ...BREV });
}

describe("brevet i økt-tilstanden", () => {
  it("AD-6: en ny kjøring har ikke bestilt brevet", () => {
    const neste = reducer(startTilstand, { type: "eksempelValgt" });

    expect(neste.innhold.resultatdeler.brev).toBeNull();
    expect(FANENAVN.brev).toBe("Søknadsbrev");
  });

  it("UX-DR19: delBestilt setter brevet til venter med versjonen av gap-analysen", () => {
    const neste = reducer(medGap(), { type: "delBestilt", resultatdel: "brev" });

    expect(neste.innhold.resultatdeler.brev).toEqual({
      status: "venter",
      feilkode: null,
      generert: null,
      redigert: null,
      gapVersjon: 1,
      foresporsel: 0,
    });
  });

  it("UX-DR19: delBestilt uten kjøring eller med et brev som finnes, endrer ingenting", () => {
    expect(reducer(startTilstand, { type: "delBestilt", resultatdel: "brev" })).toBe(startTilstand);
    const startet = brevStartet();
    expect(reducer(startet, { type: "delBestilt", resultatdel: "brev" })).toBe(startet);
  });

  it("AD-6: brevet endrer ikke gap-analysen eller innhold.gapVersjon", () => {
    const for_ = medGap();
    const startet = brevStartet();
    const ferdig = reducer(startet, { type: "genereringFerdig", ...BREV, data: brev });

    expect(ferdig.innhold.resultatdeler.gap).toEqual(for_.innhold.resultatdeler.gap);
    expect(ferdig.innhold.gapVersjon).toBe(1);
    expect(ferdig.innhold.resultatdeler.brev).toEqual({
      status: "ferdig",
      feilkode: null,
      generert: brev,
      redigert: null,
      gapVersjon: 1,
      foresporsel: 2,
    });
  });

  it("UX-DR23: live-regionen sier «Søknadsbrevet er klart.» når brevet er ferdig", () => {
    const ferdig = reducer(brevStartet(), { type: "genereringFerdig", ...BREV, data: brev });

    expect(BREV_KLART).toBe("Søknadsbrevet er klart.");
    expect(ferdig.kunngjoring?.tekst).toBe(BREV_KLART);
  });

  it.each([
    ["en gammel kjøring", { kjoringId: 0 }],
    ["en annen gap-versjon", { gapVersjon: 2 }],
  ])("AD-6: et svar for %s forkastes", (_navn, endring) => {
    const startet = brevStartet();

    expect(
      reducer(startet, { type: "genereringFerdig", ...BREV, ...endring, data: brev }),
    ).toBe(startet);
    expect(
      reducer(startet, {
        type: "genereringFeilet",
        ...BREV,
        ...endring,
        feilkode: "llm_feil",
      }),
    ).toBe(startet);
  });

  it("AD-6: et svar når brevet ikke genereres, forkastes", () => {
    const bestilt = reducer(medGap(), { type: "delBestilt", resultatdel: "brev" });

    expect(
      reducer(bestilt, { type: "genereringFerdig", ...BREV, data: brev }),
    ).toBe(bestilt);
  });

  it("FR-22: en feil setter feilkoden og endrer ikke live-regionen", () => {
    const startet = brevStartet();
    const feilet = reducer(startet, {
      type: "genereringFeilet",
      ...BREV,
      feilkode: "ugyldig_svar",
    });

    expect(feilet.innhold.resultatdeler.brev).toMatchObject({
      status: "feil",
      feilkode: "ugyldig_svar",
      generert: null,
    });
    expect(feilet.kunngjoring).toBe(startet.kunngjoring);
  });

  it("AD-6: Analyser på nytt og Ny analyse nullstiller brevet", () => {
    const ferdig = reducer(brevStartet(), { type: "genereringFerdig", ...BREV, data: brev });

    expect(
      reducer(ferdig, { type: "eksempelValgt" }).innhold.resultatdeler.brev,
    ).toBeNull();
    expect(
      reducer(ferdig, { type: "nyAnalyseBekreftet" }).innhold.resultatdeler.brev,
    ).toBeNull();
  });

  it("UX-DR18: et brev uten redigering gir ingen redigert fane", () => {
    const ferdig = reducer(brevStartet(), { type: "genereringFerdig", ...BREV, data: brev });

    expect(redigerteFaner(ferdig)).toEqual([]);
  });
});

function brevFerdig(): OktTilstand {
  return reducer(brevStartet(), { type: "genereringFerdig", ...BREV, data: brev });
}

describe("redigering av brevet", () => {
  it("FR-18: brevRedigert lager redigert med ny tekst og låst Bygger på, og gap endres ikke", () => {
    const ferdig = brevFerdig();

    const neste = reducer(ferdig, { type: "brevRedigert", tekst: "Ny tekst" });

    expect(neste.innhold.resultatdeler.brev?.redigert).toEqual({ ...brev, tekst: "Ny tekst" });
    expect(neste.innhold.resultatdeler.brev?.generert).toBe(brev);
    expect(synligResultat(neste.innhold.resultatdeler.brev)?.tekst).toBe("Ny tekst");
    expect(visesRedigert(neste.innhold.resultatdeler.brev)).toBe(true);
    expect(neste.innhold.resultatdeler.gap).toBe(ferdig.innhold.resultatdeler.gap);
    expect(neste.innhold.gapVersjon).toBe(ferdig.innhold.gapVersjon);
  });

  it("FR-18: lik tekst endrer ingenting", () => {
    const ferdig = brevFerdig();

    expect(reducer(ferdig, { type: "brevRedigert", tekst: brev.tekst })).toBe(ferdig);
  });

  it("FR-19: under generering avvises redigeringen", () => {
    const startet = brevStartet();

    expect(reducer(startet, { type: "brevRedigert", tekst: "Ny tekst" })).toBe(startet);
  });

  it("FR-19: etter en feil kan det forrige brevet fortsatt redigeres", () => {
    const igjen = reducer(brevFerdig(), {
      type: "genereringStartet",
      ...BREV,
      foresporsel: 3,
    });
    const feilet = reducer(igjen, {
      type: "genereringFeilet",
      ...BREV,
      foresporsel: 3,
      feilkode: "llm_feil",
    });

    const neste = reducer(feilet, { type: "brevRedigert", tekst: "Ny tekst" });

    expect(neste.innhold.resultatdeler.brev?.redigert?.tekst).toBe("Ny tekst");
  });

  it("UX-DR18: et redigert brev gir fanen Søknadsbrev i dialogen ved Analyser", () => {
    const redigert = reducer(brevFerdig(), { type: "brevRedigert", tekst: "Ny tekst" });

    expect(redigerteFaner(redigert)).toEqual(["Søknadsbrev"]);
  });

  it("FR-19: et nytt svar erstatter brevet og nullstiller redigeringen", () => {
    const redigert = reducer(brevFerdig(), { type: "brevRedigert", tekst: "Ny tekst" });
    const igjen = reducer(redigert, { type: "genereringStartet", ...BREV, foresporsel: 3 });
    const ferdig = reducer(igjen, {
      type: "genereringFerdig",
      ...BREV,
      foresporsel: 3,
      data: brev,
    });

    expect(ferdig.innhold.resultatdeler.brev?.redigert).toBeNull();
  });
});

describe("venterPaaGap for brevet", () => {
  it("deferred 3.1: et ferdig eller feilet brev settes til venter og beholder det forrige brevet", () => {
    const redigert = reducer(brevFerdig(), { type: "brevRedigert", tekst: "Ny tekst" });

    const neste = reducer(redigert, { type: "venterPaaGap", resultatdel: "brev" });

    expect(neste.innhold.resultatdeler.brev).toMatchObject({
      status: "venter",
      feilkode: null,
      generert: brev,
      redigert: { tekst: "Ny tekst" },
    });
    expect(synligResultat(neste.innhold.resultatdeler.brev)).toBeNull();

    const feilet = reducer(brevStartet(), {
      type: "genereringFeilet",
      ...BREV,
      feilkode: "llm_feil",
    });
    expect(
      reducer(feilet, { type: "venterPaaGap", resultatdel: "brev" }).innhold.resultatdeler.brev,
    ).toMatchObject({ status: "venter", feilkode: null });
  });

  it("deferred 3.1: et brev som genereres, og et brev som ikke er bestilt, endres ikke", () => {
    const startet = brevStartet();
    expect(reducer(startet, { type: "venterPaaGap", resultatdel: "brev" })).toBe(startet);
    const gapFerdig = medGap();
    expect(reducer(gapFerdig, { type: "venterPaaGap", resultatdel: "brev" })).toBe(gapFerdig);
  });
});

describe("brevet basert på forrige analyse", () => {
  const GAP2 = { resultatdel: "gap" as const, kjoringId: 1, gapVersjon: 2, foresporsel: 3 };

  it("UX-DR23: en ny gap-analyse melder at et brev som vises, er basert på forrige analyse", () => {
    const startet = reducer(brevFerdig(), { type: "genereringStartet", ...GAP2 });
    const ferdig = reducer(startet, { type: "genereringFerdig", ...GAP2, data: gap });

    expect(BREV_UTDATERT).toBe("Søknadsbrevet er basert på forrige analyse.");
    expect(ferdig.kunngjoring?.tekst).toMatch(/^Gap-analysen er klar\. .* Søknadsbrevet er basert på forrige analyse\.$/);
    // Brevet lages ikke på nytt av seg selv.
    expect(ferdig.innhold.resultatdeler.brev).toBe(startet.innhold.resultatdeler.brev);
    expect(ferdig.innhold.resultatdeler.brev?.gapVersjon).toBe(1);
  });

  it("UX-DR23: uten et brev som vises, meldes bare gap-analysen", () => {
    const bestilt = reducer(medGap(), { type: "delBestilt", resultatdel: "brev" });
    const startet = reducer(bestilt, { type: "genereringStartet", ...GAP2 });
    const ferdig = reducer(startet, { type: "genereringFerdig", ...GAP2, data: gap });

    expect(ferdig.kunngjoring?.tekst).not.toContain(BREV_UTDATERT);
  });

  it("UX-DR23: et brev på gap v1 som blir ferdig etter at gap v2 er ferdig, meldes som klart og basert på forrige analyse", () => {
    const gapStartet = reducer(brevStartet(), { type: "genereringStartet", ...GAP2 });
    const gapFerdig = reducer(gapStartet, { type: "genereringFerdig", ...GAP2, data: gap });
    expect(gapFerdig.kunngjoring?.tekst).not.toContain(BREV_UTDATERT);

    const ferdig = reducer(gapFerdig, { type: "genereringFerdig", ...BREV, data: brev });

    expect(ferdig.kunngjoring?.tekst).toBe(
      "Søknadsbrevet er klart. Søknadsbrevet er basert på forrige analyse.",
    );
    expect(erUtdatert(ferdig, "brev")).toBe(true);
  });

  it("UX-DR21: en gap-analyse som feilet, gjør ikke brevet utdatert", () => {
    const gapStartet = reducer(brevFerdig(), { type: "genereringStartet", ...GAP2 });
    const feilet = reducer(gapStartet, {
      type: "genereringFeilet",
      ...GAP2,
      feilkode: "llm_feil",
    });

    expect(erUtdatert(feilet, "brev")).toBe(false);
  });
});

describe("R7: egne tellere for kjøringer og requester", () => {
  it("AD-6: et svar for en eldre request av samme del forkastes, også med samme kjøring og gap-versjon", () => {
    const startet = brevStartet();
    const igjen = reducer(
      reducer(startet, { type: "genereringFeilet", ...BREV, feilkode: "llm_feil" }),
      { type: "genereringStartet", ...BREV, foresporsel: 3 },
    );

    expect(reducer(igjen, { type: "genereringFerdig", ...BREV, data: brev })).toBe(igjen);
    expect(
      reducer(igjen, { type: "genereringFeilet", ...BREV, feilkode: "llm_feil" }),
    ).toBe(igjen);
    expect(
      reducer(igjen, { type: "genereringFerdig", ...BREV, foresporsel: 3, data: brev })
        .innhold.resultatdeler.brev?.status,
    ).toBe("ferdig");
  });

  it("AD-6: kjøringens id kommer fra kjoringTeller, ikke fra gapVersjon", () => {
    const tilstand: OktTilstand = {
      ...startTilstand,
      innhold: { ...startTilstand.innhold, gapVersjon: 5, kjoringTeller: 2 },
    };

    const neste = reducer(tilstand, { type: "eksempelValgt" });

    expect(neste.innhold.kjoring?.id).toBe(3);
    expect(neste.innhold.kjoringTeller).toBe(3);
    expect(neste.innhold.gapVersjon).toBe(5);
    expect(
      reducer(neste, { type: "nyAnalyseBekreftet" }).innhold.kjoringTeller,
    ).toBe(3);
  });
});
