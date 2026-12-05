import { type Leverandor, NOKKEL_VARIABEL, STANDARD_MODELL } from "@/lib/llm/leverandor";

export function manglerNokkel(leverandor: Leverandor): string {
  return `Mangler ${NOKKEL_VARIABEL[leverandor]}. Legg nøkkelen i .env.local, eller kjør med --mock for en tørrkjøring uten nøkkel.`;
}

// Flaggene til `npm run testsett` (story 2.4). Prisene er kroner per million
// tokens. De er påkrevd ved ekte kjøring og står aldri i koden.
// Delen som måles (story 3.2). `brev` kjører én gap-analyse per par og så brevet
// `ganger` ganger på det samme grunnlaget (B1). `cv` gjør det samme for
// CV-forbedringene (del B av story 4.1), og `ats` for ATS-forslagene (del B av story 4.2).
export type Del = "gap" | "brev" | "cv" | "ats";

export const DELER: readonly Del[] = ["gap", "brev", "cv", "ats"];

export type Valg = {
  leverandor: Leverandor;
  modell: string;
  ganger: number;
  // `null` betyr alle parene.
  par: string | null;
  mock: boolean;
  prisInn: number;
  prisUt: number;
  del: Del;
  // Mappen med testparene (story 5.1). Uten flagget brukes `testdata`.
  testdata?: string;
  // Story 5.4 del A: egen modell og egne priser for brevkallene, bare med `--del brev`.
  // Gap-analysen bruker fortsatt `modell`, `prisInn` og `prisUt`. Uten `--modell-brev`
  // er feltene ikke med, og testsettet er som før.
  modellBrev?: string;
  prisInnBrev?: number;
  prisUtBrev?: number;
};

export type Tolket = { ok: true; valg: Valg } | { ok: false; melding: string };

export const STANDARD_GANGER = 3;

export const BRUK = `Bruk: npm run testsett -- --leverandor mistral|openai [valg]

  --leverandor mistral|openai  påkrevd
  --modell <navn>              standard mistral-medium-latest eller gpt-4.1-mini
  --del gap|brev|cv|ats        delen som måles (standard gap). brev, cv og ats kjører
                               én gap-analyse per par og så brevet, CV-forbedringene
                               eller ATS-forslagene --ganger ganger på det samme
                               grunnlaget
  --ganger <antall>            kjøringer per par, heltall fra 1 (standard ${STANDARD_GANGER})
  --par <mappe>                bare ett par, for eksempel par-2-it-support
  --testdata <mappe>           mappen med testparene, for eksempel testdata/sluttmaling
                               (standard testdata). Bare parene i mappen kjøres
  --pris-inn <kr>              kroner per million input-tokens (påkrevd uten --mock)
  --pris-ut <kr>               kroner per million output-tokens (påkrevd uten --mock)
  --modell-brev <navn>         egen modell for brevkallene, bare med --del brev.
                               Gap-analysen bruker fortsatt --modell
  --pris-inn-brev <kr>         kroner per million input-tokens for brevet (påkrevd
                               med --modell-brev uten --mock)
  --pris-ut-brev <kr>          kroner per million output-tokens for brevet (påkrevd
                               med --modell-brev uten --mock)
  --mock                       tørrkjøring med demosvaret, uten nøkkel og nettverk`;

const MED_VERDI = new Set([
  "leverandor",
  "modell",
  "ganger",
  "par",
  "pris-inn",
  "pris-ut",
  "del",
  "testdata",
  "modell-brev",
  "pris-inn-brev",
  "pris-ut-brev",
]);

function feil(melding: string): Tolket {
  return { ok: false, melding: `${melding}\n\n${BRUK}` };
}

// Et ikke-negativt tall med punktum eller komma som desimaltegn.
function pris(tekst: string): number | null {
  return /^\d+([.,]\d+)?$/.test(tekst) ? Number(tekst.replace(",", ".")) : null;
}

