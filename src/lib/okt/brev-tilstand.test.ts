import { beforeAll, describe, expect, it } from "vitest";

import type { Soknadsbrev } from "@/lib/kontrakt/brev";
import type { GapAnalyse } from "@/lib/kontrakt/gap";
import { demoBrev, demoSvar } from "@/testhjelp/gap";

import {
  BREV_KLART,
  FANENAVN,
  reducer,
  redigerteFaner,
  startTilstand,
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
  const merke = { resultatdel: "gap" as const, kjoringId: 1, gapVersjon: 1 };
  const startet = reducer(valgt, { type: "genereringStartet", ...merke });
  return reducer(startet, { type: "genereringFerdig", ...merke, data: gap });
}

const BREV = { resultatdel: "brev" as const, kjoringId: 1, gapVersjon: 1 };

function brevStartet(): OktTilstand {
  const bestilt = reducer(medGap(), { type: "brevBestilt" });
  return reducer(bestilt, { type: "genereringStartet", ...BREV });
}

describe("brevet i økt-tilstanden", () => {
  it("AD-6: en ny kjøring har ikke bestilt brevet", () => {
    const neste = reducer(startTilstand, { type: "eksempelValgt" });

    expect(neste.innhold.resultatdeler.brev).toBeNull();
    expect(FANENAVN.brev).toBe("Søknadsbrev");
  });

  it("UX-DR19: brevBestilt setter brevet til venter med versjonen av gap-analysen", () => {
    const neste = reducer(medGap(), { type: "brevBestilt" });

    expect(neste.innhold.resultatdeler.brev).toEqual({
      status: "venter",
      feilkode: null,
      generert: null,
      redigert: null,
      gapVersjon: 1,
    });
  });

  it("UX-DR19: brevBestilt uten kjøring eller med et brev som finnes, endrer ingenting", () => {
    expect(reducer(startTilstand, { type: "brevBestilt" })).toBe(startTilstand);
    const startet = brevStartet();
    expect(reducer(startet, { type: "brevBestilt" })).toBe(startet);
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
    const bestilt = reducer(medGap(), { type: "brevBestilt" });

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
