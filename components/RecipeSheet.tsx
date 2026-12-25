"use client";

import { Fragment, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import {
  formatIngredient,
  formatNumber,
  inOrder,
  layouts,
  plainText,
  type Cell,
  type Ingredient,
  type Layout,
  type Node,
  type Recipe,
  type Step
} from "@/lib/recipe";

const SCALES = [
  { value: 0.5, label: "1:2", say: "Half" },
  { value: 1, label: "1:1", say: "As written" },
  { value: 2, label: "2:1", say: "Double" },
  { value: 3, label: "3:1", say: "Triple" }
];

type Shared = {
  scale: number;
  done: Set<string>;
  ready: Set<string>;
  hot: Set<string>;
  setHot: (ids: string[]) => void;
  toggle: (id: string) => void;
};

export default function RecipeSheet({ recipe, preview = false }: { recipe: Recipe; preview?: boolean }) {
  const plans = useMemo(() => layouts(recipe), [recipe]);
  const cells = useMemo(() => plans.flatMap(p => p.cells), [plans]);
  const steps = useMemo(() => plans.flatMap(inOrder), [plans]);
  const [scale, setScale] = useState(1);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [hot, setHotIds] = useState<Set<string>>(new Set());
  const [loaded, setLoaded] = useState(false);
  const key = `cookbook:${recipe.slug}`;

  useEffect(() => {
    if (preview) return;
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? "null");
      if (Array.isArray(saved?.done)) {
        const known = new Set(cells.map(c => c.id));
        setDone(new Set(saved.done.filter((id: string) => known.has(id))));
      }
      if (SCALES.some(s => s.value === saved?.scale)) setScale(saved.scale);
    } catch {}
    setLoaded(true);
  }, [key, preview, cells]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(key, JSON.stringify({ done: [...done], scale }));
    } catch {}
  }, [key, loaded, done, scale]);

  const ready = useMemo(
    () => new Set(steps.filter(s => !done.has(s.id) && s.needs.every(id => done.has(id))).map(s => s.id)),
    [steps, done]
  );

  const toggle = (id: string) =>
    setDone(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        // Undoing something undoes everything that was made from it.
        cells.filter(c => c.feeds.includes(id)).forEach(c => next.delete(c.id));
      } else {
        // Finishing a step means everything beneath it is finished too.
        cells.find(c => c.id === id)?.feeds.forEach(f => next.add(f));
      }
      return next;
    });

  const shared: Shared = { scale, done, ready, hot, setHot: ids => setHotIds(new Set(ids)), toggle };
  const finished = steps.filter(s => done.has(s.id)).length;
  const serves = `Serves ${formatNumber(recipe.serves * scale)}${recipe.servesNote ? ` ${recipe.servesNote}` : ""}`;

  return (
    <div className="sheet" onMouseLeave={() => setHotIds(new Set())}>
      {!preview && (
        <div className="controls">
          <p className="serves" aria-live="polite">{serves}</p>
          <fieldset className="scale">
            <legend>Scale</legend>
            {SCALES.map(s => (
              <label key={s.value} title={s.say}>
                <input type="radio" name="scale" value={s.value} checked={scale === s.value} onChange={() => setScale(s.value)} aria-label={`${s.say}, ${s.label}`} />
                <span>{s.label}</span>
              </label>
            ))}
          </fieldset>
          <KeepAwake />
          {scale !== 1 && <p className="caution">Amounts scale. Times don’t, so trust the doneness cues.</p>}
        </div>
      )}

      {recipe.parts.map((part, i) => (
        <section key={part.title} className="part">
          {recipe.parts.length > 1 && <h2>{part.title}</h2>}
          <Table title={part.title} setup={preview ? undefined : part.setup} plan={plans[i]} shared={shared} />
        </section>
      ))}

      {!preview && (
        <>
          <div className="next" role="region" aria-label="Cooking progress">
            <p className="count">
              <b>{finished}</b>/{steps.length} <span>steps done</span>
            </p>
            {ready.size > 0 ? (
              <ul aria-label="Ready to start">
                {steps.filter(s => ready.has(s.id)).map(s => (
                  <li key={s.id}>
                    <button type="button" onClick={() => toggle(s.id)} onMouseEnter={() => shared.setHot(s.feeds)} onFocus={() => shared.setHot(s.feeds)}>
                      {(s.node as Step).verb}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="served">Dinner is served.</p>
            )}
            {done.size > 0 && (
              <button type="button" className="quiet" onClick={() => setDone(new Set())}>Start over</button>
            )}
          </div>

          <section className="source">
            <h2>The same recipe, as an expression</h2>
            <p>The table above is drawn from this tree. Hover either one and the other lights up.</p>
            <pre tabIndex={0}>
              {recipe.parts.map((part, i) => (
                <Fragment key={part.title}>
                  {i > 0 && "\n\n"}
                  <Expression node={part.root} id={`p${i}`} depth={0} shared={shared} plan={plans[i]} />
                </Fragment>
              ))}
            </pre>
          </section>
        </>
      )}
    </div>
  );
}

function Table({ title, setup, plan, shared }: { title: string; setup?: string; plan: Layout; shared: Shared }) {
  return (
    <div className="scroller" tabIndex={0} role="group" aria-label={`${title}, scrollable table`}>
      <table className="trn" style={{ "--cols": plan.cols - 1 } as CSSProperties}>
        <caption className="sr-only">
          {title}. Ingredients are in the first column. Each step to the right combines the rows it spans.
        </caption>
        <colgroup>
          <col className="col-ing" />
          {Array.from({ length: plan.cols - 1 }, (_, i) => <col key={i} />)}
        </colgroup>
        <tbody>
          {setup && (
            <tr>
              <td className="setup" colSpan={plan.cols}><span>{setup}</span></td>
            </tr>
          )}
          {plan.byRow.map((row, r) => (
            <tr key={r}>
              {row.map(cell => <TableCell key={cell.id} cell={cell} plan={plan} shared={shared} />)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function TableCell({ cell, plan, shared }: { cell: Cell; plan: Layout; shared: Shared }) {
  const { done, ready, hot, setHot, toggle, scale } = shared;
  const edges = [cell.col + cell.colSpan === plan.cols && "edge-r", cell.row + cell.rowSpan === plan.rows && "edge-b"];
  if (cell.type === "gap") {
    return <td className={["gap", ...edges].filter(Boolean).join(" ")} rowSpan={cell.rowSpan} colSpan={cell.colSpan} onMouseEnter={() => setHot([])} />;
  }

  const isDone = done.has(cell.id);
  const last = cell.type === "step" && cell.col === plan.cols - 1;
  const className = [
    cell.type,
    ...edges,
    last && "last",
    isDone && "done",
    ready.has(cell.id) && done.size > 0 && "ready",
    hot.has(cell.id) && "hot"
  ].filter(Boolean).join(" ");
  const style = { "--col": cell.col, "--t": `${Math.round(6 + (30 * cell.col) / plan.cols)}%` } as CSSProperties;
  const events = { onMouseEnter: () => setHot(cell.feeds) };
  const button = (children: ReactNode) => (
    <button type="button" aria-pressed={isDone} onClick={() => toggle(cell.id)} onFocus={() => setHot(cell.feeds)}>
      {children}
    </button>
  );

  if (cell.type === "ingredient") {
    const i = cell.node as Ingredient;
    const { amount, name } = formatIngredient(i, scale);
    return (
      <th scope="row" className={className} style={style} {...events}>
        {button(<>{amount && <b>{amount}</b>} {name}</>)}
        {i.note && <small>{i.note}</small>}
      </th>
    );
  }

  const s = cell.node as Step;
  return (
    <td className={className} rowSpan={cell.rowSpan} colSpan={cell.colSpan} style={style} {...events}>
      {button(s.verb)}
      {s.detail && <small>{s.detail}</small>}
      {s.lookup && (
        <dl>
          <div className="lookup-title">{s.lookup.title}</div>
          {s.lookup.rows.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      )}
    </td>
  );
}

const symbol = (verb: string) =>
  verb.split(" · ")[0].toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9°]+/g, "-");

function Expression({ node, id, depth, shared, plan }: { node: Node; id: string; depth: number; shared: Shared; plan: Layout }) {
  const cell = plan.cells.find(c => c.id === id)!;
  const className = [shared.hot.has(id) && "hot", shared.done.has(id) && "done"].filter(Boolean).join(" ");
  const hover = {
    onMouseOver: (e: React.MouseEvent) => {
      e.stopPropagation();
      shared.setHot(cell.feeds);
    }
  };
  if (node.kind === "ingredient") {
    return <span className={`str ${className}`} {...hover}>&quot;{plainText(node, shared.scale)}&quot;</span>;
  }
  return (
    <span className={className} {...hover}>
      (<b>{symbol(node.verb)}</b>
      {node.from.map((child, i) => (
        <Fragment key={i}>
          {"\n" + "  ".repeat(depth + 1)}
          <Expression node={child} id={`${id}.${i}`} depth={depth + 1} shared={shared} plan={plan} />
        </Fragment>
      ))}
      )
    </span>
  );
}

function KeepAwake() {
  const [supported, setSupported] = useState(false);
  const [on, setOn] = useState(false);

  useEffect(() => setSupported("wakeLock" in navigator), []);
  useEffect(() => {
    if (!on) return;
    let lock: WakeLockSentinel | undefined;
    let cancelled = false;
    const acquire = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const l = await navigator.wakeLock.request("screen");
        if (cancelled) l.release();
        else lock = l;
      } catch {
        if (!cancelled) setOn(false);
      }
    };
    acquire();
    // The browser drops the lock whenever the tab is hidden.
    document.addEventListener("visibilitychange", acquire);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", acquire);
      lock?.release();
    };
  }, [on]);

  if (!supported) return null;
  return (
    <label className="awake">
      <input type="checkbox" checked={on} onChange={e => setOn(e.target.checked)} />
      Keep screen on
    </label>
  );
}
