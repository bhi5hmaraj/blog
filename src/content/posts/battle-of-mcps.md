---
title: "Battle of MCPs"
description: "Every MCP server wants to become a client, because the client is where the user's attention ends up."
date: 2025-03-01
tags: [shower-thoughts, ai-agents]
draft: false
---

**TL;DR:** MCP lets any agent drive any app. That moves the user's attention from the app to the agent's client, so every app that ships an MCP server will also want to become a client. The clients are winning, and so is whoever owns the model.

## MCP solves the M × N problem, like LSP did

MCP, the Model Context Protocol, is an adapter, and it was inspired by LSP, the Language Server Protocol. Editors used to support each language in their own way: M editors and N languages meant M × N adapters. LSP inverted that. Each language ships one language server, any editor that speaks LSP can use it, and M × N becomes M + N.

MCP does the same for software and agents. Each app ships one MCP server that can drive it, and any agent that speaks MCP can use the app directly.

## Servers expose the app; clients run the agent

MCP has two sides:

- **The server** runs on the app's side and changes the app's state. Take Google Drive: its MCP server lets an agent read, write, update, delete, list and search, ideally everything you can do in the UI. (There is much more to it in practice, which I am skipping.)
- **The client** runs on the agent's side. Agent harnesses and agentic apps, such as ChatGPT or Claude, start an MCP client when the agent boots up.

The battle of MCPs is a battle between clients and servers.

## Clients become the center of gravity

An MCP server siphons the user's data and attention to the client. If the client can get everything done, why would anyone open the app's own UI? This struck me the first time I saw MCP: the client becomes the center of gravity, and the app becomes a backend.

## Every server wants to become a client

Apps will notice, so every app with an MCP server will also want to be a client. Look at Slack, Linear or GitHub: each one is integrating all the others, because each wants to hold the user's context and be the ultimate client. Now every app is a server and a client at the same time, and the result is a tangled web of integrations.

I don't blame the product teams. Most of this is a knee-jerk reaction: nobody knows how to respond, so they integrate everything just in case.

## Distribution alone does not pick the winner

For now the clients are winning, and so is whoever owns the model, because they can build better clients. You could say the company with the most distribution eats everyone else, but that is not quite true. Google gets more searches than anyone, yet people don't treat it as the client where they connect everything.

Let's see who wins. It's going to be a wild ride.

## Update, November 2026: personal agents become the clients

Three personal agents launched this autumn, and each one is a client first:

- **[Muse](https://www.cnbc.com/2026/10/07/meta-muse-personal-ai-agents-dazzle.html)**, from Meta, works toward long-running goals in the background: it browses, connects to your apps, sends email, fills in forms and buys things, from iOS, Android, the web, WhatsApp or the Mac. It reached 5 million downloads in 22 days.
- **[Dots](https://techcrunch.com/2026/09/29/openai-launches-dots-its-bubbly-agentic-avatar/)**, from OpenAI, are agents inside ChatGPT. Each gets its own virtual computer and keeps working on your goals in the background.
- **[Instinct](https://builtin.com/articles/instinct-ai)**, from the startup Spear Street Technology, has no app to learn. You text it, call it or message it on WhatsApp, and it acts for you, using your email, calendar and messages as context.

None of them is a place you go to. Each sits on top of every other app, which is the battle above playing out. The servers are pushing back: Amazon blocked Muse from its store within two weeks of launch. And distribution still doesn't settle it: Meta and OpenAI have it, but Instinct, a startup, is in the same race, while Google is still not the client people connect everything to.
