---
title: "One maze out of 10⁴²: random spanning trees"
description: "An aimless random walk draws a perfectly fair maze, and a circuit of resistors knows the odds of every passage."
date: 2026-12-21
tags: [algorithms, theoretical-cs, graphs, ai-assisted]
draft: false
widgets: spanning-trees
---

In 2018, Pennsylvania's Supreme Court threw out the state's congressional map. It had given Republicans 13 of the 18 seats. The challengers' expert had a computer draw [1,000 other maps](https://www.brennancenter.org/sites/default/files/legal-work/LWV_v_PA_Expert_Report_JoweiChen_11.27.17.pdf) by the usual rules, without looking at how people vote. Not one of them gave Republicans 13.

It's a strong argument, but only if the random maps are drawn fairly. If the program quietly prefers some kinds of map, the comparison is rigged too. And there are far too many possible maps to list them all and pick.

Today's [leading methods](https://arxiv.org/abs/2210.01401) get around this with a trick: connect all the places in a region into a random network with no loops, then cut one link, and the region falls into two districts. A network like that is really a maze, with exactly one route between any two places. So before you can draw random maps this way, you need to answer a question that sounds like a toy: **how do you pick a maze fairly, so that every maze is equally likely?**

It's harder than it sounds. A 10 × 10 grid already has about $5.7 \times 10^{42}$ mazes. And the classic way to carve one, depth-first search, cheats: it strongly prefers long corridors.

<figure class="rst-figure" id="first-maze">
  <div class="rst-maze" data-sampler="wilson" data-columns="28" data-rows="16"></div>
  <figcaption>Switch the algorithm to compare. Depth-first search makes long corridors with about 11% dead ends. The three marked uniform make about 29% dead ends.</figcaption>
</figure>

The three algorithms marked uniform in that menu are exactly fair. The simplest sounds like it can't work: wander the grid at random, and keep the passage by which you first entered each cell. Stranger still, electricity knows the odds. Replace every possible passage with a resistor, and the resistance across each one is exactly the chance that a fair maze opens it.

I'll start with why that is, then show how the fair algorithms work, and end [back at the maps](#back-to-the-maps).

This grew out of my master's thesis at [Chennai Mathematical Institute](https://www.cmi.ac.in/), [Random Spanning Trees](https://github.com/bhi5hmaraj/masters-thesis) (2020), supervised by [Samir Datta](https://www.cmi.ac.in/~sdatta/).

## The problem: uniform spanning trees

In graph terms, a maze is a **spanning tree** of the grid: cells are vertices, passages are edges, and the tree connects every vertex with no cycles. Picking a fair one is this problem:

> **Uniform spanning tree.** Given a connected graph $G$ with $n$ vertices and $m$ edges, output each of its $\tau(G)$ spanning trees with probability $1 / \tau(G)$.

On a graph small enough to list every tree, you can see who is fair. Draw many trees with each algorithm and count how often each tree comes up:

<figure class="rst-figure">
  <div class="rst-distribution" data-graph="k4"></div>
  <figcaption>Each bar is one spanning tree, and its height is how often a sampler produced it. A fair sampler has every bar on the line. Depth-first search never makes the four stars. Kruskal's algorithm on a random order of edges, a tempting shortcut, makes them too often. Switch to the house to see both skew differently. The wobble in the uniform ones at the start is sampling noise, and shrinks as the samples pile up; the skew doesn't.</figcaption>
</figure>

The three uniform samplers work in very different ways, but their bars match and their mazes look alike, because they draw from the same distribution.

## Fact 1: A determinant counts the trees

The **Laplacian** of a graph is $L = D - A$: the degrees on the diagonal, and $-1$ for every edge.

> **Kirchhoff's matrix-tree theorem (1847).** Delete any one row of $L$ and the matching column. The determinant of what is left is $\tau(G)$.

<figure class="rst-figure">
  <div class="rst-graph" data-show="tree-count"></div>
  <figcaption>Click any edge, solid or dashed, to add or remove it. The "house" has determinant 11 and exactly 11 spanning trees. Add every dashed edge to get the complete graph on five vertices, with 5³ = 125.</figcaption>
</figure>

For the complete graph $K_n$ the theorem gives **Cayley's formula**: $n^{n-2}$ spanning trees.

## Fact 2: Resistance gives each edge's probability

Replace every edge with a $1\,\Omega$ resistor. The **effective resistance** $R_{\text{eff}}(u, v)$ is the voltage needed to push one amp from $u$ to $v$ through the whole network. The voltages $\mathbf{v}$ for injected currents $\mathbf{c}$ solve $L \mathbf{v} = \mathbf{c}$, with the same Laplacian.

