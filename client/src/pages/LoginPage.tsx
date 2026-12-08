import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AuthLayout } from "../components/AuthLayout";
import { Field } from "../components/ui/Field";
import { FullPageSpinner, Spinner } from "../components/ui/Spinner";
import { useAuth } from "../hooks/useAuth";
import { useProviders } from "../hooks/useProviders";
import { DEMO_CREDENTIALS } from "../lib/constants";
import { signInFormSchema, toFieldErrors, type FieldErrors } from "../lib/validation";

type LocationState = { from?: { pathname: string; search?: string } } | null;

export default function LoginPage() {
  const { status, signIn, signInWithGitHub } = useAuth();
  const providers = useProviders();
  const location = useLocation();
  const navigate = useNavigate();

  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const from = (location.state as LocationState)?.from;
  const redirectTo = from ? `${from.pathname}${from.search ?? ""}` : "/shirts";

  if (status === "loading") return <FullPageSpinner />;
  if (status === "authenticated") return <Navigate to={redirectTo} replace />;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const result = signInFormSchema.safeParse(values);
    if (!result.success) {
      setErrors(toFieldErrors(result.error));
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      await signIn(result.data.email, result.data.password);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Could not sign in");
    } finally {
      setSubmitting(false);
    }
  }

  const githubEnabled = Boolean(providers.data?.github);

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to manage your football shirt inventory.">
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="alert alert-error" role="alert">
            {formError}
          </p>
        )}

        <Field id="email" label="Email" error={errors.email} required>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={handleChange}
            aria-invalid={Boolean(errors.email)}
            aria-describedby="email-message"
          />
        </Field>

        <Field id="password" label="Password" error={errors.password} required>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={values.password}
            onChange={handleChange}
            aria-invalid={Boolean(errors.password)}
            aria-describedby="password-message"
          />
        </Field>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting && <Spinner size="sm" />}
          Sign in
        </button>
      </form>

      {githubEnabled && (
        <>
          <div className="divider">
            <span>or</span>
          </div>
          <button
            type="button"
            className="btn btn-dark btn-block"
            onClick={() => void signInWithGitHub()}
          >
            Continue with GitHub
          </button>
        </>
      )}

      <div className="demo-box">
        <p>
          <strong>Demo account:</strong> {DEMO_CREDENTIALS.email} / {DEMO_CREDENTIALS.password}
        </p>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            setValues({ ...DEMO_CREDENTIALS });
            setErrors({});
          }}
        >
          Fill in
        </button>
      </div>

      <p className="auth-switch">
        No account yet? <Link to="/register">Create one</Link>
      </p>
    </AuthLayout>
  );
}
