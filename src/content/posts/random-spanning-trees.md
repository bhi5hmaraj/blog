---
title: "Random spanning trees: mazes, determinants and electrical networks"
description: "An interactive introduction to uniform random spanning trees: Kirchhoff's matrix-tree theorem, effective resistance, and the algorithms that sample them, from random walks to the Laplacian paradigm."
date: 2026-12-20
tags: [algorithms, theoretical-cs, graphs, ai-assisted]
draft: true
widgets: spanning-trees
---

> **TODO:** A line or two in your own voice on why this topic stuck with you.

**TL;DR:** A spanning tree connects every vertex of a graph with no cycles. Picking one *uniformly at random* sounds like a toy problem, but it ties together three things that have no business being related: counting (determinants), electricity (effective resistance) and random walks. This post builds up those connections with interactive figures, then walks through the algorithms, from a forty-year-old random walk trick to almost-linear time.

This grew out of my master's thesis at [Chennai Mathematical Institute](https://www.cmi.ac.in/), [Random Spanning Trees](https://github.com/bhi5hmaraj/masters-thesis) (2020), supervised by [Samir Datta](https://www.cmi.ac.in/~sdatta/).

## A fair maze

Take a grid of cells and knock down walls until every cell can reach every other, with exactly one route between any two. That is a *perfect maze*, and it is exactly a **spanning tree** of the grid graph: cells are vertices, open passages are edges.

So what is a *random* maze? The natural answer is one chosen uniformly from all possible mazes on the grid. That is harder than it sounds. A 10 × 10 grid has about $5.7 \times 10^{42}$ of them, so you can't list them and pick one. And most simple ways of carving a maze are quietly biased.

<figure class="rst-figure">
  <div class="rst-maze" data-sampler="wilson" data-columns="28" data-rows="16"></div>
  <figcaption>A maze grown one passage at a time. Switch the algorithm to compare; Harvey–Xu, from the matrix approach below, decides edges block by block instead of walking. Depth-first search makes long winding corridors with few dead ends; the uniform samplers make mazes with many short branches, about 29% dead ends on a large grid.</figcaption>
</figure>

Depth-first search, the classic maze algorithm, is easy to spot: long corridors, few dead ends. Its bias is easy to see on a small graph too. On $K_4$, four vertices all joined to each other, depth-first search always produces a path, so it never makes the four star-shaped trees at all. The uniform samplers produce mazes that look different from it but alike to each other, because they all sample from exactly the same distribution, the **uniform spanning tree**. The rest of this post is about why that distribution is so special and how three very different algorithms manage to hit it exactly.

## Spanning trees

Let $G = (V, E)$ be a connected, undirected graph with $n$ vertices and $m$ edges. A **spanning tree** is a set of $n - 1$ edges that connects all the vertices without forming a cycle. Write $\mathcal{T}(G)$ for the set of spanning trees and $\tau(G) = |\mathcal{T}(G)|$ for their number.

The problem is:

> **Uniform spanning tree.** Given $G$, output a tree $T \in \mathcal{T}(G)$ with probability exactly $1 / \tau(G)$.

Before sampling them, it helps to be able to count them.

## Counting trees with a determinant

In 1847, while working out the currents in electrical circuits, Gustav Kirchhoff found that the number of spanning trees is a determinant. Define the **Laplacian** of $G$:

$$
L = D - A, \qquad
L_{ij} = \begin{cases} \deg(i) & i = j \\ -1 & ij \in E \\ 0 & \text{otherwise.} \end{cases}
$$

Every row of $L$ sums to zero, so $L$ is singular. But delete any one row and the matching column, and the determinant of what is left counts the trees.

> **Kirchhoff's matrix-tree theorem.** For any vertex $i$, $\tau(G) = \det L^{(i)}$, where $L^{(i)}$ is $L$ with row $i$ and column $i$ removed. Equivalently, $\tau(G) = \frac{1}{n} \lambda_2 \lambda_3 \cdots \lambda_n$, the product of the non-zero eigenvalues of $L$ divided by $n$.

Try it on a small graph. Click any edge, solid or dashed, to add or remove it.

