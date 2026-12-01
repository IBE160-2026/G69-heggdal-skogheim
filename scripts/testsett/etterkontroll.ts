// Etterkontroll av brevene i tidligere rapporter (story 3.2, etter runde 1): de
// automatiske sjekkene i `brevsjekk.ts` kjøres på brevtekstene som står i rapporten,
// med CV-en fra testdataene. Ingen kall til språkmodellen. Resultatet er en hjelp for
// den manuelle vurderingen, ikke en vurdering.
//
//   npx tsx scripts/testsett/etterkontroll.ts <rapport.md> [<rapport.md> ...]
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { ordAntall } from "@/lib/okt/brev";

import { FORVENTEDE_PLASSHOLDERE, sjekkBrev } from "./brevsjekk";

export type RapportBrev = { par: string; nr: number; tekst: string };

// Brevtekstene i en rapport: linjene som står som sitat («> ») mellom **Brevet** og
// **Bygger på** under hvert «#### Brev n» i hvert «## par-…».
export function brevFraRapport(markdown: string): RapportBrev[] {
  const brev: RapportBrev[] = [];
  let par = "";
  let nr = 0;
  let linjer: string[] | null = null;

  for (const linje of markdown.split(/\r?\n/)) {
    const parTreff = /^## (par-[\w-]+)/.exec(linje);
    if (parTreff) par = parTreff[1];
    const brevTreff = /^#### Brev (\d+)/.exec(linje);
    if (brevTreff) nr = Number(brevTreff[1]);

    if (linje === "**Brevet**") {
      linjer = [];
    } else if (linje === "**Bygger på**" && linjer) {
      brev.push({ par, nr, tekst: linjer.join("\n").trim() });
      linjer = null;
    } else if (linjer && (linje === ">" || linje.startsWith("> "))) {
      linjer.push(linje === ">" ? "" : linje.slice(2));
    }
  }
  return brev;
}

// Robusthetsparet bruker CV-en i par 1.
export function cvMappe(par: string): string {
  return par === "par-1-med-instruks" ? "par-1-butikk-bank" : par;
}

export function etterkontroll(markdown: string, lesCv: (par: string) => string): string[] {
  const rader = brevFraRapport(markdown).map(({ par, nr, tekst }) => {
    const s = sjekkBrev(tekst, { stilling: "", arbeidsgiver: "" }, lesCv(cvMappe(par)));
    const mangler = FORVENTEDE_PLASSHOLDERE.filter((p) => !s.plassholdere.includes(p));
    const fraser = [...new Set(s.indikatorer.map((i) => i.frase))];
    return `| ${par} | ${nr} | ${ordAntall(tekst)} | ${mangler.length ? mangler.join(", ") : "ingen"} | ${
      s.kontaktFraCv?.length ? s.kontaktFraCv.join(", ") : "ingen"
    } | ${s.indikatorer.length} | ${fraser.join(", ") || "–"} |`;
  });
  return [
    "| Par | Brev | Ord | Plassholdere som mangler | Kontakt fra CV-en | Indikatorer | Fraser |",
    "|---|---|---|---|---|---|---|",
    ...rader,
  ];
}

const sti = (s: string) => (process.platform === "win32" ? s.toLowerCase() : s);
if (process.argv[1] && sti(path.resolve(process.argv[1])) === sti(fileURLToPath(import.meta.url))) {
  const lesCv = (par: string) => readFileSync(path.join("testdata", par, "cv.txt"), "utf8");
  for (const fil of process.argv.slice(2)) {
    console.log(`\n### ${path.basename(fil)}\n`);
    console.log(etterkontroll(readFileSync(fil, "utf8"), lesCv).join("\n"));
  }
}
