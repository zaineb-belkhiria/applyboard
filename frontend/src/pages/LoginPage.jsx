import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import FormField from "../components/FormField";

// Turns [{ field, message }] into { email: "…", password: "…" }
const toFieldErrors = (errors = []) =>
  Object.fromEntries(errors.map((e) => [e.field, e.message]));

export default function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/board";

  const [form, setForm] = useState({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setSubmitting(true);
    try {
      await login(form);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
      setFieldErrors(toFieldErrors(err.errors));
    } finally {
      setSubmitting(false);
    }
  };

  const hasFieldErrors = Object.keys(fieldErrors).length > 0;

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form
        onSubmit={onSubmit}
        noValidate
        className="w-full max-w-sm space-y-5 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
      >
        <div>
          <p className="text-lg font-bold text-indigo-600">ApplyBoard</p>
          <h1 className="mt-4 text-xl font-semibold">Log in</h1>
          <p className="text-sm text-slate-500">Track your internship applications.</p>
        </div>

        <FormField label="E-mail" name="email" type="email" value={form.email}
          onChange={onChange} error={fieldErrors.email} autoComplete="email" />
        <FormField label="Password" name="password" type="password" value={form.password}
          onChange={onChange} error={fieldErrors.password} autoComplete="current-password" />

        {error && !hasFieldErrors && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
        )}

        <button
          disabled={submitting}
          className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting ? "Logging in…" : "Log in"}
        </button>

        <p className="text-center text-sm text-slate-500">
          No account yet?{" "}
          <Link to="/signup" className="font-medium text-indigo-600 hover:underline">Sign up</Link>
        </p>
      </form>
    </main>
  );
}