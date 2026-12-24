import { db } from "../firebase";
import { collection, doc, getDocs, runTransaction } from "firebase/firestore";
import type { Category } from "../types/types";

export async function fetchCategories(): Promise<Category[]> {
  const snapshot = await getDocs(collection(db, "Categories"));
  const categories = snapshot.docs.map(
    (document) => document.data() as Category,
  );

  // smallest id first
  return categories.sort((first, second) => first.id - second.id);
}

// ---- Writing (admin only) ----

// The document id is the category id as text ("8"), like the existing ones.
// Taking a whole Category means TypeScript refuses a missing field; the
// rules in firestore.rules check it again on Firebase's side.
export async function createCategory(category: Category): Promise<void> {
  const reference = doc(db, "Categories", String(category.id));

  // A plain setDoc would silently replace a category that already has this
  // id. The transaction reads first and only writes if the id is free.
  await runTransaction(db, async (transaction) => {
    const existing = await transaction.get(reference);
    if (existing.exists()) {
      throw new Error(`A category with id ${category.id} already exists`);
    }
    transaction.set(reference, category);
  });
}
