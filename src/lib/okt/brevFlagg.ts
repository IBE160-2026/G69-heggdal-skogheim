// Flaggene for egen CV (søknadsbrevet, CV-forbedringer og ATS-forslag). De står i
// `lib/kontrakt`, fordi pipelinen også leser dem (sperren per del) og ikke får importere
// `lib/okt` (AD-2). Fanene leser dem herfra.
export { ATS_FOR_EGEN_CV, BREV_FOR_EGEN_CV, CV_FOR_EGEN_CV } from "@/lib/kontrakt/egenCvFlagg";
