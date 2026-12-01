"use client";

import { Belegg } from "@/components/GapAnalyseFane";
import {
  BASERT_PAA_FORRIGE,
  FEILET_I_BAKGRUNNEN,
  GAP_FEILET,
  GapAvhengigFane,
  LAGER,
  VENTER_PAA_GAP,
} from "@/components/GapAvhengigFane";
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

// All tekst fra API-et vises som ren tekst (NFR-9): bare som barn i JSX, aldri som HTML.
// Venting, feil og utdatert-banneret står i `GapAvhengigFane`, felles med CV-forbedringene.

export { BASERT_PAA_FORRIGE, GAP_FEILET, VENTER_PAA_GAP };
export const SKRIVER = LAGER.brev;
export const BREV_FEILET_I_BAKGRUNNEN = FEILET_I_BAKGRUNNEN.brev;

const BREV_ID = "soknadsbrev-tekst";
const ORDTELLER_ID = "soknadsbrev-ord";

const SKJELETT = (
  <>
    <Skeleton className="h-4 w-1/3" />
    <Skeleton className="mt-2 h-64 w-full" />
    <Skeleton className="mt-2 h-4 w-1/4" />
    <Skeleton className="h-10 w-full" />
    <Skeleton className="h-10 w-full" />
  </>
);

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
  return (
    <GapAvhengigFane resultatdel="brev" tilGap={tilGap} skjelett={SKJELETT}>
      {(brev) => <Brev brev={brev} />}
    </GapAvhengigFane>
  );
}
