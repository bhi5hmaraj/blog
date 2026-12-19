// A maze grown live by one of the samplers: a spanning tree of a grid of cells.
//   <div class="rst-maze" data-sampler="wilson" data-columns="24" data-rows="14" data-speed="35"></div>
import { Graph, type Vertex } from "../graph.ts";
import { mathRandom, randomInteger } from "../random.ts";
import { isSamplerId, samplers, type SamplerId, type SamplerRun, type SamplerStep } from "../samplers.ts";
import { button, htmlElement, onThemeChange, themeColour } from "./dom.ts";

/** The samplers a reader can pick for a maze. Kruskal is left out: the post covers it on a small graph instead. */
const MAZE_SAMPLERS: readonly SamplerId[] = ["wilson", "aldous-broder", "harvey-xu", "depth-first"];
const STEPS_PER_FRAME_WHEN_FINISHING = 5000;

export class MazeFigure {
  readonly #container: HTMLElement;
  readonly #columns: number;
  readonly #rows: number;
  readonly #grid: Graph;
  #samplerId: SamplerId;

  readonly #canvas = htmlElement("canvas", { class: "rst-canvas", "aria-label": "A maze being generated" });
  readonly #samplerPicker = htmlElement("select", { "aria-label": "Algorithm" });
  readonly #speedSlider: HTMLInputElement;
  readonly #status = htmlElement("p", { class: "rst-status" });

  // State of the maze being grown.
  #openPassages: Set<Vertex>[] = [];
  #reachedCells = new Uint8Array(0);
  #stepCount = 0;
  #passageCount = 0;
  #position: Vertex | null = null;
  #highlightedPath: readonly Vertex[] = [];
  #run: SamplerRun | null = null;
  #finished = false;
  #finishImmediately = false;
  #onScreen = false;
  #animationFrame = 0;

