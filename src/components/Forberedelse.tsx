"use client";

import { AnalyserKnapp } from "@/components/AnalyserKnapp";
import { Annonsepanel } from "@/components/Annonsepanel";
import { CvPanel } from "@/components/CvPanel";
import { Personvernbekreftelse } from "@/components/Personvernbekreftelse";
import { Personvernboks } from "@/components/Personvernboks";
import { INNHOLD } from "@/components/innhold";
import { ProvEksempelKnapp } from "@/components/ProvEksempelKnapp";

export { INNHOLD };

export function Forberedelse() {
  return (
    <>
      <header
        className={`${INNHOLD} flex flex-col gap-3 pt-6 sm:flex-row sm:items-start sm:justify-between`}
      >
        <div>
          <h1 className="text-page-title">
            Se hva CV-en din dekker i en stillingsannonse
          </h1>
          <p className="mt-1.5 text-muted-foreground">
            Last opp CV-en og lim inn annonsen. Appen går gjennom kravene i
            annonsen og viser hva CV-en din dekker, med sitater fra CV-en som
            belegg.
          </p>
        </div>
        <ProvEksempelKnapp className="self-start" />
      </header>
      <main className={`${INNHOLD} flex flex-1 flex-col gap-5 pt-5 pb-8`}>
        <Personvernboks />
        <div className="grid gap-5 lg:grid-cols-2">
          <CvPanel />
          <Annonsepanel />
        </div>
        <div className="flex flex-col gap-4 rounded-lg border bg-card p-4 lg:flex-row lg:items-start lg:justify-between">
          <Personvernbekreftelse />
          <AnalyserKnapp />
        </div>
      </main>
    </>
  );
}
