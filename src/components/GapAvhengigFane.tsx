"use client";

import { CircleAlert, Info } from "lucide-react";
import { type ReactNode, useEffect } from "react";

import { Feil } from "@/components/GapAnalyseFane";
import { GenererPaaNytt } from "@/components/Verktoylinje";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useOkt } from "@/lib/okt/OktProvider";
import {
  erUtdatert,
  genererer,
  synligResultat,
  type GapAvhengigDel,
  type OktTilstand,
  type ResultatdelData,
} from "@/lib/okt/tilstand";

// Det som er felles for fanene som bygger på gap-analysen (*Søknadsbrev*,
// *CV-forbedringer*, *ATS-forslag*): bestilling ved første visning, venting på gap, feil
// i gap, utdatert-banneret og varselet om feil i bakgrunnen (UX-DR19, UX-DR21, UX-DR23).
// All tekst fra API-et vises som ren tekst (NFR-9): bare som barn i JSX, aldri som HTML.

export const VENTER_PAA_GAP = "Venter på gap-analysen …";
export const GAP_FEILET =
  "Denne delen bygger på gap-analysen. Prøv gap-analysen på nytt først.";
export const BASERT_PAA_FORRIGE = "Basert på forrige analyse.";

// Teksten over skjelettet mens delen lages.
export const LAGER: Record<GapAvhengigDel, string> = {
  brev: "Skriver søknadsbrevet …",
  cv: "Lager CV-forbedringer …",
  ats: "Lager ATS-forslag …",
};

// UX-DR23: varselet over fanene når delen feiler mens en annen fane er åpen.
export const FEILET_I_BAKGRUNNEN: Record<GapAvhengigDel, string> = {
  brev: "Søknadsbrevet kunne ikke lages. Åpne fanen for å prøve igjen.",
  cv: "CV-forbedringer kunne ikke lages. Åpne fanen for å prøve igjen.",
  ats: "ATS-forslag kunne ikke lages. Åpne fanen for å prøve igjen.",
};

// Id-en til utdatert-banneret, som beskriver knappen i det.
const UTDATERT_ID: Record<GapAvhengigDel, string> = {
  brev: "soknadsbrev-utdatert",
  cv: "cv-forbedringer-utdatert",
  ats: "ats-forslag-utdatert",
};

// Hva fanen viser før delen er ferdig. En del som er bestilt, venter på gap-analysen.
// Har en ny gap-analyse feilet, lages delen fra den forrige (FR-19). Bare uten noen
// analyse står delen fast.
type Ventetilstand = "venter" | "gapFeilet" | "lager" | null;

function ventetilstand(tilstand: OktTilstand, resultatdel: GapAvhengigDel): Ventetilstand {
  const { gap } = tilstand.innhold.resultatdeler;
  const del = tilstand.innhold.resultatdeler[resultatdel];
  if (del?.status === "genererer") return "lager";
  if (del && del.status !== "venter") return null;
  if (gap?.status === "feil") return gap.generert ? "lager" : "gapFeilet";
  return gap?.status === "ferdig" ? "lager" : "venter";
}

// UX-DR10: fanemerket og panelet viser at delen lages, men ikke når den står fast fordi
// gap-analysen har feilet, eller før fanen er åpnet.
export function delLages(tilstand: OktTilstand, resultatdel: GapAvhengigDel): boolean {
  const del = tilstand.innhold.resultatdeler[resultatdel];
  return (
    del !== null &&
    genererer<unknown>(del) &&
    ventetilstand(tilstand, resultatdel) !== "gapFeilet"
  );
}

// UX-DR23: delen har feilet mens en annen fane er åpen.
export function feiletIBakgrunnen(
  tilstand: OktTilstand,
  resultatdel: GapAvhengigDel,
  apenFane: string,
): boolean {
  return apenFane !== resultatdel && tilstand.innhold.resultatdeler[resultatdel]?.status === "feil";
}

