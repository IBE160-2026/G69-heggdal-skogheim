import type { GapAnalyse, GapGrunnlag } from "@/lib/kontrakt/gap";

// UX-DR16: plassholdere i søknadsbrevet, som «[Ditt navn]» og «[E-post]»: 1–40 tegn på
// én linje i klammer, med minst én bokstav, så «[2023]» ikke regnes med.
const PLASSHOLDER = /\[(?=[^\]\n]{1,40}\])[^\]\n]*\p{L}[^\]\n]*\]/gu;

// Plassholderne brevet har, uten duplikater og i den rekkefølgen de står.
export function plassholdere(tekst: string): string[] {
  return [...new Set(tekst.match(PLASSHOLDER) ?? [])];
}

// Ordtelleren (mål 250–400). Plassholderne telles ikke, og et «ord» må ha minst én
// bokstav eller ett tall, så tankestreker og skilletegn alene ikke telles.
export function ordAntall(tekst: string): number {
  return tekst
    .replace(PLASSHOLDER, " ")
    .split(/\s+/)
    .filter((ord) => /[\p{L}\p{N}]/u.test(ord)).length;
}

export const BREV_ORD_MIN = 250;
export const BREV_ORD_MAKS = 400;

// AD-5, FR-18: grunnlaget for brevet bygges fra den uredigerte gap-analysen
// (`generert`), aldri fra `redigert`. Bare de låste feltene sendes, uten fritekst.
export function lagGapGrunnlag(gap: GapAnalyse): GapGrunnlag {
  return {
    krav: gap.krav.map(({ tekst, kategori, belegg }) => ({ tekst, kategori, belegg })),
    nokkelord: gap.nokkelord.map(({ tekst, kravIndeks }) => ({ tekst, kravIndeks })),
  };
}
