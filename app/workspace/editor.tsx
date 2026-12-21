import { useId, useRef, useState } from "react";
import { Bin, CircleCheck, Lock, Plus, User, Users, X } from "../icons";
import {
  type Task,
  type Team,
  type Status,
  remaining,
  transitionError,
  statuses,
  upstream,
} from "./model";
import { Modal, State, StatusIcon } from "./parts";

type Props = {
  initial: Task;
  team: Team;
  creating: boolean;
  save: (t: Task) => void;
  close: () => void;
  remove: () => void;
  readOnly: boolean;
  /** Render as a column beside the canvas instead of a dialog. */
  inline?: boolean;
};

export default function Editor({
  initial,
  team,
  creating,
  save,
  close,
  remove,
  readOnly,
  inline = false,
}: Props) {
  const [draft, set] = useState(initial),
    [search, query] = useState(""),
    [deleting, confirmDelete] = useState(false),
    [error, fail] = useState("");
  const id = useId();
  const titleRef = useRef<HTMLInputElement>(null);
  const update = (patch: Partial<Task>) => set({ ...draft, ...patch });
  const blocked = remaining(draft, team.tasks);
  const invalid = (status: Status) =>
    !!transitionError({ ...draft, status }, team.tasks);
  const candidates = team.tasks.filter(
    (t) =>
      !draft.needs.includes(t.id) &&
      !upstream(t.id, team.tasks).has(initial.id),
  );
  const results = candidates.filter((t) =>
    ("por-" + t.id + " " + t.title)
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const finished = draft.needs.length - blocked.length;
  const title = draft.title.trim();

  function submit(next: Task = draft) {
    if (readOnly) return;
    if (!next.title.trim()) {
      fail("Add a title to save this task.");
      titleRef.current?.focus();
      return;
    }
    const problem = transitionError(next, team.tasks);
    if (problem) {
      fail(problem);
      return;
    }
    save({ ...next, title: next.title.trim() });
  }

  const form = (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <fieldset disabled={readOnly}>
        <div className="card">
          <input
            ref={titleRef}
            className="titleInput"
            aria-label="Title"
            aria-invalid={!!error}
            aria-describedby={error ? id + "-error" : undefined}
            autoFocus={creating}
            maxLength={100}
            placeholder="Task title"
            value={draft.title}
            onChange={(e) => {
              fail("");
              update({ title: e.target.value });
            }}
          />
          {error && (
            <p role="alert" className="fieldError" id={id + "-error"}>
              {error}
            </p>
          )}
          <textarea
            className="descInput"
            aria-label="Description"
            rows={3}
            placeholder="Add a description…"
            value={draft.description}
            onChange={(e) => update({ description: e.target.value })}
          />
        </div>
        <section className="card" aria-labelledby={id + "-details"}>
          <h3 id={id + "-details"}>Details</h3>
          <div className="prop">
            <label htmlFor={id + "-status"}>Status</label>
            <span className="control">
              <StatusIcon status={draft.status} />
              <select
                id={id + "-status"}
                value={draft.status}
                onChange={(e) => update({ status: e.target.value as Status })}
              >
                {statuses.map((status) => (
                  <option disabled={invalid(status)} key={status}>
                    {status}
                  </option>
                ))}
              </select>
            </span>
          </div>
          <div className="prop">
            <label htmlFor={id + "-who"}>Assignee</label>
            <span className="control">
              <User aria-hidden="true" />
              <select
                id={id + "-who"}
                value={draft.person}
                onChange={(e) => update({ person: e.target.value })}
              >
                <option value="">Unassigned</option>
                {Object.keys(team.roles).map((person) => (
                  <option key={person}>{person}</option>
                ))}
              </select>
            </span>
          </div>
          <div className="prop">
            <span>Team</span>
            <span className="control">
              <Users aria-hidden="true" />
              <em>{team.name}</em>
            </span>
          </div>
        </section>
        <section className="card" aria-labelledby={id + "-needs"}>
          <h3 id={id + "-needs"}>
            Prerequisites
            <small>
              {draft.needs.length
                ? finished + " of " + draft.needs.length + " done"
                : "None yet"}
            </small>
          </h3>
          {draft.needs.map((needId) => {
            const t = team.tasks.find((t) => t.id === needId)!;
            return (
              <div className="dependency" key={needId}>
                <div>
                  POR-{needId} · {t.title}
                  <State task={t} tasks={team.tasks} />
                </div>
                {!readOnly && (
                  <button
                    type="button"
                    aria-label={"Remove POR-" + needId}
                    onClick={() =>
                      update({ needs: draft.needs.filter((n) => n !== needId) })
                    }
                  >
                    <X />
                  </button>
                )}
              </div>
            );
          })}
          {!!blocked.length && (
            <p className="warning">
              <Lock />
              Waiting on {blocked.map((n) => "POR-" + n).join(", ")}. Finish or
              remove these tasks before advancing.
            </p>
          )}
          {!readOnly && (
            <div className="prop">
              <label htmlFor={id + "-find"}>Add</label>
              <input
                id={id + "-find"}
                type="search"
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.preventDefault();
                }}
                placeholder="Search by title or ID"
                value={search}
                onChange={(e) => query(e.target.value)}
              />
            </div>
          )}
          {search && (
            <div className="matches">
              {!results.length && <p>No eligible tasks for “{search}”</p>}
              {results.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => {
                    update({ needs: [...draft.needs, t.id] });
                    query("");
                  }}
                >
                  <Plus />
                  POR-{t.id} · {t.title}
                </button>
              ))}
            </div>
          )}
        </section>
      </fieldset>
      {!readOnly && !creating && (
        <section className="card" aria-label="Actions">
          {deleting ? (
            <div className="confirm">
              <p>
                Delete POR-{initial.id} “{initial.title}” and remove its
                connections?
              </p>
              <div className="actions">
                <button type="button" onClick={() => confirmDelete(false)}>
                  Keep task
                </button>
                <button type="button" className="danger solid" onClick={remove}>
                  <Bin />
                  Delete task
                </button>
              </div>
            </div>
          ) : (
            <>
              {draft.status !== "Done" && !blocked.length && (
                <button
                  type="button"
                  className="rowAction ok"
                  onClick={() => submit({ ...draft, status: "Done" })}
                >
                  <span>
                    <CircleCheck />
                    Mark as done
                  </span>
                </button>
              )}
              <button
                type="button"
                className="rowAction danger"
                onClick={() => confirmDelete(true)}
              >
                <span>
                  <Bin />
                  Delete task
                </span>
              </button>
            </>
          )}
        </section>
      )}
      {readOnly ? (
        <p>View only</p>
      ) : (
        <div className="actions">
          <button type="button" onClick={close}>
            Cancel
          </button>
          <button className="primary">
            {creating ? "Create task" : "Save changes"}
          </button>
        </div>
      )}
    </form>
  );

  if (inline)
    return (
      <aside
        className="details"
        aria-label={"Details for POR-" + initial.id + " " + (title || initial.title)}
        onKeyDown={(e) => {
          if (e.key === "Escape") close();
        }}
      >
        <header className="detailsHead">
          <span>
            POR-{initial.id}
            <State task={draft} tasks={team.tasks} />
          </span>
          <button aria-label="Close details" onClick={close}>
            <X />
          </button>
        </header>
        <div className="detailsScroll">{form}</div>
      </aside>
    );
  return (
    <Modal
      title={creating ? "New task" : "POR-" + draft.id}
      drawer={!creating}
      close={close}
    >
      {form}
    </Modal>
  );
}
