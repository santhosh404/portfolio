// Imported by name so the bundler only ships the parts of three.js in use.
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  LineSegments,
  LinearSRGBColorSpace,
  MathUtils,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from "three";

const VERTEX_COMMON = /* glsl */ `
  uniform float uTime;
  uniform float uSpread;
  uniform float uRadius;
  attribute float aSeed;
  varying float vDepth;

  vec4 place(vec3 p) {
    float breathe = sin(uTime * 0.7 + aSeed * 6.2831) * 0.012;
    p *= 1.0 + breathe + uSpread * (0.35 + aSeed * 0.9);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    // 1 at the front of the sphere, 0 at the back.
    vDepth = clamp(0.5 - (-mv.z - 6.0) / uRadius * 0.5, 0.0, 1.0);
    return mv;
  }
`;

const POINT_VERTEX = /* glsl */ `
  ${VERTEX_COMMON}
  uniform float uSize;
  uniform float uPixelRatio;
  attribute float aSize;

  void main() {
    vec4 mv = place(position);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aSize * uPixelRatio * (6.0 / -mv.z);
  }
`;

const POINT_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uAlpha;
  varying float vDepth;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.1, d);
    gl_FragColor = vec4(uColor, a * uAlpha * uOpacity * mix(0.16, 1.0, vDepth));
  }
`;

const LINE_VERTEX = /* glsl */ `
  ${VERTEX_COMMON}
  void main() {
    gl_Position = projectionMatrix * place(position);
  }
