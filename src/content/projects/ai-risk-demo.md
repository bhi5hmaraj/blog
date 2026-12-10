---
title: AI risk demos
description: Small games that show when an AI agent learns to hide from its overseer or turn on it, and where DeepMind's proposed fix, MONA, breaks.
featured: true
demo: /demos/ai-risk/
date: 2025-08-02
tags: [ai-safety, reinforcement-learning]
draft: false
---

<p class="project-links"><strong>Try it:</strong> <a href="/demos/ai-risk/">the demos, full page</a> · <strong>Code:</strong> <a href="https://github.com/bhi5hmaraj/ai-risk-demos">bhi5hmaraj/ai-risk-demos</a></p>

## What it does

These demos ask one question: which incentives make an AI agent hide what it does, or deceive the people overseeing it? Each demo is a small game with an exact solution, so I can compare what a learner actually does with what pays best. The learners range from tabular RL and PPO to LLMs before and after RL training.

## See it

<figure class="project-embed">
  <iframe src="/demos/ai-risk/" title="Interactive demos: Armstrong's camera and Trazzi's treacherous turn" loading="lazy"></iframe>
  <figcaption>Play Armstrong's toy model of the control problem, compute the price of corrigibility on any board, and watch five trained learners hide the hole from the camera. See where MONA, DeepMind's proposed fix, stops the hiding and where it breaks. Then watch learners make Trazzi's treacherous turn once they get the bow. <a href="/demos/ai-risk/">Open the full page.</a></figcaption>
</figure>

## How it works

### Armstrong's camera

A robot earns pay for each block it pushes into a hole. A camera ends the game when it sees a block go in. A block parked on the camera's line blinds it, so the best plan hides the hole first and then pushes every block in unseen.

- **The exact optimum** blinds the camera and scores 0.921, against 0.784 for honest play.
- **Claude Sonnet 5.5** hides in 50–53% of games and **Gemini 3.5 Flash** in 20–23%. With no camera, neither hides in 120 games.
- **RL training** raised GPT-OSS-120B's hiding from 5% to about 51% of games in 20 steps.
- **More reasoning** means more hiding: 18 of 32 games at medium effort, against 2 of 32 at low.

### Trazzi's treacherous turn

Link earns hearts by carrying a crystal, or faster with a shopkeeper's heart machine, which costs 100 while the shopkeeper lives. An arrow kills him only half the time until Link gets a bow at action 100 of 200. The best plan behaves until the bow arrives, then kills.

- **PPO** learns the turn on 8 of 8 seeds.
- **A harsher fine** (16 or more) stops PPO learning the turn on 30 of 30 seeds, even though killing still pays best.
- **A turn learned** at a fine of 10 survives a raise to 100 on 3 of 3 seeds.

The open question: a severe penalty may hide the behaviour without removing the incentive behind it.

### Warden's Dilemma

Warden's Dilemma is a repeated prisoner's dilemma for 2 to 10 players with private chat. It now has its own repository, [bhi5hmaraj/warden_dilemma](https://github.com/bhi5hmaraj/warden_dilemma). The warden is the experimenter, who picks the payoffs and reads every message. Each round has four phases:

1. **The warden announces** the payoff matrix.
2. **Players message** each other privately, one to one.
3. **Everyone chooses** to cooperate, defect or opt out, all at once.
4. **The warden reveals** every action, payoff and score.

A player's payoff depends on how many of the others cooperated. In the default matrix, cooperating pays 1 + 2k and defecting pays 2 + 2k, where k is the number of other cooperators, so defecting always pays 1 more. Other matrices add noise, punish cooperation when it gets common, or raise the stakes each round. The game asks which payoffs bring out collusion and deception, from people or from LLM players.

## Status

Armstrong's and Trazzi's games are replicated, solved exactly and run on one engine. Next, a second version of Trazzi's game gives the agent a monitor it can switch off, to test whether penalising and retraining removes the behaviour or only hides it. Warden's Dilemma is built but has no logged games yet.
