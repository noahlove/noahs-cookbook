import { ImageResponse } from "next/og";
import { layouts, type Recipe } from "./recipe";

export const size = { width: 1200, height: 630 };

const mix = (a: string, b: string, t: number) =>
  "#" + [1, 3, 5].map(i => {
    const [x, y] = [a, b].map(h => parseInt(h.slice(i, i + 2), 16));
    return Math.round(x + (y - x) * t).toString(16).padStart(2, "0");
  }).join("");

/** Social card: the recipe's shape, bleeding off the right edge. */
export function card(recipe: Recipe, title: string) {
  const plan = layouts(recipe)[0];
  const unit = 720 / (plan.cols + 0.6);
  const rowH = 510 / plan.rows;
  const x = (c: number) => (c === 0 ? 0 : (1.6 + c - 1) * unit);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#dcebc9", color: "#14251c" }}>
        <div style={{ position: "absolute", left: 60, top: 60, width: 420, height: 510, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: title.length > 40 ? 50 : 66, lineHeight: 1.1, letterSpacing: "-0.03em" }}>{title}</div>
          <div style={{ display: "flex", fontSize: 28, color: "#23704a" }}>noahscookbook.com</div>
        </div>
        <div style={{ position: "absolute", left: 520, top: 60, width: 720, height: 510, display: "flex", background: "#fdfefb" }}>
          {plan.cells.map(c => (
            <div
              key={c.id}
              style={{
                position: "absolute",
                left: x(c.col),
                top: c.row * rowH,
                width: x(c.col + c.colSpan) - x(c.col) + 3,
                height: c.rowSpan * rowH + 3,
                border: "3px solid #23704a",
                background: c.type === "gap" ? "#fdfefb" : c.col === plan.cols - 1 ? recipe.accent.light : mix("#fdfefb", recipe.accent.light, 0.06 + (0.6 * c.col) / plan.cols)
              }}
            />
          ))}
        </div>
      </div>
    ),
    size
  );
}
