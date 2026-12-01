import "server-only";

import type { GapGrunnlag } from "@/lib/kontrakt/gap";

import {
  ANNONSE_SLUTT,
  ANNONSE_START,
  CV_SLUTT,
  CV_START,
  GRUNNLAG_SLUTT,
  GRUNNLAG_START,
  utenAvgrensere,
} from "./gap";

// NFR-9: brukermeldingen for delene som bygger på gap-analysen (søknadsbrevet og
// CV-forbedringene). CV-teksten, annonsen og grunnlaget er upålitelige data og står
// mellom hver sine avgrensere. Flyttet hit fra `brev.ts` i del B av story 4.1, tegn for
// tegn uendret, så brevets brukermelding er den samme som før.

// Bare de låste feltene i grunnlaget, i fast rekkefølge, uten fritekst (FR-18). Hver
// tekst renses for avgrensere før den skrives som kompakt JSON.
export function grunnlagJson({ krav, nokkelord }: GapGrunnlag): string {
  return JSON.stringify({
    krav: krav.map(({ tekst, kategori, belegg }) => ({
      tekst: utenAvgrensere(tekst),
      kategori,
      belegg: belegg.map(utenAvgrensere),
    })),
    nokkelord: nokkelord.map(({ tekst, kravIndeks }) => ({
      tekst: utenAvgrensere(tekst),
      kravIndeks,
    })),
  });
}

export function grunnlagBrukermelding({
  cvTekst,
  annonse,
  gap,
}: {
  cvTekst: string;
  annonse: string;
  gap: GapGrunnlag;
}): string {
  return [
    CV_START,
    utenAvgrensere(cvTekst),
    CV_SLUTT,
    "",
    ANNONSE_START,
    utenAvgrensere(annonse),
    ANNONSE_SLUTT,
    "",
    GRUNNLAG_START,
    // JSON escaper ikke `<` og `>`, så en avgrenser i en tekst står ordrett i JSON-en.
    // Den er allerede fjernet over, og dette er en ekstra sikring.
    utenAvgrensere(grunnlagJson(gap)),
    GRUNNLAG_SLUTT,
  ].join("\n");
}
