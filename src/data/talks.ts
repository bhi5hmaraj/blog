// Talks and explainers, newest first. The talks page shows all of them, the home page the latest talks.
export interface Talk {
  /** YouTube video id. */
  id: string;
  title: string;
  /** A short hook, shown large in place of the title, which then moves to the details line. */
  headline?: string;
  /** Where, when, with whom and how long. */
  details: string;
  /** May contain links, as HTML. */
  blurb: string;
}

export const talks: Talk[] = [
  {
    id: "rglc4gOcAJc",
    title: "Inside the event horizon",
    headline: "AI hype or the real thing? How to check for yourself",
    details: "EAGx Delhi, December 2025 · with Aditya Prasad · 53 min",
    blurb:
      "How we make sense of fast AI progress without falling for the hype. We start with signals anyone can check, like the money, the energy use and how long a task AI can finish. Then we use a simple loop (observe, orient, decide, act) to work out what to do about it.",
  },
  {
    id: "AeFOU_YVX5U",
    title: "Intro to tabletop exercises and Simulacra demo",
    headline: "Practise the crisis before it happens",
    details: "EAGx Delhi, December 2025 · with Alisha · 57 min",
    blurb:
      'A crisis has many players, each with their own goals. Alisha explains how tabletop exercises let you practise one, using that week\'s IndiGo flight chaos. Then we play <a href="/projects/simulacra/">Simulacra</a> live, on an AI sabotage crisis and on Delhi\'s air pollution. The picture is poor, so try 1080p.',
  },
  {
    id: "ne6FnYpkWNY",
    title: "Intro to post-AGI economics",
    headline: "Your wages after AGI, explained with a lemonade stand",
    details: "Electric Sheep · posted January 2026 · 39 min",
    blurb:
      'What happens to wages when AI can do the work? It depends on whether AI replaces labour or still needs it. I explain why with a lemonade stand and a barber shop, then get to Baumol, Jevons and Piketty. I\'m not an economist, just curious. There\'s also an <a href="https://post-agi-econ.netlify.app/">interactive explainer</a>.',
  },
  {
    id: "pK3CBL6VQNs",
    title: "AGI: What, When, and Why It Matters",
    details: "Pint Sized Insights at Portal, Bangalore · April 2025 · 72 min",
    blurb:
      'An introduction for people new to AI. What do we mean by AGI, what can today\'s models and robots do, what might go wrong, and how do you judge the claims people make about it? <a href="https://docs.google.com/presentation/d/1tCL6Mff5pDfCwcwsie6C8PtecvkE7rdlenrKippIwIA/edit?usp=sharing">Slides</a>.',
  },
];

export const explainers: Talk[] = [
  {
    id: "xuv7hjPmrB4",
    title: "Gradual disempowerment and an open application ecosystem",
    details: "Group discussion · May 2025 · 85 min",
    blurb:
      "I walk through how AI could make elites self-sufficient, and the group pushes back: won't cheap AI empower people instead? Then I make the case for open AI applications that work together, the way Nextcloud is an open alternative to Google Drive.",
  },
  {
    id: "tqDbmdiOmnA",
    title: "Gradual disempowerment recap and Sensemaker intro",
    details: "July 2025 · 15 min",
    blurb:
      "Part one of two, drawn by hand. A short recap of the risk, then the idea of squeezing it from both sides: empower people from the bottom, improve governance from the top.",
  },
  {
    id: "4xf7KiWRDg0",
    title: "Sensemaker and Dialectic",
    details: "July 2025 · 13 min",
    blurb:
      "Part two. How Sensemaker would help people, small businesses and NGOs make sense of their own data, and how Dialectic would build on it as a laboratory for policymakers.",
  },
];
