import { ShirtSize, ShirtStatus } from "@prisma/client";
import { z } from "zod";
import { emptyToNull, emptyToUndefined } from "./helpers.js";

const hasAtMostTwoDecimals = (value: number) =>
  Math.abs(Math.round(value * 100) - value * 100) < 1e-6;

const optionalText = (max: number, label: string) =>
  z.preprocess(
    emptyToNull,
    z.string().trim().max(max, `${label} must be at most ${max} characters`).nullable().optional(),
  );

/**
 * Body accepted when creating (POST) or replacing (PUT) a shirt.
 * Unknown keys such as `id`, `userId` or `createdAt` are stripped by Zod,
 * which protects against mass assignment.
 */
export const createShirtSchema = z.object({
  title: z
    .string({ required_error: "Title is required", invalid_type_error: "Title must be a string" })
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(120, "Title must be at most 120 characters"),
  description: optionalText(2000, "Description"),
  status: z
    .nativeEnum(ShirtStatus, {
      errorMap: () => ({ message: "Status must be AVAILABLE, RESERVED or SOLD" }),
    })
    .default(ShirtStatus.AVAILABLE),
  size: z.nativeEnum(ShirtSize, {
    errorMap: () => ({ message: "Size must be one of XS, S, M, L, XL, XXL" }),
  }),
  price: z
    .number({ required_error: "Price is required", invalid_type_error: "Price must be a number" })
    .min(0, "Price cannot be negative")
    .max(100000, "Price is too high")
    .refine(hasAtMostTwoDecimals, "Price can have at most 2 decimals"),
  season: optionalText(20, "Season"),
  imageUrl: z.preprocess(
    emptyToNull,
    z
      .string()
      .trim()
      .max(500, "Image URL is too long")
      .url("Image URL must be a valid URL")
      .refine((url) => /^https?:\/\//i.test(url), "Image URL must start with http:// or https://")
      .nullable()
      .optional(),
  ),
  teamId: z.preprocess(emptyToNull, z.string().min(1).nullable().optional()),
});

/** Body accepted by PATCH: every field is optional, but at least one is required. */
export const updateShirtSchema = createShirtSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, "Provide at least one field to update");

export const SHIRT_SORT_FIELDS = ["createdAt", "updatedAt", "price", "title"] as const;

/** Query string accepted by GET /api/shirts. */
export const listShirtsQuerySchema = z.object({
  page: z.coerce.number().int().min(1, "page must be >= 1").default(1),
  pageSize: z.coerce.number().int().min(1).max(50, "pageSize must be <= 50").default(9),
  search: z.preprocess(emptyToUndefined, z.string().trim().max(100).optional()),
  status: z.preprocess(emptyToUndefined, z.nativeEnum(ShirtStatus).optional()),
  size: z.preprocess(emptyToUndefined, z.nativeEnum(ShirtSize).optional()),
  teamId: z.preprocess(emptyToUndefined, z.string().optional()),
  sortBy: z.enum(SHIRT_SORT_FIELDS).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export type CreateShirtInput = z.infer<typeof createShirtSchema>;
export type UpdateShirtInput = z.infer<typeof updateShirtSchema>;
export type ListShirtsQuery = z.infer<typeof listShirtsQuerySchema>;
