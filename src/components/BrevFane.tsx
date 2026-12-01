"use client";

import { CircleAlert, Info } from "lucide-react";
import { useEffect } from "react";

import { Belegg, Feil } from "@/components/GapAnalyseFane";
import { GenererPaaNytt } from "@/components/Verktoylinje";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import type { Soknadsbrev } from "@/lib/kontrakt/brev";
import {
  BREV_ORD_MAKS,
  BREV_ORD_MIN,
  ordAntall,
  plassholdere,
} from "@/lib/okt/brev";
import { useOkt } from "@/lib/okt/OktProvider";
import {
  brevErUtdatert,
  genererer,
  synligResultat,
  type OktTilstand,
} from "@/lib/okt/tilstand";

// All tekst fra API-et vises som ren tekst (NFR-9): bare som barn i JSX, aldri som HTML.

export const SKRIVER = "Skriver søknadsbrevet …";
export const VENTER_PAA_GAP = "Venter på gap-analysen …";
export const GAP_FEILET =
  "Denne delen bygger på gap-analysen. Prøv gap-analysen på nytt først.";
export const BASERT_PAA_FORRIGE = "Basert på forrige analyse.";
export const BREV_FEILET_I_BAKGRUNNEN =
  "Søknadsbrevet kunne ikke lages. Åpne fanen for å prøve igjen.";

const BREV_ID = "soknadsbrev-tekst";
const ORDTELLER_ID = "soknadsbrev-ord";

// Hva fanen viser før brevet er ferdig. Et brev som er bestilt, venter på gap-analysen.
// Har en ny gap-analyse feilet, lages brevet fra den forrige (FR-19). Bare uten noen
// analyse står brevet fast.
type Ventetilstand = "venter" | "gapFeilet" | "skriver" | null;

function ventetilstand(tilstand: OktTilstand): Ventetilstand {
  const { gap, brev } = tilstand.innhold.resultatdeler;
  if (brev?.status === "genererer") return "skriver";
  if (brev && brev.status !== "venter") return null;
  if (gap?.status === "feil") return gap.generert ? "skriver" : "gapFeilet";
  return gap?.status === "ferdig" ? "skriver" : "venter";
}

// UX-DR10: fanemerket og panelet viser at brevet lages, men ikke når det står fast fordi
// gap-analysen har feilet, eller før fanen er åpnet.
export function brevLages(tilstand: OktTilstand): boolean {
  const { brev } = tilstand.innhold.resultatdeler;
  return brev !== null && genererer(brev) && ventetilstand(tilstand) !== "gapFeilet";
}

function Laster({ tekst }: { tekst: string }) {
  return (
    <div className="flex max-w-letter-max flex-col gap-4">
      <p>{tekst}</p>
      <div aria-hidden="true" className="flex flex-col gap-2">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="mt-2 h-64 w-full" />
        <Skeleton className="mt-2 h-4 w-1/4" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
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

export function fjernetBeleggTekst(antall: number): string {
  return `${antall} belegg ble fjernet fordi det ikke fantes i CV-en.`;
}

// UX-DR16, FR-18: brevfeltet med brevskrift, ordteller og plassholderne. Teksten kan
// redigeres, og ordtelleren og «Fyll inn før du sender» følger den redigerte teksten.
function Brev({ brev }: { brev: Soknadsbrev }) {
  const { dispatch } = useOkt();
  const fyllInn = plassholdere(brev.tekst);
  const ord = ordAntall(brev.tekst);

  return (
    <div className="flex max-w-letter-max flex-col">
      {fyllInn.length > 0 ? (
        <p className="mb-3 text-sm">Fyll inn før du sender: {fyllInn.join(", ")}</p>
      ) : null}
      <Label htmlFor={BREV_ID} className="mb-1.5 text-label">
        Søknadsbrev
      </Label>
      <Textarea
        id={BREV_ID}
        value={brev.tekst}
        onChange={(hendelse) =>
          dispatch({ type: "brevRedigert", tekst: hendelse.target.value })
        }
        aria-describedby={ORDTELLER_ID}
        className="text-letter md:text-letter"
      />
      <p id={ORDTELLER_ID} className="mt-1.5 text-label text-muted-foreground">
        {ord} ord. Målet er {BREV_ORD_MIN}–{BREV_ORD_MAKS}.
      </p>
      <ByggerPaa brev={brev} />
    </div>
  );
}

// FR-15, UX-DR16: beleggene brevet bygger på, kontrollert mot CV-teksten.
function ByggerPaa({ brev }: { brev: Soknadsbrev }) {
  if (brev.byggerPaa.length === 0 && brev.fjernetBelegg === 0) return null;

  return (
    <section aria-labelledby="bygger-paa" className="mt-6">
      <h3 id="bygger-paa" className="mb-2 text-section-title">
        Bygger på
      </h3>
      {brev.byggerPaa.length > 0 ? (
        <Belegg belegg={brev.byggerPaa} className="" />
      ) : null}
      {brev.fjernetBelegg > 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">
          {fjernetBeleggTekst(brev.fjernetBelegg)}
        </p>
      ) : null}
    </section>
  );
}

// Fanen *Søknadsbrev* (FR-14, FR-15, FR-24, UX-DR19). Første gang fanen vises, bestilles
// brevet. Det starter når gap-analysen er ferdig.
export function BrevFane({ tilGap }: { tilGap: () => void }) {
  const { tilstand, dispatch } = useOkt();
  const brev = tilstand.innhold.resultatdeler.brev;
  const bestilt = brev !== null;

  useEffect(() => {
    if (!bestilt) dispatch({ type: "brevBestilt" });
  }, [bestilt, dispatch]);

  const venter = ventetilstand(tilstand);
  if (venter === "gapFeilet") return <GapFeilet tilGap={tilGap} />;
  if (venter === "venter") return <Laster tekst={VENTER_PAA_GAP} />;
  if (venter === "skriver" || !brev) return <Laster tekst={SKRIVER} />;

  const synlig = synligResultat(brev);
  const feil =
    brev.status === "feil" ? (
      <Feil
        feilkode={brev.feilkode ?? "llm_feil"}
        // Står et forrige brev under varselet, gjør *Generer på nytt* det samme.
        medForrige={synlig !== null}
        resultatdel="brev"
      />
    ) : null;
  if (!synlig) return feil;

  return (
    <div>
      {feil ? <div className="mb-4">{feil}</div> : null}
      <Brev brev={synlig} />
    </div>
  );
}

const UTDATERT_ID = "soknadsbrev-utdatert";

// UX-DR21: banneret øverst i brevfanen. Det er fast innhold, ikke en melding:
// live-regionen har sagt fra («Søknadsbrevet er basert på forrige analyse.»). Knappen
// beskrives av banneret, så den skilles fra *Generer på nytt* i verktøylinjen.
export function UtdatertBrev() {
  const { tilstand } = useOkt();
  if (!brevErUtdatert(tilstand)) return null;

  return (
    <Alert role={undefined} className="mb-4">
      <Info aria-hidden="true" />
      <AlertDescription id={UTDATERT_ID} className="text-foreground">
        {BASERT_PAA_FORRIGE}
      </AlertDescription>
      <GenererPaaNytt
        resultatdel="brev"
        beskrevetAv={UTDATERT_ID}
        className="col-start-2 mt-2 h-11 justify-self-start px-4 lg:h-9"
      />
    </Alert>
  );
}
