import { useState, useCallback } from "react";
import GridLayout, { WidthProvider } from "react-grid-layout/legacy";
import { useStore } from "@/stores/store";
import { format, subDays } from "date-fns";
import { ru } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2, Circle, Plus, Flame, TrendingUp, Zap, Target, Star, X, Activity, Maximize2, GitBranch, Settings, CircleDot, LayoutGrid, TrendingDown,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area, PieChart as RePieChart, Pie, Cell,
} from "recharts";
import AIChatPanel from "@/components/ai/AIChatPanel";
import TaskModal from "@/components/tasks/TaskModal";
import { useNavigate } from "react-router-dom";

const RGL = WidthProvider(GridLayout);
const DAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const ROW_H = 38;

function ph(rows: number) { return rows * ROW_H + (rows - 1) * 10; }

// Available panel types
const ALL_PANELS = [
  { id: "ring", title: "Сегодня", icon: Target, color: "#7DC98F", preview: "progress-ring" },
  { id: "weekchart", title: "Неделя", icon: TrendingUp, color: "#7DC98F", preview: "bar-chart" },
  { id: "donut", title: "Категории", icon: Star, color: "#C4B5E0", preview: "donut-chart" },
  { id: "trend", title: "Тренд 14 дней", icon: Activity, color: "#7AAFCA", preview: "line-chart" },
  { id: "tasks", title: "Задачи", icon: CheckCircle2, color: "#7AAFCA", preview: "task-list" },
  { id: "habits", title: "Привычки", icon: Flame, color: "#FFD93D", preview: "habit-streak" },
  { id: "stats", title: "Показатели", icon: CircleDot, color: "#C4B5E0", preview: "stats-grid" },
  { id: "priority", title: "По приоритету", icon: Zap, color: "#FF6B6B", preview: "priority-list" },
  { id: "graph", title: "Граф", icon: GitBranch, color: "#C4B5E0", preview: "mini-graph" },
];

// Mini previews for panel selector
function PanelPreview({ preview }: { preview: string }) {
  switch (preview) {
    case "progress-ring":
      return (
        <svg viewBox="0 0 60 60" style={{ width: 40, height: 40 }}>
          <circle cx="30" cy="30" r="24" fill="none" stroke="#EAE7E2" strokeWidth="5" />
          <circle cx="30" cy="30" r="24" fill="none" stroke="#7DC98F" strokeWidth="5"
            strokeDasharray="75 75" strokeLinecap="round" style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%" }} />
        </svg>
      );
    case "bar-chart":
      return (
        <svg viewBox="0 0 60 40" style={{ width: 50, height: 35 }}>
          <rect x="5" y="20" width="8" height="18" rx="2" fill="#EAE7E2" />
          <rect x="18" y="10" width="8" height="28" rx="2" fill="#7DC98F" />
          <rect x="31" y="15" width="8" height="23" rx="2" fill="#EAE7E2" />
          <rect x="44" y="5" width="8" height="33" rx="2" fill="#7DC98F" />
        </svg>
      );
    case "donut-chart":
      return (
        <svg viewBox="0 0 60 60" style={{ width: 40, height: 40 }}>
          <circle cx="30" cy="30" r="22" fill="none" stroke="#C4B5E0" strokeWidth="8" strokeDasharray="35 100" />
          <circle cx="30" cy="30" r="22" fill="none" stroke="#7AAFCA" strokeWidth="8" strokeDasharray="45 100" style={{ transform: "rotate(120deg)", transformOrigin: "50% 50%" }} />
          <circle cx="30" cy="30" r="22" fill="none" stroke="#7DC98F" strokeWidth="8" strokeDasharray="50 100" style={{ transform: "rotate(240deg)", transformOrigin: "50% 50%" }} />
        </svg>
      );
    case "line-chart":
      return (
        <svg viewBox="0 0 60 30" style={{ width: 50, height: 25 }}>
          <polyline points="5,25 15,18 25,22 35,12 45,15 55,8" fill="none" stroke="#7AAFCA" strokeWidth="2" />
          <circle cx="55" cy="8" r="3" fill="#7AAFCA" />
        </svg>
      );
    case "task-list":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#7DC98F" }} />
            <div style={{ width: 40, height: 6, background: "#EAE7E2", borderRadius: 3 }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", border: "2px solid #EAE7E2" }} />
            <div style={{ width: 30, height: 6, background: "#EAE7E2", borderRadius: 3 }} />
          </div>
        </div>
      );
    case "habit-streak":
      return (
        <div style={{ display: "flex", gap: 4 }}>
          {[0, 1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: i < 5 ? "#FFD93D" : "#EAE7E2" }} />
          ))}
        </div>
      );
    case "stats-grid":
      return (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4 }}>
          <div style={{ width: 20, height: 20, background: "#7DC98F", borderRadius: 4, opacity: 0.6 }} />
          <div style={{ width: 20, height: 20, background: "#FFD93D", borderRadius: 4, opacity: 0.6 }} />
          <div style={{ width: 20, height: 20, background: "#7AAFCA", borderRadius: 4, opacity: 0.6 }} />
          <div style={{ width: 20, height: 20, background: "#C4B5E0", borderRadius: 4, opacity: 0.6 }} />
        </div>
      );
    case "priority-list":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#FF6B6B" }} />
            <div style={{ width: 35, height: 5, background: "#EAE7E2", borderRadius: 3 }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#FFD93D" }} />
            <div style={{ width: 25, height: 5, background: "#EAE7E2", borderRadius: 3 }} />
          </div>
        </div>
      );
    case "mini-graph":
      return (
        <svg viewBox="0 0 60 40" style={{ width: 50, height: 35 }}>
          <circle cx="15" cy="20" r="6" fill="#C4B5E0" />
          <circle cx="35" cy="10" r="6" fill="#9B8ABF" />
          <circle cx="45" cy="30" r="6" fill="#C4B5E0" />
          <line x1="21" y1="17" x2="29" y2="13" stroke="#C4B5E0" strokeWidth="2" />
          <line x1="35" y1="16" x2="39" y2="24" stroke="#C4B5E0" strokeWidth="2" />
          <line x1="21" y1="24" x2="39" y2="28" stroke="#C4B5E0" strokeWidth="2" />
        </svg>
      );
    default:
      return <LayoutGrid size={24} color="#8A8580" />;
  }
}

