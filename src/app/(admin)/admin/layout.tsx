// Admin layout - protected admin area
// Lives in its own (admin) route group so it does NOT inherit the (dashboard)
// layout (which would render the DashboardSidebar on top of the AdminSidebar).

import { requireAdmin } from "@/lib/session";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { DashboardNavbar } from "@/components/layout/dashboard-navbar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Ensures user is authenticated AND has ADMIN role — redirects otherwise
  const session = await requireAdmin();

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      <DashboardNavbar user={session.user} />
      {/* pt-16 offsets the fixed navbar; md:ml-60 offsets the fixed AdminSidebar (w-60) */}
      <div className="flex-1 pt-16">
        <AdminSidebar />
        <main className="min-w-0 p-4 md:p-8 md:ml-60 overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
