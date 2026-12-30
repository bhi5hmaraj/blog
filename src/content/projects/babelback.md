---
title: BabelBack
description: "Follow a song in a language you don't speak, word by word, then sing it and get scored."
date: 2025-08-02
tags: [multimodal-ai, translation, music]
cover: /media/babelback/cover.jpg
draft: false
---

<p class="project-links"><strong>Try it:</strong> <a href="https://www.babelback.com/">babelback.com</a> · <strong>Sing:</strong> <a href="https://www.babelback.com/s/kMJfYckNJZ4/karaoke">Waka Waka</a> · <strong>Code:</strong> private repo</p>

BabelBack helps you follow songs in languages you don't speak. As each word is sung, the English words that carry its meaning light up. Then you can sing the song yourself, and BabelBack marks each syllable you get in tune.

Karaoke usually needs a backing track, timed lyrics and a written-out melody. BabelBack generates all three from the recording, using Gemini for the lyrics, a source separation model for the backing track, and pitch tracking on the separated vocal for the melody.

<div class="project-shots wide">
  <figure>
    <video src="/media/babelback/player.webm" poster="/media/babelback/playing.png" autoplay muted loop playsinline aria-label="The BabelBack player highlighting each sung word and its English meaning as a Hindi song plays" style="max-width: 24rem; margin-inline: auto"></video>
    <figcaption style="text-align: center">Each sung word lights up with the English words that carry its meaning.</figcaption>
  </figure>
</div>

## Attention-weighted lyric highlighting

As a word is sung, the player highlights the words in the English line that carry its meaning. Sweeping left to right across the translation doesn't work, because word order differs between languages. In Waka Waka, 10 of the 57 lines need the highlight to jump backwards.

The first version asked Gemini to list the English words for each sung word, and lit them all equally. But one sung word often maps to several English words that don't matter equally. The current version borrows the format of attention in a translation model: for each sung word, Gemini returns the English words that carry its meaning, with weights that add up to 1. Gemini writes these weights as part of its output. They aren't its internal attention values.

<figure>
<svg viewBox="0 0 440 196" role="img" aria-label="The Spanish word dámelo joined to Give, it and me. The line to Give is the thickest." style="display:block;width:100%;max-width:34rem;height:auto;margin-inline:auto"><rect x="198" y="8" width="112" height="38" rx="7" fill="var(--accent)" opacity=".28"/><text x="112" y="35" font-size="26" text-anchor="middle" fill="var(--ink)">Ahora</text><text x="254" y="35" font-size="26" text-anchor="middle" fill="var(--ink)" font-weight="600">dámelo</text><path d="M112 48C112 100 372 86 372 136" fill="none" stroke="var(--line)" stroke-width="2"/><path d="M254 48C254 96 70 90 70 136" fill="none" stroke="var(--accent)" stroke-width="8" opacity=".85"/><text x="70" y="188" font-size="15" text-anchor="middle" fill="var(--muted)">0.5</text><text x="70" y="164" font-size="26" text-anchor="middle" fill="var(--ink)" font-weight="800" opacity="1">Give</text><path d="M254 48C254 96 152 90 152 136" fill="none" stroke="var(--accent)" stroke-width="4" opacity=".85"/><text x="152" y="188" font-size="15" text-anchor="middle" fill="var(--muted)">0.25</text><text x="152" y="164" font-size="26" text-anchor="middle" fill="var(--ink)" font-weight="600" opacity="0.73">it</text><text x="212" y="164" font-size="26" text-anchor="middle" fill="var(--ink)" font-weight="400" opacity="0.42">to</text><path d="M254 48C254 96 280 90 280 136" fill="none" stroke="var(--accent)" stroke-width="4" opacity=".85"/><text x="280" y="188" font-size="15" text-anchor="middle" fill="var(--muted)">0.25</text><text x="280" y="164" font-size="26" text-anchor="middle" fill="var(--ink)" font-weight="600" opacity="0.73">me</text><text x="372" y="164" font-size="26" text-anchor="middle" fill="var(--ink)" font-weight="400" opacity="0.42">now</text></svg>
<figcaption>The highlight while <em>dámelo</em> is sung. The line and its weights are an example, not Gemini output.</figcaption>
</figure>

The player maps each weight to brightness and font weight, and dims the rest of the line.

