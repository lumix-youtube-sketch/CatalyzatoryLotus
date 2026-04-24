import { create } from "zustand";
import type { Task, Category, Habit, HabitLog, GraphEntry, GraphEdge, AIMessage, AIPersonality, AITone, DailyStats, UserGender, GroupWithRole, GroupRole } from "@/types";
import { supabase, createGroup, joinGroupByCode, getUserGroups, sendParentRequest as supabaseSendRequest, getPendingParentRequests, respondToParentRequest as supabaseRespond, getLinkedChildren, syncLotusData, unlinkTelegram, checkTelegramLink, type TelegramStatus } from "@/lib/supabase";

const genId = () => Math.random().toString(36).slice(2, 11);
const today = () => new Date().toISOString().split("T")[0];
const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString().split("T")[0];

const genStats = () =>
  Array.from({ length: 60 }, (_, i) => {
    const total = Math.floor(Math.random() * 8) + 1;
    return {
      date: daysAgo(59 - i),
      totalTasks: total,
      completedTasks: Math.floor(total * (0.3 + Math.random() * 0.7)),
    };
  });

type LotusStore = {
  currentUser: string | null;
  tasks: Task[]; categories: Category[];
  addTask: (task: Omit<Task, "id" | "createdAt" | "order" | "status">) => void;
  addCategory: (c: Omit<Category, "id">) => void;
  toggleTask: (id: string) => void; deleteTask: (id: string) => void;
  updateTask: (id: string, data: Partial<Task>) => void;
  reorderTasks: (tasks: Task[]) => void;
  habits: Habit[]; habitLogs: HabitLog[];
  addHabit: (h: Omit<Habit, "id" | "createdAt">) => void;
  toggleHabitLog: (habitId: string, date: string) => void;
  deleteHabit: (id: string) => void;
  graphEntries: GraphEntry[]; graphEdges: GraphEdge[];
  addGraphEntry: (e: Omit<GraphEntry, "id">) => void;
  updateGraphEntry: (id: string, data: Partial<GraphEntry>) => void;
  deleteGraphEntry: (id: string) => void;
  addGraphEdge: (fromId: string, toId: string) => void;
  deleteGraphEdge: (id: string) => void;
  aiMessages: AIMessage[];
  aiChatHistories: Record<AIPersonality, AIMessage[]>;
  addAIMessage: (role: "ai" | "user", content: string) => void;
  clearAIMessages: () => void;
  switchPersonality: (personality: AIPersonality) => void;
  aiPersonality: AIPersonality; aiTone: AITone; userGender: UserGender;
  setAIConfig: (personality: AIPersonality, tone: AITone, gender?: UserGender) => void;
  hasOnboarded: boolean; setOnboarded: () => void;
  hasCompletedSetup: boolean; setHasCompletedSetup: (v: boolean) => void;
  stats: DailyStats[]; addStats: (stat: DailyStats) => void;
  aiOpen: boolean; toggleAI: () => void;
  dashboardLayout: { i: string; x: number; y: number; w: number; h: number; minW: number; minH: number }[];
  setDashboardLayout: (layout: any) => void;
  resetDashboardLayout: () => void;
  hasSeenOnboarding: boolean; setHasSeenOnboarding: (v: boolean) => void;
  loadUserData: (email: string | null) => void;
  _save: () => void;
  // Groups
  userGroups: GroupWithRole[];
  currentGroupId: string | null;
  currentView: "personal" | "groups";
  setCurrentView: (view: "personal" | "groups") => void;
  setCurrentGroup: (groupId: string | null) => void;
  createNewGroup: (name: string, description: string) => Promise<GroupWithRole>;
  joinGroup: (code: string, role: GroupRole) => Promise<void>;
  refreshGroups: () => Promise<void>;
  // Parent-child
  pendingParentRequests: any[];
  linkedChildren: string[];
  loadPendingParentRequests: () => Promise<void>;
  loadLinkedChildren: () => Promise<void>;
  sendParentRequest: (childEmail: string) => Promise<void>;
  respondToParentRequest: (requestId: string, accept: boolean) => Promise<void>;
  // Telegram
  telegramStatus: TelegramStatus;
  setTelegramStatus: (status: TelegramStatus) => void;
  checkTelegramLink: () => Promise<void>;
  syncToSupabase: () => Promise<void>;
  unlinkTelegram: () => Promise<void>;
};

