"use client";

import { INNHOLD } from "@/components/innhold";
import { Button } from "@/components/ui/button";

// B5 i sluttgjennomgangen: norsk feilside når en komponent kaster en feil under visning.
// Feilen vises ikke, fordi den kan inneholde tekst fra CV-en. *Prøv igjen* viser siden på
// nytt med tilstanden beholdt. Lenken laster forsiden på nytt, så alt starter fra begynnelsen.
export default function Feilside({ reset }: { error: unknown; reset: () => void }) {
  return (
    <main className={`${INNHOLD} flex flex-1 flex-col items-start gap-3 pt-6 pb-8`}>
      <h1 className="text-page-title">Noe gikk galt</h1>
      <p className="text-muted-foreground">
        Siden kunne ikke vises. Prøv igjen. Hjelper ikke det, kan du gå til forsiden og
        begynne på nytt.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="lg" className="h-11 px-4 lg:h-9" onClick={() => reset()}>
          Prøv igjen
        </Button>
        <Button asChild variant="outline" size="lg" className="h-11 px-4 lg:h-9">
          {/* En vanlig lenke, så siden lastes på nytt og feilen ikke blir stående. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/">Til forsiden</a>
        </Button>
      </div>
    </main>
  );
}
