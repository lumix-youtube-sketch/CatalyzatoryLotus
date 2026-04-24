import { useState } from "react";
import { motion } from "framer-motion";
import { LotusLogo } from "@/assets/LotusLogo";
import { Eye, EyeOff, ArrowRight } from "lucide-react";

interface AuthPageProps {
  onLogin: (email: string, name: string) => void;
}

export default function AuthPage({ onLogin }: AuthPageProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const getUsers = () => JSON.parse(localStorage.getItem("lotus-users") || "{}");
  const saveUsers = (users: any) => localStorage.setItem("lotus-users", JSON.stringify(users));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) { setError("Введите email"); return; }
    if (!password.trim()) { setError("Введите пароль"); return; }
    if (mode === "register" && !name.trim()) { setError("Введите имя"); return; }
    if (mode === "register" && password.length < 4) { setError("Пароль минимум 4 символа"); return; }

    setLoading(true);

    setTimeout(() => {
      const users = getUsers();
      const emailKey = email.toLowerCase().trim();

      if (mode === "login") {
        if (!users[emailKey]) {
          setError("Аккаунт не найден. Зарегистрируйтесь.");
          setLoading(false);
          return;
        }
        if (users[emailKey].password !== password) {
          setError("Неверный пароль");
          setLoading(false);
          return;
        }
        // Save last login
        users[emailKey].lastLogin = new Date().toISOString();
        saveUsers(users);
        localStorage.setItem("lotus-current-user", emailKey);
        onLogin(emailKey, users[emailKey].name);
      } else {
        if (users[emailKey]) {
          setError("Этот email уже зарегистрирован");
          setLoading(false);
          return;
        }
        users[emailKey] = {
          name: name.trim(),
          email: emailKey,
          password,
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString(),
          hasOnboarded: false,
          hasCompletedSetup: false,
          data: {
            tasks: [],
            categories: [
              { id: "c1", name: "Работа", color: "#4D96FF" },
              { id: "c2", name: "Учёба", color: "#C4B5E0" },
              { id: "c3", name: "Личное", color: "#6BCB77" },
              { id: "c4", name: "Здоровье", color: "#FFD93D" },
            ],
            habits: [],
            habitLogs: [],
            graphEntries: [],
            graphEdges: [],
            aiMessages: [
              { id: Math.random().toString(36).slice(2, 11), role: "ai" as const, content: "Привет! Я Лёви, твой проводник к продуктивности. Давай настроим приложение!", createdAt: new Date().toISOString() },
            ],
            aiChatHistories: {
              levi: [
                { id: Math.random().toString(36).slice(2, 11), role: "ai" as const, content: "Привет! Я Лёви, твой проводник к продуктивности. Давай настроим приложение!", createdAt: new Date().toISOString() },
              ],
              alfred: [
                { id: Math.random().toString(36).slice(2, 11), role: "ai" as const, content: "Добрый день. Я Альфред. Чем могу быть полезен?", createdAt: new Date().toISOString() },
              ],
              woody: [
                { id: Math.random().toString(36).slice(2, 11), role: "ai" as const, content: "О, новенький. Ну что, расскажи чем занимаешься.", createdAt: new Date().toISOString() },
              ],
            },
            aiPersonality: "levi",
            aiTone: "medium",
            userGender: "other",
            stats: [],
            dashboardLayout: null,
            hasCompletedSetup: false,
          },
        };
        saveUsers(users);
        localStorage.setItem("lotus-current-user", emailKey);
        onLogin(emailKey, name.trim());
      }
      setLoading(false);
    }, 600);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(160deg, #FAF9F7 0%, #F4F1ED 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
    }}>
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        style={{ width: "100%", maxWidth: "400px" }}
      >
        {/* Logo */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: "32px" }}>
          <div style={{ marginBottom: "12px" }}>
            <LotusLogo size={72} animated={false} />
          </div>
          <h1 style={{ fontFamily: "Manrope, sans-serif", fontWeight: 800, fontSize: "1.8rem", color: "#2D2A26", letterSpacing: "-0.02em" }}>
            Lotus
          </h1>
          <p style={{ fontFamily: "Manrope, sans-serif", fontSize: "0.85rem", color: "#8A8580", marginTop: "4px" }}>
            {mode === "login" ? "Войдите в аккаунт" : "Создайте аккаунт"}
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: "#FFFFFF",
          borderRadius: "24px",
          border: "1px solid #EAE7E2",
          padding: "28px",
          boxShadow: "0 4px 20px rgba(45,42,38,0.06)",
        }}>
          <form onSubmit={handleSubmit}>
            {mode === "register" && (
              <div style={{ marginBottom: "16px" }}>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#2D2A26", marginBottom: "6px" }}>
                  Имя
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Как тебя зовут?"
                  style={{
                    width: "100%", padding: "12px 14px",
                    background: "#F4F1ED", border: "1px solid #EAE7E2",
                    borderRadius: "14px", fontSize: "14px", color: "#2D2A26",
                    outline: "none", fontFamily: "Manrope, sans-serif",
                    boxSizing: "border-box",
                    transition: "border-color 0.15s",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#7DC98F")}
                  onBlur={(e) => (e.target.style.borderColor = "#EAE7E2")}
                />
              </div>
            )}

            <div style={{ marginBottom: "14px" }}>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#2D2A26", marginBottom: "6px" }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@mail.ru"
                style={{
                  width: "100%", padding: "12px 14px",
                  background: "#F4F1ED", border: "1px solid #EAE7E2",
                  borderRadius: "14px", fontSize: "14px", color: "#2D2A26",
                  outline: "none", fontFamily: "Manrope, sans-serif",
                  boxSizing: "border-box",
                  transition: "border-color 0.15s",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#7DC98F")}
                onBlur={(e) => (e.target.style.borderColor = "#EAE7E2")}
              />
            </div>

            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#2D2A26", marginBottom: "6px" }}>
                Пароль
              </label>
              <div style={{ position: "relative" }}>
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === "register" ? "Минимум 4 символа" : "Введите пароль"}
                  style={{
                    width: "100%", padding: "12px 44px 12px 14px",
                    background: "#F4F1ED", border: "1px solid #EAE7E2",
                    borderRadius: "14px", fontSize: "14px", color: "#2D2A26",
                    outline: "none", fontFamily: "Manrope, sans-serif",
                    boxSizing: "border-box",
                    transition: "border-color 0.15s",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#7DC98F")}
                  onBlur={(e) => (e.target.style.borderColor = "#EAE7E2")}
                />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  style={{
                    position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)",
                    background: "none", border: "none", cursor: "pointer", color: "#8A8580", padding: "4px",
                  }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div style={{
                padding: "10px 14px", borderRadius: "12px", background: "rgba(255,107,107,0.08)",
                border: "1px solid rgba(255,107,107,0.2)", marginBottom: "16px",
                fontSize: "12px", color: "#E85A5A", textAlign: "center",
              }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%", padding: "14px",
                background: loading ? "#B0ADA8" : "linear-gradient(135deg, #7DC98F, #6BCB77)",
                border: "none", borderRadius: "14px",
                fontSize: "15px", fontWeight: 700, color: "#FFFFFF",
                cursor: loading ? "not-allowed" : "pointer",
                fontFamily: "Manrope, sans-serif",
                boxShadow: "0 4px 14px rgba(107,203,119,0.3)",
                transition: "all 0.15s",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
              }}
              onMouseEnter={(e) => { if (!loading) (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = "translateY(0)"; }}
            >
              {loading ? "Секунду..." : mode === "login" ? "Войти" : "Создать аккаунт"}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          {/* Switch mode */}
          <div style={{ textAlign: "center", marginTop: "18px" }}>
            <button
              onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
              style={{
                background: "none", border: "none", cursor: "pointer",
                fontSize: "13px", color: "#8A8580", fontFamily: "Manrope, sans-serif",
                textDecoration: "underline", textUnderlineOffset: "3px",
              }}
            >
              {mode === "login" ? "Нет аккаунта? Зарегистрируйтесь" : "Уже есть аккаунт? Войдите"}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
