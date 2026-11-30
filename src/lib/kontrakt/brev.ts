import { z } from "zod";

import { belegg, fjernetBelegg } from "./gap";

// AD-5, AD-14: søknadsbrevet. Grensene gjelder svaret fra språkmodellen. Et svar over
// grensene gir `ugyldig_svar` i pipelinen, som for gap.
export const BREV_GRENSER = {
  tekst: 6000,
  byggerPaa: 15,
  beleggTekst: 500,
} as const;

// Et brev med bare mellomrom er ikke et brev.
const brevTekst = z.string().trim().min(1).max(BREV_GRENSER.tekst);

// Det rå svaret fra språkmodellen, før beleggkontrollen i kode.
export const brevSvar = z.object({
  tekst: brevTekst,
  byggerPaa: z
    .array(belegg.max(BREV_GRENSER.beleggTekst))
    .max(BREV_GRENSER.byggerPaa),
});

// Brevet API-et gir: *Bygger på* har bare belegg som står i CV-teksten (FR-15), og de
// som ble fjernet, telles i `fjernetBelegg`.
export const soknadsbrev = z.object({
  tekst: brevTekst,
  byggerPaa: z.array(belegg).max(BREV_GRENSER.byggerPaa),
  fjernetBelegg,
});

export type BrevSvar = z.infer<typeof brevSvar>;
export type Soknadsbrev = z.infer<typeof soknadsbrev>;
