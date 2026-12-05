// Story 2.4, AD-11: kjører testsettet mot én leverandør og skriver en rapport til
// `testsett-rapporter/`. Kjøres med `npm run testsett -- --leverandor mistral|openai`.
// Krever nøkkel uten `--mock`, og kjøres ikke i CI.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { AtsForslagListe } from "@/lib/kontrakt/ats";
import type { Soknadsbrev } from "@/lib/kontrakt/brev";
import type { CvForbedringer } from "@/lib/kontrakt/cv";
import type { GapAnalyse } from "@/lib/kontrakt/gap";
import { lagEkteKlient, type LlmKlient, type LlmSvar } from "@/lib/llm/klient";
import { NOKKEL_VARIABEL, nokkel } from "@/lib/llm/leverandor";
import { mockKlient } from "@/lib/llm/mock";
import { lagGapGrunnlag } from "@/lib/okt/brev";
import { generer } from "@/lib/pipeline/generer";

import { lesArgumenter, manglerNokkel, type Valg } from "./testsett/argumenter";
import { lesFasit, lesSjekkliste } from "./testsett/fasit";
import {
  type AtsKjoring,
  type BrevKjoring,
  type CvKjoring,
  type Kjoring,
  lagRapport,
  type ParResultat,
  type RapportData,
} from "./testsett/rapport";

export const TESTDATA = "testdata";
export const RAPPORTMAPPE = "testsett-rapporter";

// Høye grenser bare for skriptet, så rate-limiten (AD-9) ikke stopper målingen.
const HOY_GRENSE = "1000000";

// Modellversjonen i rapporten ved `--mock`.
export const MOCK_VERSJON = "mock";

export type GitInfo = { commit: string; endringer: boolean };

export type Opsjoner = {
  testdata?: string;
  git?: () => GitInfo;
  na?: () => Date;
};

export function kjentePar(testdata: string = TESTDATA): string[] {
  return readdirSync(testdata, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith("par-"))
    .map((d) => d.name)
    .sort();
}

// NFR-10: full commit-hash og om arbeidstreet har endringer.
export function lesGit(cwd?: string): GitInfo {
  const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8", cwd }).trim();
  // Rapportene fra tidligere kjøringer regnes ikke som endringer i koden.
  return {
    commit: git("rev-parse", "HEAD"),
    endringer: git("status", "--porcelain", "--", ":/", `:(top,exclude)${RAPPORTMAPPE}`) !== "",
  };
}

// Miljøet til `generer`. Det inneholder ingen ekte nøkkel: nøkkelen ligger bare i
// den injiserte klienten. Plassholderen gjør at `lagStatus` gir ekte modus, så
// par 2–4 når adapteren.
export function genererEnv(valg: Valg): Record<string, string> {
  return {
    LLM_LEVERANDOR: valg.leverandor,
    LLM_MODELL: valg.modell,
    [NOKKEL_VARIABEL[valg.leverandor]]: "testsett",
    GRENSE_PER_MINUTT: HOY_GRENSE,
    GRENSE_PER_DOGN: HOY_GRENSE,
  };
}

type Tokens = {
  inputTokens: number;
  outputTokens: number;
  modellversjon: string | null;
  // Antall belegg i *Bygger på* i det rå brevsvaret, før kontrollen i pipelinen.
  byggerPaa: number | null;
  // Antall forslag i det rå svaret for CV-forbedringene eller ATS-forslagene, før
  // kontrollen i pipelinen.
  forslag: number | null;
};

// Lengden på en liste i det rå svaret, eller `null` når feltet ikke er en liste.
function antallI(svar: unknown, felt: "byggerPaa" | "forslag"): number | null {
  if (typeof svar !== "object" || svar === null || !(felt in svar)) return null;
  const verdi = (svar as Record<string, unknown>)[felt];
  return Array.isArray(verdi) ? verdi.length : null;
}

