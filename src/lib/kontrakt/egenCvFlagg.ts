// FR-16, FR-17: flaggene for forslagsdelene med egen CV. De står her og ikke i `lib/okt`,
// fordi både pipelinen (sperren per del i `src/lib/pipeline/generer.ts`) og fanene leser
// dem, og pipelinen ikke får importere `lib/okt` (AD-2). `lib/okt/brevFlagg.ts` eksporterer
// dem videre til fanene. Demoeksempelet har alltid forslagene, fordi de er lagrede svar.

// CV-forbedringer for egen CV er av i v1 (correct-course 2026-12-02). Kriteriet B i spec-en
// ble ikke bestått i story 4.1 del B etter to målte versjoner av prompten. Settes til `true`
// bare etter en ny beslutning og en måling som består det samme kriteriet. Når flagget er
// av, avviser pipelinen egen CV med `ugyldig_inndata` før rate-limit, og fanen er skjult.
export const CV_FOR_EGEN_CV = false;

// ATS-forslag for egen CV er av i v1 (correct-course 2026-12-03). Kriteriet i kjøreboka ble
// ikke bestått i story 4.2 del B. Settes til `true` bare etter en ny beslutning og en måling
// som består det samme kriteriet. Når flagget er av, avviser pipelinen egen CV med
// `ugyldig_inndata` før rate-limit, og fanen er skjult. Bare det lokale testsettet kan
// overstyre sperren (`--del ats`).
export const ATS_FOR_EGEN_CV = false;
