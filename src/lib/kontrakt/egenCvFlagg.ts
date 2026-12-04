// FR-14, FR-16, FR-17: flaggene for delene med egen CV. De står her og ikke i `lib/okt`,
// fordi både pipelinen (sperren per del i `src/lib/pipeline/generer.ts`) og fanene leser
// dem, og pipelinen ikke får importere `lib/okt` (AD-2). `lib/okt/brevFlagg.ts` eksporterer
// dem videre til fanene. Demoeksempelet har alltid alle delene, fordi de er lagrede svar.

// Søknadsbrevet for egen CV er av i v1 (correct-course 2026-12-01). SM-2 (ingen
// oppdiktning) ble ikke oppfylt i story 3.2 etter tre målte versjoner av prompten. Sett til
// `true` bare når story 5.4 er bestått (en sterkere modell eller et kontrollkall som
// fjerner påstandene). Når flagget er av, avviser pipelinen egen CV med `ugyldig_inndata`
// før rate-limit, og fanen er skjult. Bare det lokale testsettet kan overstyre sperren
// (`--del brev`). Sperren på serveren kom etter retroen for epic 3 og 4 (F1).
export const BREV_FOR_EGEN_CV = false;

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
