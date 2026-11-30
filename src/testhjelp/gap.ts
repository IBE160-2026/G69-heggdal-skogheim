// Testhjelp for økt-tilstanden og resultatsiden: demosvaret fra den ekte pipelinen og
// en fetch-mock som svarer som API-et.
import { vi } from "vitest";

import type { Soknadsbrev } from "@/lib/kontrakt/brev";
import { DEMO_ANNONSE, DEMO_CV } from "@/lib/kontrakt/demo";
import type { GapAnalyse } from "@/lib/kontrakt/gap";
import type { Modus } from "@/lib/kontrakt/status";
import { lagGapGrunnlag } from "@/lib/okt/brev";
import { generer } from "@/lib/pipeline/generer";

// Svaret API-et gir for demoeksempelet: mock-adapteren, beleggkontrollen og treffprosenten.
export async function demoSvar(): Promise<GapAnalyse> {
  const logg = vi.spyOn(console, "log").mockImplementation(() => {});
  try {
    const { status, json } = await generer(
      "gap",
      { cvTekst: DEMO_CV, annonse: DEMO_ANNONSE, demo: true },
      {},
    );
    if (status !== 200 || "feil" in json) throw new Error("Demosvaret feilet.");
    return json as GapAnalyse;
  } finally {
    logg.mockRestore();
  }
}

// Brevet API-et gir for demoeksempelet, med grunnlaget fra demosvaret for gap.
export async function demoBrev(): Promise<Soknadsbrev> {
  const gap = await demoSvar();
  const logg = vi.spyOn(console, "log").mockImplementation(() => {});
  try {
    const { status, json } = await generer(
      "brev",
      {
        cvTekst: DEMO_CV,
        annonse: DEMO_ANNONSE,
        demo: true,
        gap: lagGapGrunnlag(gap),
      },
      {},
    );
    if (status !== 200 || "feil" in json) throw new Error("Demobrevet feilet.");
    return json as Soknadsbrev;
  } finally {
    logg.mockRestore();
  }
}

type Svar = (init?: RequestInit) => Promise<Response> | Response;

// `fetch` som svarer på /api/status, /api/generer/gap og /api/generer/brev. `gap` og
// `brev` bestemmer svarene. Uten `brev` kaster et kall for brevet.
export function apiMock(gap: Svar, modus: Modus = "demo", brev?: Svar) {
  return vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    if (String(url) === "/api/status") {
      return Response.json({
        modus,
        leverandor: { navn: "Mistral AI", land: "Frankrike", tredjeland: false },
      });
    }
    if (String(url) === "/api/generer/gap") {
      init?.signal?.throwIfAborted();
      return gap(init);
    }
    if (String(url) === "/api/generer/brev" && brev) {
      init?.signal?.throwIfAborted();
      return brev(init);
    }
    throw new Error(`Uventet URL: ${String(url)}`);
  });
}

export function brevKall(mock: ReturnType<typeof apiMock>) {
  return mock.mock.calls.filter(([url]) => String(url) === "/api/generer/brev");
}

export function gapKall(mock: ReturnType<typeof apiMock>) {
  return mock.mock.calls.filter(([url]) => String(url) === "/api/generer/gap");
}
