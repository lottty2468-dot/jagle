import type { NextAuthOptions, User } from "next-auth";
import GithubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;

type Role = "admin" | "user";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  providers: [
    // Demo credentials provider: 로컬 데모용, 임의 이메일로 로그인 허용
    CredentialsProvider({
      name: "Demo",
      credentials: {
        email: { label: "Email", type: "email" },
        name: { label: "Name", type: "text" },
      },
      async authorize(credentials) {
        const email = credentials?.email?.trim();
        const name = credentials?.name?.trim() || "Demo User";
        if (!email) return null;
        const user: User & { role?: Role } = {
          id: `demo-${Buffer.from(email).toString("hex").slice(0, 8)}`,
          email,
          name,
        };
        user.role = ADMIN_EMAIL && email.toLowerCase() === ADMIN_EMAIL.toLowerCase() ? "admin" : "user";
        return user;
      },
    }),
    // OAuth providers (env 설정 시 자동 활성화)
    ...(process.env.GITHUB_ID && process.env.GITHUB_SECRET
      ? [
          GithubProvider({
            clientId: process.env.GITHUB_ID,
            clientSecret: process.env.GITHUB_SECRET,
          }),
        ]
      : []),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.email = user.email;
        token.name = user.name;
        const role = (user as User & { role?: Role }).role;
        token.role = (role as Role | undefined) ?? (token as any).role ?? "user";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.email = token.email as string | undefined;
        session.user.name = token.name as string | undefined;
        session.user.role = (token as any).role ?? "user";
      }
      return session;
    },
  },
};
