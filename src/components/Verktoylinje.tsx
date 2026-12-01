"use client";

import { Copy, RefreshCw } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { atsSomTekst } from "@/components/atsTekst";
import { cvSomTekst } from "@/components/cvTekst";
import { gapSomTekst } from "@/components/gapTekst";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useOkt } from "@/lib/okt/OktProvider";
import {
  FANENAVN,
  synligResultat,
  visesRedigert,
  type GenerertResultatdel,
  type OktTilstand,
  type ResultatdelTilstand,
} from "@/lib/okt/tilstand";

const KUNNE_IKKE_KOPIERE = "Kunne ikke kopiere. Merk teksten og kopier selv.";

const KNAPP = "h-11 w-full px-4 sm:w-auto lg:h-9";

// Det som skiller resultatdelene i verktøylinjen: teksten *Kopier* gir, og tittelen på
// dialogen før *Generer på nytt*.
const DELER: {
  [R in GenerertResultatdel]: { tittel: string; tekst: (tilstand: OktTilstand) => string | null };
} = {
  gap: {
    tittel: "Lage ny gap-analyse?",
    tekst: (tilstand) => {
      const analyse = synligResultat(tilstand.innhold.resultatdeler.gap);
      return analyse ? gapSomTekst(analyse) : null;
    },
  },
  // FR-18: bare brevteksten slik den står etter redigering, uten *Bygger på*.
  brev: {
    tittel: "Lage nytt søknadsbrev?",
    tekst: (tilstand) => synligResultat(tilstand.innhold.resultatdeler.brev)?.tekst ?? null,
  },
  // FR-16, FR-18: forslagene slik de står etter redigering.
  cv: {
    tittel: "Lage nye CV-forbedringer?",
    tekst: (tilstand) => {
      const forbedringer = synligResultat(tilstand.innhold.resultatdeler.cv);
      return forbedringer ? cvSomTekst(forbedringer) : null;
    },
  },
  // FR-17, FR-18: ATS-forslagene slik de står etter redigering.
  ats: {
    tittel: "Lage nye ATS-forslag?",
    tekst: (tilstand) => {
      const forslag = synligResultat(tilstand.innhold.resultatdeler.ats);
      return forslag ? atsSomTekst(forslag) : null;
    },
  },
};

// Om resultatdelen ikke har noe synlig resultat, fordi den venter eller genereres. Da
// har knappene `aria-disabled` og gjør ingenting.
function erOpptatt(tilstand: OktTilstand, resultatdel: GenerertResultatdel): boolean {
  return synligResultat(delen(tilstand, resultatdel)) === null;
}

function delen(
  tilstand: OktTilstand,
  resultatdel: GenerertResultatdel,
): ResultatdelTilstand<unknown> | null {
  return tilstand.innhold.resultatdeler[resultatdel];
}

// *Generer på nytt* med dialogen for et redigert resultat (FR-19, FR-20, UX-DR18). Uten
// redigering, eller under generering, åpnes ikke dialogen. Fokus går tilbake til knappen
// etter dialogen. Forsvinner knappen med genereringen (banneret i brevfanen), får
// fanepanelet fokus (UX-DR24).
export function GenererPaaNytt({
  resultatdel,
  className = KNAPP,
  beskrevetAv,
}: {
  resultatdel: GenerertResultatdel;
  className?: string;
  // Id-en til teksten som beskriver knappen, når den står et annet sted enn
  // verktøylinjen (banneret i brevfanen).
  beskrevetAv?: string;
}) {
  const { tilstand, startGenerering } = useOkt();
  const [apen, setApen] = useState(false);
  const knapp = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement | null>(null);
  const opptatt = erOpptatt(tilstand, resultatdel);
  const erRedigert = visesRedigert(delen(tilstand, resultatdel));

  function start() {
    panel.current = knapp.current?.closest<HTMLElement>("[role=tabpanel]") ?? null;
    startGenerering(resultatdel);
  }

  // Etter `startGenerering` kan knappen være fjernet. Da får fanepanelet fokus.
  function fokusEtterpa() {
    if (knapp.current?.isConnected) return;
    panel.current?.focus();
  }

  return (
    <AlertDialog open={apen} onOpenChange={setApen}>
      <AlertDialogTrigger asChild>
        <Button
          ref={knapp}
          type="button"
          variant="outline"
          size="lg"
          className={className}
          aria-describedby={beskrevetAv}
          aria-disabled={opptatt ? true : undefined}
          onClick={(hendelse) => {
            if (opptatt || !erRedigert) {
              hendelse.preventDefault();
              if (!opptatt) {
                start();
                // Venter til React har tegnet på nytt.
                setTimeout(fokusEtterpa);
              }
            }
          }}
        >
          <RefreshCw aria-hidden="true" />
          Generer på nytt
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent
        onCloseAutoFocus={(hendelse) => {
          if (knapp.current?.isConnected) return;
          hendelse.preventDefault();
          panel.current?.focus();
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{DELER[resultatdel].tittel}</AlertDialogTitle>
          <AlertDialogDescription>
            Redigeringene dine i {FANENAVN[resultatdel]} blir overskrevet. Det nye
            bygger på CV-teksten og annonsen, ikke på endringene dine. Andre faner
            endres ikke.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-11 lg:h-8">Avbryt</AlertDialogCancel>
          <AlertDialogAction className="h-11 lg:h-8" onClick={start}>
            Lag ny
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// Verktøylinjen i en resultatfane (FR-19, FR-20, UX-DR11, UX-DR18). Under generering har
// begge knappene `aria-disabled` og beholder fokus. Under 640 px står de under hverandre.
// Etter en feil står det forrige resultatet igjen, og knappene virker på det.
export function Verktoylinje({ resultatdel }: { resultatdel: GenerertResultatdel }) {
  const { tilstand, dispatch } = useOkt();
  const opptatt = erOpptatt(tilstand, resultatdel);
  const tekst = DELER[resultatdel].tekst(tilstand);

  async function kopier() {
    if (opptatt || tekst === null) return;
    try {
      // Mangler utklippstavlen, kaster kallet og gir samme melding som en avvisning.
      await navigator.clipboard.writeText(tekst);
    } catch {
      toast.error(KUNNE_IKKE_KOPIERE);
      return;
    }
    toast("Kopiert");
    dispatch({ type: "kopiert" });
  }

  return (
    <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
      <Button
        type="button"
        size="lg"
        className={KNAPP}
        aria-disabled={opptatt ? true : undefined}
        onClick={() => void kopier()}
      >
        <Copy aria-hidden="true" />
        Kopier
      </Button>
      <GenererPaaNytt resultatdel={resultatdel} />
    </div>
  );
}
