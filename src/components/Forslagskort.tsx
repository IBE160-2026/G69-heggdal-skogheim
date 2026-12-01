"use client";

import type { ReactNode } from "react";

import { Tekstfelt } from "@/components/GapAnalyseFane";
import { Skeleton } from "@/components/ui/skeleton";
import { useOkt } from "@/lib/okt/OktProvider";
import type { ForslagDel, ForslagFelt } from "@/lib/okt/tilstand";

// Forslagskortet (`suggestion-card`, UX-DR17) som *CV-forbedringer* og *ATS-forslag*
// deler. All tekst fra API-et vises som ren tekst (NFR-9): bare som barn i JSX, aldri
// som HTML.

export const FORSLAG_SKJELETT = [0, 1, 2].map((nr) => (
  <div key={nr} className="flex flex-col gap-2 rounded-lg border bg-card p-4">
    <Skeleton className="h-4 w-1/4" />
    <Skeleton className="h-8 w-full" />
    <Skeleton className="h-4 w-1/5" />
    <Skeleton className="h-10 w-full" />
    <Skeleton className="h-4 w-1/5" />
    <Skeleton className="h-10 w-full" />
  </div>
));

type Forslag = { forslag: string; hvorfor: string };

// Ett kort: «Gjelder» er låst og vises av delen selv. «Forslag» og «Hvorfor» kan
// redigeres (FR-18) og endrer ingen andre faner. Kanten er primær blå.
function Kort({
  resultatdel,
  forslag,
  indeks,
  gjelder,
}: {
  resultatdel: ForslagDel;
  forslag: Forslag;
  indeks: number;
  gjelder: ReactNode;
}) {
  const { dispatch } = useOkt();
  const endre = (felt: ForslagFelt) => (verdi: string) =>
    dispatch({ type: "forslagRedigert", resultatdel, indeks, felt, verdi });
  const skjult = `, forslag ${indeks + 1}`;

  return (
    <li className="rounded-lg border border-l-4 border-l-primary bg-card px-4 py-3.5">
      <p className="text-label text-muted-foreground">
        Gjelder
        <span className="sr-only">{skjult}</span>
      </p>
      {gjelder}
      <Tekstfelt
        id={`${resultatdel}-forslag-${indeks}-forslag`}
        etikett="Forslag"
        skjult={skjult}
        verdi={forslag.forslag}
        onEndre={endre("forslag")}
      />
      <Tekstfelt
        id={`${resultatdel}-forslag-${indeks}-hvorfor`}
        etikett="Hvorfor"
        skjult={skjult}
        verdi={forslag.hvorfor}
        onEndre={endre("hvorfor")}
      />
    </li>
  );
}

// Listen med forslagskort, den tomme tilstanden og linjen om forslag som ble fjernet.
export function Forslagsliste<F extends Forslag>({
  resultatdel,
  forslag,
  fjernetForslag,
  etikett,
  ingen,
  fjernetTekst,
  gjelder,
}: {
  resultatdel: ForslagDel;
  forslag: readonly F[];
  fjernetForslag: number;
  // Navnet på listen for skjermleser.
  etikett: string;
  // Teksten når det ikke er noen forslag.
  ingen: string;
  fjernetTekst: (antall: number) => string;
  // Den låste «Gjelder»-delen av kortet.
  gjelder: (forslag: F) => ReactNode;
}) {
  return (
    <div className="flex max-w-letter-max flex-col">
      {forslag.length > 0 ? (
        <ul aria-label={etikett} className="flex flex-col gap-2.5">
          {forslag.map((f, indeks) => (
            <Kort
              key={indeks}
              resultatdel={resultatdel}
              forslag={f}
              indeks={indeks}
              gjelder={gjelder(f)}
            />
          ))}
        </ul>
      ) : (
        <p>{ingen}</p>
      )}
      {fjernetForslag > 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">{fjernetTekst(fjernetForslag)}</p>
      ) : null}
    </div>
  );
}
