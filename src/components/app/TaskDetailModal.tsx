"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Modal, ModalHeader } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Input, Textarea, Select } from "@/components/ui/Input";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import {
  PRIORITY_META,
  formatDate,
  formatDateTime,
  timeAgo,
  isOverdue,
} from "@/lib/utils";
import { Task, TaskPriority } from "@/lib/types";

interface TaskDetailModalProps {
  task: Task;
  members: { id: string; full_name: string; avatar_url: string | null }[];
  onClose: () => void;
  onUpdated: () => void;
  onDeleted: () => void;
  onToggleComplete?: () => void;
}

export function TaskDetailModal({
  task,
  members,
  onClose,
  onUpdated,
  onDeleted,
  onToggleComplete,
}: TaskDetailModalProps) {
  const router = useRouter();
  const supabase = createClient();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || "");
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [assignedTo, setAssignedTo] = useState(task.assigned_to || "");
  const [dueDate, setDueDate] = useState(
    task.due_date ? task.due_date.slice(0, 10) : ""
  );
  const [comment, setComment] = useState("");
  const [newChecklist, setNewChecklist] = useState("");
  const [localTask, setLocalTask] = useState<Task>(task);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLocalTask(task);
  }, [task]);

  const meta = PRIORITY_META[localTask.priority];
  const overdue = isOverdue(localTask.due_date) && !localTask.is_completed;
  const checklistDone =
    localTask.checklist_items?.filter((c) => c.is_completed).length || 0;
  const checklistTotal = localTask.checklist_items?.length || 0;

  async function handleSave() {
    setSaving(true);
    const { error } = await supabase
      .from("tasks")
      .update({
        title: title.trim(),
        description: description.trim() || null,
        priority,
        assigned_to: assignedTo || null,
        due_date: dueDate ? new Date(dueDate).toISOString() : null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", localTask.id);

    if (!error) {
      setLocalTask({
        ...localTask,
        title: title.trim(),
        description: description.trim() || null,
        priority,
        assigned_to: assignedTo || null,
        due_date: dueDate ? new Date(dueDate).toISOString() : null,
      });
      // Log activity
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("activity_log").insert({
          task_id: localTask.id,
          user_id: user.id,
          action: "updated",
        });
      }
      onUpdated();
      router.refresh();
    }
    setEditing(false);
    setSaving(false);
  }

  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!comment.trim()) return;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("comments")
      .insert({
        task_id: localTask.id,
        user_id: user.id,
        content: comment.trim(),
      })
      .select("*, profiles(full_name, avatar_url)")
      .single();

    if (data) {
      setLocalTask({
        ...localTask,
        comments: [...(localTask.comments || []), data as any],
      });
      setComment("");
      await supabase.from("activity_log").insert({
        task_id: localTask.id,
        user_id: user.id,
        action: "commented",
      });
      router.refresh();
    }
  }

  async function handleToggleChecklist(itemId: string, checked: boolean) {
    await supabase
      .from("checklist_items")
      .update({ is_completed: checked })
      .eq("id", itemId);
    setLocalTask({
      ...localTask,
      checklist_items: localTask.checklist_items?.map((c) =>
        c.id === itemId ? { ...c, is_completed: checked } : c
      ),
    });
    router.refresh();
  }

  async function handleAddChecklist(e: React.FormEvent) {
    e.preventDefault();
    if (!newChecklist.trim()) return;
    const maxPos = localTask.checklist_items?.length || 0;
    const { data } = await supabase
      .from("checklist_items")
      .insert({
        task_id: localTask.id,
        content: newChecklist.trim(),
        position: maxPos,
      })
      .select()
      .single();
    if (data) {
      setLocalTask({
        ...localTask,
        checklist_items: [...(localTask.checklist_items || []), data],
      });
      setNewChecklist("");
      router.refresh();
    }
  }

  async function handleDeleteChecklist(itemId: string) {
    await supabase.from("checklist_items").delete().eq("id", itemId);
    setLocalTask({
      ...localTask,
      checklist_items: localTask.checklist_items?.filter(
        (c) => c.id !== itemId
      ),
    });
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm("Delete this task? This cannot be undone.")) return;
    await supabase.from("tasks").delete().eq("id", localTask.id);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase.from("activity_log").insert({
        task_id: null,
        user_id: user.id,
        action: "deleted",
      });
    }
    router.refresh();
    onDeleted();
  }

  async function handleToggleComplete() {
    const newCompleted = !localTask.is_completed;
    // Optimistic update
    setLocalTask({
      ...localTask,
      is_completed: newCompleted,
      completed_at: newCompleted ? new Date().toISOString() : null,
    });

    await supabase
      .from("tasks")
      .update({
        is_completed: newCompleted,
        completed_at: newCompleted ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", localTask.id);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase.from("activity_log").insert({
        task_id: localTask.id,
        user_id: user.id,
        action: newCompleted ? "completed" : "updated",
        details: newCompleted ? { title: "Task completed" } : { title: "Task reopened" },
      });
    }

    onToggleComplete?.();
    onUpdated();
    router.refresh();
  }

  const assignedMember = members.find((m) => m.id === localTask.assigned_to);

  return (
    <Modal open onClose={onClose} size="xl">
      <ModalHeader onClose={onClose}>
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${meta.dot}`} />
          <span className="text-sm text-slate-500">{meta.label} priority</span>
          {localTask.is_completed && (
            <Badge color="bg-emerald-100 text-emerald-700">Completed</Badge>
          )}
        </div>
      </ModalHeader>

      <div className="max-h-[calc(100vh-180px)] overflow-y-auto">
        <div className="grid lg:grid-cols-3 gap-0">
          {/* Main content */}
          <div className="lg:col-span-2 p-6 space-y-6 border-r border-slate-100">
            {/* Title */}
            {editing ? (
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-lg font-semibold"
              />
            ) : (
              <h2
                className="text-xl font-bold text-slate-900 cursor-text"
                onClick={() => setEditing(true)}
              >
                {localTask.title}
              </h2>
            )}

            {/* Description */}
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Description
              </label>
              {editing ? (
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add a more detailed description..."
                  className="mt-1.5"
                  rows={4}
                />
              ) : (
                <p
                  className="mt-1.5 text-sm text-slate-700 whitespace-pre-wrap cursor-text min-h-[24px]"
                  onClick={() => setEditing(true)}
                >
                  {localTask.description || (
                    <span className="text-slate-400 italic">
                      Add a more detailed description...
                    </span>
                  )}
                </p>
              )}
            </div>

            {/* Checklist */}
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Checklist{" "}
                {checklistTotal > 0 && (
                  <span className="text-slate-400">
                    ({checklistDone}/{checklistTotal})
                  </span>
                )}
              </label>
              {checklistTotal > 0 && (
                <div className="mt-2 space-y-1">
                  {localTask.checklist_items?.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-2 group"
                    >
                      <input
                        type="checkbox"
                        checked={item.is_completed}
                        onChange={(e) =>
                          handleToggleChecklist(item.id, e.target.checked)
                        }
                        className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                      />
                      <span
                        className={`text-sm flex-1 ${
                          item.is_completed
                            ? "line-through text-slate-400"
                            : "text-slate-700"
                        }`}
                      >
                        {item.content}
                      </span>
                      <button
                        onClick={() => handleDeleteChecklist(item.id)}
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 text-xs"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <form onSubmit={handleAddChecklist} className="mt-2 flex gap-2">
                <Input
                  value={newChecklist}
                  onChange={(e) => setNewChecklist(e.target.value)}
                  placeholder="Add an item..."
                  className="text-sm h-9"
                />
                <Button type="submit" size="sm" variant="secondary">
                  Add
                </Button>
              </form>
            </div>

            {/* Comments */}
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Comments ({localTask.comments?.length || 0})
              </label>
              <div className="mt-3 space-y-4">
                {localTask.comments?.map((c) => (
                  <div key={c.id} className="flex gap-3">
                    <Avatar
                      name={c.profiles?.full_name}
                      src={c.profiles?.avatar_url}
                      size="sm"
                    />
                    <div className="flex-1 bg-slate-50 rounded-lg p-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-slate-900">
                          {c.profiles?.full_name || "Someone"}
                        </span>
                        <span className="text-xs text-slate-400">
                          {timeAgo(c.created_at)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 mt-1 whitespace-pre-wrap">
                        {c.content}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddComment} className="mt-3 flex gap-2">
                <Input
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Write a comment..."
                  className="text-sm"
                />
                <Button type="submit" size="sm" disabled={!comment.trim()}>
                  Send
                </Button>
              </form>
            </div>
          </div>

          {/* Sidebar */}
          <div className="p-6 space-y-5 bg-slate-50/50">
            {editing && (
              <Button onClick={handleSave} loading={saving} className="w-full">
                Save changes
              </Button>
            )}

            {/* Priority */}
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Priority
              </label>
              {editing ? (
                <Select
                  value={priority}
                  onChange={(e) =>
                    setPriority(e.target.value as TaskPriority)
                  }
                  className="mt-1.5 h-9 text-sm"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </Select>
              ) : (
                <div className="mt-1.5">
                  <Badge color={meta.badge}>{meta.label}</Badge>
                </div>
              )}
            </div>

            {/* Assignee */}
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Assigned to
              </label>
              {editing ? (
                <Select
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  className="mt-1.5 h-9 text-sm"
                >
                  <option value="">Unassigned</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.full_name}
                    </option>
                  ))}
                </Select>
              ) : (
                <div className="mt-1.5 flex items-center gap-2">
                  {assignedMember ? (
                    <>
                      <Avatar
                        name={assignedMember.full_name}
                        src={assignedMember.avatar_url}
                        size="sm"
                      />
                      <span className="text-sm text-slate-700">
                        {assignedMember.full_name}
                      </span>
                    </>
                  ) : (
                    <span className="text-sm text-slate-400 italic">
                      Unassigned
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Due date */}
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Due date
              </label>
              {editing ? (
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="mt-1.5 h-9 text-sm"
                />
              ) : (
                <p
                  className={`mt-1.5 text-sm ${
                    overdue ? "text-red-600 font-medium" : "text-slate-700"
                  }`}
                >
                  {localTask.due_date ? formatDate(localTask.due_date) : "—"}
                  {overdue && " (overdue)"}
                </p>
              )}
            </div>

            {!editing && (
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() => setEditing(true)}
              >
                Edit details
              </Button>
            )}

            {/* Complete / Uncomplete button */}
            <Button
              size="sm"
              className={`w-full ${
                localTask.is_completed
                  ? "bg-slate-200 text-slate-700 hover:bg-slate-300"
                  : "bg-emerald-600 text-white hover:bg-emerald-700"
              }`}
              onClick={handleToggleComplete}
            >
              {localTask.is_completed ? (
                <>
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="1 4 1 10 7 10" />
                    <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                  </svg>
                  Mark as incomplete
                </>
              ) : (
                <>
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Mark as complete
                </>
              )}
            </Button>

            {/* Completed time */}
            {localTask.is_completed && localTask.completed_at && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                <div className="flex items-center gap-2 text-emerald-700">
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  <span className="text-xs font-semibold uppercase tracking-wide">
                    Completed
                  </span>
                </div>
                <p className="text-sm text-emerald-800 mt-1 font-medium">
                  {formatDateTime(localTask.completed_at)}
                </p>
              </div>
            )}

            <hr className="border-slate-200" />

            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Created
              </label>
              <p className="mt-1 text-sm text-slate-600">
                {formatDate(localTask.created_at)}
              </p>
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="w-full text-red-600 hover:bg-red-50"
              onClick={handleDelete}
            >
              Delete task
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
