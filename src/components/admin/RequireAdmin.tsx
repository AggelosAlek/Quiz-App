import { useEffect, useState, type ReactNode } from "react";
import { Spinner } from "react-bootstrap";
import { FirebaseError } from "firebase/app";
import type { User } from "firebase/auth";
import LoginForm from "./LoginForm";
import { onAuthChange, signIn } from "../../services/authApi";

interface RequireAdminProps {
  children: ReactNode;
}

// Only hides the page. The real protection is in firestore.rules.
function RequireAdmin({ children }: RequireAdminProps) {
  // undefined = still checking, null = signed out
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // runs on load and after every sign in or out; returning it stops listening
  useEffect(() => onAuthChange(setUser), []);

  const handleLogin = async (email: string, password: string) => {
    setError(null);
    setLoading(true);
    try {
      await signIn(email, password);
    } catch (err) {
      const wrongLogin =
        err instanceof FirebaseError && err.code === "auth/invalid-credential";
      setError(
        wrongLogin
          ? "Wrong email or password"
          : "Couldn't sign in, try again later",
      );
    } finally {
      setLoading(false);
    }
  };

  if (user === undefined) {
    return (
      <div className="my-5 text-center">
        <Spinner animation="border" variant="success" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  if (user === null) {
    return <LoginForm error={error} loading={loading} onLogin={handleLogin} />;
  }

  return children;
}

export default RequireAdmin;
