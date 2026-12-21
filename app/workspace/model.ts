export const statuses = [
  "Backlog",
  "Todo",
  "In Progress",
  "In Review",
  "Done",
  "Canceled",
] as const;
export type Status = (typeof statuses)[number];
export type Task = {
  id: number;
  title: string;
  description: string;
  status: Status;
  person: string;
  needs: number[];
  related: number[];
};
export type Role = "Lead" | "Member" | "Viewer";
export type Team = {
  name: string;
  private: boolean;
  roles: Record<string, Role>;
  tasks: Task[];
};
export type Space = {
  name: string;
  people: string[];
  owner: string;
  teams: Team[];
};
export type Data = {
  spaces: Space[];
  space: number;
  team: number;
  next: number;
};
export const me = "Davyd Shcherba";
const people = [me, "Alex Morgan", "Mia Chen", "Leo Park", "Anna Lee"];
export function task(
  id: number,
  title: string,
  status: Status = "Todo",
  person = 0,
  needs: number[] = [],
  description = "",
): Task {
  return {
    id,
    title,
    status,
    person: people[person],
    needs,
    description,
    related: [],
  };
}
function team(name: string, tasks: Task[], privateTeam = false): Team {
  return {
    name,
    tasks,
    private: privateTeam,
    roles: {
      [me]: "Lead",
      "Alex Morgan": "Member",
      "Mia Chen": "Member",
      "Leo Park": "Member",
      "Anna Lee": "Viewer",
    },
  };
}
export const seed: Data = {
  space: 0,
  team: 0,
  next: 42,
  spaces: [
    {
      name: "PORL Studio",
      people,
      owner: me,
      teams: [
        team("Frontend", [
          task(
            21,
            "Design auth UI",
            "Done",
            2,
            [],
            "Design the login, sign-up and password recovery screens.",
          ),
          task(
            22,
            "Set up Supabase",
            "In Progress",
            0,
            [],
            "Configure the auth provider and callback URLs for the staging environment.",
          ),
          task(
            24,
            "Implement authentication",
            "Todo",
            1,
            [21, 22],
            "Connect the login form to Supabase Auth and handle failed sign-ins.",
          ),
          task(
            25,
            "Test authentication",
            "Todo",
            3,
            [24],
            "Cover successful login, invalid credentials and session expiry.",
          ),
          task(
            26,
            "Deploy to production",
            "Todo",
            0,
            [25, 29],
            "Release the verified sign-in flow.",
          ),
          task(
            27,
            "Write release notes",
            "In Review",
            1,
            [],
            "Review the launch announcement with the team.",
          ),
          task(
            28,
            "Prepare help center",
            "In Progress",
            2,
            [21],
            "Add screenshots and a password recovery guide.",
          ),
          task(
            29,
            "Publish help articles",
            "Todo",
            3,
            [28, 27],
            "Publish the approved support copy.",
          ),
          task(
            30,
            "Audit keyboard access",
            "Backlog",
            0,
            [],
            "Check tab order, focus rings and the login dialog.",
          ),
        ]),
        team(
          "Backend",
          [
            task(31, "Define user schema", "Done", 1),
            task(32, "Add access policies", "In Progress", 0, [31]),
            task(33, "Test team permissions", "Todo", 3, [32]),
          ],
          true,
        ),
        team("Design", [
          task(38, "Sketch app icon", "Done", 2),
          task(39, "Review onboarding", "In Review", 0, [38]),
          task(40, "Export assets", "Todo", 2, [39]),
          task(41, "Explore empty states", "Backlog", 1),
        ]),
      ],
    },
  ],
};
export function remaining(task: Task, tasks: Task[]) {
  return task.needs.filter(
    (id) => !tasks.some((t) => t.id === id && t.status === "Done"),
  );
}
// * Walk upstream for both path highlighting and cycle prevention.
export function upstream(id: number, tasks: Task[]) {
  const seen = new Set<number>(),
    pending = [id];
  while (pending.length) {
    const current = pending.pop()!;
    if (seen.has(current)) continue;
    seen.add(current);
    pending.push(...(tasks.find((t) => t.id === current)?.needs ?? []));
  }
  return seen;
}
// * Both the board and editor use this rule so dependency state stays consistent.
export function transitionError(task: Task, tasks: Task[]): string {
  const active = ["In Progress", "In Review", "Done"];
  if (active.includes(task.status) && remaining(task, tasks).length)
    return "Finish or remove prerequisites before advancing this task.";
  if (task.status !== "Done") {
    const dependent = tasks.find(
      (row) => row.id !== task.id && active.includes(row.status) &&
        upstream(row.id, tasks.map((t) => t.id === task.id ? task : t)).has(task.id),
    );
    if (dependent)
      return `Reopen POR-${dependent.id} to Backlog or Todo first.`;
  }
  return "";
}

export function canSeeTeam(space: Space, team: Team) {
  return !team.private || space.owner === me || !!team.roles[me];
}

export function canEditTeam(space: Space, team: Team) {
  return canSeeTeam(space, team) &&
    (space.owner === me || team.roles[me] === "Lead" || team.roles[me] === "Member");
}

export function canManageTeam(space: Space, team: Team) {
  return canSeeTeam(space, team) && (space.owner === me || team.roles[me] === "Lead");
}

export const key = "porl-workspace-v1";

// * Stored browser data may come from an older version or be edited manually.
function validData(value: unknown): value is Data {
  if (!value || typeof value !== "object") return false;
  const d = value as Data;
  if (!Array.isArray(d.spaces) || !d.spaces.length ||
    !Number.isInteger(d.space) || !Number.isInteger(d.team) ||
    !Number.isSafeInteger(d.next) || d.next < 1) return false;
  const ids = new Set<number>();
  for (const space of d.spaces) {
    if (!space || typeof space.name !== "string" || typeof space.owner !== "string" ||
      !Array.isArray(space.people) || !space.people.every((p) => typeof p === "string") ||
      !Array.isArray(space.teams) || !space.teams.length) return false;
    for (const team of space.teams) {
      if (!team || typeof team.name !== "string" || typeof team.private !== "boolean" ||
        !team.roles || typeof team.roles !== "object" || Array.isArray(team.roles) ||
        !Object.values(team.roles).every((r) => ["Lead", "Member", "Viewer"].includes(r)) ||
        !Array.isArray(team.tasks)) return false;
      for (const t of team.tasks) {
        if (!t || !Number.isSafeInteger(t.id) || t.id < 1 || ids.has(t.id) ||
          typeof t.title !== "string" || typeof t.description !== "string" ||
          typeof t.person !== "string" || !statuses.includes(t.status) ||
          !Array.isArray(t.needs) || !t.needs.every(Number.isSafeInteger) ||
          !Array.isArray(t.related) || !t.related.every(Number.isSafeInteger)) return false;
        ids.add(t.id);
      }
      if (team.tasks.some((t) => t.needs.some((id) => !team.tasks.some((row) => row.id === id)) ||
        t.needs.some((id) => upstream(id, team.tasks).has(t.id)))) return false;
    }
  }
  const space = d.spaces[d.space];
  return !!space?.teams[d.team] && canSeeTeam(space, space.teams[d.team]) &&
    [...ids].every((id) => id < d.next);
}

export function load(): Data {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
    return validData(value) ? value : seed;
  } catch {
    return seed;
  }
}
