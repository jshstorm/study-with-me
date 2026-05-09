import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";

import { db } from "@/lib/db";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      handle: string | null;
      nickname: string | null;
    } & DefaultSession["user"];
  }
}

// JWT module augmentation can't resolve cleanly through pnpm's hoisting in
// this setup, so we read `token.id` via cast in the session callback below.

const isDev = process.env.NODE_ENV === "development";
const hasGoogle = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

export const { handlers, signIn, signOut, auth } = NextAuth({
  // Adapter is still used to persist Account rows for OAuth account linking.
  // Sessions themselves live in JWT cookies because the Credentials provider
  // doesn't support database session storage.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  adapter: PrismaAdapter(db as any),
  session: { strategy: "jwt" },
  providers: [
    ...(hasGoogle
      ? [
          Google({
            authorization: { params: { prompt: "select_account" } },
          }),
        ]
      : []),
    ...(isDev
      ? [
          Credentials({
            id: "dev",
            name: "Dev",
            credentials: {
              email: { label: "Email", type: "email" },
            },
            async authorize(credentials) {
              const email = String(credentials?.email ?? "")
                .trim()
                .toLowerCase();
              if (!email || !email.includes("@")) return null;

              const existing = await db.user.findUnique({ where: { email } });
              if (existing) {
                return {
                  id: existing.id,
                  email: existing.email,
                  name: existing.name,
                  image: existing.image,
                };
              }

              const local = email.split("@")[0] ?? "user";
              const created = await db.user.create({
                data: { email, name: local },
              });
              return {
                id: created.id,
                email: created.email,
                name: created.name,
                image: created.image,
              };
            },
          }),
        ]
      : []),
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user?.id) (token as { id?: string }).id = user.id;
      return token;
    },
    async session({ session, token }) {
      const userId = (token as { id?: string }).id;
      if (!userId || !session.user) return session;

      const dbUser = await db.user.findUnique({
        where: { id: userId },
        select: { handle: true, nickname: true, image: true },
      });
      session.user.id = userId;
      session.user.handle = dbUser?.handle ?? null;
      session.user.nickname = dbUser?.nickname ?? null;
      if (dbUser?.image) session.user.image = dbUser.image;
      return session;
    },
  },
});
