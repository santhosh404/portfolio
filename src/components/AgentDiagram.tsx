/**
 * A simplified, animated view of the multi-agent platform. Pure SVG + SMIL:
 * no JavaScript. Two layouts (wide and narrow) so labels stay legible.
 */

type Box = { x: number; y: number; w: number; h: number; title: string; sub: string };
type Layout = {
  w: number;
  h: number;
  label: [number, number];
  boxes: Box[];
  dots: [number, number][];
  dotLabel: { x: number; y: number; anchor: "middle" | "start" };
  edges: string[];
  journeys: { d: string; begin: number; reverse?: boolean }[];
};

const DUR = 4.8;

const wide: Layout = (() => {
  const dotsY = [122, 162, 202, 242, 282];
  const toDot = (y: number) => `M90,202 L336,202 C374,202 374,${y} 406,${y}`;
  return {
    w: 720,
    h: 420,
    label: [22, 30],
    boxes: [
      { x: 20, y: 176, w: 124, h: 52, title: "Learner UI", sub: "Streams over SSE" },
      { x: 186, y: 176, w: 150, h: 52, title: "Orchestrator", sub: "ReAct tool-use loop" },
      { x: 500, y: 96, w: 200, h: 52, title: "Tools ×70", sub: "Human approval when it matters" },
      { x: 500, y: 176, w: 200, h: 52, title: "Hybrid RAG", sub: "pgvector + full-text · RRF" },
      { x: 500, y: 256, w: 200, h: 52, title: "Skills ×34", sub: "Loaded on demand, model-routed" },
      { x: 186, y: 344, w: 150, h: 52, title: "LiteLLM gateway", sub: "Budgets · rate limits" },
      { x: 400, y: 344, w: 190, h: 52, title: "Claude Sonnet · Haiku", sub: "On AWS Bedrock" },
    ],
    dots: dotsY.map((y) => [412, y]),
    dotLabel: { x: 412, y: 96, anchor: "middle" },
    edges: [
      "M144,202 L186,202",
      ...dotsY.map((y) => `M336,202 C374,202 374,${y} 406,${y}`),
      "M418,122 L500,122",
      "M418,162 C459,162 459,122 500,122",
      "M418,202 L500,202",
      "M418,242 C459,242 459,282 500,282",
      "M418,282 L500,282",
      "M261,228 L261,344",
      "M336,370 L400,370",
    ],
    journeys: [
      { d: `${toDot(122)} L560,122`, begin: 0 },
      { d: "M261,202 L261,370 L470,370", begin: 0.8 },
      { d: `${toDot(202)} L560,202`, begin: 1.6 },
      { d: `${toDot(162)} L418,162 C459,162 459,122 500,122 L560,122`, begin: 2.4 },
      { d: `${toDot(282)} L560,282`, begin: 3.2 },
      { d: `${toDot(242)} L418,242 C459,242 459,282 500,282 L560,282`, begin: 4.0, reverse: true },
    ],
  };
})();

const narrow: Layout = (() => {
  const dotsX = [56, 96, 136, 176, 216];
  const target = [68, 68, 180, 292, 292];
  const path = (i: number) => {
    const cx = dotsX[i];
    const bx = target[i];
    return `M91,71 L91,182 C91,207 ${cx},207 ${cx},226 L${cx},238 C${cx},269 ${bx},269 ${bx},300 L${bx},330`;
  };
  return {
    w: 360,
    h: 372,
    label: [16, 26],
    boxes: [
      { x: 16, y: 46, w: 150, h: 50, title: "Learner UI", sub: "Streams over SSE" },
      { x: 194, y: 46, w: 150, h: 50, title: "Sonnet · Haiku", sub: "On AWS Bedrock" },
      { x: 16, y: 132, w: 150, h: 50, title: "Orchestrator", sub: "ReAct tool-use loop" },
      { x: 194, y: 132, w: 150, h: 50, title: "LiteLLM gateway", sub: "Budgets · rate limits" },
      { x: 16, y: 300, w: 104, h: 56, title: "Tools ×70", sub: "Human approval" },
      { x: 128, y: 300, w: 104, h: 56, title: "Hybrid RAG", sub: "Vector + FTS" },
      { x: 240, y: 300, w: 104, h: 56, title: "Skills ×34", sub: "On demand" },
    ],
    dots: dotsX.map((x) => [x, 232]),
    dotLabel: { x: 232, y: 236, anchor: "start" },
    edges: [
      "M91,96 L91,132",
      "M166,157 L194,157",
      "M269,132 L269,96",
      ...dotsX.map((x) => `M91,182 C91,207 ${x},207 ${x},226`),
      ...dotsX.map((x, i) => `M${x},238 C${x},269 ${target[i]},269 ${target[i]},300`),
    ],
    journeys: [
      { d: path(0), begin: 0 },
      { d: "M91,157 L269,157 L269,71", begin: 0.8 },
      { d: path(2), begin: 1.6 },
      { d: path(3), begin: 2.4 },
      { d: path(1), begin: 3.2 },
      { d: path(4), begin: 4.0, reverse: true },
    ],
  };
})();

function Diagram({ layout, className }: { layout: Layout; className: string }) {
  const { w, h } = layout;
  return (
    <svg
      className={`diagram ${className}`}
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label="Diagram: a learner UI talks to an orchestrator agent, which delegates to five sub-agents that use 70 tools, hybrid retrieval and 34 skills. Model calls go through a LiteLLM gateway to Claude Sonnet and Haiku on AWS Bedrock, and every call is traced with Langfuse and OpenTelemetry."
    >
      <rect className="d-frame" x="1" y="1" width={w - 2} height={h - 2} rx="14" />
      <text className="d-caption" x={layout.label[0]} y={layout.label[1]}>
        TRACED END TO END · LANGFUSE + OPENTELEMETRY
      </text>

      {layout.edges.map((d) => (
        <path key={d} className="d-edge" d={d} />
      ))}

      {layout.journeys.map((j) => (
        <circle key={j.d + j.begin} className="d-pulse" r="3.5" opacity="0">
          <animateMotion
            dur={`${DUR}s`}
            begin={`${j.begin}s`}
            repeatCount="indefinite"
            path={j.d}
            calcMode="linear"
            keyPoints={j.reverse ? "1;0;0" : "0;1;1"}
            keyTimes="0;0.6;1"
          />
          <animate
            attributeName="opacity"
            dur={`${DUR}s`}
            begin={`${j.begin}s`}
            repeatCount="indefinite"
            values="0;1;1;0;0"
            keyTimes="0;0.06;0.54;0.6;1"
          />
        </circle>
      ))}

      {layout.dots.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} className="d-dot" cx={cx} cy={cy} r="6" />
      ))}
      <text
        className="d-sub"
        x={layout.dotLabel.x}
        y={layout.dotLabel.y}
        textAnchor={layout.dotLabel.anchor}
      >
        Sub-agents ×5
      </text>

      {layout.boxes.map((b) => (
        <g key={b.title}>
          <rect className="d-box" x={b.x} y={b.y} width={b.w} height={b.h} rx="9" />
          <text className="d-title" x={b.x + 14} y={b.y + 22}>
            {b.title}
          </text>
          <text className="d-sub" x={b.x + 14} y={b.y + 39}>
            {b.sub}
          </text>
        </g>
      ))}
    </svg>
  );
}

export default function AgentDiagram() {
  return (
    <figure className="diagram-wrap" data-reveal>
      <Diagram layout={wide} className="diagram-wide" />
      <Diagram layout={narrow} className="diagram-narrow" />
    </figure>
  );
}
