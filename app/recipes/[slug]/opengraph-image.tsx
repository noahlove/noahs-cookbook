import { notFound } from "next/navigation";
import { card, size } from "@/lib/og";
import { findRecipe } from "@/recipes";

export { size };
export const contentType = "image/png";
export const alt = "The recipe’s table with the words taken out";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const recipe = findRecipe((await params).slug);
  if (!recipe) notFound();
  return card(recipe, recipe.title);
}
