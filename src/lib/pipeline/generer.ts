import "server-only";

import { kontrollerBelegg, kontrollerKrav } from "@/lib/kjerne/belegg";
import { erDemoeksempel } from "@/lib/kjerne/demo";
import { nokkelordregel } from "@/lib/kjerne/nokkelordregel";
import { annonseStatus, cvStatus } from "@/lib/kjerne/grenser";
import { masker } from "@/lib/kjerne/masker";
import { finnNokkelord, ord, treffprosent } from "@/lib/kjerne/treffprosent";
import { type AtsForslagListe, atsSvar } from "@/lib/kontrakt/ats";
import { brevSvar, type Soknadsbrev } from "@/lib/kontrakt/brev";
import { type CvForbedringer, cvSvar } from "@/lib/kontrakt/cv";
import { ATS_FOR_EGEN_CV, BREV_FOR_EGEN_CV, CV_FOR_EGEN_CV } from "@/lib/kontrakt/egenCvFlagg";
import { FEIL_STATUS, type Feilkode, type FeilSvar } from "@/lib/kontrakt/feil";
import {
  type GapAnalyse,
  type GapGrunnlag,
  type GapSvar,
  gapSvar,
  GRUNNLAG_GRENSER,
  type Krav,
  type KravSvar,
  type NokkelordSvar,
} from "@/lib/kontrakt/gap";
import { genererBody, resultatdel as resultatdelSkjema } from "@/lib/kontrakt/generer";
import type { Resultatdel } from "@/lib/kontrakt/generer";
import { lagEkteKlient, type LlmKlient, type LlmSvar } from "@/lib/llm/klient";
import { mockKlient } from "@/lib/llm/mock";

import { taPlass } from "./grense";
import { lagStatus } from "./status";

export type Klienter = { mock: LlmKlient; ekte: LlmKlient };

// Forslagsdelene (FR-16, FR-17).
export type ForslagDel = "cv" | "ats";

// Delene som har en sperre for egen CV (FR-14, FR-16, FR-17).
export type EgenCvDel = "brev" | ForslagDel;

export type GenererValg = {
  // `request.signal`. Kombineres med tidsgrensen for språkmodellen (AD-8).
  signal?: AbortSignal;
  // Tester injiserer klienter, så ingen nettverkskall skjer.
  klienter?: Klienter;
  // Overstyrer sperren for egen CV for de oppgitte delene, også når flagget er av. Bare det
  // lokale testsettet sender den (`--del brev` sender ["brev"], `--del cv` sender ["cv"], og
  // `--del ats` sender ["ats"]), for å måle før flagget slås på. API-ruten sender den aldri,
  // og en test i `route.test.ts` låser det.
  egenCvFor?: readonly EgenCvDel[];
};

export type GenererSvar = {
  status: number;
  json: GapAnalyse | Soknadsbrev | CvForbedringer | AtsForslagListe | FeilSvar;
};

type Env = Record<string, string | undefined>;

// AD-8: adapteren får 45 s. Plattformen stopper funksjonen etter 60 s.
export const LLM_TIDSGRENSE_MS = 45_000;

class GenereringsFeil extends Error {
  constructor(readonly kode: Feilkode) {
    super(kode);
  }
}

function erTidsavbrudd(feil: unknown): boolean {
  return (
    feil instanceof Error &&
    (feil.name === "TimeoutError" || feil.name === "AbortError")
  );
}

type Tokens = {
  inputTokens: number | null;
  outputTokens: number | null;
  // Settes når signalet til adapteren er avbrutt, så feilen blir `llm_tidsavbrudd`
  // uansett hvordan adapteren pakker den inn.
  avbrutt: boolean;
};

