import "server-only";

import atsSvar from "./demo-svar/ats.json";
import brevSvar from "./demo-svar/brev.json";
import cvSvar from "./demo-svar/cv.json";
import gapSvar from "./demo-svar/gap.json";
import type { LlmKlient } from "./klient";

// AD-3: mock-adapteren gir demosvarene i det rå svarformatet. Pipelinen bruker den
// bare når `erDemoeksempel` er sann.
export const mockKlient: LlmKlient = {
  async analyseGap() {
    return { svar: structuredClone(gapSvar), inputTokens: 0, outputTokens: 0 };
  },
  async skrivSoknadsbrev() {
    return { svar: structuredClone(brevSvar), inputTokens: 0, outputTokens: 0 };
  },
  async foreslaCvForbedringer() {
    return { svar: structuredClone(cvSvar), inputTokens: 0, outputTokens: 0 };
  },
  async foreslaAts() {
    return { svar: structuredClone(atsSvar), inputTokens: 0, outputTokens: 0 };
  },
};
