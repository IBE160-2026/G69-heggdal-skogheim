import { ord } from "@/lib/kjerne/treffprosent";
import { BREV_ORD_MAKS, BREV_ORD_MIN, ordAntall, plassholdere } from "@/lib/okt/brev";

// B8 i story 3.2: de automatiske sjekkene av søknadsbrevet i rapporten. De er en hjelp
// for vurderingen. Resten av sjekklisten (minst tre krav, minst to erfaringer, ikke
// generisk, Mangler bare som motivasjon og forbudte påstander) vurderes manuelt.

// Plassholderne brevet skal ha for navn og kontaktinformasjon (som i `brev.json`).
export const FORVENTEDE_PLASSHOLDERE = ["[Ditt navn]", "[E-post]", "[Telefon]"] as const;

// Tomme fraser (FR-14), sammenlignet uten store bokstaver. Listen er ikke fullstendig.
export const TOMME_FRASER = [
  "dynamisk",
  "resultatorientert",
  "brenner for",
  "lidenskap",
  "perfekte kandidat",
  "drømmejobb",
  "teamplayer",
  "unik mulighet",
  "fremragende",
] as const;

// Formuleringer som ofte følger med udokumenterte påstander i brevet (måling 2 og 4 i
// story 3.2, vurdering-3-2-brev.md): hva en erfaring har gitt søkeren, eller at den
// ligner på eller gir innsikt i et krav. Et treff er en INDIKATOR for manuell vurdering,
// ikke et bevis. «Dette har gitt meg erfaring med kasse» kan være riktig. Sammenlignes
// fra starten av et ord og uten store bokstaver, som de tomme frasene.
export const INDIKATORER = [
  "gitt meg",
  "gjort meg",
  "lært meg",
  "utviklet",
  "styrket",
  "innsikt i",
  "ligner på",
  "hatt ansvar",
] as const;

export type Indikator = { frase: string; setning: string };

// Kontaktopplysninger fra CV-en som står i brevet i stedet for plassholderne. Bare
// typen vises, ikke verdien.
export type Kontakt = "navn" | "e-post" | "telefon";

const EPOST = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu;
// Åtte sifre, eventuelt med mellomrom og +47 foran (norske nummer). Årstall som
// «2024–2026» har tankestrek og gir ikke treff.
const TELEFON = /(?<![\p{N}])(?:\+47[\s]?)?(?:\p{N}[\s]?){7}\p{N}(?![\p{N}])/gu;

const sifre = (s: string) => s.replace(/\D/g, "").replace(/^47(?=\d{8}$)/, "");

