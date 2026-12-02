import { afterEach, describe, expect, it, vi } from "vitest";

import { lagOpenAiKlient, OPENAI_VALG } from "./openai";
import { ATS_INSTRUKS } from "./prompter/ats";

// Ingen test når nettet: `fetch` er byttet ut. Den fanger forespørselen og kaster
// en feil, så kallet stopper før noe svar må tolkes.
afterEach(() => {
  vi.unstubAllGlobals();
});

type Body = {
  model?: string;
  store?: boolean;
  temperature?: number;
  max_output_tokens?: number;
  text?: { format?: { strict?: boolean; name?: string } };
};

type Klient = ReturnType<typeof lagOpenAiKlient>;

const SIGNAL = () => new AbortController().signal;

async function sendtForesporsel(
  kall: (klient: Klient) => Promise<unknown> = (klient) =>
    klient.analyseGap({ cvTekst: "CV", annonse: "Annonse", signal: SIGNAL() }),
): Promise<{ url: string; body: Body }> {
  let fanget: { url: string; body: Body } | undefined;
  const stoppet = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    fanget = { url: String(url), body: JSON.parse(String(init?.body)) };
    throw new TypeError("stoppet i testen");
  });
  vi.stubGlobal("fetch", stoppet);

  await expect(kall(lagOpenAiKlient("test-nokkel", "gpt-4.1-mini"))).rejects.toThrow(
    "stoppet i testen",
  );

  expect(stoppet).toHaveBeenCalledTimes(1);
  if (!fanget) throw new Error("Ingen forespørsel ble sendt.");
  return fanget;
}

describe("OpenAI-adapteren", () => {
  it("NFR-1: valgene har store: false og strikt JSON-skjema", () => {
    expect(OPENAI_VALG.openai).toMatchObject({ strictJsonSchema: true, store: false });
  });

  it("NFR-1 og AD-3: forespørselen til OpenAI sender store: false og et strikt skjema", async () => {
    const { url, body } = await sendtForesporsel();

    expect(url).toContain("/responses");
    expect(body.model).toBe("gpt-4.1-mini");
    expect(body.store).toBe(false);
    expect(body.text?.format?.strict).toBe(true);
  });

  it("NFR-1 og AD-3: forespørselen for CV-forbedringene sender store: false, strikt skjema, temperatur 0 og taket 2000", async () => {
    const { url, body } = await sendtForesporsel((klient) =>
      klient.foreslaCvForbedringer({
        cvTekst: "CV",
        annonse: "Annonse",
        gap: { krav: [], nokkelord: [] },
        signal: SIGNAL(),
      }),
    );

    expect(url).toContain("/responses");
    expect(body.model).toBe("gpt-4.1-mini");
    expect(body.store).toBe(false);
    expect(body.text?.format?.strict).toBe(true);
    expect(body.text?.format?.name).toBe("cv_forbedringer");
    expect(body.temperature).toBe(0);
    expect(body.max_output_tokens).toBe(2000);
  });

  it("NFR-1 og AD-3: forespørselen for ATS-forslagene sender store: false, strikt skjema, temperatur 0 og taket 2000", async () => {
    const { url, body } = await sendtForesporsel((klient) =>
      klient.foreslaAts({
        cvTekst: "CV",
        annonse: "Annonse",
        gap: { krav: [], nokkelord: [] },
        signal: SIGNAL(),
      }),
    );

    expect(url).toContain("/responses");
    expect(body.model).toBe("gpt-4.1-mini");
    expect(body.store).toBe(false);
    expect(body.text?.format?.strict).toBe(true);
    expect(body.text?.format?.name).toBe("ats_forslag");
    // ATS-instruksen står i forespørselen, tegn for tegn.
    expect(JSON.stringify(body)).toContain(JSON.stringify(ATS_INSTRUKS).slice(1, -1));
    expect(body.temperature).toBe(0);
    expect(body.max_output_tokens).toBe(2000);
  });
});
