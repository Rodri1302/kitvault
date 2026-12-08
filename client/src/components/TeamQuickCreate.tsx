import { useState, type ChangeEvent, type KeyboardEvent } from "react";
import { ApiError } from "../api/client";
import { useCreateTeam } from "../hooks/useTeams";
import type { Team } from "../types";
import {
  teamFormSchema,
  toFieldErrors,
  type FieldErrors,
  type TeamFormValues,
} from "../lib/validation";
import { ShirtIcon } from "./ShirtIcon";
import { Field } from "./ui/Field";
import { Spinner } from "./ui/Spinner";

interface TeamQuickCreateProps {
  onCreated: (team: Team) => void;
  onCancel: () => void;
}

const INITIAL_VALUES: TeamFormValues = {
  name: "",
  country: "",
  // <input type="color"> works with lowercase hex values
  primaryColor: "#0b7a3e",
  secondaryColor: "#ffffff",
};

/**
 * Small inline form to add a team that is not in the list yet.
 * It is rendered inside the shirt <form>, so it uses a div (nested forms are not allowed).
 */
export function TeamQuickCreate({ onCreated, onCancel }: TeamQuickCreateProps) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState<FieldErrors>({});
  const createTeam = useCreateTeam();

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
  }

  function handleSave() {
    const result = teamFormSchema.safeParse(values);
    if (!result.success) {
      setErrors(toFieldErrors(result.error));
      return;
    }
    setErrors({});
    createTeam.mutate(
      {
        name: result.data.name,
        country: result.data.country || null,
        primaryColor: result.data.primaryColor,
        secondaryColor: result.data.secondaryColor,
      },
      {
        onSuccess: (team) => onCreated(team),
        onError: (error) => {
          if (error instanceof ApiError) setErrors(error.fieldErrors);
        },
      },
    );
  }

  // Pressing Enter here must not submit the outer shirt form.
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      handleSave();
    }
  }

  const apiError =
    createTeam.error instanceof ApiError && !createTeam.error.details
      ? createTeam.error.message
      : null;

  return (
    <div className="team-quick-create" role="group" aria-labelledby="new-team-title">
      <div className="team-quick-create-header">
        <ShirtIcon
          className="team-preview"
          primary={values.primaryColor}
          secondary={values.secondaryColor}
        />
        <h3 id="new-team-title">New team</h3>
      </div>
      <div className="form-grid">
        <Field id="team-name" label="Team name" error={errors.name} required>
          <input
            id="team-name"
            name="name"
            value={values.name}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            aria-invalid={Boolean(errors.name)}
            aria-describedby="team-name-message"
            autoFocus
          />
        </Field>
        <Field id="team-country" label="Country" error={errors.country}>
          <input
            id="team-country"
            name="country"
            value={values.country}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            aria-describedby="team-country-message"
          />
        </Field>
        <Field id="team-primary" label="Main color" error={errors.primaryColor}>
          <input
            id="team-primary"
            type="color"
            name="primaryColor"
            value={values.primaryColor}
            onChange={handleChange}
          />
        </Field>
        <Field id="team-secondary" label="Second color" error={errors.secondaryColor}>
          <input
            id="team-secondary"
            type="color"
            name="secondaryColor"
            value={values.secondaryColor}
            onChange={handleChange}
          />
        </Field>
      </div>
      {apiError && (
        <p className="alert alert-error" role="alert">
          {apiError}
        </p>
      )}
      <div className="form-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onCancel}
          disabled={createTeam.isPending}
        >
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={handleSave}
          disabled={createTeam.isPending}
        >
          {createTeam.isPending && <Spinner size="sm" />}
          Save team
        </button>
      </div>
    </div>
  );
}
