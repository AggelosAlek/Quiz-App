import { db } from "../firebase";
import { collection, getDocs } from "firebase/firestore";
import type { Category } from "../types/types";

export async function fetchCategories(): Promise<Category[]> {
  const snapshot = await getDocs(collection(db, "Categories"));
  const categories = snapshot.docs.map(
    (document) => document.data() as Category,
  );

  // smallest id first
  return categories.sort((first, second) => first.id - second.id);
}
