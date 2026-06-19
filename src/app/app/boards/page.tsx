import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getAppContext } from "@/lib/auth";
import { Card } from "@/components/ui/Card";
import { BoardView } from "@/components/app/BoardView";
import { CreateBoardDialog } from "@/components/app/CreateBoardDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { timeAgo } from "@/lib/utils";

export default async function BoardsPage({
  searchParams,
}: {
  searchParams: { board?: string; task?: string };
}) {
  const { profile, departments, isAdmin } = await getAppContext();
  const supabase = createClient();

  // All boards the user can access (their departments' boards)
  const deptIds = departments.map((d) => d.departments!.id);
  let boards: any[] = [];

  if (deptIds.length > 0) {
    const { data } = await supabase
      .from("boards")
      .select("*, departments(name, color), department_id")
      .in("department_id", deptIds)
      .eq("is_archived", false)
      .order("created_at", { ascending: true });
    boards = data || [];
  }

  const selectedBoardId = searchParams.board || boards[0]?.id;

  // Load selected board's full data
  let selectedBoard: any = null;
  if (selectedBoardId) {
    const { data } = await supabase
      .from("boards")
      .select("*")
      .eq("id", selectedBoardId)
      .single();
    selectedBoard = data;
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Boards</h1>
          <p className="text-slate-500 mt-1">
            Manage tasks on your team&apos;s boards.
          </p>
        </div>
      </div>

      {/* Board selector tabs */}
      {boards.length > 0 && (
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {boards.map((board) => {
            const active = board.id === selectedBoardId;
            return (
              <Link
                key={board.id}
                href={`/app/boards?board=${board.id}`}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  active
                    ? "bg-brand-600 text-white"
                    : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: board.departments?.color }}
                />
                {board.name}
              </Link>
            );
          })}
        </div>
      )}

      {/* Board view or empty state */}
      {boards.length === 0 ? (
        <Card>
          <EmptyState
            icon={
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="6" height="18" rx="1" />
                <rect x="10" y="3" width="6" height="12" rx="1" />
                <rect x="17" y="3" width="4" height="8" rx="1" />
              </svg>
            }
            title="No boards yet"
            description={
              isAdmin
                ? "Create a department first, then add a board to it."
                : "You haven't been added to any department with boards yet."
            }
            action={
              isAdmin ? (
                <Link href="/app/departments">
                  <button className="h-10 px-4 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700">
                    Go to departments
                  </button>
                </Link>
              ) : null
            }
          />
        </Card>
      ) : selectedBoard ? (
        <BoardView
          board={selectedBoard}
          currentUserId={profile.id}
          openTaskId={searchParams.task}
        />
      ) : null}
    </div>
  );
}
