// Interactive figures for "Random spanning trees". They run the functions in
// ./algorithms, the same code the post shows.
//   <div class="rst-maze" data-algo="wilson|aldous-broder|dfs" data-cols="24" data-rows="14"></div>
//   <div class="rst-graph" data-mode="count|resistance"></div>
import {
  aldousBroder, allSpanningTrees, countSpanningTrees, effectiveResistances, graphFrom, gridGraph,
  laplacian, randomDfs, randomInt, sample, wilson, type Edge, type Graph, type Step,
} from "./algorithms";

const css = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
function el<K extends keyof HTMLElementTagNameMap>(tag: K, attrs: Record<string, string> = {}, ...kids: (Node | string)[]) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  e.append(...kids);
  return e;
}
const SVGNS = "http://www.w3.org/2000/svg";
function svg(tag: string, attrs: Record<string, string | number> = {}) {
  const e = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
}
const onTheme = (f: () => void) =>
  new MutationObserver(f).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

// ---------- Mazes: spanning trees of a grid ----------

const SAMPLERS: Record<string, { name: string; run: (g: Graph, start: number) => Generator<Step, Edge[]> }> = {
  wilson: { name: "Wilson (uniform)", run: wilson },
  "aldous-broder": { name: "Aldous–Broder (uniform)", run: aldousBroder },
  dfs: { name: "Depth-first search (not uniform)", run: randomDfs },
};

class Maze {
  cols: number; rows: number; algo: string; graph: Graph;
  canvas = el("canvas", { class: "rst-canvas", "aria-label": "A maze being generated" });
  select = el("select", { "aria-label": "Algorithm" });
  speed: HTMLInputElement;
  status = el("p", { class: "rst-status" });
  open: Set<number>[] = []; touched = new Uint8Array(0);
  steps = 0; edges = 0; at = -1; trail: number[] = [];
  gen!: Generator<Step, Edge[]>;
  done = false; fast = false; visible = false; raf = 0;

  root: HTMLElement;

