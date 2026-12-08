import type { Request, Response } from "express";
import {
  listShirtsQuerySchema,
  type CreateShirtInput,
  type UpdateShirtInput,
} from "../schemas/shirt.schema.js";
import * as shirtService from "../services/shirt.service.js";
import { getCurrentUserId } from "../utils/current-user.js";

/** GET /api/shirts?page=&pageSize=&search=&status=&size=&teamId=&sortBy=&sortOrder= */
export async function list(req: Request, res: Response) {
  const query = listShirtsQuerySchema.parse(req.query);
  const result = await shirtService.listShirts(getCurrentUserId(req), query);
  res.json(result);
}

/** GET /api/shirts/:id */
export async function getById(req: Request, res: Response) {
  const shirt = await shirtService.getShirt(req.params.id, getCurrentUserId(req));
  res.json(shirt);
}

/** POST /api/shirts */
export async function create(req: Request, res: Response) {
  const shirt = await shirtService.createShirt(getCurrentUserId(req), req.body as CreateShirtInput);
  res.status(201).location(`/api/shirts/${shirt.id}`).json(shirt);
}

/** PUT /api/shirts/:id */
export async function replace(req: Request, res: Response) {
  const shirt = await shirtService.replaceShirt(
    req.params.id,
    getCurrentUserId(req),
    req.body as CreateShirtInput,
  );
  res.json(shirt);
}

/** PATCH /api/shirts/:id */
export async function update(req: Request, res: Response) {
  const shirt = await shirtService.updateShirt(
    req.params.id,
    getCurrentUserId(req),
    req.body as UpdateShirtInput,
  );
  res.json(shirt);
}

/** DELETE /api/shirts/:id */
export async function remove(req: Request, res: Response) {
  await shirtService.deleteShirt(req.params.id, getCurrentUserId(req));
  res.status(204).end();
}
