"use client";

import { useLayoutEffect, useRef, useState } from "react";
import {
  Check,
  ChevronRight,
  Circle,
  CircleCheck,
  CircleHalf,
  CodeXml,
  Columns3,
  Database,
  Layers,
  List,
  Lock,
  Network,
  Palette,
  RotateCcw,
  Search,
  User,
} from "../icons";
import { rem } from "../rem";
import s from "./demo.module.css";

type Mode = "graph" | "board" | "list";
const modes = [
  ["graph", "Graph", Network],
  ["board", "Board", Columns3],
  ["list", "List", List],
] as const;
const lanes = [
  ["Todo", Circle],
  ["In progress", CircleHalf],
  ["Done", CircleCheck],
] as const;
const tasks = [
  { id: 21, title: "Design auth UI", person: "Davyd", needs: [] },
  { id: 22, title: "Set up Supabase", person: "Alex", needs: [] },
  { id: 24, title: "Implement authentication", person: "Max", needs: [21, 22] },
  { id: 25, title: "Test authentication", person: "Anna", needs: [24] },
];
const initial = [21];
const shades = ["#e4e4e7", "#d4d4d8", "#c4c4cb", "#f1f1f3"];
// * The edges of the graph, by the task each one leaves. Drawn in a 1000 by 360 box.
const edges = [
  "M300 100 H330 Q350 100 350 120 V160 Q350 180 370 180 H400",
  "M300 260 H330 Q350 260 350 240 V200 Q350 180 370 180 H400",
  "M600 180 H710",
];

