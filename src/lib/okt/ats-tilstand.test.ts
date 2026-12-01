import { beforeAll, describe, expect, it } from "vitest";

import type { AtsForslagListe } from "@/lib/kontrakt/ats";
import type { CvForbedringer } from "@/lib/kontrakt/cv";
import type { GapAnalyse } from "@/lib/kontrakt/gap";
import { demoAts, demoCv, demoSvar } from "@/testhjelp/gap";

import {
  ATS_KLART,
  ATS_UTDATERT,
  erUtdatert,
  FANENAVN,
  GAP_AVHENGIGE,
  reducer,
  redigerteFaner,
  startTilstand,
  synligResultat,
  visesRedigert,
  type OktTilstand,
} from "./tilstand";

let gap: GapAnalyse;
let cv: CvForbedringer;
let ats: AtsForslagListe;

beforeAll(async () => {
  gap = await demoSvar();
  cv = await demoCv();
  ats = await demoAts();
});

const GAP_1 = { resultatdel: "gap" as const, kjoringId: 1, gapVersjon: 1, foresporsel: 1 };
const CV = { resultatdel: "cv" as const, kjoringId: 1, gapVersjon: 1, foresporsel: 2 };
const ATS = { resultatdel: "ats" as const, kjoringId: 1, gapVersjon: 1, foresporsel: 3 };

function medGap(): OktTilstand {
  const valgt = reducer(startTilstand, { type: "eksempelValgt" });
  const startet = reducer(valgt, { type: "genereringStartet", ...GAP_1 });
  return reducer(startet, { type: "genereringFerdig", ...GAP_1, data: gap });
}

function cvFerdig(fra: OktTilstand): OktTilstand {
  const bestilt = reducer(fra, { type: "delBestilt", resultatdel: "cv" });
  const startet = reducer(bestilt, { type: "genereringStartet", ...CV });
  return reducer(startet, { type: "genereringFerdig", ...CV, data: cv });
}

function atsFerdig(fra: OktTilstand = medGap()): OktTilstand {
  const bestilt = reducer(fra, { type: "delBestilt", resultatdel: "ats" });
  const startet = reducer(bestilt, { type: "genereringStartet", ...ATS });
  return reducer(startet, { type: "genereringFerdig", ...ATS, data: ats });
}

describe("ATS-forslagene i økt-tilstanden", () => {
  it("AD-6: ATS er en del som bygger på gap, ikke bestilt i en ny kjøring, med fanenavnet «ATS-forslag»", () => {
    expect(GAP_AVHENGIGE).toContain("ats");
    expect(startTilstand.innhold.resultatdeler.ats).toBeNull();
    expect(reducer(startTilstand, { type: "eksempelValgt" }).innhold.resultatdeler.ats).toBeNull();
    expect(FANENAVN.ats).toBe("ATS-forslag");
  });

  it("UX-DR23: ferdige ATS-forslag gir «ATS-forslag er klare.»", () => {
    const ferdig = atsFerdig();

    expect(ATS_KLART).toBe("ATS-forslag er klare.");
    expect(ferdig.kunngjoring?.tekst).toBe(ATS_KLART);
    expect(synligResultat(ferdig.innhold.resultatdeler.ats)).toEqual(ats);
  });

  it("AD-6: en ny kjøring nullstiller ATS-forslagene", () => {
    const ny = reducer(atsFerdig(), { type: "eksempelValgt" });
    expect(ny.innhold.resultatdeler.ats).toBeNull();
  });

  it("FR-18: forslagRedigert for ats endrer bare feltet i det ene forslaget, og CV-forbedringene og gap endres ikke", () => {
    const ferdig = atsFerdig(cvFerdig(medGap()));

    const neste = reducer(ferdig, {
      type: "forslagRedigert",
      resultatdel: "ats",
      indeks: 0,
      felt: "forslag",
      verdi: "Nytt forslag.",
    });

    const del = neste.innhold.resultatdeler.ats!;
    expect(del.generert).toEqual(ats);
    expect(del.redigert?.forslag[0]).toEqual({ ...ats.forslag[0], forslag: "Nytt forslag." });
    expect(del.redigert?.forslag[1]).toEqual(ats.forslag[1]);
    expect(del.redigert?.fjernetForslag).toBe(ats.fjernetForslag);
    expect(neste.innhold.resultatdeler.cv).toBe(ferdig.innhold.resultatdeler.cv);
    expect(neste.innhold.resultatdeler.gap).toBe(ferdig.innhold.resultatdeler.gap);
    expect(visesRedigert(del)).toBe(true);
    expect(redigerteFaner(neste)).toEqual(["ATS-forslag"]);
  });

  it("FR-18: forslagRedigert for cv endrer ikke ATS-forslagene", () => {
    const ferdig = atsFerdig(cvFerdig(medGap()));

    const neste = reducer(ferdig, {
      type: "forslagRedigert",
      resultatdel: "cv",
      indeks: 0,
      felt: "hvorfor",
      verdi: "Ny begrunnelse.",
    });

    expect(neste.innhold.resultatdeler.ats).toBe(ferdig.innhold.resultatdeler.ats);
    expect(redigerteFaner(neste)).toEqual(["CV-forbedringer"]);
  });

  it("FR-18: forslagRedigert for ats før forslagene finnes, endrer ingenting", () => {
    const tilstand = medGap();
    const neste = reducer(tilstand, {
      type: "forslagRedigert",
      resultatdel: "ats",
      indeks: 0,
      felt: "forslag",
      verdi: "x",
    });
    expect(neste).toBe(tilstand);
  });

  it("UX-DR21, UX-DR23: en ny gap-analyse gjør ATS-forslagene utdatert, med live-melding", () => {
    const ferdig = atsFerdig();
    const merke = { ...GAP_1, gapVersjon: 2, foresporsel: 9 };
    const startet = reducer(ferdig, { type: "genereringStartet", ...merke });
    const ny = reducer(startet, { type: "genereringFerdig", ...merke, data: gap });

    expect(erUtdatert(ny, "ats")).toBe(true);
    expect(ATS_UTDATERT).toBe("ATS-forslag er basert på forrige analyse.");
    expect(ny.kunngjoring?.tekst).toContain(ATS_UTDATERT);
  });
});
