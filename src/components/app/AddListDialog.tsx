"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { createList } from "@/app/app/actions";

export function AddListDialog({
  boardId,
  onCreated,
}: {
  boardId: string;
  onCreated: () => void;
}) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!name.trim()) return;
    setLoading(true);
    try {
      await createList(boardId, name.trim());
      setName("");
      setAdding(false);
      onCreated();
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }

  if (!adding) {
    return (
      <button
        onClick={() => setAdding(true)}
        className="w-full flex items-center justify-center gap-2 text-sm text-white/50 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 rounded-xl py-3 transition-colors"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        Add another list
      </button>
    );
  }

  return (
    <div className="bg-white rounded-xl p-3 border border-line shadow-sm">
      <Input
        autoFocus
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleSubmit();
          if (e.key === "Escape") {
            setAdding(false);
            setName("");
          }
        }}
        placeholder="Enter list title..."
      />
      <div className="flex gap-2 mt-2">
        <Button size="sm" onClick={handleSubmit} loading={loading}>
          Add list
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setAdding(false);
            setName("");
          }}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
