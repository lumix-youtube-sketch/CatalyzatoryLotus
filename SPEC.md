# SPEC.md — Prodaily v2

> Личный дневник производительности. Дуолинго в мире дисциплины.

---

## 1. Concept & Vision

**Prodaily** — desktop-компаньон, который удерживает пользователя через ИИ с характером. Не инструмент — собеседник. Три ассистента с уникальными визуальными аватарами реагируют на поведение пользователя, дают советы и анализируют паттерны продуктивности. Dashboard — это командный центр: всё重要ное на одном экране.

Визуал: **soft dark minimalism** — не светлый пастельный, а глубокий тёмный космос с мягкими акцентами. Как ночной ежедневник — уютный, но серьёзный.

---

## 2. Design Language

### Aesthetic
Dark productivity. Deep charcoal tones, not pure black. Плавные тени, мягкие градиенты на карточках. Каждый ИИ-ассистент имеет свой визуальный стиль аватара.

### Color Palette
| Role | Hex | Usage |
|---|---|---|
| Background | `#111214` | Main canvas |
| Surface | `#1C1E22` | Cards |
| Surface Alt | `#252830` | Inputs, sidebar |
| Border | `#2E3138` | Dividers |
| Text Primary | `#F0F0F0` | Headings |
| Text Secondary | `#8A8D94` | Captions, hints |
| Accent Green | `#6BCB77` | Done, success |
| Accent Red | `#FF6B6B` | Overdue, danger |
| Accent Blue | `#4D96FF` | Info, links |
| Accent Purple | `#C4B5E0` | AI elements |
| Accent Orange | `#FFD93D` | Warnings, streaks |

### AI Personalities — Avatars (SVG)

**Песик Лёви** — круглый милый персонаж, пастельно-бирюзовый, с большими глазами и маленькими ушками. Добрый, мягкий, тёплый. Анимация: плавное "дыхание", моргание глаз, покачивание.

**Альфред** — стилизованный силуэт в цилиндре и смокинге. Холодный синий оттенок. Строгий, геометричный. Анимация: медленное появление из тени, мигание искры на monocle.

**Вуди** — красный/оранжевый силуэт с рогами и хвостом. Дерзкий, заострённый. Анимация: пламя вокруг, подёргивание хвоста.

### Typography
- **Display**: `Manrope` 700/800 — заголовки
- **Body**: `Manrope` 400/500 — текст
- **Mono**: `JetBrains Mono` — цифры, статистика
- Scale: 11 / 13 / 15 / 18 / 24 / 32 / 48px

### Motion
- Card entrance: fade-up stagger 60ms, 300ms ease-out
- Hover lift: translateY -2px + shadow grow
- Charts animate on mount: 800ms ease-out
- AI messages: slide-up 200ms
- Progress rings: stroke-dashoffset animate 1s

---

## 3. Layout

### Window
- Default: 1280×820, resizable
- Min: 1024×700
- Custom title bar with traffic lights (macOS style) or Windows native

### Main Layout
```
┌─────────────────────────────────────────────────────────┐
│ Title Bar: Prodaily          [─] [□] [×]               │
├──────────┬──────────────────────────────────────────────┤
│          │                                              │
│  Nav     │   Dashboard (Main View)                     │
│  60px    │   — Super-rich, 6 sections                  │
│  (icons) │                                              │
│          │   Tasks / Habits / Stats / Graph / Settings   │
│          │                                              │
│          │                    ┌──────────────┐          │
│          │                    │ AI Widget    │          │
│          │                    └──────────────┘          │
└──────────┴──────────────────────────────────────────────┘
```

