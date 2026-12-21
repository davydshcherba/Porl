import { useState, useMemo, useEffect, useRef } from "react";
import {
  ReactFlow,
  Controls,
  Background,
  Handle,
  Position,
  MarkerType,
  useReactFlow,
  type FitViewOptions,
  type NodeProps,
  type Node,
} from "@xyflow/react";
import dagre from "@dagrejs/dagre";
import { GitMerge } from "../icons";
import { type Task, upstream, remaining } from "./model";
import { Avatar, State } from "./parts";

type Props = {
  /** The page scale, a factor of the 16px base. See scale.ts. */
  scale?: number;
  tasks: Task[];
  all: Task[];
  open: (task: Task) => void;
  selected?: number;
  deselect: () => void;
  unlocked: string[];
  /** Changes when the canvas is resized by the details column. */
  fit: string;
};
// * Opening the details column narrows the canvas, so frame the graph again.
function Refit({ signal, options }: { signal: string; options: FitViewOptions }) {
  const { fitView } = useReactFlow();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(
      () => fitView({ ...options, duration: calm ? 0 : 220 }),
      60,
    );
    return () => clearTimeout(timer);
  }, [signal]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
type Data = Props & {
  task: Task;
  dim: boolean;
  active: boolean;
  vertical: boolean;
  highlight: boolean;
  trace: (id?: number) => void;
};
function TaskNode({ data }: { data: Data }) {
  const { task: t, all, open, dim, active, vertical, highlight, trace, unlocked } =
    data;
  return (
    <button
      className="taskNode"
      data-dim={dim}
      data-active={active}
      data-highlight={highlight}
      data-released={unlocked.some((edge) => edge.endsWith("-" + t.id))}
      onClick={() => open(t)}
      onFocus={() => trace(t.id)}
      onBlur={() => trace(undefined)}
    >
      <Handle
        type="target"
        position={vertical ? Position.Top : Position.Left}
      />
      <span className="nodeMeta">
        <span>POR-{t.id}</span>
        {!!t.needs.length && (
          <span>
            <GitMerge />
            {t.needs.length - remaining(t, all).length}/{t.needs.length}
          </span>
        )}
      </span>
      <strong>{t.title}</strong>
      <span className="nodeFoot">
        <State task={t} tasks={all} />
        <Avatar name={t.person} />
      </span>
      <Handle
        type="source"
        position={vertical ? Position.Bottom : Position.Right}
      />
    </button>
  );
}
const nodeTypes = {
  task: (props: NodeProps<Node<Data>>) => <TaskNode data={props.data} />,
};

export function Graph(props: Props) {
  const { tasks, all, selected } = props;
  // * The canvas is laid out in plain numbers. They follow the root font size of the page.
  const { scale } = props;
  const k = scale ?? 1;
  const [hover, setHover] = useState<number>();
  const [vertical] = useState(() => window.innerWidth < 720);
  const focus = hover ?? selected;
  const path = focus ? upstream(focus, all) : null;
  const ids = new Set(tasks.map((t) => t.id));
  // * Hover changes the highlighted path, not the geometry of the graph.
  const graph = useMemo(() => {
    const graph = new dagre.graphlib.Graph()
      .setGraph({
        rankdir: vertical ? "TB" : "LR",
        ranksep: 62 * k,
        nodesep: 42 * k,
        // * dagre also keeps 20 between the lines of long links.
        edgesep: 20 * k,
      })
      .setDefaultEdgeLabel(() => ({}));
    for (const t of [...tasks].reverse())
      graph.setNode(String(t.id), { width: 238 * k, height: 126 * k });
    for (const t of [...tasks].reverse())
      for (const id of t.needs) {
        if (graph.hasNode(String(id))) graph.setEdge(String(id), String(t.id));
      }
    dagre.layout(graph);
    return graph;
  }, [tasks, vertical, k]);
  const edges = tasks.flatMap((t) =>
    t.needs
      .filter((id) => ids.has(id))
      .map((id) => {
        const lit = path
          ? path.has(t.id)
          : all.find((n) => n.id === id)?.status === "Done";
        const color = lit ? "var(--color-edge-active)" : "var(--color-edge)";
        return {
          id: id + "-" + t.id,
          className: props.unlocked.includes(id + "-" + t.id)
            ? "unlocked"
            : undefined,
          source: String(id),
          target: String(t.id),
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color,
            width: 17,
            height: 17,
          },
          style: {
            stroke: color,
            // * The arrowhead is sized in stroke widths, so it follows this.
            strokeWidth: 1.8 * k,
            opacity: path && !lit ? 0.18 : 1,
          },
        };
      }),
  );
  const nodes = tasks.map((task) => {
    const { x, y } = graph.node(String(task.id));
    return {
      id: String(task.id),
      type: "task",
      position: { x: x - 119 * k, y: y - 63 * k },
      width: 238 * k,
      height: 126 * k,
      data: {
        ...props,
        task,
        vertical,
        trace: setHover,
        active: task.id === focus,
        highlight:
          !!path?.has(task.id) &&
          !remaining(task, all).length &&
          task.status !== "Done",
        dim: !!path && !path.has(task.id),
      },
    };
  });
  // * On a phone, fitting everything shrinks the text below 6px. Keep it readable and let people pan.
  const fitOptions = {
    padding: { top: 24 * k, right: 24 * k, bottom: 64 * k, left: 24 * k },
    minZoom: vertical ? 0.62 : 0.15,
    maxZoom: 1.1,
  };
  // * Until the scale is known there is nothing to lay out. This is before the first paint.
  if (scale === undefined) return null;
  return (
    <ReactFlow
      onPaneClick={props.deselect}
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      nodesDraggable={false}
      nodesConnectable={false}
      elementsSelectable={false}
      nodesFocusable={false}
      edgesFocusable={false}
      minZoom={0.15}
      maxZoom={2}
      fitView
      fitViewOptions={fitOptions}
      onNodeMouseEnter={(_, n) => setHover(+n.id)}
      onNodeMouseLeave={() => setHover(undefined)}
    >
      <Refit signal={props.fit + "@" + k} options={fitOptions} />
      <Background color="var(--color-divider)" gap={20 * k} size={1.25 * k} />
      <Controls
        showInteractive={false}
        orientation="horizontal"
        fitViewOptions={fitOptions}
      />
    </ReactFlow>
  );
}
