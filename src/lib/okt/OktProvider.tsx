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
  erGapAvhengig,
  GAP_AVHENGIGE,
  genererer,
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
  // R7: teller requestene i økten. Den nullstilles aldri.
  const foresporsler = useRef(0);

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
  // gammel kjøring avbrytes. En del som bygger på gap (brevet, CV-forbedringene), starter
  // når gap-analysen er ferdig, eller fra den forrige analysen når en ny har feilet.
  // Venter eller genereres gap-analysen, venter delen og starter av seg selv etterpå
  // (deferred 3.1). Grunnlaget bygges fra `generert` for gap, aldri fra `redigert`
  // (FR-18).
  const startGenerering = useCallback((resultatdel: GenerertResultatdel) => {
    const { kjoring, gapVersjon: forrige, resultatdeler } = sist.current.innhold;
    if (!kjoring) return;

    const gap = resultatdeler.gap;
    let grunnlag;
    if (erGapAvhengig(resultatdel)) {
      if (genererer(gap)) {
        dispatch({ type: "venterPaaGap", resultatdel });
        return;
      }
      if (!gap?.generert) return;
      grunnlag = lagGapGrunnlag(gap.generert);
    }

    const pagaende = aktive.current[resultatdel];
    if (pagaende?.kjoring === kjoring) return;
    pagaende?.kontroller.abort();

    const kontroller = new AbortController();
    const denne: Aktiv = { kjoring, kontroller };
    aktive.current[resultatdel] = denne;

    // For gap en ny versjon. For en del som bygger på gap, `gapVersjon` til gap-delen nå:
    // versjonen grunnlaget kommer fra, bortsett fra når en ny gap-analyse har feilet. Da
    // bygges grunnlaget fra den forrige analysen, men delen får versjonen som feilet. Det
    // er ufarlig: banneret sammenligner bare med en senere gap-analyse som lyktes, og den
    // har alltid en høyere versjon.
    const gapVersjon = erGapAvhengig(resultatdel) ? gap!.gapVersjon : forrige + 1;
    // R7: hver request får sitt eget nummer, så `gjelder` alene forkaster gamle svar.
    foresporsler.current += 1;
    const merke = {
      resultatdel,
      kjoringId: kjoring.id,
      gapVersjon,
      foresporsel: foresporsler.current,
    };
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
  // Delene som bygger på gap og venter, som én streng, så effekten bare kjører når de
  // endres.
  const venterPaaGap = GAP_AVHENGIGE.filter(
    (del) => tilstand.innhold.resultatdeler[del]?.status === "venter",
  ).join(" ");
  const gapHarAnalyse = tilstand.innhold.resultatdeler.gap?.generert != null;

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

  // UX-DR19: en del som bygger på gap og venter, starter av seg selv når gap-analysen er
  // ferdig. Har en ny gap-analyse feilet, starter den fra den forrige analysen (FR-19),
  // så den ikke blir stående fast.
  useEffect(() => {
    if (!venterPaaGap) return;
    if (gapStatus === "ferdig" || (gapStatus === "feil" && gapHarAnalyse)) {
      for (const del of GAP_AVHENGIGE) {
        if (venterPaaGap.split(" ").includes(del)) startGenerering(del);
      }
    }
  }, [venterPaaGap, gapStatus, gapHarAnalyse, startGenerering]);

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
