---
title: meld
description: "Run a team of coding agents on one task, and get back one tested change."
date: 2026-11-03
tags: [ai-agents, developer-tools, open-source]
cover: /media/meld/cover.jpg
draft: false
---

<p class="project-links"><strong>Install:</strong> <code>/plugin install meld --marketplace bhi5hmaraj/meld</code> in Claude Code · <strong>Code:</strong> <a href="https://github.com/bhi5hmaraj/meld">bhi5hmaraj/meld</a> · <strong>Design notes:</strong> <a href="/meld/design/">read online</a> · <a href="/meld/meld-design.pdf">PDF</a></p>

## What it does

meld is a Claude Code plugin. You give it one request, such as "add a dark theme with a toggle in the header", and it starts several coding agents on it at once, each in its own copy of the repository. The agents split the request into small tasks on a shared board, claim them, and tell each other what they learn. meld merges each finished task as soon as it lands, and one agent checks the merged result at the end. You get one commit that passed the checks, and your branch doesn't change until you deliver it.

## See it

<div class="project-shots pair">
  <figure>
    <img src="/media/meld/working.jpg" alt="The meld pane during a run: three agents with their tasks, their notes to each other, the facts they shared, the plan as a tree, and a box to steer all agents" loading="lazy">
    <figcaption>A run at work: what each agent is doing, their notes to each other, what they learned, and the plan.</figcaption>
  </figure>
  <figure>
    <img src="/media/meld/ready.jpg" alt="A finished run: every task done, three checks passed on the final commit, and a Deliver button" loading="lazy">
    <figcaption>A finished run: the final commit, the checks it passed, and Deliver.</figcaption>
  </figure>
</div>

## Features

- **Parallel agents**: 1 to 8 agents, each in its own jj workspace or git worktree. Claude, Codex, Gemini and Cursor agents can work in one run.
- **A shared board**: the agents plan the request as tasks with dependencies, and share facts, approaches that failed, and interfaces between tasks. Each agent reads only what is new to it, so its context stays small.
- **Merge as you go**: each finished task merges into one integration line at once, so a conflict shows up while it is small.
- **Steer with one line**: one instruction reaches every agent. Presets ask for more tests, smaller changes, or fixing the checks.
- **A pane to watch**: each agent's task and progress, their conversation, the plan as a tree, and the cost of the run.
- **Deliver or discard**: the result lands on your branch as one merge commit, and every run leaves a report.

## Why I built it

One coding agent works through a request one step at a time, and you wait for and check each step. Most requests have parts that don't depend on each other, so several agents can do them at once, each with a small context. You then review one result with its checks, not every step of every agent, and when the direction is wrong one steer fixes all of them.

meld takes its core idea from [DeLM](https://github.com/Decentralized-LM/delm-agent-plugin) by Yuzhen Mao and Azalia Mirhoseini: a task queue and a shared context, with no planner in charge. The speedup has a limit, though. The parts that must happen in order, such as the last check, set how fast a run can be.

The [design notes](/meld/design/) ([PDF](/meld/meld-design.pdf)) go deeper: DeLM, the task queue and the shared context, the workspaces, how you watch a run, and a local run step by step.

## Status

Live and open source under the MIT license. I use it for my own projects. It runs on Claude Code's plugin API, which is still early and can change between releases.
