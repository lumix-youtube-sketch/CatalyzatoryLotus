import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Users, Plus, LogIn, X, Copy, ChevronRight, GraduationCap, Baby } from "lucide-react";
import { useStore } from "@/stores/store";
import type { GroupRole } from "@/types";

export default function GroupsPage() {
  const { userGroups, refreshGroups, createNewGroup, joinGroup } = useStore();
  const navigate = useNavigate();
  const [showCreate, setShowCreate] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupDesc, setNewGroupDesc] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [joinRole, setJoinRole] = useState<GroupRole>("student");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        await refreshGroups();
      } catch (err) {
        console.error("GroupsPage: failed to load groups", err);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const handleCreate = async () => {
    if (!newGroupName.trim()) return;
    setLoading(true);
    setError("");
    try {
      await createNewGroup(newGroupName.trim(), newGroupDesc.trim());
      setShowCreate(false);
      setNewGroupName("");
      setNewGroupDesc("");
    } catch (err: any) {
      setError(err.message || "Ошибка создания группы");
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async () => {
    if (!joinCode.trim()) return;
    setLoading(true);
    setError("");
    try {
      await joinGroup(joinCode.trim().toUpperCase(), joinRole);
      setShowJoin(false);
      setJoinCode("");
    } catch (err: any) {
      setError(err.message || "Ошибка вступления");
    } finally {
      setLoading(false);
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(code);
    setTimeout(() => setCopied(null), 2000);
  };

  const roleColors: Record<GroupRole, string> = {
    teacher: "#4D96FF",
    student: "#6BCB77",
    parent: "#FFD93D",
  };

  const roleLabels: Record<GroupRole, string> = {
    teacher: "Учитель",
    student: "Ученик",
    parent: "Родитель",
  };

  return (
    <div style={{ padding: 24, maxWidth: 600, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: "#2D2A26", marginBottom: 4 }}>Мои группы</h1>
        <p style={{ fontSize: 13, color: "#8A8580" }}>
          Создавайте группы для учеников или присоединяйтесь к существующим
        </p>
      </div>

      {/* Action buttons */}
      <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => { setShowCreate(true); setError(""); }}
          style={{
            flex: 1,
            padding: "14px 20px",
            borderRadius: 14,
            border: "none",
            background: "linear-gradient(135deg, #7DC98F, #6BCB77)",
            color: "#fff",
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <Plus size={18} /> Создать группу
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => { setShowJoin(true); setError(""); }}
          style={{
            flex: 1,
            padding: "14px 20px",
            borderRadius: 14,
            border: "1px solid #EAE7E2",
            background: "#fff",
            color: "#2D2A26",
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <LogIn size={18} /> Вступить по коду
        </motion.button>
      </div>

      {/* Error message */}
      {error && (
        <div style={{
          padding: "12px 16px",
          background: "#FFF0F0",
          borderRadius: 12,
          color: "#FF6B6B",
          fontSize: 13,
          marginBottom: 16,
        }}>
          {error}
        </div>
      )}

      {/* Groups list */}
      {userGroups.length === 0 ? (
        <div style={{
          textAlign: "center",
          padding: 40,
          background: "#FAF9F7",
          borderRadius: 20,
          border: "2px dashed #EAE7E2",
        }}>
          <Users size={48} color="#B0ADA8" style={{ marginBottom: 12 }} />
          <p style={{ color: "#8A8580", fontSize: 14 }}>У вас пока нет групп</p>
          <p style={{ color: "#B0ADA8", fontSize: 12, marginTop: 4 }}>
            Создайте группу или вступите по коду приглашения
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {userGroups.map((group) => (
            <motion.div
              key={group.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                background: "#fff",
                borderRadius: 16,
                padding: 16,
                border: "1px solid #EAE7E2",
                cursor: "pointer",
              }}
              onClick={() => navigate(`/groups/${group.id}`)}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: 12,
                  background: `${roleColors[group.role]}20`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}>
                  {group.role === "teacher" ? (
                    <GraduationCap size={24} color={roleColors[group.role]} />
                  ) : (
                    <Baby size={24} color={roleColors[group.role]} />
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <h3 style={{ fontSize: 15, fontWeight: 700, color: "#2D2A26" }}>{group.name}</h3>
                    <span style={{
                      fontSize: 10,
                      padding: "2px 8px",
                      borderRadius: 20,
                      background: `${roleColors[group.role]}20`,
                      color: roleColors[group.role],
                      fontWeight: 600,
                    }}>
                      {roleLabels[group.role]}
                    </span>
                  </div>
                  {group.description && (
                    <p style={{ fontSize: 12, color: "#8A8580", marginTop: 2 }}>{group.description}</p>
                  )}
                </div>
                <ChevronRight size={20} color="#B0ADA8" />
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCreate(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 100,
              padding: 20,
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "#fff",
                borderRadius: 20,
                padding: 24,
                width: "100%",
                maxWidth: 400,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: "#2D2A26" }}>Создать группу</h2>
                <button onClick={() => setShowCreate(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                  <X size={20} color="#8A8580" />
                </button>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, color: "#8A8580", marginBottom: 6, display: "block" }}>Название группы</label>
                <input
                  type="text"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="Математика 7 класс"
                  style={{
                    width: "100%",
                    padding: "12px 14px",
                    borderRadius: 12,
                    border: "1px solid #EAE7E2",
                    fontSize: 14,
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 12, color: "#8A8580", marginBottom: 6, display: "block" }}>Описание (необязательно)</label>
                <input
                  type="text"
                  value={newGroupDesc}
                  onChange={(e) => setNewGroupDesc(e.target.value)}
                  placeholder="Группа для учеников 7А класса"
                  style={{
                    width: "100%",
                    padding: "12px 14px",
                    borderRadius: 12,
                    border: "1px solid #EAE7E2",
                    fontSize: 14,
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handleCreate}
                disabled={loading || !newGroupName.trim()}
                style={{
                  width: "100%",
                  padding: "14px",
                  borderRadius: 12,
                  border: "none",
                  background: loading || !newGroupName.trim() ? "#B0ADA8" : "linear-gradient(135deg, #7DC98F, #6BCB77)",
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: loading ? "default" : "pointer",
                }}
              >
                {loading ? "Создание..." : "Создать группу"}
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Join modal */}
      <AnimatePresence>
        {showJoin && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowJoin(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 100,
              padding: 20,
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                background: "#fff",
                borderRadius: 20,
                padding: 24,
                width: "100%",
                maxWidth: 400,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: "#2D2A26" }}>Вступить в группу</h2>
                <button onClick={() => setShowJoin(false)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                  <X size={20} color="#8A8580" />
                </button>
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, color: "#8A8580", marginBottom: 6, display: "block" }}>Код приглашения</label>
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="ABC123"
                  maxLength={6}
                  style={{
                    width: "100%",
                    padding: "12px 14px",
                    borderRadius: 12,
                    border: "1px solid #EAE7E2",
                    fontSize: 18,
                    fontWeight: 700,
                    letterSpacing: 4,
                    textAlign: "center",
                    outline: "none",
                    boxSizing: "border-box",
                    textTransform: "uppercase",
                  }}
                />
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 12, color: "#8A8580", marginBottom: 8, display: "block" }}>Ваша роль</label>
                <div style={{ display: "flex", gap: 8 }}>
                  {(["student", "parent"] as const).map((role) => (
                    <motion.button
                      key={role}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setJoinRole(role)}
                      style={{
                        flex: 1,
                        padding: "12px",
                        borderRadius: 12,
                        border: joinRole === role ? `2px solid ${roleColors[role]}` : "2px solid #EAE7E2",
                        background: joinRole === role ? `${roleColors[role]}10` : "#fff",
                        color: joinRole === role ? roleColors[role] : "#8A8580",
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {role === "student" ? "Ученик" : "Родитель"}
                    </motion.button>
                  ))}
                </div>
              </div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handleJoin}
                disabled={loading || joinCode.length < 6}
                style={{
                  width: "100%",
                  padding: "14px",
                  borderRadius: 12,
                  border: "none",
                  background: loading || joinCode.length < 6 ? "#B0ADA8" : "linear-gradient(135deg, #4D96FF, #3B7BD9)",
                  color: "#fff",
                  fontSize: 14,
                  fontWeight: 600,
                  cursor: loading ? "default" : "pointer",
                }}
              >
                {loading ? "Вступление..." : "Вступить"}
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
