import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAppContext } from "@/lib/auth";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { AddMemberDialog } from "@/components/app/AddMemberDialog";
import { CreateBoardDialog } from "@/components/app/CreateBoardDialog";
import { timeAgo } from "@/lib/utils";

export default async function DepartmentDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { profile, isAdmin } = await getAppContext();
  const supabase = createClient();

  // Load department
  const { data: department } = await supabase
    .from("departments")
    .select("*")
    .eq("id", params.id)
    .single();
  if (!department) notFound();

  // Check access: admin or member
  const { data: myMembership } = await supabase
    .from("department_members")
    .select("role")
    .eq("department_id", params.id)
    .eq("user_id", profile.id)
    .single();
  const isMember = !!myMembership;
  const canManage = isAdmin || myMembership?.role === "manager";

  if (!isMember && !isAdmin) {
    return (
      <div className="p-8 text-center">
        <p className="text-slate-600">
          You don&apos;t have access to this department.
        </p>
        <Link href="/app/departments" className="text-brand-600 mt-2 inline-block">
          ← Back to departments
        </Link>
      </div>
    );
  }

  // Progress
  const { data: progress } = await supabase
    .from("v_department_progress")
    .select("*")
    .eq("department_id", params.id)
    .single();

  // Members
  const { data: members } = await supabase
    .from("department_members")
    .select("*, profiles(*)")
    .eq("department_id", params.id)
    .order("joined_at", { ascending: true });

  // Boards
  const { data: boards } = await supabase
    .from("boards")
    .select("*, lists(id)")
    .eq("department_id", params.id)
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
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
        <Link href="/app/departments" className="hover:text-slate-700">
          Departments
        </Link>
        <span>/</span>
        <span className="text-slate-900 font-medium">{department.name}</span>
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
            <h1 className="text-2xl font-bold text-slate-900">
              {department.name}
            </h1>
            {department.description && (
              <p className="text-slate-500 mt-0.5">{department.description}</p>
            )}
          </div>
        </div>
      </div>

      {/* Progress summary */}
      <Card className="p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-900">Overall progress</h2>
          <span className="text-2xl font-bold text-slate-900">
            {p?.progress_percentage || 0}%
          </span>
        </div>
        <ProgressBar value={p?.progress_percentage || 0} size="sm" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5">
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide">
              Total
            </p>
            <p className="text-xl font-bold text-slate-900">
              {p?.total_tasks || 0}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide">
              Completed
            </p>
            <p className="text-xl font-bold text-emerald-600">
              {p?.completed_tasks || 0}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide">
              Pending
            </p>
            <p className="text-xl font-bold text-blue-600">
              {p?.pending_tasks || 0}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wide">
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
            <h2 className="font-semibold text-slate-900">Boards</h2>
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
                      <h3 className="font-semibold text-slate-900">
                        {board.name}
                      </h3>
                      <p className="text-sm text-slate-500 mt-0.5">
                        {board.description ||
                          `${board.lists?.length || 0} lists`}
                      </p>
                    </div>
                    <svg className="h-5 w-5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <Card className="p-10 text-center">
              <p className="text-slate-500 mb-3">No boards yet.</p>
              {canManage && (
                <CreateBoardDialog departmentId={department.id} />
              )}
            </Card>
          )}

          {/* Recent tasks */}
          {recentTasks.length > 0 && (
            <div className="pt-4">
              <h2 className="font-semibold text-slate-900 mb-3">
                Recent tasks
              </h2>
              <Card className="divide-y divide-slate-100">
                {recentTasks.map((t) => (
                  <Link
                    key={t.id}
                    href={`/app/boards?task=${t.id}`}
                    className="flex items-center gap-3 p-4 hover:bg-slate-50"
                  >
                    <div
                      className={`h-2 w-2 rounded-full ${
                        t.is_completed ? "bg-emerald-500" : "bg-slate-300"
                      }`}
                    />
                    <span
                      className={`flex-1 text-sm ${
                        t.is_completed
                          ? "line-through text-slate-400"
                          : "text-slate-900 font-medium"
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
                    <span className="text-xs text-slate-400">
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
            <h2 className="font-semibold text-slate-900">
              Members ({members?.length || 0})
            </h2>
            {canManage && (
              <AddMemberDialog departmentId={department.id} />
            )}
          </div>
          <Card className="divide-y divide-slate-100">
            {(members || []).map((m: any) => (
              <div key={m.id} className="flex items-center gap-3 p-4">
                <Avatar
                  name={m.profiles?.full_name}
                  src={m.profiles?.avatar_url}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-900 truncate">
                    {m.profiles?.full_name || "Unknown"}
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {m.profiles?.email}
                  </p>
                </div>
                <Badge
                  color={
                    m.role === "manager"
                      ? "bg-brand-100 text-brand-700"
                      : "bg-slate-100 text-slate-600"
                  }
                >
                  {m.role}
                </Badge>
              </div>
            ))}
            {(!members || members.length === 0) && (
              <div className="p-6 text-center text-sm text-slate-500">
                No members yet.
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
