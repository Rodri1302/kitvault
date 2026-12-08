import { z } from "zod";
import { emptyToNull } from "./helpers.js";

const hexColor = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Color must be a hex value like #1A2B3C")
  .transform((value) => value.toUpperCase());

export const createTeamSchema = z.object({
  name: z
    .string({
      required_error: "Team name is required",
      invalid_type_error: "Team name must be a string",
    })
    .trim()
    .min(2, "Team name must be at least 2 characters")
    .max(60, "Team name must be at most 60 characters"),
  country: z.preprocess(
    emptyToNull,
    z.string().trim().max(60, "Country must be at most 60 characters").nullable().optional(),
  ),
  primaryColor: hexColor.default("#1F2937"),
  secondaryColor: hexColor.default("#FFFFFF"),
});

export type CreateTeamInput = z.infer<typeof createTeamSchema>;
