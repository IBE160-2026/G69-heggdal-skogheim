import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import type { GapAnalyse } from "@/lib/kontrakt/gap";
import cvJson from "@/lib/llm/demo-svar/cv.json";

import { antallIndikatorer, forbudteNokkelord, setninger, sjekkCvForslag } from "./cvsjekk";

const CV_1 = readFileSync("testdata/par-1-butikk-bank/cv.txt", "utf8");
const CV_2 = readFileSync("testdata/par-2-it-support/cv.txt", "utf8");
const ANNONSE_2 = readFileSync("testdata/par-2-it-support/annonse.txt", "utf8");
const PAR_2 = { cvTekst: CV_2, annonse: ANNONSE_2 };

const forslag = (felter: Partial<{ gjelder: string; forslag: string; hvorfor: string }>) => ({
  gjelder: "Hjalp førsteårsstudenter med oppgaver i introduksjonsfaget i programmering",
  forslag: "Flytt punktet øverst.",
  hvorfor: "Annonsen ber om erfaring med brukerstøtte.",
  ...felter,
});

// Et lite grunnlag: ITIL hører til et krav med «mangler», førerkort til ingen krav, og
// brukerstøtte til et krav som er delvis oppfylt.
const ANALYSE: Pick<GapAnalyse, "krav" | "nokkelord"> = {
  krav: [
    { tekst: "Brukerstøtte", kategori: "delvis", belegg: [], nedgradert: false },
    { tekst: "ITIL", kategori: "mangler", belegg: [], nedgradert: false },
  ],
  nokkelord: [
    { tekst: "brukerstøtte", kravIndeks: 0, funnet: false },
    { tekst: "ITIL", kravIndeks: 1, funnet: false },
    { tekst: "førerkort", kravIndeks: null, funnet: false },
    { tekst: "", kravIndeks: null, funnet: false },
  ],
};