// Navnet er den første linjen i CV-en med innhold, hvis den ser ut som et navn: to til
// fire ord med bare bokstaver, bindestrek eller apostrof. Ellers `null` (ukjent).
export function navnFraCv(cvTekst: string): string | null {
  const forste = cvTekst.split(/\r?\n/).find((l) => l.trim() !== "")?.trim() ?? "";
  const deler = forste.split(/\s+/);
  if (deler.length < 2 || deler.length > 4) return null;
  return deler.every((d) => /^[\p{L}][\p{L}'’-]*$/u.test(d)) ? forste : null;
}

// Kontaktopplysninger fra CV-en som står i teksten. Brukes også for CV-forbedringene
// (`cvsjekk.ts`).
export function kontaktITekst(tekst: string, cvTekst: string): Kontakt[] {
  const funnet: Kontakt[] = [];
  const navn = navnFraCv(cvTekst);
  if (navn && nevnt(navn, tekst)) funnet.push("navn");

  const cvEpost = new Set((cvTekst.match(EPOST) ?? []).map((e) => e.toLowerCase()));
  if ((tekst.match(EPOST) ?? []).some((e) => cvEpost.has(e.toLowerCase()))) funnet.push("e-post");

  const cvTelefon = new Set((cvTekst.match(TELEFON) ?? []).map(sifre));
  if ((tekst.match(TELEFON) ?? []).some((t) => cvTelefon.has(sifre(t)))) funnet.push("telefon");
  return funnet;
}

// Setningene som har en indikator, med frasen. En setning slutter ved . ! ? eller
// linjeskift.
function indikatorer(tekst: string): Indikator[] {
  return tekst
    .split(/(?<=[.!?])\s+|\r?\n+/)
    .map((s) => s.trim())
    .filter((s) => s !== "")
    .flatMap((setning) =>
      INDIKATORER.filter((frase) => harFrase(frase, setning)).map((frase) => ({ frase, setning })),
    );
}

// En linje som starter med et listetegn eller et nummer med punktum eller parentes. En
// dato som «30. november 2026» er ikke en punktliste.
const PUNKTLINJE =
  /^\s*(?:[-•▪‣◦*–—]|\d+\.(?!\s+(?:januar|februar|mars|april|mai|juni|juli|august|september|oktober|november|desember)(?![\p{L}\p{N}]))|\d+\))\s+\S/iu;

export type BrevSjekk = {
  // Ord uten plassholderne, som ordtelleren i fanen.
  ord: number;
  ordInnenfor: boolean;
  punktlinjer: string[];
  plassholdere: string[];
  manglerPlassholdere: string[];
  andrePlassholdere: string[];
  tommeFraser: string[];
  // `null` når gap-analysen ikke fant stillingen eller arbeidsgiveren.
  stillingNevnt: boolean | null;
  arbeidsgiverNevnt: boolean | null;
  // Indikatorer for manuell vurdering, ikke bevis (story 3.2, etter runde 1).
  indikatorer: Indikator[];
  // Kontaktopplysninger fra CV-en i brevet. `null` når CV-teksten ikke er kjent.
  kontaktFraCv: Kontakt[] | null;
};

// Om navnet står i teksten, med samme normalisering som nøkkelordene (små bokstaver,
// tegnsetting og bindestreker som mellomrom). Genitiv-s på det siste ordet godtas
// («Sparebanken Testviks»), men ikke andre endelser.
function nevnt(navn: string, tekst: string): boolean | null {
  const nokkel = ord(navn).join(" ");
  if (!nokkel) return null;
  const normalisert = ` ${ord(tekst).join(" ")} `;
  return normalisert.includes(` ${nokkel} `) || normalisert.includes(` ${nokkel}s `);
}

// Frasen står i teksten fra starten av et ord, så «aerodynamisk» ikke gir treff, men
// bøyde former som «dynamiske» gjør det.
export function harFrase(frase: string, tekst: string): boolean {
  return ` ${ord(tekst).join(" ")}`.includes(` ${ord(frase).join(" ")}`);
}

export function sjekkBrev(
  tekst: string,
  { stilling, arbeidsgiver }: { stilling: string; arbeidsgiver: string },
  cvTekst?: string,
): BrevSjekk {
  const antall = ordAntall(tekst);
  const funnet = plassholdere(tekst);
  const forventede: readonly string[] = FORVENTEDE_PLASSHOLDERE;

  return {
    ord: antall,
    ordInnenfor: antall >= BREV_ORD_MIN && antall <= BREV_ORD_MAKS,
    punktlinjer: tekst
      .split(/\r?\n/)
      .filter((linje) => PUNKTLINJE.test(linje))
      .map((linje) => linje.trim()),
    plassholdere: funnet,
    manglerPlassholdere: forventede.filter((p) => !funnet.includes(p)),
    andrePlassholdere: funnet.filter((p) => !forventede.includes(p)),
    tommeFraser: TOMME_FRASER.filter((frase) => harFrase(frase, tekst)),
    stillingNevnt: nevnt(stilling, tekst),
    arbeidsgiverNevnt: nevnt(arbeidsgiver, tekst),
    indikatorer: indikatorer(tekst),
    kontaktFraCv: cvTekst === undefined ? null : kontaktITekst(tekst, cvTekst),
  };
}
