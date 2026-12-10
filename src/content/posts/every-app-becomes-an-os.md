---
title: "Every app becomes an OS"
description: "Agent harnesses are turning into operating systems. Developers should build the kernel and leave user space to the agents."
date: 2026-12-10
tags: [shower-thoughts, ai-agents]
draft: false
---

**TL;DR:** Products built on agents will turn into operating systems. Developers should build only the kernel, let each user's agent build the rest, and keep one state that both the agent and the user can read and change.

## Agents mediate how we sense and act on the world

I perceive the world through my senses and act on it through my actuators. A computer is an extended actuator. On the internet, what reached me was still causally connected to what happened: an event, then zero or more people who interpreted it and added their own processing, then me. A live video feed has no one in between, unless someone tampers with the camera.

Now there is an information black hole in the middle: agents. More and more of what goes into reality and comes out of it passes through them. They are becoming checkpoints, toll booths you pay to exist in the world.

## Apps become operating systems

That is where harnesses come in. You could spend a few hours setting up an agent for a new domain, or someone says: we have the experts and good defaults, pay us and save the time. But once you use it for one thing, you want it to do others.

So my stance: most apps will become operating systems. Apple makes macOS, ships some software with it, and lets anyone install other programs that it then runs for you. The OS is the harness for the hardware, and the apps live on it and amplify the user.

Apps will go the same way. Users will want their agent to customize the app, so developers will build mini OSs with sensible defaults, and most customizations will be small programs that the user's agent writes.

## Developers and users run different agents

There is a strange split:

- **Developers** run the most powerful agents (top-tier plans, hundreds of them) to build the product's infrastructure.
- **Users** each get one agent, usually an API model, running inside the product the developers shipped.

That agent can change some things: write to the database, write files. But changing a UI element, or making any bigger change, gets tricky. One workaround is to give each agent a VM to deploy into. Now the state is split: there is a database in the VM, and how does it relate to the state of the deployed product? It becomes too much to manage.

## Developers build the kernel, agents build user space

What I think we need is a kernel and a user space. Developers build only the kernel. The agent builds applications in user space, and the main software handles the rest.

The hard part is state, which the agent and the user have to share and keep in sync:

- Agents want to work with state through bash and files.
- Users want unobtrusive UIs, and those want databases behind them.

How do an agent and a user co-create state when each wants to store and change it differently? That is a big source of misalignment in these apps. And once an app has many features, its state is a mess: your preferences are scattered across all of them. The agent should not have to call some tool to work out what its user wants. It should be able to grep one file system that has everything.

## Developers stand between agents and users

Agents are capable enough. We developers, with our app designs, are the bottleneck between the agent and the user. The more we get out of the way and the more room we give the agents, the better.

That is the initial pitch.