- **Scaling:** the weights are divided by the largest one, so the strongest word is always at full brightness. Without this, a three-way split looks faint.
- **Layout:** bold text is wider, so each word reserves the width of its boldest form. The line never re-wraps as the highlight moves.
- **Repeated words:** if the translation contains the same word twice, the first sung word to use it takes the first copy, and the next takes the second.
- **Timestamps:** Gemini returns times as MM:SS. When I asked for raw seconds, they drifted until some were minutes past the end of the song.

Gemini also splits each word into sung syllables. The player highlights them one by one, and karaoke scores them one by one.

## Target notes from the original vocal

Scoring needs a target note for each syllable. I get it from the original singer:

1. Mel-Band RoFormer, a source separation model, splits the song into vocal and instrumental stems on a Modal GPU.
2. pYIN tracks the pitch of the vocal stem.
3. Each syllable's target is the median pitch over the middle 60% of its duration. This leaves out the slides into and out of the note.

A syllable is only scored if pYIN finds a confident pitch in at least 40% of that window.

<figure>
<svg viewBox="0 0 564 236" role="img" aria-label="The pitch of the original singer over six seconds, with a gold bar over each syllable marking the note to hit" style="display:block;width:100%;height:auto"><path d="M44 194.0H560" stroke="var(--line)" stroke-width="1"/><text x="0" y="199.0" font-size="15" fill="var(--muted)">D4</text><path d="M44 149.1H560" stroke="var(--line)" stroke-width="1"/><text x="0" y="154.1" font-size="15" fill="var(--muted)">E4</text><path d="M44 126.6H560" stroke="var(--line)" stroke-width="1"/><text x="0" y="131.6" font-size="15" fill="var(--muted)">F4</text><path d="M44 81.6H560" stroke="var(--line)" stroke-width="1"/><text x="0" y="86.6" font-size="15" fill="var(--muted)">G4</text><path d="M44 36.7H560" stroke="var(--line)" stroke-width="1"/><text x="0" y="41.7" font-size="15" fill="var(--muted)">A4</text><rect x="57.9" y="137.9" width="35.3" height="22.5" rx="4" fill="var(--accent)" opacity=".38"/><rect x="95.2" y="182.8" width="35.3" height="22.5" rx="4" fill="var(--accent)" opacity=".38"/><rect x="192.6" y="36.7" width="15.2" height="22.5" rx="4" fill="var(--accent)" opacity=".38"/><rect x="209.8" y="90.7" width="65.1" height="22.5" rx="4" fill="var(--accent)" opacity=".38"/><rect x="276.9" y="89.5" width="42.7" height="22.5" rx="4" fill="var(--accent)" opacity=".38"/><rect x="356.0" y="182.8" width="15.2" height="22.5" rx="4" fill="var(--accent)" opacity=".38"/><rect x="424.8" y="137.9" width="15.2" height="22.5" rx="4" fill="var(--accent)" opacity=".38"/><rect x="463.5" y="182.8" width="19.5" height="22.5" rx="4" fill="var(--accent)" opacity=".38"/><rect x="493.6" y="140.1" width="15.2" height="22.5" rx="4" fill="var(--accent)" opacity=".38"/><rect x="510.8" y="140.1" width="5.5" height="22.5" rx="4" fill="var(--accent)" opacity=".38"/><rect x="518.4" y="137.9" width="20.6" height="22.5" rx="4" fill="var(--accent)" opacity=".38"/><rect x="540.9" y="137.9" width="13.1" height="22.5" rx="4" fill="var(--accent)" opacity=".38"/><path d="M59.5 100.6L61.2 98.0L62.9 96.9M69.8 162.9L71.5 155.5L73.2 152.7L74.9 151.1L76.7 150.2L78.4 149.5L80.1 149.5L81.8 149.5L83.5 148.8L85.3 148.0L87.0 147.6L88.7 147.0M93.9 49.6L95.6 52.0L97.3 55.7L99.0 58.7L100.7 62.7L102.5 71.5M107.6 201.0L109.3 196.7L111.1 192.2L112.8 191.0L114.5 192.3L116.2 198.1L117.9 202.4L119.7 223.2M128.3 92.6L130.0 95.3L133.4 110.0L135.1 112.3L136.9 106.7L138.6 97.6L140.3 96.2L142.0 99.4L143.7 103.4L145.5 108.4L147.2 111.5L148.9 107.0L150.6 100.8L152.3 99.9L154.1 102.4L155.8 106.8L157.5 111.9L159.2 111.0L160.9 100.7L162.7 96.9L164.4 97.5L166.1 102.4L167.8 107.6L169.5 111.0L171.3 104.8L173.0 101.4L174.7 100.9L176.4 101.4L178.1 98.4M179.9 38.9L181.6 35.6L183.3 39.4L185.0 40.0L186.7 40.6L188.5 42.2L190.2 43.2L191.9 42.1L193.6 41.2L195.3 44.9L197.1 49.0L198.8 57.0L200.5 40.1L202.2 43.3L205.7 47.6L207.4 45.4M210.8 203.0L212.5 196.9M234.9 37.9L236.6 36.9L238.3 36.2L240.1 36.1L241.8 37.0L243.5 39.5L245.2 47.8L246.9 66.8L248.7 92.3L250.4 100.8L252.1 105.2L253.8 103.4L255.5 102.0L257.3 102.7L259.0 103.9L260.7 106.7L262.4 124.1M265.9 45.1L267.6 45.1L271.0 74.9L272.7 79.0L274.5 89.2L276.2 99.7M281.3 97.5L283.1 93.5L284.8 97.4L286.5 107.1L288.2 123.3L291.7 97.9L293.4 95.3L295.1 97.9L296.8 103.1L298.5 112.3L300.3 116.2L302.0 104.2L303.7 97.6M310.6 113.5L312.3 108.9L314.0 102.4M320.9 24.1M345.0 200.9L348.4 194.1L350.1 194.0L351.9 194.3L353.6 194.6L355.3 195.3L358.7 195.0L360.5 194.9L362.2 194.8L363.9 194.4L365.6 194.0L367.3 194.0L369.1 194.3L370.8 194.1L372.5 193.6L374.2 193.4M379.4 194.4L381.1 194.4L382.8 199.0M393.1 194.9L394.9 195.5L396.6 196.9L398.3 197.8L400.0 200.3L401.7 197.2M417.2 149.1L418.9 149.4L420.7 150.0L422.4 149.5L424.1 148.8L425.8 149.1L427.5 149.6L429.3 149.3L431.0 148.9L432.7 149.0L434.4 148.5M439.6 44.7L441.3 28.6L443.0 19.4L444.7 18.8M453.3 195.5L455.1 194.2L458.5 191.6L460.2 194.6L461.9 196.7L463.7 196.1L465.4 195.1L467.1 194.2L468.8 194.0L472.3 194.1L474.0 192.9L475.7 193.8L477.4 195.8L479.1 196.1L480.9 195.8M492.9 153.3L494.6 152.9L496.3 152.0L498.1 152.0L499.8 151.1L501.5 149.6L503.2 151.2L504.9 159.3M510.1 144.8L511.8 146.1L513.5 151.1L515.3 156.4L517.0 166.8M522.1 147.6L523.9 149.0L525.6 149.1L527.3 149.2L529.0 150.3L530.7 150.3L532.5 149.3L534.2 148.7L535.9 149.4L537.6 151.0L539.3 152.5L541.1 147.5L542.8 146.8L544.5 147.2L546.2 148.3L547.9 149.8L549.7 150.9L551.4 149.1L553.1 147.8L554.8 147.8" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>
<figcaption>Six seconds of Waka Waka. The line is the original singer's pitch. Each gold bar is one syllable, and it is as tall as the range that counts as in tune. Stretches without a bar aren't scored. The pitch line here comes from the tracker the browser uses.</figcaption>
</figure>

