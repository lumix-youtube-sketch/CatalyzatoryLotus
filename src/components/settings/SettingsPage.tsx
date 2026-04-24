import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useStore } from "@/stores/store";
import { CheckCircle2, CheckCircle, UserPlus, Users, Bell, X, Check, Send, RefreshCw, Unlink, Loader } from "lucide-react";
import { LotusLogo } from "@/assets/LotusLogo";

const MaleIcon = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
    <circle cx="16" cy="10" r="6" fill="#7DC98F"/>
    <path d="M8 28c0-6 4-10 8-10s8 4 8 10" fill="#7DC98F"/>
    <circle cx="16" cy="10" r="5" fill="#5AB868"/>
    <path d="M8 26c0-5 3.5-9 8-9s8 4 8 9" fill="#5AB868"/>
  </svg>
);

const FemaleIcon = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
    <circle cx="16" cy="10" r="6" fill="#E8A0BF"/>
    <path d="M10 28c0-5 3-9 6-9s6 4 6 9" fill="#E8A0BF"/>
    <circle cx="16" cy="10" r="5" fill="#C77DAB"/>
    <path d="M10 26c0-5 3-8 6-8s6 3 6 8" fill="#C77DAB"/>
  </svg>
);

const NeutralIcon = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
    <circle cx="16" cy="12" r="6" fill="#C4B5E0"/>
    <path d="M9 28c0-5 3-9 7-9s7 4 7 9" fill="#C4B5E0"/>
    <circle cx="16" cy="12" r="5" fill="#A594C0"/>
    <path d="M9 26c0-4 3-8 7-8s7 4 7 8" fill="#A594C0"/>
  </svg>
);

