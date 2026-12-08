import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import type { RegisterInput } from "../schemas/user.schema.js";
import { HttpError } from "../utils/http-error.js";

const BCRYPT_ROUNDS = 10;

export async function registerUser({ name, email, password }: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) {
    throw new HttpError(409, "An account with this email already exists", {
      email: ["An account with this email already exists"],
    });
  }

  // Only the hash is stored, never the plain password.
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  return prisma.user.create({
    data: { name, email, passwordHash },
    select: { id: true, name: true, email: true, createdAt: true },
  });
}
