import type { Recipe } from "@/lib/recipe";
import { duck } from "./duck";
import { potatoes } from "./potatoes";

export const recipes: Recipe[] = [duck, potatoes];

export const findRecipe = (slug: string) => recipes.find(r => r.slug === slug);
