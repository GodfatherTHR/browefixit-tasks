import { redirect } from "next/navigation";
import dynamic from "next/dynamic";
import { createClient } from "@/lib/supabase/server";
import { Department } from "@/lib/types";

const Sidebar = dynamic(
  () => import("@/components/app/Sidebar").then((m) => m.Sidebar)
);

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Load profile + departments
  const [{ data: profile }, { data: deptMembers }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase
      .from("department_members")
      .select("departments(*)")
      .eq("user_id", user.id),
  ]);

  if (!profile) {
    redirect("/login");
  }

  const departments: Department[] =
    (deptMembers?.map((m: any) => m.departments).filter(Boolean) as Department[]) ||
    [];

  return (
    <div className="flex flex-col lg:flex-row min-h-screen glass-app-bg app-glass-shell">
      <Sidebar
        profile={profile}
        departments={departments}
        isAdmin={profile.role === "admin"}
      />
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}
