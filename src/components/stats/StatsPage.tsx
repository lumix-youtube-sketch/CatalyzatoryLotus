import { useStore } from "@/stores/store";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, Flame, CheckCircle2, Clock, Target } from "lucide-react";

const COLORS = ["#A8C5B5", "#7AAFCA", "#C4B5E0", "#E8B89D"];

export default function StatsPage() {
  const { tasks, stats, habits, habitLogs, categories } = useStore();

  const total = tasks.length;
  const done = tasks.filter((t) => t.status === "done").length;
  const pending = total - done;

  const chartData = stats.slice(-30).map((s) => ({ date: s.date.slice(5), ...s }));
  const weekData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000).toISOString().split("T")[0];
    const s = stats.find((x) => x.date === d) || { totalTasks: 0, completedTasks: 0 };
    const DAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
    const day = new Date(d);
    return { name: DAYS[day.getDay() === 0 ? 6 : day.getDay() - 1], ...s };
  });

  const catData = categories.map((c) => ({
    name: c.name, value: tasks.filter((t) => t.categoryId === c.id).length,
    color: { c1: "#7AAFCA", c2: "#C4B5E0", c3: "#A8C5B5", c4: "#E8B89D" }[c.id] || "#A8C5B5",
  })).filter((c) => c.value > 0);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-extrabold text-text-primary">Статистика</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Target, label: "Всего задач", value: total, color: "#7AAFCA" },
          { icon: CheckCircle2, label: "Выполнено", value: done, color: "#A8C5B5" },
          { icon: Clock, label: "В работе", value: pending, color: "#E8B89D" },
          { icon: Flame, label: "Лучшая серия", value: 12, color: "#C4B5E0" },
        ].map(({ icon: Icon, label, value, color }) => (
          <div key={label} className="card p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: color + "20" }}>
              <Icon size={20} style={{ color }} />
            </div>
            <div>
              <div className="text-3xl font-extrabold font-mono text-text-primary">{value}</div>
              <div className="text-xs text-text-secondary">{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-semibold text-text-primary">Активность за 30 дней</span>
            <TrendingUp size={14} style={{ color: "#A8C5B5" }} />
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#8A8580" }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#8A8580" }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ background: "#fff", border: "1px solid #E8E5DF", borderRadius: 10, fontSize: 12, color: "#2D2A26" }} />
                <Line type="monotone" dataKey="completedTasks" stroke="#A8C5B5" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="totalTasks" stroke="#E8E5DF" strokeWidth={1.5} strokeDasharray="5 5" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-4 mt-2 justify-center">
            {[{ c: "#A8C5B5", l: "выполнено" }, { c: "#E8E5DF", l: "всего (план)" }].map(({ c, l }) => (
              <div key={l} className="flex items-center gap-1.5">
                <div className="w-6 h-0.5 rounded" style={{ background: c }} />
                <span className="text-[10px] text-text-secondary">{l}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <span className="text-sm font-semibold text-text-primary block mb-4">Распределение</span>
          <div className="h-52 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={catData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                  {catData.map((_, i) => <Cell key={i} fill={catData[i].color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "#fff", border: "1px solid #E8E5DF", borderRadius: 10, fontSize: 12, color: "#2D2A26" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-3 justify-center">
            {catData.map((d) => (
              <div key={d.name} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                <span className="text-[10px] text-text-secondary">{d.name} ({d.value})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card p-5">
        <span className="text-sm font-semibold text-text-primary block mb-4">Выполнение по дням недели</span>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weekData}>
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#8A8580" }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#8A8580" }} tickLine={false} axisLine={false} />
              <Tooltip contentStyle={{ background: "#fff", border: "1px solid #E8E5DF", borderRadius: 10, fontSize: 12, color: "#2D2A26" }} cursor={{ fill: "#F3F1ED" }} />
              <Bar dataKey="completedTasks" fill="#A8C5B5" radius={[6, 6, 0, 0]} />
              <Bar dataKey="totalTasks" fill="#F3F1ED" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
