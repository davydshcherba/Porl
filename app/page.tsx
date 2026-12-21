import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  CircleCheck,
  CircleDashed,
  CircleHalf,
  CodeXml,
  Cursor,
  Database,
  Layers,
  Lock,
  Palette,
  User,
} from "./icons";
import { Wordmark } from "./brand/mark";
import { LanesStory } from "./lanes-story";
import { Demo } from "./workspace/demo";
import { rem } from "./rem";
import s from "./landing.module.css";

const steps = [
  [
    "Connect tasks",
    "Draw a path from each prerequisite to the task that needs it.",
  ],
  [
    "Find the blocker",
    "Follow the arrows back from a locked task to see what’s still open.",
  ],
  [
    "Unlock the next step",
    "Complete the last prerequisite and the next task becomes available.",
  ],
];

const tiles = [
  ["Frontend", CodeXml, false],
  ["Backend", Database, true],
  ["Design", Palette, false],
  ["All tasks", Layers, false],
  ["My tasks", User, false],
  ["Blocked", Lock, false],
] as const;

export default function Home() {
  return (
    <main className={s.page}>
      <div className={s.notice}>
        Early demo: tasks, graph and roles run in your browser. Accounts and
        sync are planned.
        <Link href="/workspace">Open the workspace</Link>
      </div>

      <div className={s.heroWrap}>
        <header className={s.nav}>
          <Link href="/" className="text-[1.25rem]" aria-label="PORL home">
            <Wordmark />
          </Link>
          <nav aria-label="Page">
            <a href="#product">Product</a>
            <a href="#blocking">Blocking</a>
            <a href="#how">How it works</a>
            <Link href="/onboarding">Take a tour</Link>
          </nav>
          <div className={s.navEnd}>
            <Link href="/workspace" className={`${s.btn} ${s.dark}`}>
              Open workspace
            </Link>
          </div>
        </header>

        <section className={s.hero}>
          <span className={s.kicker}>Dependency-aware task tracker</span>
          <h1>See what connects your work</h1>
          <p>
            PORL draws your team’s tasks as a graph, so you can see what is
            blocked, what is blocking it and what to start next.
          </p>
          <div className={s.actions}>
            <Link href="/workspace" className={`${s.btn} ${s.dark}`}>
              Open workspace <ArrowUpRight size={rem(16)} aria-hidden="true" />
            </Link>
            <Link href="/onboarding" className={`${s.btn} ${s.ghost}`}>
              Take a tour
            </Link>
          </div>
        </section>

        <div id="product" className={s.product}>
          <Demo />
        </div>
      </div>

      <div className={s.frame}>
        <section className={s.why} aria-labelledby="why-h">
          <h2 id="why-h">Why teams use PORL</h2>
          <p>
            Teams see every task and what it is waiting on in one place, so
            nobody has to ask what is blocked.
          </p>
          <a href="#product" className={`${s.btn} ${s.dark}`}>
            Try the demo
          </a>
          {/* * A picture of the board: one card is mid-drag from In progress to Done. */}
          <LanesStory className={s.lanesPanel}>
            <div className={s.laneCol}>
              <span className={s.pill}>
                <CircleDashed size={rem(15)} /> Todo
              </span>
              <div className={s.laneBox}>
                <div className={s.miniCard}>
                  <span>POR-24</span>
                  <strong>Implement authentication</strong>
                  <div>
                    <em className={s.bad}>
                      <Lock size={rem(12)} /> Blocked
                    </em>
                    <b>M</b>
                  </div>
                </div>
              </div>
            </div>
            <div className={s.laneCol}>
              <span className={s.pill}>
                <CircleHalf size={rem(15)} /> In progress
              </span>
              <div className={s.laneBox}>
                <div className={s.slot} data-slot />
              </div>
            </div>
            <div className={s.laneCol}>
              <span className={`${s.pill} ${s.pillDone}`}>
                <CircleCheck size={rem(15)} /> Done
              </span>
              <div className={s.laneBox}>
                <div className={s.miniCard}>
                  <span>POR-21</span>
                  <strong>Design auth UI</strong>
                  <div>
                    <em className={s.ok}>
                      <CircleCheck size={rem(12)} /> Done
                    </em>
                    <b>D</b>
                  </div>
                </div>
              </div>
            </div>
            <div className={`${s.miniCard} ${s.flying}`} data-flying>
              <span>POR-22</span>
              <strong>Set up Supabase</strong>
              <div>
                <em>
                  <CircleHalf size={rem(12)} /> In progress
                </em>
                <b>A</b>
              </div>
              <Cursor size={rem(30)} className={s.grab} data-grab />
            </div>
          </LanesStory>
        </section>

        <section id="blocking" className={s.block} aria-labelledby="blocking-h">
          <div className={s.copy}>
            <p className={s.kick} style={{ "--k": "var(--color-bad)" } as React.CSSProperties}>
              <i /> Blocking
            </p>
            <h2 id="blocking-h">A task waits until its prerequisites are done</h2>
            <p>
              Blocked tasks say what they are waiting on. When the last
              prerequisite is done, the badge goes away and the task is ready
              to start.
            </p>
            <Link href="/workspace" className={s.more}>
              Open the workspace <ChevronRight size={rem(14)} aria-hidden="true" />
            </Link>
            <ul className={s.rows}>
              <li>Blocks and Blocked by are one arrow, seen from both ends</li>
              <li>A canceled prerequisite still blocks the task</li>
              <li>Circular dependencies are rejected</li>
            </ul>
          </div>
          <div className={`${s.visual} ${s.night}`} aria-hidden="true">
            <div className={s.taskCard}>
              <div className={s.taskHead}>
                <span>POR-24</span>
                <em>
                  <Lock size={rem(12)} /> Blocked
                </em>
              </div>
              <strong>Implement authentication</strong>
              <div className={s.taskMeta}>
                <span>
                  <CircleDashed size={rem(15)} /> Todo
                </span>
                <b>AM</b>
              </div>
              <div className={s.prereq}>
                <p>
                  Prerequisites <small>1 of 2 done</small>
                </p>
                <div>
                  <CircleCheck size={rem(15)} className={s.ok} />
                  POR-21 Design auth UI
                </div>
                <div>
                  <CircleHalf size={rem(15)} className={s.wip} />
                  POR-22 Set up Supabase
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="teams"
          className={s.block}
          data-flip="true"
          aria-labelledby="teams-h"
        >
          <div className={s.copy}>
            <p className={s.kick} style={{ "--k": "var(--color-ink)" } as React.CSSProperties}>
              <i /> Teams
            </p>
            <h2 id="teams-h">One space, a lane for every team</h2>
            <p>
              A space holds your teams. Public teams are visible to everyone in
              the space. Private teams are by invitation.
            </p>
            <Link href="/onboarding" className={s.more}>
              Take a tour <ChevronRight size={rem(14)} aria-hidden="true" />
            </Link>
            <ul className={s.rows}>
              <li>Space roles: Owner, Admin and Member</li>
              <li>Team roles: Lead, Member and Viewer</li>
              <li>Dependencies stay within one team</li>
            </ul>
          </div>
          <div className={`${s.visual} ${s.dawn}`} aria-hidden="true">
            <div className={s.tiles}>
              {tiles.map(([name, Icon, locked]) => (
                <div className={s.tileCell} key={name}>
                  <span>
                    <Icon size={rem(16)} />
                  </span>
                  <b>
                    {name}
                    {locked && <Lock size={rem(12)} />}
                  </b>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className={s.how} aria-labelledby="how-h">
          <h2 id="how-h">How it works</h2>
          <ol className={s.steps}>
            {steps.map(([title, text], i) => (
              <li key={title}>
                <span>0{i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={s.final} aria-labelledby="final-h">
          <div>
            <h2 id="final-h">Open the demo workspace</h2>
            <p>
              Complete POR-22 to unlock POR-24. Demo changes stay in this
              browser and reset on reload.
            </p>
            <div className={s.actions}>
              <Link href="/workspace" className={`${s.btn} ${s.light}`}>
                Open workspace <ArrowRight size={rem(16)} aria-hidden="true" />
              </Link>
              <Link href="/onboarding" className={`${s.btn} ${s.outline}`}>
                Take a tour
              </Link>
            </div>
          </div>
        </section>
      </div>

      <footer className={s.foot}>
        <Link href="/" aria-label="PORL home">
          <Wordmark />
        </Link>
        <a href="#">Back to top ↑</a>
      </footer>
    </main>
  );
}
