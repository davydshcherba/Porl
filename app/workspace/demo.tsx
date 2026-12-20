"use client";

import { useState } from "react";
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

/** The landing demo: a small copy of the workspace. Complete POR-22 to unlock POR-24. */
export function Demo() {
  const [mode, setMode] = useState<Mode>("graph");
  const [done, setDone] = useState(initial);
  const isBlocked = (t: (typeof tasks)[number]) =>
    !done.includes(t.id) && t.needs.some((n) => !done.includes(n));
  const ready = tasks.find(
    (t) => !done.includes(t.id) && t.needs.every((id) => done.includes(id)),
  );
  const laneOf = (t: (typeof tasks)[number]) =>
    done.includes(t.id) ? "Done" : t.id === 22 ? "In progress" : "Todo";

  const card = (t: (typeof tasks)[number], i: number) => {
    const complete = done.includes(t.id);
    const blocked = isBlocked(t);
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
        className={s.node}
        data-ready={!complete && !blocked}
      >
        <div className="flex items-center gap-2 font-mono text-xs text-muted">
          <Icon
            size={15}
            aria-hidden="true"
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
            "Done"
          ) : blocked ? (
            <span className={s.blocked}>Blocked</span>
          ) : (
            <button onClick={() => setDone([...done, t.id])}>
              <Check size={14} />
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
            <Search size={16} /> Search
          </li>
          <li data-on="true">
            <Layers size={16} /> All tasks <small>{tasks.length}</small>
          </li>
          <li>
            <User size={16} /> My tasks <small>1</small>
          </li>
          <li>
            <Lock size={16} /> Blocked{" "}
            <small>{tasks.filter(isBlocked).length}</small>
          </li>
        </ul>
        <p>Teams</p>
        <ul>
          <li data-on="true">
            <CodeXml size={16} /> Frontend
          </li>
          <li>
            <Database size={16} /> Backend <Lock size={13} />
          </li>
          <li>
            <Palette size={16} /> Design
          </li>
        </ul>
      </aside>
      <div className={s.main}>
        <div className={s.bar}>
          <div className="flex items-center gap-2">
            <Layers size={16} className="text-edge-active" /> Frontend{" "}
            <ChevronRight size={13} className="text-muted" />
            <strong>Authentication</strong>
          </div>
          <div className={s.tools}>
            <div className={s.segmented} role="group" aria-label="Demo view">
              {modes.map(([m, label, Icon]) => (
                <button
                  key={m}
                  aria-pressed={mode === m}
                  onClick={() => setMode(m)}
                >
                  <Icon size={15} aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
            <button
              aria-label="Reset demo"
              title="Reset demo"
              onClick={() => setDone(initial)}
            >
              <RotateCcw size={15} />
              <span>Reset</span>
            </button>
          </div>
        </div>
        <div className={s[mode]}>
          {mode === "graph" && (
            <svg
              className={s.edges}
              viewBox="0 0 1000 360"
              preserveAspectRatio="none"
              fill="none"
              aria-hidden="true"
            >
              {[
                "M300 100 H330 Q350 100 350 120 V160 Q350 180 370 180 H400",
                "M300 260 H330 Q350 260 350 240 V200 Q350 180 370 180 H400",
                "M600 180 H710",
              ].map((d, i) => (
                <path
                  key={d}
                  d={d}
                  stroke={
                    done.includes(tasks[i].id) || ready === tasks[i]
                      ? "var(--color-edge-active)"
                      : "var(--color-edge)"
                  }
                  strokeWidth="1.6"
                  strokeDasharray={done.includes(tasks[i].id) ? "" : "5 4"}
                />
              ))}
            </svg>
          )}
          {mode === "board"
            ? lanes.map(([name, Icon]) => {
                const rows = tasks.filter((t) => laneOf(t) === name);
                return (
                  <div key={name} className={s.lane}>
                    <h4>
                      <Icon
                        size={15}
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
        </div>
      </div>
    </section>
  );
}
