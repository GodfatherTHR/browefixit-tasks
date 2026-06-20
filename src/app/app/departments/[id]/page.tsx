import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getAppContext } from "@/lib/auth";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Avatar } from "@/components/ui/Avatar";
import { AddMemberDialog } from "@/components/app/AddMemberDialog";
import { CreateBoardDialog } from "@/components/app/CreateBoardDialog";
import { timeAgo } from "@/lib/utils";

export default async function DepartmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { profile, isAdmin } = await getAppContext();
  const supabase = await createClient();

  // Load department
  const { data: department } = await supabase
    .from("departments")
    .select("*")
    .eq("id", id)
    .single();
  if (!department) {
    return (
      <div className="p-8 text-center max-w-7xl mx-auto">
        <div className="space-y-3">
          <svg className="h-12 w-12 mx-auto text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4" />
            <path d="M12 16h.01" />
          </svg>
          <h2 className="text-xl font-semibold text-ink">Department not found</h2>
          <p className="text-muted">
            This department doesn&apos;t exist or has been removed.
          </p>
          <Link
            href="/app/departments"
            className="text-brand-500 mt-2 inline-flex items-center gap-1 hover:underline"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Back to departments
          </Link>
        </div>
      </div>
    );
  }

  // Check access: admin or member
  const { data: myMembership } = await supabase
    .from("department_members")
    .select("role")
    .eq("department_id", id)
    .eq("user_id", profile.id)
    .single();
  const isMember = !!myMembership;
  const canManage = isAdmin || myMembership?.role === "manager";

  if (!isMember && !isAdmin) {
    return (
      <div className="p-8 text-center max-w-7xl mx-auto">
        <div className="space-y-3">
          <svg className="h-12 w-12 mx-auto text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
          <h2 className="text-xl font-semibold text-ink">No access</h2>
          <p className="text-muted">
            You don&apos;t have permission to view this department.
            Contact your admin to be added as a member.
          </p>
          <Link
            href="/app/departments"
            className="text-brand-500 mt-2 inline-flex items-center gap-1 hover:underline"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
            Back to departments
          </Link>
        </div>
      </div>
    );
  }

  // Progress
  const { data: progress } = await supabase
    .from("v_department_progress")
    .select("*")
    .eq("department_id", id)
    .single();

  // Members
  const { data: members } = await supabase
    .from("department_members")
    .select("*, profiles(*)")
    .eq("department_id", id)
    .order("joined_at", { ascending: true });

  // Boards
  const { data: boards } = await supabase
    .from("boards")
    .select("*, lists(id)")
    .eq("department_id", id)
    .eq("is_archived", false)
    .order("created_at", { ascending: true });

  // Recent tasks in this department
  const boardIds = (boards || []).map((b) => b.id);
  let recentTasks: any[] = [];
  if (boardIds.length > 0) {
    const { data: lists } = await supabase
      .from("lists")
      .select("id, board_id")
      .in("board_id", boardIds);
    const listIds = (lists || []).map((l) => l.id);
    if (listIds.length > 0) {
      const { data: tasks } = await supabase
        .from("tasks")
        .select("*, assigned_profile:profiles!tasks_assigned_to_fkey(full_name, avatar_url)")
        .in("list_id", listIds)
        .order("updated_at", { ascending: false })
        .limit(6);
      recentTasks = tasks || [];
    }
  }

  const p = progress as any;

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted mb-4">
        <Link href="/app/departments" className="hover:text-ink/80">
          Departments
        </Link>
        <span>/</span>
        <span className="text-ink font-medium">{department.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-4">
          <div
            className="h-14 w-14 rounded-xl flex items-center justify-center text-white text-2xl font-bold"
            style={{ backgroundColor: department.color }}
          >
            {department.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-ink">
              {department.name}
            </h1>
            {department.description && (
              <p className="text-muted mt-0.5">{department.description}</p>
            )}
          </div>
        </div>
      </div>

      {/* Progress summary */}
      <Card className="p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-ink">Overall progress</h2>
          <span className="text-2xl font-bold text-ink">
            {p?.progress_percentage || 0}%
          </span>
        </div>
        <ProgressBar value={p?.progress_percentage || 0} size="sm" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5">
          <div>
            <p className="text-xs text-muted uppercase tracking-wide">
              Total
            </p>
            <p className="text-xl font-bold text-ink">
              {p?.total_tasks || 0}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted uppercase tracking-wide">
              Completed
            </p>
            <p className="text-xl font-bold text-emerald-600">
              {p?.completed_tasks || 0}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted uppercase tracking-wide">
              Pending
            </p>
            <p className="text-xl font-bold text-blue-600">
              {p?.pending_tasks || 0}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted uppercase tracking-wide">
              Overdue
            </p>
            <p className="text-xl font-bold text-red-600">
              {p?.overdue_tasks || 0}
            </p>
          </div>
        </div>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Boards */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-ink">Boards</h2>
            {canManage && (
              <CreateBoardDialog departmentId={department.id} />
            )}
          </div>

          {boards && boards.length > 0 ? (
            <div className="space-y-3">
              {boards.map((board: any) => (
                <Link key={board.id} href={`/app/boards?board=${board.id}`}>
                  <Card className="p-5 hover:shadow-md transition-shadow cursor-pointer flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-ink">
                        {board.name}
                      </h3>
                      <p className="text-sm text-muted mt-0.5">
                        {board.description ||
                          `${board.lists?.length || 0} lists`}
                      </p>
                    </div>
                    <svg className="h-5 w-5 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <Card className="p-10 text-center">
              <p className="text-muted mb-3">No boards yet.</p>
              {canManage && (
                <CreateBoardDialog departmentId={department.id} />
              )}
            </Card>
          )}

          {/* Recent tasks */}
          {recentTasks.length > 0 && (
            <div className="pt-4">
              <h2 className="font-semibold text-ink mb-3">
                Recent tasks
              </h2>
              <Card className="divide-y divide-line">
                {recentTasks.map((t) => (
                  <Link
                    key={t.id}
                    href={`/app/boards?task=${t.id}`}
                    className="flex items-center gap-3 p-4 hover:bg-white/10"
                  >
                    <div
                      className={`h-2 w-2 rounded-full ${
                        t.is_completed ? "bg-emerald-500" : "bg-line"
                      }`}
                    />
                    <span
                      className={`flex-1 text-sm ${
                        t.is_completed
                          ? "line-through text-muted"
                          : "text-ink font-medium"
                      }`}
                    >
                      {t.title}
                    </span>
                    {t.assigned_profile && (
                      <Avatar
                        name={t.assigned_profile.full_name}
                        src={t.assigned_profile.avatar_url}
                        size="xs"
                      />
                    )}
                    <span className="text-xs text-muted">
                      {timeAgo(t.updated_at)}
                    </span>
                  </Link>
                ))}
              </Card>
            </div>
          )}
        </div>

        {/* Members */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-ink">
              Members ({members?.length || 0})
            </h2>
            {canManage && (
              <AddMemberDialog departmentId={department.id} />
            )}
          </div>
          <Card className="divide-y divide-line">
            {(members || []).map((m: any) => (
              <div key={m.id} className="flex items-center gap-3 p-4">
                <Avatar
                  name={m.profiles?.full_name}
                  src={m.profiles?.avatar_url}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-ink truncate">
                    {m.profiles?.full_name || "Unknown"}
                  </p>
                  <p className="text-xs text-muted truncate">
                    {m.profiles?.email}
                  </p>
                </div>
                <Badge
                  color={
                    m.role === "manager"
                      ? "bg-brand-100 text-brand-700"
                      : "bg-line/60 text-muted"
                  }
                >
                  {m.role}
                </Badge>
              </div>
            ))}
            {(!members || members.length === 0) && (
              <div className="p-6 text-center text-sm text-muted">
                No members yet.
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
