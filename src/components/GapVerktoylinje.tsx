"use client";

import { Verktoylinje } from "@/components/Verktoylinje";
import { FANENAVN } from "@/lib/okt/tilstand";

export const FANENAVN_GAP = FANENAVN.gap;

// Verktøylinjen i gap-fanen (FR-19, FR-20, UX-DR11, UX-DR18). Den felles verktøylinjen
// står i `Verktoylinje.tsx`, og brevfanen bruker den samme.
export function GapVerktoylinje() {
  return <Verktoylinje resultatdel="gap" />;
}
