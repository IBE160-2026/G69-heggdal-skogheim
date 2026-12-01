import { forslagSomTekst } from "@/components/cvTekst";
import type { AtsForslagListe } from "@/lib/kontrakt/ats";

export const INGEN_ATS_FORSLAG = "Ingen ATS-forslag for denne annonsen.";

// FR-17, FR-18: kopien av ATS-forslagene slik de står etter redigering, i samme format
// som CV-forbedringene. «Gjelder» er overskriften, linjen eller nøkkelordet.
export function atsSomTekst({ forslag }: AtsForslagListe): string {
  return forslagSomTekst(forslag, INGEN_ATS_FORSLAG);
}

// UX-DR17: linjen om ATS-forslag som ble fjernet fordi de ikke hadde dekning i CV-en.
export function fjernetAtsForslagTekst(antall: number): string {
  return antall === 1
    ? "1 forslag ble fjernet fordi det ikke hadde dekning i CV-en."
    : `${antall} forslag ble fjernet fordi de ikke hadde dekning i CV-en.`;
}
