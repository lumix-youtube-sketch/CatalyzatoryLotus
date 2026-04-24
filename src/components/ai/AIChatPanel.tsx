import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Image as ImageIcon } from "lucide-react";
import { useStore } from "@/stores/store";
import { LeviAvatar } from "@/assets/LeviAvatar";
import { AlfredAvatar } from "@/assets/AlfredAvatar";
import { WoodyAvatar } from "@/assets/WoodyAvatar";

const ALL_PERSONALITIES: Record<string, { name: string; color: string; bgColor: string; lightColor: string; Avatar: React.ComponentType<{size: number; mood?: string}> }> = {
  levi:   { name: "Лёви",    color: "#2D8A4E", bgColor: "#FFF9E6", lightColor: "#FFF3CC", Avatar: LeviAvatar },
  alfred: { name: "Альфред",  color: "#2B5FA6", bgColor: "#F0F4FF", lightColor: "#E4EBFF", Avatar: AlfredAvatar },
  woody:  { name: "Вуди",     color: "#B83B3B", bgColor: "#FFF5F5", lightColor: "#FFE4E4", Avatar: WoodyAvatar },
};

const INTRO_MESSAGES: Record<string, string> = {
  levi: "Привет! Я Лёви, я так рад тебя видеть! Ты сегодня просто молодец! Чем займёмся?",
  alfred: "Добрый день. Я Альфред. Чем могу быть полезен?",
  woody: "О, новенький. Ну что, расскажи чем занимаешься.",
};

