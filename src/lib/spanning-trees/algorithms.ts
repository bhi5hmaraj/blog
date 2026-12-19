// Spanning tree algorithms for the post "Random spanning trees".
// The post shows the regions marked `#region name` verbatim, and its
// interactive figures run these same functions.

export type Edge = [number, number];
/** A graph as adjacency lists: graph[u] lists the neighbours of u. */
export type Graph = number[][];
/** One step of a sampler, so a figure can animate it. */
export interface Step {
  at: number;           // where the walk is now
  added: Edge[];        // tree edges added in this step
  trail?: () => number[]; // the path to draw, if any
}

export const randomInt = (k: number) => Math.floor(Math.random() * k);
const pick = <T>(xs: T[]) => xs[randomInt(xs.length)];
const shuffled = (n: number) => {
  const a = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export function graphFrom(n: number, edges: Edge[]): Graph {
  const g: Graph = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    g[u].push(v);
    g[v].push(u);
  }
  return g;
}

export function gridGraph(cols: number, rows: number): Graph {
  const edges: Edge[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (c + 1 < cols) edges.push([i, i + 1]);
      if (r + 1 < rows) edges.push([i, i + cols]);
    }
  return graphFrom(cols * rows, edges);
}

// #region laplacian
export function laplacian(n: number, edges: Edge[]): number[][] {
  const L = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (const [u, v] of edges) {
    L[u][u]++;
    L[v][v]++;
    L[u][v]--;
    L[v][u]--;
  }
  return L;
}
// #endregion laplacian

/** Determinant by Gaussian elimination with partial pivoting. */
export function determinant(M: number[][]): number {
  const A = M.map((row) => row.slice());
  const n = A.length;
  let det = 1;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    if (Math.abs(A[p][c]) < 1e-12) return 0;
    if (p !== c) {
      [A[p], A[c]] = [A[c], A[p]];
      det = -det;
    }
    det *= A[c][c];
    for (let r = c + 1; r < n; r++) {
      const f = A[r][c] / A[c][c];
      for (let k = c; k < n; k++) A[r][k] -= f * A[c][k];
    }
  }
  return det;
}

/** Inverse by Gauss–Jordan elimination. */
export function inverse(M: number[][]): number[][] {
  const n = M.length;
  const A = M.map((row, i) => [...row, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[p], A[c]] = [A[c], A[p]];
    const d = A[c][c];
    for (let k = 0; k < 2 * n; k++) A[c][k] /= d;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = A[r][c];
      for (let k = 0; k < 2 * n; k++) A[r][k] -= f * A[c][k];
    }
  }
  return A.map((row) => row.slice(n));
}

// #region count
/** Kirchhoff: delete row 0 and column 0 of L and take the determinant. */
export function countSpanningTrees(n: number, edges: Edge[]): number {
  const L = laplacian(n, edges);
  const minor = L.slice(1).map((row) => row.slice(1));
  return Math.round(determinant(minor));
}
// #endregion count

// #region resistance
/** R(u, v) = (e_u - e_v)ᵀ L⁺ (e_u - e_v), with every edge a 1-ohm resistor. */
export function effectiveResistances(n: number, edges: Edge[]): number[] {
  // L is singular, but L + J/n is not, and its inverse is L⁺ + J/n.
  // The J/n part cancels against e_u - e_v, so we can use it directly.
  const M = inverse(laplacian(n, edges).map((row) => row.map((x) => x + 1 / n)));
  return edges.map(([u, v]) => M[u][u] + M[v][v] - 2 * M[u][v]);
}
// #endregion resistance

/** Every spanning tree, by brute force. Only for small graphs. */
export function allSpanningTrees(n: number, edges: Edge[]): Edge[][] {
  const out: Edge[][] = [];
  const isTree = (t: Edge[]) => {
    const parent = [...Array(n).keys()];
    const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
    return t.every(([u, v]) => {
      const a = find(u), b = find(v);
      parent[a] = b;
      return a !== b;
    });
  };
  const choose = (start: number, cur: Edge[]) => {
    if (cur.length === n - 1) {
      if (isTree(cur)) out.push(cur.slice());
      return;
    }
    for (let i = start; i < edges.length; i++) {
      cur.push(edges[i]);
      choose(i + 1, cur);
      cur.pop();
    }
  };
  choose(0, []);
  return out;
}

// #region aldous-broder
export function* aldousBroder(g: Graph, start = randomInt(g.length)): Generator<Step, Edge[]> {
  const seen = new Array<boolean>(g.length).fill(false);
  const tree: Edge[] = [];
  let u = start;
  seen[u] = true;
  while (tree.length < g.length - 1) {
    const v = pick(g[u]);            // take a random step
    const added: Edge[] = [];
    if (!seen[v]) {                  // first time we enter v:
      seen[v] = true;                // keep the edge we came in on
      added.push([u, v]);
      tree.push([u, v]);
    }
    u = v;
    yield { at: u, added };
  }
  return tree;
}
// #endregion aldous-broder

// #region wilson
export function* wilson(g: Graph, root = randomInt(g.length)): Generator<Step, Edge[]> {
  const inTree = new Array<boolean>(g.length).fill(false);
  const next = new Array<number>(g.length);
  const tree: Edge[] = [];
  inTree[root] = true;
  for (const start of shuffled(g.length)) {
    let u = start;
    while (!inTree[u]) {             // walk until we hit the tree,
      next[u] = pick(g[u]);          // remembering only the last exit
      u = next[u];                   // from each vertex: that erases loops
      const at = u;
      yield { at, added: [], trail: () => follow(next, start, at) };
    }
    const added: Edge[] = [];
    for (u = start; !inTree[u]; u = next[u]) { // retrace the loop-erased path
      inTree[u] = true;
      added.push([u, next[u]]);
    }
    tree.push(...added);
    yield { at: u, added };
  }
  return tree;
}
// #endregion wilson

/** The loop-erased path so far: follow last exits from start until we reach at. */
function follow(next: number[], start: number, at: number): number[] {
  const path = [start];
  for (let u = start; u !== at && path.length <= next.length; ) path.push((u = next[u]));
  return path;
}

/** Depth-first search with random choices: a classic maze generator, but not uniform. */
export function* randomDfs(g: Graph, start = randomInt(g.length)): Generator<Step, Edge[]> {
  const seen = new Array<boolean>(g.length).fill(false);
  const tree: Edge[] = [];
  const stack = [start];
  seen[start] = true;
  while (stack.length) {
    const u = stack[stack.length - 1];
    const fresh = g[u].filter((v) => !seen[v]);
    const added: Edge[] = [];
    if (fresh.length) {
      const v = pick(fresh);
      seen[v] = true;
      added.push([u, v]);
      tree.push([u, v]);
      stack.push(v);
    } else stack.pop();
    const trail = stack.slice();
    yield { at: stack[stack.length - 1] ?? u, added, trail: () => trail };
  }
  return tree;
}

/** Run a sampler to the end and return its tree. */
export function sample(steps: Generator<Step, Edge[]>): Edge[] {
  for (;;) {
    const r = steps.next();
    if (r.done) return r.value;
  }
}

/** Random-order Kruskal: tempting, but not uniform. */
export function randomKruskal(n: number, edges: Edge[]): Edge[] {
  const parent = [...Array(n).keys()];
  const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const tree: Edge[] = [];
  for (const i of shuffled(edges.length)) {
    const [u, v] = edges[i], a = find(u), b = find(v);
    if (a !== b) {
      parent[a] = b;
      tree.push([u, v]);
    }
  }
  return tree;
}
