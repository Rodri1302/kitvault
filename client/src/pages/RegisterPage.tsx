import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { AuthLayout } from "../components/AuthLayout";
import { Field } from "../components/ui/Field";
import { FullPageSpinner, Spinner } from "../components/ui/Spinner";
import { useAuth } from "../hooks/useAuth";
import { registerFormSchema, toFieldErrors, type FieldErrors } from "../lib/validation";

const FIELDS = [
  { name: "name", label: "Name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  {
    name: "password",
    label: "Password",
    type: "password",
    autoComplete: "new-password",
    hint: "At least 8 characters",
  },
  {
    name: "confirmPassword",
    label: "Repeat password",
    type: "password",
    autoComplete: "new-password",
  },
] as const;

type FieldName = (typeof FIELDS)[number]["name"];

export default function RegisterPage() {
  const { status, register } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState<Record<FieldName, string>>({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (status === "loading") return <FullPageSpinner />;
  if (status === "authenticated") return <Navigate to="/shirts" replace />;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const result = registerFormSchema.safeParse(values);
    if (!result.success) {
      setErrors(toFieldErrors(result.error));
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const { name, email, password } = result.data;
      await register({ name, email, password });
      navigate("/shirts", { replace: true });
    } catch (error) {
      if (error instanceof ApiError && error.details) {
        setErrors(error.fieldErrors);
      } else {
        setFormError(error instanceof Error ? error.message : "Could not create the account");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start listing your football shirts in seconds."
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {formError && (
          <p className="alert alert-error" role="alert">
            {formError}
          </p>
        )}

        {FIELDS.map((field) => (
          <Field
            key={field.name}
            id={field.name}
            label={field.label}
            error={errors[field.name]}
            hint={"hint" in field ? field.hint : undefined}
            required
          >
            <input
              id={field.name}
              name={field.name}
              type={field.type}
              autoComplete={field.autoComplete}
              value={values[field.name]}
              onChange={handleChange}
              aria-invalid={Boolean(errors[field.name])}
              aria-describedby={`${field.name}-message`}
            />
          </Field>
        ))}

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting && <Spinner size="sm" />}
          Create account
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
