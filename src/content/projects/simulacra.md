---
title: Simulacra
description: Puts you in one seat of a crisis while bots play the other seats and the reports run late.
date: 2026-02-19
tags: [ai-safety, simulation, games]
draft: false
---

<p class="project-links"><strong>Try it:</strong> <a href="https://simulacra-v2-production.up.railway.app/">v2 on Railway</a> · <a href="https://simulacra.cc">v1 at simulacra.cc</a> · <strong>Code:</strong> private repo</p>

## What it does

Simulacra is a crisis game that takes under two minutes to play. You take one seat, such as the health minister in a pandemic, and bots play the other seats. Each round, every seat plays one card at the same moment, and the reports you see run late. At the end the fog lifts: you see what really happened and how your plan scored.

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

## How it works

- **A rules engine** decides every number. The same moves always give the same result, and every game replays from its log.
- **Each crisis** is a file of stocks, flows, delays and hidden information.
- **Bots** play the other seats with plans found by search.
- **Each seat** scores against its own fixed goals. The health minister, for example, saves lives and spends little of the shared treasury.
- **The score** runs from −100 to 100. Doing nothing scores 0, and the best plan for that world scores 100.

Two crises are playable:

- **Wave**: a first pandemic wave over twelve weeks. The governor, the health minister and the finance minister share one treasury, and case reports run two weeks behind.
- **Smog**: Delhi's smog season over thirty days. Delhi, Punjab and the Centre each hold a seat, and satellites count only the fires they see.

The web app runs on Next.js, and the rules engine is Python behind FastAPI. There is no database and no LLM: each request replays the game from its log.

## What changed from v1

v1 used an LLM as the game master. It wrote the crisis, played five opponents and decided what every choice did. That made every game different, but it also made games impossible to compare: the same moves could give different results, so "what if I had done X?" had no answer. v2 replaces the LLM referee with rules, so a score means something and a plan can be checked against the best one.

## Status

v2 is live on Railway for solo play. simulacra.cc still serves v1 until v2 passes a playtest. Next come an LLM narrator, an AI-race crisis and multiplayer.
