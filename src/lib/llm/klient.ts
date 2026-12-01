import "server-only";

import type { GapGrunnlag } from "@/lib/kontrakt/gap";

import { modell, nokkel, velgLeverandor } from "./leverandor";
import { lagMistralKlient } from "./mistral";
import { lagOpenAiKlient } from "./openai";

// AD-3: porten mot språkmodellen. Svaret er rått og ikke kontrollert. Pipelinen
// validerer det mot skjemaet og kontrollerer beleggene.
export type LlmSvar = {
  svar: unknown;
  inputTokens: number;
  outputTokens: number;
  // NFR-10: modellen leverandøren faktisk svarte med (`response.modelId`), også når
  // et alias er brukt. Bare testsettskriptet bruker den. Mock-adapteren oppgir ingen.
  modellversjon?: string;
};

export type GapInndata = {
  // Den kanoniske (maskerte) CV-teksten (AD-13).
  cvTekst: string;
  annonse: string;
  // Avbryter kallet når requesten avbrytes eller tidsgrensen er nådd (AD-8).
  signal: AbortSignal;
};

// AD-5, FR-18: grunnlaget er gap-analysen etter `kontrollerKrav` i pipelinen.
export type BrevInndata = GapInndata & { gap: GapGrunnlag };

export interface LlmKlient {
  analyseGap(inndata: GapInndata): Promise<LlmSvar>;
  skrivSoknadsbrev(inndata: BrevInndata): Promise<LlmSvar>;
  // FR-16: CV-forbedringene bygger på samme grunnlag som brevet. Valgfri til del B av
  // story 4.1, så klientene i testsettskriptet (som ikke lager CV-forbedringer ennå)
  // ikke må endres. Mock-, Mistral- og OpenAI-adapteren har den alle.
  foreslaCvForbedringer?(inndata: BrevInndata): Promise<LlmSvar>;
  // FR-17: ATS-forslagene bygger på samme grunnlag. Valgfri til del B av story 4.2, av
  // samme grunn som `foreslaCvForbedringer`.
  foreslaAts?(inndata: BrevInndata): Promise<LlmSvar>;
}

type Env = Record<string, string | undefined>;

// AD-3: `LLM_LEVERANDOR` (standard mistral) og `LLM_MODELL` velger adapteren. Valget
// er det samme som i `lagStatus`. Nøkkelen leses bare her og sendes aldri videre.
export function lagEkteKlient(env: Env): LlmKlient {
  const leverandor = velgLeverandor(env);
  const lag = leverandor === "openai" ? lagOpenAiKlient : lagMistralKlient;

  return lag(nokkel(env, leverandor), modell(env, leverandor));
}
