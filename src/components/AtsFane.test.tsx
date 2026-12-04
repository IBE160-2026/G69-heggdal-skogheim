// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import Home from "@/app/page";
import type { AtsForslagListe } from "@/lib/kontrakt/ats";
import type { CvForbedringer } from "@/lib/kontrakt/cv";
import type { GapAnalyse } from "@/lib/kontrakt/gap";
import { OktProvider } from "@/lib/okt/OktProvider";
import { reducer, startTilstand } from "@/lib/okt/tilstand";
import { apiMock, atsKall, cvKall, demoAts, demoCv, demoSvar } from "@/testhjelp/gap";

import { atsSomTekst, INGEN_ATS_FORSLAG } from "./atsTekst";
import {
  BASERT_PAA_FORRIGE,
  FEILET_I_BAKGRUNNEN,
  GAP_FEILET,
  LAGER,
  VENTER_PAA_GAP,
} from "./GapAvhengigFane";
import { Kunngjoring } from "./Kunngjoring";

// Delene som bygger på gap, er skrudd av for egen CV i `lib/kontrakt/egenCvFlagg.ts` (via
// `brevFlagg.ts`). Testene slår dem av og på.
const flagg = vi.hoisted(() => ({
  BREV_FOR_EGEN_CV: false,
  CV_FOR_EGEN_CV: false,
  ATS_FOR_EGEN_CV: false,
}));
vi.mock("@/lib/okt/brevFlagg", () => flagg);

let gap: GapAnalyse;
let cv: CvForbedringer;
let ats: AtsForslagListe;
let mock: ReturnType<typeof apiMock>;
let gapNa: (svar: Response) => void;
let cvNa: (svar: Response) => void;
let atsNa: (svar: Response) => void;

