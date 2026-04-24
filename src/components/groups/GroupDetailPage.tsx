import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Users, Copy, UserMinus } from "lucide-react";
import { useStore } from "@/stores/store";
import { getGroupMembers, removeGroupMember, leaveGroup } from "@/lib/supabase";
import type { GroupRole } from "@/types";

export default function GroupDetailPage() {
  const { userGroups, refreshGroups, currentUser } = useStore();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [members, setMembers] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);

  const group = userGroups.find(g => g.id === id);
  const myRole = group?.role;

  const loadMembers = async () => {
    if (!id) return;
    try {
      const data = await getGroupMembers(id);
      setMembers(data);
    } catch (err) {
      console.error("GroupDetailPage: failed to load members", err);
    }
  };

  useEffect(() => {
    if (id) {
      loadMembers();
    }
  }, [id]);

  if (!group) {
    return (
      <div style={{ padding: 24, textAlign: "center" }}>
        <p style={{ color: "#8A8580" }}>Группа не найдена</p>
      </div>
    );
  }

  const handleCopyCode = () => {
    navigator.clipboard.writeText(group.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!confirm("Удалить участника из группы?")) return;
    try {
      await removeGroupMember(memberId);
      loadMembers();
    } catch (err) {
      console.error("Failed to remove member:", err);
    }
  };

  const handleLeaveGroup = async () => {
    if (!confirm("Вы уверены, что хотите покинуть группу?")) return;
    try {
      await leaveGroup(group.id, currentUser!);
      await refreshGroups();
      navigate("/groups");
    } catch (err) {
      console.error("Failed to leave group:", err);
    }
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
        <button
          onClick={() => navigate("/groups")}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6,
            color: "#8A8580",
            fontSize: 13,
            marginBottom: 12,
            padding: 0,
          }}
        >
          <ArrowLeft size={16} /> Назад к группам
        </button>

        <h1 style={{ fontSize: 24, fontWeight: 800, color: "#2D2A26", marginBottom: 4 }}>{group.name}</h1>
        {group.description && (
          <p style={{ fontSize: 13, color: "#8A8580" }}>{group.description}</p>
        )}
      </div>

      {/* Invite code */}
      <div style={{
        background: "linear-gradient(135deg, #F8F6FF, #F0EDFF)",
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
        border: "1px solid #C4B5E0",
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <p style={{ fontSize: 11, color: "#9B8ABF", marginBottom: 2 }}>КОД ПРИГЛАШЕНИЯ</p>
            <p style={{ fontSize: 28, fontWeight: 800, color: "#7B68AE", letterSpacing: 4 }}>{group.inviteCode}</p>
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleCopyCode}
            style={{
              padding: "10px 16px",
              borderRadius: 10,
              border: "none",
              background: copied ? "#6BCB77" : "#fff",
              color: copied ? "#fff" : "#7B68AE",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <Copy size={14} />
            {copied ? "Скопировано!" : "Копировать"}
          </motion.button>
        </div>
      </div>

      {/* Role badge */}
      <div style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "6px 12px",
        borderRadius: 20,
        background: `${roleColors[myRole!]}20`,
        marginBottom: 20,
      }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: roleColors[myRole!] }} />
        <span style={{ fontSize: 12, fontWeight: 600, color: roleColors[myRole!] }}>
          Вы: {roleLabels[myRole!]}
        </span>
      </div>

      {/* Members section */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <Users size={18} color="#8A8580" />
          <h2 style={{ fontSize: 16, fontWeight: 700, color: "#2D2A26" }}>Участники ({members.length})</h2>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {members.map((member) => (
            <div
              key={member.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "12px 14px",
                background: "#fff",
                borderRadius: 12,
                border: "1px solid #EAE7E2",
              }}
            >
              <div style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: `${roleColors[member.role as GroupRole]}20`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 14,
                fontWeight: 700,
                color: roleColors[member.role as GroupRole],
              }}>
                {member.user_id.charAt(0).toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 14, fontWeight: 600, color: "#2D2A26" }}>
                  {member.user_id === currentUser ? "Вы" : member.user_id.split("@")[0].slice(0, 8)}
                </p>
                <p style={{ fontSize: 11, color: "#8A8580" }}>
                  {roleLabels[member.role as GroupRole]}
                </p>
              </div>
              {myRole === "teacher" && member.user_id !== currentUser && (
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleRemoveMember(member.id)}
                  style={{
                    padding: 8,
                    borderRadius: 8,
                    border: "none",
                    background: "#FFF0F0",
                    cursor: "pointer",
                  }}
                >
                  <UserMinus size={16} color="#FF6B6B" />
                </motion.button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate(`/groups/${id}/tasks`)}
          style={{
            padding: "14px",
            borderRadius: 12,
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
          📋 Задания группы
        </motion.button>

        {myRole === "teacher" && (
          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate(`/groups/${id}/tasks`)}
            style={{
              padding: "14px",
              borderRadius: 12,
              border: "1px solid #EAE7E2",
              background: "#fff",
              color: "#2D2A26",
              fontSize: 14,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            + Назначить задание ученику
          </motion.button>
        )}

        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={handleLeaveGroup}
          style={{
            padding: "14px",
            borderRadius: 12,
            border: "1px solid #FF6B6B",
            background: "#fff",
            color: "#FF6B6B",
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Покинуть группу
        </motion.button>
      </div>
    </div>
  );
}