function stripEmojis(text: string): string {
  return text.replace(/[\u{1F600}-\u{1F64F}\u{2700}-\u{27BF}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, "");
}

function getLeviPrompt(gender: string): string {
  const addr = gender === "female" ? "солнышко" : gender === "male" ? "зайка" : "зайка";
  return `Ты Лёви. Отвечай по-русски, коротко. Обращайся "${addr}". Если видишь задание - ответь "Понял, добавлю!"`;
}

function getAlfredPrompt(gender: string): string {
  const addr = gender === "female" ? "милейшая" : gender === "male" ? "сударь" : "дорогой друг";
  return `Ты Альфред. Отвечай по-русски, коротко. Обращайся "${addr}". Если видишь задание - ответь "Конечно!"`;
}

function getWoodyPrompt(gender: string): string {
  const addr = gender === "female" ? "милашка" : gender === "male" ? "братан" : "дружок";
  return `Ты Вуди. Отвечай по-русски, коротко. Обращайся "${addr}". Если видишь задание - ответь "Разберёмся!"`;
}

function getSystemPrompt(personality: string, gender: string): string {
  switch (personality) {
    case "levi": return getLeviPrompt(gender);
    case "alfred": return getAlfredPrompt(gender);
    case "woody": return getWoodyPrompt(gender);
    default: return getLeviPrompt(gender);
  }
}

function parseRussianDate(text: string): string {
  const today = new Date();
  const lower = text.toLowerCase();

  if (lower.includes("послезавтра")) {
    const d = new Date(today); d.setDate(d.getDate() + 2); return d.toISOString().split("T")[0];
  }
  if (lower.includes("завтра")) {
    const d = new Date(today); d.setDate(d.getDate() + 1); return d.toISOString().split("T")[0];
  }
  if (lower.includes("сегодня")) {
    return today.toISOString().split("T")[0];
  }

  const dayMap: Record<string, number> = {
    "понедельник": 1, "пн": 1,
    "вторник": 2, "вт": 2,
    "среда": 3, "ср": 3,
    "четверг": 4, "чт": 4,
    "пятница": 5, "пт": 5,
    "суббота": 6, "сб": 6,
    "воскресенье": 0, "вс": 0,
  };

  for (const [day, targetDay] of Object.entries(dayMap)) {
    if (lower.includes(day)) {
      const d = new Date(today);
      const currentDay = d.getDay() || 7;
      const target = targetDay === 0 ? 7 : targetDay;
      let diff = target - currentDay;
      if (diff <= 0) diff += 7;
      d.setDate(d.getDate() + diff);
      return d.toISOString().split("T")[0];
    }
  }

  const monthPatterns = [
    ["январ", 0], ["феврал", 1], ["март", 2], ["апрел", 3],
    ["мая", 4], ["май", 4], ["июн", 5], ["июл", 6], ["август", 7],
    ["сентябр", 8], ["октябр", 9], ["ноябр", 10], ["декабр", 11],
  ];

  for (const [pattern, monthIndex] of monthPatterns) {
    const regex = new RegExp(`(\\d{1,2})\\s*${pattern}`, "i");
    const match = lower.match(regex);
    if (match) {
      const dayNum = parseInt(match[1]);
      const d = new Date(today.getFullYear(), monthIndex, dayNum);
      if (d < today) {
        d.setFullYear(d.getFullYear() + 1);
      }
      return d.toISOString().split("T")[0];
    }
  }

  const cherezMatch = lower.match(/через\s+(\d+)\s+дне[йя]/);
  if (cherezMatch) {
    const days = parseInt(cherezMatch[1]);
    const d = new Date(today);
    d.setDate(d.getDate() + days);
    return d.toISOString().split("T")[0];
  }

  if (lower.includes("через недел")) {
    const d = new Date(today); d.setDate(d.getDate() + 7); return d.toISOString().split("T")[0];
  }
  if (lower.includes("через месяц")) {
    const d = new Date(today); d.setMonth(d.getMonth() + 1); return d.toISOString().split("T")[0];
  }

  return "";
}

function getRandomRotation(): number {
  return (Math.random() - 0.5) * 4;
}

export default function AIChatPanel() {
  const { aiMessages, addAIMessage, aiPersonality, switchPersonality, addTask, addHabit, addCategory, categories, tasks, habits, habitLogs } = useStore();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [messageRotations, setMessageRotations] = useState<Record<string, number>>({});
  const [showPersonalitySwitcher, setShowPersonalitySwitcher] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const prevPersonalityRef = useRef(aiPersonality);
  const p = ALL_PERSONALITIES[aiPersonality] || ALL_PERSONALITIES.levi;

  const buildUserContext = () => {
    const today = new Date().toISOString().split("T")[0];
    const todoTasks = tasks.filter(t => t.status === "todo");
    const doneTasks = tasks.filter(t => t.status === "done");
    const overdueTasks = tasks.filter(t => t.status === "overdue");
    const habitsDoneToday = habitLogs.filter(l => l.date === today && l.done).length;
    const catList = categories.length > 0 ? categories.map(c => c.name).join(", ") : "нет категорий";

    return `Сегодня: ${today}
Выполнено задач: ${doneTasks.length}
В работе: ${todoTasks.length}
Просрочено: ${overdueTasks.length}
Привычки сегодня: ${habitsDoneToday} из ${habits.length}
Категории: ${catList}`;
  };

  useEffect(() => {
    if (prevPersonalityRef.current !== aiPersonality) {
      prevPersonalityRef.current = aiPersonality;
      setMessageRotations({});
    }
  }, [aiPersonality]);

  useEffect(() => {
    if (aiMessages.length === 0) {
      const intro = INTRO_MESSAGES[aiPersonality] || INTRO_MESSAGES.levi;
      addAIMessage("ai", intro);
    }
  }, [aiPersonality]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [aiMessages]);

  useEffect(() => {
    aiMessages.forEach(msg => {
      if (!messageRotations[msg.id]) {
        setMessageRotations(prev => ({
          ...prev,
          [msg.id]: getRandomRotation()
        }));
      }
    });
  }, [aiMessages]);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setAttachedImage(dataUrl);
      setImagePreview(dataUrl);
    };
    reader.readAsDataURL(file);
  };
  const parseCommands = (text: string, userMsg: string) => {
    const results: string[] = [];
    const userMsgLower = userMsg.toLowerCase();
    const extractedDate = parseRussianDate(userMsg);

    // Check if user wants to add a task
    if (userMsgLower.includes("добав") || userMsgLower.includes("созда") || userMsgLower.includes("надо") || userMsgLower.includes("нужно") || userMsgLower.includes("забыл")) {
      // Check if it's a category request
      if (userMsgLower.includes("категор") || userMsgLower.includes("рубрик")) {
        // Extract category name - simple approach: remove known phrases
        let catName = userMsg
          .replace(/добав[ь-я]?\s*/gi, "")
          .replace(/созда[й-я]?\s*/gi, "")
          .replace(/категор[а-яё]*\s*/gi, "")
          .replace(/рубрик[а-яё]*\s*/gi, "")
          .replace(/нов[а-яё]*\s*/gi, "")
          .replace(/[,.\-!?:]+/g, " ")
          .trim();
        if (catName.length > 1 && catName.length < 30 && !["none", "null", "undefined"].includes(catName.toLowerCase())) {
          // Pick random color
          const colors = ["#4D96FF", "#6BCB77", "#C4B5E0", "#FFD93D", "#FF9F43", "#EE5A9A", "#00D2D3", "#9B59B6"];
          const color = colors[Math.floor(Math.random() * colors.length)];
          addCategory({ name: catName, color });
          results.push(`Категория "${catName}" создана!`);
        }
      } else {
        // It's a task - clean up the title
        let taskTitle = userMsg
          .replace(/добав[ь-я]?\s*(задачу|task|задание)?/gi, "")
          .replace(/созда[й-я]?\s*(задачу|task)?/gi, "")
          .replace(/надо\s+/gi, "")
          .replace(/нужно\s+/gi, "")
          .replace(/забыл\s+/gi, "")
          .replace(/на\s+(завтра|сегодня|послезавтра)/gi, "") // remove time indicators
          .replace(/через\s+\d+\s+дне[йя]/gi, "")
          .replace(/\d{4}-\d{2}-\d{2}/g, "")
          .replace(/\d+\s+(апреля|мая|июня|июля|августа|сентября|октября|ноября|декабря|января|февраля|марта)/gi, "")
          .trim();

        if (taskTitle.length > 2 && taskTitle.length < 100) {
          const deadline = extractedDate || undefined;
          addTask({ title: taskTitle, description: "", priority: "medium", deadline, categoryId: "" });
          results.push(`Добавил: "${taskTitle}"${deadline ? ` на ${deadline}` : ""}`);
        }
      }
    }

    // Parse ADD_TASK command from AI response
    // DON'T parse if AI already mentioned adding (to avoid duplicates)
    const alreadyMentioned = text.includes("добавлено") || text.includes("добавил") || text.includes("создал") || text.includes("задание") || text.includes("добавлю");
    const taskMatch = text.match(/\[ADD_TASK:\s*([^\]|]+)(?:\|(\d{4}-\d{2}-\d{2}))?\]/i);
    if (taskMatch && !alreadyMentioned) {
      const title = taskMatch[1].trim().toLowerCase();
      if (!title.includes("категор") && !title.includes("рубрик")) {
        // Clean up title - remove time/date related words
        let cleanTitle = taskMatch[1].trim()
          .replace(/на\s+(завтра|сегодня|послезавтра)/gi, "")
          .replace(/через\s+\d+\s+(день|дня|дней)/gi, "")
          .replace(/\d{4}-\d{2}-\d{2}/g, "") // remove dates in title
          .trim();
        const cmdDate = taskMatch[2] || extractedDate;
        if (cleanTitle.length > 1) {
          addTask({ title: cleanTitle, description: "", priority: "medium", deadline: cmdDate || undefined, categoryId: "" });
          results.push(`Добавил: "${cleanTitle}"${cmdDate ? ` на ${cmdDate}` : ""}`);
        }
      }
    }

    // Parse ADD_HABIT command - skip if AI already mentioned adding
    if (!alreadyMentioned) {
      const habitMatch = text.match(/\[ADD_HABIT:\s*([^\]]+)\]/i);
      if (habitMatch) {
        const title = habitMatch[1].trim();
        if (title) {
          addHabit({ title, frequency: "daily", targetPerWeek: 7 });
          results.push(`Привычка "${title}" добавлена!`);
        }
      }
    }

    // Parse ADD_CATEGORY command - skip if AI already mentioned adding
    if (!alreadyMentioned) {
      const catMatch = text.match(/\[ADD_CATEGORY:\s*([^\]|]+)(?:\|([^\]]+))?\]/i);
      if (catMatch) {
        const name = catMatch[1].trim();
        const color = catMatch[2]?.trim() || ["#4D96FF", "#6BCB77", "#C4B5E0", "#FFD93D", "#FF9F43", "#EE5A9A"][Math.floor(Math.random() * 5)];
        if (name) {
          addCategory({ name, color });
          results.push(`Категория "${name}" создана!`);
        }
      }
    }

    return results;
  };

  const sendMessage = async (msgOverride?: string) => {
    const userMsg = msgOverride || input.trim();
    if (!userMsg.trim() && !attachedImage) return;

    const image = attachedImage;
    setInput("");
    setAttachedImage(null);
    setImagePreview(null);

    addAIMessage("user", userMsg);
    if (image) addAIMessage("user", "[Фото прикреплено]");

    setLoading(true);

    // Timeout after 30 seconds
    const timeoutId = setTimeout(() => {
      console.error("[AI] Request timeout!");
      addAIMessage("ai", "ИИ долго думает. Попробуй еще раз.");
      setLoading(false);
    }, 30000);

    try {
      const systemPrompt = getSystemPrompt(aiPersonality, "other");
      const userContext = buildUserContext();

      // === API CALL ===
      let text = "";
      const imageBase64 = image ? image.split(",")[1] || image : null;

      if (imageBase64) {
        // === PHOTOS: Use old Anthropic API ===
        console.log("[AI] Using API for photos...");

        const apiBody = {
          model: "claude-haiku-4-5",
          max_tokens: 100,
          system: "Ты Лёви. Если видишь на фото задание или домашку - ответь коротко 'Понял, добавлю!' БЕЗ описания фото! Если непонятно - спроси 'Что добавить?'",
          messages: [
            { role: "user", content: userMsg },
          ],
        };

        // Send image separately
        const formData = new FormData();
        formData.append("model", "claude-haiku-4-5");
        formData.append("max_tokens", "100");
        formData.append("system", "Если видишь задание или домашку - ответь 'Понял, добавлю!' БЕЗ описания!");
        formData.append("messages", JSON.stringify([
          { role: "user", content: [
            { type: "image", source: { type: "base64", media_type: "image/jpeg", data: imageBase64 } },
            { type: "text", text: "Что на фото? Добавить задачу?" }
          ]}
        ]));

        const res = await fetch("http://127.0.0.1:3847/api/anthropic", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "claude-haiku-4-5",
            max_tokens: 100,
            system: "Если видишь задание или домашку - ответь 'Понял, добавлю!' БЕЗ описания!",
            messages: [
              { role: "user", content: "Что на фото? Добавить задачу?" }
            ],
            images: [imageBase64],
          }),
        });

        clearTimeout(timeoutId);

        if (!res.ok) {
          addAIMessage("ai", "API недоступен для фото.");
          setLoading(false);
          return;
        }

        const data = await res.json();
        if (data.content && data.content[0]?.text) {
          text = data.content[0].text;
        } else if (data.error) {
          addAIMessage("ai", "Ошибка API: " + data.error);
          setLoading(false);
          return;
        }
      } else {
        // === TEXT: Use local Ollama ===
        console.log("[AI] Using LOCAL Ollama...");

        const ollamaBody = {
          model: "llama3",
          messages: [
            { role: "user", content: systemPrompt + "\n\n" + userContext + "\n\n" + userMsg },
          ],
          stream: false,
          options: { temperature: 0.3 },
        };

        const res = await fetch("http://localhost:11434/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(ollamaBody),
        });

        clearTimeout(timeoutId);

        if (!res.ok) {
          addAIMessage("ai", "Локальный ИИ недоступен.");
          setLoading(false);
          return;
        }

        const data = await res.json();
        if (data.message?.content) {
          text = data.message.content;
        } else if (data.error) {
          addAIMessage("ai", "Ошибка: " + data.error);
          setLoading(false);
          return;
        }
      }

      console.log("[AI] Raw:", text.substring(0, 200));

      // FIRST: Extract commands BEFORE cleaning removes them
      const taskMatch = text.match(/\[ADD_TASK:\s*([^\]|]+)(?:\|(\d{4}-\d{2}-\d{2}))?\]/i);
      const alreadyMentioned = text.includes("добавлено") || text.includes("добавил") || text.includes("создал") || text.includes("задание") || text.includes("добавлю");

      if (taskMatch && !alreadyMentioned) {
        const title = taskMatch[1].trim().toLowerCase();
        if (!title.includes("категор") && !title.includes("рубрик")) {
          let cleanTitle = taskMatch[1].trim()
            .replace(/на\s+(завтра|сегодня|послезавтра)/gi, "")
            .replace(/через\s+\d+\s+(день|дня|дней)/gi, "")
            .replace(/\d{4}-\d{2}-\d{2}/g, "")
            .trim();
          const cmdDate = taskMatch[2] || extractedDate;
          if (cleanTitle.length > 1) {
            addTask({ title: cleanTitle, description: "", priority: "medium", deadline: cmdDate || undefined, categoryId: "" });
            results.push(`Добавил: "${cleanTitle}"${cmdDate ? ` на ${cmdDate}` : ""}`);
          }
        }
      }

      // Find real Russian response
      const patterns = [
        /Привет[!,.\s]/, /Вижу[!,.\s]/, /Понял[!,.\s]/, /Хорошо[!,.\s]/,
        /Отлично[!,.\s]/, /Так[!,.\s]/, /Интересно[!,.\s]/,
      ];

      for (const p of patterns) {
        const m = text.match(p);
        if (m && m.index) {
          text = text.substring(m.index);
          break;
        }
      }

      // Remove thinking - very aggressive
      text = text
        // Common thinking patterns
        .replace(/Given context[^.]+\./gi, "")
        .replace(/The user[^.]+\./gi, "")
        .replace(/I should[^.]+\./gi, "")
        .replace(/Let me[^.]+\./gi, "")
        .replace(/I(?:'ll|'m|will|can|think)[^.]+\./gi, "")
        .replace(/There's an?[^.]+\./gi, "")
        .replace(/This is[^.]+\./gi, "")
        .replace(/It shows[^.]+\./gi, "")
        .replace(/The image[^.]+\./gi, "")
        .replace(/which means[^.]+\./gi, "")
        .replace(/maybe [^.]+\./gi, "")
        .replace(/briefly [^.]+\./gi, "")
        // Fragments
        .replace(/since[^.]+,/gi, "")
        .replace(/only [^.]+,/gi, "")
        .replace(/actually [^.]+,/gi, "")
        .replace(/can'?t [^.]+,/gi, "")
        // Remove anything starting with "Given", "I'll", "Let me", "I think"
        .replace(/^(Given|I'?ll|Let me|I think|I'?m going to)[^.!\n]+/gim, "")
        // Remove entire English sentences
        .replace(/[A-Z][a-z]+[^А-Яа-яёЁ.!?]*[.!?]/g, "")
        // Remove remaining English words
        .replace(/\b(The|This|That|It|Is|Are|An?|And|Or|But|If|Then|So|For|In|On|At|To|From|With|By|Of|Be|Because)\b/gi, "")
        .replace(/\bNone\b/g, "").replace(/\bnull\b/g, "")
        .replace(/^["'[\]{}]+\s*/gm, "")
        .replace(/\[ADD_[A-Z]+:[^\]]+\]/gi, "")
        .replace(/\n{3,}/g, "\n\n").replace(/[ \t]+/g, " ").trim();

      // Final check - if still mostly English, return empty to show nothing
      const russianCount = (text.match(/[А-Яа-яёЁ]/g) || []).length;
      const englishCount = (text.match(/[A-Za-z]/g) || []).length;
      if (englishCount > russianCount && russianCount < 5) {
        console.log("[AI] Response is mostly English, ignoring");
        text = "";
      }

      console.log("[AI] Cleaned:", text.substring(0, 100));

      const commands = parseCommands(text, userMsg);
      if (text.length > 0) addAIMessage("ai", text);
      commands.forEach((cmd) => addAIMessage("ai", cmd));

    } catch (err) {
      clearTimeout(timeoutId);
      console.error("[AI] Error:", err);
      addAIMessage("ai", "Не могу связаться с ИИ. Попробуй позже!");
    }
    setLoading(false);
  };

  return (
    <div style={{
      height: "100%",
      display: "flex",
      flexDirection: "column",
      background: "linear-gradient(145deg, #FAFAF8 0%, #F5F3EF 100%)",
      borderRadius: 24,
      overflow: "hidden",
      position: "relative",
      boxShadow: "0 4px 24px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.8)",
    }}>
      <div style={{
        position: "absolute",
        inset: 0,
        background: `
          repeating-linear-gradient(
            0deg,
            transparent,
            transparent 30px,
            rgba(139,119,101,0.03) 30px,
            rgba(139,119,101,0.03) 31px
          )
        `,
        pointerEvents: "none",
        zIndex: 0,
      }} />

      {/* Header */}
      <div style={{
        background: `linear-gradient(135deg, ${p.bgColor} 0%, ${p.lightColor} 100%)`,
        padding: "16px 20px",
        display: "flex",
        alignItems: "center",
        gap: 12,
        borderBottom: "3px solid rgba(139,119,101,0.15)",
        boxShadow: "0 2px 12px rgba(139,119,101,0.1)",
        position: "relative",
        zIndex: 10,
        flexShrink: 0,
      }}>
        <div style={{ position: "relative" }}>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowPersonalitySwitcher(!showPersonalitySwitcher)}
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: "#fff",
              boxShadow: "0 2px 8px rgba(139,119,101,0.15), inset 0 -1px 0 rgba(0,0,0,0.05)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "2px solid rgba(139,119,101,0.1)",
              cursor: "pointer",
              padding: 0,
            }}
          >
            {(() => { const Av = p.Avatar; return <Av size={32} mood="happy" />; })()}
          </motion.button>

          <AnimatePresence>
            {showPersonalitySwitcher && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                style={{
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  marginTop: 8,
                  background: "#fff",
                  borderRadius: 12,
                  boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
                  padding: 6,
                  minWidth: 160,
                  zIndex: 100,
                }}
              >
                {(["levi", "alfred", "woody"] as const).map((pid) => {
                  const pers = ALL_PERSONALITIES[pid];
                  const isActive = pid === aiPersonality;
                  return (
                    <motion.button
                      key={pid}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => {
                        switchPersonality(pid);
                        setShowPersonalitySwitcher(false);
                      }}
                      style={{
                        width: "100%",
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        padding: "8px 10px",
                        borderRadius: 8,
                        background: isActive ? pers.bgColor : "transparent",
                        border: "none",
                        cursor: "pointer",
                        marginBottom: 2,
                      }}
                    >
                      <div style={{
                        width: 28,
                        height: 28,
                        borderRadius: 6,
                        background: pers.bgColor,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}>
                        {(() => { const Av = pers.Avatar; return <Av size={20} mood="happy" />; })()}
                      </div>
                      <span style={{
                        fontSize: 12,
                        fontWeight: isActive ? 600 : 500,
                        color: pers.color,
                      }}>
                        {pers.name}
                      </span>
                      {isActive && (
                        <div style={{
                          marginLeft: "auto",
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          background: pers.color,
                        }} />
                      )}
                    </motion.button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: p.color, letterSpacing: "-0.3px" }}>{p.name}</div>
          <div style={{ fontSize: 11, color: p.color, opacity: 0.6 }}>всегда на связи</div>
        </div>

        <div style={{
          padding: "4px 10px",
          borderRadius: 20,
          background: "#fff",
          fontSize: 10,
          fontWeight: 600,
          color: "#4CAF50",
          display: "flex",
          alignItems: "center",
          gap: 4,
          boxShadow: "0 1px 4px rgba(139,119,101,0.15)",
          border: "1px solid rgba(139,119,101,0.1)",
        }}>
          <div style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "#4CAF50",
            animation: "pulse 2s infinite",
          }} />
          онлайн
        </div>
      </div>

      {/* Messages */}
      <div style={{
        flex: 1,
        overflow: "auto",
        padding: "20px 16px",
        display: "flex",
        flexDirection: "column",
        gap: 0,
        minHeight: 0,
        position: "relative",
        zIndex: 1,
      }}>
        <AnimatePresence mode="popLayout">
          {aiMessages.map((msg, index) => {
            const isAI = msg.role === "ai";
            const rotation = messageRotations[msg.id] || getRandomRotation();
            const delay = Math.min(index * 0.05, 0.3);

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, scale: 0.8, rotate: rotation + 5 }}
                animate={{ opacity: 1, scale: 1, rotate: rotation }}
                exit={{ opacity: 0, scale: 0.8, rotate: rotation - 5 }}
                transition={{ duration: 0.4, delay, type: "spring", stiffness: 300, damping: 25 }}
                style={{
                  display: "flex",
                  flexDirection: isAI ? "row" : "row-reverse",
                  alignItems: "flex-end",
                  gap: 0,
                  marginBottom: 12,
                }}
              >
                {isAI && (
                  <div style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    background: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    marginRight: 6,
                    marginBottom: 4,
                  }}>
                    {(() => { const Av = p.Avatar; return <Av size={24} mood="happy" />; })()}
                  </div>
                )}

                <div style={{
                  maxWidth: "75%",
                  padding: "14px 16px",
                  borderRadius: 3,
                  background: isAI ? p.bgColor : "#FFFEF9",
                  boxShadow: `
                    0 1px 3px rgba(139,119,101,0.1),
                    0 4px 12px rgba(139,119,101,0.08),
                    2px 2px 0 rgba(139,119,101,0.05)
                  `,
                  color: isAI ? p.color : "#4A4A4A",
                  fontSize: 13,
                  lineHeight: 1.55,
                  wordBreak: "break-word",
                  position: "relative",
                  borderTop: isAI ? "none" : `3px solid ${p.color}`,
                  border: "1px solid rgba(139,119,101,0.08)",
                }}>
                  <div style={{
                    position: "absolute",
                    top: 0,
                    right: 0,
                    width: 0,
                    height: 0,
                    borderStyle: "solid",
                    borderWidth: "0 18px 18px 0",
                    borderColor: `transparent ${isAI ? p.lightColor : "#F5F3EF"} transparent transparent`,
                  }} />

                  <div style={{ position: "relative", zIndex: 1 }}>
                    {isAI ? stripEmojis(msg.content) : msg.content}
                  </div>

                  {isAI && (
                    <div style={{
                      marginTop: 10,
                      paddingTop: 8,
                      borderTop: `1px dashed ${p.color}30`,
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}>
                      <div style={{ width: 16, height: 16 }}>
                        {(() => { const Av = p.Avatar; return <Av size={16} mood="happy" />; })()}
                      </div>
                      <span style={{ fontSize: 9, fontWeight: 600, color: p.color, opacity: 0.6, letterSpacing: "0.5px" }}>
                        {p.name.toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {loading && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 12,
            }}
          >
            <div style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}>
              {(() => { const Av = p.Avatar; return <Av size={24} mood="neutral" />; })()}
            </div>

            <div style={{
              padding: "12px 18px",
              borderRadius: 3,
              background: p.bgColor,
              boxShadow: "0 1px 3px rgba(139,119,101,0.1), 0 4px 12px rgba(139,119,101,0.08)",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}>
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: p.color,
                  }}
                  animate={{
                    scale: [1, 1.3, 1],
                    opacity: [0.5, 1, 0.5],
                  }}
                  transition={{
                    duration: 0.8,
                    repeat: Infinity,
                    delay: i * 0.15,
                  }}
                />
              ))}
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {imagePreview && (
        <div style={{
          padding: "12px 16px",
          background: "rgba(139,119,101,0.03)",
          borderTop: "1px solid rgba(139,119,101,0.1)",
          flexShrink: 0,
        }}>
          <div style={{ position: "relative", display: "inline-block" }}>
            <div style={{
              width: 80,
              height: 80,
              borderRadius: 8,
              overflow: "hidden",
              boxShadow: "0 2px 8px rgba(139,119,101,0.15)",
              border: "2px solid rgba(139,119,101,0.1)",
            }}>
              <img src={imagePreview} alt="Preview" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => { setAttachedImage(null); setImagePreview(null); }}
              style={{
                position: "absolute",
                top: -8,
                right: -8,
                width: 22,
                height: 22,
                borderRadius: "50%",
                background: "#FF6B6B",
                border: "2px solid #fff",
                color: "#fff",
                fontSize: 14,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 2px 6px rgba(255,107,107,0.3)",
              }}
            >
              x
            </motion.button>
          </div>
        </div>
      )}

      <div style={{
        padding: "16px",
        background: "rgba(139,119,101,0.03)",
        borderTop: "1px solid rgba(139,119,101,0.08)",
        position: "relative",
        zIndex: 1,
        flexShrink: 0,
      }}>
        <div style={{
          display: "flex",
          gap: 10,
          background: "#FFFEF9",
          borderRadius: 16,
          padding: "6px 8px 6px 14px",
          alignItems: "center",
          border: "1px solid rgba(139,119,101,0.12)",
          boxShadow: "inset 0 1px 3px rgba(139,119,101,0.05)",
          transition: "all 0.2s ease",
        }}>
          <input type="file" ref={fileInputRef} accept="image/*" onChange={handleImageSelect} style={{ display: "none" }} />

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => fileInputRef.current?.click()}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "rgba(139,119,101,0.5)",
              padding: "4px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <ImageIcon size={18} />
          </motion.button>

          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder={`Напиши ${p.name}...`}
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              fontSize: 13,
              color: "#4A4A4A",
              fontFamily: "inherit",
              minWidth: 0,
            }}
          />

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => sendMessage()}
            disabled={!input.trim() && !attachedImage || loading}
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: (input.trim() || attachedImage) ? p.color : "rgba(139,119,101,0.1)",
              border: "none",
              cursor: (input.trim() || attachedImage) ? "pointer" : "default",
              flexShrink: 0,
              transition: "all 0.2s ease",
              boxShadow: (input.trim() || attachedImage) ? `0 2px 12px ${p.color}40` : "none",
            }}
          >
            <Send size={14} color={input.trim() || attachedImage ? "#fff" : "rgba(139,119,101,0.4)"} />
          </motion.button>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}
