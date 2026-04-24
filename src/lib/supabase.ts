import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://igoccpplnsvgfyppdmla.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imlnb2NjcHBsbnN2Z2Z5cHBkbWxhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY3ODA5MTAsImV4cCI6MjA5MjM1NjkxMH0.mu2Q63dRu1XpCHW1yFduf0UXgPXAA74DU0WuXhkFh_0";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Helper functions for groups
export async function createGroup(name: string, description: string, userId: string) {
  // Generate 6-char invite code
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let inviteCode = "";
  for (let i = 0; i < 6; i++) {
    inviteCode += chars[Math.floor(Math.random() * chars.length)];
  }

  const { data, error } = await supabase
    .from("groups")
    .insert([{
      name,
      description,
      invite_code: inviteCode,
      created_by: userId
    }])
    .select()
    .single();

  if (error) {
    console.error("Error creating group:", error);
    throw error;
  }

  // Add creator as teacher
  const { error: memberError } = await supabase
    .from("group_members")
    .insert([{
      group_id: data.id,
      user_id: userId,
      role: "teacher"
    }]);

  if (memberError) {
    console.error("Error adding teacher:", memberError);
  }

  return data;
}

export async function joinGroupByCode(inviteCode: string, userId: string, role: "student" | "parent") {
  // Find group by invite code
  const { data: group, error: groupError } = await supabase
    .from("groups")
    .select("*")
    .eq("invite_code", inviteCode.toUpperCase())
    .single();

  if (groupError || !group) throw new Error("Группа не найдена");

  // Add user as member
  const { error: memberError } = await supabase
    .from("group_members")
    .insert([{
      group_id: group.id,
      user_id: userId,
      role
    }]);

  if (memberError) {
    if (memberError.code === "23505") {
      throw new Error("Вы уже состоите в этой группе");
    }
    throw memberError;
  }

  return group;
}

export async function getUserGroups(userId: string) {
  const { data, error } = await supabase
    .from("group_members")
    .select(`
      role,
      group:groups (
        *,
        invite_code
      )
    `)
    .eq("user_id", userId);

  if (error) {
    console.error("Error getting groups:", error);
    return [];
  }
  return data || [];
}

export async function getGroupMembers(groupId: string) {
  const { data, error } = await supabase
    .from("group_members")
    .select("*")
    .eq("group_id", groupId);

  if (error) {
    console.error("Error getting members:", error);
    return [];
  }
  return data || [];
}

export async function removeGroupMember(memberId: string) {
  const { error } = await supabase
    .from("group_members")
    .delete()
    .eq("id", memberId);

  if (error) throw error;
}

export async function leaveGroup(groupId: string, userId: string) {
  const { error } = await supabase
    .from("group_members")
    .delete()
    .eq("group_id", groupId)
    .eq("user_id", userId);

  if (error) throw error;
}

// Task assignment functions
export async function assignTaskToStudent(taskId: string, studentId: string, assignedBy: string, taskTitle: string, taskDescription?: string) {
  // Generate proper UUID for the task
  const uuid = crypto.randomUUID();

  console.log("[Supabase] Creating task:", taskTitle);
  console.log("[Supabase] Student ID:", studentId);
  console.log("[Supabase] Assigned by:", assignedBy);

  // First create the task in tasks table
  const { error: taskError } = await supabase
    .from("tasks")
    .insert([{
      id: uuid,
      title: taskTitle,
      description: taskDescription || "",
      group_id: null,
      status: "todo",
      order: 0,
    }]);

  if (taskError) {
    console.error("[Supabase] Task insert error:", taskError);
    throw new Error("Не удалось создать задачу: " + taskError.message);
  }

  console.log("[Supabase] Task created with UUID:", uuid);

  // Check if already assigned
  const { data: existing } = await supabase
    .from("task_assignments")
    .select("id")
    .eq("task_id", uuid)
    .eq("student_id", studentId)
    .single();

  if (existing) throw new Error("Задание уже назначено");

  // Create assignment
  const { error: assignError } = await supabase
    .from("task_assignments")
    .insert([{
      task_id: uuid,
      student_id: studentId,
      assigned_by: assignedBy,
      status: "pending",
    }]);

  if (assignError) {
    console.error("[Supabase] Assignment insert error:", assignError);
    throw new Error("Не удалось назначить задачу: " + assignError.message);
  }

  console.log("[Supabase] Assignment created successfully");
}