// Panel selector modal
function AddPanelModal({ onSelect, onClose, hiddenPanels }: { onSelect: (id: string) => void; onClose: () => void; hiddenPanels: string[] }) {
  const available = ALL_PANELS.filter(p => !hiddenPanels.includes(p.id));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.3)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        style={{ background: "#fff", borderRadius: 20, padding: 20, width: 320, maxHeight: "70vh", overflow: "auto", boxShadow: "0 12px 40px rgba(0,0,0,0.15)" }}
      >
        <h3 style={{ fontSize: 16, fontWeight: 700, color: "#2D2A26", marginBottom: 16 }}>Добавить виджет</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {available.map((panel) => (
            <motion.button
              key={panel.id}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => { onSelect(panel.id); onClose(); }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 14px",
                background: "#FAF9F7",
                border: "1px solid #EAE7E2",
                borderRadius: 12,
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <PanelPreview preview={panel.preview} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#2D2A26" }}>{panel.title}</div>
              </div>
              <Plus size={16} color="#8A8580" />
            </motion.button>
          ))}
          {available.length === 0 && (
            <p style={{ textAlign: "center", color: "#8A8580", fontSize: 13, padding: 20 }}>Все виджеты уже добавлены</p>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function FullscreenModal({ panelKey, onClose }: { panelKey: string; onClose: () => void }) {
  const { tasks, toggleTask, stats, categories, habits, habitLogs } = useStore();
  const now = new Date();
  const today = now.toISOString().split("T")[0];
  const PRIORITY_COL: Record<string, string> = { urgent: "#FF6B6B", high: "#FFD93D", medium: "#7AAFCA", low: "#B0ADA8" };
  const todayTasks = tasks.filter((t) => t.deadline === today || (!t.deadline && t.status !== "done"));
  const done = todayTasks.filter((t) => t.status === "done").length;
  const total = todayTasks.length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const ringColor = pct >= 70 ? "#7DC98F" : pct >= 40 ? "#FFD93D" : "#FF6B6B";

  const weekData = Array.from({ length: 7 }, (_, i) => {
    const dd = subDays(now, 6 - i);
    const ds = dd.toISOString().split("T")[0];
    const s = stats.find((x) => x.date === ds) || { totalTasks: 0, completedTasks: 0 };
    return { name: DAYS[dd.getDay() === 0 ? 6 : dd.getDay() - 1], ...s };
  });

  const trendData = Array.from({ length: 30 }, (_, i) => {
    const ds = subDays(now, 29 - i).toISOString().split("T")[0];
    const s = stats.find((x) => x.date === ds) || { totalTasks: 0, completedTasks: 0 };
    return { day: i + 1, completed: s.completedTasks };
  });

  const donutData = categories.map((c) => ({
    name: c.name, value: tasks.filter((t) => t.categoryId === c.id).length, color: c.color,
  })).filter((c) => c.value > 0);

  const titles: Record<string, string> = {
    ring: "Сегодня", weekchart: "Неделя", donut: "Категории", trend: "Тренд 30 дней",
    tasks: "Задачи", habits: "Привычки", stats: "Показатели", priority: "По приоритету", graph: "Граф",
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.4)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 40 }}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        style={{ background: "#fff", borderRadius: 28, width: "100%", maxWidth: 720, height: "80vh", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 24px 80px rgba(0,0,0,0.2)" }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 24px", borderBottom: "1px solid #EAE7E2" }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: "#2D2A26" }}>{titles[panelKey] || panelKey}</h2>
          <button onClick={onClose} style={{ width: 36, height: 36, borderRadius: 12, border: "none", background: "#F4F1ED", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#8A8580" }}>
            <X size={16} />
          </button>
        </div>
        <div style={{ flex: 1, padding: 24, overflow: "auto" }}>
          {panelKey === "ring" && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 16 }}>
              <svg viewBox="0 0 100 100" style={{ width: 180, height: 180, transform: "rotate(-90deg)" }}>
                <circle cx="50" cy="50" r="40" fill="none" stroke="#EAE7E2" strokeWidth="10" />
                <circle cx="50" cy="50" r="40" fill="none" stroke={ringColor} strokeWidth="10"
                  strokeDasharray={`${pct * 2.51} 251`} strokeLinecap="round" />
              </svg>
              <div style={{ textAlign: "center" }}>
                <p style={{ fontSize: 40, fontWeight: 800, color: "#2D2A26" }}>{pct}%</p>
                <p style={{ fontSize: 14, color: "#8A8580" }}>{done} из {total} задач выполнено</p>
              </div>
            </div>
          )}
          {panelKey === "weekchart" && (
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={weekData} barGap={6}>
                <XAxis dataKey="name" tick={{ fontSize: 14, fill: "#8A8580" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 13, fill: "#8A8580" }} tickLine={false} axisLine={false} width={32} />
                <Tooltip contentStyle={{ background: "#fff", border: "1px solid #EAE7E2", borderRadius: 12, fontSize: 13 }} />
                <Bar dataKey="completedTasks" fill="#7DC98F" radius={[6, 6, 0, 0]} name="Выполнено" />
                <Bar dataKey="totalTasks" fill="#EAE7E2" radius={[6, 6, 0, 0]} name="Всего" />
              </BarChart>
            </ResponsiveContainer>
          )}
          {panelKey === "trend" && (
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="fg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7DC98F" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#7DC98F" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#8A8580" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 12, fill: "#8A8580" }} tickLine={false} axisLine={false} width={32} />
                <Tooltip contentStyle={{ background: "#fff", border: "1px solid #EAE7E2", borderRadius: 12, fontSize: 13 }} />
                <Area type="monotone" dataKey="completed" stroke="#7DC98F" fill="url(#fg)" strokeWidth={2.5} name="Выполнено" />
              </AreaChart>
            </ResponsiveContainer>
          )}
          {panelKey === "donut" && (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24, height: "100%", justifyContent: "center" }}>
              <ResponsiveContainer width="100%" height={300}>
                <RePieChart>
                  <Pie data={donutData} cx="50%" cy="50%" innerRadius={60} outerRadius={110} paddingAngle={4} dataKey="value">
                    {donutData.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "#fff", border: "1px solid #EAE7E2", borderRadius: 12, fontSize: 13 }} />
                </RePieChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
                {donutData.map((d) => (
                  <span key={d.name} style={{ fontSize: 13, padding: "6px 14px", borderRadius: 100, background: `${d.color}20`, color: d.color, fontWeight: 600 }}>
                    {d.name} — {d.value}
                  </span>
                ))}
              </div>
            </div>
          )}
          {panelKey === "tasks" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, height: "100%", overflow: "auto" }}>
              {todayTasks.length === 0 && <p style={{ color: "#8A8580", textAlign: "center", marginTop: 40 }}>Нет задач на сегодня</p>}
              {todayTasks.map((t) => (
                <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: "#FAF9F7", borderRadius: 14 }}>
                  <button onClick={() => toggleTask(t.id)} onMouseDown={(e) => e.stopPropagation()} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, flexShrink: 0 }}>
                    {t.status === "done" ? <CheckCircle2 size={20} color="#7DC98F" /> : <Circle size={20} color="#B0ADA8" />}
                  </button>
                  <span style={{ fontSize: 15, color: t.status === "done" ? "#B0ADA8" : "#2D2A26", textDecoration: t.status === "done" ? "line-through" : "none", flex: 1 }}>
                    {t.title}
                  </span>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: PRIORITY_COL[t.priority] || "#EAE7E2" }} />
                </div>
              ))}
            </div>
          )}
          {panelKey === "habits" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, height: "100%", overflow: "auto" }}>
              {habits.map((h) => {
                const doneToday = habitLogs.some((l) => l.habitId === h.id && l.date === today && l.done);
                return (
                  <div key={h.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: "#FAF9F7", borderRadius: 14 }}>
                    <Flame size={18} color={doneToday ? "#FFD93D" : "#D4D1CC"} />
                    <span style={{ fontSize: 15, color: "#2D2A26", flex: 1 }}>{h.title}</span>
                    <span style={{ fontSize: 12, color: doneToday ? "#7DC98F" : "#8A8580", fontWeight: 600 }}>
                      {doneToday ? "✓ Выполнено" : "Не выполнено"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
          {panelKey === "stats" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, height: "100%" }}>
              {[
                { label: "Выполнено", value: tasks.filter((t) => t.status === "done").length, color: "#7DC98F" },
                { label: "В работе", value: tasks.filter((t) => t.status === "todo").length, color: "#7AAFCA" },
                { label: "Просрочено", value: tasks.filter((t) => t.status === "overdue").length, color: "#FF6B6B" },
                { label: "Привычки", value: habitLogs.filter((l) => l.done && l.date === today).length, color: "#FFD93D" },
              ].map((s) => (
                <div key={s.label} style={{ background: `${s.color}15`, borderRadius: 20, padding: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  <p style={{ fontSize: 48, fontWeight: 800, color: s.color }}>{s.value}</p>
                  <p style={{ fontSize: 14, color: "#8A8580" }}>{s.label}</p>
                </div>
              ))}
            </div>
          )}
          {panelKey === "priority" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8, height: "100%", overflow: "auto" }}>
              {tasks.filter((t) => t.priority).sort((a, b) => {
                const o: Record<string, number> = { urgent: 0, high: 1, medium: 2, low: 3 };
                return (o[a.priority!] ?? 9) - (o[b.priority!] ?? 9);
              }).map((t) => (
                <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", background: "#FAF9F7", borderRadius: 14 }}>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: PRIORITY_COL[t.priority] || "#EAE7E2" }} />
                  <span style={{ fontSize: 15, color: "#2D2A26", flex: 1 }}>{t.title}</span>
                  <span style={{ fontSize: 12, color: "#8A8580", textTransform: "capitalize" }}>{t.priority}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function PanelWrap({ title, icon: Icon, iconColor, onFullscreen, onRemove, children }: {
  title: string; icon?: any; iconColor?: string; onFullscreen?: () => void; onRemove?: () => void; children: React.ReactNode;
}) {
  return (
    <div style={{ background: "#fff", border: "1px solid #EAE7E2", borderRadius: 20, padding: 14, height: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10, flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {Icon && <Icon size={14} color={iconColor} />}
          <span style={{ fontSize: 13, fontWeight: 700, color: "#2D2A26" }}>{title}</span>
        </div>
        <div style={{ display: "flex", gap: 4 }}>
          {onFullscreen && (
            <button onClick={(e) => { e.stopPropagation(); onFullscreen(); }} onMouseDown={(e) => e.stopPropagation()}
              style={{ width: 26, height: 26, borderRadius: 8, border: "none", background: "#F4F1ED", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#8A8580", opacity: 0, transition: "opacity 0.15s" }}
              className="panel-btn">
              <Maximize2 size={12} />
            </button>
          )}
          {onRemove && (
            <button onClick={(e) => { e.stopPropagation(); onRemove(); }} onMouseDown={(e) => e.stopPropagation()}
              style={{ width: 26, height: 26, borderRadius: 8, border: "none", background: "#FFF0F0", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#FF6B6B", opacity: 0, transition: "opacity 0.15s" }}
              className="panel-btn">
              <X size={12} />
            </button>
          )}
        </div>
      </div>
      <style>{`.panel-btn { opacity: 0 !important; } div:hover > div > .panel-btn { opacity: 1 !important; }`}</style>
      <div style={{ flex: 1, overflow: "hidden", minHeight: 0 }}>{children}</div>
    </div>
  );
}

export default function Dashboard() {
  const { tasks, toggleTask, categories, habits, habitLogs, stats, dashboardLayout, setDashboardLayout, resetDashboardLayout, graphEntries, graphEdges, addTask } = useStore();
  const [fullscreen, setFullscreen] = useState<string | null>(null);
  const [hiddenPanels, setHiddenPanels] = useState<string[]>([]);
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const navigate = useNavigate();

  const toggleHiddenPanel = (panel: string) => {
    setHiddenPanels(prev =>
      prev.includes(panel) ? prev : [...prev, panel]
    );
  };

  const addPanel = (panelId: string) => {
    setHiddenPanels(prev => prev.filter(p => p !== panelId));
  };

  const resetAllPanels = () => {
    setHiddenPanels([]);
  };

  const now = new Date();
  const today = now.toISOString().split("T")[0];
  const greeting = now.getHours() < 12 ? "Доброе утро" : now.getHours() < 18 ? "Добрый день" : "Добрый вечер";

  const todayTasks = tasks.filter((t) => t.deadline === today || (!t.deadline && t.status !== "done"));
  const done = todayTasks.filter((t) => t.status === "done").length;
  const total = todayTasks.length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const ringColor = pct >= 70 ? "#7DC98F" : pct >= 40 ? "#FFD93D" : "#FF6B6B";

  const weekData = Array.from({ length: 7 }, (_, i) => {
    const dd = subDays(now, 6 - i);
    const ds = dd.toISOString().split("T")[0];
    const s = stats.find((x) => x.date === ds) || { totalTasks: 0, completedTasks: 0 };
    return { name: DAYS[dd.getDay() === 0 ? 6 : dd.getDay() - 1], ...s };
  });

  const trendData = Array.from({ length: 14 }, (_, i) => {
    const ds = subDays(now, 13 - i).toISOString().split("T")[0];
    const s = stats.find((x) => x.date === ds) || { totalTasks: 0, completedTasks: 0 };
    return { day: i + 1, completed: s.completedTasks };
  });

  const donutData = categories.map((c) => ({
    name: c.name, value: tasks.filter((t) => t.categoryId === c.id).length, color: c.color,
  })).filter((c) => c.value > 0);

  const PRIORITY_COL: Record<string, string> = { urgent: "#FF6B6B", high: "#FFD93D", medium: "#7AAFCA", low: "#B0ADA8" };

  const handleLayoutChange = useCallback((newLayout: any) => {
    setDashboardLayout(newLayout);
  }, [setDashboardLayout]);

  const visiblePanels = ["ring", "weekchart", "donut", "trend", "tasks", "habits", "stats", "priority", "graph"];
  const layout = dashboardLayout.filter((l) =>
    visiblePanels.includes(l.i) && !hiddenPanels.includes(l.i)
  );

  return (
    <div style={{ display: "flex", height: "100vh", background: "#FAF9F7", overflow: "hidden" }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 20px", borderBottom: "1px solid #EAE7E2", background: "#FAF9F7", flexShrink: 0 }}>
          <div>
            <p style={{ fontSize: 11, color: "#8A8580" }}>{format(now, "EEEE, d MMMM", { locale: ru })}</p>
            <h1 style={{ fontSize: 20, fontWeight: 800, color: "#2D2A26" }}>{greeting}</h1>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {hiddenPanels.length > 0 && (
              <button
                onClick={resetAllPanels}
                style={{ display: "flex", alignItems: "center", gap: 4, padding: "6px 12px", borderRadius: 10, border: "1px solid #EAE7E2", background: "#fff", color: "#8A8580", fontSize: 11, cursor: "pointer" }}>
                Сбросить
              </button>
            )}
            <button
              onClick={() => setShowAddPanel(true)}
              style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 32, height: 32, borderRadius: 10, border: "1px solid #EAE7E2", background: "#fff", color: "#8A8580", cursor: "pointer" }}>
              <Plus size={16} />
            </button>
            <button
              onClick={() => navigate("/graph")}
              style={{ display: "flex", alignItems: "center", gap: 4, padding: "6px 12px", borderRadius: 10, border: "1px solid #C4B5E0", background: "#F5F0FF", color: "#9B8ABF", fontSize: 11, cursor: "pointer" }}>
              <GitBranch size={12} /> Граф
            </button>
            <button
              onClick={() => setShowTaskModal(true)}
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 12, border: "none",
                background: "linear-gradient(135deg, #7DC98F, #6BCB77)", color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer", boxShadow: "0 2px 8px rgba(107,203,119,0.3)" }}>
              <Plus size={14} /> Задача
            </button>
          </div>
        </div>

        <div style={{ flex: 1, overflow: "hidden", padding: 16 }}>
          <RGL className="layout" layout={layout} cols={12} rowHeight={ROW_H} margin={[10, 10]}
            onLayoutChange={handleLayoutChange} useCSSTransforms={true}
            isResizable={true} isDraggable={true} resizeHandles={["se"]} transitionDuration={200}
            bounds={"parent"}>

            <div key="ring" style={{ height: ph(5) }}>
              <PanelWrap title="Сегодня" icon={Target} iconColor={ringColor} onFullscreen={() => setFullscreen("ring")} onRemove={() => toggleHiddenPanel("ring")}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 8 }}>
                  <svg viewBox="0 0 100 100" style={{ width: 100, height: 100, transform: "rotate(-90deg)" }}>
                    <circle cx="50" cy="50" r="38" fill="none" stroke="#EAE7E2" strokeWidth="9" />
                    <circle cx="50" cy="50" r="38" fill="none" stroke={ringColor} strokeWidth="9"
                      strokeDasharray={`${pct * 2.39} 239`} strokeLinecap="round" />
                  </svg>
                  <div style={{ textAlign: "center" }}>
                    <p style={{ fontSize: 20, fontWeight: 800, color: "#2D2A26", lineHeight: 1 }}>{pct}%</p>
                    <p style={{ fontSize: 10, color: "#8A8580" }}>{done}/{total} задач</p>
                  </div>
                </div>
              </PanelWrap>
            </div>

            <div key="weekchart" style={{ height: ph(5) }}>
              <PanelWrap title="Неделя" icon={TrendingUp} iconColor="#7DC98F" onFullscreen={() => setFullscreen("weekchart")} onRemove={() => toggleHiddenPanel("weekchart")}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weekData} barGap={3}>
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#8A8580" }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "#8A8580" }} tickLine={false} axisLine={false} width={22} />
                    <Tooltip contentStyle={{ background: "#fff", border: "1px solid #EAE7E2", borderRadius: 8, fontSize: 11 }} />
                    <Bar dataKey="completedTasks" fill="#7DC98F" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="totalTasks" fill="#EAE7E2" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </PanelWrap>
            </div>

            <div key="donut" style={{ height: ph(5) }}>
              <PanelWrap title="Категории" icon={Star} iconColor="#C4B5E0" onFullscreen={() => setFullscreen("donut")} onRemove={() => toggleHiddenPanel("donut")}>
                {donutData.length > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height={110}>
                      <RePieChart>
                        <Pie data={donutData} cx="50%" cy="50%" innerRadius={28} outerRadius={48} paddingAngle={3} dataKey="value">
                          {donutData.map((e, i) => <Cell key={i} fill={e.color} />)}
                        </Pie>
                        <Tooltip contentStyle={{ background: "#fff", border: "1px solid #EAE7E2", borderRadius: 8, fontSize: 11 }} />
                      </RePieChart>
                    </ResponsiveContainer>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, justifyContent: "center" }}>
                      {donutData.map((d) => (
                        <span key={d.name} style={{ fontSize: 9, padding: "1px 6px", borderRadius: 100, background: `${d.color}20`, color: d.color }}>{d.name}</span>
                      ))}
                    </div>
                  </>
                ) : <p style={{ fontSize: 11, color: "#8A8580", textAlign: "center", marginTop: 24 }}>Нет категорий</p>}
              </PanelWrap>
            </div>

            <div key="trend" style={{ height: ph(5) }}>
              <PanelWrap title="Тренд 14 дней" icon={Activity} iconColor="#7AAFCA" onFullscreen={() => setFullscreen("trend")} onRemove={() => toggleHiddenPanel("trend")}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="cg2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#7DC98F" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#7DC98F" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="day" tick={{ fontSize: 10, fill: "#8A8580" }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: "#8A8580" }} tickLine={false} axisLine={false} width={22} />
                    <Tooltip contentStyle={{ background: "#fff", border: "1px solid #EAE7E2", borderRadius: 8, fontSize: 11 }} />
                    <Area type="monotone" dataKey="completed" stroke="#7DC98F" fill="url(#cg2)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </PanelWrap>
            </div>

            <div key="tasks" style={{ height: ph(5) }}>
              <PanelWrap title={`Задачи (${todayTasks.length})`} icon={CheckCircle2} iconColor="#7AAFCA" onFullscreen={() => setFullscreen("tasks")} onRemove={() => toggleHiddenPanel("tasks")}>
                <div style={{ overflow: "auto", height: "100%" }}>
                  {todayTasks.length === 0 && <p style={{ fontSize: 11, color: "#8A8580", textAlign: "center", marginTop: 12 }}>Нет задач</p>}
                  {todayTasks.map((t) => (
                    <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 0", borderBottom: "1px solid #F4F1ED" }}>
                      <button onClick={(e) => { e.stopPropagation(); toggleTask(t.id); }}
                        onMouseDown={(e) => e.stopPropagation()}
                        style={{ background: "none", border: "none", cursor: "pointer", padding: 0, flexShrink: 0 }}>
                        {t.status === "done" ? <CheckCircle2 size={15} color="#7DC98F" /> : <Circle size={15} color="#B0ADA8" />}
                      </button>
                      <span style={{ fontSize: 11, color: t.status === "done" ? "#B0ADA8" : "#2D2A26", textDecoration: t.status === "done" ? "line-through" : "none", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {t.title}
                      </span>
                      <span style={{ width: 7, height: 7, borderRadius: "50%", background: PRIORITY_COL[t.priority] || "#EAE7E2", flexShrink: 0 }} />
                    </div>
                  ))}
                </div>
              </PanelWrap>
            </div>

            <div key="habits" style={{ height: ph(6) }}>
              <PanelWrap title="Привычки" icon={Flame} iconColor="#FFD93D" onRemove={() => toggleHiddenPanel("habits")}>
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => navigate("/habits")}
                  style={{
                    width: "100%",
                    height: "100%",
                    cursor: "pointer",
                    background: "transparent",
                    border: "none",
                    padding: 0,
                  }}
                >
                  <div style={{ overflow: "auto", height: "100%" }}>
                    {habits.map((h) => {
                      const doneToday = habitLogs.some((l) => l.habitId === h.id && l.date === today && l.done);
                      return (
                        <div key={h.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 0", borderBottom: "1px solid #F4F1ED" }}>
                          <Flame size={13} color={doneToday ? "#FFD93D" : "#EAE7E2"} />
                          <span style={{ fontSize: 11, color: "#2D2A26", flex: 1 }}>{h.title}</span>
                          <span style={{ fontSize: 10, color: "#8A8580" }}>{doneToday ? "✓ сегодня" : ""}</span>
                        </div>
                      );
                    })}
                  </div>
                </motion.button>
              </PanelWrap>
            </div>

            <div key="stats" style={{ height: ph(6) }}>
              <PanelWrap title="Показатели" icon={Star} iconColor="#C4B5E0" onFullscreen={() => setFullscreen("stats")} onRemove={() => toggleHiddenPanel("stats")}>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, height: "100%", justifyContent: "center" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                    <div style={{ background: "#F4F1ED", borderRadius: 10, padding: 10, textAlign: "center" }}>
                      <p style={{ fontSize: 20, fontWeight: 800, color: "#7DC98F" }}>{tasks.filter((t) => t.status === "done").length}</p>
                      <p style={{ fontSize: 9, color: "#8A8580" }}>Выполнено</p>
                    </div>
                    <div style={{ background: "#F4F1ED", borderRadius: 10, padding: 10, textAlign: "center" }}>
                      <p style={{ fontSize: 20, fontWeight: 800, color: "#FFD93D" }}>{habitLogs.filter((l) => l.done && l.date === today).length}</p>
                      <p style={{ fontSize: 9, color: "#8A8580" }}>Привычек</p>
                    </div>
                  </div>
                  <div style={{ background: "#F4F1ED", borderRadius: 10, padding: 10, textAlign: "center" }}>
                    <p style={{ fontSize: 20, fontWeight: 800, color: "#7AAFCA" }}>{tasks.filter((t) => t.status === "overdue").length}</p>
                    <p style={{ fontSize: 9, color: "#8A8580" }}>Просрочено</p>
                  </div>
                </div>
              </PanelWrap>
            </div>

            <div key="priority" style={{ height: ph(6) }}>
              <PanelWrap title="По приоритету" icon={Zap} iconColor="#FF6B6B" onFullscreen={() => setFullscreen("priority")} onRemove={() => toggleHiddenPanel("priority")}>
                <div style={{ overflow: "auto", height: "100%" }}>
                  {tasks.filter((t) => t.priority).sort((a, b) => {
                    const o: Record<string, number> = { urgent: 0, high: 1, medium: 2, low: 3 };
                    return (o[a.priority!] ?? 9) - (o[b.priority!] ?? 9);
                  }).slice(0, 6).map((t) => (
                    <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 0", borderBottom: "1px solid #F4F1ED" }}>
                      <span style={{ width: 7, height: 7, borderRadius: "50%", background: PRIORITY_COL[t.priority] || "#EAE7E2", flexShrink: 0 }} />
                      <span style={{ fontSize: 11, color: "#2D2A26", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.title}</span>
                      <span style={{ fontSize: 9, color: "#8A8580" }}>{t.priority}</span>
                    </div>
                  ))}
                </div>
              </PanelWrap>
            </div>

            <div key="graph" style={{ height: ph(5) }}>
              <PanelWrap title="Граф" icon={GitBranch} iconColor="#C4B5E0" onRemove={() => toggleHiddenPanel("graph")}>
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => navigate("/graph")}
                  style={{
                    width: "100%",
                    height: "100%",
                    background: "linear-gradient(135deg, #F8F6FF 0%, #F0EDFF 100%)",
                    borderRadius: 12,
                    border: "none",
                    cursor: "pointer",
                    padding: 8,
                    position: "relative",
                    overflow: "hidden",
                  }}
                >
                  {/* Mini graph visualization */}
                  <svg viewBox="0 0 180 130" style={{ width: "100%", height: "100%" }}>
                    {/* Calculate bounds for scaling */}
                    {(() => {
                      if (graphEntries.length === 0) {
                        return (
                          <text x="90" y="65" textAnchor="middle" fill="#B8A8C8" fontSize="11">
                            Пустой граф
                          </text>
                        );
                      }

                      // Calculate bounding box
                      const xs = graphEntries.map(e => e.x);
                      const ys = graphEntries.map(e => e.y);
                      const minX = Math.min(...xs);
                      const maxX = Math.max(...xs);
                      const minY = Math.min(...ys);
                      const maxY = Math.max(...ys);

                      const rangeX = Math.max(maxX - minX, 200);
                      const rangeY = Math.max(maxY - minY, 150);
                      const padding = 20;

                      // Scale to fit in viewBox
                      const scaleX = (180 - padding * 2) / rangeX;
                      const scaleY = (130 - padding * 2) / rangeY;
                      const scale = Math.min(scaleX, scaleY, 0.5); // Max scale is 0.5 to keep nodes small

                      const getX = (x: number) => (x - minX) * scale + padding;
                      const getY = (y: number) => (y - minY) * scale + padding;

                      const nodeRadius = 5;

                      return (
                        <>
                          {/* Edges */}
                          {graphEdges.map((edge) => {
                            const from = graphEntries.find(e => e.id === edge.fromId);
                            const to = graphEntries.find(e => e.id === edge.toId);
                            if (!from || !to) return null;
                            return (
                              <line
                                key={edge.id}
                                x1={getX(from.x)}
                                y1={getY(from.y)}
                                x2={getX(to.x)}
                                y2={getY(to.y)}
                                stroke="#C4B5E0"
                                strokeWidth={1.5}
                                opacity={0.5}
                              />
                            );
                          })}
                          {/* Nodes */}
                          {graphEntries.map((entry) => {
                            const colors = ["#C4B5E0", "#9B8ABF", "#B8A8D8", "#D4C8F0"];
                            const color = colors[graphEntries.indexOf(entry) % colors.length];
                            return (
                              <g key={entry.id}>
                                <circle
                                  cx={getX(entry.x)}
                                  cy={getY(entry.y)}
                                  r={nodeRadius}
                                  fill={color}
                                  opacity={0.9}
                                />
                              </g>
                            );
                          })}
                        </>
                      );
                    })()}
                  </svg>
                </motion.button>
              </PanelWrap>
            </div>
          </RGL>
        </div>
      </div>

      <div style={{ width: 280, flexShrink: 0, padding: "16px 8px 16px 4px", height: "100vh" }}>
        <AIChatPanel />
      </div>

      <AnimatePresence>
        {fullscreen && <FullscreenModal panelKey={fullscreen} onClose={() => setFullscreen(null)} />}
      </AnimatePresence>

      <AnimatePresence>
        {showAddPanel && (
          <AddPanelModal
            onSelect={addPanel}
            onClose={() => setShowAddPanel(false)}
            hiddenPanels={hiddenPanels}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showTaskModal && (
          <TaskModal
            onClose={() => setShowTaskModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}