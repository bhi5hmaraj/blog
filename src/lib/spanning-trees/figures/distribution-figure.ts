// How often each sampler produces each spanning tree of a small graph: one bar chart per sampler,
// all on the same scale, so a biased sampler shows up as uneven bars.
//   <div class="rst-distribution" data-graph="k4"></div>
import { Graph, edgeKey, type SpanningTree } from "../graph.ts";
import { enumerateSpanningTrees } from "../laplacian.ts";
import { mathRandom } from "../random.ts";
import { sampleSpanningTree, samplers, type SpanningTreeSampler } from "../samplers.ts";
import { button, htmlElement, svgElement } from "./dom.ts";

interface SmallGraph {
  readonly label: string;
  readonly graph: Graph;
  /** Where each vertex is drawn, in a 48 × 48 box. */
  readonly positions: readonly (readonly [number, number])[];
}

const SMALL_GRAPHS = {
  k4: { label: "Four vertices, all joined (K4)", graph: Graph.complete(4), positions: [[8, 8], [40, 8], [40, 40], [8, 40]] },
  house: {
    label: "The house",
    graph: new Graph(5, [[0, 1], [1, 2], [2, 3], [0, 3], [0, 4], [1, 4]]),
    positions: [[10, 21], [38, 21], [38, 44], [10, 44], [24, 5]],
  },
} as const satisfies Record<string, SmallGraph>;

type SmallGraphId = keyof typeof SMALL_GRAPHS;
const isSmallGraphId = (value: string | undefined): value is SmallGraphId => value !== undefined && value in SMALL_GRAPHS;

const SAMPLES_PER_ROUND = 20_000;
/** On arrival the figure keeps sampling until each sampler has drawn this many trees, so the noise settles. */
const SAMPLES_TO_SETTLE = 200_000;
const MILLISECONDS_BETWEEN_ROUNDS = 150;
/** The top of every chart, as a multiple of an even share. */
const AXIS_MAXIMUM = 1.5;

/** The uniform samplers first, then the biased ones. */
const SAMPLERS_IN_ORDER: readonly SpanningTreeSampler[] = [
  ...Object.values(samplers).filter(({ isUniform }) => isUniform),
  ...Object.values(samplers).filter(({ isUniform }) => !isUniform),
];

const treeKey = (tree: SpanningTree): string => tree.map(edgeKey).sort().join(" ");

function largestDegree(vertexCount: number, tree: SpanningTree): number {
  const degree = new Array<number>(vertexCount).fill(0);
  for (const [u, v] of tree) { degree[u]++; degree[v]++; }
  return Math.max(...degree);
}

/** "1–2, 1–3, 1–4 (a star)": the tree's edges with vertices numbered from 1, and its shape if it has a name. */
function describeTree(vertexCount: number, tree: SpanningTree): string {
  const edges = tree.map(([u, v]) => `${Math.min(u, v) + 1}–${Math.max(u, v) + 1}`).sort().join(", ");
  const degree = largestDegree(vertexCount, tree);
  const shape = degree === vertexCount - 1 ? " (a star)" : degree <= 2 ? " (a path)" : "";
  return edges + shape;
}

const asMultiple = (value: number): string => (value === 0 ? "0×" : `${value.toFixed(2)}×`);

export class DistributionFigure {
  readonly #charts = htmlElement("div", { class: "rst-dist" });
  readonly #status = htmlElement("p", { class: "rst-status" });
  readonly #numbers = htmlElement("details", { class: "rst-dist-numbers" });

  #graphId: SmallGraphId;
  #trees: SpanningTree[] = [];
  /** timesSeen.get(sampler)[tree index]: how often that sampler produced that tree. */
  #timesSeen = new Map<SpanningTreeSampler, number[]>();
  #samplesPerSampler = 0;
  #onScreen = false;
  #settleTimer = 0;

