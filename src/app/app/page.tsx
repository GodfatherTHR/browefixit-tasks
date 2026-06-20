import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getAppContext } from "@/lib/auth";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Badge } from "@/components/ui/Badge";
import { DepartmentProgress } from "@/lib/types";
import { timeAgo, PRIORITY_META } from "@/lib/utils";

export default async function DashboardPage() {
  const { profile, isAdmin } = await getAppContext();
  const supabase = await createClient();

  // Department progress from the view
  const { data: progressRows } = await supabase
    .from("v_department_progress")
    .select("*")
    .order("department_name", { ascending: true });

  const departments = (progressRows || []) as DepartmentProgress[];

  // Aggregate stats
  const totalTasks = departments.reduce((s, d) => s + d.total_tasks, 0);
  const completedTasks = departments.reduce(
    (s, d) => s + d.completed_tasks,
    0
  );
  const pendingTasks = departments.reduce((s, d) => s + d.pending_tasks, 0);
  const overdueTasks = departments.reduce(
    (s, d) => s + d.overdue_tasks,
    0
  );

  // Recent activity (all rows)
  const { data: recentActivity } = await supabase
    .from("activity_log")
    .select("*, profiles(full_name, avatar_url)")
    .order("created_at", { ascending: false });

  // My tasks (assigned to me, not completed)
  const { data: myTasks } = await supabase
    .from("tasks")
    .select(
      "id, title, priority, due_date, is_completed, lists(name, boards(name, department_id))"
    )
    .eq("assigned_to", profile.id)
    .eq("is_completed", false)
    .order("due_date", { ascending: true, nullsFirst: false })
    .limit(5);

  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back, {profile.full_name?.split(" ")[0] || "there"} 👋
          </h1>
          <p className="text-white/45 mt-1">
            Here&apos;s how your team is doing today.
          </p>
        </div>
        <Link href="/app/boards">
          <button className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-brand-500/80 backdrop-blur-xl border border-brand-400/30 text-white text-sm font-medium hover:bg-brand-500 hover:shadow-[0_0_24px_rgba(255,77,31,0.35)] transition-all duration-200">
            View boards →
          </button>
        </Link>
      </div>

      {/* Overall stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          label="Total tasks"
          value={totalTasks}
          icon="📋"
          tone="slate"
        />
        <StatCard
          label="Completed"
          value={completedTasks}
          icon="✅"
          tone="emerald"
        />
        <StatCard
          label="In progress"
          value={pendingTasks}
          icon="🔄"
          tone="blue"
        />
        <StatCard
          label="Overdue"
          value={overdueTasks}
          icon="⏰"
          tone="red"
        />
      </div>

      {/* Department progress — the main feature */}
      <section className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Department progress
            </h2>
            <p className="text-sm text-white/40">
              Kon department koto dur agalo
            </p>
          </div>
          <Link
            href="/app/departments"
            className="text-sm text-brand-400 font-medium hover:text-brand-300 transition-colors"
          >
            View all →
          </Link>
        </div>

        {departments.length === 0 ? (
          <Card className="p-10 text-center">
            <div className="text-4xl mb-3">🏢</div>
            <h3 className="font-semibold text-white">No departments yet</h3>
            <p className="text-sm text-white/40 mt-1 mb-4">
              {isAdmin
                ? "Create your first department to start tracking work."
                : "You haven't been added to any department yet."}
            </p>
            {isAdmin && (
              <Link href="/app/departments">
                <button className="h-10 px-5 rounded-xl bg-brand-500/80 backdrop-blur-xl border border-brand-400/30 text-white text-sm font-medium hover:bg-brand-500 hover:shadow-[0_0_24px_rgba(255,77,31,0.35)] transition-all duration-200">
                  Create department
                </button>
              </Link>
            )}
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {departments.map((dept) => (
              <Link
                key={dept.department_id}
                href={`/app/departments/${dept.department_id}`}
              >
                <Card className="p-5 h-full hover:border-brand-500/30 hover:shadow-[0_4px_24px_rgba(255,77,31,0.1)] transition-all duration-200 cursor-pointer">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="h-10 w-10 rounded-xl flex items-center justify-center text-white font-bold shadow-[0_0_12px_rgba(0,0,0,0.3)]"
                        style={{ backgroundColor: dept.department_color }}
                      >
                        {dept.department_name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-semibold text-white">
                          {dept.department_name}
                        </h3>
                        <p className="text-xs text-white/35">
                          {dept.total_tasks} task
                          {dept.total_tasks !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </div>
                    <span className="text-2xl font-bold text-brand-400">
                      {dept.progress_percentage}%
                    </span>
                  </div>

                  <ProgressBar value={dept.progress_percentage} />

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Badge color="bg-emerald-500/15 text-emerald-400">
                      {dept.completed_tasks} done
                    </Badge>
                    <Badge color="bg-blue-500/15 text-blue-400">
                      {dept.pending_tasks} pending
                    </Badge>
                    {dept.overdue_tasks > 0 && (
                      <Badge color="bg-red-500/15 text-red-400">
                        {dept.overdue_tasks} overdue
                      </Badge>
                    )}
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Two-column: my tasks + activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* My tasks */}
        <Card>
          <div className="p-5 border-b border-white/10 flex items-center justify-between">
            <h2 className="font-semibold text-white">My open tasks</h2>
            <span className="text-xs text-white/30">
              {myTasks?.length || 0} assigned
            </span>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {myTasks && myTasks.length > 0 ? (
              myTasks.map((t: any) => {
                const meta = PRIORITY_META[t.priority as keyof typeof PRIORITY_META];
                const overdue =
                  t.due_date && new Date(t.due_date).getTime() < now;
                return (
                  <Link
                    key={t.id}
                    href={`/app/boards?task=${t.id}`}
                    className="flex items-center gap-3 p-4 hover:bg-white/[0.04] transition-colors"
                  >
                    <span className={`h-2 w-2 rounded-full ${meta.dot} shadow-[0_0_6px_currentColor]`} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-white truncate">
                        {t.title}
                      </p>
                      <p className="text-xs text-white/35 truncate">
                        {t.lists?.boards?.name}
                        {t.due_date && (
                          <span className={overdue ? "text-red-400 ml-2" : "ml-2"}>
                            · due {timeAgo(t.due_date)}
                          </span>
                        )}
                      </p>
                    </div>
                    <Badge color={meta.badge}>{meta.label}</Badge>
                  </Link>
                );
              })
            ) : (
              <div className="p-10 text-center text-sm text-white/30">
                🎉 No open tasks assigned to you.
              </div>
            )}
          </div>
        </Card>

        {/* Recent activity */}
        <Card>
          <div className="p-5 border-b border-white/10">
            <h2 className="font-semibold text-white">Recent activity</h2>
          </div>
          <div className="divide-y divide-white/[0.06] overflow-y-auto max-h-[400px]">
            {recentActivity && recentActivity.length > 0 ? (
              recentActivity.map((a: any) => (
                <div key={a.id} className="flex items-start gap-3 p-4">
                  <div className="h-8 w-8 rounded-lg bg-white/[0.06] flex items-center justify-center text-sm flex-shrink-0">
                    {actionEmoji(a.action)}
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="text-white/70">
                      <span className="font-medium text-white">
                        {a.profiles?.full_name || "Someone"}
                      </span>{" "}
                      {actionText(a.action)}
                    </p>
                    <p className="text-xs text-white/30 mt-0.5">
                      {timeAgo(a.created_at)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-10 text-center text-sm text-white/30">
                No activity yet.
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* --- helpers --- */
function StatCard({
  label,
  value,
  icon,
  tone,
}: {
  label: string;
  value: number;
  icon: string;
  tone: "slate" | "emerald" | "blue" | "red";
}) {
  const tones = {
    slate: "bg-white/[0.06] text-white/40",
    emerald: "bg-emerald-500/15 text-emerald-400",
    blue: "bg-blue-500/15 text-blue-400",
    red: "bg-red-500/15 text-red-400",
  };
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-white/40 uppercase tracking-wide">
          {label}
        </span>
        <div
          className={`h-8 w-8 rounded-lg flex items-center justify-center ${tones[tone]}`}
        >
          {icon}
        </div>
      </div>
      <p className="mt-2 text-2xl font-bold text-white">{value}</p>
    </Card>
  );
}

function actionEmoji(action: string): string {
  const map: Record<string, string> = {
    created: "✨",
    updated: "✏️",
    moved: "↔️",
    assigned: "👤",
    commented: "💬",
    completed: "✅",
    deleted: "🗑️",
  };
  return map[action] || "•";
}

function actionText(action: string): string {
  const map: Record<string, string> = {
    created: "created a task",
    updated: "updated a task",
    moved: "moved a task",
    assigned: "was assigned a task",
    commented: "commented on a task",
    completed: "completed a task",
    deleted: "deleted a task",
  };
  return map[action] || "did something";
}