`;

const LINE_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uAlpha;
  varying float vDepth;

  void main() {
    gl_FragColor = vec4(uColor, uAlpha * uOpacity * mix(0.08, 1.0, vDepth));
  }
`;

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function mount(host: HTMLElement): () => void {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const small = window.innerWidth < 720;

  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ antialias: !small, alpha: true, powerPreference: "low-power" });
  } catch {
    return () => {};
  }
  const pixelRatio = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(35, 1, 0.1, 50);
  camera.position.z = 6;
  const group = new Group();
  scene.add(group);

  const R = 1.6;
  const rand = mulberry32(11);
  const unit = () => {
    const z = rand() * 2 - 1;
    const phi = rand() * Math.PI * 2;
    const s = Math.sqrt(1 - z * z);
    return [s * Math.cos(phi), s * Math.sin(phi), z] as const;
  };

  const shared = {
    uTime: { value: 0 },
    uSpread: { value: 0 },
    uRadius: { value: R },
    uOpacity: { value: 1 },
    uColor: { value: new Color() },
    uPixelRatio: { value: pixelRatio },
  };

  const pointMaterial = (size: number, alpha: number) =>
    new ShaderMaterial({
      uniforms: { ...shared, uSize: { value: size }, uAlpha: { value: alpha } },
      vertexShader: POINT_VERTEX,
      fragmentShader: POINT_FRAGMENT,
      transparent: true,
      depthWrite: false,
    });

  // Dust: a dense shell with a sparse core.
  const DUST = small ? 1100 : 2800;
  const dustPos = new Float32Array(DUST * 3);
  const dustSeed = new Float32Array(DUST);
  const dustSize = new Float32Array(DUST);
  for (let i = 0; i < DUST; i++) {
    const shell = rand() < 0.82;
    const [x, y, z] = unit();
    const r = shell ? R * (0.94 + rand() * 0.12) : R * Math.cbrt(rand()) * 0.9;
    dustPos.set([x * r, y * r, z * r], i * 3);
    dustSeed[i] = rand();
    dustSize[i] = shell ? 0.6 + rand() * 0.8 : 0.4 + rand() * 0.5;
  }
  const dustGeo = new BufferGeometry();
  dustGeo.setAttribute("position", new BufferAttribute(dustPos, 3));
  dustGeo.setAttribute("aSeed", new BufferAttribute(dustSeed, 1));
  dustGeo.setAttribute("aSize", new BufferAttribute(dustSize, 1));
  const dustMat = pointMaterial(2.2, 0.55);
  group.add(new Points(dustGeo, dustMat));

  // Nodes, linked to their nearest neighbours like a knowledge graph.
  const NODES = small ? 90 : 180;
  const nodes: [number, number, number][] = [];
  const nodeSeed = new Float32Array(NODES);
  for (let i = 0; i < NODES; i++) {
    const [x, y, z] = unit();
    nodes.push([x * R, y * R, z * R]);
    nodeSeed[i] = rand();
  }
  const dist = (a: number, b: number) =>
    Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1], nodes[a][2] - nodes[b][2]);
  const adjacency: number[][] = nodes.map(() => []);
  const edges: [number, number][] = [];
  for (let i = 0; i < NODES; i++) {
    const nearest = nodes
      .map((_, j) => j)
      .filter((j) => j !== i)
      .sort((a, b) => dist(i, a) - dist(i, b))
      .slice(0, 3);
    for (const j of nearest) {
      if (dist(i, j) > R * 0.7 || adjacency[i].includes(j)) continue;
      adjacency[i].push(j);
      adjacency[j].push(i);
      edges.push([i, j]);
    }
  }

  const nodeGeo = new BufferGeometry();
  nodeGeo.setAttribute("position", new BufferAttribute(new Float32Array(nodes.flat()), 3));
  nodeGeo.setAttribute("aSeed", new BufferAttribute(nodeSeed, 1));
  nodeGeo.setAttribute("aSize", new BufferAttribute(new Float32Array(NODES).fill(1), 1));
  const nodeMat = pointMaterial(4.2, 0.85);
  group.add(new Points(nodeGeo, nodeMat));

  const linePos = new Float32Array(edges.length * 6);
  const lineSeed = new Float32Array(edges.length * 2);
  edges.forEach(([a, b], k) => {
    linePos.set([...nodes[a], ...nodes[b]], k * 6);
    lineSeed.set([nodeSeed[a], nodeSeed[b]], k * 2);
  });
  const lineGeo = new BufferGeometry();
  lineGeo.setAttribute("position", new BufferAttribute(linePos, 3));
  lineGeo.setAttribute("aSeed", new BufferAttribute(lineSeed, 1));
  const lineMat = new ShaderMaterial({
    uniforms: { ...shared, uAlpha: { value: 0.22 } },
    vertexShader: LINE_VERTEX,
    fragmentShader: LINE_FRAGMENT,
    transparent: true,
    depthWrite: false,
  });
  group.add(new LineSegments(lineGeo, lineMat));

  // Signals walking the graph, one edge at a time.
  const PULSES = small ? 6 : 12;
  const pulses = Array.from({ length: PULSES }, () => {
    const from = Math.floor(rand() * NODES);
    const next = adjacency[from];
    return {
      from,
      to: next.length ? next[Math.floor(rand() * next.length)] : from,
      t: rand(),
      speed: 0.35 + rand() * 0.35,
    };
  });
  const pulsePos = new Float32Array(PULSES * 3);
  const pulseSeed = new Float32Array(PULSES);
  const pulseSize = new Float32Array(PULSES);
  const pulseGeo = new BufferGeometry();
  pulseGeo.setAttribute("position", new BufferAttribute(pulsePos, 3));
  pulseGeo.setAttribute("aSeed", new BufferAttribute(pulseSeed, 1));
  pulseGeo.setAttribute("aSize", new BufferAttribute(pulseSize, 1));
  const pulseMat = pointMaterial(7, 1);
  group.add(new Points(pulseGeo, pulseMat));

  const updatePulses = (dt: number) => {
    pulses.forEach((p, i) => {
      p.t += dt * p.speed;
      if (p.t >= 1) {
        const options = adjacency[p.to].filter((n) => n !== p.from);
        const choices = options.length ? options : adjacency[p.to];
        p.from = p.to;
        p.to = choices.length ? choices[Math.floor(rand() * choices.length)] : p.to;
        p.t = 0;
      }
      const a = nodes[p.from];
      const b = nodes[p.to];
      pulsePos[i * 3] = a[0] + (b[0] - a[0]) * p.t;
      pulsePos[i * 3 + 1] = a[1] + (b[1] - a[1]) * p.t;
      pulsePos[i * 3 + 2] = a[2] + (b[2] - a[2]) * p.t;
      pulseSeed[i] = nodeSeed[p.from] + (nodeSeed[p.to] - nodeSeed[p.from]) * p.t;
      pulseSize[i] = Math.sin(Math.PI * p.t);
    });
    pulseGeo.attributes.position.needsUpdate = true;
    pulseGeo.attributes.aSeed.needsUpdate = true;
    pulseGeo.attributes.aSize.needsUpdate = true;
  };
  updatePulses(0);

  // Theme: draw in the page's ink colour, light or dark.
  const readColor = () => {
    const ink = getComputedStyle(document.documentElement).getPropertyValue("--ink").trim() || "#141414";
    shared.uColor.value.setStyle(ink, LinearSRGBColorSpace);
  };
  readColor();

  // Layout: right of the text on wide screens, above it on narrow ones.
  let baseX = 0;
  let baseY = 0;
  let baseOpacity = 1;
  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const vh = 2 * Math.tan(MathUtils.degToRad(17.5)) * camera.position.z;
    const vw = vh * camera.aspect;
    let radius: number;
    if (camera.aspect > 1.05) {
      radius = vh * (camera.aspect > 1.5 ? 0.34 : 0.28);
      baseX = vw / 2 - radius * 1.2;
      baseY = 0;
      baseOpacity = camera.aspect > 1.5 ? 1 : 0.7;
    } else {
      // Centre the sphere in the free space above the hero text.
      const text = host.parentElement?.querySelector<HTMLElement>(".hero-inner");
      const free = Math.max((text?.offsetTop ?? h * 0.4) - 8, h * 0.25);
      radius = Math.min(vw * 0.4, (free / h) * vh * 0.4);
      baseX = 0;
      baseY = vh / 2 - ((free / 2 + 8) / h) * vh;
      baseOpacity = 0.9;
    }
    group.scale.setScalar(radius / R);
    shared.uRadius.value = radius;
  };
  resize();

  // Input.
  const pointer = { x: 0, y: 0 };
  const tilt = { x: 0, y: 0 };
  const onPointer = (e: PointerEvent) => {
    pointer.x = e.clientX / window.innerWidth - 0.5;
    pointer.y = e.clientY / window.innerHeight - 0.5;
  };
  let scroll = 0;
  const onScroll = () => {
    scroll = Math.min(Math.max(window.scrollY / (host.clientHeight || 1), 0), 1);
  };
  onScroll();

  const start = performance.now();
  let last = start;
  let spread = scroll;
  const frame = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const t = (now - start) / 1000;
    tilt.x += (pointer.y * 0.35 - tilt.x) * 0.04;
    tilt.y += (pointer.x * 0.5 - tilt.y) * 0.04;
    spread += (scroll - spread) * 0.08;
    group.rotation.x = 0.35 + tilt.x;
    group.rotation.y = t * 0.06 + tilt.y;
    group.position.set(baseX, baseY + spread * 0.5, 0);
    shared.uTime.value = t;
    shared.uSpread.value = spread * 0.9;
    shared.uOpacity.value = baseOpacity * (1 - spread * 0.85);
    updatePulses(dt);
    renderer.render(scene, camera);
  };
  const renderStill = () => {
    group.rotation.set(0.35, 0.6, 0);
    group.position.set(baseX, baseY, 0);
    shared.uOpacity.value = baseOpacity;
    renderer.render(scene, camera);
  };

  let inView = true;
  let running = false;
  const update = () => {
    const shouldRun = !reduced && inView && !document.hidden;
    if (shouldRun === running) return;
    running = shouldRun;
    last = performance.now();
    renderer.setAnimationLoop(running ? frame : null);
  };

  const io = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    update();
  });
  io.observe(host);
  const ro = new ResizeObserver(() => {
    resize();
    if (!running) (reduced ? renderStill : () => frame(performance.now()))();
  });
  ro.observe(host);
  const scheme = window.matchMedia("(prefers-color-scheme: dark)");
  const onScheme = () => {
    readColor();
    if (!running) renderStill();
  };
  scheme.addEventListener("change", onScheme);
  document.addEventListener("visibilitychange", update);
  if (!reduced) {
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  if (reduced) renderStill();
  else update();
  requestAnimationFrame(() => host.classList.add("is-ready"));

  return () => {
    renderer.setAnimationLoop(null);
    io.disconnect();
    ro.disconnect();
    scheme.removeEventListener("change", onScheme);
    document.removeEventListener("visibilitychange", update);
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("scroll", onScroll);
    [dustGeo, nodeGeo, lineGeo, pulseGeo].forEach((g) => g.dispose());
    [dustMat, nodeMat, lineMat, pulseMat].forEach((m) => m.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  };
}
