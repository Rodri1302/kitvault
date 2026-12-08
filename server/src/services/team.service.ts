import { prisma } from "../lib/prisma.js";
import type { CreateTeamInput } from "../schemas/team.schema.js";
import { HttpError } from "../utils/http-error.js";

const teamSelect = {
  id: true,
  name: true,
  country: true,
  primaryColor: true,
  secondaryColor: true,
} as const;

export function listTeams() {
  return prisma.team.findMany({ select: teamSelect, orderBy: { name: "asc" } });
}

export async function createTeam(input: CreateTeamInput) {
  const existing = await prisma.team.findFirst({
    where: { name: { equals: input.name, mode: "insensitive" } },
    select: { id: true },
  });
  if (existing) {
    throw new HttpError(409, "A team with this name already exists", {
      name: ["A team with this name already exists"],
    });
  }

  return prisma.team.create({
    data: {
      name: input.name,
      country: input.country ?? null,
      primaryColor: input.primaryColor,
      secondaryColor: input.secondaryColor,
    },
    select: teamSelect,
  });
}
