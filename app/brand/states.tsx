import { Mark } from "./mark";

export function EmptyTasks() {
  return (
    <div className="grid justify-items-center gap-2 text-center">
      <Mark variant="empty" className="size-10" />
      <h2 className="font-semibold">No tasks yet</h2>
      <p className="text-sm text-muted">Create a task to start your graph.</p>
    </div>
  );
}

export function LoadingState() {
  return (
    <div role="status" className="grid justify-items-center gap-4 text-sm text-muted">
      <Mark variant="loading" className="size-8 text-ink" />
      Loading…
    </div>
  );
}
