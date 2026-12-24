import type { CSSProperties } from "react";
import type { Recipe } from "@/lib/recipe";

export const accent = (r: Recipe) =>
  ({ "--accent": `light-dark(${r.accent.light}, ${r.accent.dark})` }) as CSSProperties;
