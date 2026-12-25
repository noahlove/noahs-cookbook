import type { Cell, Layout } from "@/lib/recipe";

const ING = 2.4;

/** The recipe's table with the words taken out. */
export default function Glyph({ plan, label, pick }: { plan: Layout; label?: string; pick?: (c: Cell) => boolean }) {
  const width = 600;
  const unit = width / (ING + plan.cols - 1);
  const rowH = Math.max(18, Math.min(38, 300 / plan.rows));
  const x = (col: number) => (col === 0 ? 0 : (ING + col - 1) * unit);
  return (
    <svg className="glyph" viewBox={`-1 -1 ${width + 2} ${plan.rows * rowH + 2}`} preserveAspectRatio="none" style={{ flexGrow: plan.rows }} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {plan.cells.map(c => {
        const last = c.type === "step" && c.col === plan.cols - 1;
        const dim = pick && !pick(c);
        const mix = dim || (c.type === "gap" && !pick) ? 0 : c.type === "gap" ? 30 : last || pick ? 100 : Math.round(10 + (60 * c.col) / plan.cols);
        return (
          <rect
            key={c.id}
            x={x(c.col)}
            y={c.row * rowH}
            width={x(c.col + c.colSpan) - x(c.col)}
            height={c.rowSpan * rowH}
            style={{ fill: `color-mix(in oklab, var(--accent) ${mix}%, var(--sheet))` }}
          />
        );
      })}
    </svg>
  );
}
