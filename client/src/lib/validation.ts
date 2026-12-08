/**
 * Client-side validation (mirrors the server rules so users get instant feedback).
 * The server validates again - never trust the client.
 */
import { z } from "zod";
import { SHIRT_SIZES, SHIRT_STATUSES } from "./constants";

export type FieldErrors = Record<string, string>;

/** Converts a ZodError into { field: "first message" }. */
export function toFieldErrors(error: z.ZodError): FieldErrors {
  const result: FieldErrors = {};
  for (const issue of error.issues) {
    const field = issue.path.join(".") || "form";
    if (!result[field]) result[field] = issue.message;
  }
  return result;
}

const email = z.string().trim().min(1, "Email is required").email("Enter a valid email address");

export const signInFormSchema = z.object({
  email,
  password: z.string().min(1, "Password is required"),
});

export const registerFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(60, "Name must be at most 60 characters"),
    email,
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(72, "Password must be at most 72 characters"),
    confirmPassword: z.string().min(1, "Please repeat the password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

/** All shirt form values are strings because they come from <input>/<select>. */
export const shirtFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(120, "Title must be at most 120 characters"),
  teamId: z.string(),
  season: z.string().trim().max(20, "Season must be at most 20 characters"),
  size: z.enum(SHIRT_SIZES, { errorMap: () => ({ message: "Choose a size" }) }),
  price: z
    .string()
    .trim()
    .min(1, "Price is required")
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a valid price with up to 2 decimals (e.g. 49.99)")
    .refine((value) => Number(value) <= 100000, "Price is too high"),
  status: z.enum(SHIRT_STATUSES, { errorMap: () => ({ message: "Choose a status" }) }),
  imageUrl: z
    .string()
    .trim()
    .max(500, "Image URL is too long")
    .refine(
      (value) => value === "" || /^https?:\/\/\S+$/i.test(value),
      "Enter a valid http(s) URL",
    ),
  description: z.string().trim().max(2000, "Description must be at most 2000 characters"),
});

/** Raw values kept in the form state (selects and inputs always hold strings). */
export type ShirtFormValues = Record<keyof z.input<typeof shirtFormSchema>, string>;

export const teamFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Team name must be at least 2 characters")
    .max(60, "Team name must be at most 60 characters"),
  country: z.string().trim().max(60, "Country must be at most 60 characters"),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Pick a color"),
  secondaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Pick a color"),
});

export type TeamFormValues = z.input<typeof teamFormSchema>;
