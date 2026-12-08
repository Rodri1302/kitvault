import type { Request, Response } from "express";
import type { CreateTeamInput } from "../schemas/team.schema.js";
import * as teamService from "../services/team.service.js";

/** GET /api/teams */
export async function list(_req: Request, res: Response) {
  res.json(await teamService.listTeams());
}

/** POST /api/teams */
export async function create(req: Request, res: Response) {
  const team = await teamService.createTeam(req.body as CreateTeamInput);
  res.status(201).json(team);
}
