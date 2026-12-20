import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { auth } from "../firebase";

export const signIn = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email, password);

export const logOut = () => signOut(auth);

// Calls onChange now and on every login or logout (user is null when logged out).
// Returns a function that stops listening.
export const onAuthChange = (onChange: (user: User | null) => void) =>
  onAuthStateChanged(auth, onChange);