// `harNokkel` sjekkes før prisene ved ekte kjøring, så en manglende nøkkel gir
// nøkkelmeldingen og ikke meldingen om priser.
export function lesArgumenter(
  argv: readonly string[],
  finnPar: readonly string[] | ((testdata?: string) => readonly string[]),
  harNokkel?: (leverandor: Leverandor) => boolean,
): Tolket {
  const verdier = new Map<string, string>();
  let mock = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (!arg.startsWith("--")) return feil(`Ukjent argument: ${arg}`);
    const [navn, innebygd] = arg.slice(2).split(/=([^]*)/, 2);

    if (navn === "mock" && innebygd === undefined) {
      mock = true;
      continue;
    }
    if (!MED_VERDI.has(navn)) return feil(`Ukjent flagg: --${navn}`);
    if (verdier.has(navn)) return feil(`--${navn} er oppgitt mer enn én gang.`);

    const verdi = innebygd ?? argv[++i];
    if (verdi === undefined || verdi === "" || (innebygd === undefined && verdi.startsWith("--"))) {
      return feil(`--${navn} mangler en verdi.`);
    }
    verdier.set(navn, verdi.trim());
  }

  const leverandor = verdier.get("leverandor")?.toLowerCase();
  if (leverandor === undefined) return feil("--leverandor er påkrevd.");
  if (leverandor !== "mistral" && leverandor !== "openai") {
    return feil(`Ukjent leverandør: ${leverandor}. Velg mistral eller openai.`);
  }
  if (!mock && harNokkel && !harNokkel(leverandor)) {
    return { ok: false, melding: manglerNokkel(leverandor) };
  }

  const gangerTekst = verdier.get("ganger");
  let ganger = STANDARD_GANGER;
  if (gangerTekst !== undefined) {
    if (!/^\d+$/.test(gangerTekst) || Number(gangerTekst) < 1) {
      return feil(`--ganger må være et heltall fra 1, ikke ${gangerTekst}.`);
    }
    ganger = Number(gangerTekst);
  }

  const delTekst = verdier.get("del")?.toLowerCase() ?? "gap";
  const del = DELER.find((d) => d === delTekst);
  if (del === undefined) return feil(`Ukjent del: ${delTekst}. Velg gap, brev, cv eller ats.`);

  const testdata = verdier.get("testdata");
  const kjentePar = typeof finnPar === "function" ? finnPar(testdata) : finnPar;
  if (testdata !== undefined && kjentePar.length === 0) {
    return feil(`Fant ingen testpar i mappen ${testdata}.`);
  }

  const par = verdier.get("par") ?? null;
  if (par !== null && !kjentePar.includes(par)) {
    return feil(`Ukjent par: ${par}. Kjente par: ${kjentePar.join(", ")}.`);
  }

  const priser: Record<"pris-inn" | "pris-ut", number> = { "pris-inn": 0, "pris-ut": 0 };
  for (const navn of ["pris-inn", "pris-ut"] as const) {
    const tekst = verdier.get(navn);
    if (tekst === undefined) {
      if (!mock) {
        return feil(`--${navn} er påkrevd ved ekte kjøring (kroner per million tokens).`);
      }
      continue;
    }
    const tall = pris(tekst);
    if (tall === null) {
      return feil(`--${navn} må være et tall som er 0 eller større, ikke ${tekst}.`);
    }
    priser[navn] = tall;
  }

  // Story 5.4 del A: brevmodellen og brevprisene. Sjekkes etter de vanlige prisene, så
  // meldingene for dem kommer først, som før.
  const modellBrev = verdier.get("modell-brev");
  // Bare mellomrom blir tomt etter trim, og en tom modell ville gitt standardmodellen i stillhet.
  if (modellBrev === "") return feil("--modell-brev mangler en verdi.");
  if (modellBrev !== undefined && del !== "brev") return feil("--modell-brev gjelder bare --del brev.");
  const brevpriser: Record<"pris-inn-brev" | "pris-ut-brev", number> = { "pris-inn-brev": 0, "pris-ut-brev": 0 };
  for (const navn of ["pris-inn-brev", "pris-ut-brev"] as const) {
    const tekst = verdier.get(navn);
    if (tekst === undefined) {
      if (modellBrev !== undefined && !mock) {
        return feil(`--${navn} er påkrevd ved ekte kjøring med --modell-brev (kroner per million tokens).`);
      }
      continue;
    }
    if (modellBrev === undefined) return feil(`--${navn} krever --modell-brev.`);
    const tall = pris(tekst);
    if (tall === null) {
      return feil(`--${navn} må være et tall som er 0 eller større, ikke ${tekst}.`);
    }
    brevpriser[navn] = tall;
  }

  return {
    ok: true,
    valg: {
      leverandor,
      modell: verdier.get("modell") || STANDARD_MODELL[leverandor],
      ganger,
      par,
      mock,
      prisInn: priser["pris-inn"],
      prisUt: priser["pris-ut"],
      del,
      ...(testdata !== undefined && { testdata }),
      ...(modellBrev !== undefined && {
        modellBrev,
        prisInnBrev: brevpriser["pris-inn-brev"],
        prisUtBrev: brevpriser["pris-ut-brev"],
      }),
    },
  };
}
