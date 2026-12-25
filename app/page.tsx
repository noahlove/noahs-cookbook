import Link from "next/link";
import Glyph from "@/components/Glyph";
import RecipeSheet from "@/components/RecipeSheet";
import { accent } from "@/components/accent";
import { layouts, stats } from "@/lib/recipe";
import { recipes } from "@/recipes";
import { potatoes } from "@/recipes/potatoes";

export default function Home() {
  return (
    <>
      <section className="hero" style={accent(potatoes)}>
        <div className="hero-words">
          <h1>Dinner is a dependency graph.</h1>
          <p>
            So every recipe here is a table. Ingredients go down the left, time runs to the right, and
            a step combines whatever it touches.
          </p>
        </div>
        <RecipeSheet recipe={potatoes} preview />
        <p className="under">
          <Link href={`/recipes/${potatoes.slug}`}>Cook the {potatoes.title.toLowerCase()}</Link>
          <span className="hint">Point at a step, or tap it, to see everything that goes into it.</span>
        </p>
      </section>

      <section className="index" id="recipes">
        <h2>Every recipe has a shape</h2>
        <p className="lede">Take the words out of the table and this is what’s left. Wide ones take planning. Tall ones take shopping.</p>
        <ul>
          {recipes.map(r => {
            const s = stats(r);
            return (
              <li key={r.slug} style={accent(r)}>
                <Link href={`/recipes/${r.slug}`}>
                  <div className="shapes">
                    {layouts(r).map((plan, i) => <Glyph key={i} plan={plan} />)}
                  </div>
                  <h3>{r.title}</h3>
                  <p>{r.summary}</p>
                  <p className="facts">{s.ingredients} ingredients, {s.steps} steps, {s.longest} deep</p>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