// AD-4: én pipeline i fast rekkefølge. Alt etter `masker` bruker den kanoniske
// CV-teksten. Hver generering gir én logglinje med bare metadata (AD-10).
export async function generer(
  resultatdel: string,
  body: unknown,
  env: Env,
  { signal, klienter, egenCvFor = [] }: GenererValg = {},
): Promise<GenererSvar> {
  const start = performance.now();
  const modus = lagStatus(env).modus;
  const del = resultatdelSkjema.safeParse(resultatdel);
  const tokens: Tokens = { inputTokens: null, outputTokens: null, avbrutt: false };

  let svar: GenererSvar;
  let feilkode: Feilkode | null = null;
  try {
    if (!del.success) throw new GenereringsFeil("ugyldig_inndata");
    svar = {
      status: 200,
      json: await kjor(del.data, body, modus, {
        env,
        klienter: klienter ?? { mock: mockKlient, ekte: lagEkteKlient(env) },
        signal,
        tokens,
        egenCvFor,
      }),
    };
  } catch (feil) {
    feilkode =
      feil instanceof GenereringsFeil
        ? feil.kode
        : tokens.avbrutt || erTidsavbrudd(feil)
          ? "llm_tidsavbrudd"
          : "llm_feil";
    svar = { status: FEIL_STATUS[feilkode], json: { feil: { kode: feilkode } } };
  }

  console.log(
    JSON.stringify({
      // En ukjent resultatdel kommer fra brukeren og logges ikke.
      resultatdel: del.success ? del.data : null,
      modus,
      status: svar.status,
      varighetMs: Math.round(performance.now() - start),
      inputTokens: tokens.inputTokens,
      outputTokens: tokens.outputTokens,
      feilkode,
    }),
  );

  return svar;
}

type Kontekst = {
  env: Env;
  klienter: Klienter;
  signal: AbortSignal | undefined;
  tokens: Tokens;
  egenCvFor: readonly EgenCvDel[];
};

// FR-12: like nøkkelord (små og store bokstaver, bindestrek og tegnsetting) telles
// én gang, og den første beholdes. Nøkkelord uten ord fjernes.
function utenDuplikater(nokkelord: readonly NokkelordSvar[]): NokkelordSvar[] {
  const sett = new Set<string>();

  return nokkelord.filter(({ tekst }) => {
    const nokkel = ord(tekst).join(" ");
    if (!nokkel || sett.has(nokkel)) return false;
    sett.add(nokkel);
    return true;
  });
}

// Listetegn (de samme som i `IKKE_MED` i `lib/kjerne/demo.ts`) og mellomrom først i
// belegget. Bindestreker og tankestreker inne i belegget beholdes.
export const LISTETEGN_FORST = /^[\s•▪‣◦*\-‐–—]+/u;

// Beslutning B i 2.4: belegget vises og lagres uten listetegn og innrykk først og
// uten mellomrom sist. Normaliseringen fjerner dem uansett, så beleggkontrollen gir
// samme resultat.
function utenListetegn(krav: readonly KravSvar[]): KravSvar[] {
  return krav.map((k) => ({
    ...k,
    belegg: k.belegg.map((b) => b.replace(LISTETEGN_FORST, "").trimEnd()),
  }));
}

// Like belegg i samme krav står én gang, og det første beholdes. Gjøres etter
// beleggkontrollen, så `fjernetBelegg` teller alle ugyldige belegg som før.
function utenLikeBelegg(krav: readonly Krav[]): Krav[] {
  return krav.map((k) => ({ ...k, belegg: [...new Set(k.belegg)] }));
}

// Et svar over `GRUNNLAG_GRENSER` avvises i stedet for å kuttes, så ingen krav
// skjules for brukeren uten at det synes.
function innenforGrensene({ krav, nokkelord }: GapSvar): boolean {
  const g = GRUNNLAG_GRENSER;

  return (
    krav.length <= g.krav &&
    krav.every(
      (k) =>
        k.tekst.length <= g.kravTekst &&
        k.belegg.length <= g.belegg &&
        k.belegg.every((b) => b.length <= g.beleggTekst),
    ) &&
    nokkelord.length <= g.nokkelord &&
    nokkelord.every((n) => n.tekst.length <= g.nokkelordTekst)
  );
}

