import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import RecipeSheet from "@/components/RecipeSheet";
import { accent } from "@/components/accent";
import { formatNumber, ingredientText, inOrder, layouts, stats, type Ingredient, type Step } from "@/lib/recipe";
import { findRecipe, recipes } from "@/recipes";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => recipes.map(r => ({ slug: r.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const recipe = findRecipe((await params).slug);
  return recipe ? { title: recipe.title, description: recipe.summary } : {};
}

export default async function RecipePage({ params }: Props) {
  const recipe = findRecipe((await params).slug);
  if (!recipe) notFound();
  const s = stats(recipe);
  const plans = layouts(recipe);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.title,
    description: recipe.summary,
    author: { "@type": "Person", name: "Noah Love" },
    recipeYield: `${formatNumber(recipe.serves)} servings`,
    recipeIngredient: plans.flatMap(p =>
      p.cells.filter(c => c.type === "ingredient").map(c => ingredientText(c.node as Ingredient))
    ),
    recipeInstructions: plans.map((p, i) => ({
      "@type": "HowToSection",
      name: recipe.parts[i].title,
      itemListElement: inOrder(p).map(c => {
        const step = c.node as Step;
        return { "@type": "HowToStep", name: step.verb, text: step.detail ?? step.verb };
      })
    }))
  };

  return (
    <article className="recipe" style={accent(recipe)}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <header className="title">
        <div>
          <h1>{recipe.title}</h1>
          <p>{recipe.summary}</p>
        </div>
        <dl className="block">
          <div><dt>Ingredients</dt><dd>{s.ingredients}</dd></div>
          <div><dt>Steps</dt><dd>{s.steps}</dd></div>
          <div><dt>Longest chain</dt><dd>{s.longest}</dd></div>
          <div><dt>Starting points</dt><dd>{s.starts}</dd></div>
        </dl>
      </header>

      <RecipeSheet recipe={recipe} />

      {recipe.notes?.map(n => (
        <aside key={n.title} className="note">
          <h2>{n.title}</h2>
          <p>{n.body}</p>
        </aside>
      ))}
      <p className="back"><Link href="/#recipes">All recipes</Link></p>
    </article>
  );
}
