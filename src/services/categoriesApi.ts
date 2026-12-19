import { db } from "../firebase";
import { collection, getDocs } from "firebase/firestore";
import type { Category } from "../types/types";

export async function fetchCategories(): Promise<Category[]> {
  const querySnapshot = await getDocs(collection(db, "Categories"));
  const categories: Category[] = [];

  querySnapshot.forEach((doc) => {
    categories.push(doc.data() as Category);
  });

  // console.log(categories);

  // sort categories numerically by id
  return categories.sort((a, b) => a.id - b.id);
}
