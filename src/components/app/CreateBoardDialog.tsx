"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import { Modal, ModalHeader } from "@/components/ui/Modal";
import { createBoard } from "@/app/app/actions";

export function CreateBoardDialog({ departmentId }: { departmentId: string }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);
    formData.append("department_id", departmentId);
    try {
      await createBoard(formData);
      setOpen(false);
      router.refresh();
    } catch (e: any) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        + New board
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} size="sm">
        <ModalHeader title="Create board" onClose={() => setOpen(false)} />
        <form action={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">
              {error}
            </div>
          )}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">
              Board name <span className="text-red-500">*</span>
            </label>
            <Input name="name" required placeholder="e.g. Q3 Marketing" autoFocus />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">
              Description
            </label>
            <Textarea
              name="description"
              placeholder="What is this board for?"
              rows={2}
            />
          </div>
          <p className="text-xs text-slate-400 bg-slate-50 rounded-lg p-3">
            ✨ Default lists (To Do, In Progress, Review, Done) will be created
            automatically.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              Create board
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
