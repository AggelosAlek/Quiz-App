import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import type { Question, SelectedCategory } from "../types/types";
import { db } from "../firebase";

export type QuestionInput = Omit<Question, "id">;

const questionsCollection = collection(db, "Questions");

// ---- Reading ----

export async function fetchQuestionsByCategory(
  categoryId: number,
): Promise<Question[]> {
  const categoryQuery = query(
    questionsCollection,
    where("categoryId", "==", categoryId),
  );
  const snapshot = await getDocs(categoryQuery);

  // Firestore keeps the id outside the data, so put the two together
  return snapshot.docs.map(
    (document) => ({ id: document.id, ...document.data() }) as Question,
  );
}

// The questions for a whole match. All categories load at the same time.
export async function fetchQuestionsForSetup(
  selectedCategories: SelectedCategory[],
  seenQuestionIds: string[],
): Promise<Question[]> {
  const questionsPerCategory = await Promise.all(
    selectedCategories.map(async (category) => {
      const allQuestions = await fetchQuestionsByCategory(category.id);
      return pickQuestions(category, allQuestions, seenQuestionIds);
    }),
  );

  return questionsPerCategory.flat(); // one list instead of a list per category
}

// Picks random questions, as many per multiplier as the players chose.
// Questions not seen in earlier matches come first. Seen ones only fill the
// gaps, starting with the one seen longest ago (seenQuestionIds is oldest first).
// category.multipliers looks like { "1": 2, "2": 1, "3": 1 }
function pickQuestions(
  category: SelectedCategory,
  allQuestions: Question[],
  seenQuestionIds: string[],
): Question[] {
  return Object.entries(category.multipliers).flatMap(([multiplier, count]) => {
    const matchingQuestions = allQuestions.filter(
      (question) => question.multiplier === Number(multiplier),
    );
    const shuffled = shuffle(matchingQuestions);
    const unseen = shuffled.filter(
      (question) => !seenQuestionIds.includes(question.id),
    );
    const seen = shuffled
      .filter((question) => seenQuestionIds.includes(question.id))
      .sort(
        (a, b) => seenQuestionIds.indexOf(a.id) - seenQuestionIds.indexOf(b.id),
      );
    const pickedQuestions = [...unseen, ...seen].slice(0, count);

    if (pickedQuestions.length < count) {
      throw new Error(
        `"${category.id}" needs ${count} question(s) at ${multiplier}x but only has ${pickedQuestions.length}`,
      );
    }
    return pickedQuestions;
  });
}

// ---- Writing (admin only) ----

export async function createQuestion(input: QuestionInput): Promise<string> {
  const newDocument = await addDoc(questionsCollection, input);
  return newDocument.id;
}

// setDoc replaces the whole question, so a removed image or options really go away
export const updateQuestion = (id: string, input: QuestionInput) =>
  setDoc(doc(db, "Questions", id), input);

export const deleteQuestion = (id: string) =>
  deleteDoc(doc(db, "Questions", id));

// ---- Helpers ----

// Returns a shuffled copy (Fisher-Yates): goes from the last item to the first
// and swaps each one with a random item at or before it
function shuffle<T>(items: T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[randomIndex]] = [
      shuffled[randomIndex],
      shuffled[index],
    ];
  }
  return shuffled;
}
