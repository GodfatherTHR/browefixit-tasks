import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { updateProfileName, uploadProfileAvatar } from "./actions";
import { formatDateTime } from "@/lib/utils";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/login");

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-ink mb-8">Profile</h1>

      <div className="space-y-6">
        {/* Avatar section */}
        <Card className="p-6">
          <h2 className="font-semibold text-ink mb-4">Profile Picture</h2>
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
            <Avatar
              name={profile.full_name}
              src={profile.avatar_url}
              size="lg"
            />
            <form action={uploadProfileAvatar} className="space-y-3">
              <input
                type="file"
                name="avatar"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="block w-full text-sm text-muted file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"
                required
              />
              <p className="text-xs text-muted">
                JPEG, PNG, WebP or GIF. Max 2MB.
              </p>
              <Button type="submit" size="sm">
                Upload
              </Button>
            </form>
          </div>
        </Card>

        {/* Name section */}
        <Card className="p-6">
          <h2 className="font-semibold text-ink mb-4">Display Name</h2>
          <form action={updateProfileName} className="space-y-4">
            <Input
              type="text"
              name="fullName"
              defaultValue={profile.full_name || ""}
              placeholder="Your full name"
              required
            />
            <Button type="submit" size="sm">
              Save
            </Button>
          </form>
        </Card>

        {/* Account info */}
        <Card className="p-6">
          <h2 className="font-semibold text-ink mb-4">Account Info</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Email</dt>
              <dd className="text-ink font-medium break-all text-right">{profile.email || user.email}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Member since</dt>
              <dd className="text-ink">{formatDateTime(profile.created_at)}</dd>
            </div>
          </dl>
        </Card>
      </div>
    </div>
  );
}