beforeAll(async () => {
  gap = await demoSvar();
  cv = await demoCv();
  ats = await demoAts();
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
async function apneEksempelet() {
  mock = apiMock(
    () => new Promise<Response>((ferdig) => (gapNa = ferdig)),
    "demo",
    undefined,
    () => new Promise<Response>((ferdig) => (cvNa = ferdig)),
    () => new Promise<Response>((ferdig) => (atsNa = ferdig)),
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

async function cvFerdig(svar: Response = Response.json(cv)) {
  await act(async () => cvNa(svar));
  await vent();
}

async function atsFerdig(svar: Response = Response.json(ats)) {
  await act(async () => atsNa(svar));
  await vent();
}

const atsFane = () => screen.getByRole("tab", { name: /^ATS-forslag/ });
const cvFane = () => screen.getByRole("tab", { name: /^CV-forbedringer/ });
const gapFane = () => screen.getByRole("tab", { name: /^Gap-analyse og nøkkelord/ });
const panel = () => screen.getByRole("tabpanel");
const live = () => document.querySelector("[aria-live=polite]")?.textContent;
const generer = () => screen.getByRole("button", { name: "Generer på nytt" });
const LLM_FEIL = () => Response.json({ feil: { kode: "llm_feil" } }, { status: 502 });

// Radix aktiverer en fane ved museklikk (mousedown) eller Enter.
async function apne(fane: HTMLElement) {
  fireEvent.mouseDown(fane, { button: 0 });
  await vent();
}

async function ferdigAts() {
  await apneEksempelet();
  await gapFerdig();
  await apne(atsFane());
  await atsFerdig();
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

describe("fanen ATS-forslag", () => {
  it("FR-17: genereres ikke før fanen åpnes, viser «Lager ATS-forslag …» og sender grunnlaget fra gap med demo", async () => {
    await apneEksempelet();
    await gapFerdig();
    expect(atsKall(mock)).toHaveLength(0);

    await apne(atsFane());

    expect(panel().textContent).toContain(LAGER.ats);
    expect(LAGER.ats).toBe("Lager ATS-forslag …");
    expect(panel().getAttribute("aria-busy")).toBe("true");
    expect(panel().querySelector("[aria-hidden=true] [data-slot=skeleton]")).not.toBeNull();
    expect(atsFane().textContent).toBe("ATS-forslag, genereres");
    expect(atsKall(mock)).toHaveLength(1);
    const body = JSON.parse(String(atsKall(mock)[0][1]?.body));
    expect(body).toMatchObject({ demo: true });
    expect(body.gap.krav).toHaveLength(gap.krav.length);
    expect(body.gap.nokkelord).toHaveLength(gap.nokkelord.length);
    expect(cvKall(mock)).toHaveLength(0);
  });

  it("FR-17, UX-DR17: hvert forslag står i et forslagskort med låst Gjelder i fet tekst og redigerbare Forslag og Hvorfor", async () => {
    await ferdigAts();

    const kort = within(screen.getByRole("list", { name: "ATS-forslag" })).getAllByRole(
      "listitem",
    );
    expect(kort).toHaveLength(ats.forslag.length);
    ats.forslag.forEach((forslag, nr) => {
      expect(kort[nr].className).toContain("border-l-primary");
      expect(kort[nr].querySelector(".font-semibold")?.textContent).toBe(forslag.gjelder);
      expect(kort[nr].querySelector("blockquote")).toBeNull();
      expect(kort[nr].querySelector("figcaption")).toBeNull();
      expect(kort[nr].textContent).toContain(`Gjelder, forslag ${nr + 1}`);
      expect(forslagFelt(nr + 1).value).toBe(forslag.forslag);
      expect(hvorforFelt(nr + 1).value).toBe(forslag.hvorfor);
    });
    // Nøkkelordforslaget viser nøkkelordet som «Gjelder».
    expect(screen.getByText("kundeorientert").className).toContain("font-semibold");
    expect(panel().getAttribute("aria-busy")).toBeNull();
    expect(atsFane().textContent).toBe("ATS-forslag");
    expect(panel().textContent).not.toContain("ble fjernet");
  });

  it("UX-DR23: live-regionen sier «ATS-forslag er klare.», også når gap-fanen er åpen", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(atsFane());
    await apne(gapFane());

    await atsFerdig();

    expect(gapFane().getAttribute("aria-selected")).toBe("true");
    expect(live()).toBe("ATS-forslag er klare.");
  });

  it("UX-DR19: åpnes fanen mens gap genereres, vises «Venter på gap-analysen …», og forslagene starter av seg selv", async () => {
    await apneEksempelet();

    await apne(atsFane());

    expect(panel().textContent).toContain(VENTER_PAA_GAP);
    expect(atsKall(mock)).toHaveLength(0);

    await gapFerdig();

    expect(atsKall(mock)).toHaveLength(1);
    await atsFerdig();
    expect(forslagFelt(1).value).toBe(ats.forslag[0].forslag);
  });

  it("UX-DR19: har gap feilet, vises meldingen med knapp til gap-fanen", async () => {
    await apneEksempelet();
    await gapFerdig(LLM_FEIL());

    await apne(atsFane());

    expect(screen.getByRole("alert").textContent).toContain(GAP_FEILET);
    expect(atsKall(mock)).toHaveLength(0);
  });

  it("UX-DR17: to forslag og ett fjernet gir to kort og linjen om det fjernede i entall", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(atsFane());

    await atsFerdig(Response.json({ forslag: ats.forslag.slice(0, 2), fjernetForslag: 1 }));

    const liste = screen.getByRole("list", { name: "ATS-forslag" });
    expect(within(liste).getAllByRole("listitem")).toHaveLength(2);
    const linje = screen.getByText("1 forslag ble fjernet fordi det ikke hadde dekning i CV-en.");
    expect(linje.className).toContain("text-muted-foreground");
  });

  it("UX-DR17: null forslag gir den tomme tilstanden og linjen om fjernede forslag", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(atsFane());

    await atsFerdig(Response.json({ forslag: [], fjernetForslag: 3 }));

    expect(panel().textContent).toContain(INGEN_ATS_FORSLAG);
    expect(INGEN_ATS_FORSLAG).toBe("Ingen ATS-forslag for denne annonsen.");
    const linje = screen.getByText("3 forslag ble fjernet fordi de ikke hadde dekning i CV-en.");
    expect(linje.className).toContain("text-muted-foreground");
    expect(screen.queryByRole("list", { name: "ATS-forslag" })).toBeNull();
  });

  it("FR-22: en feil vises med role=alert og Prøv igjen, og Prøv igjen gir forslagene", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(atsFane());
    await atsFerdig(LLM_FEIL());

    expect(screen.getByRole("alert")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Prøv igjen" }));
    await vent();
    expect(atsKall(mock)).toHaveLength(2);
    await atsFerdig();
    expect(forslagFelt(1).value).toBe(ats.forslag[0].forslag);
  });

  it("UX-DR23: en feil mens en annen fane er åpen, vises over fanene og forsvinner når fanen åpnes", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(atsFane());
    await apne(gapFane());

    await atsFerdig(LLM_FEIL());

    expect(screen.getByRole("alert").textContent).toBe(FEILET_I_BAKGRUNNEN.ats);
    expect(FEILET_I_BAKGRUNNEN.ats).toBe(
      "ATS-forslag kunne ikke lages. Åpne fanen for å prøve igjen.",
    );
    await apne(atsFane());
    expect(screen.queryByText(FEILET_I_BAKGRUNNEN.ats)).toBeNull();
  });
});

describe("redigere, kopiere og lage ATS-forslagene på nytt", () => {
  const REDIGERT = "Bruk overskriften «Frivillig arbeid».";

  it("FR-18: Forslag og Hvorfor kan redigeres, fanen viser «· redigert», og gap og CV-forbedringene endres ikke", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(cvFane());
    await cvFerdig();
    await apne(atsFane());
    await atsFerdig();

    fireEvent.change(forslagFelt(1), { target: { value: REDIGERT } });
    fireEvent.change(hvorforFelt(2), { target: { value: "Fordi." } });

    expect(forslagFelt(1).value).toBe(REDIGERT);
    expect(hvorforFelt(2).value).toBe("Fordi.");
    expect(
      screen.getAllByRole("listitem")[0].querySelector(".font-semibold")?.textContent,
    ).toBe(ats.forslag[0].gjelder);
    expect(atsFane().textContent).toBe("ATS-forslag · redigert");
    expect(gapFane().textContent).toBe("Gap-analyse og nøkkelord");
    expect(cvFane().textContent).toBe("CV-forbedringer");
  });

  it("FR-20: Kopier gir Gjelder, Forslag og Hvorfor per forslag slik de står etter redigering", async () => {
    await ferdigAts();
    const skriv = utklippstavle();
    fireEvent.change(forslagFelt(1), { target: { value: REDIGERT } });

    fireEvent.click(screen.getByRole("button", { name: "Kopier" }));
    await vent();

    const forventet = atsSomTekst({
      ...ats,
      forslag: ats.forslag.map((f, nr) => (nr === 0 ? { ...f, forslag: REDIGERT } : f)),
    });
    expect(skriv).toHaveBeenCalledWith(forventet);
    expect(
      forventet.startsWith(
        `Gjelder: ${ats.forslag[0].gjelder}\nForslag: ${REDIGERT}\nHvorfor: ${ats.forslag[0].hvorfor}\n\nGjelder: `,
      ),
    ).toBe(true);
    expect(forventet).toContain("Gjelder: kundeorientert\n");
    expect(live()).toBe("Kopiert.");
  });

  it("UX-DR18: Generer på nytt med redigering gir dialogen «Lage nye ATS-forslag?», og Lag ny viser det lagrede svaret igjen", async () => {
    await ferdigAts();
    fireEvent.change(forslagFelt(1), { target: { value: REDIGERT } });

    fireEvent.click(generer());
    await vent();

    const dialog = screen.getByRole("alertdialog");
    expect(dialog.textContent).toContain("Lage nye ATS-forslag?");
    expect(dialog.textContent).toContain(
      "Redigeringene dine i ATS-forslag blir overskrevet. Det nye bygger på CV-teksten og annonsen, ikke på endringene dine. Andre faner endres ikke.",
    );
    fireEvent.click(screen.getByRole("button", { name: "Lag ny" }));
    await vent();

    expect(atsKall(mock)).toHaveLength(2);
    expect(JSON.parse(String(atsKall(mock)[1][1]?.body)).demo).toBe(true);
    await atsFerdig();
    expect(forslagFelt(1).value).toBe(ats.forslag[0].forslag);
    expect(atsFane().textContent).toBe("ATS-forslag");
  });

  it("UX-DR21, UX-DR23: når gap genereres på nytt, får ATS-forslagene banneret og live-meldingen", async () => {
    await ferdigAts();
    await apne(gapFane());

    fireEvent.click(generer());
    await vent();
    await gapFerdig();

    expect(live()).toContain("ATS-forslag er basert på forrige analyse.");
    expect(atsKall(mock)).toHaveLength(1);

    await apne(atsFane());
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
    expect(atsKall(mock)).toHaveLength(2);
    await atsFerdig();
    expect(screen.queryByText(BASERT_PAA_FORRIGE)).toBeNull();
  });
});

describe("ATS-forslag for egen CV", () => {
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

  it("FR-17: med flagget av vises ingen ATS-fane", async () => {
    flagg.CV_FOR_EGEN_CV = true;
    expect(await egenCv()).toEqual(["Gap-analyse og nøkkelord, genereres", "CV-forbedringer"]);
  });

  it("FR-17: med flagget på vises ATS-fanen", async () => {
    flagg.ATS_FOR_EGEN_CV = true;
    expect(await egenCv()).toEqual(["Gap-analyse og nøkkelord, genereres", "ATS-forslag"]);
  });
});
