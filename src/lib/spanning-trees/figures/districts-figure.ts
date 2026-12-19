// Districts on a grid, redrawn step by step by the ReCom chain.
//   <div class="rst-districts" data-columns="16" data-rows="10" data-districts="4"></div>
import { Graph, edgeKey } from "../graph.ts";
import { mathRandom } from "../random.ts";
import { boundaryEdges, recombinationStep, stripPlan, type DistrictPlan, type PopulationBalance } from "../redistricting.ts";
import { button, htmlElement, onThemeChange, themeColour } from "./dom.ts";

/** One colour per district, readable on both the light and dark themes. */
const DISTRICT_COLOURS = ["#c8932e", "#4f8a68", "#7a6bb5", "#c4614a", "#4d86a8", "#a8743f"];
const STEPS_PER_SECOND = 4;

export class DistrictsFigure {
  readonly #container: HTMLElement;
  readonly #columns: number;
  readonly #rows: number;
  readonly #districtCount: number;
  readonly #grid: Graph;
  readonly #balance: PopulationBalance;

  readonly #canvas = htmlElement("canvas", { class: "rst-canvas", "aria-label": "A grid divided into districts" });
  readonly #status = htmlElement("p", { class: "rst-status" });
  readonly #playButton: HTMLButtonElement;

  #plan: DistrictPlan;
  #stepCount = 0;
  #lastMerged: readonly [number, number] | null = null;
  #playing = false;
  #onScreen = false;
  #timer = 0;

  constructor(container: HTMLElement) {
    this.#container = container;
    this.#columns = Number(container.dataset.columns ?? 16);
    this.#rows = Number(container.dataset.rows ?? 10);
    this.#districtCount = Number(container.dataset.districts ?? 4);
    this.#grid = Graph.grid(this.#columns, this.#rows);
    const districtSize = (this.#columns * this.#rows) / this.#districtCount;
    this.#balance = { districtSize, tolerance: Math.max(1, Math.round(districtSize * 0.05)) };
    this.#plan = stripPlan(this.#columns, this.#rows, this.#districtCount);

    this.#playButton = button("Play", () => this.#setPlaying(!this.#playing));
    container.append(
      this.#canvas,
      htmlElement("div", { class: "rst-controls" },
        this.#playButton,
        button("One step", () => { this.#setPlaying(false); this.#step(); }, "secondary"),
        button("Reset to strips", () => this.#reset(), "secondary"),
      ),
      this.#status,
    );
    new ResizeObserver(() => this.#draw()).observe(container);
    onThemeChange(() => this.#draw());
    new IntersectionObserver(([entry]) => {
      this.#onScreen = entry.isIntersecting;
      this.#schedule();
    }).observe(container);
    this.#draw();
  }

  #setPlaying(playing: boolean): void {
    this.#playing = playing;
    this.#playButton.textContent = playing ? "Pause" : "Play";
    this.#schedule();
  }

  #schedule(): void {
    window.clearTimeout(this.#timer);
    if (!this.#playing || !this.#onScreen) return;
    this.#timer = window.setTimeout(() => { this.#step(); this.#schedule(); }, 1000 / STEPS_PER_SECOND);
  }

  #reset(): void {
    this.#setPlaying(false);
    this.#plan = stripPlan(this.#columns, this.#rows, this.#districtCount);
    this.#stepCount = 0;
    this.#lastMerged = null;
    this.#draw();
  }

  #step(): void {
    const result = recombinationStep(this.#grid, this.#plan, this.#balance, mathRandom);
    this.#stepCount++;
    if (result) {
      this.#plan = result.plan;
      this.#lastMerged = result.mergedDistricts;
    }
    this.#draw();
  }

  #draw(): void {
    const cellSize = Math.max(8, Math.floor((this.#container.clientWidth || 600) / this.#columns));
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

    const cellCorner = (cell: number) => [(cell % this.#columns) * cellSize, Math.floor(cell / this.#columns) * cellSize] as const;
    context.fillStyle = themeColour("--paper");
    context.fillRect(0, 0, width, height);
    this.#plan.forEach((district, cell) => {
      const [x, y] = cellCorner(cell);
      const justRedrawn = this.#lastMerged?.includes(district) ?? false;
      context.globalAlpha = justRedrawn ? 0.95 : 0.6;
      context.fillStyle = DISTRICT_COLOURS[district % DISTRICT_COLOURS.length];
      context.fillRect(x + 1, y + 1, cellSize - 2, cellSize - 2);
    });
    context.globalAlpha = 1;

    // District boundaries: a thick line wherever neighbouring cells are in different districts.
    const boundary = boundaryEdges(this.#grid, this.#plan);
    context.strokeStyle = themeColour("--ink");
    context.lineWidth = Math.max(2, cellSize * 0.14);
    context.lineCap = "round";
    context.beginPath();
    for (const [u, v] of this.#grid.edges) {
      if (!boundary.has(edgeKey([u, v]))) continue;
      const [x, y] = cellCorner(v);
      if (v === u + 1) { context.moveTo(x, y); context.lineTo(x, y + cellSize); }  // vertical wall between u and the cell to its right
      else { context.moveTo(x, y); context.lineTo(x + cellSize, y); }              // horizontal wall between u and the cell below
    }
    context.stroke();
    context.lineWidth = 2;
    context.strokeRect(1, 1, width - 2, height - 2);

    const sizes = Array.from({ length: this.#districtCount }, (_, district) => this.#plan.filter((d) => d === district).length);
    this.#status.textContent = this.#stepCount === 0
      ? `Start: ${this.#districtCount} strips of ${this.#balance.districtSize} cells. Each district may have ${this.#balance.districtSize} ± ${this.#balance.tolerance}.`
      : `Step ${this.#stepCount}: district sizes ${sizes.join(", ")}.` + (this.#lastMerged ? ` Last redrawn: districts ${this.#lastMerged[0] + 1} and ${this.#lastMerged[1] + 1}.` : "");
  }
}
