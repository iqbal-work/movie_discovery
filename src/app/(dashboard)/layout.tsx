// Dashboard layout - for authenticated user pages (profile, favorites, etc.)

import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { requireAuth } from "@/lib/session";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { DashboardNavbar } from "@/components/layout/dashboard-navbar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Ensure user is authenticated — redirects to /login if not
  await requireAuth();

  // Get full session for passing user data to client components
  const session = await getServerSession(authOptions);

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      <DashboardNavbar user={session?.user} />
      {/* pt-16 offsets the fixed navbar; md:ml-60 offsets the fixed DashboardSidebar (w-60) */}
      <div className="flex-1 pt-16">
        <DashboardSidebar />
        <main className="min-w-0 p-4 md:p-8 md:ml-60 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
