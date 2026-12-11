---
title: How I built this blog
description: The influences behind this site.
date: 2026-08-16
tags:
  - tech
  - ai-assisted
draft: false
---
This version replaces my older Jekyll blog and the Bookstack version with a small static site built on [Astro](https://astro.build/). 

The visual direction is inspired by [Tufte CSS](https://edwardtufte.github.io/tufte-css/): narrow prose, generous margins, quiet typography, and notes that do not fight the text.<sup class="sidenote-number"><a href="#note-et-book" aria-label="Sidenote 1">1</a></sup>

<aside class="sidenote" id="note-et-book"><strong>1.</strong> The typeface is ET Book, served locally from the Tufte CSS project.</aside>

The landing-page light borrows its central idea from Jacky Zhao’s [Sunlit](https://github.com/jackyzha0/sunlit) experiment, reduced here to animated CSS window shades. Article annotations come from [Hypothesis](https://web.hypothes.is/).

## December 2026 redesign

The current look is inspired by [Juan Guillen’s site](https://juanguillen.me/): bold condensed headings, a dark theme by default, small spaced capitals for labels, wavy dividers, and project cards with images. I kept my own colours (forest green and saffron) and the ET Book serif for articles, so long posts still read like Tufte. [Claude Code](https://claude.com/claude-code) built the redesign.

[OpenAI Codex](https://openai.com/codex/) helped port the old content, implement the site, test responsive layouts, and revise several visual attempts. I directed the design, chose what stayed, and edited the result. That is why this post carries the `ai-assisted` badge.

The [source is public](https://github.com/bhi5hmaraj/blog).
