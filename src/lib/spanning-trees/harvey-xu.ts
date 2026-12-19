// The matrix approach: decide edges one at a time by the chain rule, keeping each edge with
// probability equal to its effective resistance, organised the way Harvey and Xu (2016) do it.
import type { Edge, Graph, Vertex } from "./graph.ts";
import { laplacianMatrix } from "./laplacian.ts";
import { inverse, type Matrix } from "./linear-algebra.ts";
import type { RandomSource } from "./random.ts";
import type { SamplerRun, SamplerStep, SpanningTreeSampler } from "./samplers.ts";

/** The outcome for one edge: contracted into the tree, or deleted from the graph. */
export interface EdgeDecision {
  readonly edge: Edge;
  readonly contracted: boolean;
}

/** Below this, an effective resistance is treated as 0 (the edge would close a cycle); above 1 minus it, as 1 (a bridge). */
const ROUNDING_TOLERANCE = 1e-9;

// #region harvey-xu
/**
 * The part of the matrix N = (L + J/n)⁻¹ that one subproblem needs: its rows and
 * columns for a set of vertices. For an edge uv, (e_u − e_v)ᵀ N (e_u − e_v) is its
 * effective resistance, so deciding uv needs only four entries of N.
 */
export class MatrixBlock {
  readonly vertices: readonly Vertex[];
  readonly #entries: Matrix;
  readonly #indexOf: Map<Vertex, number>;

  constructor(vertices: readonly Vertex[], entries: Matrix) {
    this.vertices = vertices;
    this.#entries = entries;
    this.#indexOf = new Map(vertices.map((vertex, index) => [vertex, index]));
  }

  /** The whole matrix. Adding J/n makes L invertible without changing any effective resistance. */
  static forGraph(graph: Graph): MatrixBlock {
    const n = graph.vertexCount;
    const shifted = laplacianMatrix(graph).map((row) => row.map((entry) => entry + 1 / n));
    return new MatrixBlock(Array.from({ length: n }, (_, vertex) => vertex), inverse(shifted));
  }

  /** A copy of the block for a subset of its vertices. */
  restrictTo(subset: readonly Vertex[]): MatrixBlock {
    const indices = subset.map((vertex) => this.#index(vertex));
    return new MatrixBlock(subset, indices.map((row) => indices.map((column) => this.#entries[row][column])));
  }

  effectiveResistance(first: Vertex, second: Vertex): number {
    const [i, j] = [this.#index(first), this.#index(second)];
    return this.#entries[i][i] + this.#entries[j][j] - 2 * this.#entries[i][j];
  }

  /**
   * Bring the block up to date with decisions made in a subproblem, using Sherman–Morrison:
   * deleting edge uv changes N by + x xᵀ / (1 − R), and contracting it, as the limit of
   * giving it infinite conductance, by − x xᵀ / R, where x = N (e_u − e_v) and R is its
   * effective resistance. Decisions are applied in the order they were made.
   */
  applyDecisions(decisions: readonly EdgeDecision[]): void {
    for (const { edge, contracted } of decisions) {
      const [i, j] = [this.#index(edge[0]), this.#index(edge[1])];
      const x = this.#entries.map((row) => row[i] - row[j]);
      const resistance = x[i] - x[j];
      const scale = contracted ? -1 / resistance : 1 / (1 - resistance);
      for (let row = 0; row < x.length; row++)
        for (let column = 0; column < x.length; column++) this.#entries[row][column] += scale * x[row] * x[column];
    }
  }

  #index(vertex: Vertex): number {
    const index = this.#indexOf.get(vertex);
    if (index === undefined) throw new Error(`Vertex ${vertex} is not in this block`);
    return index;
  }
}

/**
 * Harvey and Xu's recursion: split the vertices in half, decide the edges inside each half,
 * then the edges between them, splitting again until single edges remain. Each subproblem
 * works on its own block of N, and the parent catches up lazily once the subproblem returns.
 *
 * Harvey and Xu apply a block's changes all at once with a matrix identity, at the cost of
 * matrix multiplication, which gives O(n^ω) overall. This version applies them one edge at
 * a time, which is simpler to read but slower: about O(m n²).
 */
export class HarveyXuSampler implements SpanningTreeSampler {
  readonly name = "Harvey–Xu";
  readonly usesStartVertex = false;
  readonly isUniform = true;

  *run(graph: Graph, _start: Vertex, random: RandomSource): SamplerRun {
    const decisions = yield* this.#decideEdgesWithin(graph, MatrixBlock.forGraph(graph), random);
    return decisions.filter(({ contracted }) => contracted).map(({ edge }) => edge);
  }

  /** Decide every edge with both ends in block.vertices. */
  *#decideEdgesWithin(graph: Graph, block: MatrixBlock, random: RandomSource): Generator<SamplerStep, EdgeDecision[]> {
    if (block.vertices.length <= 1) return [];
    const [firstHalf, secondHalf] = halves(block.vertices);
    const decisions: EdgeDecision[] = [];
    for (const half of [firstHalf, secondHalf]) {
      const made = yield* this.#decideEdgesWithin(graph, block.restrictTo(half), random);
      block.applyDecisions(made);
      decisions.push(...made);
    }
    decisions.push(...(yield* this.#decideEdgesBetween(graph, firstHalf, secondHalf, block, random)));
    return decisions;
  }

  /** Decide every edge with one end in `left` and the other in `right`. The block covers both. */
  *#decideEdgesBetween(
    graph: Graph, left: readonly Vertex[], right: readonly Vertex[], block: MatrixBlock, random: RandomSource,
  ): Generator<SamplerStep, EdgeDecision[]> {
    if (left.length === 1 && right.length === 1) {
      const [u, v] = [left[0], right[0]];
      if (!graph.hasEdge(u, v)) return [];
      const probability = roundNearZeroOrOne(block.effectiveResistance(u, v)); // the chain rule
      const decision: EdgeDecision = { edge: [u, v], contracted: random.next() < probability };
      yield { position: v, addedEdges: decision.contracted ? [decision.edge] : [] };
      return [decision];
    }
    const decisions: EdgeDecision[] = [];
    for (const leftPart of halves(left))
      for (const rightPart of halves(right)) {
        if (leftPart.length === 0 || rightPart.length === 0) continue;
        const subBlock = block.restrictTo([...leftPart, ...rightPart]);
        const made = yield* this.#decideEdgesBetween(graph, leftPart, rightPart, subBlock, random);
        block.applyDecisions(made);
        decisions.push(...made);
      }
    return decisions;
  }
}
// #endregion harvey-xu

function halves<Item>(items: readonly Item[]): [Item[], Item[]] {
  const middle = Math.ceil(items.length / 2);
  return [items.slice(0, middle), items.slice(middle)];
}

/** Floating point can leave a bridge at 0.9999999999 or a cycle-closing edge at 1e-17. */
function roundNearZeroOrOne(probability: number): number {
  if (probability < ROUNDING_TOLERANCE) return 0;
  if (probability > 1 - ROUNDING_TOLERANCE) return 1;
  return probability;
}
