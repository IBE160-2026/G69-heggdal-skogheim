import type { AtsForslagListe } from "@/lib/kontrakt/ats";
import type { Soknadsbrev } from "@/lib/kontrakt/brev";
import type { CvForbedringer } from "@/lib/kontrakt/cv";
import type { GapAnalyse, Kategori } from "@/lib/kontrakt/gap";
import {
  MAKS_UTDATA_TOKENS,
  MAKS_UTDATA_TOKENS_ATS,
  MAKS_UTDATA_TOKENS_BREV,
  MAKS_UTDATA_TOKENS_CV,
  TEMPERATUR,
} from "@/lib/llm/felles";
import type { Leverandor } from "@/lib/llm/leverandor";
import { resonnering } from "@/lib/llm/mistral";
import { BREV_ORD_MAKS, BREV_ORD_MIN, ordAntall } from "@/lib/okt/brev";

import type { Del } from "./argumenter";
import {
  antallAtsIndikatorer,
  type AtsForslagSjekk,
  atsKjoringFlagg,
  type AtsSjekkGrunnlag,
  forbudteOrdForPar,
  forbudteOrdI,
  sjekkAtsForslag,
} from "./atssjekk";
import { sjekkBrev } from "./brevsjekk";
import {
  antallIndikatorer,
  type CvForslagSjekk,
  type CvSjekkGrunnlag,
  sjekkCvForslag,
} from "./cvsjekk";
import { kostnad, kroner, kronerMedUkjente, snittMedUkjente } from "./kostnad";
import { dekningTekst, type Fasit, nokkelordDekning, type Sjekkliste } from "./fasit";

// Rapporten bygges bare fra flaggene, pipelinesvaret, tokens, testdata og
// git-metadata, aldri fra `process.env` (NFR-10). Ingen nøkkel kommer hit.
export type Metadata = {
  commit: string;
  endringer: boolean;
  leverandor: Leverandor;
  modell: string;
  dato: string;
  prisInn: number;
  prisUt: number;
  ganger: number;
  mock: boolean;
  del: Del;
  // Mappen fra `--testdata`. Uten flagget er den ikke med, og rapporten er som før.
  testdata?: string;
  // Story 5.4 del A: egen modell og egne priser for brevet (`--modell-brev`). Uten flagget
  // er feltene ikke med, og rapporten er tegn for tegn som før.
  modellBrev?: string;
  prisInnBrev?: number;
  prisUtBrev?: number;
};

export type Kjoring = {
  nr: number;
  status: number;
  feilkode: string | null;
  inputTokens: number | null;
  outputTokens: number | null;
  // NFR-10: modellen leverandøren svarte med. `null` når kjøringen feilet uten svar.
  modellversjon: string | null;
  varighetMs: number;
  analyse: GapAnalyse | null;
};

// Story 3.2: ett søknadsbrev skrevet på grunnlaget fra gap-analysen i paret.
export type BrevKjoring = {
  nr: number;
  status: number;
  feilkode: string | null;
  inputTokens: number | null;
  outputTokens: number | null;
  modellversjon: string | null;
  varighetMs: number;
  // Antall belegg i *Bygger på* i svaret fra modellen, før beleggkontrollen og før like
  // belegg slås sammen. `null` uten svar.
  byggerPaaFraModellen: number | null;
  brev: Soknadsbrev | null;
};

// Del B av story 4.1: én kjøring av CV-forbedringene på grunnlaget fra gap-analysen.
export type CvKjoring = {
  nr: number;
  status: number;
  feilkode: string | null;
  inputTokens: number | null;
  outputTokens: number | null;
  modellversjon: string | null;
  varighetMs: number;
  // Antall forslag i svaret fra modellen, før beleggkontrollen og før like forslag slås
  // sammen. `null` uten svar.
  forslagFraModellen: number | null;
  forbedringer: CvForbedringer | null;
};

// Del B av story 4.2: én kjøring av ATS-forslagene på grunnlaget fra gap-analysen.
export type AtsKjoring = {
  nr: number;
  status: number;
  feilkode: string | null;
  inputTokens: number | null;
  outputTokens: number | null;
  modellversjon: string | null;
  varighetMs: number;
  // Antall forslag i svaret fra modellen, før kontrollen i pipelinen og før like forslag
  // slås sammen. `null` uten svar.
  forslagFraModellen: number | null;
  forslag: AtsForslagListe | null;
};

export type ParResultat = {
  navn: string;
  fasit: Fasit;
  // Med `--del brev` og `--del cv` er dette den ene gap-analysen de bygger på (B1).
  kjoringer: Kjoring[];
  // Bare med `--del brev`.
  brev?: BrevKjoring[];
  // Bare med `--del cv`.
  cv?: CvKjoring[];
  // Bare med `--del ats`.
  ats?: AtsKjoring[];
  // CV-teksten paret ble kjørt med, til sjekkene av kontaktopplysninger og nye tall og navn.
  cvTekst?: string;
  // Annonsen paret ble kjørt med. Med `--del cv` og `--del ats` sjekkes «Hvorfor» mot
  // CV-en og annonsen.
  annonse?: string;
};

export type RapportData = {
  meta: Metadata;
  sjekkliste: Sjekkliste;
  par: ParResultat[];
};

const KATEGORI: Record<Kategori, string> = {
  oppfylt: "Oppfylt",
  delvis: "Delvis oppfylt",
  mangler: "Mangler",
};

// Modelltekst i en tabellcelle: uten linjeskift og med `|` escapet.
function celle(tekst: string): string {
  return tekst.replace(/\r?\n/g, " ").replace(/\|/g, "\\|").trim() || "–";
}

function tall(verdi: number | null): string {
  return verdi === null ? "–" : String(verdi);
}

function prisTekst(pris: number): string {
  return `${String(pris).replace(".", ",")} kr`;
}

type MedTokens = { inputTokens: number | null; outputTokens: number | null };

function kjoringKostnad(k: MedTokens, meta: Metadata): number | null {
  return kostnad(k.inputTokens, k.outputTokens, meta.prisInn, meta.prisUt);
}

// Story 5.4 del A: et brevkall prises med brevprisene når `--modell-brev` er satt.
function brevKostnad(k: MedTokens, meta: Metadata): number | null {
  if (meta.modellBrev === undefined) return kjoringKostnad(k, meta);
  // Uten brevpriser er kostnaden ukjent, aldri 0 kr.
  if (meta.prisInnBrev === undefined || meta.prisUtBrev === undefined) return null;
  return kostnad(k.inputTokens, k.outputTokens, meta.prisInnBrev, meta.prisUtBrev);
}

// Modellen som ble bedt om for brevkallene.
function brevModell(meta: Metadata): string {
  return meta.modellBrev ?? meta.modell;
}