type Task = (typeof tasks)[number];
/** What the last click changed. It only drives motion, so the demo works without it. */
type Moved = { done: number; unlocked: number[] };

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The landing demo: a small copy of the workspace. Complete POR-22 to unlock POR-24. */
export function Demo() {
  const [mode, setMode] = useState<Mode>("graph");
  const [done, setDone] = useState(initial);
  const [moved, setMoved] = useState<Moved | null>(null);
  const [switched, setSwitched] = useState(false);
  const isBlocked = (t: Task) =>
    !done.includes(t.id) && t.needs.some((n) => !done.includes(n));
  const ready = tasks.find(
    (t) => !done.includes(t.id) && t.needs.every((id) => done.includes(id)),
  );
  const laneOf = (t: Task) =>
    done.includes(t.id) ? "Done" : t.id === 22 ? "In progress" : "Todo";

  // * On the board a finished card changes lane. Measure every card first, then let each
  // * one travel from where it was to where it is now. Only transform runs.
  const cards = useRef(new Map<number, HTMLElement>());
  const before = useRef<Map<number, DOMRect> | null>(null);
  const snapshot = () => {
    if (mode !== "board" || calm()) return;
    before.current = new Map(
      [...cards.current].map(([id, el]) => [id, el.getBoundingClientRect()]),
    );
  };
  useLayoutEffect(() => {
    const from = before.current;
    before.current = null;
    if (!from) return;
    cards.current.forEach((el, id) => {
      const was = from.get(id);
      if (!was) return;
      const now = el.getBoundingClientRect();
      const dx = was.left - now.left;
      const dy = was.top - now.top;
      if (!dx && !dy) return;
      el.animate(
        { transform: [`translate(${dx}px, ${dy}px)`, "translate(0px, 0px)"] },
        { duration: 360, easing: "cubic-bezier(0.77, 0, 0.175, 1)" },
      );
    });
  }, [done]);

  const finish = (t: Task) => {
    snapshot();
    const next = [...done, t.id];
    setDone(next);
    setMoved({
      done: t.id,
      unlocked: tasks
        .filter(
          (d) =>
            !next.includes(d.id) &&
            d.needs.includes(t.id) &&
            d.needs.every((n) => next.includes(n)),
        )
        .map((d) => d.id),
    });
  };
  const reset = () => {
    snapshot();
    setDone(initial);
    setMoved(null);
  };
  const choose = (m: Mode) => {
    if (m === mode) return;
    setMode(m);
    setMoved(null);
    setSwitched(true);
  };

  const card = (t: Task, i: number) => {
    const complete = done.includes(t.id);
    const blocked = isBlocked(t);
    const justDone = moved?.done === t.id;
    const justReady = !!moved?.unlocked.includes(t.id);
    // * Each state has its own shape and label, so colour is never the only cue.
    const Icon = complete
      ? CircleCheck
      : blocked
        ? Lock
        : t.id === 22
          ? CircleHalf
          : Circle;
    return (
      <article
        key={t.id}
        ref={(el) => {
          if (el) cards.current.set(t.id, el);
          else cards.current.delete(t.id);
        }}
        className={s.node}
        data-ready={!complete && !blocked}
      >
        {justReady && mode !== "list" && (
          <i className={s.ring} aria-hidden="true" />
        )}
        <div className="flex items-center gap-2 font-mono text-xs text-muted">
          <Icon
            size={rem(15)}
            aria-hidden="true"
            data-pop={justDone || justReady}
            className={
              complete
                ? s.done
                : blocked
                  ? s.blocked
                  : t.id === 22
                    ? s.progress
                    : "text-edge-active"
            }
          />
          POR-{t.id}
        </div>
        <h3>{t.title}</h3>
        <div className={s.info}>
          <span>
            <b style={{ background: shades[i] }}>{t.person[0]}</b>
            {t.person}
          </span>
          {complete ? (
            <span data-live={justDone}>Done</span>
          ) : blocked ? (
            <span className={s.blocked}>Blocked</span>
          ) : (
            <button data-live={justReady} onClick={() => finish(t)}>
              <Check size={rem(14)} />
              Complete
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <section className={s.panel} aria-label="Interactive task demo">
      <aside className={s.side} aria-hidden="true">
        <div className={s.space}>
          <i />
          PORL Studio
        </div>
        <ul>
          <li>
            <Search size={rem(16)} /> Search
          </li>
          <li data-on="true">
            <Layers size={rem(16)} /> All tasks <small>{tasks.length}</small>
          </li>
          <li>
            <User size={rem(16)} /> My tasks <small>1</small>
          </li>
          <li>
            <Lock size={rem(16)} /> Blocked{" "}
            <small>{tasks.filter(isBlocked).length}</small>
          </li>
        </ul>
        <p>Teams</p>
        <ul>
          <li data-on="true">
            <CodeXml size={rem(16)} /> Frontend
          </li>
          <li>
            <Database size={rem(16)} /> Backend <Lock size={rem(13)} />
          </li>
          <li>
            <Palette size={rem(16)} /> Design
          </li>
        </ul>
      </aside>
      <div className={s.main}>
        <div className={s.bar}>
          <div className="flex items-center gap-2">
            <Layers size={rem(16)} className="text-edge-active" /> Frontend{" "}
            <ChevronRight size={rem(13)} className="text-muted" />
            <strong>Authentication</strong>
          </div>
          <div className={s.tools}>
            <div className={s.segmented} role="group" aria-label="Demo view">
              {modes.map(([m, label, Icon]) => (
                <button
                  key={m}
                  aria-pressed={mode === m}
                  onClick={() => choose(m)}
                >
                  <Icon size={rem(15)} aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
            <button
              aria-label="Reset demo"
              title="Reset demo"
              onClick={reset}
            >
              <RotateCcw size={rem(15)} />
              <span>Reset</span>
            </button>
          </div>
        </div>
        <div
          key={mode}
          className={`${s.view} ${s[mode]}`}
          data-enter={switched}
        >
          {mode === "graph" && (
            <svg
              className={s.edges}
              viewBox="0 0 1000 360"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden="true"
            >
              {edges.map((d, i) => {
                const drawn = done.includes(tasks[i].id);
                return (
                  <g key={d}>
                    {/* The dashed line is the promise. The solid line is drawn over it from the finished task. */}
                    <path
                      d={d}
                      className={s.edge}
                      data-ready={ready === tasks[i]}
                      data-drawn={drawn}
                    />
                    <path
                      d={d}
                      pathLength={1}
                      className={s.flow}
                      data-drawn={drawn}
                      data-fresh={moved?.done === tasks[i].id}
                    />
                  </g>
                );
              })}
            </svg>
          )}
          {mode === "board"
            ? lanes.map(([name, Icon]) => {
                const rows = tasks.filter((t) => laneOf(t) === name);
                return (
                  <div key={name} className={s.lane}>
                    <h4>
                      <Icon
                        size={rem(15)}
                        aria-hidden="true"
                        className={name === "Done" ? s.done : ""}
                      />
                      {name}
                      <small>{rows.length}</small>
                    </h4>
                    {rows.map((t) => card(t, tasks.indexOf(t)))}
                    {!rows.length && <p className={s.empty}>No tasks</p>}
                  </div>
                );
              })
            : tasks.map(card)}
        </div>
        <div className={s.hint} role="status">
          <span key={ready?.id ?? "end"} data-live={!!moved}>
            {ready?.id === 25 ? (
              "Complete the test to finish the demo."
            ) : ready ? (
              <>
                Complete POR-{ready.id} to unlock{" "}
                {tasks.find((t) => t.needs.includes(ready.id))?.title ??
                  "the next step"}
                .
              </>
            ) : (
              "All tasks complete. Reset the demo to try again."
            )}
          </span>
        </div>
      </div>
    </section>
  );
}
