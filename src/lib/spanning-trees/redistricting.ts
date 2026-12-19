// Redistricting with random spanning trees: the recombination (ReCom) Markov chain of
// DeFord, Duchin and Solomon. Districts are connected sets of vertices of equal size.
import { Graph, edgeKey, type Edge, type SpanningTree, type Vertex } from "./graph.ts";
import { randomElement, type RandomSource } from "./random.ts";
import { sampleSpanningTree, samplers } from "./samplers.ts";

/** A districting plan: plan[vertex] is the district the vertex belongs to. */
export type DistrictPlan = readonly number[];

/** How big each district should be, and how far from that it may stray. */
export interface PopulationBalance {
  readonly districtSize: number;
  readonly tolerance: number;
}

export interface RecombinationResult {
  readonly plan: DistrictPlan;
  /** The two districts that were merged and split again. */
  readonly mergedDistricts: readonly [number, number];
}

const MAXIMUM_TREES_PER_SPLIT = 100;

// #region split
/**
 * Split a connected set of vertices into two connected parts of balanced size: draw a uniform
 * spanning tree and cut one of its edges. Cutting a tree edge always leaves two connected
 * pieces, so contiguity comes for free. Returns null if no tree drawn has a balanced cut.
 */
export function splitWithRandomTree(
  graph: Graph, vertices: readonly Vertex[], balance: PopulationBalance, random: RandomSource,
): [Vertex[], Vertex[]] | null {
  const { subgraph, originalVertex } = inducedSubgraph(graph, vertices);
  const isBalanced = (size: number) => Math.abs(size - balance.districtSize) <= balance.tolerance;
  for (let attempt = 0; attempt < MAXIMUM_TREES_PER_SPLIT; attempt++) {
    const tree = sampleSpanningTree(subgraph, samplers.wilson, random);
    const { parent, subtreeSize } = rootTree(subgraph.vertexCount, tree, 0);
    // Cutting the edge above `vertex` separates its subtree from everything else.
    const balancedCuts = subtreeSize
      .map((size, vertex) => ({ vertex, size }))
      .filter(({ vertex, size }) => vertex !== 0 && isBalanced(size) && isBalanced(subgraph.vertexCount - size));
    if (balancedCuts.length === 0) continue;
    const { vertex: cutBelow } = randomElement(random, balancedCuts);
    const inSubtree = (vertex: Vertex): boolean => vertex === cutBelow || (vertex !== 0 && inSubtree(parent[vertex]));
    const first: Vertex[] = [], second: Vertex[] = [];
    for (let vertex = 0; vertex < subgraph.vertexCount; vertex++)
      (inSubtree(vertex) ? first : second).push(originalVertex[vertex]);
    return [first, second];
  }
  return null;
}
// #endregion split

// #region recombination
/** One step of ReCom: merge two neighbouring districts, then split them again with a random tree. */
export function recombinationStep(
  graph: Graph, plan: DistrictPlan, balance: PopulationBalance, random: RandomSource,
): RecombinationResult | null {
  const edgesBetweenDistricts = graph.edges.filter(([u, v]) => plan[u] !== plan[v]);
  const [u, v] = randomElement(random, edgesBetweenDistricts);
  const mergedDistricts = [plan[u], plan[v]] as const;
  const mergedVertices = plan.flatMap((district, vertex) => (mergedDistricts.includes(district) ? [vertex] : []));
  const split = splitWithRandomTree(graph, mergedVertices, balance, random);
  if (!split) return null; // keep the old plan; the next step tries another pair
  const next = plan.slice();
  split[0].forEach((vertex) => (next[vertex] = mergedDistricts[0]));
  split[1].forEach((vertex) => (next[vertex] = mergedDistricts[1]));
  return { plan: next, mergedDistricts };
}
// #endregion recombination

/** The graph on a subset of vertices, renumbered from 0, keeping the edges among them. */
export function inducedSubgraph(graph: Graph, vertices: readonly Vertex[]): { subgraph: Graph; originalVertex: readonly Vertex[] } {
  const localIndex = new Map(vertices.map((vertex, index) => [vertex, index]));
  const edges: Edge[] = [];
  for (const [u, v] of graph.edges) {
    const [a, b] = [localIndex.get(u), localIndex.get(v)];
    if (a !== undefined && b !== undefined) edges.push([a, b]);
  }
  return { subgraph: new Graph(vertices.length, edges), originalVertex: vertices };
}

/** Hang a tree from `root`: each vertex's parent, and how many vertices are in its subtree. */
function rootTree(vertexCount: number, tree: SpanningTree, root: Vertex) {
  const neighbours: Vertex[][] = Array.from({ length: vertexCount }, () => []);
  for (const [u, v] of tree) {
    neighbours[u].push(v);
    neighbours[v].push(u);
  }
  const parent = new Array<Vertex>(vertexCount).fill(-1);
  const order: Vertex[] = [root];
  parent[root] = root;
  for (let index = 0; index < order.length; index++)
    for (const child of neighbours[order[index]])
      if (parent[child] === -1) {
        parent[child] = order[index];
        order.push(child);
      }
  const subtreeSize = new Array<number>(vertexCount).fill(1);
  for (let index = order.length - 1; index > 0; index--) subtreeSize[parent[order[index]]] += subtreeSize[order[index]];
  return { parent, subtreeSize };
}

/** Vertical strips: a simple valid starting plan for a grid. */
export function stripPlan(columns: number, rows: number, districtCount: number): DistrictPlan {
  return Array.from({ length: columns * rows }, (_, cell) => Math.floor(((cell % columns) * districtCount) / columns));
}

/** Whether every district is connected and within the size tolerance. */
export function isValidPlan(graph: Graph, plan: DistrictPlan, districtCount: number, balance: PopulationBalance): boolean {
  for (let district = 0; district < districtCount; district++) {
    const members = plan.flatMap((d, vertex) => (d === district ? [vertex] : []));
    if (Math.abs(members.length - balance.districtSize) > balance.tolerance) return false;
    const { subgraph } = inducedSubgraph(graph, members);
    const seen = new Set<Vertex>([0]), queue: Vertex[] = [0];
    while (queue.length) for (const next of subgraph.neighbours(queue.pop()!)) if (!seen.has(next)) { seen.add(next); queue.push(next); }
    if (seen.size !== members.length) return false;
  }
  return true;
}

/** Edges whose ends are in different districts: the boundary to draw. */
export function boundaryEdges(graph: Graph, plan: DistrictPlan): Set<string> {
  return new Set(graph.edges.filter(([u, v]) => plan[u] !== plan[v]).map(edgeKey));
}
