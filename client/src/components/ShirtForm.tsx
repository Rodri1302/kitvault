import { useState, type ChangeEvent, type FormEvent } from "react";
import { ApiError } from "../api/client";
import { useTeams } from "../hooks/useTeams";
import { SHIRT_SIZES, SHIRT_STATUSES, STATUS_LABELS } from "../lib/constants";
import { formatPrice } from "../lib/format";
import { validateShirtForm } from "../lib/shirt-form";
import type { FieldErrors, ShirtFormValues } from "../lib/validation";
import type { ShirtInput } from "../types";
import { ShirtVisual } from "./ShirtVisual";
import { TeamQuickCreate } from "./TeamQuickCreate";
import { Field } from "./ui/Field";
import { Spinner } from "./ui/Spinner";

interface ShirtFormProps {
  initialValues: ShirtFormValues;
  submitLabel: string;
  isSubmitting: boolean;
  serverError: ApiError | null;
  onSubmit: (input: ShirtInput) => void;
  onCancel: () => void;
}

/** Create / edit form with client-side validation and a live preview. */
export function ShirtForm({
  initialValues,
  submitLabel,
  isSubmitting,
  serverError,
  onSubmit,
  onCancel,
}: ShirtFormProps) {
  const [values, setValues] = useState<ShirtFormValues>(initialValues);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [showTeamForm, setShowTeamForm] = useState(false);
  // Server errors are hidden as soon as the user edits the form again.
  const [dismissedServerError, setDismissedServerError] = useState<ApiError | null>(null);
  const teamsQuery = useTeams();

  const activeServerError =
    serverError && serverError !== dismissedServerError ? serverError : null;
  const serverFieldErrors = activeServerError?.fieldErrors ?? {};
  const errorFor = (field: keyof ShirtFormValues) => errors[field] ?? serverFieldErrors[field];

  function updateValues(next: ShirtFormValues) {
    setValues(next);
    // After the first submit attempt, re-validate on every change.
    if (submitted) {
      const result = validateShirtForm(next);
      setErrors(result.ok ? {} : result.errors);
    }
    if (serverError) setDismissedServerError(serverError);
  }

  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = event.target;
    updateValues({ ...values, [name]: value });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    const result = validateShirtForm(values);
    if (!result.ok) {
      setErrors(result.errors);
      // Move focus to the first invalid field.
      const firstField = Object.keys(result.errors)[0];
      document.getElementById(`shirt-${firstField}`)?.focus();
      return;
    }
    setErrors({});
    onSubmit(result.input);
  }

  const teams = teamsQuery.data ?? [];
  const selectedTeam = teams.find((team) => team.id === values.teamId) ?? null;
  const previewPrice = Number(values.price);
  const generalError =
    activeServerError && Object.keys(serverFieldErrors).length === 0
      ? activeServerError.message
      : null;

  /** Common props for every input so labels, errors and aria attributes stay in sync. */
  const inputProps = (field: keyof ShirtFormValues) => ({
    id: `shirt-${field}`,
    name: field,
    value: values[field],
    onChange: handleChange,
    "aria-invalid": Boolean(errorFor(field)),
    "aria-describedby": `shirt-${field}-message`,
  });

  return (
    <form className="shirt-form" onSubmit={handleSubmit} noValidate>
      <div className="shirt-form-fields card">
        {generalError && (
          <p className="alert alert-error" role="alert">
            {generalError}
          </p>
        )}

        <Field
          id="shirt-title"
          label="Title"
          error={errorFor("title")}
          required
          hint="e.g. Home shirt 2024/25 - Pedri #8"
        >
          <input {...inputProps("title")} maxLength={120} autoComplete="off" />
        </Field>

        <Field
          id="shirt-teamId"
          label="Team"
          error={errorFor("teamId")}
          hint={teamsQuery.isError ? "Could not load teams" : undefined}
        >
          <div className="input-with-button">
            <select {...inputProps("teamId")} disabled={teamsQuery.isPending}>
              <option value="">{teamsQuery.isPending ? "Loading teams..." : "No team"}</option>
              {teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </select>
            {!showTeamForm && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowTeamForm(true)}
              >
                + New team
              </button>
            )}
          </div>
        </Field>

        {showTeamForm && (
          <TeamQuickCreate
            onCancel={() => setShowTeamForm(false)}
            onCreated={(team) => {
              setValues((previous) => ({ ...previous, teamId: team.id }));
              setShowTeamForm(false);
            }}
          />
        )}

        <div className="form-grid">
          <Field id="shirt-season" label="Season" error={errorFor("season")} hint="e.g. 2024/25">
            <input {...inputProps("season")} maxLength={20} autoComplete="off" />
          </Field>

          <Field id="shirt-size" label="Size" error={errorFor("size")} required>
            <select {...inputProps("size")}>
              {SHIRT_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </Field>

          <Field id="shirt-price" label="Price (€)" error={errorFor("price")} required>
            <input
              {...inputProps("price")}
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              placeholder="49.99"
            />
          </Field>

          <Field id="shirt-status" label="Status" error={errorFor("status")} required>
            <select {...inputProps("status")}>
              {SHIRT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field
          id="shirt-imageUrl"
          label="Image URL"
          error={errorFor("imageUrl")}
          hint="Optional link to a photo (https://...)"
        >
          <input {...inputProps("imageUrl")} type="url" placeholder="https://" autoComplete="off" />
        </Field>

        <Field
          id="shirt-description"
          label="Description"
          error={errorFor("description")}
          hint={`${values.description.length}/2000 characters`}
        >
          <textarea
            {...inputProps("description")}
            rows={5}
            maxLength={2000}
            placeholder="Condition, printing, extras..."
          />
        </Field>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting && <Spinner size="sm" />}
            {submitLabel}
          </button>
        </div>
      </div>

      <aside className="shirt-form-preview card" aria-label="Preview">
        <p className="eyebrow">Preview</p>
        <ShirtVisual
          imageUrl={values.imageUrl.trim() || null}
          team={selectedTeam}
          alt={values.title || "Shirt preview"}
          size="lg"
        />
        <p className="eyebrow">{selectedTeam?.name ?? "No team"}</p>
        <h3>{values.title.trim() || "Untitled shirt"}</h3>
        <p className="preview-meta">
          Size {values.size}
          {values.season.trim() && ` · ${values.season.trim()}`}
        </p>
        <p className="shirt-card-price">
          {values.price && Number.isFinite(previewPrice) ? formatPrice(previewPrice) : "€ --"}
        </p>
      </aside>
    </form>
  );
}
