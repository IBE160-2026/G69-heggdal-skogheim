import { z } from "zod";

import { CV_GRENSER } from "./cv";
import { fjernetForslag, GRUNNLAG_GRENSER } from "./gap";

// AD-5, AD-14: ATS-forslagene (FR-17). Samme grenser som CV-forbedringene. Et svar over
// grensene gir `ugyldig_svar` i pipelinen.
export const ATS_GRENSER = CV_GRENSER;

// Hva et forslag gjelder: en overskrift eller en linje i CV-en, eller et nøkkelord.
export const atsType = z.enum(["overskrift", "linje", "nokkelord"]);

// Et forslag eller en begrunnelse med bare mellomrom er ingen tekst.
const tekst = (maks: number) => z.string().trim().min(1).max(maks);

// Ett forslag. For `overskrift` og `linje` er «Gjelder» overskriften eller linjen sitert
// fra CV-teksten, kontrollert i pipelinen. `nokkelord` er nøkkelordet forslaget innfører,
// eller `null`. For `nokkelord` er det påkrevd, og det er det som vises som «Gjelder».
const forslagSvar = z.object({
  type: atsType,
  gjelder: z.string().max(ATS_GRENSER.gjelder),
  nokkelord: tekst(GRUNNLAG_GRENSER.nokkelordTekst).nullable(),
  forslag: tekst(ATS_GRENSER.forslagTekst),
  hvorfor: tekst(ATS_GRENSER.hvorfor),
});

// Det rå svaret fra språkmodellen, før kontrollen i kode.
export const atsSvar = z.object({
  forslag: z.array(forslagSvar).max(ATS_GRENSER.forslag),
});

// Forslagene API-et gir: bare forslag som besto beleggkontrollen og nøkkelordregelen. De
// som ble fjernet, telles i `fjernetForslag` og returneres aldri. For `nokkelord` er
// «Gjelder» satt til nøkkelordet i pipelinen.
export const atsForslag = forslagSvar;

export const atsForslagListe = z.object({
  forslag: z.array(atsForslag).max(ATS_GRENSER.forslag),
  fjernetForslag,
});

export type AtsType = z.infer<typeof atsType>;
export type AtsSvar = z.infer<typeof atsSvar>;
export type AtsForslag = z.infer<typeof atsForslag>;
export type AtsForslagListe = z.infer<typeof atsForslagListe>;
