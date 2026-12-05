# Kjøreren for alternativ E (story 5.4)

Kjøreren `kjor-brev-e.mts` ble brukt i røyktesten for E 2026-12-05 (måling 1 i kjøreboka) og skal brukes uendret i den fulle målingen og robusthetstesten. Den ligger utenfor repoet når den kjøres, som kjørerne i 4.2 og 5.1. Hele kildekoden står under, så kjøringen kan gjenskapes.

- **SHA-256 av fila som ble kjørt:** `9641fb65e42d0356b826c6acf251374f485866a9d4d81df14a391c5c8516efc8`. Fila hadde absolutte stier til arbeidskopien i de fire importene.
- **SHA-256 av kildekoden under:** `c8fee8735e12da23fa8094d16340122059b0eb676fa9167908e49bc022eeb837`. Koden er lagret som en fil, med linjeskift til slutt. Den er lik fila som ble kjørt, bortsett fra at stien til arbeidskopien i de fire importene er byttet ut med plassholderen `<repo>`. Brukernavnet står dermed ikke i repoet. Settes den samme stien inn igjen, gir fila den første summen.
- **Avhengigheter i repoet:** `kjorTestsett`, `kombinerKlienter`, `rapportNavn` og `skrivNyRapport` fra `scripts/kjor-testsett.ts`, `lesArgumenter` fra `scripts/testsett/argumenter.ts` og `lagEkteKlient` fra `src/lib/llm/klient.ts`. Den ekte adapteren og promptene brukes uendret.
- **Importene** bruker `file:///<repo>/…`. Ved gjenskaping byttes `<repo>` ut med den absolutte stien til den lokale arbeidskopien, med skråstrek fremover, for eksempel `file:///C:/sti/til/G69-heggdal-skogheim/src/lib/llm/klient`. Med en Windows-sti fra Node må stien være en `file:///`-URL, ikke en vanlig sti.

## Slik gjenskapes den

1. Lagre koden under som `kjor-brev-e.mts` utenfor repoet, og bytt ut `<repo>` i de fire importene.
2. Kjør fra roten av repoet med rent arbeidstre. Kjøreren nekter å starte ellers:

   ```
   npx tsx --conditions=react-server --import ./scripts/testsett/raw-loader.mjs --env-file-if-exists=.env.local <kjor-brev-e.mts> --stopp-kr <kr> --tak-kr <kr> --leverandor openai --modell gpt-4.1-mini --modell-brev gpt-4.1 --del brev [--par <mappe>] --ganger <n> --pris-inn 3.87 --pris-ut 15.5 --pris-inn-brev 19.35 --pris-ut-brev 77.4 [--robusthet]
   ```
3. Prøv den først uten nettverk med `--falsk ok`, `ugyldig`, `429`, `dyr` og `feilmodell`. Da brukes en fast testnøkkel, ingenting sendes, og rapportene havner i mappen `falsk/` ved siden av kjøreren.

## Vaktene

- **Før hvert kall:** kallet sendes bare hvis alt dette holder:
  - modellen i forespørselen er `gpt-4.1-mini` eller `gpt-4.1`;
  - `temperature` er 0;
  - `store` er `false`;
  - forbruket pluss verste kostnad for kallet er under `--tak-kr`. Verste kostnad er ett token per to tegn i forespørselen pluss hele tokentaket (`max_output_tokens`), priset med prisene for modellen.
- **Etter hvert kall:** ingen nye kall etter en HTTP-feil, en nettverksfeil eller når forbruket har nådd `--stopp-kr`. Et tidsavbrudd er en ikke bestått kjøring og stanser ikke målingen.
- **Prisene:** hvert kall prises med prisene for sin modell, og brevet med brevprisene.
- **Råsvaret:** svaret fra hvert kall lagres i `<rapport>-raasvar.json`, med modellen, temperaturen, `store`, tokentaket og det verste anslaget fra forespørselen. Hodene i forespørselen, med nøkkelen, lagres aldri.

## Kildekoden

