/** A source of random numbers in [0, 1). Samplers take one so tests can be repeated exactly. */
export interface RandomSource {
  next(): number;
}

export const mathRandom: RandomSource = { next: () => Math.random() };

/** A small seeded generator (mulberry32): the same seed gives the same numbers. */
export function seededRandom(seed: number): RandomSource {
  let state = seed >>> 0;
  return {
    next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
      mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
      return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    },
  };
}

/** A uniformly random integer from 0 to upperBound − 1. */
export function randomInteger(random: RandomSource, upperBound: number): number {
  return Math.floor(random.next() * upperBound);
}

export function randomElement<Item>(random: RandomSource, items: readonly Item[]): Item {
  if (items.length === 0) throw new Error("Cannot choose from an empty list");
  return items[randomInteger(random, items.length)];
}

/** The numbers 0 to count − 1 in random order (Fisher–Yates). */
export function shuffledRange(random: RandomSource, count: number): number[] {
  const order = Array.from({ length: count }, (_, index) => index);
  for (let index = count - 1; index > 0; index--) {
    const swapWith = randomInteger(random, index + 1);
    [order[index], order[swapWith]] = [order[swapWith], order[index]];
  }
  return order;
}