  constructor(container: HTMLElement) {
    this.#graphId = isSmallGraphId(container.dataset.graph) ? container.dataset.graph : "k4";
    const graphPicker = htmlElement("select", { "aria-label": "Graph" });
    for (const [id, { label }] of Object.entries(SMALL_GRAPHS)) graphPicker.append(htmlElement("option", { value: id }, label));
    graphPicker.value = this.#graphId;
    graphPicker.addEventListener("change", () => {
      if (isSmallGraphId(graphPicker.value)) this.#showGraph(graphPicker.value);
      this.#settle();
    });
    container.append(
      this.#charts,
      htmlElement("div", { class: "rst-controls" },
        htmlElement("label", {}, "Graph", graphPicker),
        button(`Sample ${SAMPLES_PER_ROUND.toLocaleString()} more`, () => this.#sample()),
      ),
      this.#status,
      this.#numbers,
    );
    this.#charts.addEventListener("pointerleave", () => this.#highlight(null, this.#defaultStatus()));
    this.#showGraph(this.#graphId);
    // Sampling takes a moment, so only do it while the reader can see the figure.
    new IntersectionObserver(([entry]) => {
      this.#onScreen = entry.isIntersecting;
      this.#settle();
    }).observe(container);
  }

  /** Sample round after round until the bars have settled, pausing while off screen. */
  #settle(): void {
    window.clearTimeout(this.#settleTimer);
    if (!this.#onScreen || this.#samplesPerSampler >= SAMPLES_TO_SETTLE) return;
    this.#sample();
    this.#settleTimer = window.setTimeout(() => this.#settle(), MILLISECONDS_BETWEEN_ROUNDS);
  }

  #showGraph(graphId: SmallGraphId): void {
    this.#graphId = graphId;
    const { graph } = SMALL_GRAPHS[graphId];
    // Group trees of the same shape together: the bushiest first.
    this.#trees = enumerateSpanningTrees(graph)
      .map((tree) => ({ tree, degree: largestDegree(graph.vertexCount, tree), key: treeKey(tree) }))
      .sort((a, b) => b.degree - a.degree || a.key.localeCompare(b.key))
      .map(({ tree }) => tree);
    this.#timesSeen = new Map(SAMPLERS_IN_ORDER.map((sampler) => [sampler, new Array<number>(this.#trees.length).fill(0)]));
    this.#samplesPerSampler = 0;
    this.#render();
  }

  #sample(): void {
    const { graph } = SMALL_GRAPHS[this.#graphId];
    const indexOfTree = new Map(this.#trees.map((tree, index) => [treeKey(tree), index]));
    for (const [sampler, timesSeen] of this.#timesSeen)
      for (let sample = 0; sample < SAMPLES_PER_ROUND; sample++) {
        const index = indexOfTree.get(treeKey(sampleSpanningTree(graph, sampler, mathRandom)));
        if (index !== undefined) timesSeen[index]++;
      }
    this.#samplesPerSampler += SAMPLES_PER_ROUND;
    this.#render();
  }

  /** How often a sampler produced a tree, as a multiple of an even share. 1 means exactly fair. */
  #multiplesOfEvenShare(sampler: SpanningTreeSampler): number[] {
    const timesSeen = this.#timesSeen.get(sampler) ?? [];
    return timesSeen.map((count) => (this.#samplesPerSampler === 0 ? 0 : (count / this.#samplesPerSampler) * this.#trees.length));
  }

  #render(): void {
    const { graph, positions } = SMALL_GRAPHS[this.#graphId];
    const treeCount = this.#trees.length;
    const sampled = this.#samplesPerSampler > 0;
    this.#charts.style.setProperty("--tree-count", String(treeCount));

    const thumbnails = this.#trees.map((tree, index) => {
      const inTree = new Set(tree.map(edgeKey));
      const thumbnail = svgElement("svg", { viewBox: "0 0 48 48", class: "rst-dist-tree", "aria-hidden": "true", "data-tree": index });
      for (const edge of graph.edges) {
        const [[x1, y1], [x2, y2]] = [positions[edge[0]], positions[edge[1]]];
        thumbnail.append(svgElement("line", { x1, y1, x2, y2, class: inTree.has(edgeKey(edge)) ? "in-tree" : "not-in-tree" }));
      }
      for (const [cx, cy] of positions) thumbnail.append(svgElement("circle", { cx, cy, r: 4 }));
      return thumbnail;
    });

    const panels = SAMPLERS_IN_ORDER.map((sampler) => {
      const multiples = this.#multiplesOfEvenShare(sampler);
      const timesSeen = this.#timesSeen.get(sampler) ?? [];
      const range = sampled ? `${asMultiple(Math.min(...multiples))} to ${asMultiple(Math.max(...multiples))} of an even share` : "not sampled yet";
      const bars = htmlElement("div", { class: "rst-dist-bars" }, htmlElement("div", { class: "rst-dist-even" }));
      multiples.forEach((multiple, index) => {
        const bar = htmlElement("div", { class: "rst-dist-bar" });
        bar.style.height = `${(Math.min(multiple, AXIS_MAXIMUM) / AXIS_MAXIMUM) * 100}%`;
        const column = htmlElement("div", { class: "rst-dist-column", "data-tree": String(index) }, bar);
        if (sampled && timesSeen[index] === 0) column.append(htmlElement("span", { class: "rst-dist-never" }, "0"));
        const describe = () => this.#highlight(index,
          `${sampler.name}, tree ${describeTree(graph.vertexCount, this.#trees[index])}: ${timesSeen[index].toLocaleString()} of ${this.#samplesPerSampler.toLocaleString()} samples, ${asMultiple(multiple)} an even share.`);
        column.addEventListener("pointerenter", describe);
        column.addEventListener("click", describe);
        bars.append(column);
      });
      return htmlElement("div", { class: "rst-dist-panel" },
        htmlElement("p", { class: "rst-dist-label" },
          htmlElement("strong", {}, sampler.name), ` · ${sampler.isUniform ? "uniform" : "not uniform"} · ${range}`),
        bars,
      );
    });

    this.#charts.replaceChildren(
      htmlElement("p", { class: "rst-dist-key" },
        htmlElement("span", { class: "rst-dist-key-line" }), `An even share: 1 in ${treeCount} samples`),
      htmlElement("div", { class: "rst-dist-trees" }, ...thumbnails),
      ...panels,
    );
    this.#status.textContent = this.#defaultStatus();
    this.#renderNumbers();
  }

