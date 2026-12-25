import type { Metadata } from "next";
import Link from "next/link";
import Glyph from "@/components/Glyph";
import { accent } from "@/components/accent";
import { layout, type Cell } from "@/lib/recipe";
import { duck } from "@/recipes/duck";

export const metadata: Metadata = {
  title: "How to read them",
  description: "Tabular Recipe Notation in four rules, and how this site draws it."
};

const plan = layout(duck.parts[1].root);
const rules: { title: string; body: string; pick: (c: Cell) => boolean }[] = [
  {
    title: "Each row starts with an ingredient",
    body: "The left column is your shopping list and your prep list. This sauce has six rows.",
    pick: c => c.type === "ingredient"
  },
  {
    title: "A step acts on every row it touches",
    body: "The first step spans three rows, so plums, wine, and stock simmer together. Nothing else is in the pan yet.",
    pick: c => c.col <= 1 && c.row < 3 && c.type !== "gap"
  },
  {
    title: "Time moves to the right",
    body: "The butter sits by itself until the last column. A blank stretch means leave it alone until its step comes up.",
    pick: c => c.row === plan.rows - 1
  },
  {
    title: "The last cell is dinner",
    body: "It spans every row, because by then everything is in it.",
    pick: c => c.col === plan.cols - 1
  }
];

export default function Notation() {
  return (
    <article className="notation" style={accent(duck)}>
      <header className="title">
        <div>
          <h1>Four rules and you can read any of them</h1>
          <p>It’s called Tabular Recipe Notation. The example is the plum cranberry sauce that goes with the duck.</p>
        </div>
      </header>

      <ol className="rules">
        {rules.map(r => (
          <li key={r.title}>
            <Glyph plan={plan} pick={r.pick} />
            <h2>{r.title}</h2>
            <p>{r.body}</p>
          </li>
        ))}
      </ol>

      <section className="split">
        <div>
          <h2>Why bother</h2>
          <p>
            A paragraph hides what can happen at the same time. In a table, steps that don’t share a row
            don’t depend on each other, so you can see that the marinade can be whisked while the duck renders.
          </p>
          <p>
            While you cook, click a step to cross it off. The bar at the bottom of each recipe lists
            whatever has all its inputs ready.
          </p>
        </div>
        <div>
          <h2>Where it came from</h2>
          <p>
            Michael Chu worked it out as shorthand for his own recipe notes and has used it on{" "}
            <a href="https://www.cookingforengineers.com">Cooking For Engineers</a> since the site began in 2004.
          </p>
        </div>
      </section>

      <section className="source">
        <h2>How this site draws it</h2>
        <p>
          Each recipe is stored as a tree of steps. A step’s column is one more than the deepest thing it
          depends on, and its height is the number of ingredients beneath it. That’s the whole layout algorithm.
        </p>
        <pre tabIndex={0}>{`const depth = node =>
  isStep(node) ? 1 + Math.max(...node.from.map(depth)) : 0;`}</pre>
      </section>
      <p className="back"><Link href="/#recipes">See the recipes</Link></p>
    </article>
  );
}
