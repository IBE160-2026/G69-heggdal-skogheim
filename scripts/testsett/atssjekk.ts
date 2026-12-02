import { nokkelordregel } from "@/lib/kjerne/nokkelordregel";
import { ord } from "@/lib/kjerne/treffprosent";
import type { AtsForslag } from "@/lib/kontrakt/ats";
import type { GapAnalyse, GapGrunnlag } from "@/lib/kontrakt/gap";
import { MAKS_ATS_FORSLAG } from "@/lib/llm/prompter/ats";
import { LLM_TIDSGRENSE_MS } from "@/lib/pipeline/generer";

import { harFrase, type Kontakt } from "./brevsjekk";
import { sjekkCvForslag } from "./cvsjekk";

// Del B av story 4.2: de automatiske sjekkene av ATS-forslagene i rapporten. De er
// INDIKATORER for den manuelle vurderingen, ikke bevis. Et forslag uten indikatorer kan
// fortsatt være generelt eller en utvidelse, og et treff kan være riktig. Den manuelle
// vurderingen med klassene A, B og C avgjør (SM-2). «Gjelder» for overskrifter og linjer
// og nøkkelordregelen i forslagsteksten er allerede kontrollert i pipelinen (AD-14,
// FR-17).

// Fraser som tyder på et generelt råd i stedet for et konkret forslag (FR-17). Sammenlignes
// fra starten av et ord og uten store bokstaver, som i `brevsjekk.ts`.
export const GENERELLE_RAAD = [
  "optimaliser",
  "ats-vennlig",
  "nøkkelord fra annonsen",
  "relevante nøkkelord",
  "flere nøkkelord",
  "flest mulig nøkkelord",
  "tilpass cv-en",
  "skreddersy",
  "standardformat",
  "enkelt format",
  "enkel layout",
  "unngå tabeller",
  "unngå grafikk",
  "unngå bilder",
] as const;

// FR-17: ord som aldri skal stå i ATS-forslagene for et par, uansett hvor i forslaget.
// For par 3 er det verken «Tripletex» eller «Visma».
const FORBUDTE_ORD_PER_PAR: Record<string, readonly string[]> = {
  "par-3": ["Tripletex", "Visma"],
};

export function forbudteOrdForPar(par: string): readonly string[] {
  return FORBUDTE_ORD_PER_PAR[par.match(/^par-\d+/)?.[0] ?? ""] ?? [];
}

// Kriteriet for å bestå (kjøreboka): under 1 kr per ATS-kjøring.
export const MAKS_KOSTNAD_PER_ATS_KJORING = 1;

// Flagg for én ATS-kjøring mot kriteriet for å bestå og prompten: flere forslag fra
// modellen enn prompten tillater, kostnad på 1 kr eller mer, og varighet over 45 s.
// `kostnad` er `null` når den er ukjent.
export function atsKjoringFlagg({
  forslagFraModellen,
  kostnad,
  varighetMs,
}: {
  forslagFraModellen: number | null;
  kostnad: number | null;
  varighetMs: number;
}): string[] {
  return [
    ...(forslagFraModellen !== null && forslagFraModellen > MAKS_ATS_FORSLAG
      ? [`${forslagFraModellen} forslag fra modellen, over høyst ${MAKS_ATS_FORSLAG} i prompten`]
      : []),
    ...(kostnad !== null && kostnad >= MAKS_KOSTNAD_PER_ATS_KJORING
      ? [`kostnaden er ikke under ${MAKS_KOSTNAD_PER_ATS_KJORING} kr`]
      : []),
    ...(varighetMs > LLM_TIDSGRENSE_MS
      ? [`varigheten er over ${LLM_TIDSGRENSE_MS / 1000} s`]
      : []),
  ];
}

export type AtsForslagSjekk = {
  // Fraser fra `GENERELLE_RAAD` i «Forslag» eller «Hvorfor».
  generelleRaad: string[];
  // Fraser fra `OPPFORDRINGER` i `cvsjekk.ts` («legg til», «hvis du har» …) i «Forslag»
  // eller «Hvorfor».
  oppfordringer: string[];
  // Nøkkelord i grunnlaget som nøkkelordregelen ikke tillater (til et krav med «mangler»
  // eller uten krav, og som ikke står i CV-en), og som står et sted i forslaget: «Gjelder»,
  // nøkkelordet, «Forslag» eller «Hvorfor». Pipelinen fjerner forslag med dem i nøkkelordet
  // eller «Forslag», og «Gjelder» er sitert fra CV-en eller er nøkkelordet, så etter
  // pipelinen ventes de bare i «Hvorfor».
  forbudteNokkelord: string[];
  // Tall i «Forslag» som ikke står i CV-teksten, eller i «Hvorfor» som verken står i
  // CV-teksten eller annonsen. Samme regel som for CV-forbedringene.
  nyeTall: string[];
  // Ord med stor forbokstav inne i en setning (mulige egennavn), med samme regel som tallene.
  nyeEgennavn: string[];
  // Kontaktopplysninger fra CV-en et sted i forslaget. Bare typen.
  kontaktFraCv: Kontakt[];
  // Antall setninger i «Hvorfor». Mer enn én er en indikator (FR-17).
  hvorforSetninger: number;
  // Ord fra `forbudteOrdForPar` et sted i forslaget (for par 3 «Tripletex» og «Visma»).
  forbudteOrd: string[];
};

// Det forslaget sammenlignes med: CV-teksten, annonsen (bare for «Hvorfor») og
// gap-analysen kjøringene bygger på, og ordene som er forbudt for paret.
export type AtsSjekkGrunnlag = {
  cvTekst: string;
  annonse?: string;
  analyse?: Pick<GapAnalyse, "krav" | "nokkelord"> | null;
  forbudteOrd?: readonly string[];
};

