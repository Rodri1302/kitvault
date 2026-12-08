/** Turns "" (or only spaces) into null, so optional text fields can be cleared. */
export const emptyToNull = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? null : value;

/** Turns "" into undefined, used for optional query-string filters. */
export const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;
