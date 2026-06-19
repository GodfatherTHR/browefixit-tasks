import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getAppContext } from "@/lib/auth";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Badge } from "@/components/ui/Badge";
import { CreateDepartmentDialog } from "@/components/app/CreateDepartmentDialog";
import { DepartmentProgress } from "@/lib/types";

export default async function DepartmentsPage() {
  const { isAdmin } = await getAppContext();
  const supabase = createClient();

  const { data: progressRows } = await supabase
    .from("v_department_progress")
    .select("*")
    .order("department_name", { ascending: true });

  const departments = (progressRows || []) as DepartmentProgress[];

  // Member counts per department
  const { data: memberCounts } = await supabase
    .from("department_members")
    .select("department_id");

  const countMap: Record<string, number> = {};
  (memberCounts || []).forEach((m: any) => {
    countMap[m.department_id] = (countMap[m.department_id] || 0) + 1;
  });

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Departments</h1>
          <p className="text-slate-500 mt-1">
            Manage departments and track their progress.
          </p>
        </div>
        {isAdmin && <CreateDepartmentDialog />}
      </div>

      {departments.length === 0 ? (
        <Card className="p-16 text-center">
          <div className="text-5xl mb-4">🏢</div>
          <h3 className="text-lg font-semibold text-slate-900">
            No departments yet
          </h3>
          <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
            Departments group your boards and team members. Create your first
            one to get started.
          </p>
          {isAdmin && (
            <div className="mt-6">
              <CreateDepartmentDialog />
            </div>
          )}
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {departments.map((dept) => (
            <Link
              key={dept.department_id}
              href={`/app/departments/${dept.department_id}`}
            >
              <Card className="p-6 h-full hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-start justify-between mb-5">
                  <div
                    className="h-12 w-12 rounded-xl flex items-center justify-center text-white text-xl font-bold"
                    style={{ backgroundColor: dept.department_color }}
                  >
                    {dept.department_name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-3xl font-bold text-slate-900">
                    {dept.progress_percentage}%
                  </span>
                </div>
                <h3 className="font-semibold text-slate-900 text-lg">
                  {dept.department_name}
                </h3>
                <p className="text-sm text-slate-500 mb-4">
                  {countMap[dept.department_id] || 0} member
                  {(countMap[dept.department_id] || 0) !== 1 ? "s" : ""}
                </p>
                <ProgressBar value={dept.progress_percentage} />
                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge color="bg-emerald-100 text-emerald-700">
                    {dept.completed_tasks} done
                  </Badge>
                  <Badge color="bg-blue-100 text-blue-700">
                    {dept.pending_tasks} pending
                  </Badge>
                  {dept.overdue_tasks > 0 && (
                    <Badge color="bg-red-100 text-red-700">
                      {dept.overdue_tasks} overdue
                    </Badge>
                  )}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
