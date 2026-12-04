// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import Home from "@/app/page";
import type { Soknadsbrev } from "@/lib/kontrakt/brev";
import type { GapAnalyse } from "@/lib/kontrakt/gap";
import { OktProvider } from "@/lib/okt/OktProvider";
import { reducer, startTilstand } from "@/lib/okt/tilstand";
import { apiMock, brevKall, demoBrev, demoSvar } from "@/testhjelp/gap";

import {
  BASERT_PAA_FORRIGE,
  BREV_FEILET_I_BAKGRUNNEN,
  GAP_FEILET,
  SKRIVER,
  VENTER_PAA_GAP,
} from "./BrevFane";
import { ANALYSER_ID } from "./CvPanel";
import { Kunngjoring } from "./Kunngjoring";

// Brevet for egen CV er skrudd av i `lib/kontrakt/egenCvFlagg.ts` (via `brevFlagg.ts`) til
// story 5.4 er bestått.
// Testene her slår det på, så flyten for egen CV er testet når det skrus på igjen.
// CV-forbedringer for egen CV er av (del B av story 4.1), så bare brevfanen kommer i tillegg.
const flagg = vi.hoisted(() => ({
  BREV_FOR_EGEN_CV: true,
  CV_FOR_EGEN_CV: false,
  ATS_FOR_EGEN_CV: false,
}));
vi.mock("@/lib/okt/brevFlagg", () => flagg);

let gap: GapAnalyse;
let brev: Soknadsbrev;
let mock: ReturnType<typeof apiMock>;
let gapNa: (svar: Response) => void;
let brevNa: (svar: Response) => void;

beforeAll(async () => {
  gap = await demoSvar();
  brev = await demoBrev();
});

