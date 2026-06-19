import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Profile, DepartmentMember } from "./types";

// Get the current user's profile (redirects to login if not authed)
export async function getCurrentProfile(): Promise<Profile> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) {
    redirect("/login");
  }

  return profile as Profile;
}

// Get the current user's departments
export async function getCurrentDepartments(): Promise<DepartmentMember[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data } = await supabase
    .from("department_members")
    .select("*, departments(*)")
    .eq("user_id", user.id);

  return (data || []) as DepartmentMember[];
}

// Convenience: profile + departments + admin flag
export async function getAppContext() {
  const profile = await getCurrentProfile();
  const departments = await getCurrentDepartments();
  return {
    profile,
    departments,
    isAdmin: profile.role === "admin",
  };
}
