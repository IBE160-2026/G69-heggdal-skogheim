import "server-only";

import {
  generateText,
  type LanguageModel,
  NoObjectGeneratedError,
  NoOutputGeneratedError,
  Output,
} from "ai";
import { z } from "zod";

import { atsType } from "@/lib/kontrakt/ats";
import { kategori, nokkelordSvar } from "@/lib/kontrakt/gap";

import type { BrevInndata, GapInndata, LlmSvar } from "./klient";
import { ATS_INSTRUKS, atsBrukermelding } from "./prompter/ats";
import { BREV_INSTRUKS, brevBrukermelding } from "./prompter/brev";
import { CV_INSTRUKS, cvBrukermelding } from "./prompter/cv";
import { GAP_INSTRUKS, gapBrukermelding } from "./prompter/gap";

// AD-3: lav temperatur, så svaret blir stabilt. Grensen er 0–0,3. Valgt 0 sammen med
// OpenAI gpt-4.1-mini (AD-11, 2026-11-19). Med 0 var kategoriene like i alle kjøringene,
// og ingen krav kom over fasiten. SM-1 er likevel ikke bestått, fordi par 3 har to krav
// under fasiten (vurdering-2-4-kontroll-temperatur-0.md). Verdien gjelder begge
// leverandørene. Mistral er bare målt med 0,2 (målerundene 1–5). Testene i
// adaptere.test.ts låser verdien.
export const TEMPERATUR = 0;

// Taket på utdata, så et svar som løper løpsk, ikke faktureres til tidsgrensen.
// Resonneringsmodeller teller resonnering som utdata, og et avkuttet svar gir
// `ugyldig_svar`. Vurdert 2026-11-20 etter målingene i story 2.4 og beholdt: med OpenAI
// gpt-4.1-mini og temperatur 0 var høyeste `outputTokens` 608 i 12 kjøringer på de fire
// testparene (vurdering-2-4-kontroll-temperatur-0.md). Testparene er mye kortere enn
// `ANNONSE_MAKS` (8000 tegn), og et lavere tak kan kutte svaret for en lang annonse med
// mange krav. Et svar som bruker hele taket, koster ca. 0,12 kr for utdata (15,50 kr per
// million tokens). Vurderes på nytt i epic 3, når brev, CV og ATS kommer.
export const MAKS_UTDATA_TOKENS = 8000;

// B3 i story 3.2: eget tak for søknadsbrevet. Et brev på 400 ord er ca. 600–900 tokens,
// og *Bygger på* kommer i tillegg. Et svar som bruker hele taket, koster ca. 0,03 kr for
// utdata med gpt-4.1-mini (15,50 kr per million tokens). Gap beholder taket over.
export const MAKS_UTDATA_TOKENS_BREV = 2000;

// G i del B av story 4.1: eget tak for CV-forbedringene. Høyst 6 forslag med tre korte
// felt er anslått til 600–1 000 tokens. Et svar som bruker hele taket, koster ca. 0,03 kr
// for utdata med gpt-4.1-mini (15,50 kr per million tokens).
export const MAKS_UTDATA_TOKENS_CV = 2000;

// Del B av story 4.2: eget tak for ATS-forslagene, som for CV-forbedringene. Høyst 6
// forslag med fire korte felt. Et svar som bruker hele taket, koster ca. 0,03 kr for
// utdata med gpt-4.1-mini (15,50 kr per million tokens).
export const MAKS_UTDATA_TOKENS_ATS = 2000;

// Skjemaet modellen får. Strikt JSON-skjema krever at alle felt finnes, så
// `forklaring` og `raad` er `nullable` her og blir gjort om til `undefined` før
// pipelinen validerer svaret mot `gapSvar`. Grensene sjekkes i pipelinen (AD-4).
export const gapModellSkjema = z.object({
  stilling: z.string(),
  arbeidsgiver: z.string(),
  krav: z.array(
    z.object({
      tekst: z.string(),
      kategori,
      belegg: z.array(z.string()),
      forklaring: z.string().nullable(),
      raad: z.string().nullable(),
    }),
  ),
  nokkelord: z.array(nokkelordSvar),
});