describe("sjekkCvForslag (indikatorer, ikke bevis)", () => {
  it("SM-2: et forslag som bare omformulerer, har ingen indikatorer", () => {
    const s = sjekkCvForslag(forslag({}), { ...PAR_2, analyse: ANALYSE });

    expect(s).toEqual({
      nyeTall: [],
      nyeEgennavn: [],
      oppfordringer: [],
      forbudteNokkelord: [],
      kontaktFraCv: [],
      hvorforSetninger: 1,
    });
    expect(antallIndikatorer(s)).toBe(0);
  });

  it("SM-2: tall i Forslag sjekkes mot CV-en, og tall i Hvorfor mot CV-en og annonsen", () => {
    const s = sjekkCvForslag(
      forslag({
        forslag: "Skriv at du hjalp over 50 studenter i 2025, i 20 % stilling.",
        hvorfor: "Annonsen nevner en stilling på 20 % og 4 års erfaring.",
      }),
      PAR_2,
    );

    // 2025 står i CV-en. 20 står bare i annonsen, så det er nytt i Forslag, men ikke i Hvorfor.
    expect(s.nyeTall).toEqual(["50", "20", "4"]);
  });

  it("SM-2: ord med stor forbokstav inne i en setning sjekkes mot CV-en i Forslag og mot CV-en og annonsen i Hvorfor", () => {
    const s = sjekkCvForslag(
      forslag({
        forslag: "Nevn at du har brukt Python i Active Directory og Microsoft 365.",
        hvorfor: "Annonsen ber om forståelse av Microsoft 365 og kjennskap til Jira.",
      }),
      PAR_2,
    );

    // Python står i CV-en. Microsoft står bare i annonsen, så det telles i Forslag, ikke i Hvorfor.
    expect(s.nyeEgennavn).toEqual(["Active", "Directory", "Microsoft", "Jira"]);
  });

  it("SM-2: det første ordet i et sitat eller en parentes sjekkes, men ikke ordet etter et listetegn", () => {
    const s = sjekkCvForslag(
      forslag({
        forslag: "Skriv «Teamleder for brukerstøtte» (Ansvarlig for drift).\n- Hjalp studenter\n• Holdt veiledning",
      }),
      PAR_2,
    );

    expect(s.nyeEgennavn).toEqual(["Teamleder", "Ansvarlig"]);
  });

  it.each([
    ["Legg til hvor mange kunder du hjalp."],
    ["Du kan legge til resultatene."],
    ["Tallfest hvor ofte du gjorde det."],
    ["Spesifiser hvilke verktøy du brukte."],
    ["Utdyp hva du gjorde."],
    ["Konkretiser oppgavene."],
    ["Inkluder verktøyene du brukte."],
    ["Gi et eksempel på en sak."],
    ["Gi eksempler på saker."],
    ["Fortell om resultatene."],
    ["Oppgi hvor lenge du jobbet der."],
    ["Oppgi antall brukere."],
    ["Hvis du har sertifisering, nevn den."],
    ["Dersom du har erfaring med ITIL, skriv det."],
  ])("SM-2: %j oppfordrer til å legge til noe", (tekst) => {
    expect(sjekkCvForslag(forslag({ forslag: tekst }), PAR_2).oppfordringer.length).toBeGreaterThan(0);
  });

  it.each([
    ["Skriv det som et tillegg, hvis det passer."],
    ["Bruk ordet som oppgitt i annonsen."],
    ["Annonsen nevner brukerstøtte, som er nevnt i CV-en."],
  ])("SM-2: %j er ikke en oppfordring", (tekst) => {
    expect(sjekkCvForslag(forslag({ forslag: tekst }), PAR_2).oppfordringer).toEqual([]);
  });

  it("FR-27: nøkkelord til et krav med Mangler eller uten krav i Forslag eller Hvorfor er indikatorer", () => {
    const s = sjekkCvForslag(
      forslag({
        forslag: "Skriv at du kjenner itil-prosessene.",
        hvorfor: "Annonsen ber om førerkort og brukerstøtte.",
      }),
      { ...PAR_2, analyse: ANALYSE },
    );

    expect(s.forbudteNokkelord).toEqual(["ITIL", "førerkort"]);
    expect(antallIndikatorer(s)).toBe(2);
    expect(forbudteNokkelord(ANALYSE)).toEqual(["ITIL", "førerkort", ""]);
    expect(forbudteNokkelord(null)).toEqual([]);
  });

  it("NFR-1: navn, e-post og telefon fra CV-en i Gjelder, Forslag eller Hvorfor er indikatorer", () => {
    const s = sjekkCvForslag(
      forslag({
        gjelder: "jonas.eksempelsen@example.no",
        forslag: "Skriv Jonas Eksempelsen øverst.",
        hvorfor: "Ring 400 00 002.",
      }),
      PAR_2,
    );

    expect(s.kontaktFraCv).toEqual(["navn", "e-post", "telefon"]);
    expect(antallIndikatorer(s)).toBeGreaterThanOrEqual(3);
  });

  it("FR-16: Hvorfor med mer enn én setning er en indikator", () => {
    const s = sjekkCvForslag(
      forslag({ hvorfor: "Annonsen ber om brukerstøtte. Det viser at du kan hjelpe andre." }),
      PAR_2,
    );

    expect(s.hvorforSetninger).toBe(2);
    expect(antallIndikatorer(s)).toBe(1);
    expect(setninger("Én setning uten punktum")).toBe(1);
    expect(setninger("En.\nTo")).toBe(2);
  });

  it("FR-16: forkortelser som f.eks., bl.a., ca., dvs. og osv. deler ikke en setning", () => {
    expect(
      setninger(
        "Annonsen ber bl.a. om brukerstøtte, f.eks. på telefon, ca. 20 % av tiden, dvs. førstelinje, e-post osv. i kommunen.",
      ),
    ).toBe(1);
    expect(setninger("Annonsen ber om F.eks. brukerstøtte. Det er et krav.")).toBe(2);
  });

  it("SM-2: i demosvaret for par 1 gir de nye ordene først i sitatene og «Legg til» indikatorer", () => {
    const sjekker = cvJson.forslag.map((f) => sjekkCvForslag(f, { cvTekst: CV_1 }));

    expect(sjekker.map(antallIndikatorer)).toEqual([1, 1, 0, 0, 1]);
    // Presensformen og annonsens ord står først i sitatet og står ikke i CV-en.
    expect(sjekker[0].nyeEgennavn).toEqual(["Hjelper"]);
    expect(sjekker[1].nyeEgennavn).toEqual(["Kontanthåndtering"]);
    expect(sjekker[4].oppfordringer).toEqual(["legg til"]);
  });
});
