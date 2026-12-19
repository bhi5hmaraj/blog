// Checks the spanning tree library behind the post "Random spanning trees".
// Run with: npm run test:spanning-trees
import { Graph, edgeKey, isAcyclic, type SpanningTree } from "../src/lib/spanning-trees/graph.ts";
import { countSpanningTrees, effectiveResistances, enumerateSpanningTrees } from "../src/lib/spanning-trees/laplacian.ts";
import { seededRandom } from "../src/lib/spanning-trees/random.ts";
import { isValidPlan, recombinationStep, splitWithRandomTree, stripPlan, type DistrictPlan } from "../src/lib/spanning-trees/redistricting.ts";
import { loopErasedPath, sampleSpanningTree, samplers, type SpanningTreeSampler } from "../src/lib/spanning-trees/samplers.ts";

let failures = 0;
function check(condition: boolean, description: string): void {
  if (!condition) failures++;
  console.log(`${condition ? "ok  " : "FAIL"} ${description}`);
}

const house = new Graph(5, [[0, 1], [1, 2], [2, 3], [0, 3], [0, 4], [1, 4]]);
const treeKey = (tree: SpanningTree) => tree.map(edgeKey).sort().join(",");
const isSpanningTreeOf = (graph: Graph, tree: SpanningTree) =>
  tree.length === graph.vertexCount - 1 &&
  tree.every(([first, second]) => graph.hasEdge(first, second)) &&
  isAcyclic(graph.vertexCount, tree);

// Counting
for (let n = 2; n <= 7; n++) {
  const complete = Graph.complete(n);
  check(countSpanningTrees(complete) === n ** (n - 2) && enumerateSpanningTrees(complete).length === n ** (n - 2),
    `K${n} has ${n}^${n - 2} spanning trees (Cayley), by determinant and by enumeration`);
}
check(countSpanningTrees(house) === 11 && enumerateSpanningTrees(house).length === 11, "the house has 11 spanning trees");
check(countSpanningTrees(Graph.grid(3, 3)) === 192, "the 3 × 3 grid has 192 spanning trees");
check(countSpanningTrees(new Graph(5, [[0, 1], [2, 3], [3, 4]])) === 0, "a disconnected graph has none");

// Effective resistance equals the fraction of trees using each edge, and sums to n − 1 (Foster)
{
  const trees = enumerateSpanningTrees(house);
  const resistances = effectiveResistances(house);
  const worstGap = Math.max(...resistances.map(({ edge, resistance }) =>
    Math.abs(trees.filter((tree) => tree.some((treeEdge) => edgeKey(treeEdge) === edgeKey(edge))).length / trees.length - resistance)));
  check(worstGap < 1e-9, "on the house, each edge's resistance equals the fraction of trees containing it");
  const total = resistances.reduce((sum, { resistance }) => sum + resistance, 0);
  check(Math.abs(total - 4) < 1e-9, "the house's resistances sum to n − 1 = 4");
}

// Uniformity: every tree equally often, and edge frequencies match resistances
function frequencies(graph: Graph, sampler: SpanningTreeSampler, sampleCount: number, seed: number) {
  const random = seededRandom(seed);
  const timesEachTree = new Map<string, number>();
  const timesEachEdge = new Map<string, number>();
  let allValid = true;
  for (let sample = 0; sample < sampleCount; sample++) {
    const tree = sampleSpanningTree(graph, sampler, random);
    allValid &&= isSpanningTreeOf(graph, tree);
    timesEachTree.set(treeKey(tree), (timesEachTree.get(treeKey(tree)) ?? 0) + 1);
    for (const edge of tree) timesEachEdge.set(edgeKey(edge), (timesEachEdge.get(edgeKey(edge)) ?? 0) + 1);
  }
  const treeCount = countSpanningTrees(graph);
  const relative = [...timesEachTree.values()].map((times) => (times / sampleCount) * treeCount);
  const worstEdgeGap = Math.max(...effectiveResistances(graph).map(({ edge, resistance }) =>
    Math.abs((timesEachEdge.get(edgeKey(edge)) ?? 0) / sampleCount - resistance)));
  return { allValid, distinctTrees: timesEachTree.size, treeCount, lowest: Math.min(...relative), highest: Math.max(...relative), worstEdgeGap };
}