  #defaultStatus(): string {
    return this.#samplesPerSampler === 0
      ? "Sampling…"
      : `${this.#samplesPerSampler.toLocaleString()} trees from each sampler. Point at a bar for its numbers.`;
  }

  #highlight(treeIndex: number | null, status: string): void {
    for (const element of this.#charts.querySelectorAll<HTMLElement | SVGElement>("[data-tree]"))
      element.classList.toggle("is-highlighted", element.dataset.tree === String(treeIndex));
    this.#status.textContent = status;
  }

  /** The same numbers as a table, for readers who can't or don't want to read them off the bars. */
  #renderNumbers(): void {
    const { graph } = SMALL_GRAPHS[this.#graphId];
    const multiples = SAMPLERS_IN_ORDER.map((sampler) => this.#multiplesOfEvenShare(sampler));
    const table = htmlElement("table", { class: "rst-table" },
      htmlElement("tr", {}, htmlElement("th", {}, "Tree"), ...SAMPLERS_IN_ORDER.map(({ name }) => htmlElement("th", {}, name))),
      ...this.#trees.map((tree, index) => htmlElement("tr", {},
        htmlElement("td", {}, describeTree(graph.vertexCount, tree)),
        ...multiples.map((ofSampler) => htmlElement("td", {}, asMultiple(ofSampler[index]))))),
    );
    const wasOpen = this.#numbers.open;
    this.#numbers.replaceChildren(htmlElement("summary", {}, "Show the numbers"), htmlElement("div", { class: "rst-dist-scroll" }, table));
    this.#numbers.open = wasOpen;
  }
}
