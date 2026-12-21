"use client";

import { useState } from "react";
import { Lock } from "../icons";
import { statuses, remaining, type Task } from "./model";
import { Avatar, StatusIcon } from "./parts";
import { rem } from "./scale";

const needsOpen = ["In Progress", "In Review", "Done"];

// * One column per status. A card is a button that opens its details.
// * Dragging is a shortcut: the Status field in the details panel does the same
// * job with a single click, so no action depends on a drag.
export function Board({
  tasks,
  all,
  selected,
  readonly,
  open,
  move,
}: {
  tasks: Task[];
  all: Task[];
  selected?: number;
  readonly: boolean;
  open: (t: Task) => void;
  move: (t: Task, status: Task["status"]) => void;
}) {
  const [drag, setDrag] = useState<Task>();
  const [over, setOver] = useState<string>();
  const [refused, refuse] = useState<string>();
  const [note, setNote] = useState("");
  const stuck = (t: Task) => remaining(t, all);
  const allowed = (t: Task, status: string) =>
    !(stuck(t).length && needsOpen.includes(status)) || status === t.status;

  return (
    <div className="board">
      <p className="srOnly" role="status">
        {note}
      </p>
      {statuses.map((status) => {
        const cards = tasks.filter((t) => t.status === status);
        const rejected = !!drag && !allowed(drag, status);
        return (
          <section
            key={status}
            className="lane"
            aria-label={status}
            data-empty={!cards.length && !drag}
            data-over={over === status && !rejected}
            data-rejected={rejected}
            onDragOver={(e) => {
              if (!drag) return;
              if (rejected) return refuse(status);
              e.preventDefault();
              refuse(undefined);
              setOver(status);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node))
                setOver(undefined);
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (drag && allowed(drag, status)) {
                move(drag, status);
                setNote(`POR-${drag.id} moved to ${status}.`);
              }
              setDrag(undefined);
              setOver(undefined);
              refuse(undefined);
            }}
          >
            <h3>
              <StatusIcon status={status} size={15} />
              {status}
              <small>{cards.length}</small>
            </h3>
            <ul>
              {cards.map((t) => {
                const blockers = stuck(t);
                return (
                  <li key={t.id}>
                    <button
                      className="boardCard"
                      data-active={selected === t.id}
                      data-dragging={drag?.id === t.id}
                      draggable={!readonly}
                      onDragStart={(e) => {
                        e.dataTransfer.effectAllowed = "move";
                        e.dataTransfer.setData("text/plain", String(t.id));
                        // * Defer, so the browser captures the drag image first.
                        requestAnimationFrame(() => setDrag(t));
                        setNote("");
                      }}
                      onDragEnd={() => {
                        if (refused)
                          setNote(
                            `POR-${t.id} is waiting on ${blockers
                              .map((n) => "POR-" + n)
                              .join(", ")} and can't move to ${refused} yet.`,
                          );
                        setDrag(undefined);
                        setOver(undefined);
                        refuse(undefined);
                      }}
                      onClick={() => open(t)}
                    >
                      <span className="cardId">POR-{t.id}</span>
                      <strong>{t.title}</strong>
                      <span className="cardFoot">
                        <span className="person">
                          <Avatar name={t.person} />
                          {t.person || "Unassigned"}
                        </span>
                        {!!blockers.length && (
                          <span
                            className="locked"
                            title={
                              "Blocked by " +
                              blockers.map((n) => "POR-" + n).join(", ")
                            }
                          >
                            <Lock size={rem(12)} aria-hidden="true" />
                            Blocked
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
              {!cards.length && drag && <li className="laneEmpty">Drop here</li>}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
