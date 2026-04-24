import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Circle, Trash2, Plus, Search } from "lucide-react";
import { useStore } from "@/stores/store";
import TaskModal from "./TaskModal";

type Filter = "all" | "today" | "done" | "overdue";

export default function TasksPage() {
  const { tasks, toggleTask, deleteTask, categories } = useStore();
  const [filter, setFilter] = useState<Filter>("all");
  const [modal, setModal] = useState(false);
  const today = new Date().toISOString().split("T")[0];

  const filtered = tasks.filter((t) => {
    if (filter === "today") return t.deadline === today;
    if (filter === "done") return t.status === "done";
    if (filter === "overdue") return (t.deadline && t.deadline < today && t.status !== "done") || t.status === "overdue";
    return true;
  });

  const PRIORITY_COL: Record<string, string> = { urgent: "#FF6B6B", high: "#FFD93D", medium: "#7AAFCA", low: "#B0ADA8" };

  return (
    <div className="p-6 max-w-3xl mx-auto h-full overflow-y-auto" style={{ background: "#FAF9F7" }}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#2D2A26]">Задачи</h1>
          <p className="text-xs text-[#8A8580] mt-0.5">{tasks.filter((t) => t.status !== "done").length} активных из {tasks.length}</p>
        </div>
        <button onClick={() => setModal(true)}
          className="flex items-center gap-2 text-sm px-4 py-2 rounded-xl font-semibold text-white transition-all hover:-translate-y-0.5"
          style={{ background: "linear-gradient(135deg, #7DC98F, #6BCB77)", boxShadow: "0 2px 8px rgba(107,203,119,0.3)" }}>
          <Plus size={15} /> Добавить
        </button>
      </div>

      <div className="flex gap-2 mb-6">
        {(["all", "today", "done", "overdue"] as Filter[]).map((f) => {
          const active = filter === f;
          return (
            <button key={f} onClick={() => setFilter(f)}
              className="px-4 py-2 rounded-xl text-xs font-semibold transition-all"
              style={active
                ? { background: "linear-gradient(135deg, #7DC98F, #6BCB77)", color: "#fff", boxShadow: "0 2px 8px rgba(107,203,119,0.3)" }
                : { background: "#FFFFFF", color: "#8A8580", border: "1px solid #EAE7E2" }}>
              { { all: "Все", today: "Сегодня", done: "Выполнено", overdue: "Просроченные" }[f] }
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-2xl bg-white mx-auto mb-4 flex items-center justify-center shadow-sm">
            <Search size={28} className="text-[#B0ADA8]" />
          </div>
          <p className="text-sm text-[#8A8580]">Ничего не найдено</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((task, i) => {
            const cat = categories.find((c) => c.id === task.categoryId);
            const isOverdue = (task.deadline && task.deadline < today && task.status !== "done") || task.status === "overdue";
            return (
              <motion.div key={task.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                className="flex items-center gap-3 p-4 rounded-2xl bg-white border border-[#EAE7E2] shadow-sm hover:shadow-md transition-all group"
                style={isOverdue ? { borderLeft: "3px solid #FF6B6B" } : {}}>
                <button onClick={() => toggleTask(task.id)} className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center hover:bg-[#F4F1ED] transition-colors">
                  {task.status === "done"
                    ? <CheckCircle2 size={20} style={{ color: "#7DC98F" }} />
                    : <Circle size={20} className="text-[#B0ADA8] group-hover:text-[#7DC98F] transition-colors" />
                  }
                </button>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${task.status === "done" ? "line-through text-[#8A8580]" : "text-[#2D2A26]"}`}>{task.title}</p>
                  {task.deadline && (
                    <p className={`text-[11px] mt-0.5 ${isOverdue ? "text-[#FF6B6B]" : "text-[#8A8580]"}`}>
                      {task.deadline}
                    </p>
                  )}
                </div>
                {task.priority && task.status !== "done" && (
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: PRIORITY_COL[task.priority] }} />
                )}
                {cat && (
                  <span className="text-[9px] px-2 py-0.5 rounded-full border flex-shrink-0" style={{ borderColor: `${cat.color}50`, color: cat.color }}>
                    {cat.name}
                  </span>
                )}
                <button onClick={() => deleteTask(task.id)}
                  className="w-7 h-7 rounded-xl flex items-center justify-center text-[#B0ADA8] opacity-0 group-hover:opacity-100 hover:bg-[#FF6B6B]/10 hover:text-[#FF6B6B] transition-all">
                  <Trash2 size={13} />
                </button>
              </motion.div>
            );
          })}
        </div>
      )}
      <TaskModal open={modal} onClose={() => setModal(false)} />
    </div>
  );
}