// FR-16, FR-17: flaggene for forslagsdelene med egen CV. De står her og ikke i `lib/okt`,
// fordi både pipelinen (sperren per del i `src/lib/pipeline/generer.ts`) og fanene leser
// dem, og pipelinen ikke får importere `lib/okt` (AD-2). `lib/okt/brevFlagg.ts` eksporterer
// dem videre til fanene. Demoeksempelet har alltid forslagene, fordi de er lagrede svar.

// CV-forbedringer for egen CV. Settes til `true` bare når målingen i del B av story 4.1
// er bestått (kriteriet B i spec-en). Når flagget er av, avviser pipelinen egen CV med
// `ugyldig_inndata` før rate-limit, og fanen er skjult.
export const CV_FOR_EGEN_CV = false;

// ATS-forslag for egen CV. Settes til `true` bare når målingen i del B av story 4.2 er
// bestått. Når flagget er av, avviser pipelinen egen CV med `ugyldig_inndata` før
// rate-limit, og fanen er skjult. Bare det lokale testsettet kan overstyre sperren
// (`--del ats`), for å måle før flagget slås på.
export const ATS_FOR_EGEN_CV = false;