const defaultDashboardLayout = [
  { i: "ring",       x: 0, y: 0, w: 4, h: 5, minW: 3, minH: 4 },
  { i: "weekchart",  x: 4, y: 0, w: 5, h: 5, minW: 3, minH: 4 },
  { i: "donut",      x: 9, y: 0, w: 3, h: 5, minW: 2, minH: 4 },
  { i: "trend",      x: 0, y: 5, w: 4, h: 5, minW: 3, minH: 3 },
  { i: "tasks",      x: 4, y: 5, w: 3, h: 5, minW: 2, minH: 4 },
  { i: "habits",     x: 7, y: 5, w: 3, h: 5, minW: 3, minH: 4 },
  { i: "stats",      x: 0, y: 10, w: 4, h: 6, minW: 3, minH: 4 },
  { i: "priority",   x: 4, y: 10, w: 4, h: 6, minW: 3, minH: 4 },
  { i: "graph",      x: 8, y: 10, w: 4, h: 6, minW: 3, minH: 4 },
];

export const useStore = create<LotusStore>()((set, get) => ({
  currentUser: null,
  tasks: [], categories: [],
  habits: [], habitLogs: [],
  graphEntries: [], graphEdges: [],
  aiMessages: [],
  aiChatHistories: { levi: [], alfred: [], woody: [] },
  aiPersonality: "levi" as AIPersonality,
  aiTone: "medium" as AITone,
  userGender: "other" as UserGender,
  stats: [],
  dashboardLayout: defaultDashboardLayout,
  hasOnboarded: true,
  hasSeenOnboarding: false,
  aiOpen: false,
  hasCompletedSetup: false,
  userGroups: [],
  currentGroupId: null,
  currentView: "personal",
  pendingParentRequests: [],
  linkedChildren: [],
  telegramStatus: { linked: false },

  loadUserData: (email) => {
    console.log("[Store] loadUserData called with:", email);
    if (!email) {
      console.log("[Store] No email, loading defaults");
      set({
        currentUser: null, tasks: [], categories: [], habits: [],
        habitLogs: [], graphEntries: [], graphEdges: [],
        aiMessages: [], aiChatHistories: { levi: [], alfred: [], woody: [] },
        aiPersonality: "levi", aiTone: "medium", userGender: "other" as UserGender,
        stats: genStats(), dashboardLayout: defaultDashboardLayout,
        hasOnboarded: true, hasCompletedSetup: false,
        userGroups: [], currentGroupId: null, currentView: "personal",
        pendingParentRequests: [], linkedChildren: [],
        telegramStatus: { linked: false },
      });
      return;
    }
    const users = JSON.parse(localStorage.getItem("lotus-users") || "{}");
    const user = users[email];
    console.log("[Store] User found:", !!user);
    if (user?.data) {
      const d = user.data;
      set({
        currentUser: email,
        tasks: d.tasks || [],
        categories: d.categories || [],
        habits: d.habits || [],
        habitLogs: d.habitLogs || [],
        graphEntries: d.graphEntries || [],
        graphEdges: d.graphEdges || [],
        aiMessages: (d.aiChatHistories?.[d.aiPersonality || "levi"]?.length)
          ? d.aiChatHistories[d.aiPersonality || "levi"] : [],
        aiChatHistories: d.aiChatHistories || { levi: [], alfred: [], woody: [] },
        aiPersonality: d.aiPersonality || "levi",
        aiTone: d.aiTone || "medium",
        userGender: d.userGender || "other",
        stats: d.stats || [],
        dashboardLayout: d.dashboardLayout || defaultDashboardLayout,
        hasOnboarded: user.hasOnboarded ?? true,
        hasCompletedSetup: d.hasCompletedSetup ?? false,
        userGroups: d.userGroups || [],
        currentGroupId: d.currentGroupId || null,
        currentView: d.currentView || "personal",
        pendingParentRequests: [],
        linkedChildren: [],
        telegramStatus: { linked: false },
      });
    } else {
      set({
        currentUser: email, tasks: [], categories: [
          { id: "c1", name: "Работа", color: "#4D96FF" },
          { id: "c2", name: "Учёба", color: "#C4B5E0" },
          { id: "c3", name: "Личное", color: "#6BCB77" },
          { id: "c4", name: "Здоровье", color: "#FFD93D" },
        ], habits: [], habitLogs: [], graphEntries: [], graphEdges: [],
        aiMessages: [], aiChatHistories: { levi: [], alfred: [], woody: [] },
        aiPersonality: "levi", aiTone: "medium", userGender: "other" as UserGender,
        stats: [], dashboardLayout: defaultDashboardLayout,
        hasOnboarded: false, hasCompletedSetup: false,
        userGroups: [], currentGroupId: null, currentView: "personal",
        pendingParentRequests: [], linkedChildren: [],
        telegramStatus: { linked: false },
      });
    }
  },

  _save: () => {
    const { currentUser, ...data } = get();
    if (!currentUser) return;
    const users = JSON.parse(localStorage.getItem("lotus-users") || "{}");
    if (!users[currentUser]) return;
    users[currentUser].data = {
      tasks: data.tasks, categories: data.categories,
      habits: data.habits, habitLogs: data.habitLogs,
      graphEntries: data.graphEntries, graphEdges: data.graphEdges,
      aiMessages: data.aiMessages, aiChatHistories: data.aiChatHistories,
      aiPersonality: data.aiPersonality, aiTone: data.aiTone, userGender: data.userGender,
      stats: data.stats, dashboardLayout: data.dashboardLayout,
      hasCompletedSetup: data.hasCompletedSetup ?? false,
      userGroups: data.userGroups || [],
      currentGroupId: data.currentGroupId || null,
      currentView: data.currentView || "personal",
    };
    users[currentUser].hasOnboarded = data.hasOnboarded;
    localStorage.setItem("lotus-users", JSON.stringify(users));
  },

  addTask: (task) => {
    set((s) => ({ tasks: [...s.tasks, { ...task, id: genId(), status: "todo" as const, createdAt: new Date().toISOString(), order: s.tasks.length }] }));
    get()._save();
  },
  toggleTask: (id) => {
    set((s) => ({ tasks: s.tasks.map((t) => t.id === id ? { ...t, status: t.status === "done" ? "todo" as const : "done" as const, completedAt: t.status === "done" ? undefined : new Date().toISOString() } : t) }));
    get()._save();
  },
  addCategory: (c) => { set((s) => ({ categories: [...s.categories, { ...c, id: genId() }] })); get()._save(); },
  deleteTask: (id) => { set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })); get()._save(); },
  updateTask: (id, data) => { set((s) => ({ tasks: s.tasks.map((t) => t.id === id ? { ...t, ...data } : t) })); get()._save(); },
  reorderTasks: (tasks) => { set({ tasks: tasks.map((t, i) => ({ ...t, order: i })) }); get()._save(); },

  addHabit: (h) => { set((s) => ({ habits: [...s.habits, { ...h, id: genId(), createdAt: new Date().toISOString() }] })); get()._save(); },
  toggleHabitLog: (habitId, date) => {
    set((s) => {
      const exists = s.habitLogs.find((l) => l.habitId === habitId && l.date === date);
      return { habitLogs: exists ? s.habitLogs.filter((l) => !(l.habitId === habitId && l.date === date)) : [...s.habitLogs, { id: genId(), habitId, date, done: true }] };
    });
    get()._save();
  },
  deleteHabit: (id) => { set((s) => ({ habits: s.habits.filter((h) => h.id !== id) })); get()._save(); },

  addGraphEntry: (e) => { set((s) => ({ graphEntries: [...s.graphEntries, { ...e, id: genId() }] })); get()._save(); },
  updateGraphEntry: (id, data) => { set((s) => ({ graphEntries: s.graphEntries.map((e) => e.id === id ? { ...e, ...data } : e) })); get()._save(); },
  deleteGraphEntry: (id) => { set((s) => ({ graphEntries: s.graphEntries.filter((e) => e.id !== id), graphEdges: s.graphEdges.filter((e) => e.fromId !== id && e.toId !== id) })); get()._save(); },
  addGraphEdge: (fromId, toId) => { set((s) => ({ graphEdges: [...s.graphEdges, { id: genId(), fromId, toId }] })); get()._save(); },
  deleteGraphEdge: (id) => { set((s) => ({ graphEdges: s.graphEdges.filter((e) => e.id !== id) })); get()._save(); },

  addAIMessage: (role, content) => {
    set((s) => ({ aiMessages: [...s.aiMessages, { id: genId(), role, content, createdAt: new Date().toISOString() }] }));
    get()._save();
  },
  clearAIMessages: () => { set({ aiMessages: [] }); get()._save(); },
  switchPersonality: (personality) => {
    const current = get();
    if (current.aiPersonality === personality) return;
    const newHistories = { ...current.aiChatHistories, [current.aiPersonality]: [...current.aiMessages] };
    const existingChat = newHistories[personality] || [];
    set({ aiChatHistories: newHistories, aiPersonality: personality, aiMessages: [...existingChat] });
    get()._save();
  },

  setAIConfig: (personality, tone, gender) => { set({ aiPersonality: personality, aiTone: tone, userGender: gender || "other" }); get()._save(); },

  setOnboarded: () => { set({ hasOnboarded: true }); get()._save(); },
  setHasCompletedSetup: (v) => { set({ hasCompletedSetup: v }); get()._save(); },
  addStats: (stat) => { set((s) => ({ stats: [...s.stats.filter((st) => st.date !== stat.date), stat] })); get()._save(); },
  toggleAI: () => set((s) => ({ aiOpen: !s.aiOpen })),
  setDashboardLayout: (layout) => { set({ dashboardLayout: layout }); get()._save(); },
  resetDashboardLayout: () => { set((s) => ({ dashboardLayout: defaultDashboardLayout })); get()._save(); },
  setHasSeenOnboarding: (v) => set({ hasSeenOnboarding: v }),

  // Groups
  setCurrentView: (view) => set({ currentView: view }),
  setCurrentGroup: (groupId) => set({ currentGroupId: groupId }),

  createNewGroup: async (name, description) => {
    const { currentUser } = get();
    if (!currentUser) throw new Error("Не авторизован");
    const group = await createGroup(name, description, currentUser);
    await get().refreshGroups();
    return { ...group, role: "teacher" as GroupRole };
  },

  joinGroup: async (code, role) => {
    const { currentUser } = get();
    if (!currentUser) throw new Error("Не авторизован");
    await joinGroupByCode(code, currentUser, role as "student" | "parent");
    await get().refreshGroups();
  },

  refreshGroups: async () => {
    const { currentUser } = get();
    if (!currentUser) return;
    try {
      const groups = await getUserGroups(currentUser);
      set({ userGroups: groups.map((g: any) => ({ id: g.group.id, name: g.group.name, description: g.group.description, inviteCode: g.group.invite_code, createdBy: g.group.created_by, createdAt: g.group.created_at, role: g.role })) });
    } catch (err) { console.error("Failed to load groups:", err); }
  },

  // Parent-child
  loadPendingParentRequests: async () => {
    const { currentUser } = get();
    if (!currentUser) return;
    try {
      const requests = await getPendingParentRequests(currentUser);
      set({ pendingParentRequests: requests });
    } catch (err) { console.error("Failed to load parent requests:", err); }
  },

  loadLinkedChildren: async () => {
    const { currentUser } = get();
    if (!currentUser) return;
    try {
      const linked = await getLinkedChildren(currentUser);
      set({ linkedChildren: linked.map((l: any) => l.child_id) });
    } catch (err) { console.error("Failed to load linked children:", err); }
  },

  sendParentRequest: async (childEmail) => {
    const { currentUser } = get();
    if (!currentUser) throw new Error("Не авторизован");
    await supabaseSendRequest(currentUser, childEmail);
  },

  respondToParentRequest: async (requestId, accept) => {
    await supabaseRespond(requestId, accept);
    await get().loadPendingParentRequests();
    await get().loadLinkedChildren();
  },

  // Telegram
  setTelegramStatus: (status) => set({ telegramStatus: status }),

  checkTelegramLink: async () => {
    const { currentUser } = get();
    if (!currentUser) return;
    try {
      const status = await checkTelegramLink(currentUser);
      set({ telegramStatus: status });
    } catch (err) { console.error("[Store] checkTelegramLink error:", err); }
  },

  syncToSupabase: async () => {
    const { currentUser, tasks, categories, habits, habitLogs, graphEntries, graphEdges, aiPersonality, aiTone, userGender, stats } = get();
    if (!currentUser) return;
    try {
      await syncLotusData(currentUser, { tasks, categories, habits, habitLogs, graphEntries, graphEdges, aiPersonality, aiTone, userGender, stats });
      console.log("[Store] Synced to Supabase");
    } catch (err) { console.error("[Store] syncToSupabase error:", err); }
  },

  unlinkTelegram: async () => {
    const { currentUser, telegramStatus } = get();
    if (!currentUser || !telegramStatus.chat_id) return;
    try {
      await unlinkTelegram(telegramStatus.chat_id);
      set({ telegramStatus: { linked: false } });
    } catch (err) { console.error("[Store] unlinkTelegram error:", err); }
  },
}));

export const useTodayTasks = () => {
  const { tasks } = useStore();
  const todayDate = today();
  return tasks.filter((t) => t.deadline === todayDate || (!t.deadline && t.status === "todo"));
};

export const useStreaks = (habitId: string) => {
  const { habitLogs } = useStore();
  const logs = habitLogs.filter((l) => l.habitId === habitId).sort((a, b) => b.date.localeCompare(a.date));
  let current = 0;
  for (const log of logs) {
    if (log.date === today() && log.done) { current++; }
    else if (log.date !== today()) break;
    else if (current === 0 && log.date === today()) continue;
    else break;
  }
  return current;
};