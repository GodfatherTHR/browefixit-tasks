import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/app/Sidebar";
import { Department } from "@/lib/types";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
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
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar
        profile={profile}
        departments={departments}
        isAdmin={profile.role === "admin"}
      />
      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}