beforeEach(() => {
  // Menyen «Valg» måler størrelsen sin, og jsdom har ikke ResizeObserver.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function vent() {
  await act(async () => {
    await new Promise((ferdig) => setTimeout(ferdig));
  });
}

// Starter eksempelet og holder svarene tilbake til testen kaller `gapNa` og `brevNa`.
async function apneEksempelet(modus: "demo" | "ekte" = "demo") {
  mock = apiMock(
    () => new Promise<Response>((ferdig) => (gapNa = ferdig)),
    modus,
    () => new Promise<Response>((ferdig) => (brevNa = ferdig)),
  );
  vi.stubGlobal("fetch", mock);
  await act(async () => {
    render(
      <OktProvider>
        <Home />
        <Kunngjoring />
      </OktProvider>,
    );
  });
  fireEvent.click(screen.getByRole("button", { name: "Prøv med eksempel" }));
}

async function gapFerdig(svar: Response = Response.json(gap)) {
  await act(async () => gapNa(svar));
  await vent();
}

async function brevFerdig(svar: Response = Response.json(brev)) {
  await act(async () => brevNa(svar));
  await vent();
}

function brevFane() {
  return screen.getByRole("tab", { name: /^Søknadsbrev/ });
}

function gapFane() {
  return screen.getByRole("tab", { name: /^Gap-analyse og nøkkelord/ });
}

// Radix aktiverer en fane ved museklikk (mousedown) eller Enter.
async function apne(fane: HTMLElement) {
  fireEvent.mouseDown(fane, { button: 0 });
  await vent();
}

function live() {
  return document.querySelector("[aria-live=polite]")?.textContent;
}

function panel() {
  return screen.getByRole("tabpanel");
}

describe("fanen Søknadsbrev", () => {
  it("UX-DR10: fanene følger activationMode manual, så piltastene aktiverer ikke brevfanen", async () => {
    await apneEksempelet();
    await gapFerdig();

    gapFane().focus();
    fireEvent.keyDown(gapFane(), { key: "ArrowRight" });
    await vent();

    expect(brevFane().getAttribute("aria-selected")).toBe("false");
    expect(brevKall(mock)).toHaveLength(0);

    fireEvent.keyDown(brevFane(), { key: "Enter" });
    await vent();
    expect(brevFane().getAttribute("aria-selected")).toBe("true");
  });

  it("FR-24: brevet genereres ikke før fanen åpnes, og bare én gang", async () => {
    await apneEksempelet();
    await gapFerdig();

    expect(brevKall(mock)).toHaveLength(0);
    await apne(brevFane());
    await brevFerdig();
    await apne(gapFane());
    await apne(brevFane());

    expect(brevKall(mock)).toHaveLength(1);
  });

  it("UX-DR19: under generering vises skjelett og «Skriver søknadsbrevet …», panelet er aria-busy og fanen har «, genereres»", async () => {
    await apneEksempelet();
    await gapFerdig();

    await apne(brevFane());

    expect(panel().textContent).toContain(SKRIVER);
    expect(panel().getAttribute("aria-busy")).toBe("true");
    expect(panel().querySelector("[aria-hidden=true] [data-slot=skeleton]")).not.toBeNull();
    expect(brevFane().textContent).toBe("Søknadsbrev, genereres");
  });

  it("UX-DR19: åpnes fanen mens gap genereres, vises «Venter på gap-analysen …», og brevet starter av seg selv", async () => {
    await apneEksempelet();

    await apne(brevFane());

    expect(panel().textContent).toContain(VENTER_PAA_GAP);
    expect(panel().getAttribute("aria-busy")).toBe("true");
    expect(brevKall(mock)).toHaveLength(0);

    await gapFerdig();

    expect(brevKall(mock)).toHaveLength(1);
    expect(panel().textContent).toContain(SKRIVER);
    await brevFerdig();
    expect(screen.getByRole("textbox", { name: "Søknadsbrev" })).toBeTruthy();
  });

  it("UX-DR19: har gap feilet, vises meldingen i en Alert med knapp til gap-fanen", async () => {
    await apneEksempelet();
    await gapFerdig(Response.json({ feil: { kode: "llm_feil" } }, { status: 502 }));

    await apne(brevFane());

    const varsel = screen.getByRole("alert");
    expect(varsel.textContent).toContain(GAP_FEILET);
    expect(panel().getAttribute("aria-busy")).toBeNull();
    expect(brevFane().textContent).toBe("Søknadsbrev");
    expect(brevKall(mock)).toHaveLength(0);

    fireEvent.click(screen.getByRole("button", { name: "Gå til gap-analysen" }));
    await vent();

    expect(gapFane().getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(gapFane());
  });

  it("UX-DR16: ferdig brev står i et redigerbart felt med brevskrift, ordteller og plassholderne", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(brevFane());
    await brevFerdig();

    const felt = screen.getByRole("textbox", { name: "Søknadsbrev" }) as HTMLTextAreaElement;
    expect(felt.tagName).toBe("TEXTAREA");
    expect(felt.value).toBe(brev.tekst);
    expect(felt.readOnly).toBe(false);
    expect(felt.className).toContain("text-letter");
    expect(felt.closest(".max-w-letter-max")).not.toBeNull();
    expect(panel().getAttribute("aria-busy")).toBeNull();
    expect(brevFane().textContent).toBe("Søknadsbrev");

    const teller = document.getElementById(felt.getAttribute("aria-describedby")!);
    expect(teller?.textContent).toMatch(/^\d+ ord\. Målet er 250–400\.$/);
    const antall = Number(teller?.textContent?.split(" ")[0]);
    expect(antall).toBeGreaterThanOrEqual(250);
    expect(antall).toBeLessThanOrEqual(400);

    expect(
      screen.getByText("Fyll inn før du sender: [Ditt navn], [E-post], [Telefon]"),
    ).toBeTruthy();
  });

  it("FR-15: Bygger på viser beleggene som sitater fra CV-en", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(brevFane());
    await brevFerdig();

    const seksjon = screen.getByRole("region", { name: "Bygger på" });
    expect(seksjon.querySelector("figcaption")?.textContent).toBe("Fra CV-en");
    expect(
      [...seksjon.querySelectorAll("blockquote")].map((b) => b.textContent),
    ).toEqual(brev.byggerPaa.map((b) => `«${b}»`));
    expect(seksjon.textContent).not.toContain("ble fjernet");
  });

  it("FR-15: fjernede belegg gir linjen om dem, og er alle fjernet, vises bare den", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(brevFane());
    await brevFerdig(
      Response.json({ tekst: "Et brev uten plassholdere.", byggerPaa: [], fjernetBelegg: 2 }),
    );

    const seksjon = screen.getByRole("region", { name: "Bygger på" });
    expect(seksjon.querySelector("blockquote")).toBeNull();
    expect(seksjon.textContent).toContain(
      "2 belegg ble fjernet fordi det ikke fantes i CV-en.",
    );
    expect(screen.queryByText(/^Fyll inn før du sender/)).toBeNull();
  });

  it("UX-DR23: live-regionen sier «Søknadsbrevet er klart.», også når gap-fanen er åpen", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(brevFane());
    await apne(gapFane());

    await brevFerdig();

    expect(gapFane().getAttribute("aria-selected")).toBe("true");
    expect(live()).toBe("Søknadsbrevet er klart.");
    expect(brevFane().textContent).toBe("Søknadsbrev");
  });

  it("FR-22: en feil i brevet vises i en Alert med role=alert og Prøv igjen, aldri som toast", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(brevFane());
    await brevFerdig(Response.json({ feil: { kode: "ugyldig_svar" } }, { status: 502 }));

    expect(screen.getByRole("alert").textContent).toContain(
      "Svaret fra språkmodellen kunne ikke brukes.",
    );
    expect(document.querySelector("[data-sonner-toast]")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Prøv igjen" }));
    await vent();
    expect(brevKall(mock)).toHaveLength(2);
    await brevFerdig();
    expect(screen.getByRole("textbox", { name: "Søknadsbrev" })).toBeTruthy();
  });

  it("SM-2: med egen CV vises bare gap-fanen mens brevet er skrudd av", async () => {
    flagg.BREV_FOR_EGEN_CV = false;
    try {
      vi.stubGlobal("fetch", apiMock(() => new Promise<Response>(() => {}), "ekte"));
      const egen = reducer(
        {
          ...startTilstand,
          okt: { ...startTilstand.okt, bekreftetPersonvern: true, modus: "ekte" },
          innhold: {
            ...startTilstand.innhold,
            utkast: { cvTekst: "CV ".repeat(200), annonse: "Annonse ".repeat(40) },
          },
        },
        { type: "analyserTrykket" },
      );

      await act(async () => {
        render(
          <OktProvider startTilstand={egen}>
            <Home />
          </OktProvider>,
        );
      });

      expect(screen.getAllByRole("tab").map((fane) => fane.textContent)).toEqual([
        "Gap-analyse og nøkkelord, genereres",
      ]);
    } finally {
      flagg.BREV_FOR_EGEN_CV = true;
    }
  });

  it("FR-14: med egen CV vises Søknadsbrev, og brevet genereres med grunnlaget fra gap uten demo", async () => {
    const CV = "CV ".repeat(200);
    const ANNONSE = "Annonse ".repeat(40);
    mock = apiMock(
      () => new Promise<Response>((ferdig) => (gapNa = ferdig)),
      "ekte",
      () => new Promise<Response>((ferdig) => (brevNa = ferdig)),
    );
    vi.stubGlobal("fetch", mock);
    const egen = reducer(
      {
        ...startTilstand,
        okt: { ...startTilstand.okt, bekreftetPersonvern: true, modus: "ekte" },
        innhold: { ...startTilstand.innhold, utkast: { cvTekst: CV, annonse: ANNONSE } },
      },
      { type: "analyserTrykket" },
    );
    expect(egen.innhold.kjoring?.erEksempel).toBe(false);

    await act(async () => {
      render(
        <OktProvider startTilstand={egen}>
          <Home />
        </OktProvider>,
      );
    });

    expect(screen.getAllByRole("tab").map((fane) => fane.textContent)).toEqual([
      "Gap-analyse og nøkkelord, genereres",
      "Søknadsbrev",
    ]);

    await gapFerdig();
    await apne(brevFane());
    expect(brevKall(mock)).toHaveLength(1);
    const body = JSON.parse(String(brevKall(mock)[0][1]?.body));
    expect(body).toMatchObject({ cvTekst: CV, annonse: ANNONSE, demo: false });
    expect(body.gap.krav).toHaveLength(gap.krav.length);

    await brevFerdig();
    expect(screen.getByRole("textbox", { name: "Søknadsbrev" })).toBeTruthy();
  });
});

