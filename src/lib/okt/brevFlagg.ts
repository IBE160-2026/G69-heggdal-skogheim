// Søknadsbrevet for egen CV er skrudd av midlertidig (2026-12-01). Røyktesten i story 3.2
// fant to udokumenterte påstander, og SM-2 (ingen oppdiktning) går foran. Sett til `true`
// igjen når den fulle målingen og robusthetstesten er bestått. Demoeksempelet har alltid
// brevet, fordi det er et lagret svar.
export const BREV_FOR_EGEN_CV = false;

// CV-forbedringer for egen CV er skrudd av til del B av story 4.1 (prompten, adapterne og
// målingen) er bygget og bestått. Demoeksempelet har alltid CV-forbedringene, fordi det
// er et lagret svar. Flagget alene gjør ingenting: `forslagFraAdapter` i
// `src/lib/pipeline/generer.ts` avviser all egen CV med `ugyldig_inndata`, for både CV og
// ATS. Den avvisningen må fjernes for delen i del B samtidig som flagget settes til `true`.
export const CV_FOR_EGEN_CV = false;

// ATS-forslag for egen CV er skrudd av til del B av story 4.2 (prompten, adapterne og
// målingen) er bygget og bestått. Demoeksempelet har alltid ATS-forslagene, fordi det er
// et lagret svar. Som for CV-forbedringene gjør flagget alene ingenting: pipelinen avviser
// all egen CV (se over).
export const ATS_FOR_EGEN_CV = false;
