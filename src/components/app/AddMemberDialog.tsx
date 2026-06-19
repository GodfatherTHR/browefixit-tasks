"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Modal, ModalHeader } from "@/components/ui/Modal";
import { addDepartmentMember } from "@/app/app/actions";

export function AddMemberDialog({ departmentId }: { departmentId: string }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);
    formData.append("department_id", departmentId);
    try {
      await addDepartmentMember(formData);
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
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        + Add member
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} size="sm">
        <ModalHeader title="Add member" onClose={() => setOpen(false)} />
        <form action={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg p-3">
              {error}
            </div>
          )}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">
              Member email <span className="text-red-500">*</span>
            </label>
            <Input
              name="email"
              type="email"
              required
              placeholder="colleague@browefixit.com"
              autoFocus
            />
            <p className="text-xs text-slate-400">
              They must have signed up with this email.
            </p>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700">Role</label>
            <Select name="role" defaultValue="member">
              <option value="member">Member</option>
              <option value="manager">Manager (can manage dept)</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              Add member
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
