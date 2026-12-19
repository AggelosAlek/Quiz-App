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

export async function fetchQuestionsForSetup(
  selected: SelectedCategory[],
): Promise<Question[]> {
  const perCategory = await Promise.all(
    selected.map(async (sel) => {
      const snap = await getDocs(
        query(collection(db, "Questions"), where("categoryId", "==", sel.id)),
      );
      const pool = snap.docs.map(
        (d) => ({ id: d.id, ...d.data() }) as Question,
      );

      return Object.entries(sel.multipliers).flatMap(([tier, count]) => {
        const picked = shuffle(
          pool.filter((q) => q.multiplier === Number(tier)),
        ).slice(0, count);

        if (picked.length < count) {
          throw new Error(
            `"${sel.id}" needs ${count} question(s) at ${tier}x but only has ${picked.length}`,
          );
        }
        return picked;
      });
    }),
  );

  return perCategory.flat();
}

export async function fetchQuestionsByCategory(
  categoryId: number,
): Promise<Question[]> {
  const q = query(
    collection(db, "Questions"),
    where("categoryId", "==", categoryId),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Question);
}

export async function createQuestion(input: QuestionInput): Promise<string> {
  const ref = await addDoc(collection(db, "Questions"), input);
  console.log(ref);
  return ref.id;
}

// setDoc replaces the whole question, so a removed image or options really go away
export const updateQuestion = (id: string, input: QuestionInput) =>
  setDoc(doc(db, "Questions", id), input);

export const deleteQuestion = (id: string) =>
  deleteDoc(doc(db, "Questions", id));

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
