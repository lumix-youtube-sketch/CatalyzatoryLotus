import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Check } from "lucide-react";
import { LotusLogo } from "@/assets/LotusLogo";
import { LeviAvatar } from "@/assets/LeviAvatar";
import { AlfredAvatar } from "@/assets/AlfredAvatar";
import { WoodyAvatar } from "@/assets/WoodyAvatar";
import { LogOut } from "lucide-react";

const MaleAvatar = () => (
  <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
    <circle cx="28" cy="16" r="12" fill="#7AAFCA"/>
    <ellipse cx="28" cy="44" rx="16" ry="10" fill="#7AAFCA"/>
    <circle cx="28" cy="16" r="10" fill="#4D8FCC"/>
    <ellipse cx="28" cy="44" rx="14" ry="8" fill="#4D8FCC"/>
    <rect x="20" y="6" width="16" height="4" rx="2" fill="#4D8FCC"/>
  </svg>
);

const FemaleAvatar = () => (
  <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
    <circle cx="28" cy="16" r="12" fill="#E8A0BF"/>
    <path d="M20 56c0-8 4-14 8-14s8 6 8 14" fill="#E8A0BF"/>
    <circle cx="28" cy="16" r="10" fill="#C77DAB"/>
    <path d="M22 54c0-7 3-12 6-12s6 5 6 12" fill="#C77DAB"/>
    <ellipse cx="28" cy="8" rx="8" ry="4" fill="#C77DAB"/>
  </svg>
);

const NeutralAvatar = () => (
  <svg width="56" height="56" viewBox="0 0 56 56" fill="none">
    <circle cx="28" cy="16" r="12" fill="#C4B5E0"/>
    <rect x="16" y="36" width="24" height="14" rx="7" fill="#C4B5E0"/>
    <circle cx="28" cy="16" r="10" fill="#A594C0"/>
    <rect x="18" y="38" width="20" height="10" rx="5" fill="#A594C0"/>
  </svg>
);

export type PersonalityId = "levi" | "alfred" | "woody";

interface OnboardingProps {
  onComplete: (personality: PersonalityId, gender: "male" | "female" | "other") => void;
  onLogout: () => void;
}

interface PersonalityDetail {
  id: PersonalityId;
  name: string;
  title: string;
  Avatar: React.ComponentType<{ size: number; mood?: string }>;
  color: string;
  bgColor: string;
  traits: string[];
  speech: string;
  bestFor: string[];
  mood: "happy" | "neutral" | "sad";
}

const PERSONALITIES: PersonalityDetail[] = [
  {
    id: "levi", name: "Лёви", title: "Мягкий наставник",
    Avatar: LeviAvatar, color: "#5AB868", bgColor: "#E8F7EC",
    traits: ["Эмпатия", "Позитив", "Хвалит за каждый шаг", "Заботливый"],
    speech: "Ты отлично справляешься! Я так горжусь тобой!",
    bestFor: ["Мотивация каждый день", "Новые привычки", "Эмоциональная поддержка"],
    mood: "happy",
  },
  {
    id: "alfred", name: "Альфред", title: "Рациональный стратег",
    Avatar: AlfredAvatar, color: "#4D8FCC", bgColor: "#E8F0FC",
    traits: ["Логика", "Факты", "Анализ", "Объективность"],
    speech: "Данные показывают: твой прогресс вырос на 18%. Стабильный результат.",
    bestFor: ["Планирование", "Анализ продуктивности", "Стратегические решения"],
    mood: "neutral",
  },
  {
    id: "woody", name: "Вуди", title: "Честный провокатор",
    Avatar: WoodyAvatar, color: "#E85A5A", bgColor: "#FCECE8",
    traits: ["Безжалостная честность", "Сарказм", "Знает слабости", "Но заботится"],
    speech: "О, ну разумеется. Ты снова это откладываешь. Как оригинально.",
    bestFor: ["Прорыв через лень", "Жёсткая честность", "Экстремальная мотивация"],
    mood: "sad",
  },
];

