import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import type {
  CreateShirtInput,
  ListShirtsQuery,
  UpdateShirtInput,
} from "../schemas/shirt.schema.js";
import { HttpError } from "../utils/http-error.js";

const shirtInclude = { team: true } satisfies Prisma.ShirtInclude;
type ShirtWithTeam = Prisma.ShirtGetPayload<{ include: typeof shirtInclude }>;

/** Shape sent to the client. Fields are listed explicitly so nothing private leaks. */
export function toShirtResponse(shirt: ShirtWithTeam) {
  return {
    id: shirt.id,
    title: shirt.title,
    description: shirt.description,
    status: shirt.status,
    size: shirt.size,
    price: shirt.price.toNumber(),
    season: shirt.season,
    imageUrl: shirt.imageUrl,
    teamId: shirt.teamId,
    team: shirt.team
      ? {
          id: shirt.team.id,
          name: shirt.team.name,
          country: shirt.team.country,
          primaryColor: shirt.team.primaryColor,
          secondaryColor: shirt.team.secondaryColor,
        }
      : null,
    createdAt: shirt.createdAt,
    updatedAt: shirt.updatedAt,
  };
}

function buildOrderBy(
  sortBy: ListShirtsQuery["sortBy"],
  sortOrder: ListShirtsQuery["sortOrder"],
): Prisma.ShirtOrderByWithRelationInput {
  switch (sortBy) {
    case "price":
      return { price: sortOrder };
    case "title":
      return { title: sortOrder };
    case "updatedAt":
      return { updatedAt: sortOrder };
    case "createdAt":
    default:
      return { createdAt: sortOrder };
  }
}

async function assertTeamExists(teamId: string | null | undefined) {
  if (!teamId) return;
  const team = await prisma.team.findUnique({ where: { id: teamId }, select: { id: true } });
  if (!team) {
    throw new HttpError(400, "Validation failed", { teamId: ["The selected team does not exist"] });
  }
}

/**
 * Loads a shirt and checks that it belongs to the user.
 * 404 if it does not exist, 403 if it belongs to someone else.
 */
async function findOwnedShirt(id: string, userId: string) {
  const shirt = await prisma.shirt.findUnique({ where: { id }, include: shirtInclude });
  if (!shirt) {
    throw new HttpError(404, "Shirt not found");
  }
  if (shirt.userId !== userId) {
    throw new HttpError(403, "Forbidden: this shirt belongs to another user");
  }
  return shirt;
}

export async function listShirts(userId: string, query: ListShirtsQuery) {
  const { page, pageSize, search, status, size, teamId, sortBy, sortOrder } = query;

  // Every query is scoped to the current user.
  const where: Prisma.ShirtWhereInput = { userId };
  if (status) where.status = status;
  if (size) where.size = size;
  if (teamId) where.teamId = teamId;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
      { season: { contains: search, mode: "insensitive" } },
      { team: { is: { name: { contains: search, mode: "insensitive" } } } },
    ];
  }

  const [total, shirts] = await prisma.$transaction([
    prisma.shirt.count({ where }),
    prisma.shirt.findMany({
      where,
      include: shirtInclude,
      // Secondary sort by id keeps pagination stable when values are equal.
      orderBy: [buildOrderBy(sortBy, sortOrder), { id: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return {
    data: shirts.map((shirt) => toShirtResponse(shirt)),
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

export async function getShirt(id: string, userId: string) {
  const shirt = await findOwnedShirt(id, userId);
  return toShirtResponse(shirt);
}

export async function createShirt(userId: string, input: CreateShirtInput) {
  await assertTeamExists(input.teamId);

  // Fields are copied one by one: the owner always comes from the session,
  // never from the request body (mass-assignment protection).
  const shirt = await prisma.shirt.create({
    data: {
      title: input.title,
      description: input.description ?? null,
      status: input.status,
      size: input.size,
      price: input.price,
      season: input.season ?? null,
      imageUrl: input.imageUrl ?? null,
      teamId: input.teamId ?? null,
      userId,
    },
    include: shirtInclude,
  });
  return toShirtResponse(shirt);
}

/** PUT: replaces every editable field (missing optional fields become null). */
export async function replaceShirt(id: string, userId: string, input: CreateShirtInput) {
  await findOwnedShirt(id, userId);
  await assertTeamExists(input.teamId);

  const shirt = await prisma.shirt.update({
    where: { id },
    data: {
      title: input.title,
      description: input.description ?? null,
      status: input.status,
      size: input.size,
      price: input.price,
      season: input.season ?? null,
      imageUrl: input.imageUrl ?? null,
      teamId: input.teamId ?? null,
    },
    include: shirtInclude,
  });
  return toShirtResponse(shirt);
}

/** PATCH: only updates the fields that were sent. */
export async function updateShirt(id: string, userId: string, input: UpdateShirtInput) {
  await findOwnedShirt(id, userId);
  if (input.teamId !== undefined) await assertTeamExists(input.teamId);

  const shirt = await prisma.shirt.update({
    where: { id },
    data: {
      title: input.title,
      description: input.description,
      status: input.status,
      size: input.size,
      price: input.price,
      season: input.season,
      imageUrl: input.imageUrl,
      teamId: input.teamId,
    },
    include: shirtInclude,
  });
  return toShirtResponse(shirt);
}

export async function deleteShirt(id: string, userId: string) {
  await findOwnedShirt(id, userId);
  await prisma.shirt.delete({ where: { id } });
}
