import type { ReactNode } from "react";

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  required?: boolean;
  children: ReactNode;
}

/** Label + control + validation message. Controls should use `aria-describedby={`${id}-message`}`. */
export function Field({ id, label, error, hint, required, children }: FieldProps) {
  return (
    <div className={`field${error ? " has-error" : ""}`}>
      <label htmlFor={id}>
        {label}
        {required && (
          <span className="required" aria-hidden="true">
            {" "}
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p className="field-error" id={`${id}-message`}>
          {error}
        </p>
      ) : hint ? (
        <p className="field-hint" id={`${id}-message`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
