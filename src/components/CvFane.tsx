"use client";

import { fjernetForslagTekst, INGEN_FORSLAG } from "@/components/cvTekst";
import { Belegg, Tekstfelt } from "@/components/GapAnalyseFane";
import { GapAvhengigFane } from "@/components/GapAvhengigFane";
import { Skeleton } from "@/components/ui/skeleton";
import type { CvForbedringer, CvForslag } from "@/lib/kontrakt/cv";
import { useOkt } from "@/lib/okt/OktProvider";
import type { ForslagFelt } from "@/lib/okt/tilstand";

// All tekst fra API-et vises som ren tekst (NFR-9): bare som barn i JSX, aldri som HTML.

const SKJELETT = [0, 1, 2].map((nr) => (
  <div key={nr} className="flex flex-col gap-2 rounded-lg border bg-card p-4">
    <Skeleton className="h-4 w-1/4" />
    <Skeleton className="h-8 w-full" />
    <Skeleton className="h-4 w-1/5" />
    <Skeleton className="h-10 w-full" />
    <Skeleton className="h-4 w-1/5" />
    <Skeleton className="h-10 w-full" />
  </div>
));

// UX-DR17 (`suggestion-card`): «Gjelder» er det låste belegg-sitatet fra CV-en. «Forslag»
// og «Hvorfor» kan redigeres (FR-18) og endrer ingen andre faner. Kanten er primær blå.
function Forslagskort({ forslag, indeks }: { forslag: CvForslag; indeks: number }) {
  const { dispatch } = useOkt();
  const endre = (felt: ForslagFelt) => (verdi: string) =>
    dispatch({ type: "forslagRedigert", indeks, felt, verdi });

  return (
    <li className="rounded-lg border border-l-4 border-l-primary bg-card px-4 py-3.5">
      <p className="text-label text-muted-foreground">
        Gjelder
        <span className="sr-only">, forslag {indeks + 1}</span>
      </p>
      <Belegg belegg={[forslag.gjelder]} className="mt-1" />
      <Tekstfelt
        id={`cv-forslag-${indeks}-forslag`}
        etikett="Forslag"
        skjult={`, forslag ${indeks + 1}`}
        verdi={forslag.forslag}
        onEndre={endre("forslag")}
      />
      <Tekstfelt
        id={`cv-forslag-${indeks}-hvorfor`}
        etikett="Hvorfor"
        skjult={`, forslag ${indeks + 1}`}
        verdi={forslag.hvorfor}
        onEndre={endre("hvorfor")}
      />
    </li>
  );
}

function Forbedringer({ forbedringer }: { forbedringer: CvForbedringer }) {
  const { forslag, fjernetForslag } = forbedringer;

  return (
    <div className="flex max-w-letter-max flex-col">
      {forslag.length > 0 ? (
        <ul aria-label="Forslag til CV-forbedringer" className="flex flex-col gap-2.5">
          {forslag.map((f, indeks) => (
            <Forslagskort key={indeks} forslag={f} indeks={indeks} />
          ))}
        </ul>
      ) : (
        <p>{INGEN_FORSLAG}</p>
      )}
      {fjernetForslag > 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          {fjernetForslagTekst(fjernetForslag)}
        </p>
      ) : null}
    </div>
  );
}

// Fanen *CV-forbedringer* (FR-16, UX-DR17). Genereres som brevet: første gang fanen
// vises, bestilles den, og den starter når gap-analysen er ferdig.
export function CvFane({ tilGap }: { tilGap: () => void }) {
  return (
    <GapAvhengigFane resultatdel="cv" tilGap={tilGap} skjelett={SKJELETT}>
      {(forbedringer) => <Forbedringer forbedringer={forbedringer} />}
    </GapAvhengigFane>
  );
}