describe("redigere, kopiere og lage søknadsbrevet på nytt", () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, "clipboard");
  });

  async function ferdigBrev() {
    await apneEksempelet();
    await gapFerdig();
    await apne(brevFane());
    await brevFerdig();
  }

  function felt() {
    return screen.getByRole("textbox", { name: "Søknadsbrev" }) as HTMLTextAreaElement;
  }

  function rediger(tekst: string) {
    fireEvent.change(felt(), { target: { value: tekst } });
  }

  function kopier() {
    return screen.getByRole("button", { name: "Kopier" });
  }

  function generer() {
    return screen.getByRole("button", { name: "Generer på nytt" });
  }

  function utklippstavle() {
    const skriv = vi.fn(async (tekst: string) => {
      void tekst;
    });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: skriv },
    });
    return skriv;
  }

  const REDIGERT = "Hei [Navn på mottaker]. Dette er mitt redigerte brev.";
  const LLM_FEIL = () => Response.json({ feil: { kode: "llm_feil" } }, { status: 502 });

  it("FR-18: brevet kan redigeres, ordtelleren og Fyll inn følger teksten, fanen viser «· redigert», og gap endres ikke", async () => {
    await ferdigBrev();
    const byggerPaa = screen.getByRole("region", { name: "Bygger på" }).textContent;

    rediger(REDIGERT);

    expect(felt().value).toBe(REDIGERT);
    const teller = document.getElementById(felt().getAttribute("aria-describedby")!);
    expect(teller?.textContent).toBe("6 ord. Målet er 250–400.");
    expect(screen.getByText("Fyll inn før du sender: [Navn på mottaker]")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Bygger på" }).textContent).toBe(byggerPaa);
    expect(brevFane().textContent).toBe("Søknadsbrev · redigert");
    expect(screen.getByRole("tab", { name: "Søknadsbrev · redigert" })).toBeTruthy();
    expect(gapFane().textContent).toBe("Gap-analyse og nøkkelord");
  });

  it("FR-20: Kopier kopierer bare brevteksten slik den står etter redigering, uten Bygger på", async () => {
    await ferdigBrev();
    const skriv = utklippstavle();
    rediger(REDIGERT);

    fireEvent.click(kopier());
    await vent();

    expect(skriv).toHaveBeenCalledWith(REDIGERT);
    expect(live()).toBe("Kopiert.");
  });

  it("FR-19, FR-24: Generer på nytt uten redigering sender én ny request uten dialog, og demobrevet vises igjen", async () => {
    await ferdigBrev();

    fireEvent.click(generer());
    await vent();

    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(brevKall(mock)).toHaveLength(2);
    const body = JSON.parse(String(brevKall(mock)[1][1]?.body));
    expect(body.demo).toBe(true);
    expect(body.gap.krav).toHaveLength(gap.krav.length);
    expect(panel().textContent).toContain(SKRIVER);

    await brevFerdig();
    expect(felt().value).toBe(brev.tekst);
  });

  it("UX-DR11: under generering har begge knappene aria-disabled, beholder fokus og gjør ingenting", async () => {
    await ferdigBrev();
    const skriv = utklippstavle();

    generer().focus();
    fireEvent.click(generer());
    await vent();

    expect(kopier().getAttribute("aria-disabled")).toBe("true");
    expect(generer().getAttribute("aria-disabled")).toBe("true");
    expect(kopier().hasAttribute("disabled")).toBe(false);
    expect(document.activeElement).toBe(generer());

    fireEvent.click(generer());
    fireEvent.click(kopier());
    await vent();
    expect(brevKall(mock)).toHaveLength(2);
    expect(skriv).not.toHaveBeenCalled();
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("UX-DR18: et redigert brev gir dialogen «Lage nytt søknadsbrev?», Avbryt endrer ingenting og gir fokus tilbake", async () => {
    await ferdigBrev();
    rediger(REDIGERT);

    fireEvent.click(generer());
    await vent();

    const dialog = screen.getByRole("alertdialog");
    expect(dialog.textContent).toContain("Lage nytt søknadsbrev?");
    expect(dialog.textContent).toContain(
      "Redigeringene dine i Søknadsbrev blir overskrevet. Det nye bygger på CV-teksten og annonsen, ikke på endringene dine. Andre faner endres ikke.",
    );
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Avbryt" }));

    fireEvent.click(screen.getByRole("button", { name: "Avbryt" }));
    await vent();

    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(brevKall(mock)).toHaveLength(1);
    expect(felt().value).toBe(REDIGERT);
    expect(document.activeElement).toBe(generer());
  });

  it("UX-DR18: Lag ny sender en ny request, og det nye brevet erstatter redigeringen", async () => {
    await ferdigBrev();
    rediger(REDIGERT);
    fireEvent.click(generer());
    await vent();

    fireEvent.click(screen.getByRole("button", { name: "Lag ny" }));
    await vent();

    expect(brevKall(mock)).toHaveLength(2);
    expect(document.activeElement).toBe(generer());
    await brevFerdig();
    expect(felt().value).toBe(brev.tekst);
    expect(brevFane().textContent).toBe("Søknadsbrev");
  });

  it("UX-DR18: Analyser med et redigert brev og endret tekst lister Søknadsbrev i dialogen (ekte modus)", async () => {
    await apneEksempelet("ekte");
    await gapFerdig();
    await apne(brevFane());
    await brevFerdig();
    rediger(REDIGERT);
    fireEvent.click(screen.getByRole("button", { name: "Endre CV-tekst" }));
    await vent();
    fireEvent.click(screen.getByRole("checkbox"));
    const cv = screen.getByLabelText("CV-tekst") as HTMLTextAreaElement;
    fireEvent.change(cv, { target: { value: `${cv.value} Ny erfaring` } });

    fireEvent.click(document.getElementById(ANALYSER_ID)!);
    await vent();

    expect(screen.getByRole("alertdialog").textContent).toContain("Søknadsbrev");
  });

  it("UX-DR21, UX-DR23: når gap genereres på nytt, får brevet banneret og live-meldingen, og lages ikke på nytt av seg selv", async () => {
    await ferdigBrev();
    await apne(gapFane());

    fireEvent.click(generer());
    await vent();
    await gapFerdig();

    expect(live()).toContain("Søknadsbrevet er basert på forrige analyse.");
    expect(brevKall(mock)).toHaveLength(1);

    await apne(brevFane());
    const banner = screen
      .getByText(BASERT_PAA_FORRIGE)
      .closest<HTMLElement>("[data-slot=alert]")!;
    expect(banner.getAttribute("role")).toBeNull();
    expect(panel().firstElementChild).toBe(banner);
    const knapp = within(banner).getByRole("button", { name: "Generer på nytt" });
    const beskrivelse = document.getElementById(knapp.getAttribute("aria-describedby")!);
    expect(beskrivelse?.textContent).toBe(BASERT_PAA_FORRIGE);
    expect(banner.contains(beskrivelse)).toBe(true);

    fireEvent.click(knapp);
    await vent();

    expect(brevKall(mock)).toHaveLength(2);
    expect(screen.queryByText(BASERT_PAA_FORRIGE)).toBeNull();
    expect(document.activeElement).toBe(panel());
    await brevFerdig();
    expect(screen.queryByText(BASERT_PAA_FORRIGE)).toBeNull();
  });

  it("UX-DR24: Lag ny fra banneret med et redigert brev gir fokus til brevpanelet når banneret forsvinner", async () => {
    await ferdigBrev();
    rediger(REDIGERT);
    await apne(gapFane());
    fireEvent.click(generer());
    await vent();
    await gapFerdig();
    await apne(brevFane());
    const banner = screen
      .getByText(BASERT_PAA_FORRIGE)
      .closest<HTMLElement>("[data-slot=alert]")!;

    fireEvent.click(within(banner).getByRole("button", { name: "Generer på nytt" }));
    await vent();
    expect(screen.getByRole("alertdialog").textContent).toContain("Lage nytt søknadsbrev?");
    fireEvent.click(screen.getByRole("button", { name: "Lag ny" }));
    await vent();

    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(brevKall(mock)).toHaveLength(2);
    expect(screen.queryByText(BASERT_PAA_FORRIGE)).toBeNull();
    expect(document.activeElement).toBe(panel());
  });

  it("UX-DR21: en ny gap-analyse som feiler, gjør ikke brevet utdatert", async () => {
    await ferdigBrev();
    await apne(gapFane());

    fireEvent.click(generer());
    await vent();
    await gapFerdig(LLM_FEIL());
    await apne(brevFane());

    expect(screen.queryByText(BASERT_PAA_FORRIGE)).toBeNull();
  });

  it("deferred 3.1: Prøv igjen mens gap genereres på nytt, viser «Venter på gap-analysen …», og brevet starter når gap er ferdig", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(brevFane());
    await brevFerdig(LLM_FEIL());
    await apne(gapFane());
    fireEvent.click(generer());
    await vent();
    await apne(brevFane());

    fireEvent.click(screen.getByRole("button", { name: "Prøv igjen" }));
    await vent();

    expect(panel().textContent).toContain(VENTER_PAA_GAP);
    expect(panel().getAttribute("aria-busy")).toBe("true");
    expect(brevKall(mock)).toHaveLength(1);

    await gapFerdig();
    expect(brevKall(mock)).toHaveLength(2);
    await brevFerdig();
    expect(felt().value).toBe(brev.tekst);
  });

  it("UX-DR23: en feil i brevet mens gap-fanen er åpen, vises med role=alert over fanene og forsvinner når brevfanen åpnes", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(brevFane());
    await apne(gapFane());

    await brevFerdig(LLM_FEIL());

    const varsel = screen.getByRole("alert");
    expect(varsel.textContent).toBe(BREV_FEILET_I_BAKGRUNNEN);
    expect(BREV_FEILET_I_BAKGRUNNEN).toBe(
      "Søknadsbrevet kunne ikke lages. Åpne fanen for å prøve igjen.",
    );
    expect(
      varsel.compareDocumentPosition(gapFane()) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(document.querySelector("[data-sonner-toast]")).toBeNull();

    await apne(brevFane());

    expect(screen.queryByText(BREV_FEILET_I_BAKGRUNNEN)).toBeNull();
    expect(screen.getByRole("button", { name: "Prøv igjen" })).toBeTruthy();
  });

  it("FR-19: etter en ny generering som feiler, står det forrige brevet under varselet uten Prøv igjen", async () => {
    await ferdigBrev();
    rediger(REDIGERT);
    fireEvent.click(generer());
    await vent();
    fireEvent.click(screen.getByRole("button", { name: "Lag ny" }));
    await vent();

    await brevFerdig(LLM_FEIL());

    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Prøv igjen" })).toBeNull();
    expect(felt().value).toBe(REDIGERT);
    expect(brevFane().textContent).toBe("Søknadsbrev · redigert");
  });
});