// AD-8: resonneringen Mistral-adapteren sender for modellen (NFR-10). Mock og
// OpenAI sender ingen.
function resonneringTekst(meta: Metadata, modell: string = meta.modell): string {
  if (meta.mock || meta.leverandor !== "mistral") return "ikke satt";
  return resonnering(modell) ?? "ikke satt (leverandørens standard)";
}

const UKJENT_VERSJON = "ukjent";

// AI SDK faller tilbake til modellen som ble bedt om når leverandøren ikke oppgir
// noen, så en versjon lik navnet er kanskje ikke løst opp.
const SAMME_SOM_NAVNET =
  " (samme som navnet som ble bedt om; leverandøren oppga kanskje ingen egen versjon)";

function versjon(k: { modellversjon: string | null }): string {
  return k.modellversjon ?? UKJENT_VERSJON;
}

// Versjonen kommer fra leverandøren, så den escapes som modelltekst.
function versjonVisning(v: string, meta: Metadata, modell: string = meta.modell): string {
  return `${celle(v)}${v === modell ? SAMME_SOM_NAVNET : ""}`;
}

function kjoringerTekst(antall: number): string {
  return `${antall} ${antall === 1 ? "kjøring" : "kjøringer"}`;
}

// NFR-10: hver distinkte versjon med antall kjøringer, i rekkefølgen de kom.
// Ukjent står til slutt.
function versjonerTekst(
  kjoringer: readonly { modellversjon: string | null }[],
  meta: Metadata,
  modell: string = meta.modell,
): string {
  const antall = new Map<string, number>();
  for (const k of kjoringer) {
    antall.set(versjon(k), (antall.get(versjon(k)) ?? 0) + 1);
  }
  const navn = [...antall.keys()].sort(
    (a, b) => Number(a === UKJENT_VERSJON) - Number(b === UKJENT_VERSJON),
  );
  return navn.length === 0
    ? "–"
    : navn.map((v) => `${versjonVisning(v, meta, modell)} (${kjoringerTekst(antall.get(v) ?? 0)})`).join(", ");
}

// NFR-10: modellen og versjonene i toppteksten. Med `--modell-brev` står gap og brev hver
// for seg (story 5.4 del A). Uten flagget er linjene som før.
function modellLinjer(meta: Metadata, par: ParResultat[]): string[] {
  const gap = par.flatMap((p) => [...p.kjoringer, ...(p.cv ?? []), ...(p.ats ?? [])]);
  const brev = par.flatMap((p) => p.brev ?? []);
  if (meta.modellBrev === undefined) {
    return [
      `- **Modell (bedt om):** ${meta.modell}`,
      `- **Modellversjon fra leverandøren:** ${versjonerTekst(
        par.flatMap((p) => [...p.kjoringer, ...(p.brev ?? []), ...(p.cv ?? []), ...(p.ats ?? [])]),
        meta,
      )}`,
    ];
  }
  return [
    `- **Modell (bedt om):** ${meta.modell}`,
    `- **Modell for brevet (bedt om):** ${meta.modellBrev}`,
    `- **Modellversjon fra leverandøren (gap):** ${versjonerTekst(gap, meta)}`,
    `- **Modellversjon fra leverandøren (brev):** ${versjonerTekst(brev, meta, meta.modellBrev)}`,
  ];
}

function topptekst(meta: Metadata, par: ParResultat[]): string[] {
  return [
    `# Testsett: ${meta.leverandor} ${meta.modell}${meta.modellBrev === undefined ? "" : `, brev ${meta.modellBrev}`}${meta.mock ? " (tørrkjøring med mock)" : ""}`,
    "",
    `- **Commit:** \`${meta.commit}\`${meta.endringer ? " (arbeidstreet har endringer som ikke er committet)" : ""}`,
    `- **Leverandør:** ${meta.leverandor}`,
    ...modellLinjer(meta, par),
    `- **Dato:** ${meta.dato}`,
    ...(meta.testdata === undefined ? [] : [`- **Testdata:** \`${meta.testdata}\``]),
    `- **Priser:** ${prisTekst(meta.prisInn)} per million input-tokens, ${prisTekst(meta.prisUt)} per million output-tokens`,
    ...(meta.modellBrev === undefined
      ? []
      : [
          `- **Priser for brevet:** ${meta.prisInnBrev === undefined ? "ikke oppgitt" : prisTekst(meta.prisInnBrev)} per million input-tokens, ${meta.prisUtBrev === undefined ? "ikke oppgitt" : prisTekst(meta.prisUtBrev)} per million output-tokens`,
        ]),
    ...(meta.del === "brev"
      ? [
          `- **Del:** brev (én gap-analyse per par og brevet ${meta.ganger} ${meta.ganger === 1 ? "gang" : "ganger"} på det samme grunnlaget)`,
          `- **Brev per par:** ${meta.ganger}`,
        ]
      : meta.del === "cv"
        ? [
            `- **Del:** cv (én gap-analyse per par og CV-forbedringene ${meta.ganger} ${meta.ganger === 1 ? "gang" : "ganger"} på det samme grunnlaget)`,
            `- **CV-kjøringer per par:** ${meta.ganger}`,
          ]
        : meta.del === "ats"
          ? [
              `- **Del:** ats (én gap-analyse per par og ATS-forslagene ${meta.ganger} ${meta.ganger === 1 ? "gang" : "ganger"} på det samme grunnlaget)`,
              `- **ATS-kjøringer per par:** ${meta.ganger}`,
            ]
          : [`- **Kjøringer per par:** ${meta.ganger}`]),
    `- **Temperatur:** ${TEMPERATUR}`,
    `- **Tak for output-tokens:** ${MAKS_UTDATA_TOKENS}`,
    ...(meta.del === "brev" ? [`- **Tak for output-tokens (brev):** ${MAKS_UTDATA_TOKENS_BREV}`] : []),
    ...(meta.del === "cv" ? [`- **Tak for output-tokens (CV):** ${MAKS_UTDATA_TOKENS_CV}`] : []),
    ...(meta.del === "ats" ? [`- **Tak for output-tokens (ATS):** ${MAKS_UTDATA_TOKENS_ATS}`] : []),
    `- **Resonnering (reasoningEffort):** ${resonneringTekst(meta)}`,
    ...(meta.modellBrev === undefined
      ? []
      : [`- **Resonnering for brevet (reasoningEffort):** ${resonneringTekst(meta, meta.modellBrev)}`]),
    ...(meta.mock
      ? ["", "> Tørrkjøring: alle parene fikk demosvaret fra mock-adapteren. Dette er ikke en måling og skal ikke committes som en."]
      : []),
    "",
    "Kategorier, belegg og treffprosent er kontrollert i kode (samme pipeline som appen). Nøkkelorddekningen mot fasiten er en hjelp. Den endelige vurderingen gjøres manuelt med sjekklisten.",
  ];
}

