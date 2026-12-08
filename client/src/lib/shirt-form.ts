import type { Shirt, ShirtInput } from "../types";
import {
  shirtFormSchema,
  toFieldErrors,
  type FieldErrors,
  type ShirtFormValues,
} from "./validation";

export const EMPTY_SHIRT_FORM: ShirtFormValues = {
  title: "",
  teamId: "",
  season: "",
  size: "M",
  price: "",
  status: "AVAILABLE",
  imageUrl: "",
  description: "",
};

/** Shirt from the API -> values for the (pre-filled) edit form. */
export function toShirtFormValues(shirt: Shirt): ShirtFormValues {
  return {
    title: shirt.title,
    teamId: shirt.teamId ?? "",
    season: shirt.season ?? "",
    size: shirt.size,
    price: shirt.price.toFixed(2),
    status: shirt.status,
    imageUrl: shirt.imageUrl ?? "",
    description: shirt.description ?? "",
  };
}

/** Validates the form and converts it into the JSON body expected by the API. */
export function validateShirtForm(
  values: ShirtFormValues,
): { ok: true; input: ShirtInput } | { ok: false; errors: FieldErrors } {
  const result = shirtFormSchema.safeParse(values);
  if (!result.success) {
    return { ok: false, errors: toFieldErrors(result.error) };
  }
  const data = result.data;
  return {
    ok: true,
    input: {
      title: data.title,
      teamId: data.teamId || null,
      season: data.season || null,
      size: data.size,
      price: Number(data.price),
      status: data.status,
      imageUrl: data.imageUrl || null,
      description: data.description || null,
    },
  };
}
