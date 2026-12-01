// Søknadsbrevet for egen CV er av i v1 (correct-course 2026-12-01). SM-2 (ingen
// oppdiktning) ble ikke oppfylt i story 3.2 etter tre målte versjoner av prompten. Sett til
// `true` bare når story 5.4 er bestått (en sterkere modell eller et kontrollkall som
// fjerner påstandene). Demoeksempelet har alltid brevet, fordi det er et lagret svar.
export const BREV_FOR_EGEN_CV = false;

// CV-forbedringer og ATS-forslag for egen CV. Flaggene står i `lib/kontrakt`, fordi
// pipelinen også leser dem (sperren per del) og ikke får importere `lib/okt` (AD-2).
// Fanene leser dem herfra, som brevflagget.
export { ATS_FOR_EGEN_CV, CV_FOR_EGEN_CV } from "@/lib/kontrakt/egenCvFlagg";