type Inndata = { cvTekst: string; annonse: string; kanonisk: string; demo?: boolean };

// 1–2. Inndata og lengder (FR-4), og den kanoniske CV-teksten (AD-13).
function lesInndata(body: unknown): Inndata & { gap?: GapGrunnlag } {
  const inndata = genererBody.safeParse(body);
  if (!inndata.success) throw new GenereringsFeil("ugyldig_inndata");
  const { cvTekst, annonse } = inndata.data;
  const cv = cvStatus(cvTekst);
  const ann = annonseStatus(annonse);
  if (cv === "for_lang" || ann === "for_lang") {
    throw new GenereringsFeil("for_lang_tekst");
  }
  if (cv === "tom" || ann === "tom" || ann === "for_kort") {
    throw new GenereringsFeil("for_kort_tekst");
  }

  return { ...inndata.data, kanonisk: masker(cvTekst) };
}

// 3. Mock bare for demoeksempelet, i begge modi (AD-5). D. Rate-limit (AD-9).
function velgKlient(
  { kanonisk, annonse, demo }: Inndata,
  modus: "demo" | "ekte",
  { env, klienter, signal }: Kontekst,
): LlmKlient {
  if (erDemoeksempel(kanonisk, annonse)) return klienter.mock;
  if (modus === "demo") throw new GenereringsFeil("demo_krever_nokkel");
  if (demo) throw new GenereringsFeil("ugyldig_inndata");

  // Hver ekte generering telles før adapteren, uansett utfall. Demo telles ikke, og en
  // avvist generering telles ikke. En request som allerede er avbrutt, tar ingen plass.
  if (signal?.aborted) throw new GenereringsFeil("llm_tidsavbrudd");
  if (!taPlass(env)) throw new GenereringsFeil("grense_naadd");
  return klienter.ekte;
}

// 4. Adapteren, med request.signal og tidsgrensen (AD-8).
async function kallAdapter(
  kall: (signal: AbortSignal) => Promise<LlmSvar>,
  { signal, tokens }: Kontekst,
): Promise<unknown> {
  const tidsgrense = AbortSignal.timeout(LLM_TIDSGRENSE_MS);
  const llmSignal = signal ? AbortSignal.any([signal, tidsgrense]) : tidsgrense;
  let radt: LlmSvar;
  try {
    radt = await kall(llmSignal);
  } catch (feil) {
    tokens.avbrutt = llmSignal.aborted;
    throw feil;
  }
  tokens.inputTokens = radt.inputTokens;
  tokens.outputTokens = radt.outputTokens;
  return radt.svar;
}

function kjor(
  resultatdel: Resultatdel,
  body: unknown,
  modus: "demo" | "ekte",
  kontekst: Kontekst,
): Promise<GapAnalyse | Soknadsbrev | CvForbedringer | AtsForslagListe> {
  if (resultatdel === "gap") return kjorGap(body, modus, kontekst);
  if (resultatdel === "brev") return kjorBrev(body, modus, kontekst);
  if (resultatdel === "cv") return kjorCv(body, modus, kontekst);
  if (resultatdel === "ats") return kjorAts(body, modus, kontekst);
  throw new GenereringsFeil("ugyldig_inndata");
}

