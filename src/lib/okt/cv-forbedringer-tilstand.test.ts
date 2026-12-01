import { beforeAll, describe, expect, it } from "vitest";

import type { Soknadsbrev } from "@/lib/kontrakt/brev";
import type { CvForbedringer } from "@/lib/kontrakt/cv";
import type { GapAnalyse } from "@/lib/kontrakt/gap";
import { demoBrev, demoCv, demoSvar } from "@/testhjelp/gap";

import {
  BREV_UTDATERT,
  CV_KLART,
  CV_UTDATERT,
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
let cv: CvForbedringer;

beforeAll(async () => {
  gap = await demoSvar();
  brev = await demoBrev();
  cv = await demoCv();
});

const GAP_1 = { resultatdel: "gap" as const, kjoringId: 1, gapVersjon: 1, foresporsel: 1 };
const CV = { resultatdel: "cv" as const, kjoringId: 1, gapVersjon: 1, foresporsel: 2 };
const BREV = { resultatdel: "brev" as const, kjoringId: 1, gapVersjon: 1, foresporsel: 3 };

function medGap(): OktTilstand {
  const valgt = reducer(startTilstand, { type: "eksempelValgt" });
  const startet = reducer(valgt, { type: "genereringStartet", ...GAP_1 });
  return reducer(startet, { type: "genereringFerdig", ...GAP_1, data: gap });
}

function cvFerdig(fra: OktTilstand = medGap()): OktTilstand {
  const bestilt = reducer(fra, { type: "delBestilt", resultatdel: "cv" });
  const startet = reducer(bestilt, { type: "genereringStartet", ...CV });
  return reducer(startet, { type: "genereringFerdig", ...CV, data: cv });
}

// Gap lages på nytt i versjon 2 og blir ferdig.
function nyGap(fra: OktTilstand): OktTilstand {
  const merke = { ...GAP_1, gapVersjon: 2, foresporsel: 9 };
  const startet = reducer(fra, { type: "genereringStartet", ...merke });
  return reducer(startet, { type: "genereringFerdig", ...merke, data: gap });
}

describe("CV-forbedringene i økt-tilstanden", () => {
  it("AD-6: en ny kjøring har ikke bestilt CV-forbedringene, og fanenavnet er «CV-forbedringer»", () => {
    expect(startTilstand.innhold.resultatdeler.cv).toBeNull();
    expect(reducer(startTilstand, { type: "eksempelValgt" }).innhold.resultatdeler.cv).toBeNull();
    expect(FANENAVN.cv).toBe("CV-forbedringer");
  });

  it("UX-DR19: delBestilt setter CV-forbedringene til venter og rører ikke brevet", () => {
    const neste = reducer(medGap(), { type: "delBestilt", resultatdel: "cv" });

    expect(neste.innhold.resultatdeler.cv).toMatchObject({ status: "venter", gapVersjon: 1 });
    expect(neste.innhold.resultatdeler.brev).toBeNull();
    expect(reducer(neste, { type: "delBestilt", resultatdel: "cv" })).toBe(neste);
  });

  it("UX-DR23: ferdige CV-forbedringer gir «CV-forbedringer er klare.»", () => {
    const ferdig = cvFerdig();

    expect(CV_KLART).toBe("CV-forbedringer er klare.");
    expect(ferdig.kunngjoring?.tekst).toBe(CV_KLART);
    expect(synligResultat(ferdig.innhold.resultatdeler.cv)).toEqual(cv);
  });

  it("AD-6: en ny kjøring nullstiller CV-forbedringene", () => {
    const ny = reducer(cvFerdig(), { type: "eksempelValgt" });

    expect(ny.innhold.resultatdeler.cv).toBeNull();
  });

  it("FR-22: en feil setter status feil og beholder ingen melding om at de er klare", () => {
    const bestilt = reducer(medGap(), { type: "delBestilt", resultatdel: "cv" });
    const startet = reducer(bestilt, { type: "genereringStartet", ...CV });
    const feilet = reducer(startet, { type: "genereringFeilet", ...CV, feilkode: "llm_feil" });

    expect(feilet.innhold.resultatdeler.cv).toMatchObject({ status: "feil", feilkode: "llm_feil" });
    expect(feilet.kunngjoring?.tekst).not.toBe(CV_KLART);
  });

  it("FR-18: forslagRedigert endrer bare feltet i det ene forslaget, Gjelder er låst, og gap endres ikke", () => {
    const ferdig = cvFerdig();

    const neste = reducer(ferdig, {
      type: "forslagRedigert",
      resultatdel: "cv",
      indeks: 1,
      felt: "hvorfor",
      verdi: "Ny begrunnelse.",
    });

    const del = neste.innhold.resultatdeler.cv!;
    expect(del.generert).toEqual(cv);
    expect(del.redigert?.forslag[1]).toEqual({ ...cv.forslag[1], hvorfor: "Ny begrunnelse." });
    expect(del.redigert?.forslag[0]).toEqual(cv.forslag[0]);
    expect(del.redigert?.fjernetForslag).toBe(cv.fjernetForslag);
    expect(neste.innhold.resultatdeler.gap).toBe(ferdig.innhold.resultatdeler.gap);
    expect(visesRedigert(del)).toBe(true);
    expect(redigerteFaner(neste)).toEqual(["CV-forbedringer"]);
  });

  it("FR-18: samme verdi, et ukjent forslag eller under generering endrer ingenting", () => {
    const ferdig = cvFerdig();
    const samme = {
      type: "forslagRedigert" as const,
      resultatdel: "cv" as const,
      indeks: 0,
      felt: "forslag" as const,
    };

    expect(reducer(ferdig, { ...samme, verdi: cv.forslag[0].forslag })).toBe(ferdig);
    expect(reducer(ferdig, { ...samme, indeks: 99, verdi: "x" })).toBe(ferdig);
    const startet = reducer(ferdig, { type: "genereringStartet", ...CV, foresporsel: 5 });
    expect(reducer(startet, { ...samme, verdi: "x" })).toBe(startet);
  });

  it("deferred 3.1: venterPaaGap setter CV-forbedringer som vises, til å vente, og beholder redigeringen", () => {
    const redigert = reducer(cvFerdig(), {
      type: "forslagRedigert",
      resultatdel: "cv",
      indeks: 0,
      felt: "forslag",
      verdi: "Ny",
    });

    const neste = reducer(redigert, { type: "venterPaaGap", resultatdel: "cv" });

    expect(neste.innhold.resultatdeler.cv).toMatchObject({ status: "venter" });
    expect(neste.innhold.resultatdeler.cv?.redigert?.forslag[0].forslag).toBe("Ny");
    expect(reducer(neste, { type: "venterPaaGap", resultatdel: "cv" })).toBe(neste);
  });

  it("UX-DR21, UX-DR23: en ny gap-analyse gjør CV-forbedringene utdatert og sier det i live-regionen", () => {
    const ferdig = nyGap(cvFerdig());

    expect(erUtdatert(ferdig, "cv")).toBe(true);
    expect(erUtdatert(ferdig, "brev")).toBe(false);
    expect(CV_UTDATERT).toBe("CV-forbedringer er basert på forrige analyse.");
    expect(ferdig.kunngjoring?.tekst).toContain(CV_UTDATERT);
    expect(ferdig.kunngjoring?.tekst).not.toContain(BREV_UTDATERT);
  });

  it("UX-DR23: et brev som blir ferdig etterpå, gjentar ikke at CV-forbedringene er utdatert", () => {
    const utdatert = nyGap(cvFerdig());
    const merke = { ...BREV, gapVersjon: 2 };
    const bestilt = reducer(utdatert, { type: "delBestilt", resultatdel: "brev" });
    const startet = reducer(bestilt, { type: "genereringStartet", ...merke });

    const ferdig = reducer(startet, { type: "genereringFerdig", ...merke, data: brev });

    expect(ferdig.kunngjoring?.tekst).toBe("Søknadsbrevet er klart.");
    expect(erUtdatert(ferdig, "cv")).toBe(true);
  });

  it("UX-DR21: en ny gap-analyse som feiler, gjør ikke CV-forbedringene utdatert", () => {
    const merke = { ...GAP_1, gapVersjon: 2, foresporsel: 9 };
    const startet = reducer(cvFerdig(), { type: "genereringStartet", ...merke });
    const feilet = reducer(startet, { type: "genereringFeilet", ...merke, feilkode: "llm_feil" });

    expect(erUtdatert(feilet, "cv")).toBe(false);
  });
});