const TOUR_STEPS = [
  { icon: "◈", title: "Командный центр", desc: "Все задачи, привычки, графики — на одном экране." },
  { icon: "◻", title: "Управление задачами", desc: "Создавай задачи с приоритетами и дедлайнами." },
  { icon: "◉", title: "Трекер привычек", desc: "7 дней подряд — настоящая серия. Пропустил — начинай заново." },
  { icon: "◎", title: "ИИ-помощник", desc: "Твой персональный наставник отвечает на вопросы." },
  { icon: "◈", title: "Статистика", desc: "Графики покажут, когда ты работаешь лучше всего." },
  { icon: "◻", title: "Карта знаний", desc: "Связывай идеи в наглядную визуальную карту." },
];

export default function Onboarding({ onComplete, onLogout }: { onComplete: (personality: PersonalityId, gender: "male" | "female" | "other") => void; onLogout: () => void }) {
  const [step, setStep] = useState(0); // 0=gender, 1=personality, 2=tour, 3=done
  const [selected, setSelected] = useState<PersonalityId>("levi");
  const [gender, setGender] = useState<"male" | "female" | "other">("other");
  const [tourStep, setTourStep] = useState(0);

  const p = PERSONALITIES.find((x) => x.id === selected)!;

  const handleChoose = (id: PersonalityId) => {
    setSelected(id);
    setStep(2);
    setTourStep(0);
  };

  const handleTourNext = () => {
    if (tourStep < TOUR_STEPS.length - 1) {
      setTourStep((s) => s + 1);
    } else {
      setStep(3);
    }
  };

  const handleFinish = () => {
    console.log("[Onboarding] handleFinish called, selected:", selected, "gender:", gender);
    onComplete(selected, gender);
  };

  const handleGenderSelect = (g: "male" | "female" | "other") => {
    setGender(g);
    setStep(1);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(160deg, #FAF9F7 0%, #F4F1ED 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
      }}
    >
      {/* Logo — always visible */}
      <div style={{ position: "absolute", top: "24px", right: "24px" }}>
        <button onClick={onLogout}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-[#8A8580] hover:bg-[#F4F1ED] hover:text-[#FF6B6B] transition-all"
          title="Выйти из аккаунта">
          <LogOut size={16} />
        </button>
      </div>

      <div style={{ position: "absolute", top: "32px", left: "50%", transform: "translateX(-50%)" }}>
        <LotusLogo size={56} animated={false} />
      </div>

      <AnimatePresence mode="wait">

        {/* ── Step 0: Choose gender ── */}
        {step === 0 && (
          <motion.div
            key="gender"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            style={{ width: "100%", maxWidth: "440px", textAlign: "center" }}
          >
            <h2 className="text-3xl font-extrabold text-[#2D2A26] tracking-tight mb-2">
              Как тебя зовут?
            </h2>
            <p className="text-[#8A8580] text-sm mb-8">
              Это поможет ассистенту обращаться к тебе правильно
            </p>

            <div className="flex gap-4 justify-center">
              <motion.button
                onClick={() => handleGenderSelect("male")}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  padding: "24px 32px",
                  borderRadius: "20px",
                  border: `2px solid ${gender === "male" ? "#4D8FCC" : "#EAE7E2"}`,
                  background: gender === "male" ? "#E8F0FC" : "#FFFFFF",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <MaleAvatar />
                <div style={{ fontSize: "16px", fontWeight: 600, color: "#2D2A26" }}>Мужской</div>
                <div style={{ fontSize: "12px", color: "#8A8580" }}>он/ему</div>
              </motion.button>

              <motion.button
                onClick={() => handleGenderSelect("female")}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  padding: "24px 32px",
                  borderRadius: "20px",
                  border: `2px solid ${gender === "female" ? "#E85A5A" : "#EAE7E2"}`,
                  background: gender === "female" ? "#FCECE8" : "#FFFFFF",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <FemaleAvatar />
                <div style={{ fontSize: "16px", fontWeight: 600, color: "#2D2A26" }}>Женский</div>
                <div style={{ fontSize: "12px", color: "#8A8580" }}>она/ей</div>
              </motion.button>

              <motion.button
                onClick={() => handleGenderSelect("other")}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  padding: "24px 32px",
                  borderRadius: "20px",
                  border: `2px solid ${gender === "other" ? "#5AB868" : "#EAE7E2"}`,
                  background: gender === "other" ? "#E8F7EC" : "#FFFFFF",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <div style={{ fontSize: "48px" }}>✨</div>
                <div style={{ fontSize: "16px", fontWeight: 600, color: "#2D2A26" }}>Другое</div>
                <div style={{ fontSize: "12px", color: "#8A8580" }}>не указывать</div>
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* ── Step 1: Choose character ── */}
        {step === 1 && (
          <motion.div
            key="choose"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            style={{ width: "100%", maxWidth: "820px" }}
          >
            <div className="text-center mb-8">
              <h2 className="text-3xl font-extrabold text-[#2D2A26] tracking-tight mb-2">
                Выбери своего проводника
              </h2>
              <p className="text-[#8A8580] text-sm">
                Твой ассистент будет помогать строить привычки и достигать целей
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {PERSONALITIES.map((pers) => {
                const isSel = selected === pers.id;
                return (
                  <motion.button
                    key={pers.id}
                    onClick={() => handleChoose(pers.id)}
                    whileHover={{ y: -4 }}
                    whileTap={{ scale: 0.98 }}
                    style={{
                      padding: "24px 20px",
                      borderRadius: "24px",
                      border: `2px solid ${isSel ? pers.color : "#EAE7E2"}`,
                      background: isSel ? pers.bgColor : "#FFFFFF",
                      boxShadow: isSel ? `0 8px 28px ${pers.color}22` : "0 2px 10px rgba(45,42,38,0.05)",
                      cursor: "pointer",
                      textAlign: "center",
                      transition: "all 0.2s ease-out",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    {/* Avatar */}
                    <div style={{ position: "relative", marginBottom: "4px" }}>
                      {(() => { const Avatar = pers.Avatar; return <Avatar size={72} mood={pers.mood} />; })()}
                      {isSel && (
                        <div style={{
                          position: "absolute", top: "-4px", right: "-4px",
                          width: "22px", height: "22px", borderRadius: "50%",
                          background: pers.color, display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                          <Check size={12} color="white" strokeWidth={3} />
                        </div>
                      )}
                    </div>

                    <div>
                      <div style={{ fontSize: "17px", fontWeight: 700, color: "#2D2A26" }}>{pers.name}</div>
                      <div style={{ fontSize: "11px", color: "#8A8580", marginTop: "2px" }}>{pers.title}</div>
                    </div>

                    {/* Traits */}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", justifyContent: "center" }}>
                      {pers.traits.map((t) => (
                        <span key={t} style={{
                          fontSize: "10px", padding: "2px 8px", borderRadius: "100px",
                          border: `1px solid ${pers.color}40`, color: pers.color,
                        }}>{t}</span>
                      ))}
                    </div>

                    {/* Speech */}
                    <div style={{
                      width: "100%", borderRadius: "14px", padding: "10px 12px",
                      background: `${pers.color}10`, marginTop: "4px",
                    }}>
                      <p style={{ fontSize: "10px", fontStyle: "italic", color: "#8A8580", lineHeight: 1.5 }}>
                        "{pers.speech}"
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* ── Step 2: Tour ── */}
        {step === 2 && (
          <motion.div
            key="tour"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            style={{ width: "100%", maxWidth: "440px" }}
          >
            {/* Guide */}
            <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "20px" }}>
              <div style={{ position: "relative" }}>
                {(() => { const Avatar = p.Avatar; return <Avatar size={52} mood={p.mood} />; })()}
                <div style={{
                  position: "absolute", bottom: "-2px", right: "-2px",
                  width: "12px", height: "12px", borderRadius: "50%",
                  background: "#7DC98F", border: "2px solid #FAF9F7",
                }} />
              </div>
              <div>
                <div style={{ fontSize: "12px", color: "#8A8580" }}>Твой проводник</div>
                <div style={{ fontSize: "20px", fontWeight: 700, color: "#2D2A26" }}>{p.name}</div>
                <div style={{ fontSize: "12px", color: "#8A8580" }}>{p.title}</div>
              </div>
            </div>

            {/* Progress */}
            <div style={{ display: "flex", gap: "4px", marginBottom: "28px" }}>
              {TOUR_STEPS.map((_, i) => (
                <div key={i} style={{
                  flex: 1, height: "4px", borderRadius: "2px",
                  background: i <= tourStep ? p.color : "#EAE7E2",
                  transition: "background 0.3s ease",
                }} />
              ))}
            </div>

            {/* Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={tourStep}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "12px" }}>
                  <div style={{
                    width: "44px", height: "44px", borderRadius: "14px",
                    background: p.bgColor, display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "18px",
                  }}>
                    {TOUR_STEPS[tourStep].icon}
                  </div>
                  <h3 style={{ fontSize: "18px", fontWeight: 700, color: "#2D2A26" }}>
                    {TOUR_STEPS[tourStep].title}
                  </h3>
                </div>
                <p style={{ fontSize: "14px", color: "#8A8580", lineHeight: 1.6, marginBottom: "8px" }}>
                  {TOUR_STEPS[tourStep].desc}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Nav */}
            <div style={{ display: "flex", gap: "10px", marginTop: "28px" }}>
              {tourStep > 0 && (
                <button
                  onClick={() => setTourStep((s) => s - 1)}
                  style={{
                    padding: "12px 20px", borderRadius: "14px", fontSize: "13px",
                    fontWeight: 600, cursor: "pointer", border: "1px solid #EAE7E2",
                    background: "#FFFFFF", color: "#8A8580", transition: "all 0.15s",
                  }}
                >
                  ← Назад
                </button>
              )}
              <button
                onClick={handleTourNext}
                style={{
                  flex: 1, padding: "14px", borderRadius: "14px", fontSize: "14px",
                  fontWeight: 700, cursor: "pointer", border: "none",
                  background: p.color, color: "#FFFFFF",
                  boxShadow: `0 4px 14px ${p.color}40`,
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "6px",
                  transition: "all 0.15s",
                }}
              >
                {tourStep < TOUR_STEPS.length - 1 ? (
                  <>Продолжить <ChevronRight size={15} /></>
                ) : (
                  <>Всё понятно! <Check size={15} /></>
                )}
              </button>
            </div>
          </motion.div>
        )}

        {/* ── Step 3: Done ── */}
        {step === 3 && (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
            style={{ textAlign: "center" }}
          >
            <div style={{ marginBottom: "20px" }}>
              <LotusLogo size={90} animated={false} />
            </div>
            <h2 style={{ fontSize: "24px", fontWeight: 800, color: "#2D2A26", marginBottom: "8px" }}>
              {p.name} готов помочь!
            </h2>
            <p style={{ fontSize: "14px", color: "#8A8580", marginBottom: "32px", maxWidth: "300px", margin: "0 auto 32px" }}>
              Всё настроено. Добавь API-ключ в настройках, чтобы ИИ отвечал.
            </p>
            <button
              onClick={handleFinish}
              style={{
                padding: "15px 40px", borderRadius: "16px", fontSize: "15px",
                fontWeight: 700, cursor: "pointer", border: "none",
                background: `linear-gradient(135deg, ${p.color}, ${p.color})`,
                color: "#FFFFFF", boxShadow: `0 6px 22px ${p.color}40`,
                transition: "transform 0.15s, box-shadow 0.15s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.transform = "translateY(-2px)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; }}
            >
              Открыть Lotus
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
