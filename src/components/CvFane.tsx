"use client";

import { fjernetForslagTekst, INGEN_FORSLAG } from "@/components/cvTekst";
import { FORSLAG_SKJELETT, Forslagsliste } from "@/components/Forslagskort";
import { Belegg } from "@/components/GapAnalyseFane";
import { GapAvhengigFane } from "@/components/GapAvhengigFane";

// All tekst fra API-et vises som ren tekst (NFR-9): bare som barn i JSX, aldri som HTML.

// Fanen *CV-forbedringer* (FR-16, UX-DR17). Genereres som brevet: første gang fanen
// vises, bestilles den, og den starter når gap-analysen er ferdig. «Gjelder» er det
// låste belegg-sitatet fra CV-en.
export function CvFane({ tilGap }: { tilGap: () => void }) {
  return (
    <GapAvhengigFane resultatdel="cv" tilGap={tilGap} skjelett={FORSLAG_SKJELETT}>
      {({ forslag, fjernetForslag }) => (
        <Forslagsliste
          resultatdel="cv"
          forslag={forslag}
          fjernetForslag={fjernetForslag}
          etikett="Forslag til CV-forbedringer"
          ingen={INGEN_FORSLAG}
          fjernetTekst={fjernetForslagTekst}
          gjelder={(f) => <Belegg belegg={[f.gjelder]} className="mt-1" />}
        />
      )}
    </GapAvhengigFane>
  );
}
