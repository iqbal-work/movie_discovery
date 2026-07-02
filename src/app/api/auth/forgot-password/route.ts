// Forgot password API - sends reset email
// POST /api/auth/forgot-password

import { NextResponse } from "next/server";
import { z } from "zod";
import crypto from "crypto";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    const emailSchema = z.string().email();
    const validated = emailSchema.safeParse(email);

    if (!validated.success) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    // Always return success to prevent email enumeration
    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      // Generate reset token
      const token = crypto.randomBytes(32).toString("hex");
      const expires = new Date(Date.now() + 3600000); // 1 hour

      await prisma.verificationToken.create({
        data: { identifier: email, token, expires },
      });

      // TODO: Send email via Nodemailer
      // For now, just log in development
      if (process.env.NODE_ENV === "development") {
        console.log(`Password reset token for ${email}: ${token}`);
      }
    }

    return NextResponse.json({ message: "If the email exists, a reset link has been sent" });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
  }
}
