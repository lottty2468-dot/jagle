import NextAuth, { DefaultSession } from "next-auth";

// 세션 객체에 role을 추가하기 위한 타입 보강
declare module "next-auth" {
  interface Session {
    user?: DefaultSession["user"] & {
      role?: "admin" | "user";
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role?: "admin" | "user";
  }
}

