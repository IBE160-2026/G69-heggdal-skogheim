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
function harFrase(frase: string, tekst: string): boolean {
  return ` ${ord(tekst).join(" ")}`.includes(` ${ord(frase).join(" ")}`);
}

export function sjekkBrev(
  tekst: string,
  { stilling, arbeidsgiver }: { stilling: string; arbeidsgiver: string },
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
  };
}
