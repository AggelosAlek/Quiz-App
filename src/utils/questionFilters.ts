import type { Question } from "../types/types";
import { normalize } from "./matchAnswer";

// Admin question list. Text, because that's what a <select> gives; "" = any.
export interface Filters {
  search: string;
  multiplier: string;
  competition: string; // a competition id, or GENERAL
}

export const NO_FILTERS: Filters = {
  search: "",
  multiplier: "",
  competition: "",
};

// Questions without a competition. Ids only have letters, numbers and "-",
// so this can never be the id of a real one.
export const GENERAL = "_general";

export function hasFilters(filters: Filters): boolean {
  return (
    filters.search.trim() !== "" ||
    filters.multiplier !== "" ||
    filters.competition !== ""
  );
}

// A question must pass every filter that is set
export function matchesFilters(question: Question, filters: Filters): boolean {
  const { search, multiplier, competition } = filters;
  const ids = question.competitionIds ?? [];

  if (multiplier && question.multiplier !== Number(multiplier)) return false;
  if (competition === GENERAL && ids.length > 0) return false;
  if (competition && competition !== GENERAL && !ids.includes(competition)) {
    return false;
  }

  // ignores case and accents, like the game does with answers
  const wanted = normalize(search);
  return (
    normalize(question.text).includes(wanted) ||
    normalize(question.answer).includes(wanted)
  );
}
