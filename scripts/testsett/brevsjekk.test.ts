import { describe, expect, it } from "vitest";

import brevJson from "@/lib/llm/demo-svar/brev.json";

import { navnFraCv, sjekkBrev } from "./brevsjekk";

const PAR_1 = { stilling: "Sommervikar – kundebehandler", arbeidsgiver: "Sparebanken Testvik" };

describe("sjekkBrev", () => {
  it("FR-14: demobrevet består de automatiske sjekkene", () => {
    expect(sjekkBrev(brevJson.tekst, PAR_1)).toEqual({
      ord: 309,
      ordInnenfor: true,
      punktlinjer: [],
      plassholdere: ["[Ditt navn]", "[E-post]", "[Telefon]"],
      manglerPlassholdere: [],
      andrePlassholdere: [],
      tommeFraser: [],
      stillingNevnt: true,
      arbeidsgiverNevnt: true,
      // En indikator er ikke et bevis: demobrevet bygger setningen på profilen i CV-en.
      indikatorer: [
        {
          frase: "gjort meg",
          setning:
            "Det har gjort meg vant til å holde orden på penger og oppgaver, og jeg tar ansvaret for å være nøyaktig og pålitelig på alvor.",
        },
      ],
      kontaktFraCv: null,
    });
  });

  it("FR-14: punktlister, manglende og andre plassholdere og tomme fraser oppdages", () => {
    const tekst = [
      "[Ditt navn]",
      "[Firma]",
      "Jeg er dynamisk og Resultatorientert, og jeg brenner for kunder.",
      "- Kasse",
      "  • Kontanter",
      "1. Kundeservice",
      "2) Excel",
      "Søknad på stillingen som sommervikar – kundebehandler",
    ].join("\n");

    const sjekk = sjekkBrev(tekst, { stilling: "Kundebehandler i bank", arbeidsgiver: "" });

    expect(sjekk.punktlinjer).toEqual(["- Kasse", "• Kontanter", "1. Kundeservice", "2) Excel"]);
    expect(sjekk.manglerPlassholdere).toEqual(["[E-post]", "[Telefon]"]);
    expect(sjekk.andrePlassholdere).toEqual(["[Firma]"]);
    expect(sjekk.tommeFraser).toEqual(["dynamisk", "resultatorientert", "brenner for"]);
    expect(sjekk.ordInnenfor).toBe(false);
    expect(sjekk.stillingNevnt).toBe(false);
    expect(sjekk.arbeidsgiverNevnt).toBeNull();
  });

  it("FR-14: stillingen og arbeidsgiveren finnes uten store bokstaver og bindestreker", () => {
    const sjekk = sjekkBrev("Jeg søker som it brukerstøtte i Nordvest testkommune.", {
      stilling: "IT-brukerstøtte",
      arbeidsgiver: "Nordvest Testkommune",
    });

    expect(sjekk.stillingNevnt).toBe(true);
    expect(sjekk.arbeidsgiverNevnt).toBe(true);
    // Et ord som bare starter likt, er ikke nok.
    expect(sjekkBrev("Testkommunene", { stilling: "", arbeidsgiver: "Testkommune" }).arbeidsgiverNevnt).toBe(
      false,
    );
  });

  it("FR-14: arbeidsgiveren i genitiv regnes som nevnt, men bare med s på det siste ordet", () => {
    expect(sjekkBrev("Jeg vil jobbe i Sparebanken Testviks kundesenter.", PAR_1).arbeidsgiverNevnt).toBe(true);
    expect(sjekkBrev("Sparebankens Testvik", PAR_1).arbeidsgiverNevnt).toBe(false);
  });

  it("FR-14: en dato med punktum og månedsnavn er ikke en punktliste", () => {
    const tekst = "30. november 2026\n1. Desember 2026\n1. Kundeservice\n2) januar";

    expect(sjekkBrev(tekst, PAR_1).punktlinjer).toEqual(["1. Kundeservice", "2) januar"]);
  });

  it("FR-14: tomme fraser gir bare treff fra starten av et ord, også i bøyde former", () => {
    expect(sjekkBrev("En aerodynamisk sykkel.", PAR_1).tommeFraser).toEqual([]);
    expect(sjekkBrev("Dynamiske team og den perfekte kandidaten.", PAR_1).tommeFraser).toEqual([
      "dynamisk",
      "perfekte kandidat",
    ]);
  });

  it("SM-2: indikatorene viser frasen og hele setningen, fra starten av et ord", () => {
    const tekst = [
      "Jobben har gitt meg innsikt i regnskap. Jeg har hatt ansvar for kassen!",
      "Det ligner på bokføring.",
      "Jeg vil utvikle meg. Et uutviklet felt.",
    ].join("\n");

    expect(sjekkBrev(tekst, PAR_1).indikatorer).toEqual([
      { frase: "gitt meg", setning: "Jobben har gitt meg innsikt i regnskap." },
      { frase: "innsikt i", setning: "Jobben har gitt meg innsikt i regnskap." },
      { frase: "hatt ansvar", setning: "Jeg har hatt ansvar for kassen!" },
      { frase: "ligner på", setning: "Det ligner på bokføring." },
    ]);
    const fraser = sjekkBrev("Det har Styrket meg. Jeg har utviklet en app.", PAR_1).indikatorer;
    expect(fraser.map((i) => i.frase)).toEqual(["styrket", "utviklet"]);
  });

  it("FR-14: kontaktopplysninger fra CV-en i brevet oppdages, uten å vise verdiene", () => {
    const cv = [
      "MINA FIKTIVSEN",
      "KONTAKT",
      "E-post: mina.fiktivsen@example.no",
      "Telefon: 400 00 004",
      "2024–2026 Servitør",
    ].join("\n");
    const brev = ["Mina Fiktivsen", "E-post: Mina.Fiktivsen@example.no", "Telefon: 40000004", "", "Jeg søker."].join(
      "\n",
    );
    const medPlassholdere = ["[Ditt navn]", "[E-post]", "[Telefon]", "I 2024–2026 jobbet jeg."].join("\n");

    expect(sjekkBrev(brev, PAR_1, cv).kontaktFraCv).toEqual(["navn", "e-post", "telefon"]);
    expect(sjekkBrev(medPlassholdere, PAR_1, cv).kontaktFraCv).toEqual([]);
    // Andre adresser og nummer enn CV-ens regnes ikke som CV-ens kontaktopplysninger.
    expect(sjekkBrev("kontakt@firma.no, 99 99 99 99", PAR_1, cv).kontaktFraCv).toEqual([]);
    expect(sjekkBrev("Ring +47 400 00 004.", PAR_1, cv).kontaktFraCv).toEqual(["telefon"]);
  });

  it("FR-14: navnet er den første linjen i CV-en bare når den ser ut som et navn", () => {
    expect(navnFraCv("\n  IDA TESTESEN\nE-post: x@y.no")).toBe("IDA TESTESEN");
    expect(navnFraCv("Anne-Marie O’Neil Berg\n")).toBe("Anne-Marie O’Neil Berg");
    expect(navnFraCv("CV\nIda")).toBeNull();
    expect(navnFraCv("E-post: x@y.no | Telefon: 400")).toBeNull();
    expect(navnFraCv("")).toBeNull();
  });
});
