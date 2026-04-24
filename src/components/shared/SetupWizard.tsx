import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Plus, X, ChevronRight } from "lucide-react";
import { useStore } from "@/stores/store";
import { LotusLogo } from "@/assets/LotusLogo";

const HABIT_SUGGESTIONS = [
  "Утренняя зарядка", "Читать 30 минут", "Медитация", "Тренировка",
  "Не есть сладкое", "Пить воду", "Гулять 30 минут", "Ранний подъём",
  "Изучать язык", "Планировать день",
];

const CATEGORY_PRESETS = [
  { name: "Работа", color: "#4D96FF" },
  { name: "Учёба", color: "#C4B5E0" },
  { name: "Личное", color: "#6BCB77" },
  { name: "Здоровье", color: "#FFD93D" },
];

const TASK_SUGGESTIONS = [
  "Созвон с командой", "Написать отчёт", "Обновить резюме",
  "Прочитать статью", "Курс по программированию", "Убрать квартиру",
  "Купить продукты", "Тренировка", "Позвонить родителям",
];

export default function SetupWizard({ onDone }: { onDone: () => void }) {
  const { addHabit, addCategory, addTask, _save } = useStore();
  const [step, setStep] = useState(0);
  const [selectedHabits, setSelectedHabits] = useState<string[]>([]);
  const [selectedCats, setSelectedCats] = useState<string[]>(["Работа", "Личное"]);
  const [selectedTasks, setSelectedTasks] = useState<string[]>(["Созвон с командой"]);
  const [customHabit, setCustomHabit] = useState("");
  const [customTask, setCustomTask] = useState("");

  const toggleHabit = (h: string) =>
    setSelectedHabits((prev) => prev.includes(h) ? prev.filter((x) => x !== h) : [...prev, h]);

  const toggleCat = (c: string) =>
    setSelectedCats((prev) => prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]);

  const toggleTask = (t: string) =>
    setSelectedTasks((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]);

  const handleFinish = () => {
    const today = new Date().toISOString().split("T")[0];
    const usedCats: string[] = [];

    selectedCats.forEach((catName) => {
      const preset = CATEGORY_PRESETS.find((c) => c.name === catName);
      if (preset) {
        addCategory({ name: preset.name, color: preset.color });
        usedCats.push(preset.name);
      }
    });

    selectedHabits.forEach((h) => {
      addHabit({ title: h, frequency: "daily", targetPerWeek: 7 });
    });

    selectedTasks.forEach((t) => {
      addTask({ title: t, priority: "medium", categoryId: "" });
    });

    _save();
    onDone();
  };

  const STEPS = ["Привычки", "Категории", "Задачи"];

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 500,
      background: "linear-gradient(160deg, #FAF9F7 0%, #F4F1ED 100%)",
      display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
      fontFamily: "Manrope, sans-serif",
    }}>
      {/* Logo */}
      <div style={{ position: "absolute", top: 24, left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <LotusLogo size={48} animated={false} />
        <p style={{ fontSize: 11, color: "#8A8580", marginTop: 6 }}>Быстрая настройка</p>
      </div>

      {/* Progress */}
      <div style={{ position: "absolute", top: 28, left: 24, display: "flex", gap: 6 }}>
        {STEPS.map((s, i) => (
          <div key={s} style={{
            width: i === step ? 32 : 8, height: 8, borderRadius: 4,
            background: i <= step ? "#7DC98F" : "#EAE7E2",
            transition: "all 0.3s ease",
          }} />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div key="habits" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            style={{ width: "100%", maxWidth: 520 }}>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: "#2D2A26", marginBottom: 6, textAlign: "center" }}>Какие привычки хочешь?</h2>
            <p style={{ fontSize: 14, color: "#8A8580", marginBottom: 24, textAlign: "center" }}>Выбери что-то для начала — можно пропустить</p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginBottom: 16 }}>
              {HABIT_SUGGESTIONS.map((h) => {
                const sel = selectedHabits.includes(h);
                return (
                  <button key={h} onClick={() => toggleHabit(h)}
                    style={{
                      padding: "8px 16px", borderRadius: 100, fontSize: 13, fontWeight: 600,
                      border: `2px solid ${sel ? "#7DC98F" : "#EAE7E2"}`,
                      background: sel ? "#E8F7EC" : "#fff",
                      color: sel ? "#5AB868" : "#8A8580",
                      cursor: "pointer", transition: "all 0.15s",
                      display: "flex", alignItems: "center", gap: 6,
                    }}>
                    {sel && <Check size={13} />} {h}
                  </button>
                );
              })}
            </div>

            {/* Custom habit */}
            <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
              <input value={customHabit} onChange={(e) => setCustomHabit(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && customHabit.trim()) { toggleHabit(customHabit.trim()); setCustomHabit(""); } }}
                placeholder="Своя привычка..."
                style={{ flex: 1, padding: "10px 14px", borderRadius: 12, border: "1px solid #EAE7E2", background: "#fff", fontSize: 13, outline: "none", fontFamily: "Manrope, sans-serif" }} />
              <button onClick={() => { if (customHabit.trim()) { toggleHabit(customHabit.trim()); setCustomHabit(""); } }}
                style={{ padding: "10px 16px", borderRadius: 12, border: "none", background: "#7DC98F", color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                <Plus size={15} />
              </button>
            </div>

            <button onClick={() => setStep(1)}
              style={{ width: "100%", padding: 14, borderRadius: 14, border: "none", background: "linear-gradient(135deg, #7DC98F, #6BCB77)", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              Дальше <ChevronRight size={16} />
            </button>
            <button onClick={() => setStep(1)} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "none", background: "transparent", color: "#8A8580", fontSize: 13, cursor: "pointer" }}>
              Пропустить
            </button>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div key="cats" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            style={{ width: "100%", maxWidth: 520 }}>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: "#2D2A26", marginBottom: 6, textAlign: "center" }}>Категории задач</h2>
            <p style={{ fontSize: 14, color: "#8A8580", marginBottom: 24, textAlign: "center" }}>Выбери категории которыми пользуешься</p>

            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 24 }}>
              {CATEGORY_PRESETS.map((c) => {
                const sel = selectedCats.includes(c.name);
                return (
                  <button key={c.name} onClick={() => toggleCat(c.name)}
                    style={{
                      display: "flex", alignItems: "center", gap: 12,
                      padding: "14px 16px", borderRadius: 16,
                      border: `2px solid ${sel ? c.color : "#EAE7E2"}`,
                      background: sel ? `${c.color}15` : "#fff",
                      cursor: "pointer", transition: "all 0.15s",
                    }}>
                    <div style={{ width: 12, height: 12, borderRadius: "50%", background: c.color }} />
                    <span style={{ fontSize: 15, fontWeight: 600, color: "#2D2A26", flex: 1, textAlign: "left" }}>{c.name}</span>
                    {sel && <Check size={16} color={c.color} />}
                  </button>
                );
              })}
            </div>

            <button onClick={() => setStep(2)}
              style={{ width: "100%", padding: 14, borderRadius: 14, border: "none", background: "linear-gradient(135deg, #7DC98F, #6BCB77)", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              Дальше <ChevronRight size={16} />
            </button>
            <button onClick={() => setStep(2)} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "none", background: "transparent", color: "#8A8580", fontSize: 13, cursor: "pointer" }}>
              Пропустить
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="tasks" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            style={{ width: "100%", maxWidth: 520 }}>
            <h2 style={{ fontSize: 24, fontWeight: 800, color: "#2D2A26", marginBottom: 6, textAlign: "center" }}>Первые задачи</h2>
            <p style={{ fontSize: 14, color: "#8A8580", marginBottom: 24, textAlign: "center" }}>Выбери с чего начнёшь — или пропусти</p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginBottom: 16 }}>
              {TASK_SUGGESTIONS.map((t) => {
                const sel = selectedTasks.includes(t);
                return (
                  <button key={t} onClick={() => toggleTask(t)}
                    style={{
                      padding: "8px 16px", borderRadius: 100, fontSize: 13, fontWeight: 600,
                      border: `2px solid ${sel ? "#7AAFCA" : "#EAE7E2"}`,
                      background: sel ? "#E8F4FC" : "#fff",
                      color: sel ? "#4D8FCC" : "#8A8580",
                      cursor: "pointer", transition: "all 0.15s",
                    }}>
                    {sel && <Check size={13} />} {t}
                  </button>
                );
              })}
            </div>

            {/* Custom task */}
            <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
              <input value={customTask} onChange={(e) => setCustomTask(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && customTask.trim()) { toggleTask(customTask.trim()); setCustomTask(""); } }}
                placeholder="Своя задача..."
                style={{ flex: 1, padding: "10px 14px", borderRadius: 12, border: "1px solid #EAE7E2", background: "#fff", fontSize: 13, outline: "none", fontFamily: "Manrope, sans-serif" }} />
              <button onClick={() => { if (customTask.trim()) { toggleTask(customTask.trim()); setCustomTask(""); } }}
                style={{ padding: "10px 16px", borderRadius: 12, border: "none", background: "#7AAFCA", color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                <Plus size={15} />
              </button>
            </div>

            <button onClick={handleFinish}
              style={{ width: "100%", padding: 14, borderRadius: 14, border: "none", background: "linear-gradient(135deg, #7DC98F, #6BCB77)", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", boxShadow: "0 4px 14px rgba(107,203,119,0.3)" }}>
              Всё готово! →
            </button>
            <button onClick={handleFinish} style={{ width: "100%", marginTop: 8, padding: 10, borderRadius: 12, border: "none", background: "transparent", color: "#8A8580", fontSize: 13, cursor: "pointer" }}>
              Пропустить и начать
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
