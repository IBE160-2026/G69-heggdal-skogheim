// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import Home from "@/app/page";
import type { Soknadsbrev } from "@/lib/kontrakt/brev";
import type { GapAnalyse } from "@/lib/kontrakt/gap";
import { OktProvider } from "@/lib/okt/OktProvider";
import { reducer, startTilstand } from "@/lib/okt/tilstand";
import { apiMock, brevKall, demoBrev, demoSvar } from "@/testhjelp/gap";

import { GAP_FEILET, SKRIVER, VENTER_PAA_GAP } from "./BrevFane";

// Brevet for egen CV er skrudd av i `brevFlagg.ts` til målingen i story 3.2 er bestått.
// Testene her slår det på, så flyten for egen CV er testet når det skrus på igjen.
const flagg = vi.hoisted(() => ({ BREV_FOR_EGEN_CV: true }));
vi.mock("@/lib/okt/brevFlagg", () => flagg);
import { Kunngjoring } from "./Kunngjoring";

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
async function apneEksempelet() {
  mock = apiMock(
    () => new Promise<Response>((ferdig) => (gapNa = ferdig)),
    "demo",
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

  it("UX-DR16: ferdig brev står i et skrivebeskyttet felt med brevskrift, ordteller og plassholderne", async () => {
    await apneEksempelet();
    await gapFerdig();
    await apne(brevFane());
    await brevFerdig();

    const felt = screen.getByRole("textbox", { name: "Søknadsbrev" }) as HTMLTextAreaElement;
    expect(felt.tagName).toBe("TEXTAREA");
    expect(felt.value).toBe(brev.tekst);
    expect(felt.readOnly).toBe(true);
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
