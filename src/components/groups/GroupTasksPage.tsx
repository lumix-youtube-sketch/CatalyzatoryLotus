import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Plus, CheckCircle, Circle, Clock, X, Star } from "lucide-react";
import { useStore } from "@/stores/store";
import { getGroupMembers, getStudentTasks, assignTaskToStudent, updateTaskStatus, getChildTasksForParent, getTeacherAssignedTasks, setTaskGrade } from "@/lib/supabase";
import type { AssignmentStatus } from "@/types";

interface StudentTask {
  id: string;
  task_id: string;
  student_id: string;
  assigned_by: string;
  status: AssignmentStatus;
  approved_by?: string;
  approved_at?: string;
  grade?: number;
  grade_comment?: string;
  created_at: string;
  task?: {
    id: string;
    title: string;
    description?: string;
  };
}

export default function GroupTasksPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { userGroups, currentUser } = useStore();

  const [members, setMembers] = useState<any[]>([]);
  const [studentTasks, setStudentTasks] = useState<StudentTask[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDesc, setNewTaskDesc] = useState("");
  const [selectedStudent, setSelectedStudent] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "done">("all");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Grade modal state
  const [showGrade, setShowGrade] = useState(false);
  const [gradeTask, setGradeTask] = useState<StudentTask | null>(null);
  const [selectedGrade, setSelectedGrade] = useState(5);
  const [gradeComment, setGradeComment] = useState("");

  const group = userGroups.find(g => g.id === id);
  const myRole = group?.role;
  const isTeacher = myRole === "teacher";
  const isParent = myRole === "parent";
  const isStudent = myRole === "student";

  const loadData = async () => {
    if (!id) return;
    try {
      const membersData = await getGroupMembers(id);
      setMembers(membersData);

      const group = userGroups.find(g => g.id === id);
      const myRole = group?.role;
      const isStud = myRole === "student";
      const isPar = myRole === "parent";
      const isTeach = myRole === "teacher";

      if (isStud && currentUser) {
        const tasks = await getStudentTasks(currentUser);
        setStudentTasks(tasks);
      } else if (isPar && currentUser) {
        const tasks = await getChildTasksForParent(currentUser);
        setStudentTasks(tasks);
      } else if (isTeach && currentUser) {
        const tasks = await getTeacherAssignedTasks(currentUser);
        setStudentTasks(tasks);
      }
    } catch (err) {
      console.error("GroupTasksPage: failed to load data", err);
    }
  };

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const handleCreateTask = async () => {
    if (!newTaskTitle.trim() || !selectedStudent) return;
    setLoading(true);
    setError("");

    try {
      await assignTaskToStudent("temp-id", selectedStudent, currentUser!, newTaskTitle, newTaskDesc);
      setShowCreate(false);
      setNewTaskTitle("");
      setNewTaskDesc("");
      setSelectedStudent("");
      await loadData();
    } catch (err: any) {
      console.error("[GroupTasks] Error:", err);
      setError(err.message || "Ошибка создания задания. Попробуй еще раз.");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (assignmentId: string, newStatus: AssignmentStatus) => {
    if (!currentUser) return;
    try {
      await updateTaskStatus(assignmentId, newStatus, currentUser);
      await loadData();
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  const handleGrade = async () => {
    if (!gradeTask) return;
    setLoading(true);
    try {
      await setTaskGrade(gradeTask.id, selectedGrade, gradeComment);
      setShowGrade(false);
      setGradeTask(null);
      setGradeComment("");
      setSelectedGrade(5);
      await loadData();
    } catch (err: any) {
      console.error("Error setting grade:", err);
      setError(err.message || "Ошибка выставления оценки");
    } finally {
      setLoading(false);
    }
  };

  const openGradeModal = (task: StudentTask) => {
    setGradeTask(task);
    setSelectedGrade(task.grade || 5);
    setGradeComment(task.grade_comment || "");
    setShowGrade(true);
  };

  const filteredTasks = studentTasks.filter(t => {
    if (filter === "pending") return t.status === "pending";
    if (filter === "done") return t.status === "done" || t.status === "approved";
    return true;
  });

  const students = members.filter(m => m.role === "student");

  const statusColors: Record<AssignmentStatus, { bg: string; text: string; label: string }> = {
    pending: { bg: "#FFF8E6", text: "#D4A800", label: "В ожидании" },
    done: { bg: "#E6F7FF", text: "#1890FF", label: "Выполнено" },
    approved: { bg: "#F6FFED", text: "#52C41A", label: "Принято" },
    rejected: { bg: "#FFF1F0", text: "#FF4D4F", label: "Отклонено" },
  };

  const gradeColors: Record<number, { bg: string; text: string }> = {
    1: { bg: "#FFE4E4", text: "#FF4D4F" },
    2: { bg: "#FFE8CC", text: "#FF9500" },
    3: { bg: "#FFF8E6", text: "#D4A800" },
    4: { bg: "#E8F7EC", text: "#52C41A" },
    5: { bg: "#F6FFED", text: "#52C41A" },
  };

  if (!group) {
    return (
      <div style={{ padding: 24, textAlign: "center" }}>
        <p style={{ color: "#8A8580" }}>Группа не найдена</p>
      </div>
    );
  }

  return (
    <div style={{ padding: 24, maxWidth: 600, margin: "0 auto" }}>
      {/* Header */}
      <button
        onClick={() => navigate(`/groups/${id}`)}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: 6,
          color: "#8A8580",
          fontSize: 13,
          marginBottom: 12,
          padding: 0,
        }}
      >
        <ArrowLeft size={16} /> Назад к группе
      </button>

      <h1 style={{ fontSize: 24, fontWeight: 800, color: "#2D2A26", marginBottom: 4 }}>Задания</h1>
      <p style={{ fontSize: 13, color: "#8A8580", marginBottom: 20 }}>{group.name}</p>

      {/* Error */}
      {error && (
        <div style={{
          padding: "12px 16px",
          background: "#FFF0F0",
          borderRadius: 12,
          color: "#FF6B6B",
          fontSize: 13,
          marginBottom: 16,
        }}>
          {error}
        </div>
      )}

      {/* For teachers: create task button */}
      {isTeacher && (
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowCreate(true)}
          style={{
            width: "100%",
            padding: "14px",
            borderRadius: 12,
            border: "none",
            background: "linear-gradient(135deg, #7DC98F, #6BCB77)",
            color: "#fff",
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            marginBottom: 20,
          }}
        >
          <Plus size={18} /> Назначить задание
        </motion.button>
      )}

      {/* Filter tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {(["all", "pending", "done"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: "8px 16px",
              borderRadius: 20,
              border: "none",
              background: filter === f ? "#2D2A26" : "#F4F1ED",
              color: filter === f ? "#fff" : "#8A8580",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {f === "all" ? "Все" : f === "pending" ? "В ожидании" : "Выполнено"}
          </button>
        ))}
      </div>

      {/* Tasks list */}
      {filteredTasks.length === 0 ? (
        <div style={{
          textAlign: "center",
          padding: 40,
          background: "#FAF9F7",
          borderRadius: 20,
          border: "2px dashed #EAE7E2",
        }}>
          <Clock size={48} color="#B0ADA8" style={{ marginBottom: 12 }} />
          <p style={{ color: "#8A8580", fontSize: 14 }}>
            {filter === "all" ? "Пока нет заданий" : filter === "pending" ? "Нет заданий в ожидании" : "Нет выполненных заданий"}
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filteredTasks.map((task) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                background: "#fff",
                borderRadius: 14,
                padding: 16,
                border: "1px solid #EAE7E2",
              }}
            >
              <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                {/* Status icon */}
                <div style={{
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  background: statusColors[task.status].bg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}>
                  {task.status === "pending" ? (
                    <Circle size={16} color={statusColors.pending.text} />
                  ) : task.status === "done" ? (
                    <Circle size={16} color={statusColors.done.text} />
                  ) : task.status === "approved" ? (
                    <CheckCircle size={16} color={statusColors.approved.text} />
                  ) : (
                    <X size={16} color={statusColors.rejected.text} />
                  )}
                </div>

                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: 14, fontWeight: 600, color: "#2D2A26", marginBottom: 4 }}>
                    {task.task?.title || "Без названия"}
                  </h3>
                  {task.task?.description && (
                    <p style={{ fontSize: 12, color: "#8A8580", marginBottom: 8 }}>
                      {task.task.description}
                    </p>
                  )}

                  {/* Status badge */}
                  <span style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    padding: "2px 8px",
                    borderRadius: 12,
                    background: statusColors[task.status].bg,
                    color: statusColors[task.status].text,
                    fontSize: 10,
                    fontWeight: 600,
                    marginRight: 6,
                  }}>
                    {statusColors[task.status].label}
                  </span>

                  {/* Grade badge - show if graded */}
                  {task.grade && (
                    <span style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                      padding: "2px 8px",
                      borderRadius: 12,
                      background: gradeColors[task.grade]?.bg || "#F4F1ED",
                      color: gradeColors[task.grade]?.text || "#8A8580",
                      fontSize: 10,
                      fontWeight: 700,
                    }}>
                      <Star size={10} /> {task.grade}/5
                    </span>
                  )}
                </div>

                {/* Teacher actions */}
                {isTeacher && task.status === "approved" && (
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => openGradeModal(task)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 8,
                      border: "none",
                      background: task.grade ? "#52C41A" : "#FFD93D",
                      color: "#fff",
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <Star size={12} /> {task.grade ? "Изменить оценку" : "Оценить"}
                  </motion.button>
                )}

                {/* Parent can see grade but not edit */}
                {isParent && task.grade && (
                  <span style={{
                    padding: "6px 12px",
                    borderRadius: 8,
                    background: gradeColors[task.grade]?.bg || "#F4F1ED",
                    color: gradeColors[task.grade]?.text || "#8A8580",
                    fontSize: 12,
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                  }}>
                    <Star size={14} /> {task.grade}/5
                  </span>
                )}
              </div>

              {/* Grade comment - visible to all */}
              {task.grade_comment && (
                <div style={{
                  marginTop: 8,
                  padding: "8px 12px",
                  background: "#F4F1ED",
                  borderRadius: 8,
                  fontSize: 12,
                  color: "#8A8580",
                  fontStyle: "italic",
                }}>
                  "{task.grade_comment}"
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Create task modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCreate(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 100,
              padding: 20,
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "#fff",
                borderRadius: 20,
                padding: 24,
                width: "100%",
                maxWidth: 400,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: "#2D2A26" }}>Назначить задание</h2>
                <button onClick={() => setShowCreate(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                  <X size={20} color="#8A8580" />
                </button>
              </div>

              {/* Student select */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, color: "#8A8580", marginBottom: 6, display: "block" }}>Ученик</label>
                <select
                  value={selectedStudent}
                  onChange={(e) => setSelectedStudent(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "12px 14px",
                    borderRadius: 12,
                    border: "1px solid #EAE7E2",
                    fontSize: 14,
                    outline: "none",
                    background: "#fff",
                    cursor: "pointer",
                  }}
                >
                  <option value="">Выберите ученика</option>
                  {students.map((s) => (
                    <option key={s.id} value={s.user_id}>
                      {s.user_id.split("@")[0]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Task title */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, color: "#8A8580", marginBottom: 6, display: "block" }}>Задание</label>
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Выучить стихотворение"
                  style={{
                    width: "100%",
                    padding: "12px 14px",
                    borderRadius: 12,
                    border: "1px solid #EAE7E2",
                    fontSize: 14,
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* Task description */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 12, color: "#8A8580", marginBottom: 6, display: "block" }}>Описание (необязательно)</label>
                <textarea
                  value={newTaskDesc}
                  onChange={(e) => setNewTaskDesc(e.target.value)}
                  placeholder="Подробности задания..."
                  rows={3}
                  style={{
                    width: "100%",
                    padding: "12px 14px",
                    borderRadius: 12,
                    border: "1px solid #EAE7E2",
                    fontSize: 14,
                    outline: "none",
                    boxSizing: "border-box",
                    resize: "none",
                    fontFamily: "inherit",
                  }}
                />
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handleCreateTask}
                disabled={loading || !newTaskTitle.trim() || !selectedStudent}
                style={{
                  width: "100%",
                  padding: "14px",
                  borderRadius: 12,
                  border: "none",
                  background: loading || !newTaskTitle.trim() || !selectedStudent ? "#B0ADA8" : "linear-gradient(135deg, #7DC98F, #6BCB77)",
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: loading ? "default" : "pointer",
                }}
              >
                {loading ? "Создание..." : "Назначить"}
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Grade modal */}
      <AnimatePresence>
        {showGrade && gradeTask && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowGrade(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 100,
              padding: 20,
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "#fff",
                borderRadius: 20,
                padding: 24,
                width: "100%",
                maxWidth: 400,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: "#2D2A26" }}>Оценить задание</h2>
                <button onClick={() => setShowGrade(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                  <X size={20} color="#8A8580" />
                </button>
              </div>

              {/* Task title */}
              <p style={{ fontSize: 13, color: "#8A8580", marginBottom: 16 }}>
                {gradeTask.task?.title || "Задание"}
              </p>

              {/* Grade selection */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, color: "#8A8580", marginBottom: 8, display: "block" }}>Оценка</label>
                <div style={{ display: "flex", gap: 8 }}>
                  {[1, 2, 3, 4, 5].map((g) => (
                    <motion.button
                      key={g}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => setSelectedGrade(g)}
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 12,
                        border: "none",
                        background: selectedGrade === g ? gradeColors[g]?.bg : "#F4F1ED",
                        color: selectedGrade === g ? gradeColors[g]?.text : "#8A8580",
                        fontSize: 16,
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: selectedGrade === g ? `0 2px 8px ${gradeColors[g]?.text}40` : "none",
                        transition: "all 0.15s",
                      }}
                    >
                      {g}
                    </motion.button>
                  ))}
                </div>
                <p style={{ fontSize: 11, color: "#8A8580", marginTop: 6 }}>
                  1 - плохо, 5 - отлично
                </p>
              </div>

              {/* Comment */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 12, color: "#8A8580", marginBottom: 6, display: "block" }}>Комментарий (необязательно)</label>
                <textarea
                  value={gradeComment}
                  onChange={(e) => setGradeComment(e.target.value)}
                  placeholder="Молодец, хорошо выполнил..."
                  rows={2}
                  style={{
                    width: "100%",
                    padding: "12px 14px",
                    borderRadius: 12,
                    border: "1px solid #EAE7E2",
                    fontSize: 13,
                    outline: "none",
                    boxSizing: "border-box",
                    resize: "none",
                    fontFamily: "inherit",
                  }}
                />
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handleGrade}
                disabled={loading}
                style={{
                  width: "100%",
                  padding: "14px",
                  borderRadius: 12,
                  border: "none",
                  background: loading ? "#B0ADA8" : "linear-gradient(135deg, #FFD93D, #FFC107)",
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: loading ? "default" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                {loading ? "Сохранение..." : "Поставить оценку"}
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
