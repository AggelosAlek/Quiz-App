import type { Top5Entry } from "../types/types";
import { normalize } from "./matchAnswer";

// How many names the player has to find. A question can have more entries
// than this when players are tied for the last place: any of them count.
export const TOP5_SIZE = 5;

// The rank of each entry, in the same order. Entries with the same value
// share a rank: values 29, 23, 22, 20, 20, 20 give ranks 1, 2, 3, 4, 4, 4.
// Values are compared like guesses, so "20 goals" and "20 Goals" tie.
// An entry without a value never ties.
export function top5Ranks(entries: Top5Entry[]): number[] {
  const ranks: number[] = [];
  entries.forEach((entry, index) => {
    const previous = entries[index - 1];
    const tied =
      previous?.value !== undefined &&
      entry.value !== undefined &&
      normalize(previous.value) === normalize(entry.value);
    ranks.push(tied ? ranks[index - 1] : index + 1);
  });
  return ranks;
}

// When more players than fit are tied for the last place, only some of them
// count: 1, 2, 3, =4, =4, =4, =4 leaves 2 seats for the four tied at 4th.
// The ones above them must all be found. null = no such tie.
export function lastPlaceTie(
  entries: Top5Entry[],
): { rank: number; seats: number; size: number } | null {
  if (entries.length <= TOP5_SIZE) return null;

  const ranks = top5Ranks(entries);
  const rank = ranks[TOP5_SIZE - 1];
  return {
    rank,
    seats: TOP5_SIZE - rank + 1,
    size: ranks.filter((other) => other === rank).length,
  };
}
