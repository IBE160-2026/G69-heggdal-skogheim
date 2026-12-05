// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { Demomodus } from "@/components/Demomodus";
import { Personvernbekreftelse } from "@/components/Personvernbekreftelse";
import { Personvernboks } from "@/components/Personvernboks";
import type { Soknadsbrev } from "@/lib/kontrakt/brev";
import type { GapAnalyse } from "@/lib/kontrakt/gap";
import { apiMock, brevKall, demoBrev, demoSvar, gapKall } from "@/testhjelp/gap";

import { lagGapGrunnlag } from "./brev";

import { OktProvider, useOkt } from "./OktProvider";

const DEMO = {
  modus: "demo",
  leverandor: { navn: "Mistral AI", land: "Frankrike", tredjeland: false },
};

async function monter(svar: () => Promise<Response>) {
  vi.stubGlobal("fetch", vi.fn(svar));

  render(
    <OktProvider>
      <Demomodus />
      <Personvernboks />
      <Personvernbekreftelse />
    </OktProvider>,
  );

  // Lar hentingen og tilstandsendringen bli ferdig.
  await act(async () => {
    await new Promise((ferdig) => setTimeout(ferdig));
  });
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("OktProvider", () => {
  it("FR-23: montert provider kaller fetch én gang", async () => {
    await monter(async () => Response.json(DEMO));

    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith("/api/status", { cache: "no-store" });
  });

  it("FR-23: demosvar viser banneret og personvernteksten for demomodus", async () => {
    await monter(async () => Response.json(DEMO));

    expect(screen.getByText(/^Demomodus:/)).toBeTruthy();
    expect(
      screen.getByText(
        "I demomodus sendes ingenting til en språkmodell. Eksempelet bruker lagrede svar.",
      ),
    ).toBeTruthy();
    expect(screen.queryByText(/Mistral AI/)).toBeNull();
    expect(screen.getByRole("checkbox")).toBeTruthy();
  });

  it("FR-23: ekte svar viser leverandør og land", async () => {
    await monter(async () => Response.json({ ...DEMO, modus: "ekte" }));

    expect(screen.queryByText(/^Demomodus:/)).toBeNull();
    expect(
      screen.getByText("CV-teksten sendes til Mistral AI i Frankrike."),
    ).toBeTruthy();
    expect(screen.getByRole("checkbox")).toBeTruthy();
  });

  it.each([
    ["feilstatus", async () => Response.json(DEMO, { status: 500 })],
    [
      "nettverksfeil",
      async () => {
        throw new TypeError("Failed to fetch");
      },
    ],
  ])(
    "FR-23: %s gir ingen banner, generell tekst og ingen avkrysning",
    async (_navn, svar) => {
      await monter(svar);

      expect(screen.queryByText(/^Demomodus:/)).toBeNull();
      expect(
        screen.getByText("CV-teksten sendes til en ekstern språkmodell."),
      ).toBeTruthy();
      expect(screen.queryByRole("checkbox")).toBeNull();
    },
  );
});

describe("startGenerering", () => {
  let svar: GapAnalyse;
  let okt: ReturnType<typeof useOkt>;

  beforeAll(async () => {
    svar = await demoSvar();
  });

  function Lytter() {
    okt = useOkt();
    return null;
  }

  async function vent() {
    await act(async () => {
      await new Promise((ferdig) => setTimeout(ferdig));
    });
  }

  function monterMed(mock: ReturnType<typeof apiMock>, streng = false) {
    vi.stubGlobal("fetch", mock);
    const tre = (
      <OktProvider>
        <Lytter />
      </OktProvider>
    );
    render(streng ? <StrictMode>{tre}</StrictMode> : tre);
  }

  it("AD-6: StrictMode gir én fetch til gap", async () => {
    const mock = apiMock(async () => Response.json(svar));
    monterMed(mock, true);

    act(() => okt.dispatch({ type: "eksempelValgt" }));
    await vent();

    expect(gapKall(mock)).toHaveLength(1);
    expect(okt.tilstand.innhold.resultatdeler.gap?.status).toBe("ferdig");
    expect(okt.tilstand.innhold.resultatdeler.gap?.generert).toEqual(svar);
  });

  it("AD-6: body er den maskerte kjøringen med demo: erEksempel", async () => {
    const mock = apiMock(async () => Response.json(svar));
    monterMed(mock);

    act(() => okt.dispatch({ type: "eksempelValgt" }));
    await vent();

    const [, init] = gapKall(mock)[0];
    const { kjoring } = okt.tilstand.innhold;
    expect(JSON.parse(String(init?.body))).toEqual({
      cvTekst: kjoring?.cvTekst,
      annonse: kjoring?.annonse,
      demo: true,
    });
  });

  it("AD-6: startGenerering mens gap genereres, sender ikke på nytt", async () => {
    let svarNa: (svar: Response) => void = () => {};
    const mock = apiMock(
      () => new Promise<Response>((ferdig) => (svarNa = ferdig)),
    );
    monterMed(mock);

    act(() => okt.dispatch({ type: "eksempelValgt" }));
    act(() => okt.startGenerering("gap"));
    expect(gapKall(mock)).toHaveLength(1);

    await act(async () => svarNa(Response.json(svar)));
    await vent();
    expect(okt.tilstand.innhold.resultatdeler.gap?.status).toBe("ferdig");
  });

  it("AD-6: Ny analyse avbryter, og svaret forkastes", async () => {
    let svarNa: (svar: Response) => void = () => {};
    const mock = apiMock(
      () => new Promise<Response>((ferdig) => (svarNa = ferdig)),
    );
    monterMed(mock);

    act(() => okt.dispatch({ type: "eksempelValgt" }));
    const [, init] = gapKall(mock)[0];
    act(() => okt.dispatch({ type: "nyAnalyseBekreftet" }));

    expect(init?.signal?.aborted).toBe(true);
    await act(async () => svarNa(Response.json(svar)));
    await vent();
    expect(okt.tilstand.innhold.resultatdeler.gap).toBeNull();
    expect(okt.tilstand.innhold.kjoring).toBeNull();
  });

  it("AD-6: Analyser på nytt avbryter den gamle requesten, og bare det nye svaret vises", async () => {
    const svarNa: ((svar: Response) => void)[] = [];
    const mock = apiMock(
      () => new Promise<Response>((ferdig) => svarNa.push(ferdig)),
    );
    monterMed(mock);

    act(() => okt.dispatch({ type: "eksempelValgt" }));
    const [, forste] = gapKall(mock)[0];
    act(() => okt.dispatch({ type: "personvernBekreftet" }));
    act(() => okt.dispatch({ type: "endreCvTrykket" }));
    act(() => okt.dispatch({ type: "analyserTrykket" }));

    expect(forste?.signal?.aborted).toBe(true);
    expect(gapKall(mock)).toHaveLength(2);
    await act(async () =>
      svarNa[0](Response.json({ ...svar, stilling: "Sent svar" })),
    );
    await vent();
    expect(okt.tilstand.innhold.resultatdeler.gap?.status).toBe("genererer");

    await act(async () => svarNa[1](Response.json(svar)));
    await vent();
    expect(okt.tilstand.innhold.resultatdeler.gap?.generert).toEqual(svar);
    expect(okt.tilstand.innhold.kjoring?.id).toBe(2);
  });

  it("AD-6: Endre CV-tekst under generering avbryter ikke, og svaret står etter Tilbake til resultatet", async () => {
    let svarNa: (svar: Response) => void = () => {};
    const mock = apiMock(
      () => new Promise<Response>((ferdig) => (svarNa = ferdig)),
    );
    monterMed(mock);

    act(() => okt.dispatch({ type: "eksempelValgt" }));
    const [, init] = gapKall(mock)[0];
    act(() => okt.dispatch({ type: "endreCvTrykket" }));

    expect(init?.signal?.aborted).toBe(false);
    await act(async () => svarNa(Response.json(svar)));
    await vent();
    act(() => okt.dispatch({ type: "tilbakeTilResultatet" }));

    expect(gapKall(mock)).toHaveLength(1);
    expect(okt.tilstand.visning).toBe("resultat");
    expect(okt.tilstand.innhold.resultatdeler.gap?.status).toBe("ferdig");
    expect(okt.tilstand.innhold.resultatdeler.gap?.generert).toEqual(svar);
  });

  it("AD-6: ny kjøring etter Ny analyse sender en ny request", async () => {
    const mock = apiMock(async () => Response.json(svar));
    monterMed(mock);

    act(() => okt.dispatch({ type: "eksempelValgt" }));
    await vent();
    act(() => okt.dispatch({ type: "nyAnalyseBekreftet" }));
    act(() => okt.dispatch({ type: "eksempelValgt" }));
    await vent();

    expect(gapKall(mock)).toHaveLength(2);
    expect(okt.tilstand.innhold.resultatdeler.gap?.status).toBe("ferdig");
  });

  it("AD-8: feil fra API-et gir gap feil med feilkoden", async () => {
    const mock = apiMock(async () =>
      Response.json({ feil: { kode: "llm_feil" } }, { status: 502 }),
    );
    monterMed(mock);

    act(() => okt.dispatch({ type: "eksempelValgt" }));
    await vent();

    expect(okt.tilstand.innhold.resultatdeler.gap).toMatchObject({
      status: "feil",
      feilkode: "llm_feil",
    });
  });

  it("AD-6: Prøv igjen etter feil sender én ny POST for samme kjøring og forkaster ikke svaret", async () => {
    let feiler = true;
    const mock = apiMock(async () =>
      feiler
        ? Response.json({ feil: { kode: "llm_tidsavbrudd" } }, { status: 504 })
        : Response.json(svar),
    );
    monterMed(mock, true);

    act(() => okt.dispatch({ type: "eksempelValgt" }));
    await vent();
    const { kjoring, utkast } = okt.tilstand.innhold;
    expect(okt.tilstand.innhold.resultatdeler.gap?.status).toBe("feil");

    feiler = false;
    act(() => okt.startGenerering("gap"));
    expect(okt.tilstand.innhold.resultatdeler.gap?.status).toBe("genererer");
    await vent();

    const kall = gapKall(mock);
    expect(kall).toHaveLength(2);
    expect(kall[1][1]?.body).toBe(kall[0][1]?.body);
    expect(okt.tilstand.innhold.kjoring).toBe(kjoring);
    expect(okt.tilstand.innhold.utkast).toEqual(utkast);
    expect(okt.tilstand.innhold.resultatdeler.gap).toMatchObject({
      status: "ferdig",
      feilkode: null,
      generert: svar,
    });
  });
});

describe("startGenerering for brevet", () => {
  let svar: GapAnalyse;
  let brev: Soknadsbrev;
  let okt: ReturnType<typeof useOkt>;

  beforeAll(async () => {
    svar = await demoSvar();
    brev = await demoBrev();
  });

  function Lytter() {
    okt = useOkt();
    return null;
  }

  async function vent() {
    await act(async () => {
      await new Promise((ferdig) => setTimeout(ferdig));
    });
  }

  function monterMed(mock: ReturnType<typeof apiMock>, streng = false) {
    vi.stubGlobal("fetch", mock);
    const tre = (
      <OktProvider>
        <Lytter />
      </OktProvider>
    );
    render(streng ? <StrictMode>{tre}</StrictMode> : tre);
  }

  function sendtGrunnlag(mock: ReturnType<typeof apiMock>) {
    const [, init] = brevKall(mock)[0];
    return JSON.parse(String(init?.body)).gap;
  }

  it("FR-18: grunnlaget bygges fra generert for gap, ikke fra redigert, og brevet sendes én gang i StrictMode", async () => {
    const mock = apiMock(
      async () => Response.json(svar),
      "demo",
      async () => Response.json(brev),
    );
    monterMed(mock, true);
    act(() => okt.dispatch({ type: "eksempelValgt" }));
    await vent();
    act(() =>
      okt.dispatch({ type: "kravRedigert", indeks: 0, felt: "tekst", verdi: "Redigert krav" }),
    );

    act(() => okt.dispatch({ type: "delBestilt", resultatdel: "brev" }));
    await vent();

    expect(brevKall(mock)).toHaveLength(1);
    const [, init] = brevKall(mock)[0];
    expect(JSON.parse(String(init?.body))).toMatchObject({
      cvTekst: okt.tilstand.innhold.kjoring?.cvTekst,
      demo: true,
    });
    expect(sendtGrunnlag(mock)).toEqual(lagGapGrunnlag(svar));
    expect(sendtGrunnlag(mock).krav[0].tekst).not.toBe("Redigert krav");
    expect(okt.tilstand.innhold.resultatdeler.brev).toMatchObject({
      status: "ferdig",
      generert: brev,
      gapVersjon: 1,
    });
    expect(okt.tilstand.kunngjoring?.tekst).toBe("Søknadsbrevet er klart.");
  });

  it("UX-DR19: et brev bestilt mens gap genereres, starter av seg selv når gap er ferdig", async () => {
    let gapNa: (svar: Response) => void = () => {};
    const mock = apiMock(
      () => new Promise<Response>((ferdig) => (gapNa = ferdig)),
      "demo",
      async () => Response.json(brev),
    );
    monterMed(mock);
    act(() => okt.dispatch({ type: "eksempelValgt" }));
    await vent();

    act(() => okt.dispatch({ type: "delBestilt", resultatdel: "brev" }));
    await vent();
    expect(brevKall(mock)).toHaveLength(0);
    expect(okt.tilstand.innhold.resultatdeler.brev?.status).toBe("venter");

    await act(async () => gapNa(Response.json(svar)));
    await vent();

    expect(brevKall(mock)).toHaveLength(1);
    expect(okt.tilstand.innhold.resultatdeler.brev?.status).toBe("ferdig");
  });

  it("UX-DR19: har gap feilet, sendes ikke brevet, og det starter når gap lykkes på nytt", async () => {
    let gapSvar = () => Response.json({ feil: { kode: "llm_feil" } }, { status: 502 });
    const mock = apiMock(
      async () => gapSvar(),
      "demo",
      async () => Response.json(brev),
    );
    monterMed(mock);
    act(() => okt.dispatch({ type: "eksempelValgt" }));
    await vent();
    act(() => okt.dispatch({ type: "delBestilt", resultatdel: "brev" }));
    act(() => okt.startGenerering("brev"));
    await vent();

    expect(okt.tilstand.innhold.resultatdeler.gap?.status).toBe("feil");
    expect(brevKall(mock)).toHaveLength(0);

    gapSvar = () => Response.json(svar);
    act(() => okt.startGenerering("gap"));
    await vent();

    expect(brevKall(mock)).toHaveLength(1);
    expect(okt.tilstand.innhold.resultatdeler.brev?.status).toBe("ferdig");
  });

  it("AD-6: et brev for en gammel kjøring avbrytes ved en ny kjøring og forkastes", async () => {
    const brevSignaler: AbortSignal[] = [];
    const mock = apiMock(
      async () => Response.json(svar),
      "demo",
      (init) => {
        brevSignaler.push(init!.signal!);
        return new Promise<Response>(() => {});
      },
    );
    monterMed(mock);
    act(() => okt.dispatch({ type: "eksempelValgt" }));
    await vent();
    act(() => okt.dispatch({ type: "delBestilt", resultatdel: "brev" }));
    await vent();
    expect(okt.tilstand.innhold.resultatdeler.brev?.status).toBe("genererer");

    act(() => okt.dispatch({ type: "eksempelValgt" }));
    await vent();

    expect(brevSignaler[0].aborted).toBe(true);
    expect(okt.tilstand.innhold.resultatdeler.brev).toBeNull();
  });

  it("FR-22: feil fra API-et gir brevet feil med feilkoden, og Prøv igjen sender på nytt", async () => {
    let brevSvar = () => Response.json({ feil: { kode: "ugyldig_svar" } }, { status: 502 });
    const mock = apiMock(
      async () => Response.json(svar),
      "demo",
      async () => brevSvar(),
    );
    monterMed(mock);
    act(() => okt.dispatch({ type: "eksempelValgt" }));
    await vent();
    act(() => okt.dispatch({ type: "delBestilt", resultatdel: "brev" }));
    await vent();

    expect(okt.tilstand.innhold.resultatdeler.brev).toMatchObject({
      status: "feil",
      feilkode: "ugyldig_svar",
    });

    brevSvar = () => Response.json(brev);
    act(() => okt.startGenerering("brev"));
    await vent();

    expect(brevKall(mock)).toHaveLength(2);
    expect(okt.tilstand.innhold.resultatdeler.brev?.status).toBe("ferdig");
  });

  it("deferred 3.1: et brev som startes på nytt mens gap genereres, venter og starter når gap er ferdig", async () => {
    let gapNa: (svar: Response) => void = () => {};
    let forste = true;
    const mock = apiMock(
      () => {
        if (forste) {
          forste = false;
          return Promise.resolve(Response.json(svar));
        }
        return new Promise<Response>((ferdig) => (gapNa = ferdig));
      },
      "demo",
      async () => Response.json(brev),
    );
    monterMed(mock);
    act(() => okt.dispatch({ type: "eksempelValgt" }));
    await vent();
    act(() => okt.dispatch({ type: "delBestilt", resultatdel: "brev" }));
    await vent();
    expect(okt.tilstand.innhold.resultatdeler.brev?.status).toBe("ferdig");

    act(() => okt.startGenerering("gap"));
    await vent();
    act(() => okt.startGenerering("brev"));
    await vent();

    expect(okt.tilstand.innhold.resultatdeler.gap?.status).toBe("genererer");
    expect(okt.tilstand.innhold.resultatdeler.brev?.status).toBe("venter");
    expect(brevKall(mock)).toHaveLength(1);

    const nyGap = { ...svar, krav: svar.krav.slice(1) };
    await act(async () => gapNa(Response.json(nyGap)));
    await vent();

    expect(brevKall(mock)).toHaveLength(2);
    const [, init] = brevKall(mock)[1];
    expect(JSON.parse(String(init?.body)).gap).toEqual(lagGapGrunnlag(nyGap));
    expect(okt.tilstand.innhold.resultatdeler.brev).toMatchObject({
      status: "ferdig",
      gapVersjon: 2,
    });
  });

  // Første gap-svar lykkes, de neste feiler eller holdes tilbake til `gapNa`.
  function medForrigeAnalyse() {
    const gapSvar: (() => Promise<Response>)[] = [async () => Response.json(svar)];
    const mock = apiMock(
      () =>
        (gapSvar.shift() ??
          (async () => Response.json({ feil: { kode: "llm_feil" } }, { status: 502 })))(),
      "demo",
      async () => Response.json(brev),
    );
    return { mock, gapSvar };
  }

  it("FR-19: har en ny gap-analyse feilet, bygges brevet fra den forrige analysen", async () => {
    const { mock } = medForrigeAnalyse();
    monterMed(mock);
    act(() => okt.dispatch({ type: "eksempelValgt" }));
    await vent();
    act(() => okt.dispatch({ type: "delBestilt", resultatdel: "brev" }));
    await vent();
    act(() => okt.startGenerering("gap"));
    await vent();
    expect(okt.tilstand.innhold.resultatdeler.gap?.status).toBe("feil");

    act(() => okt.startGenerering("brev"));
    await vent();

    expect(brevKall(mock)).toHaveLength(2);
    const [, init] = brevKall(mock)[1];
    expect(JSON.parse(String(init?.body)).gap).toEqual(lagGapGrunnlag(svar));
    expect(okt.tilstand.innhold.resultatdeler.brev?.status).toBe("ferdig");
  });

  it("FR-19: et brev som venter på gap, sendes fra den forrige analysen når gap-analysen feiler", async () => {
    const { mock, gapSvar } = medForrigeAnalyse();
    let gapNa: (svar: Response) => void = () => {};
    gapSvar.push(() => new Promise<Response>((ferdig) => (gapNa = ferdig)));
    monterMed(mock);
    act(() => okt.dispatch({ type: "eksempelValgt" }));
    await vent();
    act(() => okt.dispatch({ type: "delBestilt", resultatdel: "brev" }));
    await vent();
    act(() => okt.startGenerering("gap"));
    await vent();
    act(() => okt.startGenerering("brev"));
    await vent();
    expect(okt.tilstand.innhold.resultatdeler.brev?.status).toBe("venter");
    expect(brevKall(mock)).toHaveLength(1);

    await act(async () =>
      gapNa(Response.json({ feil: { kode: "llm_feil" } }, { status: 502 })),
    );
    await vent();

    expect(okt.tilstand.innhold.resultatdeler.gap?.status).toBe("feil");
    expect(brevKall(mock)).toHaveLength(2);
    const [, init] = brevKall(mock)[1];
    expect(JSON.parse(String(init?.body)).gap).toEqual(lagGapGrunnlag(svar));
    expect(okt.tilstand.innhold.resultatdeler.brev?.status).toBe("ferdig");
  });

  it("R7: hver request har sitt eget nummer i tilstanden, adskilt fra kjøringen og gapVersjon", async () => {
    const mock = apiMock(
      async () => Response.json(svar),
      "demo",
      async () => Response.json(brev),
    );
    monterMed(mock);
    act(() => okt.dispatch({ type: "eksempelValgt" }));
    await vent();
    act(() => okt.dispatch({ type: "delBestilt", resultatdel: "brev" }));
    await vent();
    act(() => okt.startGenerering("brev"));
    await vent();

    const { resultatdeler, kjoring, gapVersjon } = okt.tilstand.innhold;
    expect(kjoring?.id).toBe(1);
    expect(gapVersjon).toBe(1);
    expect(resultatdeler.gap?.foresporsel).toBe(1);
    expect(resultatdeler.brev).toMatchObject({ status: "ferdig", foresporsel: 3 });
  });

  it("FR-24: et nytt demobrev sendes med demo, så ruten gir det lagrede brevet uten språkmodellen", async () => {
    const mock = apiMock(
      async () => Response.json(svar),
      "demo",
      async () => Response.json(brev),
    );
    monterMed(mock);
    act(() => okt.dispatch({ type: "eksempelValgt" }));
    await vent();
    act(() => okt.dispatch({ type: "delBestilt", resultatdel: "brev" }));
    await vent();
    act(() => okt.startGenerering("brev"));
    await vent();

    expect(brevKall(mock)).toHaveLength(2);
    for (const [, init] of brevKall(mock)) {
      expect(JSON.parse(String(init?.body)).demo).toBe(true);
    }
    expect(okt.tilstand.innhold.resultatdeler.brev?.generert).toEqual(brev);
  });
});
