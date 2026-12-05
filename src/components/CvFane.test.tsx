// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import Home from "@/app/page";
import type { Soknadsbrev } from "@/lib/kontrakt/brev";
import type { CvForbedringer } from "@/lib/kontrakt/cv";
import type { GapAnalyse } from "@/lib/kontrakt/gap";
import { OktProvider } from "@/lib/okt/OktProvider";
import { reducer, startTilstand } from "@/lib/okt/tilstand";
import { apiMock, brevKall, cvKall, demoBrev, demoCv, demoSvar } from "@/testhjelp/gap";

import { cvSomTekst, INGEN_FORSLAG } from "./cvTekst";
import {
  BASERT_PAA_FORRIGE,
  FEILET_I_BAKGRUNNEN,
  GAP_FEILET,
  LAGER,
  VENTER_PAA_GAP,
} from "./GapAvhengigFane";
import { Kunngjoring } from "./Kunngjoring";

// Brevet og CV-forbedringene for egen CV er skrudd av i `lib/kontrakt/egenCvFlagg.ts` (via
// `brevFlagg.ts`). Testene slår dem av og på.
const flagg = vi.hoisted(() => ({
  BREV_FOR_EGEN_CV: false,
  CV_FOR_EGEN_CV: false,
  ATS_FOR_EGEN_CV: false,
}));
vi.mock("@/lib/okt/brevFlagg", () => flagg);

let gap: GapAnalyse;
let brev: Soknadsbrev;
let cv: CvForbedringer;
let mock: ReturnType<typeof apiMock>;
let gapNa: (svar: Response) => void;
let brevNa: (svar: Response) => void;
let cvNa: (svar: Response) => void;

beforeAll(async () => {
  gap = await demoSvar();
  brev = await demoBrev();
  cv = await demoCv();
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
  Reflect.deleteProperty(navigator, "clipboard");
  flagg.BREV_FOR_EGEN_CV = false;
  flagg.CV_FOR_EGEN_CV = false;
  flagg.ATS_FOR_EGEN_CV = false;
});

async function vent() {
  await act(async () => {
    await new Promise((ferdig) => setTimeout(ferdig));
  });
}

