import {
  Circle,
  CircleCheck,
  CircleDashed,
  CircleHalf,
  CircleThreeQuarter,
  CircleX,
  Lock,
  X,
} from "../icons";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { statuses, type Task, remaining } from "./model";
import { rem } from "./scale";

export function Avatar({ name }: { name: string }) {
  const palette = ["#e4e4e7", "#d4d4d8", "#c4c4cb", "#f1f1f3", "#b9b9c2"];
  return (
    <span
      className="avatar"
      title={name || "Unassigned"}
      style={{
        background: name
          ? palette[(name.charCodeAt(0) + name.length) % 5]
          : "#a1a1aa",
      }}
    >
      {name
        ? name
            .split(/[ .@]/)
            .map((s) => s[0])
            .join("")
            .slice(0, 2)
            .toUpperCase()
        : "–"}
    </span>
  );
}
// * Each status has its own shape, so colour is never the only cue.
const statusIcons = [
  CircleDashed,
  Circle,
  CircleHalf,
  CircleThreeQuarter,
  CircleCheck,
  CircleX,
];
export function StatusIcon({ status, size = 15 }: { status: Task["status"]; size?: number }) {
  const index = statuses.indexOf(status);
  const Icon = statusIcons[index];
  return <Icon size={rem(size)} className={"status" + index} aria-hidden="true" />;
}
export function State({ task, tasks }: { task: Task; tasks: Task[] }) {
  const blockers = remaining(task, tasks);
  return (
    <span className="state">
      <StatusIcon status={task.status} />
      {task.status}
      {!!blockers.length && (
        <span
          className="locked"
          title={"Blocked by " + blockers.map((id) => "POR-" + id).join(", ")}
        >
          <Lock size={rem(12)} aria-hidden="true" />
          Blocked
        </span>
      )}
    </span>
  );
}
export function Modal({
  title,
  children,
  close,
  drawer = false,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  drawer?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    el.showModal();
    if (!drawer)
      el.querySelector<HTMLInputElement>("input:not(:disabled)")?.focus();
    return () => el.close();
  }, [drawer]);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={drawer ? "drawer" : ""}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialogBody">
        <header>
          <h2>{title}</h2>
          <button aria-label="Close" onClick={close}>
            <X />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
