"use client";

import { fjernetAtsForslagTekst, INGEN_ATS_FORSLAG } from "@/components/atsTekst";
import { FORSLAG_SKJELETT, Forslagsliste } from "@/components/Forslagskort";
import { GapAvhengigFane } from "@/components/GapAvhengigFane";

// All tekst fra API-et vises som ren tekst (NFR-9): bare som barn i JSX, aldri som HTML.

// Fanen *ATS-forslag* (FR-17, UX-DR17). Genereres som CV-forbedringene: første gang
// fanen vises, bestilles den, og den starter når gap-analysen er ferdig. «Gjelder» er
// overskriften, linjen eller nøkkelordet i fet tekst, ikke et sitat.
export function AtsFane({ tilGap }: { tilGap: () => void }) {
  return (
    <GapAvhengigFane resultatdel="ats" tilGap={tilGap} skjelett={FORSLAG_SKJELETT}>
      {({ forslag, fjernetForslag }) => (
        <Forslagsliste
          resultatdel="ats"
          forslag={forslag}
          fjernetForslag={fjernetForslag}
          etikett="ATS-forslag"
          ingen={INGEN_ATS_FORSLAG}
          fjernetTekst={fjernetAtsForslagTekst}
          gjelder={(f) => <p className="mt-1 font-semibold">{f.gjelder}</p>}
        />
      )}
    </GapAvhengigFane>
  );
}
