import bcrypt from "bcryptjs";
import { type DefaultSession, type NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";

import { db } from "~/server/db";

declare module "next-auth" {
  interface Session extends DefaultSession {
    user: { id: string } & DefaultSession["user"];
  }
}

const credentialsSchema = z.object({
  matricNo: z.string().trim().toUpperCase().min(1),
  password: z.string().min(1),
});

export const authConfig = {
  pages: { signIn: "/sign-in" },
  trustHost: true, // needed for `next start` and hosting outside Vercel
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      credentials: { matricNo: {}, password: {} },
      authorize: async (raw) => {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;

        const student = await db.student.findUnique({
          where: { matricNo: parsed.data.matricNo },
        });
        if (!student) return null;

        const ok = await bcrypt.compare(
          parsed.data.password,
          student.passwordHash,
        );
        if (!ok) return null;

        return { id: student.id, name: student.name, email: student.email };
      },
    }),
  ],
  callbacks: {
    session: ({ session, token }) => ({
      ...session,
      user: { ...session.user, id: token.sub ?? "" },
    }),
  },
} satisfies NextAuthConfig;
