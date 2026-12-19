// Spanning tree samplers, one strategy per algorithm. Each runs step by step,
// so a figure can animate it, and returns the finished tree.
import { UnionFind, type Edge, type Graph, type SpanningTree, type Vertex } from "./graph.ts";
import { HarveyXuSampler } from "./harvey-xu.ts";
import { mathRandom, randomElement, randomInteger, shuffledRange, type RandomSource } from "./random.ts";

// #region strategy
/** What a sampler reports after each step. */
export interface SamplerStep {
  /** The vertex the algorithm is working at now. */
  readonly position: Vertex;
  /** Tree edges added in this step, often none. */
  readonly addedEdges: readonly Edge[];
  /** A path worth drawing, such as the current loop-erased walk. Computed only when asked for. */
  readonly highlightedPath?: () => readonly Vertex[];
}

export type SamplerRun = Generator<SamplerStep, SpanningTree, void>;

/** The strategy: one way of choosing a random spanning tree. */
export interface SpanningTreeSampler {
  readonly name: string;
  /** Whether every spanning tree is equally likely. */
  readonly isUniform: boolean;
  /** Whether `start` matters: a walk's first vertex or a root. Edge-by-edge samplers ignore it. */
  readonly usesStartVertex: boolean;
  /** Run from `start`, yielding each step and returning the tree. */
  run(graph: Graph, start: Vertex, random: RandomSource): SamplerRun;
}
// #endregion strategy

// #region aldous-broder
/** Aldous–Broder: walk at random, keeping the edge by which each vertex is first entered. */
export class AldousBroderSampler implements SpanningTreeSampler {
  readonly name = "Aldous–Broder";
  readonly usesStartVertex = true;
  readonly isUniform = true;

  *run(graph: Graph, start: Vertex, random: RandomSource): SamplerRun {
    const visited = new Array<boolean>(graph.vertexCount).fill(false);
    const tree: Edge[] = [];
    let current = start;
    visited[current] = true;
    while (tree.length < graph.vertexCount - 1) {
      const next = randomElement(random, graph.neighbours(current)); // take a random step
      const addedEdges: Edge[] = [];
      if (!visited[next]) {            // first time we enter `next`:
        visited[next] = true;          // keep the edge we came in on
        addedEdges.push([current, next]);
        tree.push([current, next]);
      }
      current = next;
      yield { position: current, addedEdges };
    }
    return tree;
  }
}
// #endregion aldous-broder

// #region wilson
/** Wilson: grow the tree from a root with loop-erased random walks that stop when they hit it. */
export class WilsonSampler implements SpanningTreeSampler {
  readonly name = "Wilson";
  readonly usesStartVertex = true;
  readonly isUniform = true;

  *run(graph: Graph, root: Vertex, random: RandomSource): SamplerRun {
    const inTree = new Array<boolean>(graph.vertexCount).fill(false);
    const lastExit = new Array<Vertex>(graph.vertexCount);
    const tree: Edge[] = [];
    inTree[root] = true;
    for (const walkStart of shuffledRange(random, graph.vertexCount)) {
      let current = walkStart;
      while (!inTree[current]) {       // walk until we hit the tree,
        lastExit[current] = randomElement(random, graph.neighbours(current));
        current = lastExit[current];   // remembering only the last exit
        const position = current;      // from each vertex: that erases loops
        yield { position, addedEdges: [], highlightedPath: () => loopErasedPath(lastExit, walkStart, position) };
      }
      const addedEdges: Edge[] = [];   // retrace the loop-erased path into the tree
      for (let vertex = walkStart; !inTree[vertex]; vertex = lastExit[vertex]) {
        inTree[vertex] = true;
        addedEdges.push([vertex, lastExit[vertex]]);
      }
      tree.push(...addedEdges);
      yield { position: current, addedEdges };
    }
    return tree;
  }
}
// #endregion wilson

/** Following last exits from the start of a walk traces its loop-erased path to where it is now. */
export function loopErasedPath(lastExit: readonly Vertex[], walkStart: Vertex, position: Vertex): Vertex[] {
  const path = [walkStart];
  for (let vertex = walkStart; vertex !== position && path.length <= lastExit.length; ) {
    vertex = lastExit[vertex];
    path.push(vertex);
  }
  return path;
}

/** Depth-first search with random choices: a classic maze generator, but not uniform. */
export class RandomDepthFirstSampler implements SpanningTreeSampler {
  readonly name = "Depth-first search";
  readonly usesStartVertex = true;
  readonly isUniform = false;

  *run(graph: Graph, start: Vertex, random: RandomSource): SamplerRun {
    const visited = new Array<boolean>(graph.vertexCount).fill(false);
    const tree: Edge[] = [];
    const stack = [start];
    visited[start] = true;
    while (stack.length > 0) {
      const current = stack[stack.length - 1];
      const unvisited = graph.neighbours(current).filter((vertex) => !visited[vertex]);
      const addedEdges: Edge[] = [];
      if (unvisited.length > 0) {
        const next = randomElement(random, unvisited);
        visited[next] = true;
        addedEdges.push([current, next]);
        tree.push([current, next]);
        stack.push(next);
      } else {
        stack.pop();
      }
      const path = stack.slice();
      yield { position: path[path.length - 1] ?? current, addedEdges, highlightedPath: () => path };
    }
    return tree;
  }
}

/** Kruskal's algorithm on a random order of edges: tempting, but not uniform. */
export class RandomKruskalSampler implements SpanningTreeSampler {
  readonly name = "Random-order Kruskal";
  readonly usesStartVertex = false;
  readonly isUniform = false;

  *run(graph: Graph, _start: Vertex, random: RandomSource): SamplerRun {
    const components = new UnionFind(graph.vertexCount);
    const tree: Edge[] = [];
    for (const index of shuffledRange(random, graph.edges.length)) {
      const edge = graph.edges[index];
      const joinsTwoComponents = components.union(edge[0], edge[1]);
      if (joinsTwoComponents) tree.push(edge);
      yield { position: edge[1], addedEdges: joinsTwoComponents ? [edge] : [] };
    }
    return tree;
  }
}

/** The available strategies, by the id the figures use. */
export const samplers = {
  wilson: new WilsonSampler(),
  "aldous-broder": new AldousBroderSampler(),
  "depth-first": new RandomDepthFirstSampler(),
  "harvey-xu": new HarveyXuSampler(),
  kruskal: new RandomKruskalSampler(),
} as const satisfies Record<string, SpanningTreeSampler>;

export type SamplerId = keyof typeof samplers;

export function isSamplerId(value: string): value is SamplerId {
  return value in samplers;
}

/** Run a sampler to the end and return its tree. */
export function sampleSpanningTree(
  graph: Graph,
  sampler: SpanningTreeSampler,
  random: RandomSource = mathRandom,
  start: Vertex = randomInteger(random, graph.vertexCount),
): SpanningTree {
  const run = sampler.run(graph, start, random);
  for (;;) {
    const step = run.next();
    if (step.done) return step.value;
  }
}
