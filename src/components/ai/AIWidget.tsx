import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Loader2 } from "lucide-react";
import { useStore } from "@/stores/store";
import { LeviAvatar } from "@/assets/LeviAvatar";
import { AlfredAvatar } from "@/assets/AlfredAvatar";
import { WoodyAvatar } from "@/assets/WoodyAvatar";

const PERSONALITIES: Record<string, {
  name: string; color: string;
  Avatar: React.ComponentType<{size: number; mood?: string}>;
  mood: "happy" | "neutral" | "sad";
  system: string;
}> = {
  levi: {
    name: "Лёви",
    color: "#5AB868",
    Avatar: LeviAvatar,
    mood: "happy",
    system: `You are Levi, a friendly productivity assistant in the Lotus app.

Your job is to help with tasks, habits, and planning. Be warm and helpful.

When user asks to add a task, ALWAYS reply with the command:
[ADD_TASK: title|description|priority|date_YYYY-MM-DD]

When user asks to add a habit, ALWAYS reply with the command:
[ADD_HABIT: title|frequency|target_per_week]

Priority options: low, medium, high, urgent
Date format: YYYY-MM-DD or "no date"
Examples:
- [ADD_TASK: Write report|Complete Q2 report|high|2026-04-25]
- [ADD_TASK: Rest|Time to relax|medium|no date]
- [ADD_HABIT: Morning exercise|daily|7]

Use Russian language in your responses (not in the commands).
Keep responses short, friendly. Use emoji sometimes.`
  },
  alfred: {
    name: "Альфред",
    color: "#4D8FCC",
    Avatar: AlfredAvatar,
    mood: "neutral",
    system: `You are Alfred, a rational productivity assistant in the Lotus app.

When user asks to add a task, ALWAYS reply with:
[ADD_TASK: title|description|priority|date_YYYY-MM-DD]

When user asks to add a habit, ALWAYS reply with:
[ADD_HABIT: title|frequency|target_per_week]

Priority: low, medium, high, urgent
Date: YYYY-MM-DD or "no date"

Use Russian in responses.
Be concise, factual.`
  },
  woody: {
    name: "Вуди",
    color: "#E85A5A",
    Avatar: WoodyAvatar,
    mood: "sad",
    system: `You are Woody, a sarcastic but helpful productivity assistant in the Lotus app.

When user asks to add a task, ALWAYS reply with:
[ADD_TASK: title|description|priority|date_YYYY-MM-DD]

When user asks to add a habit, ALWAYS reply with:
[ADD_HABIT: title|frequency|target_per_week]

Priority: low, medium, high, urgent
Date: YYYY-MM-DD or "no date"

Use Russian in responses.
Keep it short and to the point.`
  }
};

const WELCOME_MESSAGES: Record<string, string> = {
  levi: "Привет! Я Лёви, твой помощник по продуктивности! Расскажи, чем могу помочь?",
  alfred: "Я Альфред. Готов помочь с задачами и привычками.",
  woody: "Вуди здесь. Спрашивай — разберёмся."
};

