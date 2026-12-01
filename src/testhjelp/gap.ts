// Testhjelp for økt-tilstanden og resultatsiden: demosvaret fra den ekte pipelinen og
// en fetch-mock som svarer som API-et.
import { vi } from "vitest";

import type { AtsForslagListe } from "@/lib/kontrakt/ats";
import type { Soknadsbrev } from "@/lib/kontrakt/brev";
import type { CvForbedringer } from "@/lib/kontrakt/cv";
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

// CV-forbedringene API-et gir for demoeksempelet, med grunnlaget fra demosvaret for gap.
export async function demoCv(): Promise<CvForbedringer> {
  const gap = await demoSvar();
  const logg = vi.spyOn(console, "log").mockImplementation(() => {});
  try {
    const { status, json } = await generer(
      "cv",
      {
        cvTekst: DEMO_CV,
        annonse: DEMO_ANNONSE,
        demo: true,
        gap: lagGapGrunnlag(gap),
      },
      {},
    );
    if (status !== 200 || "feil" in json) throw new Error("CV-forbedringene feilet.");
    return json as CvForbedringer;
  } finally {
    logg.mockRestore();
  }
}

// ATS-forslagene API-et gir for demoeksempelet, med grunnlaget fra demosvaret for gap.
export async function demoAts(): Promise<AtsForslagListe> {
  const gap = await demoSvar();
  const logg = vi.spyOn(console, "log").mockImplementation(() => {});
  try {
    const { status, json } = await generer(
      "ats",
      {
        cvTekst: DEMO_CV,
        annonse: DEMO_ANNONSE,
        demo: true,
        gap: lagGapGrunnlag(gap),
      },
      {},
    );
    if (status !== 200 || "feil" in json) throw new Error("ATS-forslagene feilet.");
    return json as AtsForslagListe;
  } finally {
    logg.mockRestore();
  }
}

type Svar = (init?: RequestInit) => Promise<Response> | Response;

// `fetch` som svarer på /api/status og /api/generer/gap, /brev, /cv og /ats. `gap`,
// `brev`, `cv` og `ats` bestemmer svarene. Uten `brev`, `cv` eller `ats` kaster et kall
// for den delen.
export function apiMock(
  gap: Svar,
  modus: Modus = "demo",
  brev?: Svar,
  cv?: Svar,
  ats?: Svar,
) {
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
    if (String(url) === "/api/generer/cv" && cv) {
      init?.signal?.throwIfAborted();
      return cv(init);
    }
    if (String(url) === "/api/generer/ats" && ats) {
      init?.signal?.throwIfAborted();
      return ats(init);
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

export function cvKall(mock: ReturnType<typeof apiMock>) {
  return mock.mock.calls.filter(([url]) => String(url) === "/api/generer/cv");
}

export function atsKall(mock: ReturnType<typeof apiMock>) {
  return mock.mock.calls.filter(([url]) => String(url) === "/api/generer/ats");
}
