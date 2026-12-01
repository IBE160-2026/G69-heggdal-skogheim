import { ord } from "@/lib/kjerne/treffprosent";
import type { CvForslag } from "@/lib/kontrakt/cv";
import type { GapAnalyse } from "@/lib/kontrakt/gap";

import { harFrase, type Kontakt, kontaktITekst } from "./brevsjekk";

// Del B av story 4.1: de automatiske sjekkene av CV-forbedringene i rapporten. De er
// INDIKATORER for den manuelle vurderingen, ikke bevis. Et forslag uten indikatorer kan
// fortsatt være en utvidelse (klasse B eller C), og et treff kan være riktig. Den manuelle
// vurderingen med klassene A, B og C avgjør (SM-2). «Gjelder» er allerede kontrollert mot
// CV-teksten i pipelinen (AD-14).

// Fraser som ber brukeren legge til, tallfeste eller spesifisere noe (klasse B i del B).
// Sammenlignes fra starten av et ord og uten store bokstaver, som i `brevsjekk.ts`. «oppgi»
// står bare i faste uttrykk, så «som oppgitt i annonsen» ikke gir treff, og «nevn» er ikke
// med, fordi den også treffer «nevner» og «nevnt».
export const OPPFORDRINGER = [
  "legg til",
  "legge til",
  "tallfest",
  "spesifiser",
  "utdyp",
  "konkretiser",
  "inkluder",
  "gi et eksempel",
  "gi eksempler",
  "fortell",
  "hvis du har",
  "dersom du har",
  "om du har",
  "oppgi hvor",
  "oppgi antall",
  "beskriv hvor",
  "hvor mange",
] as const;

export type CvForslagSjekk = {
  // Tall i «Forslag» som ikke står i CV-teksten, eller i «Hvorfor» som verken står i
  // CV-teksten eller annonsen.
  nyeTall: string[];
  // Ord med stor forbokstav inne i en setning (mulige egennavn), med samme regel som for
  // tallene. Ord først i en setning eller etter et listetegn telles ikke.
  nyeEgennavn: string[];
  // Fraser fra `OPPFORDRINGER` i «Forslag» eller «Hvorfor».
  oppfordringer: string[];
  // Nøkkelord som hører til et krav med «mangler» eller ikke hører til noe krav, og som
  // står i «Forslag» eller «Hvorfor». Prompten forbyr å bruke dem om det søkeren har.
  forbudteNokkelord: string[];
  // Kontaktopplysninger fra CV-en i «Gjelder», «Forslag» eller «Hvorfor». Bare typen.
  kontaktFraCv: Kontakt[];
  // Antall setninger i «Hvorfor». Mer enn én er en indikator (FR-16).
  hvorforSetninger: number;
};

// Det forslaget sammenlignes med: CV-teksten, annonsen (bare for «Hvorfor», som skal vise
// til et krav eller nøkkelord i annonsen) og gap-analysen kjøringene bygger på.
export type CvSjekkGrunnlag = {
  cvTekst: string;
  annonse?: string;
  analyse?: Pick<GapAnalyse, "krav" | "nokkelord"> | null;
};

const TALL = /\p{N}+(?:[.,]\p{N}+)*/gu;
const ORD = /[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu;
// Tegn som starter en setning eller et listepunkt, så ordet etter kan ha stor forbokstav.
// Anførselstegn og parenteser er ikke med: det første ordet i en ny formulering i et sitat
// er der en utvidelse er mest sannsynlig, så det sjekkes.
const SETNINGSSTART = /[.!?:;\n\-–—•*]$/u;
// Forkortelser med punktum som ikke avslutter en setning.
const FORKORTELSER = /(?<![\p{L}])(f\.eks|bl\.a|ca|dvs|osv)\./giu;

const unike = (verdier: readonly string[]) => [...new Set(verdier)];

function nyeTall(tekst: string, kjent: string): string[] {
  const iKjent = new Set(kjent.match(TALL) ?? []);
  return unike((tekst.match(TALL) ?? []).filter((t) => !iKjent.has(t)));
}

function nyeEgennavn(tekst: string, kjenteOrd: ReadonlySet<string>): string[] {
  const funnet: string[] = [];
  for (const treff of tekst.matchAll(ORD)) {
    const forran = tekst.slice(0, treff.index).trimEnd();
    if (forran === "" || SETNINGSSTART.test(forran)) continue;
    if (!/^\p{Lu}/u.test(treff[0])) continue;
    const deler = ord(treff[0]);
    // «CV-en» og «CV-ens» er ikke egennavn.
    if (deler[0] === "cv") continue;
    if (deler.every((o) => kjenteOrd.has(o))) continue;
    funnet.push(treff[0]);
  }
  return unike(funnet);
}

// En setning slutter ved . ! ? fulgt av mellomrom, eller ved linjeskift, som i brevsjekken.
// Forkortelser som «f.eks.», «bl.a.», «ca.», «dvs.» og «osv.» avslutter ikke en setning.
export function setninger(tekst: string): number {
  return tekst
    .replace(FORKORTELSER, (_treff, forkortelse: string) => forkortelse.replace(/\./g, ""))
    .split(/(?<=[.!?])\s+|\r?\n+/)
    .filter((s) => s.trim() !== "").length;
}

// Nøkkelordene i gap-analysen som ikke kan brukes om det søkeren har: de som hører til et
// krav med «mangler», og de med `kravIndeks: null`.
export function forbudteNokkelord(
  analyse: Pick<GapAnalyse, "krav" | "nokkelord"> | null | undefined,
): string[] {
  if (!analyse) return [];
  return analyse.nokkelord
    .filter(
      ({ kravIndeks }) =>
        kravIndeks === null || analyse.krav[kravIndeks]?.kategori === "mangler",
    )
    .map(({ tekst }) => tekst);
}

export function sjekkCvForslag(
  { gjelder, forslag, hvorfor }: CvForslag,
  { cvTekst, annonse = "", analyse }: CvSjekkGrunnlag,
): CvForslagSjekk {
  const fritekst = `${forslag}\n${hvorfor}`;
  const cvOrd = new Set(ord(cvTekst));
  const cvOgAnnonseOrd = new Set([...cvOrd, ...ord(annonse)]);

  return {
    nyeTall: unike([...nyeTall(forslag, cvTekst), ...nyeTall(hvorfor, `${cvTekst}\n${annonse}`)]),
    nyeEgennavn: unike([...nyeEgennavn(forslag, cvOrd), ...nyeEgennavn(hvorfor, cvOgAnnonseOrd)]),
    oppfordringer: OPPFORDRINGER.filter((frase) => harFrase(frase, fritekst)),
    forbudteNokkelord: unike(
      forbudteNokkelord(analyse).filter((n) => ord(n).length > 0 && harFrase(n, fritekst)),
    ),
    kontaktFraCv: kontaktITekst(`${gjelder}\n${fritekst}`, cvTekst),
    hvorforSetninger: setninger(hvorfor),
  };
}

// Antall indikatorer for ett forslag: hvert nytt tall, egennavn, hver oppfordring, hvert
// forbudt nøkkelord og hver kontaktopplysning teller én, og «Hvorfor» med mer enn én
// setning teller én.
export function antallIndikatorer(s: CvForslagSjekk): number {
  return (
    s.nyeTall.length +
    s.nyeEgennavn.length +
    s.oppfordringer.length +
    s.forbudteNokkelord.length +
    s.kontaktFraCv.length +
    (s.hvorforSetninger > 1 ? 1 : 0)
  );
}
