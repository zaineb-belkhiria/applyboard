import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import FormField from "../components/FormField";

const toFieldErrors = (errors = []) =>
  Object.fromEntries(errors.map((e) => [e.field, e.message]));

export default function SignupPage() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/board" replace />;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});

    if (form.confirm !== form.password) {
      setFieldErrors({ confirm: "Passwords don't match." });
      return;
    }

    setSubmitting(true);
    try {
      const { name, email, password } = form;
      await signup({ name, email, password });
      navigate("/board", { replace: true });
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
          <h1 className="mt-4 text-xl font-semibold">Create your account</h1>
          <p className="text-sm text-slate-500">Free, takes 30 seconds.</p>
        </div>

        <FormField label="Name" name="name" value={form.name}
          onChange={onChange} error={fieldErrors.name} autoComplete="name" />
        <FormField label="E-mail" name="email" type="email" value={form.email}
          onChange={onChange} error={fieldErrors.email} autoComplete="email" />
        <FormField label="Password" name="password" type="password" value={form.password}
          onChange={onChange} error={fieldErrors.password} autoComplete="new-password" />
        <FormField label="Confirm password" name="confirm" type="password" value={form.confirm}
          onChange={onChange} error={fieldErrors.confirm} autoComplete="new-password" />

        {error && !hasFieldErrors && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
        )}

        <button
          disabled={submitting}
          className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting ? "Creating account…" : "Sign up"}
        </button>

        <p className="text-center text-sm text-slate-500">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-indigo-600 hover:underline">Log in</Link>
        </p>
      </form>
    </main>
  );
}