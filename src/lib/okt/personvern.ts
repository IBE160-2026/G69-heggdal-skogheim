import type { LeverandorInfo, Modus } from "@/lib/kontrakt/status";

// I demomodus sendes ingenting til en språkmodell, fordi eksempelet bruker lagrede svar.
// Da nevnes verken leverandør eller lagringsperiode (A12 i sluttgjennomgangen).
export function overforingstekst(
  leverandor: LeverandorInfo | null,
  modus: Modus | null,
): string {
  if (modus === "demo") {
    return "I demomodus sendes ingenting til en språkmodell. Eksempelet bruker lagrede svar.";
  }
  if (!leverandor) return "CV-teksten sendes til en ekstern språkmodell.";

  const sendes = `CV-teksten sendes til ${leverandor.navn} i ${leverandor.land}.`;

  return leverandor.tredjeland
    ? `${sendes} Det betyr at opplysningene overføres ut av EØS.`
    : sendes;
}

// Bare OpenAI oppgir en periode for logger mot misbruk (opptil 30 dager). Mistral AI sier
// i databehandleravtalen at API-data kan behandles for å oppdage misbruk, men oppgir ingen
// periode (https://legal.mistral.ai/terms/data-processing-addendum, kontrollert 2026-12-03).
// Uten kjent periode nevnes ingen.
const LAGRINGSPERIODE: Record<string, string> = { OpenAI: "i opptil 30 dager " };

const LAGRER_INGENTING = "Appen lagrer ingenting, og alt er borte når du lukker fanen.";

export function lagringstekst(
  leverandor: LeverandorInfo | null,
  modus: Modus | null,
): string {
  if (modus === "demo") return LAGRER_INGENTING;

  const hvem = leverandor ? leverandor.navn : "Språkmodellen";
  const periode = leverandor ? (LAGRINGSPERIODE[leverandor.navn] ?? "") : "";
  const verb = periode ? "beholde" : "behandle";

  return `${LAGRER_INGENTING} ${hvem} kan likevel ${verb} teksten ${periode}for å oppdage misbruk.`;
}
