# LISA - Complete Tech Stack & Feature Checklist

## 🛠️ Tech Stack đầy đủ cho Voice App như Google Meet

### 1. CORE SERVICES

| Layer | Tool | Mục đích | Free Tier |
|-------|------|----------|-----------|
| **Frontend** | React + Vite | UI framework | ✅ Free |
| **Hosting** | Vercel / Netlify | Deploy web app | ✅ Free |
| **Database** | Supabase | PostgreSQL + Auth | ✅ 500MB |
| **Realtime** | Firebase RTDB | Presence, chat | ✅ 100 connections |
| **Voice** | Agora.io / LiveKit | Audio streaming | ✅ 10,000 mins/mo |
| **Storage** | Supabase Storage | Avatar images | ✅ 1GB |

---

### 2. VOICE/VIDEO SERVICES (Thay thế cho Google Meet)

| Service | Giá | Ưu điểm | Nhược điểm |
|---------|-----|---------|------------|
| **Agora.io** | $0.99/1000 mins | Stable, global CDN | Đắt khi scale |
| **LiveKit** | Open source | Self-host được | Phức tạp setup |
| **100ms** | $0.50/1000 mins | Easy SDK | Ít features |
| **Daily.co** | $0.08/min | Simple API | Đắt |
| **Twilio** | $0.004/min | Enterprise | Phức tạp |
| **Jitsi** | Free | Open source | Self-host |

**Recommendation**: 
- MVP: **Agora.io** (easy SDK, free tier)
- Scale: **LiveKit** (self-host, no per-minute cost)

---

### 3. SUPPORTING SERVICES

| Category | Tool | Mục đích |
|----------|------|----------|
| **Auth** | Supabase Auth | Đăng nhập Google/Facebook |
| **Push Notifications** | Firebase Cloud Messaging | Thông báo mobile/web |
| **Analytics** | Mixpanel / Amplitude | User behavior tracking |
| **Error Tracking** | Sentry | Bug monitoring |
| **Email** | Resend / SendGrid | Transactional emails |
| **SMS** | Twilio | OTP verification |
| **Payments** | Stripe / VNPay | Subscription (nếu cần) |
| **CDN** | Cloudflare | Static assets, DDoS protection |
| **Caching** | Upstash Redis | API caching |
| **Search** | Algolia / Meilisearch | Search rooms/users |
| **AI** | OpenAI API | AI Dungeon Master topics |

---

### 4. INFRASTRUCTURE (Optional - Scale lớn)

| Tool | Mục đích |
|------|----------|
| **Docker** | Containerization |
| **Kubernetes** | Orchestration |
| **AWS/GCP/Azure** | Cloud infrastructure |
| **Terraform** | Infrastructure as Code |
| **GitHub Actions** | CI/CD |

---

## 📋 Feature Checklist - LISA MVP

### ✅ ĐÃ HOÀN THÀNH (Frontend UI)

| # | Feature | File | Status |
|---|---------|------|--------|
| 1 | **Onboarding Page** | `OnboardingPage.tsx` | ✅ Done |
| | - Chọn avatar companion | | ✅ |
| | - Nhập tên | | ✅ |
| | - Enter World button | | ✅ |
| | - Particle animations | | ✅ |
| 2 | **Dashboard Page** | `DashboardPage.tsx` | ✅ Done |
| | - Hiển thị avatar với glow | | ✅ |
| | - Total Speaking Time | | ✅ |
| | - Stars count | | ✅ |
| | - Evolution Progress bar | | ✅ |
| | - Level/Stage display | | ✅ |
| | - Streak days | | ✅ |
| | - Enter Voice Room CTA | | ✅ |
| 3 | **Lobby Page** | `LobbyPage.tsx` | ✅ Done |
| | - Category filters | | ✅ |
| | - Room cards list | | ✅ |
| | - Daily Quest preview | | ✅ |
| | - Global chat preview | | ✅ |
| | - Online users count | | ✅ |
| 4 | **Speaking Room Page** | `SpeakingRoomPage.tsx` | ✅ Done |
| | - Room header với participants | | ✅ |
| | - AI Dungeon Master topic | | ✅ |
| | - 6-person participant grid | | ✅ |
| | - Speaking indicator animation | | ✅ |
| | - Real-time speaking timer | | ✅ |
| | - Mic button với pulse | | ✅ |
| | - Control buttons | | ✅ |
| 5 | **Level Up Modal** | `LevelUpModal.tsx` | ✅ Done |
| | - Celebration particles | | ✅ |
| | - Stage transition display | | ✅ |
| | - Rewards section | | ✅ |
| 6 | **Evolution Choice Page** | `EvolutionChoicePage.tsx` | ✅ Done |
| | - Dark/Light mode selection | | ✅ |
| | - Trait badges | | ✅ |
| | - Selection animation | | ✅ |
| 7 | **Components** | | ✅ Done |
| | - AvatarCard | | ✅ |
| | - Navbar (bottom navigation) | | ✅ |
| | - ProgressBar | | ✅ |
| | - RoomCard | | ✅ |
| 8 | **Services** | | ✅ Done |
| | - Evolution calculations | `evolutionService.ts` | ✅ |
| | - VAD Service | `vadService.ts` | ✅ |
| 9 | **Design System** | `index.css` | ✅ Done |
| | - Dark theme | | ✅ |
| | - Glassmorphism | | ✅ |
| | - Animations | | ✅ |
| | - Typography | | ✅ |

