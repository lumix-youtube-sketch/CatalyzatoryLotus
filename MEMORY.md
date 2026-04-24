# Memory - Lotus App Development

## Проект: Lotus - Личный дневник продуктивности

**Автор:** Матвей
**Папка:** C:\claude\papka\prodaily
**Технологии:** Electron + React + Vite + Zustand + Recharts

---

## Контекст проекта

Пользователь (Матвей) хочет создать приложение для продуктивности с ИИ-ассистентами. Планирует расширить до Android-приложения с синхронизацией между устройствами.

---

## Архитектура (текущая)

```
Lotus App
├── Electron (src-electron/main.cjs)
│   └── HTTP сервер на порту 3847
│       └── Прокси к api.gngn.my (Anthropic API)
├── React Frontend (src/)
│   ├── stores/store.ts — Zustand хранилище
│   ├── components/
│   │   ├── ai/AIChatPanel.tsx — Чат с ИИ
│   │   ├── dashboard/Dashboard.tsx
│   │   ├── settings/SettingsPage.tsx
│   │   └── shared/Onboarding.tsx
│   ���── assets/ — SVG аватары персонажей
└── Build: release/win-unpacked/Lotus.exe
```

---

## Ключевые компоненты

### 1. AI Ассистенты
- **Лёви** — тёплый, дружелюбный, с эмодзи
- **Альфред** — аристократ, обращается "сударь"/"милейшая" в зависимости от пола пользователя
- **Вуди** — саркастичный

### 2. API интеграция
```javascript
// API Key встроен в код
const API_KEY = "sk_live_qRhbskVhAyt07q45rN7fLZu7xKGG9X2cjY_kaepM3_8"

// Прокси сервер
const API_BASE_URL = "https://api.gngn.my"

// Эндпоинт: http://127.0.0.1:3847/api/anthropic
```

### 3. Хранилище данных
- localStorage (lotus-users)
- Данные пользователя: tasks, categories, habits, habitLogs, stats, aiMessages
- Конфиг: aiPersonality, aiTone, userGender

---

## Что сделано (сегодня)

### Исправления:
1. ✅ AI теперь добавляет задачи в реальном времени
2. ✅ Исправлены проблемы с кодировкой
3. ✅ Чат на дашборде справа (фиксированный, без багов)
4. ✅ Добавлены данные пользователя в контекст ИИ
5. ✅ 3 персонажа с разными стилями общения
6. ✅ Выбор пола при регистрации → влияет на обращение

### Удалено:
1. ❌ API Key раздел из настроек
2. ❌ Все упоминания apiKey в store

### Дашборд:
- Панели с границами (bounds="parent")
- Не растягиваются за пределы контейнера
- Без скролла

---

## Проблемы для решения

### 1. Голосовой ввод
- Web Speech API может не работать в Electron
- Нужен альтернативный способ (Whisper API или browser extension)

### 2. Синхронизация (завтра)
- Переход с localStorage на серверную базу
- Supabase/Firebase для авторизации и синхронизации
- Конфликты данных (оффлайн режим)

### 3. Android версия
- Capacitor или React Native
- Единая база данных с ПК-версией

---

## Следующие шаги (2026-04-21)

1. **Настроить Supabase/Firebase**
   - Создать проект
   - Настроить авторизацию (email/password или OAuth)
   - Мигрировать данные с localStorage

2. **Обновить структуру хранения**
   - Реплики вместо localStorage
   - Realtime sync

3. **Подготовить к мобильной версии**
   - Capacitor integration
   - Тестирование APK

---

## Команды

```bash
npm run dev          # Режим разработки
npm run dist          # Сборка .exe
npm run electron:dev  # Electron в dev режиме
```

**Запуск:** `release/win-unpacked/Lotus.exe`

---

## Заметки

- Пользователь хочет приложение, которое можно скачать как APK на Android
- Аккаунты ПК и телефона должны быть синхронизированы
- Основная сложность: конфликты данных при оффлайн-работе