// Lagrer tokens og modellversjonen for siste kall, siden svaret fra `generer`
// ikke har dem (NFR-10). Gjelder gap, søknadsbrevet (story 3.2), CV-forbedringene
// (story 4.1) og ATS-forslagene (story 4.2).
function medTokens(klient: LlmKlient) {
  let siste: Tokens | null = null;
  const husk = (svar: LlmSvar): LlmSvar => {
    siste = {
      inputTokens: svar.inputTokens,
      outputTokens: svar.outputTokens,
      modellversjon: svar.modellversjon ?? null,
      byggerPaa: antallI(svar.svar, "byggerPaa"),
      forslag: antallI(svar.svar, "forslag"),
    };
    return svar;
  };

  return {
    klient: {
      analyseGap: async (inndata) => husk(await klient.analyseGap(inndata)),
      skrivSoknadsbrev: async (inndata) => husk(await klient.skrivSoknadsbrev(inndata)),
      foreslaCvForbedringer: async (inndata) =>
        husk(await klient.foreslaCvForbedringer(inndata)),
      foreslaAts: async (inndata) => husk(await klient.foreslaAts(inndata)),
    } satisfies LlmKlient,
    taSiste(): Tokens | null {
      const tokens = siste;
      siste = null;
      return tokens;
    },
  };
}

const to = (n: number) => String(n).padStart(2, "0");

// Story 5.4 del A: brevet går til brevklienten, alt annet til gap-klienten. Pipelinen får
// fortsatt én klient og vet ikke at det er to modeller.
export function kombinerKlienter(gap: LlmKlient, brev: LlmKlient): LlmKlient {
  return {
    analyseGap: (inndata) => gap.analyseGap(inndata),
    skrivSoknadsbrev: (inndata) => brev.skrivSoknadsbrev(inndata),
    foreslaCvForbedringer: (inndata) => gap.foreslaCvForbedringer(inndata),
    foreslaAts: (inndata) => gap.foreslaAts(inndata),
  };
}

const filnavnModell = (modell: string) => modell.toLowerCase().replace(/[^a-z0-9.-]+/g, "-");

// `<ÅÅÅÅ-MM-DD-TTMMSS>-<leverandor>-<modell>[-brev-<modell>][-mock].md`, med lokal tid.
// Sekundene skiller kjøringer som starter i samme minutt (en kontroll og en full måling).
// `-brev-<modell>` står bare med `--modell-brev` (story 5.4 del A).
export function rapportNavn(valg: Valg, dato: Date): string {
  const tid = `${dato.getFullYear()}-${to(dato.getMonth() + 1)}-${to(dato.getDate())}-${to(dato.getHours())}${to(dato.getMinutes())}${to(dato.getSeconds())}`;
  const brev = valg.modellBrev === undefined ? "" : `-brev-${filnavnModell(valg.modellBrev)}`;
  return `${tid}-${valg.leverandor}-${filnavnModell(valg.modell)}${brev}${valg.mock ? "-mock" : ""}.md`;
}

// Skriver rapporten uten å overskrive en som finnes. Er navnet tatt (samme sekund),
// får fila et løpenummer før `-mock.md` eller `.md` (`-nr2`, `-nr3` …), så tørrkjøringer
// fortsatt slutter på `-mock.md` og ignoreres av git. `nr` skiller tallet fra et modellnavn
// som slutter på et siffer. Andre skrivefeil kastes videre, og etter 1000 tatte navn gis det opp.
// Gir stien som ble skrevet.
export function skrivNyRapport(mappe: string, navn: string, tekst: string): string {
  const slutt = navn.match(/(-mock)?\.md$/)?.[0] ?? "";
  const grunn = navn.slice(0, navn.length - slutt.length);
  for (let nummer = 1; nummer <= MAKS_LOPENUMMER; nummer++) {
    const fil = path.join(mappe, nummer === 1 ? navn : `${grunn}-nr${nummer}${slutt}`);
    try {
      writeFileSync(fil, tekst, { encoding: "utf8", flag: "wx" });
      return fil;
    } catch (feil) {
      if ((feil as NodeJS.ErrnoException).code !== "EEXIST") throw feil;
    }
  }
  throw new Error(`Fant ikke et ledig filnavn for ${navn} i ${mappe} etter ${MAKS_LOPENUMMER} forsøk.`);
}