// Starter eksempelet og holder svarene tilbake til testen gir dem.
async function apneEksempelet(modus: "demo" | "ekte" = "demo") {
  mock = apiMock(
    () => new Promise<Response>((ferdig) => (gapNa = ferdig)),
    modus,
    () => new Promise<Response>((ferdig) => (brevNa = ferdig)),
    () => new Promise<Response>((ferdig) => (cvNa = ferdig)),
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

async function cvFerdig(svar: Response = Response.json(cv)) {
  await act(async () => cvNa(svar));
  await vent();
}

const cvFane = () => screen.getByRole("tab", { name: /^CV-forbedringer/ });
const gapFane = () => screen.getByRole("tab", { name: /^Gap-analyse og nøkkelord/ });
const brevFane = () => screen.getByRole("tab", { name: /^Søknadsbrev/ });
const panel = () => screen.getByRole("tabpanel");
const live = () => document.querySelector("[aria-live=polite]")?.textContent;
const generer = () => screen.getByRole("button", { name: "Generer på nytt" });
const LLM_FEIL = () => Response.json({ feil: { kode: "llm_feil" } }, { status: 502 });

// Radix aktiverer en fane ved museklikk (mousedown) eller Enter.
async function apne(fane: HTMLElement) {
  fireEvent.mouseDown(fane, { button: 0 });
  await vent();
}

async function ferdigCv() {
  await apneEksempelet();
  await gapFerdig();
  await apne(cvFane());
  await cvFerdig();
}

function forslagFelt(nr: number) {
  return screen.getByRole("textbox", { name: `Forslag, forslag ${nr}` }) as HTMLTextAreaElement;
}

function hvorforFelt(nr: number) {
  return screen.getByRole("textbox", { name: `Hvorfor, forslag ${nr}` }) as HTMLTextAreaElement;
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

describe("fanen CV-forbedringer", () => {
  it("FR-16: genereres ikke før fanen åpnes, viser «Lager CV-forbedringer …» og sender grunnlaget fra gap med demo", async () => {
    await apneEksempelet();
    await gapFerdig();
    expect(cvKall(mock)).toHaveLength(0);

    await apne(cvFane());

    expect(panel().textContent).toContain(LAGER.cv);
    expect(LAGER.cv).toBe("Lager CV-forbedringer …");
    expect(panel().getAttribute("aria-busy")).toBe("true");
    expect(panel().querySelector("[aria-hidden=true] [data-slot=skeleton]")).not.toBeNull();
    expect(cvFane().textContent).toBe("CV-forbedringer, genereres");
    expect(cvKall(mock)).toHaveLength(1);
    const body = JSON.parse(String(cvKall(mock)[0][1]?.body));
    expect(body).toMatchObject({ demo: true });
    expect(body.gap.krav).toHaveLength(gap.krav.length);
    expect(brevKall(mock)).toHaveLength(0);
  });

  it("FR-16, UX-DR17: hvert forslag står i et forslagskort med låst Gjelder-sitat og redigerbare Forslag og Hvorfor", async () => {
    await ferdigCv();

    const kort = within(screen.getByRole("list", { name: "Forslag til CV-forbedringer" }))
      .getAllByRole("listitem");
    expect(kort).toHaveLength(cv.forslag.length);
    cv.forslag.forEach((forslag, nr) => {
      expect(kort[nr].className).toContain("border-l-primary");
      expect(kort[nr].querySelector("figcaption")?.textContent).toBe("Fra CV-en");
      expect(kort[nr].querySelector("blockquote")?.textContent).toBe(`«${forslag.gjelder}»`);
      expect(kort[nr].textContent).toContain(`Gjelder, forslag ${nr + 1}`);
      expect(forslagFelt(nr + 1).value).toBe(forslag.forslag);
      expect(hvorforFelt(nr + 1).value).toBe(forslag.hvorfor);
    });
    expect(panel().getAttribute("aria-busy")).toBeNull();
    expect(cvFane().textContent).toBe("CV-forbedringer");
    expect(panel().textContent).not.toContain("ble fjernet");
  });

  it("UX-DR23: live-regionen sier «CV-forbedringer er klare.», også når gap-fanen er åpen", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(cvFane());
    await apne(gapFane());

    await cvFerdig();

    expect(gapFane().getAttribute("aria-selected")).toBe("true");
    expect(live()).toBe("CV-forbedringer er klare.");
  });

  it("UX-DR19: åpnes fanen mens gap genereres, vises «Venter på gap-analysen …», og forbedringene starter av seg selv", async () => {
    await apneEksempelet();

    await apne(cvFane());

    expect(panel().textContent).toContain(VENTER_PAA_GAP);
    expect(cvKall(mock)).toHaveLength(0);

    await gapFerdig();

    expect(cvKall(mock)).toHaveLength(1);
    expect(panel().textContent).toContain(LAGER.cv);
    await cvFerdig();
    expect(forslagFelt(1).value).toBe(cv.forslag[0].forslag);
  });

  it("UX-DR19: har gap feilet, vises meldingen med knapp til gap-fanen", async () => {
    await apneEksempelet();
    await gapFerdig(LLM_FEIL());

    await apne(cvFane());

    expect(screen.getByRole("alert").textContent).toContain(GAP_FEILET);
    expect(cvFane().textContent).toBe("CV-forbedringer");
    expect(cvKall(mock)).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Gå til gap-analysen" }));
    await vent();
    expect(gapFane().getAttribute("aria-selected")).toBe("true");
  });

  it("UX-DR17: to forslag og ett fjernet gir to kort og linjen om det fjernede i entall", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(cvFane());

    await cvFerdig(Response.json({ forslag: cv.forslag.slice(0, 2), fjernetForslag: 1 }));

    const liste = screen.getByRole("list", { name: "Forslag til CV-forbedringer" });
    expect(within(liste).getAllByRole("listitem")).toHaveLength(2);
    const linje = screen.getByText("1 forslag ble fjernet fordi belegget ikke fantes i CV-en.");
    expect(linje.className).toContain("text-muted-foreground");
  });

  it("UX-DR17: null forslag gir den tomme tilstanden og linjen om fjernede forslag", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(cvFane());

    await cvFerdig(Response.json({ forslag: [], fjernetForslag: 2 }));

    expect(panel().textContent).toContain(INGEN_FORSLAG);
    expect(INGEN_FORSLAG).toBe("Ingen forslag til CV-forbedringer for denne annonsen.");
    const linje = screen.getByText("2 forslag ble fjernet fordi beleggene ikke fantes i CV-en.");
    expect(linje.className).toContain("text-muted-foreground");
    expect(screen.queryByRole("list", { name: "Forslag til CV-forbedringer" })).toBeNull();
  });

  it("FR-22: en feil vises med role=alert og Prøv igjen, og Prøv igjen gir forslagene", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(cvFane());
    await cvFerdig(LLM_FEIL());

    expect(screen.getByRole("alert")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Prøv igjen" }));
    await vent();
    expect(cvKall(mock)).toHaveLength(2);
    await cvFerdig();
    expect(forslagFelt(1).value).toBe(cv.forslag[0].forslag);
  });

  it("UX-DR23: en feil mens en annen fane er åpen, vises over fanene og forsvinner når fanen åpnes", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(cvFane());
    await apne(gapFane());

    await cvFerdig(LLM_FEIL());

    expect(screen.getByRole("alert").textContent).toBe(FEILET_I_BAKGRUNNEN.cv);
    expect(FEILET_I_BAKGRUNNEN.cv).toBe(
      "CV-forbedringer kunne ikke lages. Åpne fanen for å prøve igjen.",
    );
    await apne(cvFane());
    expect(screen.queryByText(FEILET_I_BAKGRUNNEN.cv)).toBeNull();
    expect(screen.getByRole("alert")).toBeTruthy();
  });
});

