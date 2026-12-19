/** A vertex, identified by its index from 0 to vertexCount − 1. */
export type Vertex = number;

/** An undirected edge between two vertices. */
export type Edge = readonly [Vertex, Vertex];

/** A spanning tree, given by its vertexCount − 1 edges. */
export type SpanningTree = readonly Edge[];

/** A key that is the same for an edge whichever way round it is written. */
export function edgeKey([first, second]: Edge): string {
  return first < second ? `${first}-${second}` : `${second}-${first}`;
}

/** An undirected graph with no self-loops. */
export class Graph {
  readonly vertexCount: number;
  readonly edges: readonly Edge[];
  readonly #neighbours: Vertex[][];

  constructor(vertexCount: number, edges: readonly Edge[]) {
    this.vertexCount = vertexCount;
    this.edges = edges;
    this.#neighbours = Array.from({ length: vertexCount }, () => []);
    for (const [first, second] of edges) {
      if (first === second) throw new Error(`Self-loop at vertex ${first}`);
      for (const vertex of [first, second])
        if (!Number.isInteger(vertex) || vertex < 0 || vertex >= vertexCount)
          throw new Error(`Vertex ${vertex} is out of range`);
      this.#neighbours[first].push(second);
      this.#neighbours[second].push(first);
    }
  }

  neighbours(vertex: Vertex): readonly Vertex[] {
    return this.#neighbours[vertex];
  }

  hasEdge(first: Vertex, second: Vertex): boolean {
    return this.#neighbours[first].includes(second);
  }

  /** A grid of cells, numbered row by row, each joined to the cells beside it. */
  static grid(columns: number, rows: number): Graph {
    const edges: Edge[] = [];
    for (let row = 0; row < rows; row++)
      for (let column = 0; column < columns; column++) {
        const cell = row * columns + column;
        if (column + 1 < columns) edges.push([cell, cell + 1]);
        if (row + 1 < rows) edges.push([cell, cell + columns]);
      }
    return new Graph(columns * rows, edges);
  }

  /** The complete graph: every pair of vertices is joined. */
  static complete(vertexCount: number): Graph {
    const edges: Edge[] = [];
    for (let first = 0; first < vertexCount; first++)
      for (let second = first + 1; second < vertexCount; second++) edges.push([first, second]);
    return new Graph(vertexCount, edges);
  }
}

/** Whether a set of edges has no cycle, by union–find. With n − 1 edges, acyclic means spanning tree. */
export function isAcyclic(vertexCount: number, edges: readonly Edge[]): boolean {
  const components = new UnionFind(vertexCount);
  return edges.every(([first, second]) => components.union(first, second));
}

/** Disjoint sets of vertices, merged as edges are added. */
export class UnionFind {
  readonly #parent: number[];

  constructor(size: number) {
    this.#parent = Array.from({ length: size }, (_, index) => index);
  }

  find(vertex: number): number {
    while (this.#parent[vertex] !== vertex) {
      this.#parent[vertex] = this.#parent[this.#parent[vertex]];
      vertex = this.#parent[vertex];
    }
    return vertex;
  }

  /** Merge the sets holding the two vertices. Returns false if they were already in one set. */
  union(first: number, second: number): boolean {
    const firstRoot = this.find(first), secondRoot = this.find(second);
    if (firstRoot === secondRoot) return false;
    this.#parent[firstRoot] = secondRoot;
    return true;
  }
}