<figure class="rst-figure">
  <div class="rst-graph" data-show="tree-count"></div>
  <figcaption>The "house": a square with a triangular roof. Its Laplacian, with row 1 and column 1 struck out, has determinant 11, and there are exactly 11 spanning trees. Add every dashed edge to get the complete graph on five vertices, with 125.</figcaption>
</figure>

The complete graph is worth trying. Its count, $5^3 = 125$, is an instance of **Cayley's formula**: $K_n$ has $n^{n-2}$ spanning trees. The matrix-tree theorem gives a one-line proof: $L(K_n) = nI - J$ has eigenvalue $n$ with multiplicity $n - 1$, so $\tau(K_n) = n^{n-1} / n$.

The theorem also says something useful about a single edge $e$. Every spanning tree either avoids $e$, and is then a spanning tree of $G \setminus e$ (delete the edge), or uses it, and is then a spanning tree of $G / e$ (contract the edge, merging its endpoints):

$$
\tau(G) = \tau(G \setminus e) + \tau(G / e), \qquad
\Pr[e \in T] = \frac{\tau(G / e)}{\tau(G)}.
$$

Both sides are determinants, so the probability that a uniform tree uses a given edge is computable in polynomial time. That is the seed of the first family of algorithms. But it is more illuminating to ask what that probability *means*.

## Trees are electrical networks

Replace every edge with a $1\,\Omega$ resistor. Inject a current at some vertices and draw it out at others. Kirchhoff's current law (what flows in flows out) and Ohm's law (current is voltage difference over resistance) combine into one equation for the vertex voltages $\mathbf{v}$ given the injected currents $\mathbf{c}$:

$$
L \mathbf{v} = \mathbf{c}.
$$

The same Laplacian. The **effective resistance** $R_{\text{eff}}(u, v)$ is the voltage you need to push one amp from $u$ to $v$ through the whole network. Since $L$ is singular we use its pseudoinverse $L^+$:

$$
R_{\text{eff}}(u, v) = (\mathbf{e}_u - \mathbf{e}_v)^\top L^+ (\mathbf{e}_u - \mathbf{e}_v).
$$

Now the surprise, also due to Kirchhoff:

> **Theorem.** For every edge $e = uv$, $\Pr[e \in T] = R_{\text{eff}}(u, v)$, where $T$ is a uniform spanning tree.

The intuition: if there are many other short routes between $u$ and $v$, current has many paths besides $e$, so the resistance is low, and a random tree has many other ways to connect $u$ and $v$, so it rarely needs $e$. A bridge, an edge with no alternative, has resistance exactly 1 and is in every tree.

In the house, edge 1–2 has three parallel routes: itself ($1\,\Omega$), over the roof ($2\,\Omega$) and around the square ($3\,\Omega$). In parallel that is $1 / (1 + \tfrac12 + \tfrac13) = 6/11$, so 6 of the 11 trees use it. Sample some trees and watch the frequencies settle.

<figure class="rst-figure">
  <div class="rst-graph" data-show="edge-probabilities"></div>
  <figcaption>Each edge is labelled with the fraction of spanning trees that contain it, which equals its effective resistance. Sampling uniform trees with Wilson's algorithm (below) recovers the same numbers. The resistances always sum to n − 1 = 4.</figcaption>
</figure>

The resistances in the table sum to 4. That is **Foster's theorem**: $\sum_{e \in E} R_{\text{eff}}(e) = n - 1$. With the tree picture it is obvious: every spanning tree has $n - 1$ edges, so the expected number of edges in a random tree is $n - 1$.