describe("redigere, kopiere og lage CV-forbedringene på nytt", () => {
  const REDIGERT = "Skriv punktet i presens.";

  it("FR-18: Forslag og Hvorfor kan redigeres, fanen viser «· redigert», og gap og brevet endres ikke", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(brevFane());
    await brevFerdig();
    await apne(cvFane());
    await cvFerdig();

    fireEvent.change(forslagFelt(1), { target: { value: REDIGERT } });
    fireEvent.change(hvorforFelt(2), { target: { value: "Fordi." } });

    expect(forslagFelt(1).value).toBe(REDIGERT);
    expect(hvorforFelt(2).value).toBe("Fordi.");
    expect(screen.getAllByRole("listitem")[0].querySelector("blockquote")?.textContent).toBe(
      `«${cv.forslag[0].gjelder}»`,
    );
    expect(cvFane().textContent).toBe("CV-forbedringer · redigert");
    expect(gapFane().textContent).toBe("Gap-analyse og nøkkelord");
    expect(brevFane().textContent).toBe("Søknadsbrev");
  });

  it("FR-20: Kopier gir Gjelder, Forslag og Hvorfor per forslag slik de står etter redigering", async () => {
    await ferdigCv();
    const skriv = utklippstavle();
    fireEvent.change(forslagFelt(1), { target: { value: REDIGERT } });

    fireEvent.click(screen.getByRole("button", { name: "Kopier" }));
    await vent();

    const forventet = cvSomTekst({
      ...cv,
      forslag: cv.forslag.map((f, nr) => (nr === 0 ? { ...f, forslag: REDIGERT } : f)),
    });
    expect(skriv).toHaveBeenCalledWith(forventet);
    expect(forventet.startsWith(
      `Gjelder: ${cv.forslag[0].gjelder}\nForslag: ${REDIGERT}\nHvorfor: ${cv.forslag[0].hvorfor}\n\nGjelder: `,
    )).toBe(true);
    expect(live()).toBe("Kopiert.");
  });

  it("UX-DR18: Generer på nytt med redigering gir dialogen «Lage nye CV-forbedringer?», og Lag ny viser det lagrede svaret igjen", async () => {
    await ferdigCv();
    fireEvent.change(forslagFelt(1), { target: { value: REDIGERT } });

    fireEvent.click(generer());
    await vent();

    const dialog = screen.getByRole("alertdialog");
    expect(dialog.textContent).toContain("Lage nye CV-forbedringer?");
    expect(dialog.textContent).toContain(
      "Redigeringene dine i CV-forbedringer blir overskrevet. Det nye bygger på CV-teksten og annonsen, ikke på endringene dine. Andre faner endres ikke.",
    );
    fireEvent.click(screen.getByRole("button", { name: "Lag ny" }));
    await vent();

    expect(cvKall(mock)).toHaveLength(2);
    expect(JSON.parse(String(cvKall(mock)[1][1]?.body)).demo).toBe(true);
    await cvFerdig();
    expect(forslagFelt(1).value).toBe(cv.forslag[0].forslag);
    expect(cvFane().textContent).toBe("CV-forbedringer");
  });

  it("UX-DR21, UX-DR23: når gap genereres på nytt, får CV-forbedringene banneret og live-meldingen", async () => {
    await ferdigCv();
    await apne(gapFane());

    fireEvent.click(generer());
    await vent();
    await gapFerdig();

    expect(live()).toContain("CV-forbedringer er basert på forrige analyse.");
    expect(cvKall(mock)).toHaveLength(1);

    await apne(cvFane());
    const banner = screen
      .getByText(BASERT_PAA_FORRIGE)
      .closest<HTMLElement>("[data-slot=alert]")!;
    expect(panel().firstElementChild).toBe(banner);
    const knapp = within(banner).getByRole("button", { name: "Generer på nytt" });
    expect(document.getElementById(knapp.getAttribute("aria-describedby")!)?.textContent).toBe(
      BASERT_PAA_FORRIGE,
    );

    fireEvent.click(knapp);
    await vent();
    expect(cvKall(mock)).toHaveLength(2);
    await cvFerdig();
    expect(screen.queryByText(BASERT_PAA_FORRIGE)).toBeNull();
  });

  it("UX-DR23: med både brevet og CV-forbedringene sier live-meldingen fra om begge når gap lages på nytt", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(brevFane());
    await brevFerdig();
    await apne(cvFane());
    await cvFerdig();
    await apne(gapFane());

    fireEvent.click(generer());
    await vent();
    await gapFerdig();

    expect(live()).toContain("Søknadsbrevet er basert på forrige analyse.");
    expect(live()).toContain("CV-forbedringer er basert på forrige analyse.");
  });
});