async function kjorGap(
  body: unknown,
  modus: "demo" | "ekte",
  kontekst: Kontekst,
): Promise<GapAnalyse> {
  // 1–3 og D.
  const inndata = lesInndata(body);
  const { kanonisk, annonse } = inndata;
  const klient = velgKlient(inndata, modus, kontekst);

  // 4. Adapteren.
  const svar = await kallAdapter(
    (signal) => klient.analyseGap({ cvTekst: kanonisk, annonse, signal }),
    kontekst,
  );

  // 5. Svarskjemaet, nøkkelord uten duplikater og grensene (FR-12).
  const parsed = gapSvar.safeParse(svar);
  if (!parsed.success) throw new GenereringsFeil("ugyldig_svar");
  const gap = { ...parsed.data, nokkelord: utenDuplikater(parsed.data.nokkelord) };
  if (!innenforGrensene(gap)) throw new GenereringsFeil("ugyldig_svar");

  // 6. Beleggkontroll (FR-9, AD-14), med listetegn og innrykk fjernet først i
  // hvert belegg.
  const kontrollert = kontrollerKrav(utenListetegn(gap.krav), kanonisk);
  const krav = utenLikeBelegg(kontrollert.krav);
  const { fjernetBelegg } = kontrollert;

  // 7. Treffprosent (FR-12). En kravIndeks utenfor kravene blir null.
  const nokkelord = finnNokkelord(
    gap.nokkelord.map(({ tekst, kravIndeks }) => ({
      tekst,
      kravIndeks: gyldigIndeks(kravIndeks, krav.length),
    })),
    kanonisk,
  );

  return {
    stilling: gap.stilling,
    arbeidsgiver: gap.arbeidsgiver,
    krav,
    nokkelord,
    treffprosent: treffprosent(nokkelord),
    fjernetBelegg,
  };
}

function gyldigIndeks(kravIndeks: number | null, antall: number): number | null {
  return kravIndeks !== null &&
    Number.isInteger(kravIndeks) &&
    kravIndeks >= 0 &&
    kravIndeks < antall
    ? kravIndeks
    : null;
}

// FR-18, NFR-9: grunnlaget kommer fra nettleseren og er upålitelig. Beleggene
// kontrolleres på nytt mot den kanoniske CV-teksten, så et krav uten gyldig belegg som er
// satt til `oppfylt` eller `delvis`, blir `mangler` før prompten bygges.
function kontrollertGrunnlag(grunnlag: GapGrunnlag, kanonisk: string): GapGrunnlag {
  const { krav } = kontrollerKrav(utenListetegn(grunnlag.krav), kanonisk);

  return {
    krav: utenLikeBelegg(krav).map(({ tekst, kategori, belegg }) => ({
      tekst,
      kategori,
      belegg,
    })),
    nokkelord: grunnlag.nokkelord.map(({ tekst, kravIndeks }) => ({
      tekst,
      kravIndeks: gyldigIndeks(kravIndeks, krav.length),
    })),
  };
}

async function kjorBrev(
  body: unknown,
  modus: "demo" | "ekte",
  kontekst: Kontekst,
): Promise<Soknadsbrev> {
  // 1. Inndata. Grunnlaget er påkrevd, og grensene står i `gapGrunnlag` (AD-5).
  // 2. Den kanoniske CV-teksten.
  const inndata = lesInndata(body);
  const { kanonisk, annonse, gap } = inndata;
  if (!gap) throw new GenereringsFeil("ugyldig_inndata");

  // 3. Sperren for egen CV (FR-14, retro epic 3–4 F1), før rate-limit: med flagget av og
  // uten overstyring avvises egen CV med `ugyldig_inndata` i begge modi. Demoeksempelet går
  // til mock-adapteren. Slipper egen CV gjennom, går den til den ekte adapteren i ekte modus
  // og gir `demo_krever_nokkel` i demomodus (story 3.2). D. Rate-limit.
  if (!slippesForbiSperren("brev", kanonisk, annonse, kontekst)) {
    throw new GenereringsFeil("ugyldig_inndata");
  }
  const klient = velgKlient(inndata, modus, kontekst);

  // `kontrollerKrav` på grunnlaget før adapteren (NFR-9).
  const grunnlag = kontrollertGrunnlag(gap, kanonisk);

  // 4. Adapteren.
  const svar = await kallAdapter(
    (signal) =>
      klient.skrivSoknadsbrev({ cvTekst: kanonisk, annonse, gap: grunnlag, signal }),
    kontekst,
  );

  // 5. Svarskjemaet med grensene.
  const parsed = brevSvar.safeParse(svar);
  if (!parsed.success) throw new GenereringsFeil("ugyldig_svar");

  // 6. Beleggkontroll av *Bygger på* med samme regel som i gap-analysen (FR-15).
  const byggerPaa = parsed.data.byggerPaa.map((b) =>
    b.replace(LISTETEGN_FORST, "").trimEnd(),
  );
  const kontrollert = kontrollerBelegg(byggerPaa, kanonisk);

  return {
    tekst: parsed.data.tekst,
    byggerPaa: [...new Set(kontrollert.belegg)],
    fjernetBelegg: kontrollert.fjernetBelegg,
  };
}

