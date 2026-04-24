import { useState } from "react";
import { Plus, Trash2, Flame } from "lucide-react";
import { motion } from "framer-motion";
import { useStore } from "@/stores/store";
import { format } from "date-fns";

const DAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export default function HabitsPage() {
  const { habits, habitLogs, addHabit, toggleHabitLog, deleteHabit } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const today = new Date().toISOString().split("T")[0];

  const getWeek = (habitId: string) =>
    Array.from({ length: 7 }, (_, i) => {
      const d = format(new Date(Date.now() - (6 - i) * 86400000), "yyyy-MM-dd");
      return { date: d, done: habitLogs.some((l) => l.habitId === habitId && l.date === d && l.done) };
    });

  const getStreak = (habitId: string) => {
    const logs = habitLogs.filter((l) => l.habitId === habitId && l.done).sort((a, b) => b.date.localeCompare(a.date));
    let count = 0;
    for (let i = 0; i < 30; i++) {
      const ds = format(new Date(Date.now() - i * 86400000), "yyyy-MM-dd");
      if (logs.some((l) => l.date === ds)) count++;
      else if (i > 0) break;
    }
    return count;
  };

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-extrabold text-text-primary">Привычки</h1>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2 text-sm" style={{ background: "#E8B89D" }}>
          <Plus size={15} /> Добавить
        </button>
      </div>

      {showForm && (
        <div className="card p-4 mb-6 flex gap-3 items-end">
          <input value={title} onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && title.trim() && (addHabit({ title, frequency: "daily", targetPerWeek: 5 }), setTitle(""), setShowForm(false))}
            placeholder="Название привычки..." autoFocus
            className="flex-1 px-4 py-3 bg-surface-alt rounded-xl text-sm text-text-primary outline-none border border-border focus:border-accent transition-all" />
          <button onClick={() => title.trim() && (addHabit({ title, frequency: "daily", targetPerWeek: 5 }), setTitle(""), setShowForm(false))}
            className="px-5 py-3 rounded-xl text-sm font-semibold text-white" style={{ background: "#E8B89D" }}>
            Сохранить
          </button>
          <button onClick={() => setShowForm(false)} className="px-4 py-3 text-text-secondary text-sm">Отмена</button>
        </div>
      )}

      {habits.length === 0 ? (
        <div className="text-center py-20 text-text-secondary">
          <Flame size={48} className="mx-auto mb-3 opacity-20" />
          <p className="text-sm">Нет привычек. Создай первую!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {habits.map((habit, i) => {
            const week = getWeek(habit.id);
            const streak = getStreak(habit.id);
            const done7 = week.filter((d) => d.done).length;
            return (
              <motion.div key={habit.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                className="card p-5">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    {streak > 0 && (
                      <div className="flex items-center gap-1 text-sm font-bold" style={{ color: "#E8B89D" }}>
                        <Flame size={15} className={streak >= 7 ? "animate-pulse" : ""} />
                        {streak}
                      </div>
                    )}
                    <h3 className="font-semibold text-sm text-text-primary">{habit.title}</h3>
                  </div>
                  <button onClick={() => deleteHabit(habit.id)} className="text-text-secondary hover:text-[#FF6B6B] transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
                <div className="h-1 bg-surface-alt rounded-full mb-4 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(done7 / 7) * 100}%`, background: "#E8B89D" }} />
                </div>
                <div className="flex gap-2 justify-between">
                  {week.map((d, i) => (
                    <button key={i} onClick={() => toggleHabitLog(habit.id, d.date)}
                      className="flex flex-col items-center gap-1.5">
                      <div className={`w-10 h-10 rounded-xl border-2 flex items-center justify-center text-xs font-mono transition-all ${
                        d.date === today
                          ? d.done ? { borderColor: "#E8B89D", background: "#E8B89D", color: "#fff" }
                          : { borderColor: "#E8B89D", color: "#E8B89D", background: "#FFF8F5" }
                          : d.done ? { borderColor: "#F3F1ED", background: "#E8B89D25", color: "#E8B89D" }
                          : { borderColor: "#F3F1ED", color: "#8A8580" }
                      }`}>
                        {d.done ? "✓" : DAYS[i][0]}
                      </div>
                      <span className="text-[9px] text-text-secondary">{DAYS[i]}</span>
                    </button>
                  ))}
                </div>
                <p className="text-center text-xs text-text-secondary mt-2">{done7} из 7 дней</p>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}