// Question counts per multiplier tier, e.g. { "1": 1, "2": 1, "3": 1 }.
// Firestore map keys are always strings, so the keys are typed as strings.
export type MultiplierCounts = Record<string, number>; // { 1: count, 2: count, 3: count }

export interface Category {
  // These are exactly the fields firestore.rules allows on a category
  id: number; // also the Firestore document id, as text: 1 -> "1"
  name: string;
  icon: string; // a key of CATEGORY_ICONS (src/utils/categoryIcons.ts), e.g. "earth"
  multipliers: MultiplierCounts; // default question counts for this category
}

export interface Question {
  id: string;
  categoryId: number;
  multiplier: 1 | 2 | 3;
  text: string;
  answer: string;
  top5?: Top5Entry[]; // only for top 5 questions, in rank order
  options?: string[]; // only for multiple-choice style questions
  imageUrl?: string; // logo / manager / player questions
  // what the question is about, e.g. ["premier-league", "champions-league"].
  // Left out = a general question, used only in matches without a competition
  competitionIds?: string[];
}

// A league or tournament a question can be about. Separate from Category:
// the category says how a question works, the competition what it's about.
export interface Competition {
  id: string; // also the Firestore document id, made from the name: "premier-league"
  name: string;
}

// One place in a top 5. value is free text, shown next to the name:
// "27 goals", "€222m". An object, not a pair of arrays, so the name and
// its value can't get out of step.
export interface Top5Entry {
  name: string;
  value?: string;
}

// What the player picked on the configure page (this is what gets persisted)
export interface SelectedCategory {
  id: number;
  name: string;
  multipliers: MultiplierCounts;
  icon: string;
}

export type SelectedCompetition = string | null;

export interface Player {
  name: string;
  score: number;
  helpers: {
    doublePoints: boolean | "disabled";
    fiftyFifty: boolean | "disabled";
  };
}