// Flagget for egen CV per del. Leses ved hvert kall, ikke når modulen lastes.
function egenCvPaa(del: EgenCvDel): boolean {
  if (del === "brev") return BREV_FOR_EGEN_CV;
  return del === "cv" ? CV_FOR_EGEN_CV : ATS_FOR_EGEN_CV;
}

// Sperren for egen CV per del: demoeksempelet slipper alltid gjennom, ellers flagget for
// delen eller overstyringen `egenCvFor`. Bare testsettet sender overstyringen (`--del brev`,
// `--del cv` og `--del ats`). API-ruten sender den aldri, så i produksjonen styres sperren
// bare av flaggene.
function slippesForbiSperren(
  del: EgenCvDel,
  kanonisk: string,
  annonse: string,
  kontekst: Kontekst,
): boolean {
  return erDemoeksempel(kanonisk, annonse) || egenCvPaa(del) || kontekst.egenCvFor.includes(del);
}

const METODE = {
  cv: "foreslaCvForbedringer",
  ats: "foreslaAts",
} as const satisfies Record<ForslagDel, keyof LlmKlient>;

// Steg 1–4 for forslagene som bygger på gap (CV-forbedringer og ATS-forslag), med samme
// pipeline som brevet. Sperren gjelder per del (del B av story 4.1): egen CV slipper
// gjennom bare når flagget for delen er på, eller når `egenCvFor` har delen (bare
// testsettet). Ellers avvises den med `ugyldig_inndata` i begge modi, før rate-limit, så
// ingenting telles. Demoeksempelet slipper alltid gjennom.
async function forslagFraAdapter(
  body: unknown,
  modus: "demo" | "ekte",
  kontekst: Kontekst,
  del: ForslagDel,
): Promise<{ svar: unknown; kanonisk: string; grunnlag: GapGrunnlag }> {
  // 1. Inndata. Grunnlaget er påkrevd, og grensene står i `gapGrunnlag` (AD-5).
  // 2. Den kanoniske CV-teksten.
  const inndata = lesInndata(body);
  const { kanonisk, annonse, gap } = inndata;
  if (!gap) throw new GenereringsFeil("ugyldig_inndata");

  // 3. Sperren for egen CV per del (se over). D. Rate-limit.
  if (!slippesForbiSperren(del, kanonisk, annonse, kontekst)) {
    throw new GenereringsFeil("ugyldig_inndata");
  }
  const klient = velgKlient(inndata, modus, kontekst);

  // `kontrollerKrav` på grunnlaget før adapteren (NFR-9).
  const grunnlag = kontrollertGrunnlag(gap, kanonisk);

  // 4. Adapteren. Porten er påkrevd for begge delene.
  const metode = METODE[del];
  const svar = await kallAdapter(
    (signal) => klient[metode]({ cvTekst: kanonisk, annonse, gap: grunnlag, signal }),
    kontekst,
  );

  return { svar, kanonisk, grunnlag };
}