const SAMPLES = 60000;
for (const sampler of Object.values(samplers)) {
  for (const [graphName, graph] of [["K4", Graph.complete(4)], ["the house", house]] as const) {
    const result = frequencies(graph, sampler, SAMPLES, 7);
    check(result.allValid, `${sampler.name} on ${graphName}: every sample is a spanning tree`);
    const uniformLooking = result.distinctTrees === result.treeCount && result.lowest > 0.93 && result.highest < 1.07 && result.worstEdgeGap < 0.01;
    const summary = `trees seen ${result.distinctTrees}/${result.treeCount}, frequency × count in [${result.lowest.toFixed(2)}, ${result.highest.toFixed(2)}], worst edge gap ${result.worstEdgeGap.toFixed(4)}`;
    if (sampler.isUniform) check(uniformLooking, `${sampler.name} on ${graphName} is uniform: ${summary}`);
    else console.log(`     ${sampler.name} on ${graphName} (not claimed uniform): ${summary}`);
  }
}
// On a 4 × 4 grid (100,352 trees), recursion several levels deep: edge frequencies still match resistances
{
  const grid = Graph.grid(4, 4);
  const resistances = effectiveResistances(grid);
  for (const sampler of Object.values(samplers).filter(({ isUniform }) => isUniform)) {
    const random = seededRandom(13), timesEachEdge = new Map<string, number>(), sampleCount = 40000;
    for (let sample = 0; sample < sampleCount; sample++)
      for (const edge of sampleSpanningTree(grid, sampler, random)) timesEachEdge.set(edgeKey(edge), (timesEachEdge.get(edgeKey(edge)) ?? 0) + 1);
    const worstGap = Math.max(...resistances.map(({ edge, resistance }) => Math.abs((timesEachEdge.get(edgeKey(edge)) ?? 0) / sampleCount - resistance)));
    check(worstGap < 0.015, `${sampler.name} on a 4 × 4 grid: edge frequencies match resistances (worst gap ${worstGap.toFixed(4)})`);
  }
}
{
  const kruskal = frequencies(house, samplers.kruskal, 200000, 11);
  check(kruskal.lowest < 0.9, `random-order Kruskal is biased on the house: least likely tree at ${kruskal.lowest.toFixed(2)} × uniform`);
}

// Seeded runs are repeatable
{
  const grid = Graph.grid(10, 10);
  const first = sampleSpanningTree(grid, samplers.wilson, seededRandom(42), 0);
  const second = sampleSpanningTree(grid, samplers.wilson, seededRandom(42), 0);
  check(treeKey(first) === treeKey(second), "the same seed gives the same tree");
}

// Mazes: every sampler gives a spanning tree of a grid
{
  const grid = Graph.grid(30, 20);
  for (const sampler of Object.values(samplers))
    check(isSpanningTreeOf(grid, sampleSpanningTree(grid, sampler, seededRandom(3))), `${sampler.name} gives a spanning tree of a 30 × 20 grid`);
}

// Wilson's highlighted path is always a simple path along edges, ending where the walk is
{
  const grid = Graph.grid(12, 8);
  const run = samplers.wilson.run(grid, 0, seededRandom(5));
  let pathsChecked = 0, allSound = true;
  for (let step = run.next(); !step.done; step = run.next()) {
    if (!step.value.highlightedPath) continue;
    const path = step.value.highlightedPath();
    allSound &&= path[path.length - 1] === step.value.position && new Set(path).size === path.length &&
      path.every((vertex, index) => index === 0 || grid.hasEdge(path[index - 1], vertex));
    pathsChecked++;
  }
  check(allSound && pathsChecked > 0, `Wilson's loop-erased path is sound at all ${pathsChecked} steps checked`);
  check(loopErasedPath([1, 2, 0], 0, 2).join() === "0,1,2", "loopErasedPath follows last exits");
}

// Redistricting: ReCom keeps every district connected and balanced, and actually moves
{
  const columns = 16, rows = 10, districtCount = 4;
  const grid = Graph.grid(columns, rows);
  const balance = { districtSize: 40, tolerance: 2 };
  const random = seededRandom(21);
  let plan: DistrictPlan = stripPlan(columns, rows, districtCount);
  check(isValidPlan(grid, plan, districtCount, balance), "the starting strips are a valid plan");
  let allValid = true, accepted = 0;
  for (let step = 0; step < 300; step++) {
    const result = recombinationStep(grid, plan, balance, random);
    if (!result) continue;
    plan = result.plan;
    accepted++;
    allValid &&= isValidPlan(grid, plan, districtCount, balance);
  }
  const changed = plan.filter((district, cell) => district !== stripPlan(columns, rows, districtCount)[cell]).length;
  check(allValid, `ReCom: all ${accepted} accepted steps leave connected districts of 40 ± 2 cells`);
  check(changed > 20, `ReCom moves away from the starting plan (${changed} cells changed district)`);
  const split = splitWithRandomTree(Graph.grid(10, 8), Array.from({ length: 80 }, (_, cell) => cell), balance, seededRandom(4));
  check(split !== null && Math.abs(split[0].length - 40) <= 2 && split[0].length + split[1].length === 80, "a random tree splits a 10 × 8 grid into two balanced halves");
}

if (failures > 0) throw new Error(`${failures} check(s) failed`);
console.log("All checks passed.");
