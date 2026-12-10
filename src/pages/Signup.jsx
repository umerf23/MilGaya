import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Signup() {
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await signUp(email.trim(), password);
      if (data?.session) {
        navigate("/", { replace: true });
      } else {
        setNotice("Account created. Please check your email to confirm your address before signing in.");
      }
    } catch (err) {
      setError(err?.message || "Unable to create account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-surface-container border border-border rounded-md p-6 sm:p-8">
        <p className="font-label text-label-md text-primary uppercase tracking-wider mb-2">
          Join MilGaya
        </p>
        <h1 className="font-editorial italic text-3xl text-on-surface mb-1">
          Create your account
        </h1>
        <p className="font-body text-body-sm text-on-surface-variant mb-6">
          Report lost or found items across Rawalpindi and Islamabad.
        </p>

        {error && (
          <div className="mb-4 rounded bg-error-container text-on-error-container px-3.5 py-2.5 text-sm border border-error/20">
            {error}
          </div>
        )}

        {notice && (
          <div className="mb-4 rounded bg-success-container text-on-success-container px-3.5 py-2.5 text-sm border border-success/20">
            {notice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="signup-email" className="block font-label text-label-md text-on-surface mb-1.5">
              Email Address
            </label>
            <input
              id="signup-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded border border-border bg-background px-3.5 py-2 text-sm text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="signup-password" className="block font-label text-label-md text-on-surface mb-1.5">
              Password
            </label>
            <input
              id="signup-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full rounded border border-border bg-background px-3.5 py-2 text-sm text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label htmlFor="signup-confirm" className="block font-label text-label-md text-on-surface mb-1.5">
              Confirm Password
            </label>
            <input
              id="signup-confirm"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              className="w-full rounded border border-border bg-background px-3.5 py-2 text-sm text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-primary"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-fit inline-flex items-center justify-center rounded-full bg-primary hover:bg-primary-hover disabled:opacity-60 px-6 py-2.5 font-label text-label-lg text-on-primary transition-colors duration-150"
            >
              {submitting ? "Creating account..." : "Create Account"}
            </button>
          </div>
        </form>

        <p className="mt-6 text-sm text-on-surface-variant">
          Already have an account?{" "}
          <Link to="/login" className="text-primary font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