### Dashboard Sections (all on one screen)
1. **Top bar**: greeting + date + time + user stats summary
2. **Progress Ring** (center-left): big animated circle % + tasks done/total
3. **Today's Tasks** (left): scrollable list with priorities, drag handle
4. **Activity Heatmap** (top-center): 30-day calendar heatmap
5. **Habits Strip** (center): compact habit rows with 7-day dots
6. **Weekly Chart** (right): bar chart 7 days
7. **AI Mood Indicator** (top-right): current AI mood, last advice
8. **Upcoming** (bottom-left): deadlines widget
9. **Streaks & Records** (bottom-center): current streak, best streak
10. **Quick Add** (floating): FAB button bottom-right

---

## 4. Features

### Dashboard
- Real-time clock + date
- Animated progress ring (SVG stroke-dashoffset)
- Task list: priority dots, completion checkbox, deadline, category tag
- Heatmap: 30 days, color intensity = tasks completed that day
- Weekly bar chart: Mon-Sun, completed vs planned
- Habit strip: compact rows with 7-day dot indicators
- AI mood: emoji + one-line status ("Лёви доволен тобой", "Альфред: статистика ухудшилась")
- Streak counter: current + best + flame icon
- Quick add floating button

### Tasks
- Full CRUD with modal
- Priority: low / medium / high / urgent (color dots)
- Category tags with colors
- Due date with overdue highlighting
- Drag-to-reorder
- Swipe-to-delete
- Voice input (Web Speech API)

### Habits
- 7-day dot tracker
- Streak counter with fire animation when > 7 days
- Weekly goal progress bar
- Add/edit/delete
- Today highlight

### Stats
- Full-page charts
- Line chart: 30-day activity
- Pie/donut: task distribution by category
- Bar chart: weekly comparison
- AI insights list
- Best/worst day analysis

### Graph (Knowledge)
- d3.js force-directed
- Nodes: circles with labels
- Edges: lines between nodes
- Click: select node
- Drag: move node
- Double-click canvas: create node
- Right-click: context menu (delete, edit, link)
- Sidebar: node list with search

### AI Widget
- Three personalities with unique SVG avatars
- Chat window (slide-up)
- Status indicator: shows AI "mood" based on user performance
- Tooltip bubble: appears periodically outside chat

### Settings
- AI personality selector (full preview)
- API key input
- Tone selector
- Theme (future)

---

## 5. Component Inventory

### ProgressRing
- SVG circle, stroke-dashoffset animation
- Center: large % number + "выполнено" label
- Color: green if >= 70%, orange if 40-70%, red if < 40%

### HeatmapCalendar
- 5 rows × 7 cols (35 days)
- Cell: small rounded square
- Intensity: 0/1/2/3+ tasks → opacity 0.1/0.3/0.6/1.0
- Color: accent blue

### HabitRow
- Left: habit title + streak number
- Right: 7 dots Mon-Sun
- Today dot: ring highlight

### TaskRow
- Checkbox (animated)
- Priority dot (color coded)
- Title
- Category tag
- Deadline text
- Hover: actions appear (edit, delete)

### AIStatusBadge
- Avatar mini
- Name
- Mood emoji
- One-line status text

### StatsCard
- Icon + number + label
- Optional trend arrow
- Optional mini sparkline

---

## 6. Technical

### Stack
- Electron (desktop shell)
- React 18 + TypeScript + Vite
- Tailwind CSS
- Zustand (persisted state via localStorage)
- Recharts (charts)
- D3.js (knowledge graph)
- Framer Motion (animations)
- Lucide React (icons)

### Data
All stored in localStorage via Zustand persist middleware. No backend required for MVP.

### Electron
- Main process: window management, system tray
- Renderer: React app
- IPC: for future native features

---

## 7. MVP Checklist
- [x] Rich Dashboard (all sections)
- [x] Tasks CRUD
- [x] Habits tracker
- [x] Stats page
- [x] Knowledge Graph (d3)
- [x] AI Chat (3 personalities)
- [x] AI Mood on Dashboard
- [x] Settings
- [ ] Onboarding
- [ ] Voice input
- [ ] Electron build

*Обновлено: полный редизайн Dashboard, SVG-аватары ИИ, rich statistics*