  constructor(root: HTMLElement) {
    this.root = root;
    this.cols = +(root.dataset.cols ?? 24);
    this.rows = +(root.dataset.rows ?? 14);
    this.algo = root.dataset.algo ?? "wilson";
    this.graph = gridGraph(this.cols, this.rows);
    for (const [k, v] of Object.entries(SAMPLERS)) this.select.append(el("option", { value: k }, v.name));
    this.select.value = this.algo;
    this.speed = el("input", { type: "range", min: "0", max: "100", value: root.dataset.speed ?? "35", "aria-label": "Speed" });
    const again = el("button", { type: "button", class: "btn sm" }, "New maze");
    const finish = el("button", { type: "button", class: "btn sm ghost" }, "Finish");
    root.append(this.canvas, el("div", { class: "rst-controls" }, this.select, el("label", {}, "Speed ", this.speed), again, finish), this.status);
    this.select.addEventListener("change", () => { this.algo = this.select.value; this.reset(); });
    again.addEventListener("click", () => this.reset());
    finish.addEventListener("click", () => { this.fast = true; this.play(); });
    new ResizeObserver(() => this.draw()).observe(root);
    onTheme(() => this.draw());
    new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; this.play(); }).observe(root);
    this.reset();
  }

  reset() {
    const n = this.cols * this.rows;
    this.open = Array.from({ length: n }, () => new Set<number>());
    this.touched = new Uint8Array(n);
    this.steps = this.edges = 0;
    this.trail = [];
    this.done = this.fast = false;
    const start = randomInt(n);
    this.touched[start] = 1; // Wilson's root, or where the walk starts
    this.at = this.algo === "wilson" ? -1 : start;
    this.gen = SAMPLERS[this.algo].run(this.graph, start);
    this.draw();
    this.play();
  }

  apply(s: Step) {
    this.steps++;
    for (const [u, v] of s.added) {
      this.open[u].add(v); this.open[v].add(u);
      this.touched[u] = this.touched[v] = 1;
      this.edges++;
    }
    this.at = s.at;
    this.trail = s.trail ? s.trail() : [];
  }

  play() {
    if (this.raf || this.done || !this.visible) return;
    const tick = () => {
      this.raf = 0;
      if (!this.visible) return;
      const per = this.fast ? 5000 : Math.max(1, Math.round(Math.pow(1.09, +this.speed.value) - 1));
      for (let k = 0; k < per; k++) {
        const r = this.gen.next();
        if (r.done) { this.done = true; this.trail = []; this.at = -1; break; }
        this.apply(r.value);
      }
      this.draw();
      if (!this.done) this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  draw() {
    const s = Math.max(6, Math.floor((this.root.clientWidth || 600) / this.cols));
    const dpr = window.devicePixelRatio || 1;
    const W = s * this.cols, H = s * this.rows;
    if (this.canvas.width !== W * dpr || this.canvas.height !== H * dpr) { this.canvas.width = W * dpr; this.canvas.height = H * dpr; }
    this.canvas.style.width = W + "px";
    this.canvas.style.height = H + "px";
    const g = this.canvas.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const wall = css("--ink"), floor = css("--paper"), accent = css("--accent");
    g.fillStyle = wall;
    g.fillRect(0, 0, W, H);
    const pad = Math.max(1.5, s * 0.18);
    const xy = (i: number) => [(i % this.cols) * s, Math.floor(i / this.cols) * s];
    const n = this.cols * this.rows;
    for (let i = 0; i < n; i++) {
      const [x, y] = xy(i);
      g.globalAlpha = this.touched[i] ? 1 : 0.1;
      g.fillStyle = floor;
      g.fillRect(x + pad, y + pad, s - 2 * pad, s - 2 * pad);
      g.globalAlpha = 1;
      for (const j of this.open[i]) {
        if (j === i + 1) g.fillRect(x + s - pad, y + pad, 2 * pad, s - 2 * pad);
        if (j === i + this.cols) g.fillRect(x + pad, y + s - pad, s - 2 * pad, 2 * pad);
      }
    }
    if (this.trail.length > 1) {
      g.strokeStyle = accent;
      g.lineWidth = Math.max(2, s * 0.28);
      g.lineCap = g.lineJoin = "round";
      g.beginPath();
      this.trail.forEach((i, k) => { const [x, y] = xy(i); k ? g.lineTo(x + s / 2, y + s / 2) : g.moveTo(x + s / 2, y + s / 2); });
      g.stroke();
    }
    if (this.at >= 0 && !this.done) {
      const [x, y] = xy(this.at);
      g.fillStyle = accent;
      g.beginPath();
      g.arc(x + s / 2, y + s / 2, s * 0.32, 0, 7);
      g.fill();
    }
    let ends = 0;
    for (let i = 0; i < n; i++) if (this.open[i].size === 1) ends++;
    const name = SAMPLERS[this.algo].name.replace(/ \(.*/, "");
    this.status.textContent = this.done
      ? `${name}: done in ${this.steps.toLocaleString()} steps. ${Math.round((100 * ends) / n)}% of cells are dead ends.`
      : `${name}: ${this.steps.toLocaleString()} steps, ${this.edges} of ${n - 1} passages carved.`;
  }
}

// ---------- Small graphs: counting trees and effective resistance ----------

const POS = [[70, 95], [170, 95], [170, 195], [70, 195], [120, 25]];
const ALL: Edge[] = [];
for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) ALL.push([i, j]);
const HOUSE = ["0-1", "1-2", "2-3", "0-3", "0-4", "1-4"];
const key = ([u, v]: Edge) => (u < v ? `${u}-${v}` : `${v}-${u}`);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

class GraphWidget {
  mode: string;
  on = new Set(HOUSE);
  counts: { total: number; by: Record<string, number> } | null = null;
  board = svg("svg", { viewBox: "0 0 240 225", class: "rst-board", role: "img", "aria-label": "A graph on five vertices. Click an edge to add or remove it." });
  side = el("div", { class: "rst-side" });
  below = el("div", { class: "rst-below" });

  constructor(root: HTMLElement) {
    this.mode = root.dataset.mode ?? "count";
    const reset = el("button", { type: "button", class: "btn sm ghost" }, "Reset to the house");
    reset.addEventListener("click", () => { this.on = new Set(HOUSE); this.counts = null; this.render(); });
    const controls = el("div", { class: "rst-controls" }, reset);
    if (this.mode === "resistance") {
      const go = el("button", { type: "button", class: "btn sm" }, "Sample 1,000 trees");
      go.addEventListener("click", () => this.sample(1000));
      controls.prepend(go);
    }
    root.append(el("div", { class: "rst-row" }, this.board, this.side), controls, this.below);
    onTheme(() => this.render());
    this.render();
  }

  edges() { return ALL.filter((e) => this.on.has(key(e))); }

  sample(k: number) {
    const E = this.edges();
    if (!countSpanningTrees(5, E)) return;
    const g = graphFrom(5, E);
    this.counts ??= { total: 0, by: {} };
    for (let t = 0; t < k; t++) {
      for (const e of sample(wilson(g))) this.counts.by[key(e)] = (this.counts.by[key(e)] ?? 0) + 1;
      this.counts.total++;
    }
    this.render();
  }

  render() {
    const E = this.edges(), n = 5;
    const tau = countSpanningTrees(n, E);
    const trees = tau ? allSpanningTrees(n, E) : [];
    const inTrees: Record<string, number> = {};
    for (const t of trees) for (const e of t) inTrees[key(e)] = (inTrees[key(e)] ?? 0) + 1;
    const R = tau ? effectiveResistances(n, E) : [];
    const ink = css("--ink"), accent = css("--accent"), paper = css("--paper"), line = css("--line");

    this.board.replaceChildren();
    for (const e of ALL) {
      const k = key(e), [a, b] = [POS[e[0]], POS[e[1]]], live = this.on.has(k);
      let width = live ? 3 : 1.5, color = live ? ink : line;
      if (this.mode === "resistance" && live && tau) {
        const p = this.counts ? (this.counts.by[k] ?? 0) / this.counts.total : (inTrees[k] ?? 0) / tau;
        width = 1.5 + 9 * p;
        color = accent;
      }
      this.board.append(svg("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: color, "stroke-width": width, "stroke-dasharray": live ? "none" : "4 4", "stroke-linecap": "round" }));
      if (this.mode === "resistance" && live && tau) {
        const c = inTrees[k] ?? 0, d = gcd(c, tau);
        const label = svg("text", { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 - 6, "text-anchor": "middle", class: "rst-elabel", fill: ink, stroke: paper, "stroke-width": 4, "paint-order": "stroke" });
        label.textContent = `${c / d}/${tau / d}`;
        this.board.append(label);
      }
      const hit = svg("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "transparent", "stroke-width": 16, class: "rst-hit" });
      const title = svg("title");
      title.textContent = live ? "Remove this edge" : "Add this edge";
      hit.append(title);
      hit.addEventListener("click", () => { live ? this.on.delete(k) : this.on.add(k); this.counts = null; this.render(); });
      this.board.append(hit);
    }
    POS.forEach(([x, y], i) => {
      this.board.append(svg("circle", { cx: x, cy: y, r: 12, fill: paper, stroke: ink, "stroke-width": 2 }));
      const t = svg("text", { x, y: y + 4.5, "text-anchor": "middle", class: "rst-vlabel", fill: ink });
      t.textContent = String(i + 1);
      this.board.append(t);
    });

    this.side.replaceChildren();
    if (this.mode === "count") {
      const table = el("table", { class: "rst-matrix", "aria-label": "Laplacian matrix" });
      laplacian(n, E).forEach((row, i) =>
        table.append(el("tr", {}, ...row.map((x, j) => el("td", { class: i === 0 || j === 0 ? "struck" : "" }, String(x))))));
      this.side.append(
        el("p", { class: "rst-caption" }, "Laplacian L = D − A. Strike out row 1 and column 1:"),
        table,
        el("p", { class: "rst-big" }, `det = ${tau}`),
        el("p", { class: "rst-caption" }, tau ? `and there are ${trees.length} spanning trees, drawn below.` : "The graph is disconnected, so it has no spanning tree."),
      );
    } else {
      const rows = E.map((e, i) => el("tr", {},
        el("td", {}, `${e[0] + 1}–${e[1] + 1}`),
        el("td", {}, tau ? R[i].toFixed(3) : "–"),
        el("td", {}, this.counts ? ((this.counts.by[key(e)] ?? 0) / this.counts.total).toFixed(3) : "–")));
      const sum = R.reduce((a, b) => a + b, 0);
      this.side.append(
        el("table", { class: "rst-table" },
          el("tr", {}, el("th", {}, "Edge"), el("th", {}, "R_eff"), el("th", {}, "In sampled trees")),
          ...rows,
          el("tr", { class: "sum" }, el("td", {}, "Sum"), el("td", {}, tau ? sum.toFixed(3) : "–"), el("td", {}, ""))),
        el("p", { class: "rst-caption" }, !tau
          ? "The graph is disconnected, so it has no spanning tree."
          : this.counts ? `${this.counts.total.toLocaleString()} trees sampled with Wilson's algorithm.` : "Press Sample to draw random trees and count how often each edge appears."),
      );
    }

    this.below.replaceChildren();
    if (this.mode === "count")
      for (const t of trees) {
        const s = svg("svg", { viewBox: "40 5 160 210", class: "rst-thumb", "aria-hidden": "true" });
        for (const e of t) { const [a, b] = [POS[e[0]], POS[e[1]]]; s.append(svg("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: accent, "stroke-width": 9, "stroke-linecap": "round" })); }
        for (const [x, y] of POS) s.append(svg("circle", { cx: x, cy: y, r: 11, fill: ink }));
        this.below.append(s);
      }
  }
}

for (const n of document.querySelectorAll<HTMLElement>(".rst-maze")) new Maze(n);
for (const n of document.querySelectorAll<HTMLElement>(".rst-graph")) new GraphWidget(n);
