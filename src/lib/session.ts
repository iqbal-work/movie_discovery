// Server-side session helper - get current user from NextAuth

import { redirect } from "next/navigation";
import { getServerSession, type DefaultSession } from "next-auth";
import { authOptions } from "@/lib/auth";

type SessionUser = {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: string;
};

type FullSession = DefaultSession & {
  user: SessionUser;
};

export async function getCurrentUser() {
  const session = (await getServerSession(authOptions)) as FullSession | null;
  return session?.user ?? null;
}

export async function getFullSession() {
  return (await getServerSession(authOptions)) as FullSession | null;
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

export async function requireAdmin() {
  const session = await getFullSession();
  if (!session?.user) {
    redirect("/login?callbackUrl=/admin");
  }
  if (session.user.role !== "ADMIN") {
    redirect("/");
  }
  return session;
}
