import NextAuth, { type DefaultSession } from "next-auth";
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

export const { handlers, signIn, signOut, auth } = NextAuth({
  // The Auth.js types expect @prisma/client's PrismaClient; ours comes from the
  // generated output dir but is structurally identical.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  adapter: PrismaAdapter(db as any),
  session: { strategy: "database" },
  providers: [
    Google({
      // Google sometimes refuses re-auth without explicit prompt; force account
      // chooser so dev account switching works.
      authorization: { params: { prompt: "select_account" } },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    // Surface handle/nickname on the session so client code can decide
    // whether onboarding is complete without an extra DB roundtrip.
    async session({ session, user }) {
      const dbUser = await db.user.findUnique({
        where: { id: user.id },
        select: { handle: true, nickname: true },
      });
      session.user.id = user.id;
      session.user.handle = dbUser?.handle ?? null;
      session.user.nickname = dbUser?.nickname ?? null;
      return session;
    },
  },
});
