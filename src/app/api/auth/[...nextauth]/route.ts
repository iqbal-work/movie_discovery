// NextAuth route handler for App Router
// Handles /api/auth/* endpoints

import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
