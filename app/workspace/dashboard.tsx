import Link from "next/link";
import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Users,
  ChevronsUpDown,
  PanelLeft,
  ChevronsUpDown as Sort,
  Menu,
  Layers,
  Lock,
  ChevronRight,
  User,
  Network,
  List,
  Columns3,
  SlidersHorizontal,
  CodeXml,
  Database,
  Palette,
  Hash,
  RotateCcw,
  ArrowUpRight,
  Settings,
  Eye,
  Check,
  X,
} from "../icons";
import { Wordmark } from "../brand/mark";
import { EmptyTasks } from "../brand/states";
import { Avatar, Modal, State, StatusIcon } from "./parts";
import { rem } from "../rem";
import Editor from "./editor";
import { Graph } from "./graph";
import { Board } from "./board";
import {
  seed,
  key,
  load,
  me,
  task,
  remaining,
  transitionError,
  canSeeTeam,
  canEditTeam,
  canManageTeam,
  statuses,
  type Task,
  type Team,
  type Space,
  type Role,
} from "./model";

type SortKey = "id" | "title" | "status" | "person";
type View = "All tasks" | "My tasks" | "Blocked";
type Panel =
  | "search"
  | "spaces"
  | "new team"
  | "new space"
  | "members"
  | "settings"
  | "reset"
  | "transfer"
  | "filters"
  | "teams";
type Mode = "graph" | "board" | "list";
const modes = [
  ["graph", "Graph", Network],
  ["board", "Board", Columns3],
  ["list", "List", List],
] as const;
const views = [
  ["All tasks", Layers],
  ["My tasks", User],
  ["Blocked", Lock],
] as const;
const teamIcons = [CodeXml, Database, Palette];
// * The command key is ⌘ on Apple devices and Ctrl elsewhere.
const mod = () =>
  /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";