> **Theorem (Kirchhoff).** For every edge $e = uv$ and a uniform spanning tree $T$, $\Pr[e \in T] = R_{\text{eff}}(u, v)$.

The intuition: if there are many other routes between $u$ and $v$, current has many paths besides $e$, so the resistance is low. A random tree also has many other ways to connect $u$ and $v$, so it rarely needs $e$. A bridge, an edge with no alternative, has resistance 1 and is in every tree.

In the house, edge 1–2 has three parallel routes: itself ($1\,\Omega$), over the roof ($2\,\Omega$) and around the square ($3\,\Omega$). In parallel that is $1 / (1 + \tfrac12 + \tfrac13) = 6/11$, and 6 of the 11 trees use it.

<figure class="rst-figure">
  <div class="rst-graph" data-show="edge-probabilities"></div>
  <figcaption>Each edge is labelled with its effective resistance, which is the fraction of spanning trees that contain it. Sample uniform trees and the frequencies settle on the same numbers.</figcaption>
</figure>

The resistances always sum to $n - 1$, because every spanning tree has $n - 1$ edges. That is **Foster's theorem**.

## Three ways to sample

### 1. Decide one edge at a time

Go through the edges in any order. Keep each edge with probability equal to its effective resistance in the *current* graph, and contract it; otherwise delete it. By the chain rule of probability, the result is exactly uniform.

