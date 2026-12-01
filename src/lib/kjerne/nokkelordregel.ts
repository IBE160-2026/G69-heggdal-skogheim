import type { GapGrunnlag } from "@/lib/kontrakt/gap";

import { kontrollerKrav } from "./belegg";
import { finnNokkelord, ord } from "./treffprosent";

// Samme normalisering som når like nøkkelord slås sammen i gap-analysen (FR-12).
function nokkel(tekst: string): string {
  return ord(tekst).join(" ");
}

// FR-17: nøkkelordregelen for ATS-forslag. Et nøkkelord som står i CV-teksten (samme
// matching som treffprosenten), er alltid tillatt. Ellers er det bare tillatt når det er
// et nøkkelord i grunnlaget som er knyttet (`kravIndeks`) til et krav som er `oppfylt`
// eller `delvis` etter `kontrollerKrav`. Et nøkkelord knyttet til et krav som mangler,
// med `kravIndeks: null` eller som ikke står i grunnlaget, er ikke tillatt. Et nøkkelord
// uten ord er aldri tillatt.
//
// `kontrollerKrav` kjøres her, så regelen holder også for et grunnlag som ikke er
// kontrollert. For et grunnlag som er kontrollert, endrer den ingenting.
//
// `tekst` (regel 2b, Sondre 2026-12-01): en tekst er tillatt når ingen nøkkelord i
// grunnlaget som står i teksten (samme matching som `finnNokkelord`, brukt på teksten),
// er ulovlige etter regelen over. Slik stopper regelen også et nøkkelord som står i
// forslaget uten å være oppgitt i `nokkelord`.
export type Nokkelordregel = {
  nokkelord: (nokkelord: string) => boolean;
  tekst: (tekst: string) => boolean;
};

export function nokkelordregel(grunnlag: GapGrunnlag, cvTekst: string): Nokkelordregel {
  const { krav } = kontrollerKrav(grunnlag.krav, cvTekst);
  const dekket = new Set(
    grunnlag.nokkelord
      .filter(({ kravIndeks }) => {
        const k = kravIndeks === null ? undefined : krav[kravIndeks];
        return k !== undefined && k.kategori !== "mangler";
      })
      .map(({ tekst }) => nokkel(tekst))
      .filter(Boolean),
  );

  const tillatt = (nokkelord: string) => {
    const n = nokkel(nokkelord);
    if (!n) return false;
    const [{ funnet }] = finnNokkelord([{ tekst: nokkelord, kravIndeks: null }], cvTekst);
    return funnet || dekket.has(n);
  };
  // Nøkkelordene i grunnlaget som ikke er tillatt. Et nøkkelord uten ord kan ikke stå i
  // en tekst og tas ikke med.
  const ulovlige = grunnlag.nokkelord
    .filter(({ tekst }) => nokkel(tekst) && !tillatt(tekst))
    .map(({ tekst }) => ({ tekst, kravIndeks: null }));

  return {
    nokkelord: tillatt,
    tekst: (tekst) => finnNokkelord(ulovlige, tekst).every(({ funnet }) => !funnet),
  };
}