type GapModellSvar = z.infer<typeof gapModellSkjema>;

function utenNull(svar: GapModellSvar) {
  return {
    ...svar,
    krav: svar.krav.map(({ forklaring, raad, ...krav }) => ({
      ...krav,
      ...(forklaring !== null && { forklaring }),
      ...(raad !== null && { raad }),
    })),
  };
}

// NFR-10: modellen leverandøren svarte med. Feltet tas bare med når den finnes.
function medVersjon(modelId: string | undefined): Pick<LlmSvar, "modellversjon"> {
  return modelId ? { modellversjon: modelId } : {};
}

type ProviderOptions = Parameters<typeof generateText>[0]["providerOptions"];

// Felles feilhåndtering for kallene i begge adapterne. Et svar utenfor skjemaet gir
// `svar: undefined`, så pipelinen svarer `ugyldig_svar` og logger tokenene. Andre feil
// kastes videre.
async function medSvarfeil(
  signal: AbortSignal | undefined,
  kall: () => Promise<LlmSvar>,
): Promise<LlmSvar> {
  try {
    return await kall();
  } catch (feil) {
    if (NoObjectGeneratedError.isInstance(feil)) {
      return {
        svar: undefined,
        inputTokens: feil.usage?.inputTokens ?? 0,
        outputTokens: feil.usage?.outputTokens ?? 0,
        ...medVersjon(feil.response?.modelId),
      };
    }
    // Uten utdata fordi kallet ble avbrutt, er det et tidsavbrudd, ikke et ugyldig svar.
    if (NoOutputGeneratedError.isInstance(feil) && !signal?.aborted) {
      return { svar: undefined, inputTokens: 0, outputTokens: 0 };
    }
    throw feil;
  }
}

// Gap-analysen for begge adapterne.
export function analyseGapMed(
  model: LanguageModel,
  providerOptions: ProviderOptions,
  { cvTekst, annonse, signal }: GapInndata,
): Promise<LlmSvar> {
  return medSvarfeil(signal, async () => {
    const resultat = await generateText({
      model,
      instructions: GAP_INSTRUKS,
      prompt: gapBrukermelding(cvTekst, annonse),
      output: Output.object({ schema: gapModellSkjema, name: "gap_analyse" }),
      temperature: TEMPERATUR,
      maxOutputTokens: MAKS_UTDATA_TOKENS,
      maxRetries: 0,
      abortSignal: signal,
      providerOptions,
    });

    return {
      svar: utenNull(resultat.output),
      inputTokens: resultat.usage.inputTokens ?? 0,
      outputTokens: resultat.usage.outputTokens ?? 0,
      ...medVersjon(resultat.response?.modelId),
    };
  });
}

// Skjemaet modellen får for søknadsbrevet. Grensene i `brevSvar` sjekkes i pipelinen
// (AD-4), og *Bygger på* kontrolleres der mot CV-teksten (FR-15).
export const brevModellSkjema = z.object({
  tekst: z.string(),
  byggerPaa: z.array(z.string()),
});

// AD-3, story 3.2: søknadsbrevet for begge adapterne, med samme kallmønster, temperatur
// (B2) og feilhåndtering som gap, og eget tak på utdata (B3). Grunnlaget er gap-analysen
// etter `kontrollerKrav` i pipelinen.
export function skrivSoknadsbrevMed(
  model: LanguageModel,
  providerOptions: ProviderOptions,
  { cvTekst, annonse, gap, signal }: BrevInndata,
): Promise<LlmSvar> {
  return medSvarfeil(signal, async () => {
    const resultat = await generateText({
      model,
      instructions: BREV_INSTRUKS,
      prompt: brevBrukermelding({ cvTekst, annonse, gap }),
      output: Output.object({ schema: brevModellSkjema, name: "soknadsbrev" }),
      temperature: TEMPERATUR,
      maxOutputTokens: MAKS_UTDATA_TOKENS_BREV,
      maxRetries: 0,
      abortSignal: signal,
      providerOptions,
    });

    return {
      svar: resultat.output,
      inputTokens: resultat.usage.inputTokens ?? 0,
      outputTokens: resultat.usage.outputTokens ?? 0,
      ...medVersjon(resultat.response?.modelId),
    };
  });
}

