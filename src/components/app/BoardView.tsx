"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { createClient } from "@/lib/supabase/client";
import { TaskCard } from "./TaskCard";
import { AddListDialog } from "./AddListDialog";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { PRIORITY_META, cn } from "@/lib/utils";
import { ListColumn, Task } from "@/lib/types";

const TaskDetailModal = dynamic(
  () => import("./TaskDetailModal").then((m) => m.TaskDetailModal),
  { ssr: false }
);

interface BoardViewProps {
  board: {
    id: string;
    name: string;
    description: string | null;
    department_id: string;
  };
  currentUserId: string;
  openTaskId?: string;
}

export function BoardView({ board, currentUserId, openTaskId }: BoardViewProps) {
  const router = useRouter();
  const supabase = createClient();
  const [lists, setLists] = useState<ListColumn[]>([]);
  const [tasksByList, setTasksByList] = useState<Record<string, Task[]>>({});
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [draggedTask, setDraggedTask] = useState<string | null>(null);
  const [dragOverList, setDragOverList] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [addingToList, setAddingToList] = useState<string | null>(null);

  // Initial load
  const loadBoard = useCallback(async () => {
    setLoading(true);
    const [listsRes, membersRes] = await Promise.all([
      supabase
        .from("lists")
        .select("*")
        .eq("board_id", board.id)
        .order("position", { ascending: true }),
      supabase
        .from("department_members")
        .select("profiles(id, full_name, avatar_url)")
        .eq("department_id", board.department_id),
    ]);

    const fetchedLists = (listsRes.data || []) as ListColumn[];
    setLists(fetchedLists);
    setMembers(
      (membersRes.data || [])
        .map((m: any) => m.profiles)
        .filter(Boolean)
    );

    // Load tasks per list
    if (fetchedLists.length > 0) {
      const { data: tasks } = await supabase
        .from("tasks")
        .select(
          "*, assigned_profile:profiles!tasks_assigned_to_fkey(full_name, avatar_url)"
        )
        .in(
          "list_id",
          fetchedLists.map((l) => l.id)
        )
        .order("position", { ascending: true });

      const grouped: Record<string, Task[]> = {};
      (tasks || []).forEach((t: any) => {
        if (!grouped[t.list_id]) grouped[t.list_id] = [];
        grouped[t.list_id].push(t);
      });
      setTasksByList(grouped);
    }
    setLoading(false);
  }, [board.id, board.department_id, supabase]);

  // Load on mount + when board changes
  useEffect(() => {
    loadBoard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board.id]);

  // Open task from URL param
  useEffect(() => {
    if (openTaskId) {
      openTaskDetail(openTaskId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openTaskId]);

  async function openTaskDetail(taskId: string) {
    const { data } = await supabase
      .from("tasks")
      .select(
        `*,
        assigned_profile:profiles!tasks_assigned_to_fkey(full_name, avatar_url),
        comments(*, profiles(full_name, avatar_url)),
        checklist_items(*)`
      )
      .eq("id", taskId)
      .single();
    if (data) {
      setSelectedTask(data as unknown as Task);
      // update URL without reload
      const url = new URL(window.location.href);
      url.searchParams.set("task", taskId);
      window.history.replaceState({}, "", url);
    }
  }

  function closeTaskDetail() {
    setSelectedTask(null);
    const url = new URL(window.location.href);
    url.searchParams.delete("task");
    window.history.replaceState({}, "", url);
  }

  // ---- Drag and drop ----
  function handleDragStart(taskId: string) {
    setDraggedTask(taskId);
  }
  function handleDragEnd() {
    setDraggedTask(null);
    setDragOverList(null);
  }
  async function handleDrop(listId: string) {
    if (!draggedTask) return;
    const taskId = draggedTask;
    setDraggedTask(null);
    setDragOverList(null);

    // Optimistic update
    const prevListId = Object.keys(tasksByList).find((k) =>
      tasksByList[k].some((t) => t.id === taskId)
    );
    if (prevListId === listId) return;

    // Move task in local state
    setTasksByList((prev) => {
      const next = { ...prev };
      const task = next[prevListId!]?.find((t) => t.id === taskId);
      if (task) {
        next[prevListId!] = next[prevListId!].filter((t) => t.id !== taskId);
        const isDoneList = lists.find((l) => l.id === listId)?.is_done_list;
        next[listId] = [
          ...(next[listId] || []),
          { ...task, list_id: listId, is_completed: !!isDoneList },
        ];
      }
      return next;
    });

    // Persist via server action through fetch to moveTask
    try {
      // Find target list's done status
      const targetList = lists.find((l) => l.id === listId);
      const maxPos =
        (tasksByList[listId]?.length || 0);
      const supabaseServer = createClient();
      await supabaseServer
        .from("tasks")
        .update({
          list_id: listId,
          position: maxPos,
          is_completed: !!targetList?.is_done_list,
          completed_at: targetList?.is_done_list
            ? new Date().toISOString()
            : null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", taskId);

      // Log activity
      const {
        data: { user },
      } = await supabaseServer.auth.getUser();
      if (user) {
        await supabaseServer.from("activity_log").insert({
          task_id: taskId,
          user_id: user.id,
          action: targetList?.is_done_list ? "completed" : "moved",
        });
      }
      router.refresh();
    } catch (e) {
      // Revert on error
      loadBoard();
    }
  }

  async function handleToggleComplete(taskId: string, currentlyCompleted: boolean) {
    // Optimistic update
    setTasksByList((prev) => {
      const next: Record<string, Task[]> = {};
      for (const [listId, tasks] of Object.entries(prev)) {
        next[listId] = tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                is_completed: !currentlyCompleted,
                completed_at: !currentlyCompleted ? new Date().toISOString() : null,
              }
            : t
        );
      }
      return next;
    });

    // Also update selectedTask if it's the same task
    setSelectedTask((prev) =>
      prev && prev.id === taskId
        ? {
            ...prev,
            is_completed: !currentlyCompleted,
            completed_at: !currentlyCompleted ? new Date().toISOString() : null,
          }
        : prev
    );

    try {
      await supabase
        .from("tasks")
        .update({
          is_completed: !currentlyCompleted,
          completed_at: !currentlyCompleted ? new Date().toISOString() : null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", taskId);

      // Log activity
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("activity_log").insert({
          task_id: taskId,
          user_id: user.id,
          action: !currentlyCompleted ? "completed" : "updated",
          details: !currentlyCompleted ? { title: "Task completed" } : { title: "Task reopened" },
        });
      }
      router.refresh();
    } catch (e) {
      // Revert on error
      loadBoard();
    }
  }

  async function handleQuickCreate(listId: string, title: string) {
    setAddingToList(null);
    const maxPos = tasksByList[listId]?.length || 0;
    const { data } = await supabase
      .from("tasks")
      .insert({
        list_id: listId,
        title,
        priority: "medium",
        created_by: currentUserId,
        position: maxPos,
      })
      .select()
      .single();

    if (data) {
      setTasksByList((prev) => ({
        ...prev,
        [listId]: [...(prev[listId] || []), data],
      }));

      // Log activity
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("activity_log").insert({
          task_id: data.id,
          user_id: user.id,
          action: "created",
          details: { title },
        });
      }
      router.refresh();
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin h-8 w-8 border-2 border-brand-500 border-t-transparent rounded-full shadow-[0_0_16px_rgba(255,77,31,0.3)]" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-200px)]">
      {/* Board header */}
      <div className="mb-4">
        <h2 className="text-xl font-bold text-white">{board.name}</h2>
        {board.description && (
          <p className="text-sm text-white/45 mt-0.5">{board.description}</p>
        )}
      </div>

      {/* Lists */}
      <div className="flex-1 overflow-x-auto board-scroll pb-4">
        <div className="flex gap-4 h-full min-w-fit">
          {lists.map((list) => {
            const tasks = tasksByList[list.id] || [];
            return (
              <div
                key={list.id}
                className="w-72 shrink-0 flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm"
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverList(list.id);
                }}
                onDragLeave={(e) => {
                  if (e.currentTarget === e.target) setDragOverList(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  handleDrop(list.id);
                }}
              >
                {/* List header */}
                <div className="flex items-center justify-between px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-white/80 text-sm">
                      {list.name}
                    </h3>
                    <span className="text-xs text-white/30 bg-white/[0.08] rounded-full px-2 py-0.5">
                      {tasks.length}
                    </span>
                  </div>
                </div>

                {/* Tasks */}
                <div
                  className={cn(
                    "flex-1 overflow-y-auto px-2 pb-2 space-y-2 min-h-[100px] rounded-lg transition-all duration-200",
                    dragOverList === list.id && "bg-brand-500/[0.08] border border-brand-500/20 border-dashed"
                  )}
                >
                  {tasks.map((task) => (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={() => handleDragStart(task.id)}
                      onDragEnd={handleDragEnd}
                      className={cn(
                        "transition-all duration-150",
                        draggedTask === task.id && "opacity-40 rotate-2 scale-95"
                      )}
                    >
                      <TaskCard
                        task={task}
                        onClick={() => openTaskDetail(task.id)}
                        onComplete={() => handleToggleComplete(task.id, task.is_completed)}
                      />
                    </div>
                  ))}

                  {tasks.length === 0 && !addingToList && (
                    <div className="text-center py-6 text-xs text-white/25 border-2 border-dashed border-white/10 rounded-xl">
                      Drop tasks here
                    </div>
                  )}

                  {/* Quick add */}
                  {addingToList === list.id ? (
                    <QuickAddForm
                      onCancel={() => setAddingToList(null)}
                      onSubmit={(title) => handleQuickCreate(list.id, title)}
                    />
                  ) : (
                    <button
                      onClick={() => setAddingToList(list.id)}
                      className="w-full text-left text-sm text-white/35 hover:text-white/60 hover:bg-white/[0.05] rounded-xl px-3 py-2 transition-all duration-200 flex items-center gap-1.5"
                    >
                      <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                      Add a task
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* Add list */}
          <div className="w-72 shrink-0">
            <AddListDialog
              boardId={board.id}
              onCreated={() => loadBoard()}
            />
          </div>
        </div>
      </div>

      {/* Task detail modal */}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          members={members}
          onClose={closeTaskDetail}
          onUpdated={() => {
            loadBoard();
            if (selectedTask.id) openTaskDetail(selectedTask.id);
          }}
          onDeleted={closeTaskDetail}
          onToggleComplete={() => {
            loadBoard();
          }}
        />
      )}
    </div>
  );
}

function QuickAddForm({
  onCancel,
  onSubmit,
}: {
  onCancel: () => void;
  onSubmit: (title: string) => void;
}) {
  const [title, setTitle] = useState("");
  return (
    <div className="rounded-xl p-2 border border-white/10 bg-white/[0.04] backdrop-blur-sm">
      <textarea
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (title.trim()) onSubmit(title.trim());
          }
          if (e.key === "Escape") onCancel();
        }}
        placeholder="Enter a title..."
        className="w-full text-sm text-white placeholder:text-white/25 resize-none outline-none p-1.5 min-h-[60px] bg-transparent"
      />
      <div className="flex gap-2 mt-1">
        <Button
          size="sm"
          onClick={() => title.trim() && onSubmit(title.trim())}
        >
          Add
        </Button>
        <Button size="sm" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
