import { Alert, Button, Form } from "react-bootstrap";
import { IoLockClosedOutline } from "react-icons/io5";

interface LoginFormProps {
  error: string | null;
  loading: boolean;
  onLogin: (email: string, password: string) => void;
}

function LoginForm({ error, loading, onLogin }: LoginFormProps) {
  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault(); // without this the page reloads
    const data = new FormData(e.currentTarget);
    onLogin(String(data.get("email")), String(data.get("password")));
  };

  return (
    <section className="container login" data-bs-theme="dark">
      <div className="login-card">
        <div className="login-icon">
          <IoLockClosedOutline />
        </div>
        <h3>Admin</h3>

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="email">
            <Form.Label>Email</Form.Label>
            <Form.Control
              type="email"
              name="email"
              autoComplete="username"
              required
            />
          </Form.Group>

          <Form.Group className="mb-4" controlId="password">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              name="password"
              autoComplete="current-password"
              required
            />
          </Form.Group>

          {error && <Alert variant="danger">{error}</Alert>}

          <Button
            variant="success"
            type="submit"
            className="w-100"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </Form>
      </div>
    </section>
  );
}

export default LoginForm;