const MAKS_LOPENUMMER = 1000;

// Kjører hvert par `valg.ganger` ganger gjennom den ekte pipelinen. Klienten
// brukes som både mock og ekte, så også par 1 (demoeksempelet) går til modellen.
// En kjøring som feiler, står i rapporten og stopper ikke resten. Med `--del brev`
// kjøres gap-analysen én gang per par, og brevet `valg.ganger` ganger på grunnlaget
// fra den (B1 i story 3.2). Feiler gap-analysen, skrives ingen brev for paret. `--del cv`
// gjør det samme for CV-forbedringene (del B av story 4.1), og `--del ats` for
// ATS-forslagene (del B av story 4.2). Hver del overstyrer sperren for egen CV bare for seg
// selv (`egenCvFor: ["brev"]`, `["cv"]` eller `["ats"]`), aldri for gap-analysen, så
// par 2–4 når adapteren før flagget er på (sperren for brevet: retro epic 3–4 F1).
export async function kjorTestsett(
  valg: Valg,
  klient: LlmKlient,
  { testdata = valg.testdata ?? TESTDATA, git = lesGit, na = () => new Date() }: Opsjoner = {},
): Promise<{ rapport: string; data: RapportData }> {
  const env = genererEnv(valg);
  const maaler = medTokens(klient);
  const klienter = { mock: maaler.klient, ekte: maaler.klient };
  const parListe = valg.par ? [valg.par] : kjentePar(testdata);
  const les = (...deler: string[]) => readFileSync(path.join(testdata, ...deler), "utf8");

  // Alt som kan feile, leses før første betalte kall, så ingen kjøringer går tapt.
  const inndata = parListe.map((navn) => ({
    navn,
    body: { cvTekst: les(navn, "cv.txt"), annonse: les(navn, "annonse.txt") },
    fasit: lesFasit(les(navn, "fasit.md")),
  }));
  // En egen mappe med testpar (`--testdata`) bruker den felles sjekklisten når den ikke har sin egen.
  const egenSjekkliste = path.join(testdata, "sjekkliste.md");
  const sjekkliste = lesSjekkliste(
    readFileSync(existsSync(egenSjekkliste) ? egenSjekkliste : path.join(TESTDATA, "sjekkliste.md"), "utf8"),
  );
  let gitInfo: GitInfo;
  try {
    gitInfo = git();
  } catch {
    gitInfo = { commit: "ukjent", endringer: true };
  }

  // Én generering gjennom pipelinen med tokens, versjon og varighet.
  async function kjorEn(resultatdel: "gap" | "brev" | "cv" | "ats", body: object) {
    maaler.taSiste();
    const start = performance.now();
    const svar = await generer(resultatdel, body, env, {
      klienter,
      ...(resultatdel === "brev" && { egenCvFor: ["brev"] as const }),
      ...(resultatdel === "cv" && { egenCvFor: ["cv"] as const }),
      ...(resultatdel === "ats" && { egenCvFor: ["ats"] as const }),
    });
    const varighetMs = Math.round(performance.now() - start);
    const tokens = maaler.taSiste();
    const feilkode = "feil" in svar.json ? svar.json.feil.kode : null;

    return {
      json: svar.json,
      felles: {
        status: svar.status,
        feilkode,
        inputTokens: tokens?.inputTokens ?? null,
        outputTokens: tokens?.outputTokens ?? null,
        // Mock-adapteren oppgir ingen versjon. Uten svar er versjonen ukjent (null).
        modellversjon: valg.mock && tokens ? MOCK_VERSJON : (tokens?.modellversjon ?? null),
        varighetMs,
      },
      byggerPaa: tokens?.byggerPaa ?? null,
      forslag: tokens?.forslag ?? null,
    };
  }

  const status = (s: { status: number; feilkode: string | null }) =>
    `${s.status}${s.feilkode ? ` ${s.feilkode}` : ""}`;
  // Med `--del brev`, `--del cv` og `--del ats` kjøres gap-analysen én gang per par.
  const avhengig = valg.del !== "gap";
  const gapGanger = avhengig ? 1 : valg.ganger;

  const par: ParResultat[] = [];
  for (const { navn, body, fasit } of inndata) {
    const kjoringer: Kjoring[] = [];

    for (let nr = 1; nr <= gapGanger; nr++) {
      const { json, felles } = await kjorEn("gap", body);
      kjoringer.push({
        nr,
        ...felles,
        analyse: felles.feilkode === null ? (json as GapAnalyse) : null,
      });
      console.log(`${navn} ${avhengig ? "gap" : "kjøring"} ${nr}/${gapGanger}: ${status(felles)}`);
    }

    if (!avhengig) {
      par.push({ navn, fasit, kjoringer });
      continue;
    }

    const analyse = kjoringer[0]?.analyse;

    if (valg.del === "cv") {
      const cv: CvKjoring[] = [];
      if (analyse) {
        // Grunnlaget bygges som i appen, fra den uredigerte gap-analysen.
        const cvBody = { ...body, gap: lagGapGrunnlag(analyse) };
        for (let nr = 1; nr <= valg.ganger; nr++) {
          const { json, felles, forslag } = await kjorEn("cv", cvBody);
          const ok = felles.feilkode === null;
          cv.push({
            nr,
            ...felles,
            forslagFraModellen: ok ? forslag : null,
            forbedringer: ok ? (json as CvForbedringer) : null,
          });
          console.log(`${navn} cv ${nr}/${valg.ganger}: ${status(felles)}`);
        }
      } else {
        console.log(`${navn}: gap-analysen feilet, så ingen CV-forbedringer ble laget.`);
      }
      par.push({ navn, fasit, kjoringer, cv, cvTekst: body.cvTekst, annonse: body.annonse });
      continue;
    }

    if (valg.del === "ats") {
      const ats: AtsKjoring[] = [];
      if (analyse) {
        // Grunnlaget bygges som i appen, fra den uredigerte gap-analysen.
        const atsBody = { ...body, gap: lagGapGrunnlag(analyse) };
        for (let nr = 1; nr <= valg.ganger; nr++) {
          const { json, felles, forslag } = await kjorEn("ats", atsBody);
          const ok = felles.feilkode === null;
          ats.push({
            nr,
            ...felles,
            forslagFraModellen: ok ? forslag : null,
            forslag: ok ? (json as AtsForslagListe) : null,
          });
          console.log(`${navn} ats ${nr}/${valg.ganger}: ${status(felles)}`);
        }
      } else {
        console.log(`${navn}: gap-analysen feilet, så ingen ATS-forslag ble laget.`);
      }
      par.push({ navn, fasit, kjoringer, ats, cvTekst: body.cvTekst, annonse: body.annonse });
      continue;
    }

    const brev: BrevKjoring[] = [];
    if (analyse) {
      // B1: grunnlaget bygges som i appen, fra den uredigerte gap-analysen.
      const brevBody = { ...body, gap: lagGapGrunnlag(analyse) };
      for (let nr = 1; nr <= valg.ganger; nr++) {
        const { json, felles, byggerPaa } = await kjorEn("brev", brevBody);
        const ok = felles.feilkode === null;
        brev.push({
          nr,
          ...felles,
          byggerPaaFraModellen: ok ? byggerPaa : null,
          brev: ok ? (json as Soknadsbrev) : null,
        });
        console.log(`${navn} brev ${nr}/${valg.ganger}: ${status(felles)}`);
      }
    } else {
      console.log(`${navn}: gap-analysen feilet, så ingen brev ble skrevet.`);
    }

    par.push({ navn, fasit, kjoringer, brev, cvTekst: body.cvTekst });
  }

  const { commit, endringer } = gitInfo;
  const data: RapportData = {
    meta: {
      commit,
      endringer,
      leverandor: valg.leverandor,
      modell: valg.modell,
      dato: na().toISOString(),
      prisInn: valg.prisInn,
      prisUt: valg.prisUt,
      ganger: valg.ganger,
      mock: valg.mock,
      del: valg.del,
      ...(valg.testdata !== undefined && { testdata: valg.testdata }),
      // Brevprisene sendes som de er. Mangler de (en kjører utenfor repoet som bygger `Valg`
      // selv), viser rapporten brevkostnaden som ukjent, ikke som 0 kr.
      ...(valg.modellBrev !== undefined && { modellBrev: valg.modellBrev }),
      ...(valg.modellBrev !== undefined && valg.prisInnBrev !== undefined && { prisInnBrev: valg.prisInnBrev }),
      ...(valg.modellBrev !== undefined && valg.prisUtBrev !== undefined && { prisUtBrev: valg.prisUtBrev }),
    },
    sjekkliste,
    par,
  };

  return { rapport: lagRapport(data), data };
}

