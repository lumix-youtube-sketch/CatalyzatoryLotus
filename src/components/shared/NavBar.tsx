import { NavLink } from "react-router-dom";
import { LayoutDashboard, CheckSquare, Flame, GitBranch, Settings, LogOut, Users } from "lucide-react";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Дашборд" },
  { to: "/tasks", icon: CheckSquare, label: "Задачи" },
  { to: "/habits", icon: Flame, label: "Привычки" },
  { to: "/graph", icon: GitBranch, label: "Граф" },
  { to: "/groups", icon: Users, label: "Группы" },
  { to: "/settings", icon: Settings, label: "Настройки" },
];

interface NavBarProps {
  onLogout: () => void;
  userName: string;
}

export default function NavBar({ onLogout, userName }: NavBarProps) {
  const initials = userName ? userName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase() : "";

  return (
    <nav className="w-16 bg-white border-r border-[#EAE7E2] flex flex-col items-center py-4 gap-1.5 flex-shrink-0">
      {/* Lotus logo */}
      <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#7DC98F] via-[#C4B5E0] to-[#7AAFCA] flex items-center justify-center mb-3 flex-shrink-0 shadow-md"
        style={{ boxShadow: "0 3px 12px rgba(107,203,119,0.2)" }}>
        <svg width="22" height="22" viewBox="-11 -11 22 22">
          <ellipse cx="0" cy="-5" rx="4.5" ry="7" fill="white" opacity="0.95" transform="rotate(0)" />
          <ellipse cx="0" cy="-5" rx="4.5" ry="7" fill="white" opacity="0.75" transform="rotate(60)" />
          <ellipse cx="0" cy="-5" rx="4.5" ry="7" fill="white" opacity="0.75" transform="rotate(-60)" />
          <circle cx="0" cy="0" r="3.5" fill="#FFE8A0" />
        </svg>
      </div>

      {navItems.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/"}
          className={({ isActive }) =>
            `w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-150 group relative ${
              isActive
                ? "bg-[#7DC98F]/10 text-[#7DC98F]"
                : "text-[#8A8580] hover:bg-[#F4F1ED] hover:text-[#2D2A26]"
            }`
          }
        >
          <Icon size={19} strokeWidth={1.7} />
          <span className="absolute left-full ml-3 px-2.5 py-1.5 bg-[#2D2A26] text-white text-xs rounded-xl whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 shadow-md font-medium">
            {label}
          </span>
        </NavLink>
      ))}

      {/* Spacer */}
      <div className="flex-1" />

      {/* User avatar */}
      <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mb-1"
        style={{ background: "linear-gradient(135deg, #7DC98F, #6BCB77)", color: "#fff" }}
        title={userName}>
        {initials}
      </div>

      {/* Logout */}
      <button onClick={onLogout}
        className="w-10 h-10 rounded-xl flex items-center justify-center text-[#8A8580] hover:bg-[#FF6B6B]/10 hover:text-[#FF6B6B] transition-all duration-150 group relative"
        title="Выйти">
        <LogOut size={17} strokeWidth={1.7} />
        <span className="absolute left-full ml-3 px-2.5 py-1.5 bg-[#2D2A26] text-white text-xs rounded-xl whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 shadow-md">
          Выйти
        </span>
      </button>
    </nav>
  );
}