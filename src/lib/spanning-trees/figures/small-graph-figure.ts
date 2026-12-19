// A five-vertex graph the reader can edit, showing either its tree count or its edge probabilities.
//   <div class="rst-graph" data-show="tree-count"></div>
//   <div class="rst-graph" data-show="edge-probabilities"></div>
import { Graph, edgeKey, type Edge, type SpanningTree } from "../graph.ts";
import { countSpanningTrees, effectiveResistances, enumerateSpanningTrees, laplacianMatrix } from "../laplacian.ts";
import { mathRandom } from "../random.ts";
import { sampleSpanningTree, samplers } from "../samplers.ts";
import { button, htmlElement, onThemeChange, svgElement, themeColour } from "./dom.ts";

type View = "tree-count" | "edge-probabilities";

const VERTEX_COUNT = 5;
/** Where each vertex is drawn: a square with a roof on top. */
const VERTEX_POSITIONS: readonly (readonly [number, number])[] = [[70, 95], [170, 95], [170, 195], [70, 195], [120, 25]];
const EVERY_POSSIBLE_EDGE: readonly Edge[] = Graph.complete(VERTEX_COUNT).edges;
const HOUSE_EDGES: readonly string[] = ["0-1", "1-2", "2-3", "0-3", "0-4", "1-4"];
const SAMPLES_PER_CLICK = 1000;

interface SampledEdgeCounts {
  treeCount: number;
  timesEachEdgeAppeared: Map<string, number>;
}

const greatestCommonDivisor = (a: number, b: number): number => (b === 0 ? a : greatestCommonDivisor(b, a % b));

export class SmallGraphFigure {
  readonly #view: View;
  #includedEdges = new Set(HOUSE_EDGES);
  #sampled: SampledEdgeCounts | null = null;

  readonly #drawing = svgElement("svg", { viewBox: "0 0 240 225", class: "rst-board", role: "img", "aria-label": "A graph on five vertices. Click an edge to add or remove it." });
  readonly #sidePanel = htmlElement("div", { class: "rst-side" });
  readonly #treeGallery = htmlElement("div", { class: "rst-below" });

