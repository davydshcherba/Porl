# PORL

PORL is a personal project inspired by Linear. Its main idea is to show tasks as a graph so teammates can see how their work fits together.

**Status** — The [landing page](http://localhost:3000/) includes a live task demo that resets on reload. The [demo workspace](http://localhost:3000/workspace) is a full dashboard on sample data. It has Graph, Board and List views, teams, member roles, a command palette (⌘K or Ctrl+K) and a Viewer preview. Its changes stay in this browser's local storage, and Settings can reset them. Accounts, sync and Supabase are planned.

## Local development

Use Node.js 24 and npm. Run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The starter runs without Supabase credentials.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the source with ESLint. |
| `npm run build` | Create a production build and check TypeScript. |
| `npm start` | Serve the production build after stopping the dev server. |

## Why a graph?

Imagine a team preparing a product launch. The landing page needs final copy, and the copy depends on a pricing decision. A graph makes that chain visible.

```mermaid
graph LR
    A[Decide on pricing] --> B[Finalize copy]
    B --> C[Publish landing page]
```

Each node represents a task. In this example, each arrow points to the task that depends on it.

## Planned workflow

1. Create a workspace called a **Space**.
2. Set up a team and invite members.
3. Create tasks for the team and assign them to individual members.
4. Connect related tasks and explore their relationships in the graph.

## Task statuses

A task has one status. PORL also shows a **Blocked** badge when unfinished prerequisites prevent the task from moving forward.

| Status | Color | Meaning |
| --- | --- | --- |
| ◌ Backlog | Gray | A candidate for future work |
| ○ Todo | Light gray | Planned work awaiting a start |
| ◐ In Progress | Yellow | Someone is working on it |
| ◕ In Review | Purple | Awaiting feedback or approval |
| ● Done | Green | Work is complete |
| ⊗ Canceled | Dark gray | The team has decided to stop pursuing it |

A typical task moves through the following stages. Reviewers can send work back for changes. The team can cancel a task at any open stage.

```mermaid
flowchart LR
    B[Backlog] --> T[Todo] --> P[In Progress] --> R[In Review] --> D[Done]
    R -->|Changes requested| P
    style B fill:#52525b,color:#fff
    style T fill:#e4e4e7,color:#18181b
    style P fill:#fde047,color:#422006
    style R fill:#6b21a8,color:#fff
    style D fill:#166534,color:#fff
```

## Task relationships

| Relationship | Example | Affects blocking? | Scope |
| --- | --- | --- | --- |
| Blocks | Setup blocks implementation. | Yes | MVP |
| Blocked by | Implementation is blocked by setup. | Yes | MVP |
| Related to | The login form and the sign-up form share a design. | No | MVP |
| Parent / Subtask | The authentication task contains a login form subtask. | No | Later |

**Blocks** and **Blocked by** describe the same arrow from opposite ends. **Related to** works in both directions. Only blocking arrows count when checking for cycles. PORL rejects self-links, duplicate links and circular dependencies.

## How blocking works

A task is blocked while **any required predecessor is outside Done**. Tasks with no prerequisites are free to start. Clearing the last blocker removes the badge automatically and leaves the task's status unchanged.

- While blocked, a task cannot move into **In Progress**, **In Review** or **Done**.
- If a prerequisite reopens, work already in progress or in review keeps its status and gains the badge.
- A canceled prerequisite still blocks work. Remove the dependency or replace it with another prerequisite.

### Example — shipping authentication

Each arrow points from a prerequisite to the task that needs it. Design is complete, but Supabase setup is still underway. The three tasks in red are blocked.

```mermaid
flowchart LR
    A["POR-21 · Design auth UI<br/>Done"] --> C["POR-24 · Implement authentication<br/>Todo · Blocked"]
    B["POR-22 · Set up Supabase<br/>In Progress"] --> C
    C --> D["POR-25 · Test authentication<br/>Todo · Blocked"]
    D --> E["POR-26 · Deploy<br/>Todo · Blocked"]
    style A fill:#166534,color:#fff
    style B fill:#fde047,color:#422006
    classDef blocked fill:#991b1b,color:#fff
    class C,D,E blocked
```

The task card shows how many prerequisites are complete and which one still needs attention.

```text
┌────────────────────────────────────────┐
│ POR-24                         Blocked │
│ Implement authentication               │
│ ○ Todo                          @davyd │
├────────────────────────────────────────┤
│ Prerequisites             1 of 2 done  │
│ ✓ POR-21  Design auth UI               │
│ ◐ POR-22  Set up Supabase              │
└────────────────────────────────────────┘
```

When **POR-22** reaches **Done**, only **POR-24** becomes ready to start. Testing still depends on implementation, and deployment still depends on testing.

```mermaid
flowchart LR
    A["POR-21 · Done"] --> C["POR-24 · Todo · Ready"]
    B["POR-22 · Done"] --> C
    C --> D["POR-25 · Blocked"] --> E["POR-26 · Blocked"]
    classDef done fill:#166534,color:#fff
    classDef blocked fill:#991b1b,color:#fff
    class A,B done
    class D,E blocked
    style C fill:#e4e4e7,color:#18181b
```

### Finding the next action

Select a blocked task to trace its dependencies upstream. The graph highlights unfinished prerequisites that have no blockers of their own. Selecting **Deploy** in the first snapshot highlights **Set up Supabase**. In the second snapshot, it highlights **Implement authentication**.

## Roles and permissions

A **Space role** controls workspace administration. A **Team role** controls what someone can do in a specific team. For example, Max can lead Frontend and contribute to Backend without managing the whole Space.

| Area | MVP | Later |
| --- | --- | --- |
| Space roles | Owner, Admin, Member | Guest |
| Team roles | Lead, Member, Viewer | Custom roles |
| Visibility | Public within the Space, Private | Link sharing |
| Dependencies | Within one team | Across teams |

### Example Space

Davyd and Alex have Lead permissions in every team, including private ones. Max has a separate role in each team. Anna illustrates the planned Guest role and can only view Frontend.

```mermaid
flowchart TB
    S[PORL Space] --> D["Davyd · Owner"]
    S --> A["Alex · Admin"]
    S --> M["Max · Member"]
    S --> G["Anna · Guest (later)"]
    D --> L[Lead permissions in all teams]
    A --> L
    L --> F[Frontend]
    L --> B[Backend]
    M -->|Lead| F
    M -->|Member| B
    G -.->|Viewer| F
    style D fill:#854d0e,color:#fff
    style A fill:#6b21a8,color:#fff
    style M fill:#1d4ed8,color:#fff
    style G fill:#52525b,color:#fff
```

### Space permissions

The **Owner** controls ownership and appoints **Admins** to manage the Space. A **Member** can create teams. A **Guest** will have read-only access to invited teams.

| Action | Owner | Admin | Member | Guest (later) |
| --- | :---: | :---: | :---: | :---: |
| Open the Space | Yes | Yes | Yes | Yes |
| Edit Space settings | Yes | Yes | No | No |
| Delete the Space | Yes | No | No | No |
| Transfer ownership | Yes | No | No | No |
| Grant or revoke Admin access | Yes | No | No | No |
| Invite people to the Space | Yes | Yes | No | No |
| Remove Members or Guests | Yes | Yes | No | No |
| Create a team | Yes | Yes | Yes | No |
| Delete a team | Yes | Yes | No | No |
| Access every team, including private teams | Yes | Yes | No | No |

Each Space has exactly one Owner. The Owner must transfer ownership before leaving. Removing someone from the Space keeps their tasks and marks their assignments **Unassigned**.

### Team visibility

**Public** means visible inside the Space. People outside the Space cannot browse its teams.

| For a Space Member | Public team | Private team |
| --- | --- | --- |
| Discover the team | Yes | Only after joining |
| Join | Self-service | By invitation |
| Read tasks and explore the graph | Even before joining | Only after joining |
| Edit tasks | Requires Lead or Member access | Requires Lead or Member access |

Owners and Admins have Lead permissions regardless of visibility. Guests can only join by invitation as Viewers, even in public teams.

### Team permissions

A **Lead** manages the team. A **Member** works on tasks and dependencies. A **Viewer** can open task details, pan, zoom and trace dependencies.

| Action | Lead | Member | Viewer |
| --- | :---: | :---: | :---: |
| View tasks and explore the graph | Yes | Yes | Yes |
| Create and edit tasks | Yes | Yes | No |
| Change status or assignee | Yes | Yes | No |
| Add or remove dependencies | Yes | Yes | No |
| Comment on tasks | Yes | Yes | No |
| Delete tasks | Yes | No | No |
| Add existing Space users to the team | Yes | No | No |
| Change team roles and settings | Yes | No | No |

The team creator becomes its first Lead. Each team must retain at least one Lead. A Lead can add people who already belong to the Space. Inviting someone new to the Space requires an Owner or Admin.

**Creator** and **Assignee** are task fields. Neither grants extra permissions. PORL will enforce access through Supabase Row Level Security (RLS) and server-side checks.

### Graph permissions

In the MVP, both ends of a dependency must belong to the same team. Everyone follows the same cycle and blocking rules, including the Owner.

```mermaid
flowchart TD
    A{Can the user read this team?} -->|No| X[No graph access]
    A -->|Yes| B{Has Lead or Member permissions?}
    B -->|No| V[Explore only]
    B -->|Yes| C{Both tasks in this team?}
    C -->|No| R[Reject dependency]
    C -->|Yes| D{Self-link, duplicate or cycle?}
    D -->|Yes| R
    D -->|No| E[Save dependency and update blockers]
```

### Later — dependencies across teams

When a private task blocks a visible task, the graph will show a placeholder. The hidden task's ID, title, team and assignee stay private.

```mermaid
flowchart TD
    P["Private task<br/>Restricted access"] -->|Blocks| T["POR-42 · Implement payment flow<br/>Todo · Blocked"]
    style P fill:#52525b,color:#fff
    style T fill:#991b1b,color:#fff
```

## Pages

| Page | Purpose |
| --- | --- |
| Landing page | Introduce PORL and show how the task graph works. |
| Dashboard | Manage teams and tasks within a Space. |

## Tech stack

- **Next.js** with the App Router, TypeScript and Tailwind CSS
- **Supabase** for the backend and database

## Dashboard design

The dashboard keeps the selected team, filters and task in sync across **List** and **Graph**. Selecting a row or node opens the same details drawer on the right. Closing it returns focus to the original row or node.

```text
 PORL Space ▾   │ Frontend / Tasks                         + New
                │
 Search    ⌘ K  │ [ List | Graph ]                        Filter
 My tasks       │
                │ ID       Task                  Status       Assignee
 Teams          │ POR-21   Design auth UI        Done         Davyd
 › Frontend     │ POR-22   Set up Supabase       In Progress  Alex
   Backend      │ POR-24   Implement auth        Todo 🔒      Max
   Design       │ POR-25   Test authentication   Todo 🔒      Anna
 + Create team  │
                │
 Settings       │
 Davyd ▾        │
```

### Free component shortlist

The MVP has a **$0 component budget**. Use [Arc UI](https://uiarc.dev/) for interactions and [Affect UI](https://www.affectui.com/) for visual details. Both libraries offer free MIT components. Keep their license and copyright notices when importing source. See the [Arc UI license](https://uiarc.dev/license) and the individual Affect UI pages below. These are planned choices, with no Pro dependencies.

| Navigation | Source | Use in PORL |
| --- | --- | --- |
| [Command Palette](https://uiarc.dev/components/blocks/command-palette) | Arc UI | Open search with ⌘K or Ctrl+K inside a Dialog. Group tasks, teams and quick actions. |
| [Dropdown Menu](https://uiarc.dev/components/dropdown-menu) | Arc UI | Switch Spaces and open account actions in the custom sidebar. |
| [Tabs](https://uiarc.dev/components/tabs) | Arc UI | Switch between List and Graph. |
| [Breadcrumb](https://www.affectui.com/components/breadcrumb) | Affect UI | Show the path from Space to team to task. |
| [Avatar](https://www.affectui.com/components/avatar) | Affect UI | Identify the signed-in user and task assignees. |

| Tasks and forms | Source | Use in PORL |
| --- | --- | --- |
| [Sortable Data Table](https://uiarc.dev/components/sortable-data-table) | Arc UI | Sort tasks by ID, title, status or assignee. |
| [Drawer](https://uiarc.dev/components/drawer) | Arc UI | Inspect and edit a task while keeping the current view visible on desktop. |
| [Dialog](https://uiarc.dev/components/dialog) | Arc UI | Create a Space, team or task. |
| [Combobox](https://uiarc.dev/components/combobox) | Arc UI | Search team members or find a prerequisite by ID or title. |
| [Morph Select](https://uiarc.dev/components/morph-select) | Arc UI | Change status and explain unavailable transitions. |
| [Badge](https://www.affectui.com/components/badge) | Affect UI | Show status, role and a separate Blocked label. |
| [Button](https://www.affectui.com/components/button) | Affect UI | Distinguish primary, secondary and destructive actions. |

### Component checks

The [isolated Chromium suite](tests/ui/README.md) covers all 13 shortlisted components using POR-21, POR-22 and POR-24. Eight interaction scenarios passed in both themes at two viewport widths. Dashboard integration and visual checks are still pending.

### Graph components

Build the sidebar and task graph specifically for PORL. Choose the graph library after testing the authentication example with sample data.

| PORL component | Building blocks | Behavior |
| --- | --- | --- |
| `TaskNode` | [Card](https://www.affectui.com/components/card), Badge, Avatar | Show ID, title, status, assignee and prerequisite progress. |
| `TaskEdge` | Custom SVG paths | Draw arrows toward dependent tasks and highlight the selected chain. |
| `GraphToolbar` | Button, Tabs | Switch views, zoom and fit the graph to the viewport. |
| `TaskDetails` | Drawer | Share one details panel between rows and nodes. |
| `DependencyPicker` | Combobox | Find a task in the current team and choose a relationship. |
| `BlockedIndicator` | Badge with a lock icon | Show why work is blocked without replacing the task status. |

```text
 POR-21 · Design auth UI ──────┐
 Done · Davyd                  │     ┌────────────────────────────┐
                               ├────▶│ POR-24             Blocked │
 POR-22 · Set up Supabase ─────┘     │ Implement authentication   │
 In Progress · Alex                  │ Todo · Max                 │
                                     │ Prerequisites   1 of 2 done│
                                     └────────────────────────────┘
```

**Landing page demo** — Let visitors mark POR-22 as Done. Remove the lock from POR-24, keep its status at Todo and leave testing blocked. Offer a reset so visitors can replay the change.

## Visual direction

PORL is black, white and grey, with two signal colours: green and red. Greyscale photographs set the mood on the landing page and in onboarding. In the workspace, a quiet grid of small grey dots sits behind the graph. Keep task rows and labels on solid surfaces.

### Brand mark

Open the [brand preview](http://localhost:3000/brand) during local development to compare all three states.

- **Primary** — Two solid shapes form a [monochrome P](public/mark.svg) with a diagonal cut. The wordmark and [favicon](public/favicon.svg) share this silhouette.
- **Empty** — `EmptyTasks` pairs a muted mark with a first-task hint.
- **Loading** — `LoadingState` fades the mark down to 40% opacity and back over 1.6 seconds. With reduced motion enabled, the mark stays still and the status text remains visible.

### Reference guide

| Reference | What to carry into PORL |
| --- | --- |
| 01 · Night Halftone | Small grey dots as a quiet grid. Reserve dots for the graph canvas. |
| 02 · Söhne Breit | Wide, tightly spaced lettering for the wordmark and hero. |
| 03 · Aeonik | Geometric shapes and open counters for navigation and task titles. |
| 04 · Cirro | Collapsible sidebar, grouped actions, thin icons, visible shortcuts and a profile at the bottom. |
| 05 · Opero | Centered headline above a large product preview that overlaps the background artwork. |
| 06 · Grey sky | Soft greyscale photographs behind the onboarding panel and the landing page, in the manner of the photographic backdrops on [Ravenna](https://ravenna.ai/). See [Photographs](#photographs). |

### Color palette

PORL is light only. A dark theme was removed because it made the product hard to read. The few dark surfaces that remain, such as the announcement bar, the closing panel and the progress box, are fixed design elements, not a theme.

Use the [Tailwind theme colors](app/globals.css) by role, for example `bg-canvas`, `text-muted` and `bg-ok-fill`.

Everything is black, white or grey, except two signals. **Green** means done, ready or confirm. **Red** means blocked, delete or error. Each signal always comes with an icon or a label, so colour is never the only cue. The filled primary button is black. Selection, links and focus rings are black too.

| Role | Value |
| --- | --- |
| Canvas | `#EDEDEE` |
| Surface | `#FFFFFF` |
| Soft surface | `#F4F4F5` |
| Ink | `#0B0B0C` |
| Muted | `#5B5B64` |
| Divider | `#E4E4E7` |
| Graph edges | `#7B7B84` |
| Green text and icons | `#146C34` |
| Green button | `#16803C` with white text |
| Red text and icons | `#C62828` |
| Red button | `#D32F2F` with white text |
| Red and green tints | `#FDECEC`, `#E6F4EA` |

Green fills the confirming action, such as **Mark as done** and **Complete**. Red fills only the final step of a destructive action, such as **Delete task** after the confirmation. The first **Delete task** is red text.

### Photographs

Backdrops are photographs, graded to greyscale and cropped to the size they are shown at, so the page keeps its black, white and grey palette. All six are CC0 or public domain files from [Wikimedia Commons](https://commons.wikimedia.org/), so no credit is required. The titles are listed for traceability.

| File | Where it is used | Commons title |
| --- | --- | --- |
| `public/bg-alps.webp` | Landing hero, behind the headline and demo | `Swiss Alps, Switzerland (Unsplash).jpg` |
| `public/bg-dolo.webp` | Landing, “Why teams use PORL” board panel | `Croda dei Toni 2024.07 3.jpg` |
| `public/bg-rock.webp` | Landing, Blocking section | `IDANRE HILLS LANDSCAPE causy.jpg` |
| `public/bg-dusk.webp` | Landing, Teams section | `Dusk Sunset Sky.jpg` |
| `public/bg-tree.webp` | Landing closing panel | `Pink sky and tree.jpg` |
| `public/bg-clouds.webp` | Onboarding panel and the space icon | `Cloudy sky deep.jpg` |

Keep text off bright areas of a photograph. Put cards or a dark scrim between the photograph and any copy, as the closing panel does.

### Typography

PORL serves three variable WOFF2 families locally through Fontsource. Use Tailwind’s `font-display` for Unbounded, `font-sans` (the default) for Manrope and `font-mono` for Geist Mono. **Unbounded** has the wide silhouette of the Söhne Breit reference and more angular details. Keep it to short headlines. **Manrope** brings the rounded geometry of Aeonik to dense task lists. **Geist Mono** keeps task IDs aligned.

| Use | Family | Weight | Desktop size |
| --- | --- | --- | --- |
| PORL wordmark | [Unbounded](https://fonts.google.com/specimen/Unbounded) | 700 | 22 px |
| Landing headline | Manrope | 450 | 52–62 px |
| Section headings | [Manrope](https://fonts.google.com/specimen/Manrope) | 500 | 44–56 px |
| Dashboard headings | Manrope | 500 | 20–24 px |
| Body, sidebar and task titles | Manrope | 400 | 14 px |
| Task IDs | [Geist Mono](https://fonts.google.com/specimen/Geist+Mono) | 400 | 12 px |
| Metadata and shortcuts | Geist Mono | 400 | 11–12 px |

Google Fonts lists the SIL Open Font License and Latin and Cyrillic subsets for [Unbounded](https://raw.githubusercontent.com/google/fonts/main/ofl/unbounded/METADATA.pb), [Manrope](https://raw.githubusercontent.com/google/fonts/main/ofl/manrope/METADATA.pb) and [Geist Mono](https://raw.githubusercontent.com/google/fonts/main/ofl/geistmono/METADATA.pb). The [OFL notices](public/licenses/) ship with the app. In a Chromium layout test, the sample headline below fit on three lines at 320, 375, 390 and 430 px with `clamp(28px, 8vw, 88px)` and balanced wrapping.

### Scale

The whole site is drawn at 80% on a desktop with a mouse (a window 901 px wide or more), which is how it fits a laptop. Phones, tablets and narrow windows keep 100%. Every length in the CSS is in rem, so one rule in [`app/globals.css`](app/globals.css) sets the scale: `font-size: 80%` on `html`. Where a size is a number in code, such as an icon, [`app/rem.ts`](app/rem.ts) turns px into rem. The graph canvas lays out in plain numbers, so [`app/workspace/scale.ts`](app/workspace/scale.ts) hands it the same factor. Media queries stay in px, because they cannot read the root size. The sizes quoted in this README are the base scale, before the 80%. Browser zoom adds to it: at 80% in the browser the site is drawn at 64%, so reset it with Cmd+0.

### Onboarding

Choose **Take a tour** on the home page or open [the local tour](http://localhost:3000/onboarding). Three steps introduce task dependencies and automatic unlocking. **Finish** returns home.

The [decorative panel](public/bg-clouds.webp) is a greyscale photograph of clouds. It sits beside the copy on desktop and above it on phones.

### Landing page

Use a light page in the manner of the Chekkit CRM landing the project owner supplied as a reference. Open with a one-line notice, a plain navigation with a grey pill group of links and a black button. Set a light, single-weight headline and two buttons over a full-width greyscale photograph of a misty peak that fades to the page colour at the top. Let the live task demo straddle the lower part of that photograph. It is a copy of the workspace, with a sidebar and a Graph, Board and List switch in its header bar. Complete POR-22 and its card moves to Done in the Board view. Below, put “Why teams use PORL” on the left, with a black button and a photograph that holds three lanes and one card being dragged by a cursor. That picture is decorative and hidden from assistive technology. Then alternate copy and product visuals for blocking and teams, add the numbered steps, and close with a panel over a dark, stormy sky. The photographs are greyscale and the four birds that crossed the headline were painted out of `bg-alps.webp`. The landing page has no customer logos or figures, because PORL has no customers yet.

> **See what connects**<br>
> **your work.**
>
> PORL draws your team’s tasks as a graph, so you can see what is blocked, what is blocking it and what to start next.
>
> **Open workspace ↗**

### Workspace

- **Navigation** — Use a 236 px desktop sidebar on a pale gradient frame. The current view sits on a white pill with a hairline ring. Keep the profile pinned below the team list.
- **Spacing** — Use a 4 px base step. Pair icons and labels with an 8 px gap and use 16 px horizontal padding for controls and rows.
- **Icons** — Import named icons from `app/icons.ts`, which re-exports [Keyline Icons](https://keylineicons.com/icons?style=fill) in the fill style (MIT). Each status has its own shape, so colour is never the only cue. Apply `ui-icon` for 16 px icons.
- **Views** — Graph, Board and List show the same tasks. The Board has one lane per status. A lane with no tasks folds into a slim rail and opens while a card is dragged. Dragging a card changes only its status, and a blocked task cannot be dropped on In Progress, In Review or Done. The Status field in the details panel does the same job without dragging.
- **Layout** — The workspace is a sidebar, one white canvas card and, from 1180 px, a column of detail cards. Selecting a task opens it in that column, with a tab for each task opened this session. Below 1180 px the same content opens in a drawer. Primary buttons are ink-coloured pills. Use `rounded-workspace` for 16 px corners and `rounded-control` for 8 px corners. The `ui-control` class includes the smaller radius and a 44 px minimum height. The `task-row` class starts at 40 px and grows for wrapped content. Both use 14 px text with 20 px line height.
- **Graph** — Connect compact nodes with curved arrows. Selecting a task highlights its upstream path in ink and dims unrelated nodes. Keep status labels and lock icons visible.
- **Feedback** — When a task becomes available, send one brief pulse along the dependency that unlocked it and one green ring on the task, then clear both after 1.4 seconds. Remove the lock and keep the task status unchanged. See [Motion](#motion).

### Motion

PORL stays still almost everywhere. One moment gets the care: a prerequisite finishes and the task that was waiting on it unlocks. The tokens are in [`app/globals.css`](app/globals.css).

| Token | Value | Use |
| --- | --- | --- |
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Things that enter, and presses |
| `--ease-ui` | `cubic-bezier(0.2, 0, 0, 1)` | State changes such as hover and icon swaps |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | Things that cross the screen: the board card and the lanes picture |
| `--ease-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)` | The mobile menu |
| `--motion-fast`, `--motion-standard` | 150 ms, 200 ms | Border, background and icon changes |

| Where | What moves | Timing |
| --- | --- | --- |
| Landing hero | The small label above the headline fades in, then the headline, paragraph and buttons rise in that order. The demo panel arrives last. | Starts at 0, 60, 160, 260 and 340 ms; each runs 400–700 ms |
| Unlock, in the landing demo | The icons of the finished and the unlocked task pop. A line draws from the finished task to the one it unlocked, and a green ring lands on that task as the line arrives. The new **Complete** button and the hint settle. On the Board, the card flies to its new lane. | Icons 300 ms, line 800 ms, ring 600 ms from 420 ms, flight 360 ms |
| Demo view switch | The new view fades in with a 6 px lift. | 220 ms |
| Lanes picture | The card makes its trip once, when the picture is half in view. | 1.1 s |
| Unlock, in the workspace | One pulse along the edge and a green ring on the released task. | Pulse 800 ms, ring 600 ms from 320 ms |
| Mobile menu | The sidebar slides in from the left and the scrim fades. | 320 ms to open, 220 ms to close |
| Onboarding | A step rises in from below on **Continue** and drops in from above on **Back**. | 350 ms |
| Pressed control | `ui-control` scales to 0.97. | 160 ms |

- **Properties** — Animate `opacity`, `transform` (with the `translate` and `scale` properties) and a blur of 4 px at most. The one exception is the unlock line, which animates the SVG `stroke-dashoffset`, because a curved path has no compositor equivalent. CSS one-shots use `animation-fill-mode: backwards`, so no layer stays promoted afterwards. Hover styles sit behind `@media (hover: hover)`.
- **Reduced motion** — With `prefers-reduced-motion: reduce`, the hero, the tour and the demo become fades of 150–200 ms with no delay and no movement. The unlock line, the rings, the board flight, the lanes picture and the workspace pulse are skipped, so the state simply changes, and the mobile menu appears at once. The 0.97 press stays, because it is brief feedback.
- **Stays still** — The command palette and every keyboard shortcut, opening and closing Details, dragging a card on the workspace board, the graph canvas apart from the unlock pulse, collapsing the sidebar, and scroll reveals or parallax on the landing page. Nothing loops on its own except the loading mark.

## Roadmap

- [x] Define the core workflow and choose the tech stack.
- [x] Define task statuses, relationships and blocking rules.
- [x] Define Space and Team roles, visibility and graph permissions.
- [x] Select free UI references for navigation, task forms and the graph.
- [x] Initialize Next.js in the repository root.
- [x] Document the visual references, palette and free font choices.
- [x] Load local variable fonts and verify Ukrainian glyphs.
- [x] Implement the light theme and verify palette contrast. (A dark theme was built, then removed.)
- [x] Configure Keyline icons, spacing, corner radii, task row height and reduced motion.
- [x] Create the monochrome mark, favicon, empty state and loading indicator.
- [x] Build the onboarding tour with a greyscale photograph of clouds.
- [x] Test the shortlisted components with sample tasks in isolation.
- [x] Build the landing page and interactive dependency demo.
- [x] Build the full team dashboard with sample data.
- [x] Prototype the graph and highlight actionable prerequisites.
- [x] Add a Board view and greyscale photographic backdrops.
- [x] Add restrained motion: the hero entrance, the task unlock sequence, the mobile menu and the tour steps.
- [x] Draw the whole site at 80% on desktop, in rem, with one root font size.
- [ ] Add the Admin role, Related to links and task comments on sample data.
- [ ] Connect the interface to Supabase and implement the team and task workflows.
- [ ] Enforce permissions and test access across teams and Spaces.

## License

[MIT](LICENSE) © 2026 Davyd Shcherba