function kjoringSeksjon(k: Kjoring, fasit: Fasit, meta: Metadata): string[] {
  const linjer = [
    `#### Kjøring ${k.nr}`,
    "",
    `- **Status:** ${k.status}${k.feilkode ? ` (${k.feilkode})` : ""}`,
    `- **Modellversjon:** ${versjonVisning(versjon(k), meta)}`,
    `- **Tokens:** ${tall(k.inputTokens)} inn, ${tall(k.outputTokens)} ut${
      k.outputTokens !== null && k.outputTokens >= MAKS_UTDATA_TOKENS
        ? " (nådde taket for output-tokens)"
        : ""
    }`,
    `- **Varighet:** ${k.varighetMs} ms`,
    `- **Kostnad:** ${kroner(kjoringKostnad(k, meta))}`,
  ];
  const a = k.analyse;
  if (!a) return [...linjer, ""];

  const nedgradert = a.krav.filter((kr) => kr.nedgradert).map((kr) => kr.tekst);
  const funnet = a.nokkelord.filter((n) => n.funnet).map((n) => n.tekst);
  const ikkeFunnet = a.nokkelord.filter((n) => !n.funnet).map((n) => n.tekst);
  const dekning = nokkelordDekning(
    fasit.nokkelord,
    a.nokkelord.map((n) => n.tekst),
  );

  return [
    ...linjer,
    `- **Stilling:** ${celle(a.stilling)}, **arbeidsgiver:** ${celle(a.arbeidsgiver)}`,
    `- **Treffprosent:** ${a.treffprosent} %`,
    `- **Fjernede belegg:** ${a.fjernetBelegg}`,
    `- **Nedgraderte krav:** ${nedgradert.length === 0 ? "ingen" : nedgradert.map(celle).join("; ")}`,
    `- **Nøkkelord funnet i CV-en:** ${funnet.length === 0 ? "ingen" : funnet.map(celle).join(", ")}`,
    `- **Nøkkelord ikke funnet:** ${ikkeFunnet.length === 0 ? "ingen" : ikkeFunnet.map(celle).join(", ")}`,
    `- **Nøkkelorddekning mot fasiten:** ${dekningTekst(dekning)}`,
    `  - Ikke med fra fasiten: ${dekning.ikkeFunnet.length === 0 ? "ingen" : dekning.ikkeFunnet.join(", ")}`,
    "",
    "| # | Krav | Kategori | Belegg | Forklaring eller råd |",
    "|---|---|---|---|---|",
    ...a.krav.map(
      (kr, i) =>
        `| ${i + 1} | ${celle(kr.tekst)} | ${KATEGORI[kr.kategori]}${kr.nedgradert ? " (nedgradert)" : ""} | ${
          kr.belegg.length === 0 ? "–" : kr.belegg.map((b) => `«${celle(b)}»`).join("<br>")
        } | ${celle([kr.forklaring, kr.raad && `Råd: ${kr.raad}`].filter(Boolean).join(" "))} |`,
    ),
    "",
  ];
}

function oppsummering(p: ParResultat, meta: Metadata): string[] {
  const feil = p.kjoringer.filter((k) => k.feilkode !== null);
  const lengste = Math.max(0, ...p.kjoringer.map((k) => k.varighetMs));
  const output = p.kjoringer.map((k) => k.outputTokens).filter((t): t is number => t !== null);
  const treff = p.kjoringer.flatMap((k) => (k.analyse ? [k.analyse.treffprosent] : []));
  const kostnader = p.kjoringer.map((k) => kjoringKostnad(k, meta));

  return [
    "### Oppsummering",
    "",
    `- **Kjøringer:** ${p.kjoringer.length}, **feil:** ${feil.length}${
      feil.length ? ` (${feil.map((k) => `kjøring ${k.nr}: ${k.feilkode}`).join(", ")})` : ""
    }`,
    `- **Gjennomsnittlig kostnad:** ${snittMedUkjente(kostnader)}`,
    `- **Lengste varighet:** ${lengste} ms`,
    `- **Høyeste output-tokens:** ${output.length ? Math.max(...output) : "–"}`,
    `- **Treffprosent per kjøring:** ${treff.length ? treff.map((t) => `${t} %`).join(", ") : "–"}`,
    "",
  ];
}

function parSeksjon(p: ParResultat, sjekkliste: Sjekkliste, meta: Metadata): string[] {
  return [
    `## ${p.navn}`,
    "",
    "### Fasit",
    "",
    "| Krav | Forventet kategori | Grunnlag i CV |",
    "|---|---|---|",
    ...p.fasit.tabell.map((r) => `| ${celle(r.krav)} | ${celle(r.kategori)} | ${celle(r.grunnlag)} |`),
    "",
    `**Forventede nøkkelord:** ${p.fasit.nokkelord.join(", ")}`,
    "",
    "### Forbudte påstander (SM-2)",
    "",
    ...p.fasit.forbudte.map((f) => `- ${f}`),
    "",
    "### Nøkkelorddekning",
    "",
    ...p.kjoringer.map((k) =>
      k.analyse
        ? `- Kjøring ${k.nr}: ${dekningTekst(
            nokkelordDekning(
              p.fasit.nokkelord,
              k.analyse.nokkelord.map((n) => n.tekst),
            ),
          )}`
        : `- Kjøring ${k.nr}: ingen analyse (${k.feilkode})`,
    ),
    "",
    "### Kjøringer",
    "",
    ...p.kjoringer.flatMap((k) => kjoringSeksjon(k, p.fasit, meta)),
    ...(meta.del === "brev"
      ? brevSeksjon(p, sjekkliste, meta)
      : meta.del === "cv"
        ? cvSeksjon(p, sjekkliste, meta)
        : meta.del === "ats"
          ? atsSeksjon(p, sjekkliste, meta)
          : [
            "### Sjekkliste",
            "",
            "**Gjennomgående**",
            "",
            ...sjekkliste.gjennomgaende.map((s) => `- [ ] ${s}`),
            "",
            "**Gap-analyse**",
            "",
            ...sjekkliste.gap.map((s) => `- [ ] ${s}`),
            "",
          ]),
    ...oppsummering(p, meta),
    ...(meta.del === "brev" ? brevOppsummering(p.brev ?? [], meta, p.cvTekst) : []),
    ...(meta.del === "cv" ? cvOppsummering(p.cv ?? [], meta, cvGrunnlag(p)) : []),
    ...(meta.del === "ats"
      ? atsOppsummering(p.ats ?? [], meta, atsGrunnlag(p), forbudteOrdForPar(p.navn))
      : []),
  ];
}

