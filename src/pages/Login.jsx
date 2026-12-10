import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err?.message || "Unable to sign in. Please check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-surface-container border border-border rounded-md p-6 sm:p-8">
        <p className="font-label text-label-md text-primary uppercase tracking-wider mb-2">
          Welcome Back
        </p>
        <h1 className="font-editorial italic text-3xl text-on-surface mb-1">
          Sign in to MilGaya
        </h1>
        <p className="font-body text-body-sm text-on-surface-variant mb-6">
          Access your lost &amp; found reports, potential matches, and claims.
        </p>

        {error && (
          <div className="mb-4 rounded bg-error-container text-on-error-container px-3.5 py-2.5 text-sm border border-error/20">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block font-label text-label-md text-on-surface mb-1.5">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded border border-border bg-background px-3.5 py-2 text-sm text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block font-label text-label-md text-on-surface mb-1.5">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded border border-border bg-background px-3.5 py-2 text-sm text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-primary"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-fit inline-flex items-center justify-center rounded-full bg-primary hover:bg-primary-hover disabled:opacity-60 px-6 py-2.5 font-label text-label-lg text-on-primary transition-colors duration-150"
            >
              {submitting ? "Signing in..." : "Sign In"}
            </button>
          </div>
        </form>

        <p className="mt-6 text-sm text-on-surface-variant">
          Don&apos;t have an account?{" "}
          <Link to="/signup" className="text-primary font-medium hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
