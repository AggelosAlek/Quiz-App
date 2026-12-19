// Question counts per multiplier tier, e.g. { "1": 1, "2": 1, "3": 1 }.
// Firestore map keys are always strings, so the keys are typed as strings.
export type MultiplierCounts = Record<string, number>; // { 1: count, 2: count, 3: count }

export interface Category {
  id: number; // Firestore document id, e.g. "geography"
  name: string;
  icon: string; // key understood by <CategoryIcon />, e.g. "earth"
  order: number;
  multipliers: MultiplierCounts; // default question counts for this category
}

export interface Question {
  id: string;
  categoryId: number;
  multiplier: 1 | 2 | 3;
  text: string;
  answer: string;
  options?: string[]; // only for multiple-choice style questions
  imageUrl?: string; // logo / manager / player questions
}

// What the player picked on the configure page (this is what gets persisted)
export interface SelectedCategory {
  id: number;
  name: string;
  multipliers: MultiplierCounts;
  icon: string;
}

export interface Player {
  name: string;
  score: number;
  helpers: {
    doublePoints: boolean | "disabled";
    fiftyFifty: boolean | "disabled";
  };
}