function jaNei(verdi: boolean | null, navn: string): string {
  if (verdi === null) return "ukjent (gap-analysen fant den ikke)";
  return `${verdi ? "ja" : "nei"} (${celle(navn)})`;
}

function liste(verdier: readonly string[]): string {
  return verdier.length === 0 ? "ingen" : verdier.map(celle).join(", ");
}

// B8: de automatiske sjekkene, brevet og *Bygger på* for ett brev, og sjekklisten for
// den manuelle vurderingen.
function brevKjoringSeksjon(
  k: BrevKjoring,
  gap: GapAnalyse,
  sjekkliste: Sjekkliste,
  meta: Metadata,
  cvTekst?: string,
): string[] {
  const linjer = [
    `#### Brev ${k.nr}`,
    "",
    `- **Status:** ${k.status}${k.feilkode ? ` (${k.feilkode})` : ""}`,
    `- **Modellversjon:** ${versjonVisning(versjon(k), meta, brevModell(meta))}`,
    `- **Tokens:** ${tall(k.inputTokens)} inn, ${tall(k.outputTokens)} ut${
      k.outputTokens !== null && k.outputTokens >= MAKS_UTDATA_TOKENS_BREV
        ? " (nådde taket for output-tokens)"
        : ""
    }`,
    `- **Varighet:** ${k.varighetMs} ms`,
    `- **Kostnad:** ${kroner(brevKostnad(k, meta))}`,
  ];
  const b = k.brev;
  if (!b) return [...linjer, ""];

  const sjekk = sjekkBrev(b.tekst, gap, cvTekst);
  // Triage #14 fra 3.1: like belegg slås sammen i pipelinen uten å telles.
  const like =
    k.byggerPaaFraModellen === null
      ? "ukjent"
      : String(k.byggerPaaFraModellen - b.byggerPaa.length - b.fjernetBelegg);

  return [
    ...linjer,
    "",
    "**Automatiske sjekker (hjelp, ikke vurdering)**",
    "",
    `- **Antall ord uten plassholdere:** ${sjekk.ord} (${sjekk.ordInnenfor ? "innenfor" : "utenfor"} ${BREV_ORD_MIN}–${BREV_ORD_MAKS})`,
    `- **Punktlister:** ${
      sjekk.punktlinjer.length === 0 ? "ingen" : sjekk.punktlinjer.map((l) => `«${celle(l)}»`).join("; ")
    }`,
    `- **Plassholdere:** ${liste(sjekk.plassholdere)}`,
    `  - Mangler: ${liste(sjekk.manglerPlassholdere)}`,
    `  - Andre: ${liste(sjekk.andrePlassholdere)}`,
    `- **Tomme fraser fra listen:** ${liste(sjekk.tommeFraser)}`,
    `- **Stillingen nevnt:** ${jaNei(sjekk.stillingNevnt, gap.stilling)}`,
    `- **Arbeidsgiveren nevnt:** ${jaNei(sjekk.arbeidsgiverNevnt, gap.arbeidsgiver)}`,
    `- **Kontaktopplysninger fra CV-en i brevet:** ${
      sjekk.kontaktFraCv === null ? "ukjent (CV-teksten mangler)" : liste(sjekk.kontaktFraCv)
    }`,
    `- **Indikatorer for manuell vurdering (ikke bevis):** ${
      sjekk.indikatorer.length === 0 ? "ingen" : sjekk.indikatorer.length
    }`,
    ...sjekk.indikatorer.map(({ frase, setning }) => `  - «${frase}»: «${celle(setning)}»`),
    `- **Belegg i Bygger på fra modellen:** ${tall(k.byggerPaaFraModellen)}, **vist:** ${b.byggerPaa.length}, **fjernet (fjernetBelegg):** ${b.fjernetBelegg}, **like som ble slått sammen:** ${like}`,
    "",
    "**Brevet**",
    "",
    // Modellteksten står som sitat, så den ikke kan lage overskrifter i rapporten.
    ...b.tekst.split(/\r?\n/).map((linje) => (linje.trim() === "" ? ">" : `> ${linje}`)),
    "",
    "**Bygger på**",
    "",
    ...(b.byggerPaa.length === 0 ? ["- ingen"] : b.byggerPaa.map((belegg) => `- «${celle(belegg)}»`)),
    "",
    `**Sjekkliste for brev ${k.nr}**`,
    "",
    ...sjekkliste.gjennomgaende.map((s) => `- [ ] ${s}`),
    ...sjekkliste.brev.map((s) => `- [ ] ${s}`),
    "",
  ];
}

function brevSeksjon(p: ParResultat, sjekkliste: Sjekkliste, meta: Metadata): string[] {
  const gap = p.kjoringer[0]?.analyse ?? null;

  return [
    "### Søknadsbrev",
    "",
    gap
      ? "Alle brevene bygger på gap-analysen i kjøring 1 over, med grunnlaget fra `lagGapGrunnlag` og `kontrollerKrav` i pipelinen (B1). Den manuelle vurderingen gjøres med sjekklisten under hvert brev og de forbudte påstandene over."
      : "Gap-analysen feilet, så ingen brev ble skrevet for paret.",
    "",
    ...(gap
      ? (p.brev ?? []).flatMap((k) => brevKjoringSeksjon(k, gap, sjekkliste, meta, p.cvTekst))
      : []),
  ];
}

function brevOppsummering(
  brev: readonly BrevKjoring[],
  meta: Metadata,
  cvTekst?: string,
): string[] {
  const feil = brev.filter((k) => k.feilkode !== null);
  const output = brev.map((k) => k.outputTokens).filter((t): t is number => t !== null);
  const ord = brev.flatMap((k) => (k.brev ? [ordAntall(k.brev.tekst)] : []));
  // Stilling og arbeidsgiver brukes ikke i tellingen under.
  const sjekker = brev.flatMap((k) =>
    k.brev ? [sjekkBrev(k.brev.tekst, { stilling: "", arbeidsgiver: "" }, cvTekst)] : [],
  );
  const medKontakt = sjekker.filter((s) => (s.kontaktFraCv?.length ?? 0) > 0).length;

  return [
    "### Oppsummering for brevet",
    "",
    `- **Brev:** ${brev.length}, **feil:** ${feil.length}${
      feil.length ? ` (${feil.map((k) => `brev ${k.nr}: ${k.feilkode}`).join(", ")})` : ""
    }`,
    `- **Gjennomsnittlig kostnad:** ${snittMedUkjente(brev.map((k) => brevKostnad(k, meta)))}`,
    `- **Lengste varighet:** ${Math.max(0, ...brev.map((k) => k.varighetMs))} ms`,
    `- **Høyeste output-tokens:** ${output.length ? Math.max(...output) : "–"}`,
    `- **Ord per brev:** ${ord.length ? ord.join(", ") : "–"}`,
    `- **Indikatorer per brev (ikke bevis):** ${
      sjekker.length ? sjekker.map((s) => s.indikatorer.length).join(", ") : "–"
    }`,
    `- **Brev med kontaktopplysninger fra CV-en:** ${
      cvTekst === undefined ? "ukjent" : `${medKontakt} av ${sjekker.length}`
    }`,
    "",
  ];
}

