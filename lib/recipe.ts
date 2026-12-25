export type Quantity = {
  n: number;
  max?: number;
  unit?: string;
  also?: { n: number; unit: string };
};

export type Ingredient = {
  kind: "ingredient";
  /** A string, or [singular, plural] when the name has to agree with a scaled amount. */
  name: string | [string, string];
  amount?: Quantity;
  note?: string;
};

export type Step = {
  kind: "step";
  verb: string;
  detail?: string;
  /** A small lookup table inside the cell, such as sous vide times by thickness. */
  lookup?: { title: string; rows: [string, string][] };
  /** Verbs of steps in other parts that must finish before this one starts. */
  after?: string[];
  from: Node[];
};

export type Node = Ingredient | Step;

export type Part = { title: string; setup?: string; root: Step };

export type Recipe = {
  slug: string;
  title: string;
  summary: string;
  serves: number;
  servesNote?: string;
  accent: { light: string; dark: string };
  parts: Part[];
  notes?: { title: string; body: string }[];
};

export const ing = (
  amount: Quantity | undefined,
  name: Ingredient["name"],
  note?: string
): Ingredient => ({ kind: "ingredient", amount, name, note });

export const step = (
  verb: string,
  detail: string | undefined,
  from: Node[],
  lookup?: Step["lookup"]
): Step => ({ kind: "step", verb, detail, from, lookup });

/* ---------- layout: tree in, table out ---------- */

export type Cell = {
  id: string;
  type: "ingredient" | "step" | "gap";
  row: number;
  col: number;
  rowSpan: number;
  colSpan: number;
  node?: Node;
  /** ids of every cell beneath this one in the tree, itself included */
  feeds: string[];
  /** ids of the steps that must finish before this one can start */
  needs: string[];
};

export type Layout = {
  rows: number;
  cols: number;
  cells: Cell[];
  byRow: Cell[][];
};

const isStep = (n: Node): n is Step => n.kind === "step";

/** A step sits one column right of the latest thing it depends on. */
const depth = (n: Node): number =>
  isStep(n) ? 1 + Math.max(...n.from.map(depth)) : 0;

export function layout(root: Step, prefix = "p0"): Layout {
  const cells: Cell[] = [];
  let row = 0;

  // `until` is the column of the consuming step, so a cell can stretch to meet it.
  const place = (node: Node, id: string, until: number): string[] => {
    const start = row;
    const col = depth(node);

    if (!isStep(node)) {
      row += 1;
      cells.push({ id, type: "ingredient", row: start, col: 0, rowSpan: 1, colSpan: 1, node, feeds: [id], needs: [] });
      return [id];
    }

    let gap: Cell | null = null;
    const feeds = [id];
    const needs: string[] = [];
    node.from.forEach((child, i) => {
      const childId = `${id}.${i}`;
      const at = row;
      feeds.push(...place(child, childId, col));
      if (isStep(child)) {
        needs.push(childId);
        gap = null;
      } else if (col > 1) {
        // Neighboring ingredients waiting on the same step share one blank.
        if (gap) gap.rowSpan += 1;
        else {
          gap = { id: `${childId}.gap`, type: "gap", row: at, col: 1, rowSpan: 1, colSpan: col - 1, feeds: [], needs: [] };
          cells.push(gap);
        }
      }
    });

    cells.push({ id, type: "step", row: start, col, rowSpan: row - start, colSpan: until - col, node, feeds, needs });
    return feeds;
  };

  const cols = depth(root) + 1;
  place(root, prefix, cols);
  const byRow = Array.from({ length: row }, (_, r) =>
    cells.filter(c => c.row === r).sort((a, b) => a.col - b.col)
  );
  return { rows: row, cols, cells, byRow };
}

