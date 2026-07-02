// Main layout group - includes navbar and footer for public pages

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  return (
    <>
      <Navbar user={session?.user} />
      <main className="min-h-screen pt-16">{children}</main>
      <Footer />
    </>
  );
}