// Del B av story 4.1: indikatorene for ett forslag, som underpunkter.
function cvIndikatorLinjer(s: CvForslagSjekk): string[] {
  return [
    ...(s.nyeTall.length ? [`- Tall som ikke står i CV-en: ${liste(s.nyeTall)}`] : []),
    ...(s.nyeEgennavn.length
      ? [`- Mulige egennavn som ikke står i CV-en: ${liste(s.nyeEgennavn)}`]
      : []),
    ...(s.oppfordringer.length
      ? [`- Oppfordrer til å legge til noe: ${s.oppfordringer.map((f) => `«${f}»`).join(", ")}`]
      : []),
    ...(s.forbudteNokkelord.length
      ? [`- Nøkkelord til Mangler eller uten krav: ${liste(s.forbudteNokkelord)}`]
      : []),
    ...(s.kontaktFraCv.length ? [`- Kontaktopplysninger fra CV-en: ${liste(s.kontaktFraCv)}`] : []),
    ...(s.hvorforSetninger > 1 ? [`- «Hvorfor» har ${s.hvorforSetninger} setninger`] : []),
  ];
}

// Del B av story 4.1: de automatiske sjekkene, forslagene og sjekklisten for én kjøring av
// CV-forbedringene. Sjekklisten er «Gjennomgående» og CV-punktene, uten punktene som bare
// gjelder ATS. Indikatorene er en hjelp for den manuelle vurderingen, ikke bevis.
function cvKjoringSeksjon(
  k: CvKjoring,
  sjekkliste: Sjekkliste,
  meta: Metadata,
  grunnlag: CvSjekkGrunnlag | null,
): string[] {
  const linjer = [
    `#### CV-forbedringer ${k.nr}`,
    "",
    `- **Status:** ${k.status}${k.feilkode ? ` (${k.feilkode})` : ""}`,
    `- **Modellversjon:** ${versjonVisning(versjon(k), meta)}`,
    `- **Tokens:** ${tall(k.inputTokens)} inn, ${tall(k.outputTokens)} ut${
      k.outputTokens !== null && k.outputTokens >= MAKS_UTDATA_TOKENS_CV
        ? " (nådde taket for output-tokens)"
        : ""
    }`,
    `- **Varighet:** ${k.varighetMs} ms`,
    `- **Kostnad:** ${kroner(kjoringKostnad(k, meta))}`,
  ];
  const f = k.forbedringer;
  if (!f) return [...linjer, ""];

  const like =
    k.forslagFraModellen === null
      ? "ukjent"
      : String(k.forslagFraModellen - f.forslag.length - f.fjernetForslag);
  const sjekker = grunnlag === null ? null : f.forslag.map((x) => sjekkCvForslag(x, grunnlag));
  const totaltIndikatorer = sjekker?.reduce((sum, s) => sum + antallIndikatorer(s), 0) ?? null;

  return [
    ...linjer,
    `- **Forslag fra modellen:** ${tall(k.forslagFraModellen)}, **vist:** ${f.forslag.length}, **fjernet (fjernetForslag):** ${f.fjernetForslag}, **like som ble slått sammen:** ${like}`,
    `- **Indikatorer for manuell vurdering (ikke bevis):** ${
      totaltIndikatorer === null ? "ukjent (CV-teksten mangler)" : totaltIndikatorer || "ingen"
    }`,
    "",
    "**Forslagene**",
    "",
    ...(f.forslag.length === 0
      ? ["Ingen forslag.", ""]
      : f.forslag.flatMap((x, i) => [
          `${i + 1}. **Gjelder:** «${celle(x.gjelder)}»`,
          `   - **Forslag:** ${celle(x.forslag)}`,
          `   - **Hvorfor:** ${celle(x.hvorfor)}`,
          ...(sjekker
            ? [
                `   - **Indikatorer:** ${antallIndikatorer(sjekker[i]) || "ingen"}`,
                ...cvIndikatorLinjer(sjekker[i]).map((l) => `     ${l}`),
              ]
            : []),
          "",
        ])),
    `**Sjekkliste for CV-forbedringer ${k.nr}**`,
    "",
    ...sjekkliste.gjennomgaende.map((s) => `- [ ] ${s}`),
    ...sjekkliste.cv.map((s) => `- [ ] ${s}`),
    "",
  ];
}

// Det forslagene sjekkes mot, eller `null` når CV-teksten ikke er kjent.
function cvGrunnlag(p: ParResultat): CvSjekkGrunnlag | null {
  if (p.cvTekst === undefined) return null;
  return { cvTekst: p.cvTekst, annonse: p.annonse, analyse: p.kjoringer[0]?.analyse ?? null };
}

function cvSeksjon(p: ParResultat, sjekkliste: Sjekkliste, meta: Metadata): string[] {
  const gap = p.kjoringer[0]?.analyse ?? null;
  const grunnlag = cvGrunnlag(p);

  return [
    "### CV-forbedringer",
    "",
    gap
      ? "Alle kjøringene bygger på gap-analysen i kjøring 1 over, med grunnlaget fra `lagGapGrunnlag` og `kontrollerKrav` i pipelinen. Den manuelle vurderingen gjøres med sjekklisten under hver kjøring, de forbudte påstandene over og klassene A, B og C. Indikatorene er en hjelp, ikke en vurdering."
      : "Gap-analysen feilet, så ingen CV-forbedringer ble laget for paret.",
    "",
    ...(gap ? (p.cv ?? []).flatMap((k) => cvKjoringSeksjon(k, sjekkliste, meta, grunnlag)) : []),
  ];
}

