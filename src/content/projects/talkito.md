---
title: Talkito
description: Turns voice notes into feedback for restaurants and events, and into documents for clinics.
date: 2025-03-19
tags: [voice, multilingual, llms]
draft: false
---

<p class="project-links"><strong>Try it:</strong> <a href="https://talkito.in">talkito.in</a> · <a href="https://docs-production-a03b.up.railway.app/">Talkito Help</a> · <strong>Code:</strong> private repo</p>

## What it does

Talkito lets people give feedback by speaking instead of filling in a form, in the language they are most comfortable in. A customer scans a QR code at a restaurant, cafe or event and records a short voice note. Talkito turns each note into a summary, a mood and a language, and shows the owner what people say across all their places.

Clinics use the same idea for paperwork. A doctor records a consultation or a dictation, and Talkito fills in a draft document for the doctor to review and finalise.

## How it works

- **Customers** speak or type on a public page, with no app to install.
- **Gemini** transcribes, translates and analyses each note in a durable pipeline on Inngest, so a failed step is retried, not lost.
- **Owners** see totals and trends on an Insights dashboard, and can point happy customers to a Google review.
- **OpenFGA** decides who can see what. Webhooks are signed, and phone numbers are stored only as HMACs.

The app runs on TypeScript, Next.js and a Hono API with PostgreSQL, on Railway. It also has web and Android SDKs and an MCP server.

## Status

Talkito is live, with Tamil and English support. The help site covers setup, feedback and clinics.
