"use client";

import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { PRIORITY_META, isOverdue, formatDate, formatDateTime } from "@/lib/utils";
import { Task } from "@/lib/types";

export function TaskCard({
  task,
  onClick,
  onComplete,
}: {
  task: Task;
  onClick: () => void;
  onComplete?: () => void;
}) {
  const meta = PRIORITY_META[task.priority];
  const overdue = isOverdue(task.due_date) && !task.is_completed;
  const checklistDone = task.checklist_items?.filter((c) => c.is_completed).length || 0;
  const checklistTotal = task.checklist_items?.length || 0;

  function handleCompleteClick(e: React.MouseEvent) {
    e.stopPropagation();
    onComplete?.();
  }

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg p-3 shadow-sm border border-slate-200 hover:border-brand-300 hover:shadow-md transition-all cursor-pointer group"
    >
      {/* Title row */}
      <div className="flex items-start gap-2">
        {/* Complete checkbox */}
        <button
          onClick={handleCompleteClick}
          className={`mt-0.5 h-5 w-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
            task.is_completed
              ? "border-emerald-500 bg-emerald-500"
              : "border-slate-300 hover:border-brand-500 hover:bg-brand-50"
          }`}
          title={task.is_completed ? "Mark as incomplete" : "Mark as complete"}
        >
          {task.is_completed && (
            <svg className="h-3 w-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </button>

        <p
          className={`text-sm leading-snug flex-1 ${
            task.is_completed
              ? "line-through text-slate-400"
              : "text-slate-900 font-medium"
          }`}
        >
          {task.title}
        </p>
      </div>

      {/* Completed time */}
      {task.is_completed && task.completed_at && (
        <p className="ml-7 mt-1 text-xs text-emerald-600 flex items-center gap-1">
          <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          Completed {formatDateTime(task.completed_at)}
        </p>
      )}

      {/* Meta row */}
      {(task.due_date ||
        task.assigned_profile ||
        checklistTotal > 0 ||
        task.priority !== "medium") && (
        <div className="mt-2.5 ml-7 flex flex-wrap items-center gap-1.5">
          {task.priority !== "medium" && (
            <Badge color={meta.badge}>{meta.label}</Badge>
          )}

          {task.due_date && (
            <span
              className={`inline-flex items-center gap-1 text-xs ${
                overdue ? "text-red-600 font-medium" : "text-slate-500"
              }`}
            >
              <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              {formatDate(task.due_date)}
            </span>
          )}

          {checklistTotal > 0 && (
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="9 11 12 14 22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
              {checklistDone}/{checklistTotal}
            </span>
          )}

          {task.assigned_profile && (
            <div className="ml-auto">
              <Avatar
                name={task.assigned_profile.full_name}
                src={task.assigned_profile.avatar_url}
                size="xs"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