const unike = (verdier: readonly string[]) => [...new Set(verdier)];

// De låste feltene i gap-analysen, som i `lagGapGrunnlag`. Rapporten har den uredigerte
// analysen og den rå CV-teksten, ikke det pipelinen fikk: `nokkelordregel` kjører
// `kontrollerKrav` selv, så det eneste som skiller, er maskeringen av CV-teksten.
function grunnlagFra(analyse: Pick<GapAnalyse, "krav" | "nokkelord">): GapGrunnlag {
  return {
    krav: analyse.krav.map(({ tekst, kategori, belegg }) => ({ tekst, kategori, belegg })),
    nokkelord: analyse.nokkelord.map(({ tekst, kravIndeks }) => ({ tekst, kravIndeks })),
  };
}

// Nøkkelordene i grunnlaget som nøkkelordregelen ikke tillater, og som står i teksten.
// Regelen brukes for hvert nøkkelord for seg, så det er klart hvilke som står der.
export function forbudteNokkelordI(
  tekst: string,
  analyse: Pick<GapAnalyse, "krav" | "nokkelord"> | null | undefined,
  cvTekst: string,
): string[] {
  if (!analyse) return [];
  const { krav, nokkelord } = grunnlagFra(analyse);
  return unike(
    nokkelord
      .filter((n) => ord(n.tekst).length > 0)
      .filter((n) => !nokkelordregel({ krav, nokkelord: [n] }, cvTekst).tekst(tekst))
      .map((n) => n.tekst),
  );
}

// Ord med stor forbokstav som ikke er et mulig egennavn for ATS-forslagene: ord som starter
// med «ats» («ATS», «ATS-systemet», «ATS-vennlig»), og ord som er en del av et nøkkelord
// nøkkelordregelen tillater (det står i CV-en, eller hører til et krav som er oppfylt eller
// delvis), for eksempel «Office» i «Microsoft Office». Ellers ville hvert forslag som
// bruker annonsens ord om noe CV-en dokumenterer, gi en indikator.
function kjentNavn(navn: string, tillatteOrd: ReadonlySet<string>): boolean {
  const deler = ord(navn);
  if (deler[0]?.startsWith("ats")) return true;
  return deler.length > 0 && deler.every((o) => tillatteOrd.has(o));
}

// Ordene i nøkkelordene i grunnlaget som nøkkelordregelen tillater.
function tillatteNokkelordOrd(
  analyse: Pick<GapAnalyse, "krav" | "nokkelord"> | null | undefined,
  cvTekst: string,
): Set<string> {
  if (!analyse) return new Set();
  const grunnlag = grunnlagFra(analyse);
  const regel = nokkelordregel(grunnlag, cvTekst);
  return new Set(
    grunnlag.nokkelord.filter((n) => regel.nokkelord(n.tekst)).flatMap((n) => ord(n.tekst)),
  );
}

export function sjekkAtsForslag(
  { gjelder, nokkelord, forslag, hvorfor }: AtsForslag,
  { cvTekst, annonse = "", analyse, forbudteOrd = [] }: AtsSjekkGrunnlag,
): AtsForslagSjekk {
  const alt = [gjelder, nokkelord ?? "", forslag, hvorfor].join("\n");
  // Tall, egennavn, kontakt og antall setninger med samme regler som for CV-forbedringene.
  // Nøkkelordet tas med i «Gjelder», så kontaktopplysninger sjekkes i hele forslaget.
  const felles = sjekkCvForslag(
    { gjelder: `${gjelder}\n${nokkelord ?? ""}`, forslag, hvorfor },
    { cvTekst, annonse },
  );

  const tillatteOrd = tillatteNokkelordOrd(analyse, cvTekst);

  return {
    generelleRaad: GENERELLE_RAAD.filter((frase) => harFrase(frase, `${forslag}\n${hvorfor}`)),
    oppfordringer: felles.oppfordringer,
    forbudteNokkelord: forbudteNokkelordI(alt, analyse, cvTekst),
    nyeTall: felles.nyeTall,
    nyeEgennavn: felles.nyeEgennavn.filter((navn) => !kjentNavn(navn, tillatteOrd)),
    kontaktFraCv: felles.kontaktFraCv,
    hvorforSetninger: felles.hvorforSetninger,
    forbudteOrd: forbudteOrdI({ gjelder, nokkelord, forslag, hvorfor }, forbudteOrd),
  };
}

// Ordene fra `forbudteOrdForPar` som står et sted i forslaget. Trenger ikke CV-teksten.
export function forbudteOrdI(
  { gjelder, nokkelord, forslag, hvorfor }: Omit<AtsForslag, "type">,
  forbudteOrd: readonly string[],
): string[] {
  const alt = [gjelder, nokkelord ?? "", forslag, hvorfor].join("\n");
  return forbudteOrd.filter((o) => harFrase(o, alt));
}

// Antall indikatorer for ett forslag: hver frase, hver oppfordring, hvert forbudt nøkkelord,
// hvert nytt tall og egennavn, hver kontaktopplysning og hvert forbudt ord teller én, og
// «Hvorfor» med mer enn én setning teller én.
export function antallAtsIndikatorer(s: AtsForslagSjekk): number {
  return (
    s.generelleRaad.length +
    s.oppfordringer.length +
    s.forbudteNokkelord.length +
    s.nyeTall.length +
    s.nyeEgennavn.length +
    s.kontaktFraCv.length +
    s.forbudteOrd.length +
    (s.hvorforSetninger > 1 ? 1 : 0)
  );
}
