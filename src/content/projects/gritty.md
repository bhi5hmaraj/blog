---
title: Gritty
description: "A chief of staff that lives in your WhatsApp and works only for you."
demo: https://www.tensegritty.com/
date: 2026-12-10
tags: [ai-agents, whatsapp, llms]
cover: /media/gritty/cover.jpg
draft: false
---

<p class="project-links"><strong>Try it:</strong> <a href="https://www.tensegritty.com/">tensegritty.com</a> (in beta) · <strong>Code:</strong> private repo</p>

Gritty is an AI assistant you talk to in WhatsApp, like any other contact. It works for one person, the way a good chief of staff would: it keeps track of what you have to do and follows up, speaks for you only in the chats you allow, decides what is worth interrupting you for, and hands big jobs, such as file work or code, to agents in a sandbox.

## Better reasoning in group chats

Group chats are where a lot of echo chambers form: a forward spreads, nobody checks it, and agreement feels like evidence. Because Gritty can sit in the groups its principal allows, it can do something no fact-checking site can: notice a dubious claim in the group where it was shared. The direction I'm taking it is to screen group messages for fake news and common reasoning traps, such as cherry-picked numbers or a single story standing in for a trend, and to nudge people towards better reasoning in place: a source, a counterpoint, or a question worth asking before forwarding. I think this could matter more than anything else it does.

## A testbed for agent harnesses

Gritty is also where I try out ideas about agent harnesses: the loop, tools, memory and context around the model. It runs all day for one person, so it shows quickly what breaks. The ideas I'm drawing on:

- **Anthropic's harness design.** Their posts on [harness design for long-running apps](https://www.anthropic.com/engineering/harness-design-long-running-apps) and [effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents): fresh sessions with a structured handoff, progress notes the next session can pick up, and a separate evaluator instead of the agent grading itself.
- **[Cordis](https://github.com/cordiverse/cordis).** A meta-framework where everything is a plugin that can be loaded, replaced and removed at runtime. I want the harness to be a set of parts like that, not one fixed app.
- **[Compos](https://github.com/svs/compos), by svs.** A harness built like Emacs: everything is a buffer, keys and agents call the same commands, agents write small Scheme programs instead of chains of tool calls, and the system can be redefined while it runs.
- **[Groundless](https://groundless.pages.dev/).** An approach to alignment that doesn't rest on fixed foundations.

The direction this points to is in [Every harness becomes an OS](/writing/every-harness-becomes-an-os/): build a small kernel, let the agent build the rest, and keep one state that both the agent and the user can read and change.

It is the agent engine of [Tensegritty Labs](https://www.tensegritty.com/), which builds tools for keeping people in charge as AI gets more capable. [Talkito](/projects/talkito/) runs on it too.
