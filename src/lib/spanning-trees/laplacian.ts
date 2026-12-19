import { isAcyclic, type Edge, type Graph, type SpanningTree } from "./graph.ts";
import { determinant, inverse, withoutRowAndColumn, type Matrix } from "./linear-algebra.ts";

// #region laplacian
/** L = D − A: degrees on the diagonal, −1 for each edge. */
export function laplacianMatrix(graph: Graph): Matrix {
  const size = graph.vertexCount;
  const laplacian = Array.from({ length: size }, () => new Array<number>(size).fill(0));
  for (const [first, second] of graph.edges) {
    laplacian[first][first] += 1;
    laplacian[second][second] += 1;
    laplacian[first][second] -= 1;
    laplacian[second][first] -= 1;
  }
  return laplacian;
}
// #endregion laplacian

// #region count
/** Kirchhoff's matrix-tree theorem: delete any one row and its column, take the determinant. */
export function countSpanningTrees(graph: Graph): number {
  if (graph.vertexCount === 0) return 0;
  const reducedLaplacian = withoutRowAndColumn(laplacianMatrix(graph), 0);
  return Math.round(determinant(reducedLaplacian));
}
// #endregion count

// #region resistance
export interface EdgeResistance {
  readonly edge: Edge;
  /** In ohms, with every edge a 1-ohm resistor. */
  readonly resistance: number;
}

/**
 * R(u, v) = (e_u − e_v)ᵀ L⁺ (e_u − e_v) for every edge, where L⁺ is the pseudoinverse.
 * Throws if the graph is disconnected.
 */
export function effectiveResistances(graph: Graph): EdgeResistance[] {
  // L is singular, but L + J/n is not, and its inverse is L⁺ + J/n.
  // The J/n part cancels against e_u − e_v, so we can use it directly.
  const n = graph.vertexCount;
  const shifted = laplacianMatrix(graph).map((row) => row.map((entry) => entry + 1 / n));
  const pseudoinversePlusShift = inverse(shifted);
  return graph.edges.map((edge) => {
    const [u, v] = edge;
    const resistance = pseudoinversePlusShift[u][u] + pseudoinversePlusShift[v][v] - 2 * pseudoinversePlusShift[u][v];
    return { edge, resistance };
  });
}
// #endregion resistance

/** Every spanning tree, by trying every set of vertexCount − 1 edges. Only for small graphs. */
export function enumerateSpanningTrees(graph: Graph): SpanningTree[] {
  const treeSize = graph.vertexCount - 1;
  const trees: SpanningTree[] = [];
  const chosen: Edge[] = [];
  const choose = (fromIndex: number) => {
    if (chosen.length === treeSize) {
      if (isAcyclic(graph.vertexCount, chosen)) trees.push(chosen.slice());
      return;
    }
    for (let index = fromIndex; index < graph.edges.length; index++) {
      chosen.push(graph.edges[index]);
      choose(index + 1);
      chosen.pop();
    }
  };
  if (treeSize >= 0) choose(0);
  return trees;
}
