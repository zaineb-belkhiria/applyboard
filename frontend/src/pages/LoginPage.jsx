import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import FormField from "../components/FormField";
import AuthShell from "../components/AuthShell";
import { toFieldErrors } from "../lib/errors";
import { ui } from "../lib/ui";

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
    <AuthShell title="Welcome back" subtitle="Log in to continue your application journey.">
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <FormField label="E-mail" name="email" type="email" value={form.email}
          onChange={onChange} error={fieldErrors.email} autoComplete="email" placeholder="you@example.com" />
        <FormField label="Password" name="password" type="password" value={form.password}
          onChange={onChange} error={fieldErrors.password} autoComplete="current-password" placeholder="••••••••" />

        {error && !hasFieldErrors && <p className={ui.alert}>{error}</p>}

        <button disabled={submitting} className={`${ui.btnPrimary} w-full`}>
          {submitting ? "Logging in…" : <>Log in <ArrowRight className="size-4" /></>}
        </button>

        <p className="text-center text-sm text-muted">
          New to ApplyBoard?{" "}
          <Link to="/signup" className="font-medium text-brand hover:underline">Create an account</Link>
        </p>
      </form>
    </AuthShell>
  );
}