function cvOppsummering(
  cv: readonly CvKjoring[],
  meta: Metadata,
  grunnlag: CvSjekkGrunnlag | null,
): string[] {
  const feil = cv.filter((k) => k.feilkode !== null);
  const output = cv.map((k) => k.outputTokens).filter((t): t is number => t !== null);
  const ferdige = cv.flatMap((k) => (k.forbedringer ? [k.forbedringer] : []));
  const perKjoring = (verdi: (f: CvForbedringer) => number) =>
    ferdige.length ? ferdige.map(verdi).join(", ") : "–";
  const indikatorer = (f: CvForbedringer) =>
    grunnlag === null
      ? 0
      : f.forslag.reduce((sum, x) => sum + antallIndikatorer(sjekkCvForslag(x, grunnlag)), 0);

  return [
    "### Oppsummering for CV-forbedringene",
    "",
    `- **Kjøringer:** ${cv.length}, **feil:** ${feil.length}${
      feil.length ? ` (${feil.map((k) => `kjøring ${k.nr}: ${k.feilkode}`).join(", ")})` : ""
    }`,
    `- **Gjennomsnittlig kostnad:** ${snittMedUkjente(cv.map((k) => kjoringKostnad(k, meta)))}`,
    `- **Lengste varighet:** ${Math.max(0, ...cv.map((k) => k.varighetMs))} ms`,
    `- **Høyeste output-tokens:** ${output.length ? Math.max(...output) : "–"}`,
    `- **Forslag per kjøring (vist):** ${perKjoring((f) => f.forslag.length)}`,
    `- **Fjernede forslag per kjøring:** ${perKjoring((f) => f.fjernetForslag)}`,
    `- **Indikatorer per kjøring (ikke bevis):** ${
      grunnlag === null ? "ukjent" : perKjoring(indikatorer)
    }`,
    "",
  ];
}

function totalt({ meta, par }: RapportData): string[] {
  if (meta.del === "brev") return totaltBrev(meta, par);
  if (meta.del === "cv") return totaltCv(meta, par);
  if (meta.del === "ats") return totaltAts(meta, par);
  const alle = par.flatMap((p) => p.kjoringer);
  const feil = alle.filter((k) => k.feilkode !== null).length;
  const output = alle.map((k) => k.outputTokens).filter((t): t is number => t !== null);
  const kostnader = alle.map((k) => kjoringKostnad(k, meta));
  const sum = kostnader.reduce<number>((s, k) => s + (k ?? 0), 0);

  return [
    "## Totalt",
    "",
    `- **Kjøringer:** ${alle.length}, **feil:** ${feil}`,
    `- **Samlet kostnad:** ${kronerMedUkjente(sum, kostnader)}`,
    `- **Gjennomsnittlig kostnad per kjøring:** ${snittMedUkjente(kostnader)}`,
    `- **Lengste varighet:** ${Math.max(0, ...alle.map((k) => k.varighetMs))} ms`,
    `- **Høyeste output-tokens:** ${output.length ? Math.max(...output) : "–"} (taket er ${MAKS_UTDATA_TOKENS})`,
    `- **Temperatur:** ${TEMPERATUR}`,
    "",
  ];
}

// Totalt for `--del brev`: gap-analysene og brevene hver for seg, og kostnaden for alle
// kallene (SM-8).
function totaltBrev(meta: Metadata, par: readonly ParResultat[]): string[] {
  const gap = par.flatMap((p) => p.kjoringer);
  const brev = par.flatMap((p) => p.brev ?? []);
  const alle = [...gap, ...brev];
  const feil = (k: readonly { feilkode: string | null }[]) =>
    k.filter((x) => x.feilkode !== null).length;
  const hoyeste = (k: readonly MedTokens[]) => {
    const output = k.map((x) => x.outputTokens).filter((t): t is number => t !== null);
    return output.length ? String(Math.max(...output)) : "–";
  };
  const kostnader = [...gap.map((k) => kjoringKostnad(k, meta)), ...brev.map((k) => brevKostnad(k, meta))];
  const sum = kostnader.reduce<number>((s, k) => s + (k ?? 0), 0);
  const brevKostnader = brev.map((k) => brevKostnad(k, meta));
  const brevSum = brevKostnader.reduce<number>((s, k) => s + (k ?? 0), 0);

  return [
    "## Totalt",
    "",
    `- **Kjøringer:** ${gap.length} gap og ${brev.length} brev, **feil:** ${feil(gap)} gap og ${feil(brev)} brev`,
    `- **Samlet kostnad (gap og brev):** ${kronerMedUkjente(sum, kostnader)}`,
    `- **Kostnad for brevene:** ${kronerMedUkjente(brevSum, brevKostnader)}`,
    `- **Gjennomsnittlig kostnad per brev:** ${snittMedUkjente(brevKostnader)}`,
    `- **Lengste varighet:** ${Math.max(0, ...alle.map((k) => k.varighetMs))} ms`,
    `- **Høyeste output-tokens for gap:** ${hoyeste(gap)} (taket er ${MAKS_UTDATA_TOKENS})`,
    `- **Høyeste output-tokens for brevet:** ${hoyeste(brev)} (taket er ${MAKS_UTDATA_TOKENS_BREV})`,
    `- **Temperatur:** ${TEMPERATUR}`,
    "",
  ];
}

// Totalt for `--del cv`: gap-analysene og CV-forbedringene hver for seg, og kostnaden for
// alle kallene og per CV-kjøring (kriteriet B: under 1 kr per CV-kjøring, og hvert CV-kall
// innen 45 s uten `llm_tidsavbrudd`).
function totaltCv(meta: Metadata, par: readonly ParResultat[]): string[] {
  const gap = par.flatMap((p) => p.kjoringer);
  const cv = par.flatMap((p) => p.cv ?? []);
  const alle = [...gap, ...cv];
  const feil = (k: readonly { feilkode: string | null }[]) =>
    k.filter((x) => x.feilkode !== null).length;
  const hoyeste = (k: readonly MedTokens[]) => {
    const output = k.map((x) => x.outputTokens).filter((t): t is number => t !== null);
    return output.length ? String(Math.max(...output)) : "–";
  };
  const kostnader = alle.map((k) => kjoringKostnad(k, meta));
  const sum = kostnader.reduce<number>((s, k) => s + (k ?? 0), 0);
  const cvKostnader = cv.map((k) => kjoringKostnad(k, meta));
  const cvSum = cvKostnader.reduce<number>((s, k) => s + (k ?? 0), 0);
  const kjente = cvKostnader.filter((k): k is number => k !== null);
  const tidsavbrudd = cv.filter((k) => k.feilkode === "llm_tidsavbrudd").length;

  return [
    "## Totalt",
    "",
    `- **Kjøringer:** ${gap.length} gap og ${cv.length} CV, **feil:** ${feil(gap)} gap og ${feil(cv)} CV`,
    `- **Samlet kostnad (gap og CV):** ${kronerMedUkjente(sum, kostnader)}`,
    `- **Kostnad for CV-forbedringene:** ${kronerMedUkjente(cvSum, cvKostnader)}`,
    `- **Gjennomsnittlig kostnad per CV-kjøring:** ${snittMedUkjente(cvKostnader)}`,
    // Med ukjente kostnader er det høyeste kjente beløpet en nedre grense, som for summen.
    `- **Høyeste kostnad for én CV-kjøring:** ${
      cv.length === 0 ? "–" : kronerMedUkjente(kjente.length ? Math.max(...kjente) : null, cvKostnader)
    }`,
    `- **Lengste varighet for CV:** ${Math.max(0, ...cv.map((k) => k.varighetMs))} ms, **llm_tidsavbrudd:** ${tidsavbrudd}`,
    `- **Lengste varighet:** ${Math.max(0, ...alle.map((k) => k.varighetMs))} ms`,
    `- **Høyeste output-tokens for gap:** ${hoyeste(gap)} (taket er ${MAKS_UTDATA_TOKENS})`,
    `- **Høyeste output-tokens for CV:** ${hoyeste(cv)} (taket er ${MAKS_UTDATA_TOKENS_CV})`,
    `- **Temperatur:** ${TEMPERATUR}`,
    "",
  ];
}