// «Gjelder» uten listetegn og innrykk først og mellomrom sist, som beleggene i gap.
function utenListetegnI(gjelder: string): string {
  return gjelder.replace(LISTETEGN_FORST, "").trimEnd();
}

// Om «Gjelder» står i CV-teksten, med samme regel som beleggene i gap-analysen (AD-14).
function harBelegg(gjelder: string, kanonisk: string): boolean {
  return kontrollerBelegg([gjelder], kanonisk).fjernetBelegg === 0;
}

// Helt like forslag står én gang, og det første beholdes. Gjøres etter kontrollen, så
// `fjernetForslag` bare teller forslag som ble fjernet av den.
function utenLikeForslag<T extends object>(forslag: readonly T[]): T[] {
  const sett = new Set<string>();
  return forslag.filter((f) => {
    const nokkel = JSON.stringify(Object.values(f));
    if (sett.has(nokkel)) return false;
    sett.add(nokkel);
    return true;
  });
}

// FR-16, AD-14: CV-forbedringene. Forslag der «Gjelder» ikke står i CV-teksten, fjernes
// og telles i `fjernetForslag`. De returneres aldri.
async function kjorCv(
  body: unknown,
  modus: "demo" | "ekte",
  kontekst: Kontekst,
): Promise<CvForbedringer> {
  const { svar, kanonisk } = await forslagFraAdapter(body, modus, kontekst, "cv");

  // 5. Svarskjemaet med grensene.
  const parsed = cvSvar.safeParse(svar);
  if (!parsed.success) throw new GenereringsFeil("ugyldig_svar");

  // 6. Beleggkontroll av «Gjelder» med samme regel som i gap-analysen (AD-14).
  const forslag = parsed.data.forslag
    .map((f) => ({ ...f, gjelder: utenListetegnI(f.gjelder) }))
    .filter((f) => harBelegg(f.gjelder, kanonisk));

  return {
    forslag: utenLikeForslag(forslag),
    fjernetForslag: parsed.data.forslag.length - forslag.length,
  };
}

// FR-17, AD-14: ATS-forslagene. Et forslag fjernes og telles i `fjernetForslag` når
// overskriften eller linjen det gjelder, ikke står i CV-teksten, eller når nøkkelordet det
// innfører eller et nøkkelord i forslagsteksten bryter nøkkelordregelen
// (`nokkelordregel`). Fjernede forslag returneres
// aldri. For et nøkkelordforslag er «Gjelder» nøkkelordet.
async function kjorAts(
  body: unknown,
  modus: "demo" | "ekte",
  kontekst: Kontekst,
): Promise<AtsForslagListe> {
  const { svar, kanonisk, grunnlag } = await forslagFraAdapter(body, modus, kontekst, "ats");

  // 5. Svarskjemaet med grensene.
  const parsed = atsSvar.safeParse(svar);
  if (!parsed.success) throw new GenereringsFeil("ugyldig_svar");

  // 6. Beleggkontroll av overskrifter og linjer, og nøkkelordregelen (FR-17).
  // Regel 2b: et nøkkelord fra grunnlaget som står i forslagsteksten og ikke er tillatt,
  // fjerner forslaget, uansett hva som står i `nokkelord`.
  const regel = nokkelordregel(grunnlag, kanonisk);
  const forslag = parsed.data.forslag
    .map((f) => ({
      ...f,
      gjelder: f.type === "nokkelord" ? (f.nokkelord ?? "") : utenListetegnI(f.gjelder),
    }))
    .filter((f) => {
      if (f.type === "nokkelord" && f.nokkelord === null) return false;
      if (f.type !== "nokkelord" && !harBelegg(f.gjelder, kanonisk)) return false;
      if (!regel.tekst(f.forslag)) return false;
      return f.nokkelord === null || regel.nokkelord(f.nokkelord);
    });

  return {
    forslag: utenLikeForslag(forslag),
    fjernetForslag: parsed.data.forslag.length - forslag.length,
  };
}
