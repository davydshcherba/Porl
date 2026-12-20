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
export const key = "porl-workspace-v1";
export function load(): Data {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? seed;
  } catch {
    return seed;
  }
}