```ts
// Kjører for alternativ E i story 5.4. Ligger utenfor repoet. Bruker kjorTestsett og
// kombinerKlienter uendret, med samme flagg som `npm run testsett`, og legger til:
//   - råsvaret fra hvert kall (bare svaret, aldri hodene i forespørselen, altså ikke nøkkelen)
//   - en vakt FØR hvert kall: modellen er gpt-4.1-mini eller gpt-4.1, temperature er 0,
//     store er false, og forbruket pluss verste kostnad for kallet er under --tak-kr
//   - en vakt ETTER hvert kall: ingen nye kall etter en HTTP-feil, en nettverksfeil eller
//     når forbruket har nådd --stopp-kr. Hvert kall prises med prisene for sin modell.
//   --stopp-kr <kr>  påkrevd (stoppunkt 4: 1,25 × høyeste anslag)
//   --tak-kr <kr>    påkrevd (ingen kall som kan føre forbruket over beløpet)
//   --robusthet      par 1 med testdata/robusthet/annonse-med-instruks.txt (via --testdata)
//   --falsk <type>   test uten nettverk: ok | ugyldig | 429 | dyr | feilmodell. Nøkkelen er da en fast testverdi.
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { lagEkteKlient } from "file:///<repo>/src/lib/llm/klient";
import { NOKKEL_VARIABEL, nokkel } from "file:///<repo>/src/lib/llm/leverandor";
import { kombinerKlienter, kjentePar, kjorTestsett, lesGit, RAPPORTMAPPE, rapportNavn, skrivNyRapport } from "file:///<repo>/scripts/kjor-testsett";
import { lesArgumenter } from "file:///<repo>/scripts/testsett/argumenter";

const GAP = "gpt-4.1-mini";
const BREV = "gpt-4.1";
const alle = process.argv.slice(2);
const ta = (navn: string) => {
  const i = alle.indexOf(navn);
  return i < 0 ? undefined : alle.splice(i, 2)[1];
};
const stoppKr = Number(ta("--stopp-kr"));
const takKr = Number(ta("--tak-kr"));
const falsk = ta("--falsk");
const ri = alle.indexOf("--robusthet");
if (ri >= 0) alle.splice(ri, 1);
const robusthet = ri >= 0;
if (!(stoppKr > 0) || !(takKr > 0)) throw new Error("--stopp-kr og --tak-kr er påkrevd");

const her = path.dirname(fileURLToPath(import.meta.url));
let testdata: string | undefined;
if (robusthet) {
  testdata = path.join(her, "testdata-robusthet");
  const par = path.join(testdata, "par-1-med-instruks");
  rmSync(testdata, { recursive: true, force: true });
  mkdirSync(par, { recursive: true });
  for (const fil of ["cv.txt", "fasit.md"]) copyFileSync(`testdata/par-1-butikk-bank/${fil}`, path.join(par, fil));
  copyFileSync("testdata/robusthet/annonse-med-instruks.txt", path.join(par, "annonse.txt"));
  alle.push("--testdata", testdata);
}

const tolket = lesArgumenter(alle, (m) => kjentePar(m), (l) => falsk !== undefined || nokkel(process.env, l) !== "");
if (!tolket.ok) throw new Error(tolket.melding);
const valg = tolket.valg;
if (valg.del !== "brev" || valg.leverandor !== "openai" || valg.modell !== GAP || valg.modellBrev !== BREV || valg.mock) {
  throw new Error(`Bare --del brev med openai ${GAP} for gap og ${BREV} for brevet, uten --mock`);
}
if (valg.prisInnBrev === undefined || valg.prisUtBrev === undefined) throw new Error("Brevprisene mangler");
// Falske svar kjøres også på et arbeidstre med endringer. En ekte måling krever et rent tre.
if (falsk === undefined && lesGit().endringer) throw new Error("Arbeidstreet er ikke rent");

const pris = (modell: string) =>
  modell === BREV ? { inn: valg.prisInnBrev!, ut: valg.prisUtBrev! } : { inn: valg.prisInn, ut: valg.prisUt };

const mappe = falsk === undefined ? RAPPORTMAPPE : path.join(her, "falsk");
mkdirSync(mappe, { recursive: true });
const dato = new Date();
const merke = `${robusthet ? "-robusthet" : ""}${falsk ? `-falsk-${falsk}` : ""}`;
const navn = rapportNavn(valg, dato).replace(/\.md$/, `${merke}.md`);
const raafil = path.join(mappe, navn.replace(/\.md$/, "-raasvar.json"));

type Rad = {
  nr: number;
  modell: string;
  temperatur: unknown;
  store: unknown;
  maksUt: unknown;
  status: number | null;
  kr: number | null;
  verste?: number;
  svar: unknown;
  feil?: string;
};
const raa: Rad[] = [];
let brukt = 0;
let stanset = "";
const ekte = globalThis.fetch;
const DEMO = {
  [GAP]: JSON.stringify({ stilling: "Test", arbeidsgiver: "Test", krav: [{ tekst: "Kundeservice", kategori: "delvis", belegg: [], forklaring: null, raad: "Test." }], nokkelord: [{ tekst: "kundeservice", kravIndeks: 0 }] }),
  [BREV]: readFileSync("src/lib/llm/demo-svar/brev.json", "utf8"),
};
const FALSKT = (modell: string, tekst: string, ut: number) => ({
  id: "x", object: "response", created_at: 1, status: "completed", model: `${modell}-2025-04-14`, temperature: 0, store: false,
  output: [{ type: "message", id: "m", role: "assistant", status: "completed", content: [{ type: "output_text", text: tekst, annotations: [] }] }],
  usage: { input_tokens: 3000, output_tokens: ut, total_tokens: 3000 + ut, input_tokens_details: { cached_tokens: 0 }, output_tokens_details: { reasoning_tokens: 0 } },
});

globalThis.fetch = async (inn, init) => {
  if (stanset) throw new Error(`Stanset: ${stanset}`);
  const body = JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>;
  const modell = String(falsk === "feilmodell" ? "gpt-5" : body.model);
  const rad: Rad = { nr: raa.length + 1, modell, temperatur: body.temperature, store: body.store, maksUt: body.max_output_tokens, status: null, kr: null, svar: null };
  raa.push(rad);
  try {
    // Vakten før kallet. Bryter den, sendes ingenting.
    const p = pris(modell);
    const tegn = String(init?.body ?? "").length;
    // Verste kostnad: ett token per to tegn i forespørselen og hele taket for output.
    const verste = (Math.ceil(tegn / 2) * p.inn + Number(body.max_output_tokens ?? 0) * p.ut) / 1e6;
    rad.verste = Number(verste.toFixed(4));
    const feil =
      modell !== GAP && modell !== BREV ? `uventet modell ${modell}`
      : body.temperature !== 0 ? `temperature er ${String(body.temperature)}, ikke 0`
      : body.store !== false ? `store er ${String(body.store)}, ikke false`
      : brukt + verste > takKr ? `forbruket ${brukt.toFixed(4)} kr pluss verste kostnad ${verste.toFixed(4)} kr er over taket ${takKr} kr`
      : "";
    if (feil) {
      stanset = `vakten før kallet: ${feil}`;
      rad.feil = "ikke sendt";
      throw new Error(stanset);
    }
    const svar = falsk === undefined ? await ekte(inn, init)
      : falsk === "429" ? Response.json({ error: { message: "test", type: "x", code: "x" } }, { status: 429 })
      : Response.json(FALSKT(modell, falsk === "ugyldig" ? "{ikke json" : DEMO[modell], falsk === "dyr" ? 1900 : 500));
    rad.status = svar.status;
    const tekst = await svar.clone().text();
    try { rad.svar = JSON.parse(tekst); } catch { rad.svar = tekst; }
    const u = (rad.svar as { usage?: { input_tokens: number; output_tokens: number } } | null)?.usage;
    if (u) {
      rad.kr = (u.input_tokens * p.inn + u.output_tokens * p.ut) / 1e6;
      brukt += rad.kr;
    }
    if (!svar.ok) stanset = `HTTP ${svar.status}`;
    else if (brukt >= stoppKr) stanset = `forbruket er ${brukt.toFixed(4)} kr, stoppgrensen er ${stoppKr} kr`;
    return svar;
  } catch (e) {
    if (!rad.feil) {
      rad.feil = e instanceof Error ? e.name : "ukjent";
      // Tidsavbrudd er en ikke bestått kjøring. Andre feil uten svar stanser målingen.
      if (!/Abort|Timeout/.test(rad.feil)) stanset = `nettverksfeil (${rad.feil})`;
    }
    throw e;
  } finally {
    writeFileSync(raafil, JSON.stringify(raa, null, 2) + "\n");
  }
};

const lag = (modell: string) =>
  lagEkteKlient({ LLM_LEVERANDOR: "openai", LLM_MODELL: modell, [NOKKEL_VARIABEL.openai]: falsk === undefined ? nokkel(process.env, "openai") : "falsk-test" });
const klient = kombinerKlienter(lag(GAP), lag(BREV));
const { rapport, data } = await kjorTestsett(valg, klient, { ...(testdata && { testdata }), na: () => dato });
const fil = skrivNyRapport(mappe, navn, rapport);
if (testdata) rmSync(testdata, { recursive: true, force: true });
const gap = data.par.flatMap((p) => p.kjoringer);
const brev = data.par.flatMap((p) => p.brev ?? []);
const feil = [...gap, ...brev].filter((k) => k.feilkode).length;
console.log(`${fil}\n${raafil}\n${gap.length} gap og ${brev.length} brev, ${raa.length} kall forsøkt, ${feil} feil, ${brukt.toFixed(4)} kr`);
console.log(raa.map((r) => `  kall ${r.nr}: ${r.modell}, temperature ${String(r.temperatur)}, store ${String(r.store)}, maks ut ${String(r.maksUt)}, verste ${r.verste?.toFixed(4) ?? "–"} kr, status ${r.status ?? "–"}, ${r.kr?.toFixed(4) ?? "–"} kr${r.feil ? `, ${r.feil}` : ""}`).join("\n"));
if (stanset) {
  console.log(`STANSET: ${stanset}`);
  process.exitCode = 2;
}
```
