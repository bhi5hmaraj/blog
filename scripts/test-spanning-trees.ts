// Checks the spanning tree algorithms the post "Random spanning trees" shows and runs.
// Run with: npm run test:spanning-trees
import {
  countSpanningTrees, effectiveResistances, allSpanningTrees, graphFrom, gridGraph,
  aldousBroder, wilson, randomDfs, sample, randomKruskal, type Edge,
} from "../src/lib/spanning-trees/algorithms.ts";

const assert = (c: boolean, m: string) => { if (!c) throw new Error("FAIL: " + m); };
const K4: Edge[] = [[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]];
const house: Edge[] = [[0,1],[1,2],[2,3],[0,3],[0,4],[1,4]];

assert(countSpanningTrees(4, K4) === 16, "K4");
for (let n = 2; n <= 7; n++) {
  const Kn: Edge[] = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) Kn.push([i, j]);
  assert(countSpanningTrees(n, Kn) === n ** (n - 2), "Cayley " + n);
  assert(allSpanningTrees(n, Kn).length === n ** (n - 2), "enum Cayley " + n);
}
assert(countSpanningTrees(5, house) === 11 && allSpanningTrees(5, house).length === 11, "house 11");
const R = effectiveResistances(5, house);
console.log("Reff house", R.map((x) => (x * 11).toFixed(3) + "/11").join(" "), "sum", R.reduce((a, b) => a + b).toFixed(6));
// disconnected graph has 0 trees
assert(countSpanningTrees(5, [[0,1],[2,3],[3,4]]) === 0, "disconnected");

const key = (t: Edge[]) => t.map(([u, v]) => (u < v ? `${u}-${v}` : `${v}-${u}`)).sort().join(",");
for (const [name, f] of [["wilson", (g: number[][]) => sample(wilson(g))], ["aldous-broder", (g: number[][]) => sample(aldousBroder(g))]] as const) {
  for (const [gname, n, E] of [["K4", 4, K4], ["house", 5, house]] as const) {
    const g = graphFrom(n, E as Edge[]); const N = 60000; const c = new Map<string, number>();
    for (let i = 0; i < N; i++) { const t = f(g); assert(t.length === n - 1, "size"); c.set(key(t), (c.get(key(t)) ?? 0) + 1); }
    const total = countSpanningTrees(n, E as Edge[]);
    assert(c.size === total, `${name} ${gname} hits all trees`);
    const fr = [...c.values()].map((v) => (v / N) * total);
    const R = effectiveResistances(n, E as Edge[]);
    let worst = 0;
    (E as Edge[]).forEach((e, i) => { let k = 0; for (const [t, v] of c) if (t.split(",").includes(key([e]))) k += v; worst = Math.max(worst, Math.abs(k / N - R[i])); });
    console.log(name, gname, "freq x total in", Math.min(...fr).toFixed(3), Math.max(...fr).toFixed(3), " max |P(e)-Reff|", worst.toFixed(4));
    assert(Math.min(...fr) > 0.93 && Math.max(...fr) < 1.07 && worst < 0.01, "uniform");
  }
}
// grid: trees are spanning trees; DFS too
const G = gridGraph(30, 20);
for (const f of [wilson, aldousBroder, randomDfs]) {
  const t = sample(f(G)); assert(t.length === 599, "grid size");
  const ok = t.every(([u, v]) => G[u].includes(v)); assert(ok, "grid edges");
}
// Wilson trail is a simple path ending at the walker
{
  const g = gridGraph(12, 8); const it = wilson(g, 0); let checked = 0;
  for (let r = it.next(); !r.done; r = it.next()) {
    if (r.value.trail) { const p = r.value.trail(); assert(p[p.length - 1] === r.value.at, "trail ends at walker"); assert(new Set(p).size === p.length, "trail simple"); for (let i = 0; i + 1 < p.length; i++) assert(g[p[i]].includes(p[i + 1]), "trail adjacent"); checked++; }
  }
  console.log("wilson trails checked", checked);
}
// Kruskal bias on the house
{
  const g = 200000, c = new Map<string, number>();
  for (let i = 0; i < g; i++) { const k = key(randomKruskal(5, house)); c.set(k, (c.get(k) ?? 0) + 1); }
  const fr = [...c.values()].map((v) => (v / g) * 11).sort();
  console.log("kruskal house freq x 11:", fr.map((x) => x.toFixed(2)).join(" "));
}
console.log("ALL OK");
