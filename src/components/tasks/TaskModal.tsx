import { useState } from "react";
import { X } from "lucide-react";
import { useStore } from "@/stores/store";
import type { Priority } from "@/types";

const PRIORITIES: Priority[] = ["low", "medium", "high", "urgent"];
const PRI_COL: Record<Priority, string> = { low: "#A8C5B5", medium: "#7AAFCA", high: "#E8B89D", urgent: "#FF6B6B" };
const PRI_LAB: Record<Priority, string> = { low: "Низкий", medium: "Средний", high: "Высокий", urgent: "Срочный" };

export default function TaskModal({ open = true, onClose }: { open?: boolean; onClose: () => void }) {
  const { addTask, categories } = useStore();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");

  const submit = () => {
    if (!title.trim()) return;
    addTask({ title, description, deadline: deadline || undefined, categoryId: categoryId || undefined, priority });
    setTitle(""); setDescription(""); setDeadline(""); setCategoryId(""); setPriority("medium");
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.3)", backdropFilter: "blur(8px)" }}
      onClick={onClose}>
      <div className="bg-surface rounded-2xl shadow-xl w-full max-w-md p-6 border border-border" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-extrabold text-lg text-text-primary">Новая задача</h2>
          <button onClick={onClose}
            className="w-8 h-8 rounded-xl flex items-center justify-center bg-surface-alt text-text-secondary hover:text-text-primary transition-colors">
            <X size={14} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">Название *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Что нужно сделать?"
              className="w-full px-4 py-3 bg-surface-alt rounded-xl text-sm text-text-primary outline-none border border-border focus:border-accent transition-all" />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1.5">Описание</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Подробности…" rows={3}
              className="w-full px-4 py-3 bg-surface-alt rounded-xl text-sm text-text-primary outline-none border border-border focus:border-accent transition-all resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">Дедлайн</label>
              <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-4 py-2.5 bg-surface-alt rounded-xl text-sm text-text-primary outline-none border border-border focus:border-accent transition-all" />
            </div>
            <div>
              <label className="block text-xs font-medium text-text-secondary mb-1.5">Категория</label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-4 py-2.5 bg-surface-alt rounded-xl text-sm text-text-primary outline-none border border-border focus:border-accent transition-all">
                <option value="">Без категории</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-2">Приоритет</label>
            <div className="flex gap-2">
              {PRIORITIES.map((p) => (
                <button key={p} onClick={() => setPriority(p)}
                  className={`flex-1 py-2 rounded-xl text-xs font-medium border transition-all ${
                    priority === p ? "border-current" : "border-border text-text-secondary hover:border-accent"
                  }`}
                  style={priority === p ? { color: PRI_COL[p], background: PRI_COL[p] + "15" } : {}}>
                  {PRI_LAB[p]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose}
            className="flex-1 py-3 rounded-xl border border-border text-text-secondary text-sm hover:bg-surface-alt transition-colors">
            Отмена
          </button>
          <button onClick={submit} disabled={!title.trim()}
            className="flex-1 py-3 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-[#97b8a5] transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
            Создать
          </button>
        </div>
      </div>
    </div>
  );
}