This dictionary between trees, circuits and random walks runs deep. Commute times of random walks are effective resistances too: the expected time for a walk to go from $u$ to $v$ and back is $2m \cdot R_{\text{eff}}(u, v)$. [Doyle and Snell's little book](https://arxiv.org/abs/math/0001057) is the classic introduction.

## Sampling a uniform tree

Each idea above gives a way to sample. They fall into three families.

### 1. The matrix approach: decide one edge at a time

The deletion–contraction identity gives an algorithm directly. Go through the edges in any order. For each edge $e$, compute $p = R_{\text{eff}}(e)$ in the *current* graph. With probability $p$ keep it and contract it; otherwise delete it. By the chain rule of probability, the tree you end up with is exactly uniform.

Done naively, every step recomputes $L^+$, which costs $O(n^3)$, for $O(mn^3)$ in total. Versions of this idea go back to [Guénoche (1983)](https://doi.org/10.1016/0196-6774(83)90022-6) and [Kulkarni (1990)](https://doi.org/10.1016/0196-6774(90)90002-V), and [Colbourn, Myrvold and Neufeld (1996)](https://doi.org/10.1006/jagm.1996.0014) brought it down to $O(n^\omega)$, the cost of multiplying two matrices, using intricate LU decompositions.

My thesis looked closely at [Harvey and Xu (2016)](https://doi.org/10.1007/978-3-662-49529-2_39), which gets the same $O(n^\omega)$ bound far more simply. Its ideas:

- **Only four entries matter.** Deciding edge $uv$ needs only $L^+_{uu}$, $L^+_{vv}$ and $L^+_{uv}$. You don't need to keep the whole pseudoinverse up to date, only the entries you are about to read.
- **Update lazily with Sherman–Morrison–Woodbury.** Deleting or contracting edges is a low-rank change to $L$, and the Sherman–Morrison–Woodbury identity updates an inverse under low-rank changes. Harvey and Xu adapt it so that only a submatrix is updated.
- **Divide and conquer.** Split the vertices in half, recursively decide the edges inside each half, then the edges crossing between them, updating only the part of the matrix each subproblem touches.
- **Contraction as a limit.** Contracting an edge would shrink the matrix. Instead, give the edge infinite conductance: a short circuit. In the limit the formulas match contraction, and the matrix keeps its size.

Harvey–Xu is one of the strategies in the library behind this post. Pick it in the [first maze](#a-fair-maze) to watch the recursion: passages appear block by block, as each half of the grid is settled before the edges between the halves. The code below keeps their structure (the recursion, the four-entry lookups, the lazy catch-up and contraction as a short circuit) but applies each block's changes one edge at a time. That is simpler to read, but slower: about $O(mn^2)$ rather than $O(n^\omega)$.

```ts file=src/lib/spanning-trees/harvey-xu.ts region=harvey-xu
```

### 2. The random walk approach

**Aldous–Broder.** Discovered independently by [Broder (1989)](https://doi.org/10.1109/SFCS.1989.63516) and [Aldous (1990)](https://doi.org/10.1137/0403039), this algorithm is almost too simple to be true:

1. Start a random walk anywhere.
2. Each time the walk enters a vertex for the *first* time, keep the edge it came in on.
3. Stop when every vertex has been visited.

The kept edges form a uniform spanning tree. The proof runs the walk backwards in time and uses the Markov chain tree theorem; the uniform spanning tree chapter of [Lyons and Peres](https://rdlyons.pages.iu.edu/prbtree/) has a clean version.

<figure class="rst-figure">
  <div class="rst-maze" data-sampler="aldous-broder" data-columns="20" data-rows="12" data-speed="20"></div>
  <figcaption>Aldous–Broder. The walker (the dot) carves a passage only when it steps into a cell it has never visited. It races through the first half of the grid, then wanders for a long time looking for the last few unvisited cells.</figcaption>
</figure>

The cost is the **cover time**, the expected time for a random walk to visit every vertex. That is $O(mn)$ in the worst case, and the figure shows the problem: most of the time goes on the last few cells.

**Wilson's algorithm.** [Wilson (1996)](https://doi.org/10.1145/237814.237880) found a way around the cover time using **loop-erased random walks**:

1. Put one vertex, the root, in the tree.
2. Pick any vertex not yet in the tree and start a random walk from it.
3. Whenever the walk returns to a vertex already on its path, erase the loop it just made.
4. When the walk hits the tree, add its loop-erased path to the tree.
5. Repeat until every vertex is in the tree.

<figure class="rst-figure">
  <div class="rst-maze" data-sampler="wilson" data-columns="20" data-rows="12" data-speed="25"></div>
  <figcaption>Wilson's algorithm. The highlighted path is the current loop-erased walk; watch loops vanish as the walk crosses itself. The first walk takes a long time to find the lone root cell; once the tree is large, walks hit it quickly.</figcaption>
</figure>

Wilson showed the expected running time is the **mean hitting time** of the graph, which is never more than the cover time and often much less. His proof is one of the prettiest in the area, "cycle popping": imagine every vertex holds an infinite stack of random arrows, each pointing to a random neighbour. The top arrows form a graph. If it has a cycle, pop that cycle's arrows to reveal the next ones, and repeat. The order in which you pop cycles turns out not to matter, and what is left when no cycles remain is a uniform spanning tree. Wilson's algorithm is just one particular order of popping.

The implementation is short, because the loop erasure comes for free: remember only the *last* exit from each vertex. This is the code that runs the mazes in this post; each `yield` hands one step to the animation.

```ts file=src/lib/spanning-trees/samplers.ts region=wilson
```

A warning about a tempting shortcut: giving edges random weights and taking the minimum spanning tree (Kruskal's algorithm in random order) is *not* uniform. On the house, I sampled 200,000 trees this way and two of the 11 trees came up about 18% less often than they should.

### 3. The Laplacian paradigm

The modern algorithms combine the two families above with fast **Laplacian solvers**, which solve $L\mathbf{x} = \mathbf{b}$ in nearly linear time. ([Vishnoi's monograph](https://theory.epfl.ch/vishnoi/Lxb-Web.pdf) is the standard introduction to this "Laplacian paradigm".)

- [Kelner and Mądry (2009)](https://arxiv.org/abs/0908.1448) sped up Aldous–Broder by cutting the graph into pieces and using electrical flows to skip over the long stretches of the walk that revisit known vertices: $\tilde O(m\sqrt{n})$.
- [Mądry, Straszak and Tarnawski (2015)](https://arxiv.org/abs/1501.00267) improved this to $\tilde O(m^{4/3})$.
- [Durfee, Kyng, Peebles, Rao and Sachdeva (2017)](https://arxiv.org/abs/1611.07451) beat matrix multiplication for dense graphs, $\tilde O(n^2)$, by sparsifying the graph while preserving its determinant.
- [Schild (2018)](https://arxiv.org/abs/1711.06455) reached almost-linear time, $m^{1+o(1)}$.

These later algorithms sample from a distribution that is very close to uniform, rather than exactly uniform.

| Algorithm | Year | Approach | Time |
| --- | --- | --- | --- |
| Guénoche; Kulkarni | 1983, 1990 | Matrix (chain rule) | $O(mn^3)$ naive |
| Broder; Aldous | 1989, 1990 | Random walk | cover time, $O(mn)$ |
| Colbourn, Myrvold, Neufeld | 1996 | Matrix | $O(n^\omega)$ |
| Wilson | 1996 | Loop-erased walk | mean hitting time, $O(mn)$ |
| Kelner, Mądry | 2009 | Walk + Laplacian solvers | $\tilde O(m\sqrt{n})$ |
| Mądry, Straszak, Tarnawski | 2015 | Walk + Laplacian solvers | $\tilde O(m^{4/3})$ |
| Harvey, Xu | 2016 | Matrix (simpler) | $O(n^\omega)$ |
| Durfee, Kyng, Peebles, Rao, Sachdeva | 2017 | Determinant-preserving sparsification | $\tilde O(n^2)$ |
| Schild | 2018 | Walk + Laplacian solvers | $m^{1+o(1)}$ |

## Why care?

Beyond mazes, random spanning trees turn up in surprising places:

- **The travelling salesman problem.** Some of the best approximation algorithms for TSP start from a random spanning tree drawn from a carefully weighted distribution. [Asadpour, Goemans, Mądry, Oveis Gharan and Saberi](https://doi.org/10.1287/opre.2017.1603) used this for the asymmetric TSP, and [Karlin, Klein and Oveis Gharan (2020)](https://arxiv.org/abs/2007.01409) used it to make the first improvement on Christofides' 1976 bound for metric TSP.
- **Sparsification.** Effective resistance tells you how important an edge is. [Spielman and Srivastava](https://arxiv.org/abs/0803.0929) showed that sampling edges in proportion to it gives a sparse graph that behaves almost exactly like the original.
- **Expanders.** [Goyal, Rademacher and Vempala](https://arxiv.org/abs/0807.1496) used random spanning trees to build sparse, well-connected graphs.
- **Network reliability.** If every link fails independently, the chance a network stays connected is a polynomial whose coefficients count spanning subgraphs, and computing it builds on tree counting.
- **Fair districts.** Random spanning trees are the standard tool for drawing random electoral maps, which are used to test whether a real map was gerrymandered. This one gets [its own section](#drawing-districts-with-random-trees) below.
- **Physics.** Zoom out on a uniform spanning tree of a very fine grid and its branches stop looking like grid paths and become random fractal curves. [Schramm](https://arxiv.org/abs/math/9904022) invented a family of random curves, now called SLE, to describe such limits, and [Lawler, Schramm and Werner](https://arxiv.org/abs/math/0112234) proved that loop-erased random walks and the tree's outline converge to them. The limits are conformally invariant: bend the region with any angle-preserving map and the picture, in distribution, comes along unchanged. Werner's 2006 Fields Medal cited his part in developing SLE.

## Drawing districts with random trees

Every ten years, American states redraw their electoral districts, and the party in charge can draw them to its own advantage. Pack the other side's voters into a few districts they win by huge margins, spread the rest thin, and the same votes win you more seats. That is gerrymandering. The hard part is proving it. Any map has some partisan lean, so the question a court has to answer is: is this map's lean unusual compared with the other maps that could have been drawn under the same rules?

Answering that needs a baseline: a large random sample of legal maps, with districts that are connected, close to equal in population, and reasonably compact. There are far too many maps to list, so you sample. Then you run the actual votes through every sampled map, and see where the enacted map falls. If it gives one party more seats than 99.9% of the sample, it is hard to blame the geography.

Spanning trees are what makes the sampling work. Turn the state into a graph, with a vertex for each precinct and an edge between precincts that share a border. Now take any spanning tree of it and cut one edge. A tree with an edge cut falls into exactly two pieces, and each piece is connected. So cutting a random tree is a cheap way to split a region into two connected parts, and choosing which edge to cut controls how big each part is.

The **recombination** chain of [DeFord, Duchin and Solomon](https://arxiv.org/abs/1911.05725), called ReCom, repeats one move:

1. Pick two neighbouring districts and merge them.
2. Draw a uniform spanning tree of the merged region, with Wilson's algorithm.
3. Find the tree edges whose removal leaves two parts of nearly equal population, and cut one of them at random. If there are none, draw another tree.

Each step throws away the border between two districts and draws a new one, so the chain moves across the space of maps far faster than the older approach of moving one precinct at a time. It also favours compact districts for free. Merging and splitting by a uniform tree makes a split roughly likelier the more spanning trees its two halves have, and a compact blob has many more spanning trees than a long tentacle with the same number of cells. [Cannon, Duchin, Randall and Rule](https://arxiv.org/abs/2210.01401) made this exact. They proposed the *spanning tree distribution*, where a map's probability is proportional to the product of the numbers of spanning trees in its districts, which is Kirchhoff's determinant again, and a reversible version of ReCom that samples it. As they note, computational ensembles like these are now accepted as evidence in American courts.

<figure class="rst-figure">
  <div class="rst-districts" data-columns="16" data-rows="10" data-districts="4"></div>
  <figcaption>ReCom on a 16 × 10 grid. It starts from four vertical strips of 40 cells. Each step merges two neighbouring districts (shown brighter) and splits them again by cutting a random spanning tree; every district stays connected and between 38 and 42 cells. Watch the straight strips turn into blobs.</figcaption>
</figure>

In this toy every cell counts the same, so "equal population" just means equal size. Real precincts have different populations, so the balanced-cut check sums populations instead of counting cells, and real tools like [GerryChain](https://github.com/mggg/GerryChain) add constraints such as keeping counties whole. The split itself is all spanning tree:

```ts file=src/lib/spanning-trees/redistricting.ts region=split
```

```ts file=src/lib/spanning-trees/redistricting.ts region=recombination
```

## Extensions

- **Weighted graphs.** Give each edge a weight and ask for trees with probability proportional to the product of their weights. Everything above carries over: use the weighted Laplacian, and $\Pr[e \in T] = w_e \, R_{\text{eff}}(e)$ with conductances $w_e$. The TSP algorithms need exactly this.
- **Directed graphs.** The analogue of a spanning tree is an *arborescence*, a tree with every edge pointing towards a root. There is a directed matrix-tree theorem, and Wilson's algorithm works unchanged; see [Propp and Wilson (1998)](https://doi.org/10.1006/jagm.1997.0917).
- **Many edges at once.** The [transfer current theorem](https://doi.org/10.1214/aop/1176989121) of Burton and Pemantle says the uniform spanning tree is a *determinantal process*: the probability that any set of edges all appear is a determinant built from effective resistances. Edges repel each other: knowing one edge is in the tree makes the others slightly less likely.
- **Infinite graphs.** On the infinite grid $\mathbb{Z}^d$, the limit of uniform spanning trees is a single tree in dimensions up to 4 and splits into infinitely many trees from dimension 5 on ([Pemantle, 1991](https://arxiv.org/abs/math/0404043)).
- **Dynamic graphs.** If the graph changes, an edge added or removed, can you update a random tree without starting over? This was the question my thesis set out with. Harvey and Xu's use of Sherman–Morrison–Woodbury suggested a route, since the same identity had recently been used to [maintain reachability under changes](https://arxiv.org/abs/2004.12739) in dynamic complexity. Formulating it properly turned out to be subtle, and it remains open as far as I know.

> **TODO:** Check the claim that the dynamic version is still open, and add anything you tried.

## Code

All the code in this post is TypeScript, in [one small library](https://github.com/bhi5hmaraj/blog/tree/main/src/lib/spanning-trees) that both the text and the figures use. Each sampling algorithm is a strategy behind one interface, so the mazes can swap between them, and each takes its source of randomness as an argument, so tests can replay a run exactly:

```ts file=src/lib/spanning-trees/samplers.ts region=strategy
```

The Laplacian, the tree count and effective resistances:

```ts file=src/lib/spanning-trees/laplacian.ts region=laplacian
```

```ts file=src/lib/spanning-trees/laplacian.ts region=count
```

```ts file=src/lib/spanning-trees/laplacian.ts region=resistance
```

And Aldous–Broder, to go with Wilson's algorithm above:

```ts file=src/lib/spanning-trees/samplers.ts region=aldous-broder
```

A [test script](https://github.com/bhi5hmaraj/blog/blob/main/scripts/test-spanning-trees.ts) checks them against each other: tree counts match Cayley's formula and brute-force enumeration, both samplers hit every spanning tree of the house and of $K_4$ equally often over 60,000 samples, and every edge appears with frequency within 0.01 of its effective resistance.

## Further reading

- [My thesis](https://github.com/bhi5hmaraj/masters-thesis/blob/master/thesis/main.pdf), with the details of Harvey and Xu's algorithm.
- Russell Lyons and Yuval Peres, [*Probability on Trees and Networks*](https://rdlyons.pages.iu.edu/prbtree/), the definitive reference, free online.
- Peter Doyle and Laurie Snell, [*Random Walks and Electric Networks*](https://arxiv.org/abs/math/0001057), the gentlest introduction to the electrical side.
- Nisheeth Vishnoi, [*Lx = b*](https://theory.epfl.ch/vishnoi/Lxb-Web.pdf), on Laplacian solvers and the algorithms built on them.
- The [MGGG Redistricting Lab](https://mggg.org/)'s papers and tools, for the redistricting side.
- Mike Bostock, [Visualizing Algorithms](https://bost.ocks.org/mike/algorithms/), which has beautiful animations of maze generation, including Wilson's algorithm.