export async function getStudentTasks(studentId: string) {
  const { data, error } = await supabase
    .from("task_assignments")
    .select(`
      *,
      task:tasks (*)
    `)
    .eq("student_id", studentId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getTeacherAssignedTasks(teacherId: string) {
  const { data, error } = await supabase
    .from("task_assignments")
    .select(`
      *,
      task:tasks (*)
    `)
    .eq("assigned_by", teacherId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function updateTaskStatus(assignmentId: string, status: string, userId: string) {
  const update: any = { status };
  if (status === "approved" || status === "rejected") {
    update.approved_by = userId;
    update.approved_at = new Date().toISOString();
  }

  const { error } = await supabase
    .from("task_assignments")
    .update(update)
    .eq("id", assignmentId);

  if (error) throw error;
}

export async function setTaskGrade(assignmentId: string, grade: number, comment?: string) {
  const update: any = { grade };
  if (comment) {
    update.grade_comment = comment;
  }

  const { error } = await supabase
    .from("task_assignments")
    .update(update)
    .eq("id", assignmentId);

  if (error) throw error;
}

export async function createGroupTask(groupId: string, title: string, description: string, createdBy: string) {
  const { data, error } = await supabase
    .from("tasks")
    .insert([{
      group_id: groupId,
      title,
      description,
      created_by: createdBy,
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getGroupTasks(groupId: string) {
  const { data, error } = await supabase
    .from("tasks")
    .select("*")
    .eq("group_id", groupId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function deleteGroupTask(taskId: string) {
  const { error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", taskId);

  if (error) throw error;
}

// Parent-child linking functions
export async function sendParentRequest(parentEmail: string, childEmail: string) {
  // Check if link already exists
  const { data: existing } = await supabase
    .from("parent_child_links")
    .select("id, status")
    .eq("parent_id", parentEmail)
    .eq("child_id", childEmail)
    .single();

  if (existing) {
    if (existing.status === "pending") throw new Error("Запрос уже отправлен");
    if (existing.status === "accepted") throw new Error("Связь уже установлена");
    if (existing.status === "rejected") {
      // Update rejected to pending
      await supabase.from("parent_child_links").update({ status: "pending" }).eq("id", existing.id);
      return;
    }
  }

  const { error } = await supabase
    .from("parent_child_links")
    .insert([{
      parent_id: parentEmail,
      child_id: childEmail,
      status: "pending",
    }]);

  if (error) throw error;
}

export async function getPendingParentRequests(childEmail: string) {
  const { data, error } = await supabase
    .from("parent_child_links")
    .select("*")
    .eq("child_id", childEmail)
    .eq("status", "pending");

  if (error) throw error;
  return data || [];
}

export async function respondToParentRequest(requestId: string, accept: boolean) {
  const { error } = await supabase
    .from("parent_child_links")
    .update({ status: accept ? "accepted" : "rejected" })
    .eq("id", requestId);

  if (error) throw error;
}

export async function getLinkedChildren(parentEmail: string) {
  const { data, error } = await supabase
    .from("parent_child_links")
    .select("child_id, status")
    .eq("parent_id", parentEmail)
    .eq("status", "accepted");

  if (error) throw error;
  return data || [];
}

export async function getLinkedParents(childEmail: string) {
  const { data, error } = await supabase
    .from("parent_child_links")
    .select("parent_id, status")
    .eq("child_id", childEmail)
    .eq("status", "accepted");

  if (error) throw error;
  return data || [];
}

export async function getChildTasksForParent(parentEmail: string) {
  // Get all linked children
  const linked = await getLinkedChildren(parentEmail);
  const childIds = linked.map(l => l.child_id);

  if (childIds.length === 0) return [];

  // Get tasks for all linked children
  const { data, error } = await supabase
    .from("task_assignments")
    .select(`
      *,
      task:tasks (*)
    `)
    .in("student_id", childIds)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

// ============================================
// Telegram Notifications
// ============================================

export interface TelegramStatus {
  linked: boolean;
  chat_id?: string;
  username?: string;
  enabled?: boolean;
  notify_deadlines?: boolean;
  notify_daily_stats?: boolean;
  notify_habits?: boolean;
  timezone?: string;
}

// Sync all user data to Supabase
export async function syncLotusData(email: string, data: {
  tasks?: any[];
  categories?: any[];
  habits?: any[];
  habitLogs?: any[];
  graphEntries?: any[];
  graphEdges?: any[];
  aiPersonality?: string;
  aiTone?: string;
  userGender?: string;
  stats?: any[];
}): Promise<void> {
  const { error } = await supabase.rpc("sync_lotus_data", {
    p_email: email,
    p_tasks: data.tasks || [],
    p_categories: data.categories || [],
    p_habits: data.habits || [],
    p_habit_logs: data.habitLogs || [],
    p_graph_entries: data.graphEntries || [],
    p_graph_edges: data.graphEdges || [],
    p_ai_personality: data.aiPersonality || "levi",
    p_ai_tone: data.aiTone || "medium",
    p_user_gender: data.userGender || "other",
    p_stats: data.stats || [],
  });
  if (error) {
    console.error("[Supabase] syncLotusData error:", error);
    throw error;
  }
}

// Link Telegram account
export async function linkTelegram(email: string, chatId: string, username?: string): Promise<void> {
  const { error } = await supabase.rpc("link_telegram", {
    p_email: email,
    p_chat_id: chatId,
    p_username: username,
  });
  if (error) {
    console.error("[Supabase] linkTelegram error:", error);
    throw error;
  }
}

// Unlink Telegram account
export async function unlinkTelegram(chatId: string): Promise<void> {
  const { error } = await supabase.rpc("unlink_telegram", { p_chat_id: chatId });
  if (error) {
    console.error("[Supabase] unlinkTelegram error:", error);
    throw error;
  }
}

// Check Telegram link status
export async function checkTelegramLink(email: string): Promise<TelegramStatus> {
  const { data, error } = await supabase.rpc("check_telegram_link", { p_email: email });
  if (error) {
    console.error("[Supabase] checkTelegramLink error:", error);
    return { linked: false };
  }
  return data as TelegramStatus;
}

// Update Telegram notification settings
export async function updateTelegramSettings(
  email: string,
  settings: {
    enabled?: boolean;
    notify_deadlines?: boolean;
    notify_daily_stats?: boolean;
    notify_habits?: boolean;
  }
): Promise<void> {
  const { error } = await supabase.rpc("update_telegram_settings", {
    p_email: email,
    p_enabled: settings.enabled,
    p_notify_deadlines: settings.notify_deadlines,
    p_notify_daily_stats: settings.notify_daily_stats,
    p_notify_habits: settings.notify_habits,
  });
  if (error) {
    console.error("[Supabase] updateTelegramSettings error:", error);
    throw error;
  }
}