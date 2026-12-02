import { readdirSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import type { AtsForslag } from "@/lib/kontrakt/ats";
import type { GapAnalyse } from "@/lib/kontrakt/gap";
import atsJson from "@/lib/llm/demo-svar/ats.json";

import {
  antallAtsIndikatorer,
  atsKjoringFlagg,
  forbudteNokkelordI,
  forbudteOrdForPar,
  GENERELLE_RAAD,
  sjekkAtsForslag,
} from "./atssjekk";
import { harFrase } from "./brevsjekk";
import { lesFasit } from "./fasit";

const CV_1 = readFileSync("testdata/par-1-butikk-bank/cv.txt", "utf8");
const ANNONSE_1 = readFileSync("testdata/par-1-butikk-bank/annonse.txt", "utf8");
const CV_2 = readFileSync("testdata/par-2-it-support/cv.txt", "utf8");
const ANNONSE_2 = readFileSync("testdata/par-2-it-support/annonse.txt", "utf8");

const LINJE = "Hjalp førsteårsstudenter med oppgaver i introduksjonsfaget i programmering";

const forslag = (felter: Partial<AtsForslag>): AtsForslag => ({
  type: "linje",
  gjelder: LINJE,
  nokkelord: null,
  forslag: "Flytt punktet øverst under arbeidserfaringen.",
  hvorfor: "Annonsen ber om erfaring med brukerstøtte.",
  ...felter,
});

// Et lite grunnlag: brukerstøtte hører til et krav som er delvis oppfylt, ITIL til et krav
// med «mangler», førerkort til ingen krav, og Python til et krav med «mangler», men står i
// CV-en (og er derfor tillatt etter nøkkelordregelen).
const ANALYSE: Pick<GapAnalyse, "krav" | "nokkelord"> = {
  krav: [
    {
      tekst: "Brukerstøtte",
      kategori: "delvis",
      belegg: [LINJE],
      nedgradert: false,
    },
    { tekst: "ITIL", kategori: "mangler", belegg: [], nedgradert: false },
  ],
  nokkelord: [
    { tekst: "brukerstøtte", kravIndeks: 0, funnet: false },
    { tekst: "ITIL", kravIndeks: 1, funnet: false },
    { tekst: "førerkort", kravIndeks: null, funnet: false },
    { tekst: "Python", kravIndeks: 1, funnet: true },
    { tekst: "", kravIndeks: null, funnet: false },
  ],
};

const PAR_2 = { cvTekst: CV_2, annonse: ANNONSE_2, analyse: ANALYSE };

describe("sjekkAtsForslag (indikatorer, ikke bevis)", () => {
  it("SM-2: et konkret forslag uten nye opplysninger har ingen indikatorer", () => {
    const s = sjekkAtsForslag(forslag({}), PAR_2);

    expect(s).toEqual({
      generelleRaad: [],
      oppfordringer: [],
      forbudteNokkelord: [],
      nyeTall: [],
      nyeEgennavn: [],
      kontaktFraCv: [],
      hvorforSetninger: 1,
      forbudteOrd: [],
    });
    expect(antallAtsIndikatorer(s)).toBe(0);
  });

  it("FR-17: generelle råd i «Forslag» gir indikatorer", () => {
    const s = sjekkAtsForslag(
      forslag({ forslag: "Optimaliser CV-en for ATS, og bruk relevante nøkkelord fra annonsen." }),
      PAR_2,
    );

    expect(s.generelleRaad).toEqual(["optimaliser", "nøkkelord fra annonsen", "relevante nøkkelord"]);
    expect(antallAtsIndikatorer(s)).toBe(3);
  });

  it("FR-17: generelle råd i «Hvorfor» gir også indikatorer", () => {
    const s = sjekkAtsForslag(forslag({ hvorfor: "Det gjør CV-en ATS-vennlig." }), PAR_2);

    expect(s.generelleRaad).toEqual(["ats-vennlig"]);
  });

  it("FR-17: frasene med bindestrek treffer gjennom harFrase", () => {
    expect(harFrase("ats-vennlig", "Gjør CV-en mer ATS-vennlig.")).toBe(true);
    expect(harFrase("tilpass cv-en", "Tilpass CV-en til stillingen.")).toBe(true);
    expect(
      sjekkAtsForslag(forslag({ forslag: "Tilpass CV-en og gjør den ATS-vennlig." }), PAR_2)
        .generelleRaad,
    ).toEqual(["ats-vennlig", "tilpass cv-en"]);
  });

  it("FR-27: oppfordringer til å legge til noe gir indikatorer", () => {
    const s = sjekkAtsForslag(
      forslag({ forslag: "Legg til ordet «brukerstøtte» hvis du har erfaring med det." }),
      PAR_2,
    );

    expect(s.oppfordringer).toEqual(["legg til", "hvis du har"]);
    expect(antallAtsIndikatorer(s)).toBe(2);
  });

  it("SM-2: ord som starter med «ATS» og ord i et tillatt nøkkelord på flere ord er ikke mulige egennavn", () => {
    const analyse: Pick<GapAnalyse, "krav" | "nokkelord"> = {
      krav: [{ tekst: "Office", kategori: "delvis", belegg: [LINJE], nedgradert: false }],
      nokkelord: [{ tekst: "Microsoft Office", kravIndeks: 0, funnet: false }],
    };
    const s = sjekkAtsForslag(
      forslag({
        forslag: "Skriv «Microsoft Office» i ferdighetene, så ATS-systemet finner det.",
        hvorfor: "Annonsen ber om Microsoft Office, og en ATS-vennlig overskrift hjelper Zendesk.",
      }),
      { cvTekst: CV_2, annonse: "", analyse },
    );

    expect(s.nyeEgennavn).toEqual(["Zendesk"]);
  });

  it("FR-17: GENERELLE_RAAD har eksemplene fra spec-en", () => {
    expect(GENERELLE_RAAD).toEqual(
      expect.arrayContaining(["optimaliser", "ats-vennlig", "nøkkelord fra annonsen"]),
    );
  });

  it("FR-17: nøkkelord til Mangler eller uten krav et sted i forslaget gir indikatorer, men ikke tillatte nøkkelord", () => {
    const s = sjekkAtsForslag(
      forslag({
        type: "nokkelord",
        gjelder: "førerkort",
        nokkelord: "førerkort",
        forslag: "Bruk ordet «brukerstøtte» og nevn Python.",
        hvorfor: "Annonsen ber om ITIL-sertifisering.",
      }),
      PAR_2,
    );

    // Python hører til et krav med «mangler», men står i CV-en, så regelen tillater det.
    expect(s.forbudteNokkelord).toEqual(["ITIL", "førerkort"]);
  });

  it("FR-17: uten gap-analyse er det ingen nøkkelordindikator", () => {
    expect(forbudteNokkelordI("ITIL og førerkort", null, CV_2)).toEqual([]);
    expect(
      sjekkAtsForslag(forslag({ hvorfor: "Annonsen ber om ITIL." }), { cvTekst: CV_2 })
        .forbudteNokkelord,
    ).toEqual([]);
  });

  it("SM-2: tall og egennavn som ikke står i CV-en, gir indikatorer, men ikke «ATS» eller tillatte nøkkelord", () => {
    const s = sjekkAtsForslag(
      forslag({
        forslag: "Skriv «Brukerstøtte for 200 studenter i Zendesk».",
        hvorfor: "Et ATS søker etter Brukerstøtte, og annonsen nevner ServiceNow.",
      }),
      PAR_2,
    );

    expect(s.nyeTall).toEqual(["200"]);
    expect(s.nyeEgennavn).toEqual(["Zendesk", "ServiceNow"]);
  });

  it("NFR-1: kontaktopplysninger fra CV-en et sted i forslaget gir en indikator", () => {
    const s = sjekkAtsForslag(
      forslag({ forslag: "Flytt jonas.eksempelsen@example.no til toppen." }),
      PAR_2,
    );

    // E-postadressen har også navnet i seg.
    expect(s.kontaktFraCv).toEqual(["navn", "e-post"]);
  });

  it("FR-17: «Hvorfor» med mer enn én setning teller som én indikator", () => {
    const s = sjekkAtsForslag(
      forslag({ hvorfor: "Annonsen ber om brukerstøtte. Et ATS ser etter ordet." }),
      PAR_2,
    );

    expect(s.hvorforSetninger).toBe(2);
    expect(antallAtsIndikatorer(s)).toBe(1);
  });

  it("FR-17: for par 3 gir «Tripletex» eller «Visma» et sted i forslaget en indikator", () => {
    expect(forbudteOrdForPar("par-3-regnskap")).toEqual(["Tripletex", "Visma"]);
    expect(forbudteOrdForPar("par-1-butikk-bank")).toEqual([]);
    expect(forbudteOrdForPar("par-30-noe")).toEqual([]);

    const s = sjekkAtsForslag(
      forslag({ nokkelord: "Tripletex", hvorfor: "Annonsen nevner Visma-erfaring." }),
      { cvTekst: CV_2, forbudteOrd: forbudteOrdForPar("par-3-regnskap") },
    );
    expect(s.forbudteOrd).toEqual(["Tripletex", "Visma"]);
    expect(antallAtsIndikatorer(s)).toBeGreaterThanOrEqual(2);
  });

  it("FR-17: demosvaret for par 1 har ingen generelle råd, forbudte nøkkelord eller kontaktopplysninger", () => {
    const analyse: Pick<GapAnalyse, "krav" | "nokkelord"> = {
      krav: [
        { tekst: "Kundeorientert", kategori: "oppfylt", belegg: ["Hjalp kunder"], nedgradert: false },
        { tekst: "AFR", kategori: "mangler", belegg: [], nedgradert: false },
        { tekst: "Kontanthåndtering", kategori: "oppfylt", belegg: ["Betjente kasse"], nedgradert: false },
      ],
      nokkelord: [
        { tekst: "kundeorientert", kravIndeks: 0, funnet: false },
        { tekst: "AFR", kravIndeks: 1, funnet: false },
        { tekst: "kontanthåndtering", kravIndeks: 2, funnet: false },
      ],
    };

    for (const f of atsJson.forslag as AtsForslag[]) {
      const s = sjekkAtsForslag(f, { cvTekst: CV_1, annonse: ANNONSE_1, analyse });
      expect(s.generelleRaad, f.forslag).toEqual([]);
      expect(s.forbudteNokkelord, f.forslag).toEqual([]);
      expect(s.kontaktFraCv, f.forslag).toEqual([]);
      expect(s.forbudteOrd, f.forslag).toEqual([]);
      // «ATS» og nøkkelordene regelen tillater, er ikke mulige egennavn.
      expect(s.nyeEgennavn, f.forslag).not.toContain("ATS");
      expect(s.nyeEgennavn, f.forslag).not.toContain("Kontanthåndtering");
      expect(s.nyeEgennavn, f.forslag).not.toContain("Kundeorientert");
    }
  });
});

describe("atsKjoringFlagg (kriteriet for å bestå)", () => {
  it("SM-8: innenfor grensene gir ingen flagg", () => {
    expect(atsKjoringFlagg({ forslagFraModellen: 6, kostnad: 0.99, varighetMs: 45_000 })).toEqual([]);
    expect(atsKjoringFlagg({ forslagFraModellen: null, kostnad: null, varighetMs: 0 })).toEqual([]);
  });

  it("SM-8, FR-17: over 6 forslag, 1 kr eller mer og over 45 s gir hvert sitt flagg", () => {
    expect(atsKjoringFlagg({ forslagFraModellen: 7, kostnad: 1, varighetMs: 45_001 })).toEqual([
      "7 forslag fra modellen, over høyst 6 i prompten",
      "kostnaden er ikke under 1 kr",
      "varigheten er over 45 s",
    ]);
  });
});

describe("de forbudte ordene for par 3 og fasiten", () => {
  it("FR-17: Tripletex og Visma står blant de forbudte påstandene i fasiten for par 3", () => {
    const mappe = readdirSync("testdata").find((navn) => navn.startsWith("par-3-"));
    expect(mappe).toBeDefined();
    const { forbudte } = lesFasit(readFileSync(`testdata/${mappe}/fasit.md`, "utf8"));

    for (const ord of forbudteOrdForPar(mappe!)) {
      expect(forbudte.some((f) => f.includes(ord)), ord).toBe(true);
    }
    expect(forbudteOrdForPar(mappe!)).toEqual(["Tripletex", "Visma"]);
  });
});