export default function SettingsPage() {
  const { aiPersonality, aiTone, setAIConfig, tasks, habits, stats, userGender, currentUser, pendingParentRequests, linkedChildren, loadPendingParentRequests, loadLinkedChildren, sendParentRequest, respondToParentRequest, telegramStatus, checkTelegramLink, syncToSupabase, unlinkTelegram } = useStore();

  const [showChildInput, setShowChildInput] = useState(false);
  const [childEmail, setChildEmail] = useState("");
  const [linkLoading, setLinkLoading] = useState(false);
  const [linkError, setLinkError] = useState("");
  const [linkSuccess, setLinkSuccess] = useState("");

  const totalDone = tasks.filter((t) => t.status === "done").length;
  const activeTasks = tasks.filter((t) => t.status !== "done").length;

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        await loadPendingParentRequests();
        if (!cancelled) await loadLinkedChildren();
        if (!cancelled) await checkTelegramLink();
      } catch (err) {
        console.error("SettingsPage: failed to load parent data", err);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [loadPendingParentRequests, loadLinkedChildren, checkTelegramLink]);

  const handleSendChildRequest = async () => {
    if (!childEmail.trim()) return;
    setLinkLoading(true);
    setLinkError("");
    setLinkSuccess("");
    try {
      await sendParentRequest(childEmail.trim().toLowerCase());
      setLinkSuccess("Запрос отправлен!");
      setChildEmail("");
      setShowChildInput(false);
    } catch (err: any) {
      setLinkError(err.message || "Ошибка");
    } finally {
      setLinkLoading(false);
    }
  };

  const handleAccept = async (requestId: string) => {
    try {
      await respondToParentRequest(requestId, true);
    } catch (err) {
      console.error(err);
    }
  };

  const handleReject = async (requestId: string) => {
    try {
      await respondToParentRequest(requestId, false);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto overflow-y-auto h-full" style={{ background: "#FAF9F7" }}>
      <motion.h1 initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="text-2xl font-extrabold text-[#2D2A26] mb-8">Настройки</motion.h1>

      {/* Parent-Child linking section */}
      <section className="mb-8">
        <h2 className="font-semibold text-sm text-[#8A8580] mb-4">Связь с родителем/ребенком</h2>

        {/* Pending requests (for children) */}
        {pendingParentRequests.length > 0 && (
          <div style={{
            background: "#FFF8E6",
            borderRadius: 16,
            padding: 16,
            marginBottom: 16,
            border: "1px solid #FFD93D",
          }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: "#D4A800", marginBottom: 12 }}>
              Запросы на связь:
            </p>
            {pendingParentRequests.map((req: any) => (
              <div key={req.id} style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "8px 0",
                borderBottom: "1px solid rgba(212, 168, 0, 0.2)",
              }}>
                <span style={{ fontSize: 13, color: "#2D2A26" }}>
                  {req.parent_id.split("@")[0]}
                </span>
                <div style={{ display: "flex", gap: 8 }}>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleAccept(req.id)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 8,
                      border: "none",
                      background: "#6BCB77",
                      color: "#fff",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <Check size={14} /> Принять
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleReject(req.id)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 8,
                      border: "1px solid #EAE7E2",
                      background: "#fff",
                      color: "#8A8580",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Отклонить
                  </motion.button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Linked children */}
        {linkedChildren.length > 0 && (
          <div style={{
            background: "#F6FFED",
            borderRadius: 16,
            padding: 16,
            marginBottom: 16,
            border: "1px solid #6BCB77",
          }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: "#52C41A", marginBottom: 8 }}>
              Связанные дети ({linkedChildren.length}):
            </p>
            {linkedChildren.map((childId: string) => (
              <div key={childId} style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "4px 0",
              }}>
                <Users size={14} color="#52C41A" />
                <span style={{ fontSize: 13, color: "#2D2A26" }}>{childId.split("@")[0]}</span>
                <CheckCircle size={14} color="#52C41A" />
              </div>
            ))}
          </div>
        )}

        {/* Add child */}
        {!showChildInput ? (
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowChildInput(true)}
            style={{
              width: "100%",
              padding: "14px",
              borderRadius: 12,
              border: "1px dashed #EAE7E2",
              background: "#fff",
              color: "#8A8580",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            <UserPlus size={16} />
            Добавить ребенка (введи его email)
          </motion.button>
        ) : (
          <div style={{
            background: "#fff",
            borderRadius: 16,
            padding: 16,
            border: "1px solid #EAE7E2",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: "#2D2A26" }}>Введи email ребенка</p>
              <button onClick={() => setShowChildInput(false)}>
                <X size={16} color="#8A8580" />
              </button>
            </div>
            <input
              type="email"
              value={childEmail}
              onChange={(e) => setChildEmail(e.target.value)}
              placeholder="child@mail.ru"
              style={{
                width: "100%",
                padding: "12px 14px",
                borderRadius: 10,
                border: "1px solid #EAE7E2",
                fontSize: 14,
                outline: "none",
                marginBottom: 12,
                boxSizing: "border-box",
              }}
            />
            {linkError && (
              <p style={{ fontSize: 12, color: "#FF6B6B", marginBottom: 8 }}>{linkError}</p>
            )}
            {linkSuccess && (
              <p style={{ fontSize: 12, color: "#52C41A", marginBottom: 8 }}>{linkSuccess}</p>
            )}
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={handleSendChildRequest}
              disabled={linkLoading || !childEmail.trim()}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: 10,
                border: "none",
                background: linkLoading || !childEmail.trim() ? "#B0ADA8" : "#4D96FF",
                color: "#fff",
                fontSize: 13,
                fontWeight: 600,
                cursor: linkLoading ? "default" : "pointer",
              }}
            >
              {linkLoading ? "Отправка..." : "Отправить запрос"}
            </motion.button>
            <p style={{ fontSize: 11, color: "#8A8580", marginTop: 8, textAlign: "center" }}>
              Ребенок получит запрос и сможет принять его в своих настройках
            </p>
          </div>
        )}
      </section>

      {/* Gender */}
      <section className="mb-8">
        <h2 className="font-semibold text-sm text-[#8A8580] mb-4">Обращение</h2>
        <div className="flex gap-3">
          {([
            ["male", "Мужской", MaleIcon],
            ["female", "Женский", FemaleIcon],
            ["other", "Другое", NeutralIcon]
          ] as const).map(([g, label, Icon]) => (
            <button
              key={g}
              onClick={() => setAIConfig(aiPersonality, aiTone, g)}
              className="flex-1 p-4 rounded-xl border transition-all bg-white"
              style={{ borderColor: userGender === g ? "#7DC98F" : "#EAE7E2", borderWidth: userGender === g ? 2 : 1 }}
            >
              <div style={{ display: "flex", justifyContent: "center", marginBottom: "8px" }}>
                <Icon />
              </div>
              <div className="text-xs font-medium text-center" style={{ color: userGender === g ? "#7DC98F" : "#8A8580" }}>{label}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Telegram */}
      <section className="mb-8">
        <h2 className="font-semibold text-sm text-[#8A8580] mb-4">Telegram уведомления</h2>

        {telegramStatus.linked ? (
          <div style={{
            background: "#F0FFF0",
            borderRadius: 16,
            padding: 16,
            border: "1px solid #6BCB77",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <CheckCircle size={20} color="#6BCB77" />
              <div>
                <p style={{ fontSize: 14, fontWeight: 600, color: "#2D2A26" }}>Бот подключен</p>
                <p style={{ fontSize: 12, color: "#8A8580" }}>
                  {telegramStatus.username ? `@${telegramStatus.username}` : telegramStatus.chat_id}
                </p>
              </div>
            </div>

            {/* Notification toggles */}
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 12 }}>
              {[
                { key: "notify_deadlines", label: "Дедлайны и задачи", emoji: "📋" },
                { key: "notify_daily_stats", label: "Утренний/вечерний дайджест", emoji: "🌅" },
                { key: "notify_habits", label: "Напоминания о привычках", emoji: "🔥" },
              ].map(({ key, label, emoji }) => (
                <div key={key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 13, color: "#2D2A26" }}>{emoji} {label}</span>
                  <div
                    onClick={async () => {
                      const key2 = key as "notify_deadlines" | "notify_daily_stats" | "notify_habits";
                      const { updateTelegramSettings } = await import("@/lib/supabase");
                      const current = telegramStatus[key2];
                      await updateTelegramSettings(currentUser!, { [key2]: !current });
                      await checkTelegramLink();
                    }}
                    style={{
                      width: 44,
                      height: 24,
                      borderRadius: 12,
                      background: telegramStatus[key as keyof typeof telegramStatus] ? "#6BCB77" : "#E0DDD8",
                      position: "relative",
                      cursor: "pointer",
                      transition: "background 0.2s",
                    }}
                  >
                    <div style={{
                      width: 20,
                      height: 20,
                      borderRadius: "50%",
                      background: "#fff",
                      position: "absolute",
                      top: 2,
                      left: telegramStatus[key as keyof typeof telegramStatus] ? 22 : 2,
                      transition: "left 0.2s",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                    }} />
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div style={{ display: "flex", gap: 8 }}>
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={async () => {
                  await syncToSupabase();
                }}
                style={{
                  flex: 1,
                  padding: "10px",
                  borderRadius: 10,
                  border: "none",
                  background: "#4D96FF",
                  color: "#fff",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                }}
              >
                <RefreshCw size={14} />
                Синхронизировать
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={async () => {
                  if (confirm("Отключить Telegram?")) {
                    await unlinkTelegram();
                  }
                }}
                style={{
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: "1px solid #EAE7E2",
                  background: "#fff",
                  color: "#8A8580",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Unlink size={14} />
                Отключить
              </motion.button>
            </div>
          </div>
        ) : (
          <div style={{
            background: "#F0EDFF",
            borderRadius: 16,
            padding: 16,
            border: "1px solid #C4B5E0",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <Send size={20} color="#7B68AE" />
              <div>
                <p style={{ fontSize: 14, fontWeight: 600, color: "#2D2A26" }}>Подключить Telegram</p>
                <p style={{ fontSize: 12, color: "#8A8580" }}>Получайте уведомления о дедлайнах</p>
              </div>
            </div>
            <p style={{ fontSize: 12, color: "#2D2A26", marginBottom: 12 }}>
              Нажмите кнопку ниже — бот откроется, и ваш аккаунт привяжется автоматически.
            </p>
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={async () => {
                // Check if already linked first
                await checkTelegramLink();
                // Open Telegram bot with current user email encoded
                const email = currentUser || "";
                window.open(`https://t.me/LotusProdailyBot?start=${btoa(email)}`, "_blank");
              }}
              style={{
                width: "100%",
                padding: "12px",
                borderRadius: 10,
                border: "none",
                background: "linear-gradient(135deg, #7B68AE, #6B5BA0)",
                color: "#fff",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <Send size={16} />
              Открыть бота в Telegram
            </motion.button>
          </div>
        )}
      </section>

      {/* Data */}
      <section className="mb-8">
        <h2 className="font-semibold text-sm text-[#8A8580] mb-4">Данные</h2>
        <div className="grid grid-cols-3 gap-3">
          {[
            { l: "Всего задач", v: tasks.length, c: "#7AAFCA" },
            { l: "Выполнено", v: totalDone, c: "#7DC98F" },
            { l: "Привычек", v: habits.length, c: "#FFD93D" },
            { l: "Активных", v: activeTasks, c: "#FF6B6B" },
            { l: "Категорий", v: tasks.filter((_, i, a) => a.findIndex(t => t.categoryId === t.categoryId) === i).length, c: "#C4B5E0" },
            { l: "Дней данных", v: stats.length, c: "#8A8580" },
          ].map(({ l, v, c }) => (
            <div key={l} className="bg-white border border-[#EAE7E2] rounded-xl p-3 text-center">
              <div className="text-xl font-extrabold font-mono text-[#2D2A26]">{v}</div>
              <div className="text-[10px] text-[#8A8580] mt-0.5">{l}</div>
            </div>
          ))}
        </div>
        <p className="text-[10px] text-[#8A8580] mt-2 text-center">Все данные сохраняются локально в браузере</p>
      </section>

      {/* About */}
      <section>
        <h2 className="font-semibold text-sm text-[#8A8580] mb-4">О Lotus</h2>
        <div className="bg-white border border-[#EAE7E2] rounded-2xl p-5 flex items-center gap-4">
          <LotusLogo size={52} animated={false} />
          <div>
            <div className="font-bold text-[#2D2A26] text-base">Lotus</div>
            <div className="text-xs text-[#8A8580]">Версия 1.0</div>
            <p className="text-[11px] text-[#8A8580]/70 mt-1">Личный дневник продуктивности. Цветок лотоса — символ роста и трансформации.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
