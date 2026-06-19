"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getAppContext } from "@/lib/auth";

// =====================================================================
// DEPARTMENTS
// =====================================================================

export async function createDepartment(formData: FormData) {
  const { profile, isAdmin } = await getAppContext();
  if (!isAdmin) throw new Error("Only admins can create departments");

  const supabase = await createClient();
  const name = String(formData.get("name") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const color = String(formData.get("color") || "#6366f1");

  if (!name) throw new Error("Department name is required");

  const { data: dept, error } = await supabase
    .from("departments")
    .insert({
      name,
      description: description || null,
      color,
      created_by: profile.id,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  // Auto-add creator as a manager member
  await supabase.from("department_members").insert({
    department_id: dept.id,
    user_id: profile.id,
    role: "manager",
  });

  revalidatePath("/app");
  revalidatePath("/app/departments");
}

export async function deleteDepartment(departmentId: string) {
  const { isAdmin } = await getAppContext();
  if (!isAdmin) throw new Error("Only admins can delete departments");

  const supabase = await createClient();
  const { error } = await supabase
    .from("departments")
    .delete()
    .eq("id", departmentId);

  if (error) throw new Error(error.message);

  revalidatePath("/app");
  revalidatePath("/app/departments");
}

export async function addDepartmentMember(formData: FormData) {
  const { profile, isAdmin } = await getAppContext();
  const departmentId = String(formData.get("department_id"));
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const role = String(formData.get("role") || "member") as
    | "admin"
    | "manager"
    | "member";

  if (!email) throw new Error("Email is required");

  const supabase = await createClient();

  // Only admin OR department manager can add members
  if (!isAdmin) {
    const { data: membership } = await supabase
      .from("department_members")
      .select("role")
      .eq("department_id", departmentId)
      .eq("user_id", profile.id)
      .single();
    if (membership?.role !== "manager") {
      throw new Error("You don't have permission to add members");
    }
  }

  // Look up the user by email
  const { data: targetUser } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", email)
    .single();

  if (!targetUser) {
    throw new Error(
      "User not found. They need to sign up first with this email."
    );
  }

  const { error } = await supabase.from("department_members").upsert(
    {
      department_id: departmentId,
      user_id: targetUser.id,
      role,
    },
    { onConflict: "department_id,user_id" }
  );

  if (error) throw new Error(error.message);

  revalidatePath(`/app/departments/${departmentId}`);
}

export async function removeDepartmentMember(
  departmentId: string,
  userId: string
) {
  const { profile, isAdmin } = await getAppContext();
  const supabase = await createClient();

  if (!isAdmin) {
    const { data: membership } = await supabase
      .from("department_members")
      .select("role")
      .eq("department_id", departmentId)
      .eq("user_id", profile.id)
      .single();
    if (membership?.role !== "manager") {
      throw new Error("You don't have permission to remove members");
    }
  }

  const { error } = await supabase
    .from("department_members")
    .delete()
    .eq("department_id", departmentId)
    .eq("user_id", userId);

  if (error) throw new Error(error.message);

  revalidatePath(`/app/departments/${departmentId}`);
}

// =====================================================================
// BOARDS
// =====================================================================

export async function createBoard(formData: FormData) {
  const supabase = await createClient();
  const { profile } = await getAppContext();

  const name = String(formData.get("name") || "").trim();
  const departmentId = String(formData.get("department_id"));
  const description = String(formData.get("description") || "").trim();

  if (!name || !departmentId) throw new Error("Name and department required");

  // Create board
  const { data: board, error } = await supabase
    .from("boards")
    .insert({
      name,
      description: description || null,
      department_id: departmentId,
      created_by: profile.id,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  // Seed default lists: To Do, In Progress, Done
  const defaultLists = [
    { name: "📝 To Do", position: 0 },
    { name: "🚧 In Progress", position: 1 },
    { name: "👀 Review", position: 2 },
    { name: "✅ Done", position: 3, is_done_list: true },
  ];
  await supabase.from("lists").insert(
    defaultLists.map((l) => ({
      ...l,
      board_id: board.id,
    }))
  );

  revalidatePath("/app/boards");
  revalidatePath(`/app/departments/${departmentId}`);
}

export async function createList(boardId: string, name: string) {
  const supabase = await createClient();
  if (!name.trim()) throw new Error("List name is required");

  // Get current max position
  const { data: existing } = await supabase
    .from("lists")
    .select("position")
    .eq("board_id", boardId)
    .order("position", { ascending: false })
    .limit(1);

  const nextPos = (existing?.[0]?.position ?? -1) + 1;

  const { error } = await supabase.from("lists").insert({
    board_id: boardId,
    name: name.trim(),
    position: nextPos,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/app/boards");
}

// =====================================================================
// TASKS
// =====================================================================

export async function createTask(formData: FormData) {
  const supabase = await createClient();
  const { profile } = await getAppContext();

  const listId = String(formData.get("list_id"));
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const priority = String(formData.get("priority") || "medium");
  const assignedTo = String(formData.get("assigned_to") || "") || null;
  const dueDate = String(formData.get("due_date") || "") || null;

  if (!listId || !title) throw new Error("List and title are required");

  // position
  const { data: existing } = await supabase
    .from("tasks")
    .select("position")
    .eq("list_id", listId)
    .order("position", { ascending: false })
    .limit(1);
  const nextPos = (existing?.[0]?.position ?? -1) + 1;

  // Check if target list is a done list
  const { data: list } = await supabase
    .from("lists")
    .select("is_done_list")
    .eq("id", listId)
    .single();

  const { data: task, error } = await supabase
    .from("tasks")
    .insert({
      list_id: listId,
      title,
      description: description || null,
      priority,
      assigned_to: assignedTo,
      due_date: dueDate,
      created_by: profile.id,
      position: nextPos,
      is_completed: list?.is_done_list ?? false,
      completed_at: list?.is_done_list ? new Date().toISOString() : null,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  // Log activity
  await supabase.from("activity_log").insert({
    task_id: task.id,
    user_id: profile.id,
    action: "created",
    details: { title },
  });

  revalidatePath("/app/boards");
}

export async function updateTask(formData: FormData) {
  const supabase = await createClient();
  const { profile } = await getAppContext();

  const taskId = String(formData.get("task_id"));
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const priority = String(formData.get("priority") || "medium");
  const assignedTo = String(formData.get("assigned_to") || "") || null;
  const dueDate = String(formData.get("due_date") || "") || null;

  const { error } = await supabase
    .from("tasks")
    .update({
      title,
      description: description || null,
      priority,
      assigned_to: assignedTo,
      due_date: dueDate,
      updated_at: new Date().toISOString(),
    })
    .eq("id", taskId);

  if (error) throw new Error(error.message);

  await supabase.from("activity_log").insert({
    task_id: taskId,
    user_id: profile.id,
    action: "updated",
  });

  revalidatePath("/app/boards");
}

export async function moveTask(taskId: string, targetListId: string) {
  const supabase = await createClient();
  const { profile } = await getAppContext();

  // Get target list to know if it's a done list
  const { data: list } = await supabase
    .from("lists")
    .select("is_done_list")
    .eq("id", targetListId)
    .single();

  // Get max position in target list
  const { data: existing } = await supabase
    .from("tasks")
    .select("position")
    .eq("list_id", targetListId)
    .order("position", { ascending: false })
    .limit(1);
  const nextPos = (existing?.[0]?.position ?? -1) + 1;

  const isDone = list?.is_done_list ?? false;

  const { error } = await supabase
    .from("tasks")
    .update({
      list_id: targetListId,
      position: nextPos,
      is_completed: isDone,
      completed_at: isDone ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", taskId);

  if (error) throw new Error(error.message);

  await supabase.from("activity_log").insert({
    task_id: taskId,
    user_id: profile.id,
    action: isDone ? "completed" : "moved",
  });

  revalidatePath("/app/boards");
}

export async function deleteTask(taskId: string) {
  const supabase = await createClient();
  const { profile } = await getAppContext();

  const { error } = await supabase.from("tasks").delete().eq("id", taskId);
  if (error) throw new Error(error.message);

  await supabase.from("activity_log").insert({
    task_id: null,
    user_id: profile.id,
    action: "deleted",
  });

  revalidatePath("/app/boards");
}

// =====================================================================
// COMMENTS
// =====================================================================

export async function addComment(formData: FormData) {
  const supabase = await createClient();
  const { profile } = await getAppContext();

  const taskId = String(formData.get("task_id"));
  const content = String(formData.get("content") || "").trim();

  if (!content) throw new Error("Comment cannot be empty");

  const { error } = await supabase.from("comments").insert({
    task_id: taskId,
    user_id: profile.id,
    content,
  });

  if (error) throw new Error(error.message);

  await supabase.from("activity_log").insert({
    task_id: taskId,
    user_id: profile.id,
    action: "commented",
  });

  revalidatePath("/app/boards");
}

// =====================================================================
// CHECKLIST
// =====================================================================

export async function addChecklistItem(taskId: string, content: string) {
  const supabase = await createClient();
  if (!content.trim()) throw new Error("Content required");

  const { data: existing } = await supabase
    .from("checklist_items")
    .select("position")
    .eq("task_id", taskId)
    .order("position", { ascending: false })
    .limit(1);
  const nextPos = (existing?.[0]?.position ?? -1) + 1;

  const { error } = await supabase.from("checklist_items").insert({
    task_id: taskId,
    content: content.trim(),
    position: nextPos,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/app/boards");
}

export async function toggleChecklistItem(itemId: string, checked: boolean) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("checklist_items")
    .update({ is_completed: checked })
    .eq("id", itemId);
  if (error) throw new Error(error.message);
  revalidatePath("/app/boards");
}

export async function deleteChecklistItem(itemId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("checklist_items")
    .delete()
    .eq("id", itemId);
  if (error) throw new Error(error.message);
  revalidatePath("/app/boards");
}
