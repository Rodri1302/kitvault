import type { ExpressAuthConfig } from "@auth/express";
import Credentials from "@auth/express/providers/credentials";
import GitHub from "@auth/express/providers/github";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { signInSchema } from "../schemas/user.schema.js";
import { env, isGitHubEnabled } from "./env.js";

const clientOrigin = new URL(env.CLIENT_URL).origin;

const providers: ExpressAuthConfig["providers"] = [
  // Email + password. Passwords are stored as bcrypt hashes (see user.service.ts).
  Credentials({
    name: "Email and password",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const parsed = signInSchema.safeParse(credentials);
      if (!parsed.success) return null;

      const { email, password } = parsed.data;
      const user = await prisma.user.findUnique({ where: { email } });
      if (!user?.passwordHash) return null;

      const passwordMatches = await bcrypt.compare(password, user.passwordHash);
      if (!passwordMatches) return null;

      return { id: user.id, name: user.name, email: user.email, image: user.image };
    },
  }),
];

// Optional OAuth provider: only enabled when AUTH_GITHUB_ID and AUTH_GITHUB_SECRET are set.
if (isGitHubEnabled) {
  providers.push(
    GitHub({
      clientId: env.AUTH_GITHUB_ID,
      clientSecret: env.AUTH_GITHUB_SECRET,
    }),
  );
}

/**
 * Auth.js configuration shared by:
 *  - the `/auth/*` routes (sign in, sign out, session, callbacks)
 *  - `getSession()` in the `requireAuth` middleware.
 */
export const authConfig: ExpressAuthConfig = {
  basePath: "/auth",
  secret: env.AUTH_SECRET,
  trustHost: true,
  adapter: PrismaAdapter(prisma),
  // The Credentials provider only works with JWT sessions
  // (the session is stored in an encrypted, http-only cookie).
  session: { strategy: "jwt" },
  providers,
  callbacks: {
    // Expose the user id in the session so the API knows who owns what.
    session({ session, token }) {
      if (token?.sub && session.user) {
        session.user.id = token.sub;
      }
      return session;
    },
    // Allow redirects back to the React app (a different origin than the API).
    redirect({ url, baseUrl }) {
      if (url.startsWith("/")) return `${clientOrigin}${url}`;
      try {
        const { origin } = new URL(url);
        if (origin === clientOrigin || origin === baseUrl) return url;
      } catch {
        // Invalid URL: fall back to the client below.
      }
      return clientOrigin;
    },
  },
};
