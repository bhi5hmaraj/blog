---
title: Simulacra
description: "Games that put you inside a crisis, so you learn how systems fail by making the calls yourself."
date: 2026-02-19
tags: [ai-safety, simulation, games]
cover: /media/simulacra/v1-round.jpg
draft: false
---

<p class="project-links"><strong>Try it:</strong> <a href="https://simulacra-v2-production.up.railway.app/">Simulacra v2</a> · <a href="https://simulacra.cc">v1 at simulacra.cc</a> · <strong>Code:</strong> private repo</p>

## What it does

Simulacra is a crisis game. You take one seat, such as the health minister in a pandemic, and bots play the other seats. Each round, every seat plays one card at the same moment, and the reports you see run late. At the end the fog lifts: you see what really happened and how your plan scored.

## See it

<div class="project-shots wide">
  <figure>
    <img src="/media/simulacra/round.jpg" alt="A round of the Wave crisis: an isometric town, the governor's curfew and the health minister's beds, with case reports two weeks late" loading="lazy">
    <figcaption>A round: the governor sets a curfew, you add beds, and the reports show day 1 on day 15.</figcaption>
  </figure>
  <figure>
    <img src="/media/simulacra/end.jpg" alt="The end screen: minus 66 points, worse than nothing, with a chart of reported against real values" loading="lazy">
    <figcaption>The end: your score, the bots' plans, and what the reports showed against what happened.</figcaption>
  </figure>
</div>

## Features

- **One seat**: you pick a seat, and bots play the others with strong plans.
- **Late reports**: the numbers you see arrive late, as they do in a real crisis. The true values appear at the end.
- **Fair scores**: the same moves always give the same result. Doing nothing scores 0, and the best plan for that world scores 100.
- **Replays**: you can replay the same world, try a new one or take a different seat.

Two crises are playable:

- **Wave**: a first pandemic wave over twelve weeks. The governor, the health minister and the finance minister share one treasury, and case reports run two weeks behind.
- **Smog**: Delhi's smog season over thirty days. Delhi, Punjab and the Centre each hold a seat, and satellites count only the fires they see.

## Why I'm building it

Most people meet the risks of advanced AI as essays and forecasts. Those take effort to read, and they are easy to argue past. Simulacra tries to lower that barrier: put a person in a seat, let them make the calls, and let them watch what follows. If the rules are sound, a few rounds can show what a long argument cannot, and more people come away aware of what developments in AI could do to the world.

That needs a balance between a simulation and a game. With too much simulation people get bored; with too little the game teaches nothing true. The goal is to convey real concepts without boring anyone.

