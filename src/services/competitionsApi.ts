import { db } from "../firebase";
import {
  collection,
  doc,
  getDocs,
  runTransaction,
  updateDoc,
} from "firebase/firestore";
import type { Competition } from "../types/types";

export async function fetchCompetitions(): Promise<Competition[]> {
  const snapshot = await getDocs(collection(db, "Competitions"));
  const competitions = snapshot.docs.map(
    (document) => document.data() as Competition,
  );

  return competitions.sort((first, second) =>
    first.name.localeCompare(second.name),
  );
}

// "Premier League" -> "premier-league", "Σούπερ Λίγκα" -> "σουπερ-λιγκα".
// \p{L} keeps letters of any alphabet, so Greek names don't come out empty.
export function competitionIdFromName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .normalize("NFD") // splits "ú" into "u" + a separate accent
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-") // spaces, "/" and the like become "-"
    .replace(/^-+|-+$/g, ""); // no "-" at the start or end
}

// ---- Writing (admin only) ----

// Questions store this id, so it must never change: see renameCompetition.
export async function createCompetition(
  competition: Competition,
): Promise<void> {
  const reference = doc(db, "Competitions", competition.id);

  // read first, so an existing competition is never replaced
  await runTransaction(db, async (transaction) => {
    const existing = await transaction.get(reference);
    if (existing.exists()) {
      throw new Error(`"${competition.name}" already exists`);
    }
    transaction.set(reference, competition);
  });
}

// Only the name changes. The id stays as it was created, so every question
// that uses this competition keeps working without being touched.
export async function renameCompetition(
  id: Competition["id"],
  name: string,
): Promise<void> {
  await updateDoc(doc(db, "Competitions", id), { name });
}
