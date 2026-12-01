import type { CvForbedringer } from "@/lib/kontrakt/cv";

// FR-16–FR-18: kopien av forslagene (CV-forbedringer og ATS-forslag) slik de står etter
// redigering. Hvert forslag har «Gjelder: …», «Forslag: …» og «Hvorfor: …» på hver sin
// linje, og forslagene skilles med en tom linje. Redigerte tekster kan ha mellomrom og
// linjeskift i endene. De tas bort i kopien. Uten forslag kopieres `ingen`, teksten for
// den tomme tilstanden.
export function forslagSomTekst(
  forslag: readonly { gjelder: string; forslag: string; hvorfor: string }[],
  ingen: string,
): string {
  if (forslag.length === 0) return ingen;
  return forslag
    .map(({ gjelder, forslag: tekst, hvorfor }) =>
      [`Gjelder: ${gjelder}`, `Forslag: ${tekst.trim()}`, `Hvorfor: ${hvorfor.trim()}`].join(
        "\n",
      ),
    )
    .join("\n\n");
}

export function cvSomTekst({ forslag }: CvForbedringer): string {
  return forslagSomTekst(forslag, INGEN_FORSLAG);
}

// UX-DR17: linjen om forslag som ble fjernet fordi belegget ikke fantes i CV-en.
export function fjernetForslagTekst(antall: number): string {
  return antall === 1
    ? "1 forslag ble fjernet fordi belegget ikke fantes i CV-en."
    : `${antall} forslag ble fjernet fordi beleggene ikke fantes i CV-en.`;
}

export const INGEN_FORSLAG = "Ingen forslag til CV-forbedringer for denne annonsen.";