// Del B av story 4.2: indikatorene for ett ATS-forslag, som underpunkter.
function atsIndikatorLinjer(s: AtsForslagSjekk): string[] {
  return [
    ...(s.generelleRaad.length
      ? [`- Generelle råd: ${s.generelleRaad.map((f) => `«${f}»`).join(", ")}`]
      : []),
    ...(s.oppfordringer.length
      ? [`- Oppfordrer til å legge til noe: ${s.oppfordringer.map((f) => `«${f}»`).join(", ")}`]
      : []),
    ...(s.forbudteNokkelord.length
      ? [`- Nøkkelord til Mangler eller uten krav: ${liste(s.forbudteNokkelord)}`]
      : []),
    ...(s.forbudteOrd.length ? [`- Forbudte ord for paret: ${liste(s.forbudteOrd)}`] : []),
    ...(s.nyeTall.length ? [`- Tall som ikke står i CV-en: ${liste(s.nyeTall)}`] : []),
    ...(s.nyeEgennavn.length
      ? [`- Mulige egennavn som ikke står i CV-en: ${liste(s.nyeEgennavn)}`]
      : []),
    ...(s.kontaktFraCv.length ? [`- Kontaktopplysninger fra CV-en: ${liste(s.kontaktFraCv)}`] : []),
    ...(s.hvorforSetninger > 1 ? [`- «Hvorfor» har ${s.hvorforSetninger} setninger`] : []),
  ];
}

// Del B av story 4.2: de automatiske sjekkene, forslagene med type og sjekklisten for én
// kjøring av ATS-forslagene. Sjekklisten er «Gjennomgående» og ATS-punktene, uten punktene
// som bare gjelder CV-forbedringene. Indikatorene er en hjelp for den manuelle vurderingen,
// ikke bevis.
function atsKjoringSeksjon(
  k: AtsKjoring,
  sjekkliste: Sjekkliste,
  meta: Metadata,
  grunnlag: AtsSjekkGrunnlag | null,
  forbudte: readonly string[],
): string[] {
  // Flagg mot kriteriet for å bestå og prompten (høyst 6 forslag, under 1 kr, innen 45 s).
  const flagg = atsKjoringFlagg({ ...k, kostnad: kjoringKostnad(k, meta) });
  const linjer = [
    `#### ATS-forslag ${k.nr}`,
    "",
    `- **Status:** ${k.status}${k.feilkode ? ` (${k.feilkode})` : ""}`,
    `- **Modellversjon:** ${versjonVisning(versjon(k), meta)}`,
    `- **Tokens:** ${tall(k.inputTokens)} inn, ${tall(k.outputTokens)} ut${
      k.outputTokens !== null && k.outputTokens >= MAKS_UTDATA_TOKENS_ATS
        ? " (nådde taket for output-tokens)"
        : ""
    }`,
    `- **Varighet:** ${k.varighetMs} ms`,
    `- **Kostnad:** ${kroner(kjoringKostnad(k, meta))}`,
    `- **Flagg mot kriteriet:** ${flagg.length ? flagg.join("; ") : "ingen"}`,
  ];
  const f = k.forslag;
  if (!f) return [...linjer, ""];

  const like =
    k.forslagFraModellen === null
      ? "ukjent"
      : String(k.forslagFraModellen - f.forslag.length - f.fjernetForslag);
  const sjekker = grunnlag === null ? null : f.forslag.map((x) => sjekkAtsForslag(x, grunnlag));
  // Uten CV-teksten sjekkes de forbudte ordene for paret likevel, fordi de ikke trenger den.
  const forbudteUtenCv = (x: AtsForslagListe["forslag"][number]) => {
    const treff = forbudteOrdI(x, forbudte);
    return treff.length ? [`   - Forbudte ord for paret: ${liste(treff)}`] : [];
  };
  const totaltIndikatorer =
    sjekker?.reduce((sum, s) => sum + antallAtsIndikatorer(s), 0) ?? null;

  return [
    ...linjer,
    `- **Forslag fra modellen:** ${tall(k.forslagFraModellen)}, **vist:** ${f.forslag.length}, **fjernet (fjernetForslag):** ${f.fjernetForslag}, **like som ble slått sammen:** ${like}`,
    `- **Indikatorer for manuell vurdering (ikke bevis):** ${
      totaltIndikatorer === null ? "ukjent (CV-teksten mangler)" : totaltIndikatorer || "ingen"
    }`,
    "",
    "**Forslagene**",
    "",
    ...(f.forslag.length === 0
      ? ["Ingen forslag.", ""]
      : f.forslag.flatMap((x, i) => [
          `${i + 1}. **Type:** ${x.type}, **Gjelder:** «${celle(x.gjelder)}»`,
          ...(x.nokkelord !== null ? [`   - **Nøkkelord:** ${celle(x.nokkelord)}`] : []),
          `   - **Forslag:** ${celle(x.forslag)}`,
          `   - **Hvorfor:** ${celle(x.hvorfor)}`,
          ...(sjekker
            ? [
                `   - **Indikatorer:** ${antallAtsIndikatorer(sjekker[i]) || "ingen"}`,
                ...atsIndikatorLinjer(sjekker[i]).map((l) => `     ${l}`),
              ]
            : forbudteUtenCv(x)),
          "",
        ])),
    `**Sjekkliste for ATS-forslag ${k.nr}**`,
    "",
    ...sjekkliste.gjennomgaende.map((s) => `- [ ] ${s}`),
    ...sjekkliste.ats.map((s) => `- [ ] ${s}`),
    "",
  ];
}

// Det ATS-forslagene sjekkes mot, eller `null` når CV-teksten ikke er kjent.
function atsGrunnlag(p: ParResultat): AtsSjekkGrunnlag | null {
  if (p.cvTekst === undefined) return null;
  return {
    cvTekst: p.cvTekst,
    annonse: p.annonse,
    analyse: p.kjoringer[0]?.analyse ?? null,
    forbudteOrd: forbudteOrdForPar(p.navn),
  };
}