  constructor(container: HTMLElement) {
    this.#container = container;
    this.#columns = Number(container.dataset.columns ?? 24);
    this.#rows = Number(container.dataset.rows ?? 14);
    this.#grid = Graph.grid(this.#columns, this.#rows);
    const requested = container.dataset.sampler ?? "wilson";
    this.#samplerId = isSamplerId(requested) ? requested : "wilson";

    for (const id of MAZE_SAMPLERS) {
      const sampler = samplers[id];
      const label = `${sampler.name} (${sampler.isUniform ? "uniform" : "not uniform"})`;
      this.#samplerPicker.append(htmlElement("option", { value: id }, label));
    }
    this.#samplerPicker.value = this.#samplerId;
    this.#samplerPicker.addEventListener("change", () => {
      if (isSamplerId(this.#samplerPicker.value)) this.#samplerId = this.#samplerPicker.value;
      this.restart();
    });
    this.#speedSlider = htmlElement("input", { type: "range", min: "0", max: "100", value: container.dataset.speed ?? "35", "aria-label": "Speed" });

    container.append(
      this.#canvas,
      htmlElement("div", { class: "rst-controls" },
        this.#samplerPicker,
        htmlElement("label", {}, "Speed ", this.#speedSlider),
        button("New maze", () => this.restart()),
        button("Finish", () => { this.#finishImmediately = true; this.#animate(); }, "secondary"),
      ),
      this.#status,
    );

    new ResizeObserver(() => this.#draw()).observe(container);
    onThemeChange(() => this.#draw());
    new IntersectionObserver(([entry]) => {
      this.#onScreen = entry.isIntersecting;
      this.#animate();
    }).observe(container);
    this.restart();
  }

  restart(): void {
    const cellCount = this.#grid.vertexCount;
    this.#openPassages = Array.from({ length: cellCount }, () => new Set<Vertex>());
    this.#reachedCells = new Uint8Array(cellCount);
    this.#stepCount = 0;
    this.#passageCount = 0;
    this.#highlightedPath = [];
    this.#finished = false;
    this.#finishImmediately = false;
    const sampler = samplers[this.#samplerId];
    const start = randomInteger(mathRandom, cellCount);
    if (sampler.usesStartVertex) this.#reachedCells[start] = 1; // Wilson's root, or where the walk begins
    this.#position = sampler.usesStartVertex && this.#samplerId !== "wilson" ? start : null;
    this.#run = sampler.run(this.#grid, start, mathRandom);
    this.#draw();
    this.#animate();
  }

  #applyStep(step: SamplerStep): void {
    this.#stepCount++;
    for (const [first, second] of step.addedEdges) {
      this.#openPassages[first].add(second);
      this.#openPassages[second].add(first);
      this.#reachedCells[first] = this.#reachedCells[second] = 1;
      this.#passageCount++;
    }
    this.#position = step.position;
    this.#highlightedPath = step.highlightedPath?.() ?? [];
  }

  #stepsPerFrame(): number {
    if (this.#finishImmediately) return STEPS_PER_FRAME_WHEN_FINISHING;
    return Math.max(1, Math.round(Math.pow(1.09, Number(this.#speedSlider.value)) - 1));
  }

  #animate(): void {
    if (this.#animationFrame || this.#finished || !this.#onScreen || !this.#run) return;
    const frame = () => {
      this.#animationFrame = 0;
      if (!this.#onScreen || !this.#run) return;
      for (let step = this.#stepsPerFrame(); step > 0; step--) {
        const result = this.#run.next();
        if (result.done) {
          this.#finished = true;
          this.#highlightedPath = [];
          this.#position = null;
          break;
        }
        this.#applyStep(result.value);
      }
      this.#draw();
      if (!this.#finished) this.#animationFrame = requestAnimationFrame(frame);
    };
    this.#animationFrame = requestAnimationFrame(frame);
  }

  #draw(): void {
    const cellSize = Math.max(6, Math.floor((this.#container.clientWidth || 600) / this.#columns));
    const width = cellSize * this.#columns, height = cellSize * this.#rows;
    const pixelRatio = window.devicePixelRatio || 1;
    if (this.#canvas.width !== width * pixelRatio || this.#canvas.height !== height * pixelRatio) {
      this.#canvas.width = width * pixelRatio;
      this.#canvas.height = height * pixelRatio;
    }
    this.#canvas.style.width = `${width}px`;
    this.#canvas.style.height = `${height}px`;
    const context = this.#canvas.getContext("2d");
    if (!context) return;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const wallColour = themeColour("--ink"), floorColour = themeColour("--paper"), highlightColour = themeColour("--accent");
    const wallThickness = Math.max(1.5, cellSize * 0.18);
    const cellCorner = (cell: Vertex) => [(cell % this.#columns) * cellSize, Math.floor(cell / this.#columns) * cellSize] as const;
    const cellCentre = (cell: Vertex) => cellCorner(cell).map((coordinate) => coordinate + cellSize / 2) as [number, number];

    context.fillStyle = wallColour;
    context.fillRect(0, 0, width, height);
    context.fillStyle = floorColour;
    for (let cell = 0; cell < this.#grid.vertexCount; cell++) {
      const [x, y] = cellCorner(cell);
      context.globalAlpha = this.#reachedCells[cell] ? 1 : 0.1;
      context.fillRect(x + wallThickness, y + wallThickness, cellSize - 2 * wallThickness, cellSize - 2 * wallThickness);
      context.globalAlpha = 1;
      for (const neighbour of this.#openPassages[cell]) {
        if (neighbour === cell + 1) // passage to the right
          context.fillRect(x + cellSize - wallThickness, y + wallThickness, 2 * wallThickness, cellSize - 2 * wallThickness);
        if (neighbour === cell + this.#columns) // passage downwards
          context.fillRect(x + wallThickness, y + cellSize - wallThickness, cellSize - 2 * wallThickness, 2 * wallThickness);
      }
    }

    if (this.#highlightedPath.length > 1) {
      context.strokeStyle = highlightColour;
      context.lineWidth = Math.max(2, cellSize * 0.28);
      context.lineCap = context.lineJoin = "round";
      context.beginPath();
      this.#highlightedPath.forEach((cell, index) => {
        const [x, y] = cellCentre(cell);
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });
      context.stroke();
    }
    if (this.#position !== null && !this.#finished) {
      const [x, y] = cellCentre(this.#position);
      context.fillStyle = highlightColour;
      context.beginPath();
      context.arc(x, y, cellSize * 0.32, 0, 2 * Math.PI);
      context.fill();
    }
    this.#status.textContent = this.#statusText();
  }

  #statusText(): string {
    const name = samplers[this.#samplerId].name;
    const cellCount = this.#grid.vertexCount;
    if (!this.#finished)
      return `${name}: ${this.#stepCount.toLocaleString()} steps, ${this.#passageCount} of ${cellCount - 1} passages carved.`;
    const deadEnds = this.#openPassages.filter((passages) => passages.size === 1).length;
    return `${name}: done in ${this.#stepCount.toLocaleString()} steps. ${Math.round((100 * deadEnds) / cellCount)}% of cells are dead ends.`;
  }
}
