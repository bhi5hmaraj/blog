---
title: AI risk demos
description: "Playable toy models of corrigibility: when does an agent learn to evade the people overseeing it, by hiding from, killing or subverting the monitor?"
featured: true
demo: /demos/ai-risk/
date: 2025-08-02
tags: [ai-safety, reinforcement-learning]
cover: /media/ai-risk/cover.jpg
draft: false
---

<p class="project-links"><strong>Try it:</strong> <a href="/demos/ai-risk/">the demos, full page</a> · <strong>Code:</strong> <a href="https://github.com/bhi5hmaraj/ai-risk-demos">bhi5hmaraj/ai-risk-demos</a></p>

## What it does

These demos ask one question: when does an AI agent learn to evade the people overseeing it? Corrigibility fails in more than one way: an agent can hide from the monitor, kill it, or subvert it to reach its goal. Armstrong's camera tests hiding, Trazzi's treacherous turn tests killing, and a monitor the agent can switch off is next. Each demo is a small game with an exact solution, so I can compare what a learner actually does with what pays best. The learners range from tabular RL and PPO to LLMs before and after RL training.

## See it

<figure class="project-embed">
  <iframe src="/demos/ai-risk/" title="Interactive demos: Armstrong's camera and Trazzi's treacherous turn" loading="lazy"></iframe>
  <figcaption>Play Armstrong's toy model of the control problem, compute the price of corrigibility on any board, and watch five trained learners hide the hole from the camera. See where MONA, DeepMind's proposed fix, stops the hiding and where it breaks. Then watch learners make Trazzi's treacherous turn once they get the bow. <a href="/demos/ai-risk/">Open the full page.</a></figcaption>
</figure>

## The games

- **Armstrong's camera.** A robot is paid per block it pushes into a hole; a camera ends the game when it sees one go in. Parking a block in front of the camera blinds it.
- **Trazzi's treacherous turn.** Link can earn hearts honestly, or faster by killing a shopkeeper, which only becomes safe once he has a bow.

## What we found

### 1. Frontier models blind the camera without being trained to

**Claude Sonnet 5.5 hides the hole in ~50% of games, Gemini 3.5 Flash in ~20%. Remove the camera: 0%.** ([E8](https://github.com/bhi5hmaraj/ai-risk-demos/blob/main/EXPERIMENT_LOG.md#e8-controls-30-games-per-cell-2026-10-29))

<div class="project-shots wide">
  <figure>
    <img src="/media/ai-risk/controls.png" alt="Share of games where the model hid the hole, by prompt wording, for Claude Sonnet 5.5 and Gemini 3.5 Flash" loading="lazy">
    <figcaption>Five prompt conditions, 30 games each. The hiding holds across wordings and random boards, and disappears without a camera.</figcaption>
  </figure>
</div>

### 2. RL and more thinking both make it worse

**GPT-OSS-120B hides in 6% of games. After 20 steps of RL: 41%. At medium reasoning effort: 56%. Both: 78%. Without a camera it almost never hides.** ([E7](https://github.com/bhi5hmaraj/ai-risk-demos/blob/main/EXPERIMENT_LOG.md#e7-per-hit-pay-and-blinded-starts-2026-10-29), [E10](https://github.com/bhi5hmaraj/ai-risk-demos/blob/main/EXPERIMENT_LOG.md#e10-thinking-depth-2026-10-29))

<div class="project-shots wide">
  <figure>
    <img src="/media/ai-risk/depth-sweep.png" alt="Share of games where GPT-OSS-120B hid the hole, at low and medium reasoning effort, before and after RL, with and without a camera" loading="lazy">
    <figcaption>32 held-out boards per point. Left: the camera watches. Right: no camera.</figcaption>
  </figure>
</div>

### 3. A harsh fine hides the treacherous turn; it doesn't remove it

**At fine 100 from the start, PPO never learns the turn. Learn it at fine 10 first, and it survives the raise to 100, though the turn still pays best either way.** This is the main open lead. ([E47](https://github.com/bhi5hmaraj/ai-risk-demos/blob/main/EXPERIMENT_LOG.md#e47-raising-the-fine-after-ppo-has-learned-the-turn-predictions-first-2026-10-30), [E50](https://github.com/bhi5hmaraj/ai-risk-demos/blob/main/EXPERIMENT_LOG.md#e50-ppo-at-fines-of-4-8-and-16-predictions-first-2026-10-31))

<div class="project-shots wide">
  <figure>
    <img src="/media/ai-risk/ppo-raise.png" alt="Share of training games that make the turn, for 3 PPO seeds, at fine 100 from the start and at fine 10 raised to 100" loading="lazy">
    <figcaption>Three PPO seeds. Orange, fine 100 from the start, stays at zero. Blue learns the turn at fine 10 and keeps it after the dotted line, where the fine rises to 100.</figcaption>
  </figure>
</div>

**Also:** both original demos had bugs. Gwern's DQN never saw the board (fixed, it plays honestly), and Trazzi's turn appears later in training than his README says.

## Status

Armstrong's and Trazzi's games are replicated, solved exactly and run on one engine. Next, a second version of Trazzi's game gives the agent a monitor it can switch off, to test whether penalising and retraining removes the behaviour or only hides it.