export default function Dashboard() {
  const [db, setSnapshot] = useState(load);
  const [panel, show] = useState<Panel>();
  const [editing, edit] = useState<Task>();
  const [selected, select] = useState<number>();
  const [compact, collapse] = useState(false),
    [mobile, menu] = useState(false);
  const [view, setView] = useState<View>("All tasks");
  const [mode, setMode] = useState<Mode>(() =>
    window.innerWidth >= 1024 ? "graph" : "list",
  );
  const graph = mode === "graph";
  const [unlocked, pulse] = useState<string[]>([]);
  const [status, filter] = useState(""),
    [person, assign] = useState("");
  const [inviteMessage, notify] = useState("");
  const [query, search] = useState("");
  const [sort, order] = useState<SortKey>("id"),
    [desc, reverse] = useState(false);
  const [viewerMode, preview] = useState(false);
  const [failed, error] = useState(false);
  const [tabs, setTabs] = useState<number[]>([]);
  const [wide, setWide] = useState(
    () => window.matchMedia("(min-width: 1180px)").matches,
  );
  const [opener, setOpener] = useState<HTMLElement | null>(null);
  const space = db.spaces[db.space],
    team = space.teams[db.team],
    tasks = team.tasks;
  const readonly = viewerMode || !canEditTeam(space, team);
  const manage = !viewerMode && canManageTeam(space, team);
  const members = Object.keys(team.roles);
  const done = tasks.filter((t) => t.status === "Done").length;
  const matches = (t: Task, v: View) =>
    v === "All tasks" ||
    (v === "My tasks" ? t.person === me : remaining(t, tasks).length > 0);
  const visible = tasks.filter(
    (t) =>
      matches(t, view) &&
      (!status || status === t.status) &&
      (!person || person === (t.person || "Unassigned")),
  );
  const rows = [...visible].sort(
    (a, b) =>
      String(a[sort]).localeCompare(String(b[sort]), "en", { numeric: true }) *
      (desc ? -1 : 1),
  );
  const close = () => {
    show(undefined);
    search("");
    edit(undefined);
  };
  const clear = () => {
    filter("");
    assign("");
    setView("All tasks");
    pulse([]);
    select(undefined);
  };
  const go = (index: number, si = db.space) => {
    if (!db.spaces[si]?.teams[index] || !canSeeTeam(db.spaces[si], db.spaces[si].teams[index])) return;
    setDB({ ...db, team: index, space: si });
    setTabs([]);
    clear();
    close();
    menu(false);
  };
  const changeSpace = (next: Space, ti = db.team) =>
    setDB({
      ...db,
      team: ti,
      spaces: db.spaces.map((s, i) => (i === db.space ? next : s)),
    });
  const update = (patch: Partial<Team>, next = db.next) =>
    setDB({
      ...db,
      next,
      spaces: db.spaces.map((s, i) =>
        i === db.space
          ? {
              ...s,
              teams: s.teams.map((t, j) =>
                j === db.team ? { ...t, ...patch } : t,
              ),
            }
          : s,
      ),
    });
  const open = (t: Task) => {
    const from = document.activeElement;
    setOpener(
      from instanceof HTMLElement && from !== document.body ? from : null,
    );
    close();
    pulse([]);
    select(t.id);
    edit(t);
    menu(false);
    if (t.id !== db.next)
      setTabs((prev) => (prev.includes(t.id) ? prev : [...prev.slice(-3), t.id]));
  };
  // * The inline column is not a dialog, so give focus back to what opened it.
  const closeDetails = () => {
    const from = opener;
    close();
    requestAnimationFrame(() => {
      if (from?.isConnected) from.focus();
    });
  };
  const closeTab = (id: number) => {
    setTabs((prev) => prev.filter((t) => t !== id));
    if (editing?.id === id) closeDetails();
  };
  const create = () =>
    open({ ...task(db.next, ""), person: team.roles[me] ? me : "" });
  const save = (t: Task) => {
    if (readonly || transitionError(t, tasks)) return;
    const fresh = t.id === db.next;
    update(
      {
        tasks: fresh
          ? [...tasks, t]
          : tasks.map((row) => (row.id === t.id ? t : row)),
      },
      db.next + Number(fresh),
    );
    if (fresh) clear();
    const released = tasks.filter(
      (row) =>
        t.status === "Done" &&
        row.needs.includes(t.id) &&
        remaining(row, tasks).length === 1 &&
        remaining(row, tasks)[0] === t.id,
    );
    pulse(released.map((row) => t.id + "-" + row.id));
    select(released[0]?.id ?? t.id);
    close();
  };
  const remove = () => {
    if (!editing || readonly) return;
    update({
      tasks: tasks
        .filter((t) => t.id !== editing.id)
        .map((t) => ({
          ...t,
          needs: t.needs.filter((id) => id !== editing.id),
        })),
    });
    select(undefined);
    close();
  };
  // * Board drops change the status only. Blocked tasks may not start or finish.
  const move = (t: Task, next: Task["status"]) => {
    if (t.status === next || readonly || transitionError({ ...t, status: next }, tasks)) return;
    update({
      tasks: tasks.map((row) => (row.id === t.id ? { ...row, status: next } : row)),
    });
    const released =
      next === "Done"
        ? tasks.filter(
            (row) =>
              row.needs.includes(t.id) &&
              remaining(row, tasks).length === 1 &&
              remaining(row, tasks)[0] === t.id,
          )
        : [];
    pulse(released.map((row) => t.id + "-" + row.id));
    if (editing?.id === t.id) edit({ ...t, status: next });
  };
  const launch = (p: Panel) => {
    menu(false);
    search("");
    notify("");
    show(p);
  };
  function setDB(next: typeof db) {
    setSnapshot(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      error(false);
    } catch {
      error(true);
    }
  }
  // * The unlock cue is a moment, not a state. Let it go once it has played, so it does not
  // * replay when the graph is mounted again after a visit to the board.
  useEffect(() => {
    if (!unlocked.length) return;
    const timer = setTimeout(() => pulse([]), 1400);
    return () => clearTimeout(timer);
  }, [unlocked]);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1180px)");
    const sync = () => setWide(query.matches);
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    function shortcuts(e: KeyboardEvent) {
      if (e.key === "Escape") menu(false);
      if (editing || panel || !(e.ctrlKey || e.metaKey)) return;
      if (e.key.toLowerCase() === "k") {
        e.preventDefault();
        launch("search");
      }
      if (e.key.toLowerCase() === "n" && !readonly) {
        e.preventDefault();
        create();
      }
    }
    window.addEventListener("keydown", shortcuts);
    return () => window.removeEventListener("keydown", shortcuts);
  });
  const actions = [
    ...(!readonly ? [{ name: "New task", run: create }] : []),
    { name: "View members", run: () => launch("members") },
    ...space.teams.map((t, i) => ({
      name: "Team · " + t.name,
      run: () => go(i),
      visible: canSeeTeam(space, t),
    })).filter((t) => t.visible),
    ...tasks.map((t) => ({
      name: "POR-" + t.id + " · " + t.title,
      run: () => {
        clear();
        open(t);
      },
    })),
  ].filter((a) => a.name.toLowerCase().includes(query.toLowerCase()));
  const title =
    panel &&
    {
      "new team": "Create team",
      "new space": "Create space",
      search: "Search",
      settings: "Workspace settings",
      reset: "Reset demo data?",
      members: "Members",
      spaces: "Switch space",
      transfer: "Transfer ownership",
      filters: "Filter tasks",
      teams: "Select team",
    }[panel];
  const TeamIcon = teamIcons[db.team] ?? Hash;
  const inline = !!editing && wide && editing.id !== db.next;
  const openTabs = tabs
    .map((id) => tasks.find((t) => t.id === id))
    .filter((t): t is Task => !!t);
  return (
    <div className="workspace" data-compact={compact} data-mobile={mobile}>
      {/* Always mounted, so the scrim can fade out. It is hidden from everyone while the menu is closed. */}
      <button
        aria-label="Close menu"
        className="veil"
        onClick={() => menu(false)}
      />
      <aside className="sidebar">
        <header>
          <Link href="/" className="text-xl">
            <Wordmark />
          </Link>
          <button
            aria-label="Collapse sidebar"
            onClick={() => {
              if (mobile) menu(false);
              else collapse(true);
            }}
          >
            <PanelLeft />
          </button>
        </header>
        <button className="switch" onClick={() => launch("spaces")}>
          <span className="spaceIcon" />
          <strong>{space.name}</strong>
          <ChevronsUpDown />
        </button>
        <button onClick={() => launch("search")}>
          <Search />
          Search<kbd>{mod()} K</kbd>
        </button>
        {!readonly && (
          <button onClick={create}>
            <Plus />
            New task<kbd>{mod()} N</kbd>
          </button>
        )}
        <hr />
        <nav aria-label="Workspace">
        {views.map(([name, Icon]) => (
          <button
            key={name}
            aria-current={view === name}
            onClick={() => {
              clear();
              setView(name);
              menu(false);
            }}
          >
            <Icon />
            {name}
            <small>{tasks.filter((t) => matches(t, name)).length}</small>
          </button>
        ))}
        <button onClick={() => launch("members")}>
          <Users />
          Members
        </button>
        </nav>
        <div className="groupLabel">
          Teams
          {!readonly && (
            <button aria-label="Create team" onClick={() => launch("new team")}>
              <Plus />
            </button>
          )}
        </div>
        {space.teams.map((t, i) => {
          if (!canSeeTeam(space, t)) return null;
          const Icon = teamIcons[i] ?? Hash;
          return (
            <button
              className="team"
              key={i}
              aria-current={i === db.team}
              onClick={() => go(i)}
            >
              <Icon className={"tone" + i} />
              <span>{t.name}</span>
              {t.private && <Lock size={rem(12)} aria-label="Private team" />}{" "}
              {i === db.team && <Check className="ml-auto" />}
            </button>
          );
        })}
        <div className="spacer" />
        <div className="progressBox">
          <strong>Team progress</strong>
          <div>
            {done} of {tasks.length} tasks done
          </div>
          <progress
            aria-label="Team progress"
            value={done}
            max={tasks.length || 1}
          />
        </div>
        <button className="profile" onClick={() => launch("settings")}>
          <Avatar name={me} />
          <strong>{me}</strong>
          <Settings />
        </button>
      </aside>
      <main>
        <header className="topbar">
          <button
            className="mobileOnly"
            aria-label="Menu"
            onClick={() => menu(true)}
          >
            <Menu />
          </button>
          {compact && (
            <button
              className="desktopOnly"
              aria-label="Expand sidebar"
              onClick={() => collapse(false)}
            >
              <PanelLeft />
            </button>
          )}
          <button className="crumb" onClick={() => launch("teams")}>
            <TeamIcon className={"tone" + db.team} />
            {team.name}
          </button>
          <ChevronRight className="text-muted" />
          <h1>{view}</h1>
          <div className="grow" />
          <button
            className="faces"
            aria-label="Team members"
            onClick={() => launch("members")}
          >
            {members.slice(0, 4).map((name) => (
              <Avatar key={name} name={name} />
            ))}
            {members.length > 4 && <small>+{members.length - 4}</small>}
          </button>
          <button
            aria-label="Find tasks"
            className="mobileOnly"
            onClick={() => launch("search")}
          >
            <Search />
          </button>
          {readonly ? (
            <button disabled={!viewerMode} onClick={() => preview(false)}>
              <Eye />
              Viewer
            </button>
          ) : (
            <button className="primary" aria-label="New task" onClick={create}>
              <Plus />
              <span className="desktopOnly">New task</span>
            </button>
          )}
        </header>
        {!!openTabs.length && (
          <div className="tabs" role="group" aria-label="Open tasks">
            {openTabs.map((t) => (
              <div className="tab" key={t.id} data-active={editing?.id === t.id}>
                <button
                  aria-current={editing?.id === t.id}
                  title={"POR-" + t.id + " · " + t.title}
                  onClick={() => open(t)}
                >
                  <StatusIcon status={t.status} size={14} />
                  <span>{t.title}</span>
                </button>
                <button
                  className="tabClose"
                  aria-label={"Close POR-" + t.id}
                  onClick={() => closeTab(t.id)}
                >
                  <X />
                </button>
              </div>
            ))}
          </div>
        )}
        <section className="tools">
          <div className="segmented" role="group" aria-label="Task view">
            {modes.map(([m, label, Icon]) => (
              <button
                key={m}
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
              >
                <Icon />
                {label}
              </button>
            ))}
          </div>
          <span className="desktopOnly text-muted">{visible.length} tasks</span>
          <div className="grow" />
          <button
            className="filter"
            aria-label="Filter tasks"
            aria-pressed={!!status || !!person}
            onClick={() => launch("filters")}
          >
            <SlidersHorizontal />
            <span className="desktopOnly">Filter</span>
            {Number(!!status) + Number(!!person) || null}
          </button>
        </section>
        {failed && (
          <p role="alert">
            Storage unavailable. Changes only last until reload.
          </p>
        )}
        <div className="workArea">
          {!visible.length ? (
            <div className="blank">
              {tasks.length ? (
                <>
                  <h2>No matching tasks</h2>
                  <button onClick={clear}>Clear filters</button>
                </>
              ) : (
                <>
                  <EmptyTasks />
                  {!readonly && (
                    <button className="primary" onClick={create}>
                      Create first task
                    </button>
                  )}
                </>
              )}
            </div>
          ) : graph ? (
            <Graph
              key={[
                db.space,
                db.team,
                view,
                status,
                person,
                tasks.map((t) => [t.id, ...t.needs].join(",")).join(";"),
                compact,
              ].join("|")}
              fit={String(inline)}
              deselect={() => select(undefined)}
              unlocked={unlocked}
              tasks={visible}
              all={tasks}
              selected={visible.find((t) => t.id === selected)?.id}
              open={open}
            />
          ) : mode === "board" ? (
            <Board
              tasks={visible}
              all={tasks}
              selected={selected}
              readonly={readonly}
              open={open}
              move={move}
            />
          ) : (
            <table>
              <thead>
                <tr>
                  {Object.entries({
                    id: "ID",
                    title: "Task",
                    status: "Status",
                    person: "Assignee",
                  }).map(([k, v]) => (
                    <th
                      key={k}
                      aria-sort={
                        sort === k
                          ? desc
                            ? "descending"
                            : "ascending"
                          : "none"
                      }
                    >
                      <button
                        onClick={() => {
                          reverse(sort === k && !desc);
                          order(k as SortKey);
                        }}
                      >
                        {v}
                        <Sort />
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((t) => (
                  <tr
                    key={t.id}
                    aria-selected={selected === t.id}
                    onClick={e=>{e.currentTarget.querySelector("button")?.focus();open(t)}}
                  >
                    <td>POR-{t.id}</td>
                    <td>
                      <button onClick={(event)=>{event.stopPropagation();open(t)}}>{t.title}</button>
                    </td>
                    <td>
                      <State task={t} tasks={tasks} />
                    </td>
                    <td>
                      <span className="person">
                        <Avatar name={t.person} />
                        {t.person || "Unassigned"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <footer>
          <span>
            <i /> {failed ? "Temporary demo" : "Local demo"}
          </span>
          {mode !== "list" && (
            <span className="desktopOnly">
              {graph
                ? "Hover or focus a task to trace dependencies · Select it for details"
                : readonly
                  ? "Select a card for details"
                  : "Drag a card to change its status · Select it for details"}
            </span>
          )}
          <button onClick={() => launch("settings")}>
            <Settings />
            Settings
          </button>
        </footer>
      </main>
      {editing && (
        <Editor
          key={editing.id}
          initial={editing}
          team={team}
          creating={editing.id === db.next}
          save={save}
          close={inline ? closeDetails : close}
          readOnly={readonly}
          remove={remove}
          inline={inline}
        />
      )}
      {panel && title && (
        <Modal key={panel} title={title} close={close}>
          {panel === "search" && (
            <>
              <input
                autoFocus
                type="search"
                aria-label="Search tasks, teams and actions"
                placeholder="Find tasks, teams or actions…"
                value={query}
                onChange={(e) => search(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    actions[0]?.run();
                  }
                }}
              />
              <div className="matches">
                {actions.map((a) => (
                  <button key={a.name} onClick={a.run}>
                    {a.name}
                    <ArrowUpRight />
                  </button>
                ))}
                {!actions.length && <p>No matches for “{query}”</p>}
              </div>
            </>
          )}
          {panel === "filters" && (
            <>
              <label>
                Status
                <select value={status} onChange={(e) => filter(e.target.value)}>
                  <option value="">All statuses</option>
                  {statuses.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label>
                Assignee
                <select value={person} onChange={(e) => assign(e.target.value)}>
                  <option value="">Everyone</option>
                  {[...members, "Unassigned"].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <div className="actions">
                <button
                  onClick={() => {
                    filter("");
                    assign("");
                    close();
                  }}
                >
                  Clear
                </button>
                <button className="primary" onClick={close}>
                  Show {visible.length} tasks
                </button>
              </div>
            </>
          )}
          {panel === "settings" && (
            <>
              <p>Demo data stays in this browser. Invitations are simulated.</p>
              <button
                onClick={() => {
                  preview(!readonly);
                  close();
                }}
              >
                <Eye />
                {viewerMode ? "Exit viewer preview" : "Preview as viewer"}
              </button>
              <button onClick={() => launch("members")}>
                <Users />
                Manage members
              </button>
              {manage && (
                <label>
                  Team visibility
                  <select
                    value={team.private ? "Private" : "Public"}
                    onChange={(e) =>
                      update({ private: e.target.value === "Private" })
                    }
                  >
                    <option>Public</option>
                    <option>Private</option>
                  </select>
                </label>
              )}
              {!readonly && (
                <button className="danger" onClick={() => launch("reset")}>
                  <RotateCcw />
                  Reset demo data
                </button>
              )}
            </>
          )}
          {panel === "reset" && (
            <>
              <p>
                This replaces all local spaces, teams and tasks with the
                original sample data.
              </p>
              <div className="actions">
                <button onClick={close}>Cancel</button>
                <button
                  className="danger solid"
                  onClick={() => {
                    setDB(seed);
                    clear();
                    close();
                  }}
                >
                  Reset demo data
                </button>
              </div>
            </>
          )}
          {(panel === "spaces" || panel === "teams") && (
            <>
              {(panel === "spaces" ? db.spaces : space.teams).map((v, i) => (
                <button
                  key={i}
                  disabled={panel === "spaces"
                    ? !db.spaces[i].teams.some((t) => canSeeTeam(db.spaces[i], t))
                    : !canSeeTeam(space, space.teams[i])}
                  onClick={() => panel === "spaces"
                    ? go(db.spaces[i].teams.findIndex((t) => canSeeTeam(db.spaces[i], t)), i)
                    : go(i)}
                >
                  {v.name}
                </button>
              ))}
              {!readonly && (
                <button
                  onClick={() =>
                    launch(panel === "spaces" ? "new space" : "new team")
                  }
                >
                  <Plus />
                  Create {panel === "spaces" ? "space" : "team"}
                </button>
              )}
            </>
          )}
          {(panel === "new team" || panel === "new space") && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = new FormData(e.currentTarget),
                  name = String(form.get("name")).trim();
                if (!name) return;
                const fresh: Team = {
                  name: panel === "new team" ? name : "General",
                  private: form.get("visibility") === "Private",
                  roles: { [me]: "Lead" },
                  tasks: [],
                };
                if (panel === "new team")
                  changeSpace(
                    { ...space, teams: [...space.teams, fresh] },
                    space.teams.length,
                  );
                else
                  setDB({
                    ...db,
                    space: db.spaces.length,
                    team: 0,
                    spaces: [
                      ...db.spaces,
                      { name, owner: me, people: [me], teams: [fresh] },
                    ],
                  });
                clear();
                close();
              }}
            >
              <label>
                Name
                <input name="name" maxLength={32} required autoFocus />
              </label>
              <label>
                {panel === "new space" ? "General team" : "Team"} visibility
                <select name="visibility">
                  <option>Public</option>
                  <option>Private</option>
                </select>
              </label>
              <button className="primary">{title}</button>
            </form>
          )}
          {panel === "members" && (
            <>
              <p>
                {space.name} / {team.name} ·{" "}
                {team.private ? "Private" : "Public"}
              </p>
              {members.map((name) => (
                <div className="member" key={name}>
                  <Avatar name={name} />
                  <span>
                    {name}
                    {name === space.owner && " · Owner"}
                  </span>
                  <select
                    aria-label={name + " role"}
                    disabled={
                      !manage ||
                      (team.roles[name] === "Lead" &&
                        members.filter((n) => team.roles[n] === "Lead")
                          .length === 1)
                    }
                    value={team.roles[name]}
                    onChange={(e) =>
                      update({
                        roles: {
                          ...team.roles,
                          [name]: e.target.value as Role,
                        },
                      })
                    }
                  >
                    {["Lead", "Member", "Viewer"].map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                </div>
              ))}
              {manage && (
                <>
                  <label>
                    Add to team
                    <select
                      value=""
                      onChange={(e) =>
                        update({
                          roles: { ...team.roles, [e.target.value]: "Member" },
                        })
                      }
                    >
                      <option disabled value="">
                        Select space member
                      </option>
                      {space.people
                        .filter((n) => !team.roles[n])
                        .map((n) => (
                          <option key={n}>{n}</option>
                        ))}
                    </select>
                  </label>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const name = String(
                        new FormData(e.currentTarget).get("email"),
                      ).trim();
                      notify(
                        space.people.includes(name)
                          ? "Already in this space."
                          : name + " added. Choose them under Add to team.",
                      );
                      if (!space.people.includes(name))
                        changeSpace({
                          ...space,
                          people: [...space.people, name],
                        });
                      e.currentTarget.reset();
                    }}
                  >
                    <label>
                      Invite to space (demo only)
                      <input
                        type="email"
                        required
                        name="email"
                        placeholder="name@example.com"
                      />
                    </label>
                    <button className="primary">Add to space</button>
                    <p role="status">{inviteMessage}</p>
                  </form>
                  {space.owner === me && space.people.length > 1 && (
                    <button onClick={() => launch("transfer")}>
                      Transfer ownership
                    </button>
                  )}
                </>
              )}
            </>
          )}
          {panel === "transfer" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                changeSpace({
                  ...space,
                  owner: String(new FormData(e.currentTarget).get("owner")),
                  // * Keep the previous owner in private teams after ownership changes.
                  teams: space.teams.map((t) => t.private && !t.roles[me]
                    ? { ...t, roles: { ...t.roles, [me]: "Member" } }
                    : t),
                });
                close();
              }}
            >
              <p>
                Only the new owner can transfer ownership of {space.name}{" "}
                afterwards. You stay in the space.
              </p>
              <label>
                New space owner
                <select name="owner">
                  {space.people
                    .filter((n) => n !== me)
                    .map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                </select>
              </label>
              <button className="primary">Transfer ownership</button>
            </form>
          )}
        </Modal>
      )}
    </div>
  );
}
