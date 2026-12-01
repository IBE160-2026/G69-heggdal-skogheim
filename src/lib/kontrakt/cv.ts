import { z } from "zod";

import { belegg, fjernetForslag } from "./gap";

// AD-5, AD-14: CV-forbedringene (FR-16). Grensene gjelder svaret fra språkmodellen. Et
// svar over grensene gir `ugyldig_svar` i pipelinen, som for brevet.
export const CV_GRENSER = {
  forslag: 10,
  gjelder: 500,
  forslagTekst: 1000,
  hvorfor: 500,
} as const;

// Et forslag eller en begrunnelse med bare mellomrom er ingen tekst.
const tekst = (maks: number) => z.string().trim().min(1).max(maks);

// Ett forslag: «Gjelder» er et belegg sitert ordrett fra CV-teksten, kontrollert i
// pipelinen. «Forslag» og «Hvorfor» er fritekst.
const forslagSvar = z.object({
  gjelder: belegg.max(CV_GRENSER.gjelder),
  forslag: tekst(CV_GRENSER.forslagTekst),
  hvorfor: tekst(CV_GRENSER.hvorfor),
});

// Det rå svaret fra språkmodellen, før beleggkontrollen i kode.
export const cvSvar = z.object({
  forslag: z.array(forslagSvar).max(CV_GRENSER.forslag),
});

// Forslagene API-et gir: bare forslag der «Gjelder» står i CV-teksten. De som ble
// fjernet, telles i `fjernetForslag` og returneres aldri. Samme grenser som svaret.
export const cvForslag = forslagSvar;

export const cvForbedringer = z.object({
  forslag: z.array(cvForslag).max(CV_GRENSER.forslag),
  fjernetForslag,
});

export type CvSvar = z.infer<typeof cvSvar>;
export type CvForslag = z.infer<typeof cvForslag>;
export type CvForbedringer = z.infer<typeof cvForbedringer>;