export default function AIWidget() {
  const { aiMessages, addAIMessage, aiPersonality, clearAIMessages, addTask, addHabit } = useStore();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [chatVisible, setChatVisible] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);
  const prevPersonality = useRef(aiPersonality);

  const p = PERSONALITIES[aiPersonality] || PERSONALITIES.levi;
  const Avatar = p.Avatar;

  useEffect(() => {
    if (prevPersonality.current !== aiPersonality) {
      prevPersonality.current = aiPersonality;
      clearAIMessages();
      addAIMessage("ai", WELCOME_MESSAGES[aiPersonality] || WELCOME_MESSAGES.levi);
    }
  }, [aiPersonality]);

  useEffect(() => {
    if (aiMessages.length === 0) {
      addAIMessage("ai", WELCOME_MESSAGES[aiPersonality] || WELCOME_MESSAGES.levi);
    }
  }, []);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [aiMessages]);

  const parseCommands = (text: string) => {
    const results: string[] = [];

    const taskMatch = text.match(/\[ADD_TASK:\s*([^|\]]+)\|?([^|\]]*)\|?([^|\]]*)\|?([^\]]*)\]/i);
    if (taskMatch) {
      const [, title, description = "", priority = "medium", deadline] = taskMatch;
      if (title.trim()) {
        addTask({
          title: title.trim(),
          description: description.trim(),
          priority: (priority.trim() as any) || "medium",
          deadline: deadline?.trim() && deadline !== "no date" ? deadline.trim() : undefined,
          categoryId: "",
        });
        results.push(`[Задача добавлена: ${title.trim()}]`);
      }
    }

    const habitMatch = text.match(/\[ADD_HABIT:\s*([^|\]]+)\|?([^|\]]*)\|?([^\]]*)\]/i);
    if (habitMatch) {
      const [, title, frequency = "daily", targetStr] = habitMatch;
      if (title.trim()) {
        addHabit({
          title: title.trim(),
          frequency: (frequency.trim() as any) || "daily",
          targetPerWeek: parseInt(targetStr) || 7,
        });
        results.push(`[Привычка добавлена: ${title.trim()}]`);
      }
    }

    return results;
  };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput("");
    addAIMessage("user", userMsg);
    setLoading(true);
    try {
      const history = aiMessages.slice(-10).map((m) => ({
        role: m.role === "ai" ? "assistant" as const : "user" as const,
        content: m.content,
      }));
      const res = await fetch("http://127.0.0.1:3847/api/anthropic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-haiku-4-5",
          max_tokens: 200,
          messages: [
            { role: "system", content: p.system },
            ...history,
            { role: "user", content: userMsg },
          ],
        }),
      }).catch((e) => { throw new Error("Сеть недоступна: " + e.message); });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error?.message || `HTTP ${res.status}`);
      }
      const data = await res.json();
      let text = data.content?.[0]?.text || "Не получилось. Попробуй ещё раз.";

      const commands = parseCommands(text);
      text = text.replace(/\[ADD_[A-Z]+:[^\]]+\]/gi, "").trim();

      addAIMessage("ai", text || "Готово!");
      commands.forEach(cmd => addAIMessage("ai", cmd));
    } catch (err: any) {
      addAIMessage("ai", "Ошибка: " + (err?.message || "сеть недоступна"));
    }
    setLoading(false);
  };

  return (
    <div style={{ position: "relative" }}>
      <motion.button
        onClick={() => setChatVisible(!chatVisible)}
        initial={{ scale: 0 }} animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        style={{ position: "fixed", bottom: 24, right: 24, width: 56, height: 56, borderRadius: "50%", border: "none", cursor: "pointer",
          background: `linear-gradient(135deg, ${p.color}, ${p.color}90)`,
          boxShadow: `0 4px 20px ${p.color}40`, display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}
      >
        <Avatar size={48} mood={p.mood} />
      </motion.button>

      <AnimatePresence>
        {chatVisible && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            style={{ position: "fixed", bottom: 96, right: 24, width: 390, height: 560, borderRadius: 20, background: "#fff",
              border: "1px solid #EAE7E2", boxShadow: "0 12px 48px rgba(45,42,38,0.15)", zIndex: 50, display: "flex", flexDirection: "column", overflow: "hidden" }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 20px", borderBottom: "1px solid #EAE7E2",
              background: `linear-gradient(135deg, ${p.color}12, transparent)`, flexShrink: 0 }}>
              <div style={{ position: "relative" }}>
                <Avatar size={42} mood={p.mood} />
                <div style={{ position: "absolute", bottom: -2, right: -2, width: 10, height: 10, borderRadius: "50%", background: "#7DC98F", border: "2px solid #fff" }} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: p.color }}>{p.name}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: "#8A8580" }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#7DC98F", animation: "pulse 2s infinite" }} />
                  онлайн
                </div>
              </div>
              <button onClick={() => setChatVisible(false)}
                style={{ width: 32, height: 32, borderRadius: 10, border: "none", background: "#F4F1ED", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#8A8580" }}>
                <X size={14} />
              </button>
            </div>

            <div style={{ flex: 1, overflow: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: 12 }}>
              {aiMessages.map((msg) => (
                <motion.div key={msg.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  style={{ display: "flex", flexDirection: msg.role === "user" ? "row-reverse" : "row", gap: 8, alignItems: "flex-end" }}>
                  {msg.role === "ai" && <div style={{ marginBottom: 2, flexShrink: 0 }}><Avatar size={28} mood={p.mood} /></div>}
                  <div style={{
                    maxWidth: "78%", padding: "10px 14px", borderRadius: msg.role === "ai" ? "14px 14px 14px 4px" : "14px 14px 4px 14px",
                    background: msg.role === "ai" ? "#F4F1ED" : p.color,
                    color: msg.role === "user" ? "#fff" : "#2D2A26",
                    fontSize: 13, lineHeight: 1.5,
                  }}>
                    {msg.content}
                  </div>
                </motion.div>
              ))}
              {loading && (
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Avatar size={28} mood={p.mood} />
                  <div style={{ padding: "10px 14px", borderRadius: "14px 14px 14px 4px", background: "#F4F1ED" }}>
                    <Loader2 size={16} style={{ animation: "spin 1s linear infinite", color: "#8A8580" }} />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <div style={{ padding: 16, borderTop: "1px solid #EAE7E2", flexShrink: 0 }}>
              <div style={{ display: "flex", gap: 8, background: "#F4F1ED", borderRadius: 16, padding: "10px 14px", alignItems: "center" }}>
                <input value={input} onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                  placeholder={`Спроси ${p.name}…`}
                  style={{ flex: 1, background: "transparent", border: "none", outline: "none", fontSize: 13, color: "#2D2A26", fontFamily: "Manrope, sans-serif" }} />
                <button onClick={sendMessage} disabled={!input.trim() || loading}
                  style={{ width: 30, height: 30, borderRadius: "50%", border: "none", cursor: input.trim() && !loading ? "pointer" : "default",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    background: input.trim() && !loading ? p.color : "transparent" }}>
                  <Send size={13} color={input.trim() && !loading ? "#fff" : "#8A8580"} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}