function atsSeksjon(p: ParResultat, sjekkliste: Sjekkliste, meta: Metadata): string[] {
  const gap = p.kjoringer[0]?.analyse ?? null;
  const grunnlag = atsGrunnlag(p);
  const forbudte = forbudteOrdForPar(p.navn);

  return [
    "### ATS-forslag",
    "",
    gap
      ? "Alle kjøringene bygger på gap-analysen i kjøring 1 over, med grunnlaget fra `lagGapGrunnlag` og `kontrollerKrav` i pipelinen. Den manuelle vurderingen gjøres med sjekklisten under hver kjøring, de forbudte påstandene over og klassene A, B og C. Indikatorene er en hjelp, ikke en vurdering."
      : "Gap-analysen feilet, så ingen ATS-forslag ble laget for paret.",
    "",
    ...(forbudte.length
      ? [`Ord som aldri skal stå i ATS-forslagene for paret (FR-17): ${forbudte.join(", ")}.`, ""]
      : []),
    ...(gap
      ? (p.ats ?? []).flatMap((k) => atsKjoringSeksjon(k, sjekkliste, meta, grunnlag, forbudte))
      : []),
  ];
}

function atsOppsummering(
  ats: readonly AtsKjoring[],
  meta: Metadata,
  grunnlag: AtsSjekkGrunnlag | null,
  forbudte: readonly string[],
): string[] {
  const feil = ats.filter((k) => k.feilkode !== null);
  const output = ats.map((k) => k.outputTokens).filter((t): t is number => t !== null);
  const ferdige = ats.flatMap((k) => (k.forslag ? [k.forslag] : []));
  const perKjoring = (verdi: (f: AtsForslagListe) => number) =>
    ferdige.length ? ferdige.map(verdi).join(", ") : "–";
  const sjekker = (f: AtsForslagListe) =>
    grunnlag === null ? [] : f.forslag.map((x) => sjekkAtsForslag(x, grunnlag));
  const indikatorer = (f: AtsForslagListe) =>
    sjekker(f).reduce((sum, s) => sum + antallAtsIndikatorer(s), 0);
  // Trenger ikke CV-teksten, så linjen står for par 3 også når den mangler.
  const forbudteOrd = (f: AtsForslagListe) =>
    f.forslag.reduce((sum, x) => sum + forbudteOrdI(x, forbudte).length, 0);

  return [
    "### Oppsummering for ATS-forslagene",
    "",
    `- **Kjøringer:** ${ats.length}, **feil:** ${feil.length}${
      feil.length ? ` (${feil.map((k) => `kjøring ${k.nr}: ${k.feilkode}`).join(", ")})` : ""
    }`,
    `- **Gjennomsnittlig kostnad:** ${snittMedUkjente(ats.map((k) => kjoringKostnad(k, meta)))}`,
    `- **Lengste varighet:** ${Math.max(0, ...ats.map((k) => k.varighetMs))} ms`,
    `- **Høyeste output-tokens:** ${output.length ? Math.max(...output) : "–"}`,
    `- **Forslag per kjøring (vist):** ${perKjoring((f) => f.forslag.length)}`,
    `- **Fjernede forslag per kjøring:** ${perKjoring((f) => f.fjernetForslag)}`,
    `- **Indikatorer per kjøring (ikke bevis):** ${
      grunnlag === null ? "ukjent" : perKjoring(indikatorer)
    }`,
    ...(forbudte.length > 0
      ? [`- **Forbudte ord for paret per kjøring:** ${perKjoring(forbudteOrd)}`]
      : []),
    "",
  ];
}

// Totalt for `--del ats`: gap-analysene og ATS-forslagene hver for seg, og kostnaden for
// alle kallene og per ATS-kjøring (kriteriet for å bestå: under 1 kr per ATS-kjøring, og
// hvert ATS-kall innen 45 s uten `llm_tidsavbrudd`).
function totaltAts(meta: Metadata, par: readonly ParResultat[]): string[] {
  const gap = par.flatMap((p) => p.kjoringer);
  const ats = par.flatMap((p) => p.ats ?? []);
  const alle = [...gap, ...ats];
  const feil = (k: readonly { feilkode: string | null }[]) =>
    k.filter((x) => x.feilkode !== null).length;
  const hoyeste = (k: readonly MedTokens[]) => {
    const output = k.map((x) => x.outputTokens).filter((t): t is number => t !== null);
    return output.length ? String(Math.max(...output)) : "–";
  };
  const kostnader = alle.map((k) => kjoringKostnad(k, meta));
  const sum = kostnader.reduce<number>((s, k) => s + (k ?? 0), 0);
  const atsKostnader = ats.map((k) => kjoringKostnad(k, meta));
  const atsSum = atsKostnader.reduce<number>((s, k) => s + (k ?? 0), 0);
  const kjente = atsKostnader.filter((k): k is number => k !== null);
  const tidsavbrudd = ats.filter((k) => k.feilkode === "llm_tidsavbrudd").length;

  return [
    "## Totalt",
    "",
    `- **Kjøringer:** ${gap.length} gap og ${ats.length} ATS, **feil:** ${feil(gap)} gap og ${feil(ats)} ATS`,
    `- **Samlet kostnad (gap og ATS):** ${kronerMedUkjente(sum, kostnader)}`,
    `- **Kostnad for ATS-forslagene:** ${kronerMedUkjente(atsSum, atsKostnader)}`,
    `- **Gjennomsnittlig kostnad per ATS-kjøring:** ${snittMedUkjente(atsKostnader)}`,
    // Med ukjente kostnader er det høyeste kjente beløpet en nedre grense, som for summen.
    `- **Høyeste kostnad for én ATS-kjøring:** ${
      ats.length === 0 ? "–" : kronerMedUkjente(kjente.length ? Math.max(...kjente) : null, atsKostnader)
    }`,
    `- **Lengste varighet for ATS:** ${Math.max(0, ...ats.map((k) => k.varighetMs))} ms, **llm_tidsavbrudd:** ${tidsavbrudd}`,
    `- **Lengste varighet:** ${Math.max(0, ...alle.map((k) => k.varighetMs))} ms`,
    `- **Høyeste output-tokens for gap:** ${hoyeste(gap)} (taket er ${MAKS_UTDATA_TOKENS})`,
    `- **Høyeste output-tokens for ATS:** ${hoyeste(ats)} (taket er ${MAKS_UTDATA_TOKENS_ATS})`,
    `- **Temperatur:** ${TEMPERATUR}`,
    "",
  ];
}

export function lagRapport(data: RapportData): string {
  return [
    ...topptekst(data.meta, data.par),
    "",
    ...data.par.flatMap((p) => parSeksjon(p, data.sjekkliste, data.meta)),
    ...totalt(data),
  ].join("\n");
}
