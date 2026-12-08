import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import FormField from "../components/FormField";
import AuthShell from "../components/AuthShell";
import { toFieldErrors } from "../lib/errors";
import { ui } from "../lib/ui";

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
    <AuthShell title="Create your account" subtitle="Free, and it takes 30 seconds.">
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <FormField label="Name" name="name" value={form.name}
          onChange={onChange} error={fieldErrors.name} autoComplete="name" placeholder="Zaineb Belkhiria" />
        <FormField label="E-mail" name="email" type="email" value={form.email}
          onChange={onChange} error={fieldErrors.email} autoComplete="email" placeholder="you@example.com" />
        <FormField label="Password" name="password" type="password" value={form.password}
          onChange={onChange} error={fieldErrors.password} autoComplete="new-password" placeholder="At least 8 characters" />
        <FormField label="Confirm password" name="confirm" type="password" value={form.confirm}
          onChange={onChange} error={fieldErrors.confirm} autoComplete="new-password" placeholder="••••••••" />

        {error && !hasFieldErrors && <p className={ui.alert}>{error}</p>}

        <button disabled={submitting} className={`${ui.btnPrimary} w-full`}>
          {submitting ? "Creating account…" : <>Create account <ArrowRight className="size-4" /></>}
        </button>

        <p className="text-center text-sm text-muted">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-brand hover:underline">Log in</Link>
        </p>
      </form>
    </AuthShell>
  );
}