<figure class="pipeline quadrant"><div class="pipeline-scroll"><svg viewBox="0 0 700 430" role="img" aria-labelledby="quad-title"><title id="quad-title">Games and simulations on two axes, how much like a game and how much like a simulation. Simulacra v1 sits low on both, and heads toward more simulation for policy makers and toward the middle of both for a general audience</title><defs><marker id="qh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="pm" d="M0,0 L10,5 L0,10 z"/></marker></defs><path class="pa" d="M70,20 V380 H680"/><path class="pa" d="M375,30 V380 M70,200 H680" stroke-dasharray="2 4"/><text class="ps" x="375" y="410">More like a game →</text><text class="ps" x="0" y="0" transform="translate(40,200) rotate(-90)">More like a simulation →</text><ellipse class="pbox" cx="150" cy="62" rx="72" ry="26"/><text class="ps" x="150" y="66.5">Flight simulator</text><ellipse class="pbox" cx="520" cy="55" rx="92" ry="30"/><text class="ps" x="520" y="59.5">EU4, Victoria 3</text><ellipse class="pbox" cx="605" cy="128" rx="72" ry="26"/><text class="ps" x="605" y="132.5">Civ, Age of Empires</text><ellipse class="pbox" cx="575" cy="330" rx="82" ry="26"/><text class="ps" x="575" y="334.5">Tic-tac-toe, Tetris</text><ellipse class="pbox" cx="295" cy="345" rx="82" ry="26"/><text class="ps" x="295" y="349.5">Rock paper scissors</text><ellipse class="pfocus" cx="165" cy="270" rx="78" ry="32"/><text class="pt" x="165" y="266.5">Simulacra v1</text><text class="pt" x="165" y="282.5">Dec 2025</text><ellipse class="pfocus" cx="300" cy="112" rx="78" ry="32" stroke-dasharray="5 4"/><text class="pt" x="300" y="108.5">Simulacra for</text><text class="pt" x="300" y="124.5">policy makers</text><ellipse class="pfocus" cx="455" cy="172" rx="80" ry="32" stroke-dasharray="5 4"/><text class="pt" x="455" y="168.5">Simulacra for a</text><text class="pt" x="455" y="184.5">general audience</text><path class="pa" d="M190,239 L270,147" marker-end="url(#qh)"/><path class="pa" d="M238,256 L378,190" marker-end="url(#qh)"/></svg></div><figcaption>Where Simulacra started and where it is heading. A flight simulator is faithful but asks a lot of the player; tic-tac-toe is fun and models nothing. Grand strategy games show that one game can be both.</figcaption></figure>

The larger goal is a **meta game engine**: a tool for building these simulations, not one game. Writing a crisis down as rules forces you to say exactly what you believe: what drives what, how fast, and who can see it. That clarifies our own thinking. A finished sim can then be handed to someone else as an argument they can play. They can change a move or an assumption and see whether the conclusion still holds, so the sim becomes a way to communicate and to persuade, and a disagreement turns into a specific question about the rules.

The engine is planned as two games joined by a meta layer:

- **The architect's game**: an expert brings source documents, such as papers and notes, and shapes the rules.
- **The player's game**: players take seats, and the engine steps the world by those rules.
- **The meta layer**: an LLM drafts a first set of rules from the documents. During play it flags moments the rules did not expect and proposes changes, which the architect approves or tunes. The rules get better with each game.

<figure class="pipeline meta"><div class="pipeline-scroll"><svg viewBox="0 0 760 500" role="img" aria-labelledby="meta-title"><title id="meta-title">The meta game engine. In the player's game, a player decides through the game UI, which sends actions to the sim engine and shows its state. In the architect's game, a game master and source documents feed the architect mode. In the meta layer, an LLM meta-engine compiles a first set of rules into the model state, which the sim engine loads. The sim engine sends novelty signals to the meta-engine, which proposes updates to the architect; the architect sends design intent back and evolves the rules.</title><defs><marker id="hm" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="pm" d="M0,0 L10,5 L0,10 z"/></marker></defs><rect class="pzone" x="240" y="318" width="360" height="172" rx="10"/><text class="ph" x="256" y="338">META LAYER</text><rect class="pgroup" x="20" y="20" width="240" height="282" rx="10"/><text class="ph" x="36" y="40">GAME 2 · THE PLAYER</text><rect class="pgroup" x="470" y="20" width="270" height="240" rx="10"/><text class="ph" x="486" y="40">GAME 1 · THE ARCHITECT</text><ellipse class="pbox" cx="140" cy="85" rx="58" ry="22"/><text class="pt" x="140" y="90">Player</text><rect class="pbox" x="70.0" y="150.0" width="140" height="40" rx="8"/><text class="pt" x="140" y="175">Gameplay UI</text><rect class="pbox" x="65.0" y="237.0" width="150" height="46" rx="8"/><text class="pt" x="140" y="257">Sim engine</text><text class="ps" x="140" y="274">the rules core</text><ellipse class="pbox" cx="555" cy="100" rx="68" ry="27"/><text class="pt" x="555" y="97">Game master</text><text class="ps" x="555" y="114">policy expert</text><path class="pbox" d="M630,77 H718 L730,89 V123 H630 Z"/><text class="pt" x="680" y="97">Source docs</text><text class="ps" x="680" y="114">papers, notes</text><rect class="pbox" x="525.0" y="187.0" width="160" height="46" rx="8"/><text class="pt" x="605" y="207">Architect mode</text><text class="ps" x="605" y="224">design interface</text><path class="pfocus" d="M300,378 L326,350 H514 L540,378 L514,406 H326 Z"/><text class="pt" x="420" y="375">Meta-engine (LLM)</text><text class="ps" x="420" y="392">evolves the rules</text><path class="pbox" d="M320,442 V470 A100,9 0 0 0 520,470 V442"/><ellipse class="pbox" cx="420" cy="442" rx="100" ry="9"/><text class="pt" x="420" y="465">Model state θ</text><path class="pa" d="M140,107 V146" marker-end="url(#hm)"/><text class="pl" x="148" y="131" text-anchor="start">decides</text><path class="pa" d="M125,190 V233" marker-end="url(#hm)"/><text class="pl" x="118" y="216" text-anchor="end">action u</text><path class="pa" d="M155,237 V194" marker-end="url(#hm)"/><text class="pl" x="162" y="216" text-anchor="start">state x</text><path class="pa" d="M150,283 C150,345 230,378 296,378" marker-end="url(#hm)"/><text class="pl" x="172" y="320" text-anchor="start">novelty signal</text><path class="pa" d="M320,455 C200,455 115,390 115,287" marker-end="url(#hm)"/><text class="pl" x="60" y="410" text-anchor="start">loads rules θ</text><path class="pa" d="M420,406 V429" marker-end="url(#hm)"/><text class="pl" x="428" y="422" text-anchor="start">compiles θ₀</text><path class="pa" d="M500,350 L583,237" marker-end="url(#hm)"/><text class="pl" x="536" y="290" text-anchor="end">proposed Δθ</text><path class="pa" d="M618,233 L530,350" marker-end="url(#hm)"/><text class="pl" x="584" y="304" text-anchor="start">design intent</text><path class="pa" d="M575,126 L595,183" marker-end="url(#hm)"/><text class="pl" x="578" y="160" text-anchor="end">approves, tunes</text><path class="pa" d="M670,123 L635,183" marker-end="url(#hm)"/><text class="pl" x="662" y="160" text-anchor="start">ingests</text><path class="pa" d="M665,233 C665,420 610,455 524,455" marker-end="url(#hm)"/><text class="pl" x="672" y="400" text-anchor="start">evolves rules</text></svg></div><figcaption>The meta game engine. The player's game runs on the current rules θ. The architect's game changes them: an expert, helped by the meta-engine, turns source documents and surprises from play into rule changes. v2 has the rules core; the architect's game and the meta layer are designed, not built.</figcaption></figure>

## The name

Jean Baudrillard used *simulacra* for copies without an original: images that stop pointing at anything real and become a reality of their own. AI research gave the word a second sense. In Janus's [Simulators](https://www.lesswrong.com/posts/vJFdjigzmcXMhNTsx/simulators), a language model is a simulator, and the characters it plays are its simulacra. The project borrows the word but turns Baudrillard around. He saw simulation as a trap; here it is a rehearsal, where you practise a crisis before it happens and see how systems fail. In the terms of the [simulacrum levels](https://www.lesswrong.com/posts/KnQpzYRR4ogPNtzem/a-crisper-explanation-of-simulacrum-levels), it aims at level 1: what would actually happen, not what sounds right.

## Inspirations

Grand strategy games such as *Europa Universalis IV* and *Victoria 3* are the model for where this goes. Their world runs on its own clock: you pause, act and let it run on, and history comes out of many small systems rather than a script. A Simulacra game today is a fixed number of rounds. That is a stopgap: the aim is a world that keeps running, where you can step in at any moment.

The work of **Chris Crawford** was a huge inspiration. His *Balance of Power* (1985) made the Cold War a game you win by keeping the world out of nuclear war, and his writing on game design and interactive storytelling treats a game as a way to say something about how the world works.

## Design: AI 2027 as a hybrid automaton

A future like [AI 2027](https://ai-2027.com) does not move smoothly. It runs for a while under one set of rules, then a line is crossed and the rules change: once AI automates AI research, progress speeds up; once a lab is caught cutting corners, trust drops at once. A smooth model blurs these breaks, and a pure state machine loses the quantities that build up between them. A **hybrid automaton** keeps both. It has a few discrete *modes*, each with its own continuous dynamics, and *guards* that switch the world from one mode to the next.

Simulacra's rules core is a discrete-time hybrid automaton, and every crisis file describes one:

| Part | In the automaton | In a crisis file | AI 2027 example |
|---|---|---|---|
| State | Continuous variables | Stocks | Capability, alignment, trust, risk |
| Mode | Discrete state | Regime | Race, Slowdown, Pause |
| Dynamics | A difference equation per mode | Flows and the regime's modifiers | Capability grows twice as fast once research is automated |
| Guard | Condition that switches modes | A regime's entry line | Capability above 0.7 |
| Reset | Jump on entering a mode | `on_enter` | Trust falls 30% after a major incident |
| Input | Player actions | Cards | Race, put safety first, pause |
| Observation | What a player sees | Sensors | Evals report risk two quarters late |

Each tick runs in a fixed order: flows update the stocks, then guards are checked, then resets apply. At most one mode change happens per tick, so the world can never flip back and forth forever inside one moment.

$$
x_{k+1} = r_{q \to q'}\big(f_q(x_k, u_k)\big)
$$

Here $f_q$ steps the stocks $x$ under the current mode $q$ and the players' moves $u$, $q'$ is the first mode whose guard holds, and $r$ is that mode's reset. If no guard holds, the mode stays and nothing jumps.

The whole pipeline, from a scenario to a game:

<figure class="pipeline"><div class="pipeline-scroll"><svg viewBox="0 0 760 550" role="img" aria-labelledby="pipeline-title"><title id="pipeline-title">Simulacra pipeline: a scenario becomes a crisis file, the loader checks it, the rules core steps it as a hybrid automaton, the lab finds bot plans, and in play the API replays each game log through the core</title><defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="pm" d="M0,0 L10,5 L0,10 z"/></marker></defs><text class="ph" x="20" y="24">1 · BUILD A CRISIS</text><rect class="pbox" x="20" y="40" width="200" height="72" rx="8"/><text class="pt" x="120.0" y="63.0">Scenario</text><text class="ps" x="120.0" y="80.0">AI 2027, research,</text><text class="ps" x="120.0" y="97.0">real past episodes</text><rect class="pbox" x="280" y="40" width="200" height="72" rx="8"/><text class="pt" x="380.0" y="63.0">Crisis file</text><text class="ps" x="380.0" y="80.0">stocks · flows · regimes</text><text class="ps" x="380.0" y="97.0">sensors · roles · cards</text><rect class="pbox" x="540" y="40" width="200" height="72" rx="8"/><text class="pt" x="640.0" y="63.0">Loader</text><text class="ps" x="640.0" y="80.0">checks every name,</text><text class="ps" x="640.0" y="97.0">fills in skeletons</text><path class="pa" d="M220,76 H276" marker-end="url(#ah)"/><path class="pa" d="M480,76 H536" marker-end="url(#ah)"/><path class="pa" d="M600,112 V140 H450 V166" marker-end="url(#ah)"/><rect class="pcore" x="20" y="170" width="540" height="150" rx="10"/><text class="pt" x="290" y="196">Rules core: a discrete-time hybrid automaton</text><rect class="pinner" x="50" y="212" width="140" height="56" rx="8"/><text class="pt" x="120.0" y="235.5">Flows</text><text class="ps" x="120.0" y="252.5">stocks move</text><rect class="pinner" x="220" y="212" width="140" height="56" rx="8"/><text class="pt" x="290.0" y="235.5">Guards</text><text class="ps" x="290.0" y="252.5">lines switch the mode</text><rect class="pinner" x="390" y="212" width="140" height="56" rx="8"/><text class="pt" x="460.0" y="235.5">Resets</text><text class="ps" x="460.0" y="252.5">jumps on entry</text><path class="pa" d="M190,240 H216" marker-end="url(#ah)"/><path class="pa" d="M360,240 H386" marker-end="url(#ah)"/><path class="pa" d="M460,268 V292 H120 V272" marker-end="url(#ah)"/><text class="pl" x="290" y="309" text-anchor="middle">next tick · every change goes in a ledger</text><rect class="pbox" x="590" y="150" width="150" height="190" rx="8"/><text class="pt" x="665" y="172">Lab</text><rect class="pinner" x="606" y="184" width="118" height="28" rx="6"/><text class="ps" x="665" y="202.5">plan search</text><rect class="pinner" x="606" y="222" width="118" height="28" rx="6"/><text class="ps" x="665" y="240.5">tuning</text><rect class="pinner" x="606" y="260" width="118" height="28" rx="6"/><text class="ps" x="665" y="278.5">RL training</text><rect class="pinner" x="606" y="298" width="118" height="28" rx="6"/><text class="ps" x="665" y="316.5">reports</text><path class="pa" d="M560,245 H586" marker-end="url(#ah)" marker-start="url(#ah)"/><text class="ph" x="20" y="362">2 · PLAY A GAME</text><path class="pa" d="M680,340 V371" marker-end="url(#ah)"/><text class="pl" x="688" y="362" text-anchor="start">best plans</text><rect class="pbox" x="20" y="376" width="150" height="72" rx="8"/><text class="pt" x="95.0" y="407.5">Player</text><text class="ps" x="95.0" y="424.5">takes one seat</text><rect class="pbox" x="210" y="376" width="160" height="72" rx="8"/><text class="pt" x="290.0" y="399.0">Web app</text><text class="ps" x="290.0" y="416.0">cards, late reports,</text><text class="ps" x="290.0" y="433.0">the verdict</text><rect class="pbox" x="410" y="376" width="170" height="72" rx="8"/><text class="pt" x="495.0" y="399.0">Matrix API</text><text class="ps" x="495.0" y="416.0">replays the game</text><text class="ps" x="495.0" y="433.0">log on every call</text><rect class="pbox" x="620" y="376" width="120" height="72" rx="8"/><text class="pt" x="680.0" y="399.0">Bots</text><text class="ps" x="680.0" y="416.0">fill the</text><text class="ps" x="680.0" y="433.0">other seats</text><path class="pa" d="M170,412 H206" marker-end="url(#ah)" marker-start="url(#ah)"/><path class="pa" d="M370,412 H406" marker-end="url(#ah)" marker-start="url(#ah)"/><path class="pa" d="M620,412 H584" marker-end="url(#ah)"/><path class="pa" d="M470,376 V324" marker-end="url(#ah)" marker-start="url(#ah)"/><text class="pl" x="478" y="352" text-anchor="start">step · view</text><rect class="pbox" x="210" y="478" width="370" height="56" rx="8" stroke-dasharray="5 4"/><text class="pt" x="395.0" y="501.5">LLM narrator (next)</text><text class="ps" x="395.0" y="518.5">reads one seat's view and tells the story; sets no number</text><path class="pa" d="M495,448 V474" marker-end="url(#ah)" stroke-dasharray="5 4"/><path class="pa" d="M290,478 V452" marker-end="url(#ah)" stroke-dasharray="5 4"/></svg></div><figcaption>From scenario to game. A crisis file holds the whole crisis, and the rules core is the only code that changes a number. The lab finds the bots' plans offline. In play, the API replays the game log through the core and shows each seat only what its sensors report.</figcaption></figure>

The AI 2027 draft has eight modes. Two of them, Catastrophe and Aligned AGI, end the game:

| Mode | What changes |
|---|---|
| Baseline | Labs grow capability at a moderate pace |
| Race | Capability grows fast, safety work starves, trust falls |
| Slowdown | Labs coordinate, and alignment catches up |
| Regulation window | Rules are being written; they can hold or leak |
| Misalignment evidence | Concrete failures pile up |
| Pause | Capability work nearly stops |
| Catastrophe | Control is lost |
| Aligned AGI | Alignment is solved before deployment |

<figure class="pipeline automaton"><div class="pipeline-scroll"><svg viewBox="0 0 780 455" role="img" aria-labelledby="ha-title"><title id="ha-title">The AI 2027 draft as a hybrid automaton: eight modes joined by guarded transitions. Baseline leads to Race or Slowdown. Race leads to Regulation window, Misalignment evidence, Catastrophe or Aligned AGI. Slowdown and Regulation window lead to each other, and Slowdown can fall back to Race. Misalignment evidence leads to Pause or Catastrophe. Pause leads to Slowdown, Race or Aligned AGI.</title><defs><marker id="ha" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="pm" d="M0,0 L10,5 L0,10 z"/></marker></defs><rect class="pbox" x="22.0" y="57.0" width="126" height="46" rx="8"/><text class="pt" x="85" y="85">Baseline</text><rect class="pbox" x="222.0" y="57.0" width="126" height="46" rx="8"/><text class="pt" x="285" y="85">Race</text><rect class="pbox" x="427.0" y="57.0" width="126" height="46" rx="8"/><text class="pt" x="490" y="77">Misalignment</text><text class="pt" x="490" y="94">evidence</text><rect class="pfocus" x="617.0" y="57.0" width="126" height="46" rx="8"/><text class="pt" x="680" y="85">Catastrophe</text><rect class="pbox" x="107.0" y="212.0" width="126" height="46" rx="8"/><text class="pt" x="170" y="232">Regulation</text><text class="pt" x="170" y="249">window</text><rect class="pbox" x="222.0" y="367.0" width="126" height="46" rx="8"/><text class="pt" x="285" y="395">Slowdown</text><rect class="pbox" x="427.0" y="367.0" width="126" height="46" rx="8"/><text class="pt" x="490" y="395">Pause</text><rect class="pfocus" x="617.0" y="367.0" width="126" height="46" rx="8"/><text class="pt" x="680" y="395">Aligned AGI</text><text class="pl" x="85" y="50" text-anchor="middle">start</text><path class="pa" d="M148,80 H218" marker-end="url(#ha)"/><text class="pl" x="183" y="73" text-anchor="middle">rival deploys</text><path class="pa" d="M85,103 V390 H218" marker-end="url(#ha)"/><text class="pl" x="95" y="382" text-anchor="start">treaty signed</text><path class="pa" d="M348,80 H423" marker-end="url(#ha)"/><text class="pl" x="386" y="73" text-anchor="middle">3 failures</text><path class="pa" d="M300,57 V36 H680 V53" marker-end="url(#ha)"/><text class="pl" x="490" y="30" text-anchor="middle">deploys despite warnings</text><path class="pa" d="M270,57 V10 H762 V390 H747" marker-end="url(#ha)"/><text class="pl" x="771" y="235" text-anchor="middle" transform="rotate(90 771 235)">alignment solved</text><path class="pa" d="M255,103 L172,208" marker-end="url(#ha)"/><text class="pl" x="203" y="150" text-anchor="end">incident</text><path class="pa" d="M190,212 L273,107" marker-end="url(#ha)"/><text class="pl" x="240" y="168" text-anchor="start">rules leak</text><path class="pa" d="M190,258 L273,363" marker-end="url(#ha)"/><text class="pl" x="238" y="305" text-anchor="start">rules hold</text><path class="pa" d="M255,367 L172,262" marker-end="url(#ha)"/><text class="pl" x="203" y="320" text-anchor="end">8 quarters</text><path class="pa" d="M305,367 V107" marker-end="url(#ha)"/><text class="pl" x="312" y="245" text-anchor="start">defection</text><path class="pa" d="M285,413 V440 H680 V417" marker-end="url(#ha)"/><text class="pl" x="480" y="434" text-anchor="middle">alignment solved</text><path class="pa" d="M553,80 H613" marker-end="url(#ha)"/><text class="pl" x="585" y="73" text-anchor="middle">ignored</text><path class="pa" d="M490,103 V363" marker-end="url(#ha)"/><text class="pl" x="498" y="240" text-anchor="start">evidence convinces</text><path class="pa" d="M440,367 L322,107" marker-end="url(#ha)"/><text class="pl" x="404" y="262" text-anchor="start">someone defects</text><path class="pa" d="M427,390 H352" marker-end="url(#ha)"/><text class="pl" x="390" y="383" text-anchor="middle">pause works</text><path class="pa" d="M553,390 H613" marker-end="url(#ha)"/><text class="pl" x="585" y="383" text-anchor="middle">solved</text></svg></div><figcaption>The AI 2027 draft as a hybrid automaton. Each box is a mode with its own flows, and each arrow is a guard on the stocks; crossing one can apply a reset. A game starts in Baseline, and Catastrophe and Aligned AGI end it.</figcaption></figure>

Guards read the stocks, and some need a condition to hold for several rounds. A few in detail:

- **Baseline → Race**: capability passes a threshold and a competitor deploys. Trust takes a 10% hit.
- **Race → Misalignment evidence**: three concrete failures pile up.
- **Misalignment evidence → Pause**: the evidence convinces, and coordination is possible.
- **Misalignment evidence → Catastrophe**: the evidence is ignored, or it comes too late.
- **Pause → Race**: someone defects.

## Walkthrough: running an AI 2027 crisis today

v2 does not ship an AI 2027 game yet. What runs today is a small slice of it, an AI race between two labs, and it runs in the lab rather than in the web app. These are the steps, with numbers from a run on 9 December 2026. Every number in the file is a placeholder, so the run tests the pipeline and forecasts nothing.

**1. Cut a slice of the scenario.** A first file cannot hold all of AI 2027. The slice keeps its engine: two labs race for eight quarters, automating AI research speeds progress up, and risk builds wherever capability outruns alignment. China, chips and the public wait for the full mode graph.

**2. Write the slice as a crisis file.**

| Part | AI race |
|---|---|
| Stocks | Each lab's capability and alignment, and one shared risk |
| Flows | Progress for each lab, safety work, and risk, which grows fastest near the top of the capability curve |
| Regimes and guards | *Automation*: a lab's capability passes 0.7, and its progress doubles. *Incident*: risk passes 0.6, and the game ends |
| Sensors | Each lab sees risk two quarters late, because evals lag the truth |
| Cards | Race, put safety first, or pause once |
| Objectives | Own capability +10, the rival's −10, an incident −30 |
| Drawn per world | Takeoff speed, so a plan that is safe in a slow world can fail in a fast one |

**3. Load and check it.** The loader checks every name in the file. The tests then run it on the same core as Wave and Smog, with no change to the code.

**4. Play it with nobody acting.** This sets the baseline that scores 0. Over 200 worlds, both labs usually reach automation in round 3, and the incident ends the game in 153 worlds, most often in round 7.

**5. Let the labs search for their best plans.** Each lab in turn switches to its best reply to the other's plan. Every candidate plays the same 200 worlds, so luck never decides between two plans. After two sweeps neither lab can do better:

| Lineup | Lab A | Lab B | Incidents in 200 worlds |
|---|---|---|---|
| Nobody acts | No cards | No cards | 153 |
| Best plans | Safety first for 2 quarters, then race | Safety first for 1 quarter, then race | 0 |

In this toy, a little safety work early keeps risk under the line, and racing pays after that. Both labs still reach automation, some a quarter later.

**6. Turn it into a game.** The best plans become the bots, the web app lists the file, and a player takes one lab's seat, as in Wave and Smog. This step is not done for the AI race yet.

**7. Grow it into AI 2027.** The two regimes give way to the eight-mode draft above, and the US, China and the public join as seats.

## What changed from v1

v1 used an LLM as the game master. It wrote the crisis, played five opponents and decided what every choice did. That made every game different, but it also made games impossible to compare: the same moves could give different results, so "what if I had done X?" had no answer. v2 decides outcomes by fixed rules, so a score means something and a plan can be checked against the best one.

## Status

v2 is live for solo play, with games of a fixed number of rounds for now. simulacra.cc still serves v1 until v2 passes a playtest. The AI race runs in the lab on the same core as Wave and Smog, and the full AI 2027 mode graph is still a draft.

Next:

- **A world that keeps running**: no fixed last round. You pause, act and let the world run on, as in grand strategy.
- **A playable AI race**: bots from the plan search, and a lab's seat in the web app.
- **AI 2027**: the eight-mode graph, with the US, China and the public as seats.
- **[AI 2040](https://ai-2040.com/)**: model the AI Futures Project's scenario for 2026 to 2040. Its 2029 choice between five plans, from Verified Slowdown to Race to ASI, maps onto a branch between modes.
- **An LLM narrator** and **multiplayer**.