export function layouts(recipe: Recipe): Layout[] {
  const plans = recipe.parts.map((p, i) => layout(p.root, `p${i}`));
  const steps = plans.flatMap(p => p.cells).filter(c => c.type === "step");
  for (const cell of steps) {
    for (const verb of (cell.node as Step).after ?? []) {
      const dependency = steps.find(c => (c.node as Step).verb === verb);
      if (!dependency) throw new Error(`${recipe.slug}: no step called "${verb}"`);
      cell.needs.push(dependency.id);
    }
  }
  return plans;
}

export function stats(recipe: Recipe) {
  const cells = layouts(recipe).flatMap(l => l.cells);
  const steps = cells.filter(c => c.type === "step");
  return {
    ingredients: cells.filter(c => c.type === "ingredient").length,
    steps: steps.length,
    longest: Math.max(...recipe.parts.map(p => depth(p.root))),
    starts: steps.filter(s => s.needs.length === 0).length
  };
}

/** Steps in an order that never asks for something you have not made yet. */
export const inOrder = (l: Layout) =>
  l.cells.filter(c => c.type === "step").sort((a, b) => a.col - b.col || a.row - b.row);

/* ---------- amounts ---------- */

const FRACTIONS: [number, string][] = [
  [0, ""], [1 / 8, "⅛"], [1 / 4, "¼"], [1 / 3, "⅓"], [3 / 8, "⅜"], [1 / 2, "½"],
  [5 / 8, "⅝"], [2 / 3, "⅔"], [3 / 4, "¾"], [7 / 8, "⅞"], [1, ""]
];

const nearest = (n: number) => {
  const f = n - Math.floor(n);
  return FRACTIONS.reduce((a, b) => (Math.abs(b[0] - f) < Math.abs(a[0] - f) ? b : a));
};
const isClean = (n: number) => Math.abs(nearest(n)[0] - (n - Math.floor(n))) < 0.005;

export function formatNumber(n: number): string {
  if (n >= 50) return String(Math.round(n));
  const [value, glyph] = nearest(n);
  const whole = Math.floor(n) + (value === 1 ? 1 : 0);
  return glyph ? `${whole || ""}${glyph}` : String(whole);
}

/** Move to the spoon or cup you would actually reach for. */
function rescale(n: number, unit?: string): [number, string | undefined] {
  if (unit === "tsp" && n >= 3 && isClean(n / 3)) return rescale(n / 3, "tbsp");
  if (unit === "tbsp" && n >= 4 && isClean(n / 16)) return [n / 16, "cup"];
  if (unit === "tbsp" && n < 1) return [n * 3, "tsp"];
  if (unit === "cup" && n < 1 / 4) return [n * 16, "tbsp"];
  return [n, unit];
}

export function formatIngredient(i: Ingredient, scale = 1): { amount: string; name: string } {
  const pick = (n: number) => (Array.isArray(i.name) ? i.name[n > 1 ? 1 : 0] : i.name);
  if (!i.amount) return { amount: "", name: pick(1) };
  const { n: base, max, unit: baseUnit, also } = i.amount;
  let n = base * scale;
  let unit = baseUnit;
  if (scale !== 1 && !max) [n, unit] = rescale(n, unit);
  const range = max ? `${formatNumber(n)}–${formatNumber(max * scale)}` : formatNumber(n);
  const plural = unit === "cup" && n > 1 ? "cups" : unit;
  const metric = also ? ` (${formatNumber(also.n * scale)} ${also.unit})` : "";
  return { amount: `${range}${plural ? ` ${plural}` : ""}${metric}`, name: pick(n) };
}

/** Same text with fractions spelled out, for places set in a monospaced face. */
export const plainText = (i: Ingredient, scale = 1) =>
  ingredientText(i, scale).replace(/(\d?)([⅛¼⅓⅜½⅝⅔¾⅞])/g, (_, whole, f) => `${whole && `${whole} `}${f.normalize("NFKD").replace("\u2044", "/")}`);

export const ingredientText = (i: Ingredient, scale = 1) => {
  const { amount, name } = formatIngredient(i, scale);
  return amount ? `${amount} ${name}` : name;
};
