---
title: BabelBack
description: Explains what a song's lyrics mean, line by line, while the song plays.
date: 2025-08-02
tags: [multimodal-ai, translation, music]
draft: false
---

<p class="project-links"><strong>Try it:</strong> <a href="https://web-production-8e59e.up.railway.app/">babelback on Railway</a> · <strong>Code:</strong> private repo</p>

## What it does

BabelBack explains songs in languages you don't speak. You pick a song, and BabelBack shows each sung line next to its meaning as the music plays. The word you hear lights up together with the English word that carries its meaning.

## See it

<div class="project-shots">
  <figure>
    <video src="/media/babelback/player.webm" poster="/media/babelback/playing.png" autoplay muted loop playsinline aria-label="The BabelBack player highlighting each sung word and its English meaning as a Hindi song plays"></video>
    <figcaption>The player highlights each sung word and its meaning.</figcaption>
  </figure>
  <figure>
    <img src="/media/babelback/home.jpg" alt="BabelBack home screen with songs to try: Tamil, Hindi and Spanish to English" loading="lazy">
    <figcaption>The home screen offers free songs to try.</figcaption>
  </figure>
  <figure>
    <img src="/media/babelback/karaoke.png" alt="BabelBack karaoke screen listing songs to sing along to" loading="lazy">
    <figcaption>Karaoke scores your singing in tune.</figcaption>
  </figure>
  <figure>
    <img src="/media/babelback/discover.png" alt="BabelBack discover screen showing what other people are listening to" loading="lazy">
    <figcaption>Discover shows what others are listening to.</figcaption>
  </figure>
</div>

## How it works

- **Gemini** listens to the song and writes timed lyrics, a translation and the meaning of each line.
- **The player** pairs each sung word with its meaning words, using the model's attention weights.
- **Karaoke** splits the song into instrumental and vocal tracks and judges your pitch live in the browser.
- **You** can add any song from YouTube, after signing in.

The app runs on Next.js and a Hono API, with PostgreSQL, Inngest for the analysis jobs and Modal GPUs for splitting audio.

## Status

BabelBack is live and free to try. Its sample songs cover Tamil, Hindi, Punjabi and Spanish to English.
