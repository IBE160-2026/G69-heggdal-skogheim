import Link from "next/link";

import { INNHOLD } from "@/components/innhold";
import { Button } from "@/components/ui/button";

// B5 i sluttgjennomgangen: norsk side for en adresse som ikke finnes, i stedet for
// standardsiden til Next.js. Den vises inne i rotlayouten.
export default function IkkeFunnet() {
  return (
    <main className={`${INNHOLD} flex flex-1 flex-col items-start gap-3 pt-6 pb-8`}>
      <h1 className="text-page-title">Fant ikke siden</h1>
      <p className="text-muted-foreground">
        Adressen finnes ikke i appen. Kanskje lenken er feil eller gammel.
      </p>
      <Button asChild size="lg" className="h-11 px-4 lg:h-9">
        <Link href="/">Til forsiden</Link>
      </Button>
    </main>
  );
}
