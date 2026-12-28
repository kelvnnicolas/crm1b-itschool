import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { requireSession } from "@/lib/supabase/server";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile, user } = await requireSession();
  return (
    <div className="flex h-dvh">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <Topbar name={profile.full_name || user.email || "Minha conta"} />
        <main className="flex-1 overflow-y-auto p-4 md:p-7">{children}</main>
      </div>
    </div>
  );
}
