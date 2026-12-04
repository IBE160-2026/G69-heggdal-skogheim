import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { atsForslagListe } from "@/lib/kontrakt/ats";
import { soknadsbrev } from "@/lib/kontrakt/brev";
import { cvForbedringer } from "@/lib/kontrakt/cv";
import { DEMO_ANNONSE, DEMO_CV } from "@/lib/kontrakt/demo";
import atsJson from "@/lib/llm/demo-svar/ats.json";
import { lagGapGrunnlag } from "@/lib/okt/brev";
import { generer } from "@/lib/pipeline/generer";
import { nullstill } from "@/lib/pipeline/grense";
import { demoSvar } from "@/testhjelp/gap";

import { dynamic, maxDuration, POST } from "./route";

vi.mock("@/lib/pipeline/generer", async (original) => {
  const ekte = await original<typeof import("@/lib/pipeline/generer")>();
  return { ...ekte, generer: vi.fn(ekte.generer) };
});

beforeEach(() => {
  vi.stubEnv("LLM_LEVERANDOR", "");
  vi.stubEnv("MISTRAL_API_KEY", "");
  vi.stubEnv("OPENAI_API_KEY", "");
  vi.spyOn(console, "log").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

function post(resultatdel: string, body: string) {
  return POST(
    new Request(`http://localhost/api/generer/${resultatdel}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
    }),
    { params: Promise.resolve({ resultatdel }) },
  );
}

describe("POST /api/generer/[resultatdel]", () => {
  it("AD-5: ruten er dynamisk og har maxDuration 60", () => {
    expect(dynamic).toBe("force-dynamic");
    expect(maxDuration).toBe(60);
  });

  it("FR-26: demoeksempelet gir 200 og gap-analysen med treffprosent 22", async () => {
    const svar = await post(
      "gap",
      JSON.stringify({ cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }),
    );

    expect(svar.status).toBe(200);
    const json = await svar.json();
    expect(json.krav).toHaveLength(6);
    expect(json.treffprosent).toBe(22);
  });

  it("FR-24: egen CV uten nøkkel gir 403 demo_krever_nokkel", async () => {
    const svar = await post(
      "gap",
      JSON.stringify({ cvTekst: "Min egen CV", annonse: DEMO_ANNONSE }),
    );

    expect(svar.status).toBe(403);
    await expect(svar.json()).resolves.toEqual({
      feil: { kode: "demo_krever_nokkel" },
    });
  });

  it("AD-8: body som ikke er JSON, gir 400 ugyldig_inndata", async () => {
    const svar = await post("gap", "{ikke json");

    expect(svar.status).toBe(400);
    await expect(svar.json()).resolves.toEqual({
      feil: { kode: "ugyldig_inndata" },
    });
  });

  it("AD-8: request.signal sendes videre til pipelinen", async () => {
    const request = new Request("http://localhost/api/generer/gap", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }),
    });

    await POST(request, { params: Promise.resolve({ resultatdel: "gap" }) });

    expect(vi.mocked(generer).mock.calls.at(-1)?.[3]?.signal).toBe(request.signal);
  });

  // Del B av story 4.1: bare testsettet kan overstyre sperren for egen CV, gjennom
  // `egenCvFor` i `GenererValg`. Ruten sender bare `signal`.
  it.each(["gap", "brev", "cv", "ats"])(
    "FR-16, AD-9: ruten sender bare signal til pipelinen for %s, aldri egenCvFor",
    async (resultatdel) => {
      vi.mocked(generer).mockClear();
      await post(resultatdel, JSON.stringify({ cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }));

      const valg = vi.mocked(generer).mock.calls.at(-1)?.[3];
      expect(Object.keys(valg ?? {})).toEqual(["signal"]);
    },
  );

  it.each(["brev", "cv", "ats"])(
    "FR-14, FR-16, FR-17, AD-9: egen CV for %s gir 400 ugyldig_inndata, også med egenCvFor i body, og rate-limiten er urørt",
    async (resultatdel) => {
      vi.stubEnv("OPENAI_API_KEY", "x");
      vi.stubEnv("LLM_LEVERANDOR", "openai");
      vi.stubEnv("GRENSE_PER_MINUTT", "1");
      nullstill();
      const nettverk = vi.fn<typeof fetch>(async () => {
        throw new TypeError("fetch failed");
      });
      vi.stubGlobal("fetch", nettverk);

      try {
        const svar = await post(
          resultatdel,
          JSON.stringify({
            cvTekst: "Min egen CV med kundeservice og kassearbeid i butikk",
            annonse: DEMO_ANNONSE,
            gap: { krav: [], nokkelord: [] },
            egenCvFor: ["brev", "cv", "ats"],
          }),
        );

        expect(svar.status).toBe(400);
        await expect(svar.json()).resolves.toEqual({ feil: { kode: "ugyldig_inndata" } });
        expect(nettverk).not.toHaveBeenCalled();

        // Plassen i rate-limiten er urørt, så en gap-analyse for den samme CV-en når
        // adapteren (som feiler mot det stoppede nettverket) og gir ikke 429.
        const gap = await post(
          "gap",
          JSON.stringify({
            cvTekst: "Min egen CV med kundeservice og kassearbeid i butikk",
            annonse: DEMO_ANNONSE,
          }),
        );
        expect(gap.status).not.toBe(429);
        expect(nettverk).toHaveBeenCalled();
      } finally {
        vi.unstubAllGlobals();
        vi.unstubAllEnvs();
        // Gap-kallet over tok en plass i den delte rate-limiten.
        nullstill();
      }
    },
  );

  it("AD-5: brev med gap for demoeksempelet gir 200 og brevet", async () => {
    const svar = await post(
      "brev",
      JSON.stringify({
        cvTekst: DEMO_CV,
        annonse: DEMO_ANNONSE,
        demo: true,
        gap: { krav: [], nokkelord: [] },
      }),
    );

    expect(svar.status).toBe(200);
    expect(soknadsbrev.safeParse(await svar.json()).success).toBe(true);
  });

  it("FR-16: cv med gap for demoeksempelet gir 200 og CV-forbedringene", async () => {
    const svar = await post(
      "cv",
      JSON.stringify({
        cvTekst: DEMO_CV,
        annonse: DEMO_ANNONSE,
        demo: true,
        gap: { krav: [], nokkelord: [] },
      }),
    );

    expect(svar.status).toBe(200);
    expect(cvForbedringer.safeParse(await svar.json()).success).toBe(true);
  });

  it("FR-17: ats med gap for demoeksempelet gir 200 og ATS-forslagene", async () => {
    const svar = await post(
      "ats",
      JSON.stringify({
        cvTekst: DEMO_CV,
        annonse: DEMO_ANNONSE,
        demo: true,
        gap: lagGapGrunnlag(await demoSvar()),
      }),
    );

    expect(svar.status).toBe(200);
    expect(atsForslagListe.parse(await svar.json())).toEqual({
      forslag: atsJson.forslag,
      fjernetForslag: 0,
    });
  });

  it("FR-17: ats med et tomt grunnlag fjerner nøkkelordene som ikke står i CV-en", async () => {
    const svar = await post(
      "ats",
      JSON.stringify({
        cvTekst: DEMO_CV,
        annonse: DEMO_ANNONSE,
        demo: true,
        gap: { krav: [], nokkelord: [] },
      }),
    );

    expect(svar.status).toBe(200);
    const json = atsForslagListe.parse(await svar.json());
    expect(json.fjernetForslag).toBe(2);
    expect(json.forslag.every((f) => f.nokkelord === null)).toBe(true);
  });

  it("AD-5: ats uten gap gir 400 ugyldig_inndata", async () => {
    const svar = await post("ats", JSON.stringify({ cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }));

    expect(svar.status).toBe(400);
    await expect(svar.json()).resolves.toEqual({
      feil: { kode: "ugyldig_inndata" },
    });
  });

  it("AD-5: cv uten gap gir 400 ugyldig_inndata", async () => {
    const svar = await post("cv", JSON.stringify({ cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }));

    expect(svar.status).toBe(400);
    await expect(svar.json()).resolves.toEqual({
      feil: { kode: "ugyldig_inndata" },
    });
  });

  it("AD-5: brev uten gap gir 400 ugyldig_inndata", async () => {
    const svar = await post(
      "brev",
      JSON.stringify({ cvTekst: DEMO_CV, annonse: DEMO_ANNONSE }),
    );

    expect(svar.status).toBe(400);
    await expect(svar.json()).resolves.toEqual({
      feil: { kode: "ugyldig_inndata" },
    });
  });
});
