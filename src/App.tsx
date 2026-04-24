import { useState, useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Dashboard from "@/components/dashboard/Dashboard";
import TasksPage from "@/components/tasks/TasksPage";
import HabitsPage from "@/components/habits/HabitsPage";
import GraphPage from "@/components/graph/GraphPage";
import SettingsPage from "@/components/settings/SettingsPage";
import NavBar from "@/components/shared/NavBar";
import Onboarding from "@/components/shared/Onboarding";
import AuthPage from "@/components/auth/AuthPage";
import SetupWizard from "@/components/shared/SetupWizard";
import GroupsPage from "@/components/groups/GroupsPage";
import GroupDetailPage from "@/components/groups/GroupDetailPage";
import GroupTasksPage from "@/components/groups/GroupTasksPage";
import { SplashScreen } from "@/assets/LotusLogo";
import { useStore } from "@/stores/store";

function getCurrentUserEmail(): string | null {
  return localStorage.getItem("lotus-current-user");
}

function getUserOnboarded(email: string | null): boolean {
  if (!email) return true;
  try {
    const users = JSON.parse(localStorage.getItem("lotus-users") || "{}");
    return users[email]?.hasOnboarded ?? true;
  } catch { return true; }
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="h-full"><Dashboard /></motion.div>} />
        <Route path="/tasks" element={<motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="h-full"><TasksPage /></motion.div>} />
        <Route path="/habits" element={<motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="h-full"><HabitsPage /></motion.div>} />
        <Route path="/graph" element={<motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="h-full"><GraphPage /></motion.div>} />
        <Route path="/settings" element={<motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="h-full"><SettingsPage /></motion.div>} />
        <Route path="/groups" element={<motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="h-full"><GroupsPage /></motion.div>} />
        <Route path="/groups/:id" element={<motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="h-full"><GroupDetailPage /></motion.div>} />
        <Route path="/groups/:id/tasks" element={<motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="h-full"><GroupTasksPage /></motion.div>} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  const [splashDone, setSplashDone] = useState(false);
  const [currentUser, setCurrentUser] = useState<string | null>(null);

  const loadUserData = useStore((s) => s.loadUserData);
  const setOnboarded = useStore((s) => s.setOnboarded);
  const hasOnboarded = useStore((s) => s.hasOnboarded);
  const hasCompletedSetup = useStore((s) => s.hasCompletedSetup);
  const setHasCompletedSetup = useStore((s) => s.setHasCompletedSetup);

  useEffect(() => {
    const t = setTimeout(() => setSplashDone(true), 2800);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const email = getCurrentUserEmail();
    if (email) {
      console.log("[App] Loading user data for:", email);
      setCurrentUser(email);
      useStore.getState().loadUserData(email);
    }
  }, []);

  const handleLogin = (email: string, name: string) => {
    const uEmail = email.toLowerCase().trim();
    setCurrentUser(uEmail);
    loadUserData(uEmail);
  };

  const handleLogout = () => {
    localStorage.removeItem("lotus-current-user");
    setCurrentUser(null);
    loadUserData(null);
  };

  const handleOnboardingComplete = (personality: string, gender: "male" | "female" | "other") => {
    const email = getCurrentUserEmail();
    if (email) {
      const users = JSON.parse(localStorage.getItem("lotus-users") || "{}");
      if (users[email]) {
        users[email].hasOnboarded = true;
        if (users[email].data) {
          users[email].data.aiPersonality = personality;
          users[email].data.userGender = gender;
        }
        localStorage.setItem("lotus-users", JSON.stringify(users));
        // Reload data to sync Zustand store
        useStore.getState().loadUserData(email);
      }
    }
    setOnboarded();
  };

  const handleSetupComplete = () => {
    setHasCompletedSetup(true);
  };

  if (!splashDone) return <SplashScreen />;

  if (!currentUser) return <AuthPage onLogin={handleLogin} />;

  if (!hasOnboarded) {
    return <Onboarding onComplete={handleOnboardingComplete} onLogout={handleLogout} />;
  }

  if (!hasCompletedSetup) {
    return <SetupWizard onDone={handleSetupComplete} />;
  }

  return (
    <BrowserRouter>
      <div className="flex h-screen bg-[#FAF9F7] overflow-hidden">
        <NavBar onLogout={handleLogout} userName={currentUser} />
        <main className="flex-1 overflow-hidden">
          <AnimatedRoutes />
        </main>
      </div>
    </BrowserRouter>
  );
}