// Gir utgangskoden. `argv` og `env` er parametere, så testene kan sjekke at
// manglende nøkkel eller ugyldige flagg stopper før noe kall.
export async function main(
  argv: readonly string[] = process.argv.slice(2),
  env: Record<string, string | undefined> = process.env,
  {
    rapportmappe = RAPPORTMAPPE,
    na = () => new Date(),
  }: { rapportmappe?: string; na?: () => Date } = {},
): Promise<number> {
  const finnPar = (testdata?: string) =>
    testdata === undefined || existsSync(testdata) ? kjentePar(testdata) : [];
  const tolket = lesArgumenter(argv, finnPar, (l) => nokkel(env, l) !== "");
  if (!tolket.ok) {
    console.error(tolket.melding);
    return 1;
  }
  const { valg } = tolket;

  let klient: LlmKlient = mockKlient;
  if (!valg.mock) {
    const variabel = NOKKEL_VARIABEL[valg.leverandor];
    const verdi = nokkel(env, valg.leverandor);
    if (!verdi) {
      console.error(manglerNokkel(valg.leverandor));
      return 1;
    }
    // Bare de tre variablene, aldri hele `process.env`.
    const lag = (modell: string) =>
      lagEkteKlient({ LLM_LEVERANDOR: valg.leverandor, LLM_MODELL: modell, [variabel]: verdi });
    klient = lag(valg.modell);
    // Story 5.4 del A: med `--modell-brev` går brevet til en egen klient med samme
    // leverandør og nøkkel. Uten flagget er det én klient, som før.
    if (valg.modellBrev !== undefined) klient = kombinerKlienter(klient, lag(valg.modellBrev));
  }

  const dato = na();
  const { rapport, data } = await kjorTestsett(valg, klient, { na: () => dato });
  mkdirSync(rapportmappe, { recursive: true });
  const fil = skrivNyRapport(rapportmappe, rapportNavn(valg, dato), rapport);

  const alle = data.par.flatMap((p) => [
    ...p.kjoringer,
    ...(p.brev ?? []),
    ...(p.cv ?? []),
    ...(p.ats ?? []),
  ]);
  const feil = alle.filter((k) => k.feilkode !== null).length;
  console.log(`Rapporten er skrevet til ${fil} (${alle.length} kjøringer, ${feil} feil).`);

  // En måling der alle kjøringene feilet, er mislykket og gir utgangskode 1. Rapporten
  // skrives likevel, så feilkodene kan leses (Sondre, PR #14).
  if (alle.length > 0 && feil === alle.length) {
    console.error("Alle kjøringene feilet. Målingen er mislykket. Se feilkodene i rapporten.");
    return 1;
  }
  return 0;
}

// Kjøres bare som skript, ikke når testene importerer filen.
// På Windows kan stasjonsbokstaven ha ulik størrelse (for eksempel `c:` fra Git Bash).
const sti = (s: string) => (process.platform === "win32" ? s.toLowerCase() : s);
if (process.argv[1] && sti(path.resolve(process.argv[1])) === sti(fileURLToPath(import.meta.url))) {
  main().then(
    (kode) => {
      process.exitCode = kode;
    },
    (feil: unknown) => {
      console.error("Testsettet stoppet:", feil instanceof Error ? feil.message : feil);
      process.exitCode = 1;
    },
  );
}