---

### ⏳ CẦN TRIỂN KHAI (Backend Integration)

| # | Feature | Priority | Effort |
|---|---------|----------|--------|
| 1 | **Supabase Setup** | 🔴 High | 2-4h |
| | - Create project | | |
| | - Setup database schema | | |
| | - Enable RLS policies | | |
| | - Add RPC functions | | |
| 2 | **Authentication** | 🔴 High | 2-3h |
| | - Google OAuth | | |
| | - Facebook OAuth | | |
| | - Email/Password | | |
| 3 | **User Profile CRUD** | 🔴 High | 2-3h |
| | - Create profile on signup | | |
| | - Fetch profile data | | |
| | - Update stats from server | | |
| 4 | **Voice Integration (Agora)** | 🔴 High | 4-6h |
| | - Install Agora SDK | | |
| | - Join/Leave room | | |
| | - Mute/Unmute | | |
| | - Speaking detection | | |
| 5 | **Firebase Presence** | 🟡 Medium | 2-3h |
| | - Online/Offline status | | |
| | - Room participants sync | | |
| | - Who's speaking realtime | | |
| 6 | **Speaking Time Sync** | 🔴 High | 2-3h |
| | - Send time to server | | |
| | - Rate limiting | | |
| | - Anti-cheat validation | | |
| 7 | **Room Management** | 🟡 Medium | 3-4h |
| | - Create room | | |
| | - List active rooms | | |
| | - Room categories | | |
| 8 | **Leaderboard** | 🟢 Low | 2h |
| | - Top 100 users | | |
| | - Weekly/Monthly rankings | | |
| 9 | **Quests System** | 🟢 Low | 3-4h |
| | - Daily quests | | |
| | - Progress tracking | | |
| | - Rewards | | |
| 10 | **Push Notifications** | 🟢 Low | 2h |
| | - Friend online alerts | | |
| | - Quest reminders | | |
| 11 | **AI Dungeon Master** | 🟢 Low | 3-4h |
| | - OpenAI integration | | |
| | - Topic generation | | |
| | - Conversation prompts | | |

---

### 🎯 MVP Scope (2-3 weeks)

**Must Have:**
1. ✅ UI hoàn chỉnh (DONE)
2. ⏳ Supabase Auth + Profile
3. ⏳ Agora Voice rooms
4. ⏳ Speaking time tracking
5. ⏳ Level/Stage updates

**Nice to Have:**
- Firebase presence
- Leaderboard
- Quests
- AI topics

---

## 🔧 Packages cần cài đặt

```bash
# Core
npm install @supabase/supabase-js
npm install firebase

# Voice (chọn 1)
npm install agora-rtc-sdk-ng        # Agora
npm install livekit-client          # LiveKit

# UI enhancements
npm install framer-motion           # Animations
npm install react-hot-toast         # Notifications
npm install zustand                 # State management

# Utilities
npm install date-fns                # Date formatting
npm install clsx                    # Class names
```

---

## 📱 Responsive Breakpoints

| Device | Width | Status |
|--------|-------|--------|
| Mobile | 320-480px | ⏳ Needs testing |
| Tablet | 481-768px | ⏳ Needs testing |
| Desktop | 769px+ | ✅ Primary target |

---

## 🚀 Deployment Checklist

- [ ] Setup Vercel project
- [ ] Add environment variables
- [ ] Connect to GitHub repo
- [ ] Enable preview deployments
- [ ] Setup custom domain (optional)
- [ ] Enable analytics
- [ ] Setup error monitoring (Sentry)

---

## 📊 Summary

| Category | Done | Remaining |
|----------|------|-----------|
| **UI Pages** | 6/6 | 0 |
| **Components** | 5/5 | 0 |
| **Services** | 2/6 | 4 |
| **Backend** | 0/7 | 7 |
| **Integrations** | 0/3 | 3 |

**Overall Progress: ~40% (UI complete, Backend pending)**