  constructor(container: HTMLElement) {
    this.#view = container.dataset.show === "edge-probabilities" ? "edge-probabilities" : "tree-count";
    const controls = htmlElement("div", { class: "rst-controls" },
      button("Reset to the house", () => this.#setEdges(new Set(HOUSE_EDGES)), "secondary"));
    if (this.#view === "edge-probabilities")
      controls.prepend(button(`Sample ${SAMPLES_PER_CLICK.toLocaleString()} trees`, () => this.#sampleTrees(SAMPLES_PER_CLICK)));
    container.append(htmlElement("div", { class: "rst-row" }, this.#drawing, this.#sidePanel), controls, this.#treeGallery);
    onThemeChange(() => this.#render());
    this.#render();
  }

  #graph(): Graph {
    return new Graph(VERTEX_COUNT, EVERY_POSSIBLE_EDGE.filter((edge) => this.#includedEdges.has(edgeKey(edge))));
  }

  #setEdges(edges: Set<string>): void {
    this.#includedEdges = edges;
    this.#sampled = null;
    this.#render();
  }

  #toggleEdge(edge: Edge): void {
    const edges = new Set(this.#includedEdges);
    const key = edgeKey(edge);
    if (edges.has(key)) edges.delete(key);
    else edges.add(key);
    this.#setEdges(edges);
  }

  #sampleTrees(count: number): void {
    const graph = this.#graph();
    if (countSpanningTrees(graph) === 0) return;
    this.#sampled ??= { treeCount: 0, timesEachEdgeAppeared: new Map() };
    for (let sample = 0; sample < count; sample++) {
      for (const edge of sampleSpanningTree(graph, samplers.wilson, mathRandom)) {
        const key = edgeKey(edge);
        this.#sampled.timesEachEdgeAppeared.set(key, (this.#sampled.timesEachEdgeAppeared.get(key) ?? 0) + 1);
      }
      this.#sampled.treeCount++;
    }
    this.#render();
  }

  #sampledFrequency(edge: Edge): number | null {
    if (!this.#sampled) return null;
    return (this.#sampled.timesEachEdgeAppeared.get(edgeKey(edge)) ?? 0) / this.#sampled.treeCount;
  }

  #render(): void {
    const graph = this.#graph();
    const treeCount = countSpanningTrees(graph);
    const trees = treeCount > 0 ? enumerateSpanningTrees(graph) : [];
    const treesContaining = new Map<string, number>();
    for (const tree of trees)
      for (const edge of tree) treesContaining.set(edgeKey(edge), (treesContaining.get(edgeKey(edge)) ?? 0) + 1);
    this.#drawGraph(treeCount, treesContaining);
    if (this.#view === "tree-count") this.#showTreeCount(graph, treeCount, trees);
    else this.#showEdgeProbabilities(graph, treeCount);
  }

  #drawGraph(treeCount: number, treesContaining: Map<string, number>): void {
    const ink = themeColour("--ink"), accent = themeColour("--accent"), paper = themeColour("--paper"), faint = themeColour("--line");
    const showProbabilities = this.#view === "edge-probabilities" && treeCount > 0;
    this.#drawing.replaceChildren();
    for (const edge of EVERY_POSSIBLE_EDGE) {
      const key = edgeKey(edge), included = this.#includedEdges.has(key);
      const [[x1, y1], [x2, y2]] = [VERTEX_POSITIONS[edge[0]], VERTEX_POSITIONS[edge[1]]];
      const exactProbability = (treesContaining.get(key) ?? 0) / Math.max(1, treeCount);
      const shownProbability = this.#sampledFrequency(edge) ?? exactProbability;
      this.#drawing.append(svgElement("line", {
        x1, y1, x2, y2,
        stroke: !included ? faint : showProbabilities ? accent : ink,
        "stroke-width": !included ? 1.5 : showProbabilities ? 1.5 + 9 * shownProbability : 3,
        "stroke-dasharray": included ? "none" : "4 4",
        "stroke-linecap": "round",
      }));
      if (included && showProbabilities) {
        const containing = treesContaining.get(key) ?? 0, divisor = greatestCommonDivisor(containing, treeCount);
        const label = svgElement("text", { x: (x1 + x2) / 2, y: (y1 + y2) / 2 - 6, "text-anchor": "middle", class: "rst-elabel", fill: ink, stroke: paper, "stroke-width": 4, "paint-order": "stroke" });
        label.textContent = `${containing / divisor}/${treeCount / divisor}`;
        this.#drawing.append(label);
      }
      const clickTarget = svgElement("line", { x1, y1, x2, y2, stroke: "transparent", "stroke-width": 16, class: "rst-hit" });
      const tooltip = svgElement("title");
      tooltip.textContent = included ? "Remove this edge" : "Add this edge";
      clickTarget.append(tooltip);
      clickTarget.addEventListener("click", () => this.#toggleEdge(edge));
      this.#drawing.append(clickTarget);
    }
    VERTEX_POSITIONS.forEach(([x, y], vertex) => {
      this.#drawing.append(svgElement("circle", { cx: x, cy: y, r: 12, fill: paper, stroke: ink, "stroke-width": 2 }));
      const label = svgElement("text", { x, y: y + 4.5, "text-anchor": "middle", class: "rst-vlabel", fill: ink });
      label.textContent = String(vertex + 1);
      this.#drawing.append(label);
    });
  }

  #showTreeCount(graph: Graph, treeCount: number, trees: SpanningTree[]): void {
    const matrix = htmlElement("table", { class: "rst-matrix", "aria-label": "Laplacian matrix" });
    laplacianMatrix(graph).forEach((row, rowIndex) =>
      matrix.append(htmlElement("tr", {}, ...row.map((entry, columnIndex) =>
        htmlElement("td", { class: rowIndex === 0 || columnIndex === 0 ? "struck" : "" }, String(entry))))));
    this.#sidePanel.replaceChildren(
      htmlElement("p", { class: "rst-caption" }, "Laplacian L = D − A. Strike out row 1 and column 1:"),
      matrix,
      htmlElement("p", { class: "rst-big" }, `det = ${treeCount}`),
      htmlElement("p", { class: "rst-caption" }, treeCount > 0
        ? `and there are ${trees.length} spanning trees, drawn below.`
        : "The graph is disconnected, so it has no spanning tree."),
    );
    const accent = themeColour("--accent"), ink = themeColour("--ink");
    this.#treeGallery.replaceChildren(...trees.map((tree) => {
      const thumbnail = svgElement("svg", { viewBox: "40 5 160 210", class: "rst-thumb", "aria-hidden": "true" });
      for (const [first, second] of tree) {
        const [[x1, y1], [x2, y2]] = [VERTEX_POSITIONS[first], VERTEX_POSITIONS[second]];
        thumbnail.append(svgElement("line", { x1, y1, x2, y2, stroke: accent, "stroke-width": 9, "stroke-linecap": "round" }));
      }
      for (const [x, y] of VERTEX_POSITIONS) thumbnail.append(svgElement("circle", { cx: x, cy: y, r: 11, fill: ink }));
      return thumbnail;
    }));
  }

  #showEdgeProbabilities(graph: Graph, treeCount: number): void {
    if (treeCount === 0) {
      this.#sidePanel.replaceChildren(htmlElement("p", { class: "rst-caption" }, "The graph is disconnected, so it has no spanning tree."));
      return;
    }
    const resistances = effectiveResistances(graph);
    const total = resistances.reduce((sum, { resistance }) => sum + resistance, 0);
    const rows = resistances.map(({ edge, resistance }) => htmlElement("tr", {},
      htmlElement("td", {}, `${edge[0] + 1}–${edge[1] + 1}`),
      htmlElement("td", {}, resistance.toFixed(3)),
      htmlElement("td", {}, this.#sampledFrequency(edge)?.toFixed(3) ?? "–")));
    this.#sidePanel.replaceChildren(
      htmlElement("table", { class: "rst-table" },
        htmlElement("tr", {}, htmlElement("th", {}, "Edge"), htmlElement("th", {}, "R_eff"), htmlElement("th", {}, "In sampled trees")),
        ...rows,
        htmlElement("tr", { class: "sum" }, htmlElement("td", {}, "Sum"), htmlElement("td", {}, total.toFixed(3)), htmlElement("td", {}, ""))),
      htmlElement("p", { class: "rst-caption" }, this.#sampled
        ? `${this.#sampled.treeCount.toLocaleString()} trees sampled with Wilson's algorithm.`
        : "Press Sample to draw random trees and count how often each edge appears."),
    );
  }
}