describe("CV-forbedringer for egen CV", () => {
  async function egenCv() {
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
    return screen.getAllByRole("tab").map((fane) => fane.textContent);
  }

  it("FR-16: med flagget av vises ingen CV-fane", async () => {
    expect(await egenCv()).toEqual(["Gap-analyse og nøkkelord, genereres"]);
  });

  it("FR-16: med brevet på og CV-forbedringene av vises bare brevfanen i tillegg", async () => {
    flagg.BREV_FOR_EGEN_CV = true;
    expect(await egenCv()).toEqual(["Gap-analyse og nøkkelord, genereres", "Søknadsbrev"]);
    // A4: merknaden nevner bare delene som fortsatt er skjult.
    expect(
      screen.getByText(
        "For din egen CV viser appen gap-analysen og søknadsbrevet. CV-forbedringene og ATS-forslagene vises bare i eksempelet, fordi målingene viste at de kan dikte opp ting som ikke står i CV-en.",
      ),
    ).toBeTruthy();
  });

  it("FR-16: med flagget på vises CV-fanen", async () => {
    flagg.CV_FOR_EGEN_CV = true;
    expect(await egenCv()).toEqual(["Gap-analyse og nøkkelord, genereres", "CV-forbedringer"]);
  });

  it("FR-14, FR-16, FR-17: med alle tre flaggene på vises alle fanene og ingen merknad", async () => {
    flagg.BREV_FOR_EGEN_CV = true;
    flagg.CV_FOR_EGEN_CV = true;
    flagg.ATS_FOR_EGEN_CV = true;
    expect(await egenCv()).toEqual([
      "Gap-analyse og nøkkelord, genereres",
      "Søknadsbrev",
      "CV-forbedringer",
      "ATS-forslag",
    ]);
    expect(screen.queryByText(/^For din egen CV/)).toBeNull();
  });
});