// Skjemaet modellen får for CV-forbedringene. Grensene i `cvSvar` sjekkes i pipelinen
// (AD-4), og «gjelder» kontrolleres der mot CV-teksten (AD-14).
export const cvModellSkjema = z.object({
  forslag: z.array(
    z.object({
      gjelder: z.string(),
      forslag: z.string(),
      hvorfor: z.string(),
    }),
  ),
});

// AD-3, del B av story 4.1: CV-forbedringene for begge adapterne, med samme kallmønster,
// temperatur og feilhåndtering som brevet, og eget tak på utdata (G). Grunnlaget er
// gap-analysen etter `kontrollerKrav` i pipelinen.
export function foreslaCvForbedringerMed(
  model: LanguageModel,
  providerOptions: ProviderOptions,
  { cvTekst, annonse, gap, signal }: BrevInndata,
): Promise<LlmSvar> {
  return medSvarfeil(signal, async () => {
    const resultat = await generateText({
      model,
      instructions: CV_INSTRUKS,
      prompt: cvBrukermelding({ cvTekst, annonse, gap }),
      output: Output.object({ schema: cvModellSkjema, name: "cv_forbedringer" }),
      temperature: TEMPERATUR,
      maxOutputTokens: MAKS_UTDATA_TOKENS_CV,
      maxRetries: 0,
      abortSignal: signal,
      providerOptions,
    });

    return {
      svar: resultat.output,
      inputTokens: resultat.usage.inputTokens ?? 0,
      outputTokens: resultat.usage.outputTokens ?? 0,
      ...medVersjon(resultat.response?.modelId),
    };
  });
}

// Skjemaet modellen får for ATS-forslagene, med samme felt som `atsSvar`. Strikt
// JSON-skjema krever at alle felt finnes, så `nokkelord` er `nullable`. Grensene i
// `atsSvar` sjekkes i pipelinen (AD-4), og «gjelder» og nøkkelordregelen kontrolleres der
// (AD-14, FR-17).
export const atsModellSkjema = z.object({
  forslag: z.array(
    z.object({
      type: atsType,
      gjelder: z.string(),
      nokkelord: z.string().nullable(),
      forslag: z.string(),
      hvorfor: z.string(),
    }),
  ),
});

// AD-3, del B av story 4.2: ATS-forslagene for begge adapterne, med samme kallmønster,
// temperatur og feilhåndtering som CV-forbedringene, og eget tak på utdata. Grunnlaget er
// gap-analysen etter `kontrollerKrav` i pipelinen.
export function foreslaAtsMed(
  model: LanguageModel,
  providerOptions: ProviderOptions,
  { cvTekst, annonse, gap, signal }: BrevInndata,
): Promise<LlmSvar> {
  return medSvarfeil(signal, async () => {
    const resultat = await generateText({
      model,
      instructions: ATS_INSTRUKS,
      prompt: atsBrukermelding({ cvTekst, annonse, gap }),
      output: Output.object({ schema: atsModellSkjema, name: "ats_forslag" }),
      temperature: TEMPERATUR,
      maxOutputTokens: MAKS_UTDATA_TOKENS_ATS,
      maxRetries: 0,
      abortSignal: signal,
      providerOptions,
    });

    return {
      svar: resultat.output,
      inputTokens: resultat.usage.inputTokens ?? 0,
      outputTokens: resultat.usage.outputTokens ?? 0,
      ...medVersjon(resultat.response?.modelId),
    };
  });
}