// UX-DR11: verktøylinjen står fast over delen, også under en ny generering, så knappen
// beholder fokus. Ved feil uten et forrige resultat har varselet *Prøv igjen* i stedet.
export function visVerktoylinje(tilstand: OktTilstand, resultatdel: GapAvhengigDel): boolean {
  return (
    delLages(tilstand, resultatdel) ||
    synligResultat<unknown>(tilstand.innhold.resultatdeler[resultatdel]) !== null
  );
}

function Laster({ tekst, skjelett }: { tekst: string; skjelett: ReactNode }) {
  return (
    <div className="flex max-w-letter-max flex-col gap-4">
      <p>{tekst}</p>
      <div aria-hidden="true" className="flex flex-col gap-2">
        {skjelett}
      </div>
    </div>
  );
}

function GapFeilet({ tilGap }: { tilGap: () => void }) {
  return (
    <Alert variant="destructive">
      <CircleAlert aria-hidden="true" />
      <AlertDescription>{GAP_FEILET}</AlertDescription>
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="col-start-2 mt-2 h-11 justify-self-start px-4 text-foreground lg:h-9"
        onClick={tilGap}
      >
        Gå til gap-analysen
      </Button>
    </Alert>
  );
}

// Innholdet i en fane som bygger på gap. Første gang fanen vises, bestilles delen. Den
// starter når gap-analysen er ferdig. `children` viser resultatet med redigeringene.
export function GapAvhengigFane<R extends GapAvhengigDel>({
  resultatdel,
  tilGap,
  skjelett,
  children,
}: {
  resultatdel: R;
  tilGap: () => void;
  skjelett: ReactNode;
  children: (resultat: ResultatdelData[R]) => ReactNode;
}) {
  const { tilstand, dispatch } = useOkt();
  const del = tilstand.innhold.resultatdeler[resultatdel];
  const bestilt = del !== null;

  useEffect(() => {
    if (!bestilt) dispatch({ type: "delBestilt", resultatdel });
  }, [bestilt, dispatch, resultatdel]);

  const venter = ventetilstand(tilstand, resultatdel);
  if (venter === "gapFeilet") return <GapFeilet tilGap={tilGap} />;
  if (venter === "venter") return <Laster tekst={VENTER_PAA_GAP} skjelett={skjelett} />;
  if (venter === "lager" || !del) {
    return <Laster tekst={LAGER[resultatdel]} skjelett={skjelett} />;
  }

  const synlig = synligResultat<unknown>(del) as ResultatdelData[R] | null;
  const feil =
    del.status === "feil" ? (
      <Feil
        feilkode={del.feilkode ?? "llm_feil"}
        // Står et forrige resultat under varselet, gjør *Generer på nytt* det samme.
        medForrige={synlig !== null}
        resultatdel={resultatdel}
      />
    ) : null;
  if (!synlig) return feil;

  return (
    <div>
      {feil ? <div className="mb-4">{feil}</div> : null}
      {children(synlig)}
    </div>
  );
}

// UX-DR21: banneret øverst i fanen. Det er fast innhold, ikke en melding: live-regionen
// har sagt fra («… er basert på forrige analyse.»). Knappen beskrives av banneret, så
// den skilles fra *Generer på nytt* i verktøylinjen.
export function Utdatert({ resultatdel }: { resultatdel: GapAvhengigDel }) {
  const { tilstand } = useOkt();
  if (!erUtdatert(tilstand, resultatdel)) return null;

  return (
    <Alert role={undefined} className="mb-4">
      <Info aria-hidden="true" />
      <AlertDescription id={UTDATERT_ID[resultatdel]} className="text-foreground">
        {BASERT_PAA_FORRIGE}
      </AlertDescription>
      <GenererPaaNytt
        resultatdel={resultatdel}
        beskrevetAv={UTDATERT_ID[resultatdel]}
        className="col-start-2 mt-2 h-11 justify-self-start px-4 lg:h-9"
      />
    </Alert>
  );
}