## Choosing a separation model without studio stems

Separation models are normally ranked by SDR, which compares the output with the studio vocal. I don't have studio vocals for these songs, so I built an index from four checks on the output:

- how quiet the vocal stem gets when nobody is singing
- how often the singer's melody can still be tracked in the instrumental
- how much percussion is in the vocal stem
- how many pitch frames jump away from their neighbours

I ran nine models across three songs, in Hindi, Tamil and Punjabi. [Kimberley Jensen's Mel-Band RoFormer](https://github.com/KimberleyJensen/Mel-Band-Roformer-Vocal-Model) had the best average, 81.6 out of 100, and split a song in about 4 seconds on an H100. The BS-RoFormer I started with scored 78.1 and took 16 seconds.

I left out reconstruction error, which measures how closely the two stems add back up to the original mix. The model with the best reconstruction on all three songs, BS-RoFormer Resurrection, had the worst index, 66.9. It left the most drums in the vocal stem, and on two songs the most voice in the instrumental. Reconstruction can't detect that, because the sum is still right.

The weights in the index are my own guess. I haven't checked them against listening tests or real SDR.

## Speaker bleed into the microphone

Without headphones, the microphone also picks up the instrumental from the speaker. The instrumental often plays the same notes as the melody, so the scorer can count it as singing.

I simulated this by feeding the scorer only the instrumental, with no singer. Between 17% and 30% of syllables were scored as in tune, depending on the song. An earlier run of the same test had shown 0%, but it used pYIN, and the browser uses the McLeod pitch method. pYIN rejected almost every instrumental frame. I ported the browser's tracker to Python and repeated the test to get the real number.

<figure>
<p style="margin:0 0 .4rem">No gate: 22 of 98 syllables scored as in tune</p><svg viewBox="0 0 558 48" aria-hidden="true" style="display:block;width:100%;height:auto"><path d="M0 0h13v13h-13zM17 0h13v13h-13zM34 0h13v13h-13zM51 0h13v13h-13zM85 0h13v13h-13zM102 0h13v13h-13zM119 0h13v13h-13zM136 0h13v13h-13zM153 0h13v13h-13zM187 0h13v13h-13zM204 0h13v13h-13zM221 0h13v13h-13zM238 0h13v13h-13zM255 0h13v13h-13zM306 0h13v13h-13zM340 0h13v13h-13zM357 0h13v13h-13zM374 0h13v13h-13zM391 0h13v13h-13zM408 0h13v13h-13zM442 0h13v13h-13zM493 0h13v13h-13zM0 17h13v13h-13zM17 17h13v13h-13zM34 17h13v13h-13zM51 17h13v13h-13zM68 17h13v13h-13zM85 17h13v13h-13zM102 17h13v13h-13zM119 17h13v13h-13zM136 17h13v13h-13zM153 17h13v13h-13zM170 17h13v13h-13zM187 17h13v13h-13zM204 17h13v13h-13zM221 17h13v13h-13zM238 17h13v13h-13zM272 17h13v13h-13zM306 17h13v13h-13zM323 17h13v13h-13zM340 17h13v13h-13zM357 17h13v13h-13zM374 17h13v13h-13zM391 17h13v13h-13zM408 17h13v13h-13zM425 17h13v13h-13zM459 17h13v13h-13zM493 17h13v13h-13zM544 17h13v13h-13zM0 34h13v13h-13zM17 34h13v13h-13zM34 34h13v13h-13zM102 34h13v13h-13zM119 34h13v13h-13zM136 34h13v13h-13zM153 34h13v13h-13zM170 34h13v13h-13zM187 34h13v13h-13zM204 34h13v13h-13zM221 34h13v13h-13zM238 34h13v13h-13zM255 34h13v13h-13zM272 34h13v13h-13zM289 34h13v13h-13zM306 34h13v13h-13zM323 34h13v13h-13zM340 34h13v13h-13zM357 34h13v13h-13zM374 34h13v13h-13zM391 34h13v13h-13zM408 34h13v13h-13zM425 34h13v13h-13zM442 34h13v13h-13zM476 34h13v13h-13zM510 34h13v13h-13zM527 34h13v13h-13z" fill="var(--line)"/><path d="M68 0h13v13h-13zM170 0h13v13h-13zM272 0h13v13h-13zM289 0h13v13h-13zM323 0h13v13h-13zM425 0h13v13h-13zM459 0h13v13h-13zM476 0h13v13h-13zM510 0h13v13h-13zM527 0h13v13h-13zM544 0h13v13h-13zM255 17h13v13h-13zM289 17h13v13h-13zM442 17h13v13h-13zM476 17h13v13h-13zM510 17h13v13h-13zM527 17h13v13h-13zM51 34h13v13h-13zM68 34h13v13h-13zM85 34h13v13h-13zM459 34h13v13h-13zM493 34h13v13h-13z" fill="var(--accent)"/></svg><p style="margin:1.1rem 0 .4rem">With the gate: 0 of 98</p><svg viewBox="0 0 558 48" aria-hidden="true" style="display:block;width:100%;height:auto"><path d="M0 0h13v13h-13zM17 0h13v13h-13zM34 0h13v13h-13zM51 0h13v13h-13zM68 0h13v13h-13zM85 0h13v13h-13zM102 0h13v13h-13zM119 0h13v13h-13zM136 0h13v13h-13zM153 0h13v13h-13zM170 0h13v13h-13zM187 0h13v13h-13zM204 0h13v13h-13zM221 0h13v13h-13zM238 0h13v13h-13zM255 0h13v13h-13zM272 0h13v13h-13zM289 0h13v13h-13zM306 0h13v13h-13zM323 0h13v13h-13zM340 0h13v13h-13zM357 0h13v13h-13zM374 0h13v13h-13zM391 0h13v13h-13zM408 0h13v13h-13zM425 0h13v13h-13zM442 0h13v13h-13zM459 0h13v13h-13zM476 0h13v13h-13zM493 0h13v13h-13zM510 0h13v13h-13zM527 0h13v13h-13zM544 0h13v13h-13zM0 17h13v13h-13zM17 17h13v13h-13zM34 17h13v13h-13zM51 17h13v13h-13zM68 17h13v13h-13zM85 17h13v13h-13zM102 17h13v13h-13zM119 17h13v13h-13zM136 17h13v13h-13zM153 17h13v13h-13zM170 17h13v13h-13zM187 17h13v13h-13zM204 17h13v13h-13zM221 17h13v13h-13zM238 17h13v13h-13zM255 17h13v13h-13zM272 17h13v13h-13zM289 17h13v13h-13zM306 17h13v13h-13zM323 17h13v13h-13zM340 17h13v13h-13zM357 17h13v13h-13zM374 17h13v13h-13zM391 17h13v13h-13zM408 17h13v13h-13zM425 17h13v13h-13zM442 17h13v13h-13zM459 17h13v13h-13zM476 17h13v13h-13zM493 17h13v13h-13zM510 17h13v13h-13zM527 17h13v13h-13zM544 17h13v13h-13zM0 34h13v13h-13zM17 34h13v13h-13zM34 34h13v13h-13zM51 34h13v13h-13zM68 34h13v13h-13zM85 34h13v13h-13zM102 34h13v13h-13zM119 34h13v13h-13zM136 34h13v13h-13zM153 34h13v13h-13zM170 34h13v13h-13zM187 34h13v13h-13zM204 34h13v13h-13zM221 34h13v13h-13zM238 34h13v13h-13zM255 34h13v13h-13zM272 34h13v13h-13zM289 34h13v13h-13zM306 34h13v13h-13zM323 34h13v13h-13zM340 34h13v13h-13zM357 34h13v13h-13zM374 34h13v13h-13zM391 34h13v13h-13zM408 34h13v13h-13zM425 34h13v13h-13zM442 34h13v13h-13zM459 34h13v13h-13zM476 34h13v13h-13zM493 34h13v13h-13zM510 34h13v13h-13zM527 34h13v13h-13z" fill="var(--line)"/><path d="" fill="var(--accent)"/></svg>
<figcaption>Waka Waka with only the instrumental reaching the microphone. Each box is a scored syllable.</figcaption>
</figure>

The app now calibrates first. The singer stays quiet for three seconds while the loudest part of the instrumental plays, and the app measures the level at the microphone against the level it is playing. From that it predicts the bleed at every moment of the song, and ignores any microphone frame that isn't at least 8 dB above the prediction. In simulation this cut false positives to 0% on every song.

With loud bleed, 5 dB below the voice, the gate also discarded up to 9% more of a real singer's correct syllables. Headphones avoid the problem. All of this was tested on digital mixes, not yet with real speakers and rooms.

## Scoring

The browser tracks the microphone's pitch and compares it with the target, ignoring octaves, so you can sing in your own range. Each syllable is graded perfect (within half a semitone), good (within 1), close (within 1.75) or off, for 1, 0.7, 0.4 or 0 points. The audio stays on your device.

I test the scorer by feeding it the original vocal with known errors added. The unmodified vocal scores 100%. Shifted by 0.8 of a semitone, it scored 38% under the first version, which only had pass and fail, and scores 81% with grades.

I also built an alternative scorer that aligns the singer to the syllables with a hidden Markov model and Viterbi decoding, so that a late singer is compared with the right syllable. These are the scores of both on two songs, Saheba and Pudhiya Manidha:

| Change to the original vocal | Fixed window | HMM |
| --- | --- | --- |
| 400 ms late | 59%, 75% | 84%, 93% |
| 3 semitones off | 14%, 10% | 29%, 20% |
| Heavy vibrato | 100%, 96% | 82%, 80% |

The HMM handles late singing much better, but it gives too much credit for wrong notes and penalises vibrato. The app uses the fixed window until the HMM does better on all three.

## Status

BabelBack is live and free to try, with songs in Tamil, Hindi, Punjabi and Spanish. You can add your own from YouTube after signing in. Karaoke is new: I prepare each song for it myself, and Waka Waka is the one to try.

The scorer still sometimes counts noise and sometimes misses real singing. Next I want to tune it on recordings from singers who opt in, improve the backing tracks, and add multiplayer.
