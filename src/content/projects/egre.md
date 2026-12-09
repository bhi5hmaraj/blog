---
title: Egre
description: Keeps a group's shared money in the open, with real double-entry books underneath.
date: 2026-12-07
tags: [coordination, accounting, open-source]
draft: false
---

<p class="project-links"><strong>Try it:</strong> <a href="https://egre-production.up.railway.app/">egre on Railway</a> · <strong>Code:</strong> <a href="https://github.com/bhi5hmaraj/egre">bhi5hmaraj/egre</a></p>

## What it does

Egre is a shared base for groups that do things together: friends, retreats, festivals and communities. The name comes from *egregore*, the shared being a group makes. Money comes first, because money is where groups lose trust first.

Egre does what an expense-splitting app does: add an expense, split it, see who owes whom, settle up. Underneath, it keeps real double-entry books, so an event's organisers can run its funds in the open and anyone can ask "why do I owe ₹430?" and see the entries behind the number.

## How it works

- **Spaces** hold a group's people, roles and invites. A space turns on the modules it needs, and accounting is the first module.
- **Commands** make every change through one function, which checks permissions, records who acted and writes the audit trail.
- **OpenFGA** decides who may do what in each space.
- **Agents** use the same commands through MCP and follow the same rules. They can draft anything, but they cannot move money or change roles on their own.
- **History** is never edited. A mistake is fixed by a new entry that reverses the old one.

The backend is TypeScript with Effect on Node, with PostgreSQL, OpenFGA and pg-boss. A small React web app covers the main journeys, and it all runs on Railway.

## Status

The first slice is live: the core, the accounting module, the web app, charts of an event's money, and an AI import that reads PDFs into draft entries for review. The first release reconciles the books of one past retreat.
