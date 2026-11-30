"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  type Dispatch,
  type ReactNode,
} from "react";

import { lagGapGrunnlag } from "./brev";
import { hentGenerering } from "./generer";
import { hentStatus } from "./status";
import {
  reducer,
  startTilstand as standardTilstand,
  type GenerertResultatdel,
  type GenereringFerdig,
  type Kjoring,
  type OktHandling,
  type OktTilstand,
} from "./tilstand";

type OktKontekst = {
  tilstand: OktTilstand;
  dispatch: Dispatch<OktHandling>;
  startGenerering: (resultatdel: GenerertResultatdel) => void;
};

// En generering som er sendt og ikke ferdig. Kjøringen sammenlignes som objekt, så en
// ny kjøring aldri forveksles med en gammel.
type Aktiv = { kjoring: Kjoring; kontroller: AbortController };

const Kontekst = createContext<OktKontekst | null>(null);

export function OktProvider({
  children,
  startTilstand = standardTilstand,
}: {
  children: ReactNode;
  startTilstand?: OktTilstand;
}) {
  const [tilstand, dispatch] = useReducer(reducer, startTilstand);
  // Siste tilstand for `startGenerering`, som kalles fra effekter og hendelser.
  const sist = useRef(tilstand);
  const aktive = useRef<Partial<Record<GenerertResultatdel, Aktiv>>>({});

  useEffect(() => {
    sist.current = tilstand;
  }, [tilstand]);

  useEffect(() => {
    let aktiv = true;

    void hentStatus().then((status) => {
      if (aktiv) dispatch({ type: "statusHentet", status });
    });

    return () => {
      aktiv = false;
    };
  }, []);

  // AD-6: bare denne funksjonen sender requester. En generering som allerede går for
  // samme kjøring, startes ikke på nytt (også i StrictMode). En generering for en
  // gammel kjøring avbrytes. Brevet starter bare når gap-analysen er ferdig, og
  // grunnlaget bygges fra `generert` for gap, aldri fra `redigert` (FR-18).
  const startGenerering = useCallback((resultatdel: GenerertResultatdel) => {
    const { kjoring, gapVersjon: forrige, resultatdeler } = sist.current.innhold;
    if (!kjoring) return;

    const gap = resultatdeler.gap;
    let grunnlag;
    if (resultatdel === "brev") {
      if (gap?.status !== "ferdig" || !gap.generert) return;
      grunnlag = lagGapGrunnlag(gap.generert);
    }

    const pagaende = aktive.current[resultatdel];
    if (pagaende?.kjoring === kjoring) return;
    pagaende?.kontroller.abort();

    const kontroller = new AbortController();
    const denne: Aktiv = { kjoring, kontroller };
    aktive.current[resultatdel] = denne;

    // For gap en ny versjon. For brevet versjonen av gap-analysen grunnlaget kommer fra.
    const gapVersjon = resultatdel === "brev" ? gap!.gapVersjon : forrige + 1;
    const merke = { resultatdel, kjoringId: kjoring.id, gapVersjon };
    dispatch({ type: "genereringStartet", ...merke });

    void hentGenerering(
      resultatdel,
      {
        cvTekst: kjoring.cvTekst,
        annonse: kjoring.annonse,
        demo: kjoring.erEksempel,
        ...(grunnlag && { gap: grunnlag }),
      },
      kontroller.signal,
    ).then((svar) => {
      // Bare svaret på den siste forespørselen for resultatdelen gjelder.
      if (aktive.current[resultatdel] !== denne) return;
      delete aktive.current[resultatdel];
      if (!svar) return;
      dispatch(
        svar.ok
          ? ({ type: "genereringFerdig", ...merke, data: svar.data } as GenereringFerdig)
          : { type: "genereringFeilet", ...merke, feilkode: svar.feilkode },
      );
    });
  }, []);

  const { kjoring } = tilstand.innhold;
  const gapStatus = tilstand.innhold.resultatdeler.gap?.status;
  const brevStatus = tilstand.innhold.resultatdeler.brev?.status;

  // En ny kjøring starter gap-analysen. Uten kjøring avbrytes det som går. Effekten har
  // ingen opprydding, for StrictMode ville da avbrutt og sendt requesten to ganger.
  useEffect(() => {
    if (!kjoring) {
      for (const pagaende of Object.values(aktive.current)) {
        pagaende.kontroller.abort();
      }
      aktive.current = {};
      return;
    }
    // Genereringer for en gammel kjøring avbrytes, så svaret ikke kommer for sent.
    for (const [del, pagaende] of Object.entries(aktive.current)) {
      if (pagaende.kjoring !== kjoring) {
        pagaende.kontroller.abort();
        delete aktive.current[del as GenerertResultatdel];
      }
    }
    if (gapStatus === "venter") startGenerering("gap");
  }, [kjoring, gapStatus, startGenerering]);

  // UX-DR19: et brev som er bestilt, starter av seg selv når gap-analysen er ferdig.
  useEffect(() => {
    if (brevStatus === "venter" && gapStatus === "ferdig") startGenerering("brev");
  }, [brevStatus, gapStatus, startGenerering]);

  const verdi = useMemo(
    () => ({ tilstand, dispatch, startGenerering }),
    [tilstand, startGenerering],
  );

  return <Kontekst.Provider value={verdi}>{children}</Kontekst.Provider>;
}

export function useOkt(): OktKontekst {
  const verdi = useContext(Kontekst);
  if (!verdi) throw new Error("useOkt må brukes inne i OktProvider.");

  return verdi;
}
