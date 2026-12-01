# ⚡ FLEXIFY — Adaptive AI Fitness & Coaching SaaS Platform

<div align="center">

![Next.js 16](https://img.shields.io/badge/Next.js%2016-App%20Router-black?style=for-the-badge&logo=next.js)
![React 19](https://img.shields.io/badge/React%2019-087ea4?style=for-the-badge&logo=react)
![TypeScript 5.9](https://img.shields.io/badge/TypeScript%205.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS_v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas%20Cached-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Pusher](https://img.shields.io/badge/Pusher-Real--Time%20Bus-300D4F?style=for-the-badge&logo=pusher&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-2.5_Flash-4285F4?style=for-the-badge&logo=google&logoColor=white)

<p align="center">
  <strong>A full-stack, multi-tenant fitness SaaS connecting athletes, certified coaches, and platform administrators in one real-time, AI-augmented workspace.</strong>
</p>

[Live Sandbox Accounts](#-live-sandbox-accounts) • [System Architecture](#-system-architecture) • [Engineering Highlights](#-engineering-highlights) • [Platform Capabilities](#-multi-role-capabilities) • [Local Setup](#-local-development-setup) • [Documentation](docs/PROJECT_BRIEFING.md)

</div>

---

## 📖 Overview

**FLEXIFY** was built to solve a common disconnect in digital fitness: most training apps rely on rigid workout templates that ignore daily muscle fatigue and recovery state, while remote human coaching gets buried across spreadsheets, PDFs, and fragmented chat threads.

FLEXIFY brings all three core roles into a single platform:
1. **Athletes (Trainees)** get adaptive workout adjustments driven by **Google Gemini 2.5 Flash**, a real-time rest timer, daily macro and nutrition tracking, 30-day streak challenges, an 867+ exercise catalog, and direct coach messaging.
2. **Certified Coaches** get a complete practice management portal to review trainee check-ins, build and assign custom workout and meal routines, schedule live consultations, and monitor monthly earnings.
3. **Administrators** get system-wide observability and governance tools—managing coach accreditation applications, user accounts, editorial content, and subscription analytics.

---

## ⚡ Live Sandbox Accounts

Want to explore the multi-role dashboards without creating a new account from scratch? Use the 1-click demo buttons on `/login` or sign in with the sandbox credentials below:

| Role | Demo Credentials | Portal Highlights |
| :--- | :--- | :--- |
| **🏋️ Trainee** | `user@flexify.com`<br>`User@Flexify` | Adaptive AI Copilot, custom routine builder, macro & water logging, 867+ illustrated exercises, real-time coach chat. |
| **🥋 Certified Coach** | `coach@flexify.com`<br>`Coach@Flexify1` | Trainee roster & compliance tracking, workout/nutrition plan assignment, session scheduler, financial earnings ledger. |
| **🛡️ System Admin** | `admin@flexify.com`<br>`Admin@Flexify` | Platform KPI analytics, coach verification approval queue, user directory governance, CMS & subscription management. |

> **Sandbox Integrity Protection:** Demo accounts have full read/browse access across analytics, charts, catalogs, and AI Copilot previews, while destructive database mutations (e.g., password overrides, account deletions, user bans, or CMS edits) are automatically guarded at the API layer (`403` Sandbox Restriction).

*To re-seed demo accounts locally:*
```bash
npm run seed:demo
```

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    subgraph Presentation["Client Layer (React 19 / Next.js 16 App Router)"]
        PublicViews["Marketing & Public Catalog (SSR / SSG)"]
        AuthView["50/50 Split Auth Flow (/login, /register)"]
        UserPortal["Trainee Dashboard (/dashboard/*)"]
        CoachPortal["Coach Workspace (/dashboard/coach-*)"]
        AdminPortal["Admin Control Center (/dashboard/admin-*)"]
    end

    subgraph SecurityGateway["Edge Proxy & Security Gateway"]
        EdgeProxy["Next.js 16 Proxy Guard (src/proxy.ts)"]
        DemoGuard["Sandbox Mutation Guard (lib/security/demoGuard.ts)"]
        SanitizeLayer["Recursive NoSQL Operator Stripper & ReDoS Escaper"]
        ZodContracts["Runtime Zod Payload Validation"]
        RBAC["Admin & Role Enforcement Guards"]
    end

    subgraph ApplicationServices["Serverless API Routes"]
        AuthAPI["/api/auth/* (NextAuth v4, 15m Cryptographic Reset)"]
        CopilotAPI["/api/ai/copilot (Gemini 2.5 Flash + Deterministic Fallback)"]
        RealtimeAPI["/api/coach-users/messages (Pusher Trigger Bus)"]
        PaymentAPI["/api/payment/* (SSLCommerz Checkout & IPN)"]
        AdminAPI["/api/admin/* (Platform Governance APIs)"]
        CatalogAPI["/api/exercises (Indexed 867+ Exercise Catalog)"]
    end

    subgraph ExternalTier["Cloud Integrations"]
        Gemini["Google Gemini 2.5 Flash"]
        Pusher["Pusher Channels (WebSockets)"]
        Gateway["SSLCommerz Payment Gateway"]
    end

    subgraph Persistence["Data Persistence"]
        PoolCache["Singleton Connection Pool Cache (globalThis._mongoClient)"]
        AtlasDB[("MongoDB Atlas Database")]
    end

    Presentation --> EdgeProxy --> SecurityGateway
    SecurityGateway --> ApplicationServices
    CopilotAPI <--> Gemini
    RealtimeAPI <--> Pusher
    PaymentAPI <--> Gateway
    ApplicationServices --> PoolCache --> AtlasDB
```

---

## 🌟 Engineering Highlights

### 1. Modular Component Architecture (`< 200` Lines per File)
- **Strict Decomposition:** Every `.ts` and `.tsx` file across `src/` is kept strictly under 200 lines by separating UI presentation, custom stateful hooks, data constants, and validation logic into dedicated domain modules.
- **Centralized Domain Types:** All shared interfaces (`challenges.ts`, `nutrition.ts`, `workout.ts`, `schedule.ts`, `live-sessions.ts`, `admin.ts`, `marketing.ts`) live in `src/types/` with a clean barrel export (`index.ts`).

### 2. Adaptive AI Workout & Recovery Copilot (`/api/ai/copilot`)
- Uses **Google Gemini 2.5 Flash** paired with sports-physiology system prompts.
- Takes real-time soreness levels (none, mild, moderate, severe) and energy reserves (low, medium, high) to recalibrate training volume, exercise selection, and warm-up pacing.
- Includes a **deterministic sports-science fallback engine** so external API rate limits or transient network drops never block the workout flow.

### 3. Serverless Real-Time Event Bus (Pusher Channels)
- Running stateful Socket.io servers inside serverless Next.js App Router environments causes connection drops and state desynchronization.
- Flexify uses **Pusher Channels** (`role-*` and `user-*` channels) with clean unmount lifecycles, enabling sub-100ms coach-trainee chat, booking alerts, and admin approval notifications with zero persistent server memory overhead.

### 4. Sub-Second Exercise Library Performance (`867+` Exercises)
- Replaced bulk DOM hydration with client-side windowed pagination, debounced multi-criteria filtering (target muscle, equipment, difficulty level), and pre-indexed search lookups.
- Cut initial catalog render latency from **5s+ down to `< 300ms`**.

### 5. Defense-in-Depth Security & Auth Hardening
- **Edge Routing Proxy (`src/proxy.ts`):** Intercepts unauthenticated traffic on protected dashboard and onboarding routes before layout hydration.
- **NoSQL Injection & ReDoS Protection:** Custom recursive sanitizers strip `$` operators and `.` paths from incoming payloads and escape regex metacharacters in search queries (`src/lib/security/sanitize.ts`).
- **Mass Assignment & BSON Safety:** Explicit field allowlists (`PATCH /api/user/me`) paired with strict hex `ObjectId` checks (`toSafeObjectId`).
- **Cryptographic Password Resets:** Single-use cryptographic reset tokens stored with a strict 15-minute TTL.

### 6. Focused 50/50 Split Auth & Unified Theme System
- Dedicated `(auth)` layout removing global navigation and footer noise, featuring an animated interactive showcase alongside credentials/OAuth login and seamless 1-click sandbox access.
- Cohesive dark/light theme tokens, hover-activated avatar management in Settings, and themed global/dashboard `404` & error boundaries.

---

## 🎯 Multi-Role Capabilities

| Module | 🏋️ Trainee | 🥋 Coach | 🛡️ Admin |
| :--- | :---: | :---: | :---: |
| **Custom Workout Builder & Logs** | ✅ Create & Execute | ✅ Assign to Trainees | 👁️ Audit Catalog |
| **867+ Illustrated Exercise Library** | ✅ Search & Filter | ✅ Add to Routines | ✅ Manage Entries |
| **Adaptive AI Recovery Copilot** | ✅ Daily Calibration | ➖ | 👁️ System Telemetry |
| **Nutrition & Macro Tracker** | ✅ Daily Logs & Goals | ✅ Assign Meal Plans | ➖ |
| **30-Day Fitness Challenges** | ✅ Streaks & Badges | ➖ | ✅ Manage Challenges |
| **Real-Time Messaging & Alerts** | ✅ Private Chat | ✅ Trainee Channels | ✅ Broadcast Updates |
| **Video Sessions & Calendar** | ✅ Book & Join | ✅ Schedule & Host | ➖ |
| **Payments & Financial Ledger** | ✅ Plan Status | ✅ Monthly Earnings | ✅ Revenue & Refunds |
| **Coach Credential Accreditation** | ➖ | ✅ Apply & Update | ✅ Approve / Reject |

---

## 📁 Project Structure

```
FLEXIFY/
├── docs/
│   └── PROJECT_BRIEFING.md             # System & product specification
├── public/                             # Static branding, icons & default SVG avatar
├── src/
│   ├── proxy.ts                        # Next.js 16 edge auth proxy guard
│   ├── app/
│   │   ├── (auth)/                     # 50/50 split auth layout (/login, /register)
│   │   ├── (website)/                  # Marketing, landing & public catalog routes
│   │   ├── api/                        # 40+ serverless REST & webhook handlers
│   │   ├── dashboard/                  # Role-partitioned dashboards & shared shell
│   │   └── not-found.tsx               # Global theme-matched 404 page
│   ├── components/                     # Single-responsibility UI modules (<200 lines)
│   ├── lib/
│   │   ├── actions/                    # Server actions (auth, onboarding)
│   │   ├── notifications/              # Pusher trigger dispatch utilities
│   │   ├── security/                   # sanitize.ts, demoGuard.ts
│   │   ├── validators/                 # Zod runtime request schemas
│   │   └── dbConnect.ts                # Cached MongoDB Atlas connection pool
│   └── types/                          # Centralized TypeScript domain contracts
└── tests/                              # Unit, security, AI & architecture test suites
```

---

## 🚀 Local Development Setup

### 1. Clone & Install
```bash
git clone https://github.com/dev-golamrabbi-222005-mern/FLEXIFY.git
cd FLEXIFY
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and populate your credentials:
```bash
cp .env.example .env.local
```
```env
MONGODB_URI="mongodb+srv://<user>:<password>@cluster0.mongodb.net"
DB_NAME="flexify"
NEXTAUTH_SECRET="your-32-byte-secret"
NEXTAUTH_URL="http://localhost:3000"
GEMINI_API_KEY="your-gemini-api-key"
PUSHER_APP_ID="your-pusher-app-id"
PUSHER_KEY="your-pusher-key"
PUSHER_SECRET="your-pusher-secret"
PUSHER_CLUSTER="ap1"
NEXT_PUBLIC_PUSHER_KEY="your-pusher-key"
NEXT_PUBLIC_PUSHER_CLUSTER="ap1"
```

### 3. Seed Demo Data & Start Dev Server
```bash
npm run seed:demo
npm run dev
```
Visit [http://localhost:3000](http://localhost:3000).

---

## 🧪 Testing & Verification

```bash
# Security, sanitization, and sandbox protection tests
node tests/security/sanitize.test.js
node tests/security/demo_guard.test.js
node tests/validators/contracts.test.js

# AI Copilot & Auth tests
node tests/ai/copilot.test.js
node tests/auth/demo_users.test.js

# Code hygiene & UI decomposition tests (< 200 lines/file)
node tests/ui/settings_decomposition.test.js
node tests/ui/codebase_optimization.test.js
node tests/ui/section_spacing.test.js

# Static type checking, linting & production build
npx tsc --noEmit
npx eslint src/ --quiet
npm run build
```

---

## 👥 Authors & Maintainers

- **Md. Golam Rabbi** — Lead Architect & Full-Stack Engineer
- **Repository:** [github.com/dev-golamrabbi-222005-mern/FLEXIFY](https://github.com/dev-golamrabbi-222005-mern/FLEXIFY)