The cost is in keeping the resistances up to date. Recomputing them at every step costs $O(mn^3)$. [Harvey and Xu (2016)](https://doi.org/10.1007/978-3-662-49529-2_39), which my thesis studied closely, get $O(n^\omega)$, the cost of multiplying two matrices, with four tricks:

- **Read four entries.** Deciding edge $uv$ needs only the entries of the inverse at $u$ and $v$, so the rest of the matrix can stay out of date.
- **Update lazily.** The Sherman–Morrison–Woodbury identity brings a block of the inverse up to date only when it is about to be read.
- **Divide and conquer.** Split the vertices in half, decide the edges inside each half, then the edges between the halves.
- **Contract by short circuit.** Give a kept edge infinite conductance instead of merging its ends, so the matrix never changes size.

Pick Harvey–Xu in the [first maze](#first-maze) to watch it settle the grid block by block. [My version](https://github.com/bhi5hmaraj/blog/blob/main/src/lib/spanning-trees/harvey-xu.ts) keeps this structure but updates one edge at a time, which is simpler to read and slower.

### 2. Walk at random

**Aldous–Broder** ([Broder, 1989](https://doi.org/10.1109/SFCS.1989.63516); [Aldous, 1990](https://doi.org/10.1137/0403039)):

1. Start a random walk anywhere.
2. Each time the walk enters a vertex for the *first* time, keep the edge it came in on.
3. Stop when every vertex has been visited.

<figure class="rst-figure">
  <div class="rst-maze" data-sampler="aldous-broder" data-columns="20" data-rows="12" data-speed="20"></div>
  <figcaption>Aldous–Broder. The walker carves a passage only when it steps into a new cell. Most of its time goes on finding the last few cells.</figcaption>
</figure>

It takes as long as the walk needs to visit every vertex, the **cover time**: $O(mn)$ in the worst case.

**Wilson** ([1996](https://doi.org/10.1145/237814.237880)):

1. Put one vertex, the root, in the tree.
2. Start a random walk from any vertex not in the tree.
3. Erase each loop the walk makes, as it makes it.
4. When the walk hits the tree, add its loop-erased path to the tree.
5. Repeat until every vertex is in the tree.

<figure class="rst-figure">
  <div class="rst-maze" data-sampler="wilson" data-columns="20" data-rows="12" data-speed="25"></div>
  <figcaption>Wilson. The highlighted path is the current loop-erased walk. The first walk takes a long time to find the root; later walks hit the tree quickly.</figcaption>
</figure>

It takes the **mean hitting time**, which is never more than the cover time and often much less. This is the algorithm to use in practice, and it is short, because remembering only the *last* exit from each vertex erases the loops for free:

```ts file=src/lib/spanning-trees/samplers.ts region=wilson
```

### 3. Combine both with fast solvers

Fast **Laplacian solvers** solve $L\mathbf{x} = \mathbf{b}$ in nearly linear time. The modern algorithms use them to skip the long stretches where the walk revisits vertices it already knows. They are much faster on paper, and sample a distribution very close to uniform instead of exactly uniform.

| Algorithm | Approach | Time |
| --- | --- | --- |
| [Guénoche (1983)](https://doi.org/10.1016/0196-6774(83)90022-6); [Kulkarni (1990)](https://doi.org/10.1016/0196-6774(90)90002-V) | One edge at a time | $O(mn^3)$ |
| Broder (1989); Aldous (1990) | Random walk | $O(mn)$ |
| Wilson (1996) | Loop-erased random walk | $O(mn)$, often much less |
| [Colbourn, Myrvold and Neufeld (1996)](https://doi.org/10.1006/jagm.1996.0014); Harvey and Xu (2016) | One edge at a time | $O(n^\omega)$ |
| [Kelner and Mądry (2009)](https://arxiv.org/abs/0908.1448) | Random walk with solvers | $\tilde O(m\sqrt{n})$ |
| [Schild (2018)](https://arxiv.org/abs/1711.06455) | Random walk with solvers | $m^{1+o(1)}$ |

## Back to the maps

Every electoral map leans towards some party. To show that one was rigged, you have to show that its lean is unusual among the legal maps that could have been drawn, as in Pennsylvania. That needs a large random sample of maps whose districts are connected and equal in population.

Spanning trees make the sampling work. Cut one edge of a spanning tree and it falls into exactly two connected pieces. So cutting a random tree splits a region into two connected districts, and choosing which edge to cut controls their sizes.

The **ReCom** chain of [DeFord, Duchin and Solomon](https://arxiv.org/abs/1911.05725) repeats one move:

1. Merge two neighbouring districts.
2. Draw a uniform spanning tree of the merged region.
3. Cut a tree edge that leaves two parts of nearly equal population.

<figure class="rst-figure">
  <div class="rst-districts" data-columns="16" data-rows="10" data-districts="4"></div>
  <figcaption>ReCom on a grid, starting from four strips of 40 cells. Each step redraws the border between two districts (shown brighter). Every district stays connected and between 38 and 42 cells.</figcaption>
</figure>

The strips turn into blobs because a compact district has many more spanning trees than a stretched one, so the chain favours it. [Cannon, Duchin, Randall and Rule](https://arxiv.org/abs/2210.01401) made this exact, and count at least 11 states where samples like these have been used in court since 2020. [GerryChain](https://github.com/mggg/GerryChain) is the tool used on real maps.

## Other uses

- **Travelling salesman.** Weighted random spanning trees are the starting point of the best approximation algorithms, including the [first improvement](https://arxiv.org/abs/2007.01409) on Christofides' 1976 bound.
- **Sparsification.** Sampling edges in proportion to effective resistance gives a sparse graph that behaves almost exactly like the original ([Spielman and Srivastava](https://arxiv.org/abs/0803.0929)).
- **Physics.** On a very fine grid, the branches of a uniform spanning tree become random fractal curves, which [Lawler, Schramm and Werner](https://arxiv.org/abs/math/0112234) proved are conformally invariant.

## An open question: graphs that change

If an edge is added or removed, can you update a random tree without starting over? This was the question my thesis set out with. The Sherman–Morrison–Woodbury identity that Harvey and Xu use had recently been used to [maintain reachability under changes](https://arxiv.org/abs/2004.12739), which suggested a route. Formulating the problem properly turned out to be subtle, and it remains open as far as I know.

## Takeaways

- **Counting:** a determinant of the Laplacian counts the spanning trees.
- **Probability:** an edge's effective resistance is its chance of being in a uniform tree.
- **Sampling:** a loop-erased random walk draws a uniform tree, and it is the algorithm to use in practice.

## Code and further reading

Every figure and the code above run on [one small TypeScript library](https://github.com/bhi5hmaraj/blog/tree/main/src/lib/spanning-trees). A [test script](https://github.com/bhi5hmaraj/blog/blob/main/scripts/test-spanning-trees.ts) checks the samplers against each other and against the two facts.

- [My thesis](https://github.com/bhi5hmaraj/masters-thesis/blob/master/thesis/main.pdf): the details of Harvey and Xu's algorithm.
- Lyons and Peres, [*Probability on Trees and Networks*](https://rdlyons.pages.iu.edu/prbtree/): the definitive reference, with the proofs for both random walk algorithms.
- Doyle and Snell, [*Random Walks and Electric Networks*](https://arxiv.org/abs/math/0001057): the gentlest introduction to the electrical side.
- Bostock, [Visualizing Algorithms](https://bost.ocks.org/mike/algorithms/): animations of maze generation, including Wilson's algorithm.
