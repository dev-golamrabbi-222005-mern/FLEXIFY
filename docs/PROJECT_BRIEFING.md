# 📋 FLEXIFY — Product & Engineering Architecture Specification

> **Document Version:** 2.1.0  
> **Repository:** [FLEXIFY on GitHub](https://github.com/dev-golamrabbi-222005-mern/FLEXIFY)  
> **Core Stack:** Next.js 16 (App Router), React 19, TypeScript 5.9, MongoDB Atlas, Tailwind CSS v4, Pusher Channels, Google Gemini 2.5 Flash

---

## 1. Product Vision & Problem Statement

Digital fitness tooling often fractures along two extremes: rigid, generic mobile apps that push identical daily workouts regardless of muscle soreness or energy reserves, and bespoke coaching relationships coordinated inefficiently across chat apps and spreadsheets.

**FLEXIFY** unifies the entire training workflow into a single multi-tenant SaaS platform built for three core personas:

- **Athletes (Trainees):** Adaptive AI workout adjustments tailored to daily readiness, interactive workout interval timers, macro/water tracking, 30-day streak challenges, an 867+ illustrated exercise library, and direct 1-on-1 coach communication.
- **Certified Coaches:** Practice management tooling to monitor trainee adherence, craft and assign structured workout and nutrition programs, manage consultation schedules, and track recurring revenue.
- **Platform Administrators:** Governance tools for auditing coach certifications, managing user roles and support inquiries, publishing editorial fitness content, and monitoring subscription analytics.

---

## 2. Core User Journeys

```mermaid
journey
    title Multi-Role Platform Workflows
    section Trainee Onboarding & Training
      Sign up via 50/50 Split Auth: 5: Trainee
      Select Role & Complete Fitness Profile: 4: Trainee
      Calibrate Session with Gemini AI Copilot: 5: Trainee
      Execute Workout with Live Rest Timer: 5: Trainee
      Message Assigned Coach via Pusher: 5: Trainee
    section Coach Practice Flow
      Submit Coach Certification Application: 4: Coach
      Admin Reviews & Approves Credentials: 5: Admin, Coach
      Track Trainee Adherence & Stats: 5: Coach
      Assign Custom Workout & Meal Plans: 5: Coach
      Review Monthly Earnings Ledger: 4: Coach
    section Platform Governance
      Monitor Daily KPIs & Active Users: 5: Admin
      Verify Pending Coach Applications: 5: Admin
      Manage Exercises, Blogs & FAQs: 4: Admin
      Oversee Transactions & Plans: 5: Admin
```

---

## 3. System Architecture & Request Lifecycle

```mermaid
flowchart TD
    subgraph ClientLayer["Frontend Client Tier (Next.js 16 / React 19)"]
        Landing["Marketing & Public Catalog (SSR / SSG)"]
        AuthModule["50/50 Split Auth Layout (/login, /register)"]
        TraineeDash["Trainee Portal (/dashboard/*)"]
        CoachDash["Coach Hub (/dashboard/coach-*)"]
        AdminDash["Admin Control Suite (/dashboard/admin-*)"]
    end

    subgraph EdgeSecurity["Edge Proxy & Validation Gateway"]
        EdgeProxy["Next.js 16 Proxy Guard (src/proxy.ts)"]
        DemoSandbox["Demo Mutation Sandbox (lib/security/demoGuard.ts)"]
        NoSQLShield["Recursive NoSQL Operator Sanitizer"]
        ReDoSShield["RegEx Metacharacter Escaper"]
        ZodValidator["Runtime Zod Contract Validator"]
        RBACGuard["Role-Based Access Enforcement"]
    end

    subgraph APILayer["Serverless API Tier (Node.js Runtime)"]
        AuthAPI["/api/auth/* (NextAuth v4, 15m TTL Reset)"]
        AiAPI["/api/ai/copilot (Gemini 2.5 Flash + Fallback)"]
        ChatAPI["/api/coach-users/messages (Pusher Bus)"]
        PaymentAPI["/api/payment/* (SSLCommerz Gateway & IPN)"]
        AdminAPI["/api/admin/* (Protected Analytics & Governance)"]
        ExerciseAPI["/api/exercises (Paginated 867+ Item Catalog)"]
    end

    subgraph ExternalServices["Cloud Microservices"]
        GeminiEngine["Google Gemini 2.5 Flash"]
        PusherBus["Pusher WebSockets Event Bus"]
        SSLCommerz["SSLCommerz Payment Gateway"]
    end

    subgraph PersistenceLayer["Data Persistence"]
        ConnCache["Singleton Pool Cache (globalThis._mongoClient)"]
        MongoDB[("MongoDB Atlas Database")]
    end

    ClientLayer --> EdgeProxy --> EdgeSecurity --> APILayer
    AiAPI <--> GeminiEngine
    ChatAPI <--> PusherBus
    PaymentAPI <--> SSLCommerz
    APILayer --> ConnCache --> MongoDB
```

---

## 4. Key Architectural Decisions & Trade-offs

### A. Strictly Modular Codebase (`< 200` Lines per File)
- **Context:** Large monolithic page files (400–600+ lines) accumulate state coupling, unnecessary client re-renders, and maintenance friction.
- **Decision:** Enforced a repository-wide decomposition rule where **every `.ts` and `.tsx` file under `src/` stays strictly under 200 lines**, separating custom hooks, presentation widgets, modal subviews, and static config.
- **Type Centralization:** Domain models live cleanly inside `src/types/` (`challenges.ts`, `nutrition.ts`, `workout.ts`, `schedule.ts`, `live-sessions.ts`, `admin.ts`, `marketing.ts`, `user.ts`) re-exported through `src/types/index.ts`.

### B. Serverless Real-Time Messaging via Pusher
- **Trade-off:** Hosting a stateful `Socket.io` WebSocket server alongside Next.js serverless routes leads to dropped sockets and horizontal scaling bottlenecks.
- **Decision:** Offloaded real-time fanout to Pusher Channels (`role-*` and `user-*` streams) with explicit subscription teardown (`unsubscribe` + `disconnect`), achieving sub-100ms updates with zero server connection state.

### C. Adaptive AI Copilot with Offline Sports-Science Fallback
- **Design:** `/api/ai/copilot` feeds athlete soreness and energy inputs to **Google Gemini 2.5 Flash** with domain-calibrated sports-science prompting.
- **Resilience:** When external AI endpoints experience rate limits or downtime, a deterministic fallback engine calculates physiological intensity modifications locally so athletes always receive safe guidance.

### D. Catalog Scaling for 867+ Exercises
- **Bottleneck:** Hydrating 867 animated exercise records simultaneously caused 5+ second render delays and layout thrashing.
- **Solution:** Implemented windowed pagination, debounced multi-criteria filtering (target muscle, equipment, difficulty), and clean React Query cache boundaries, lowering UI interaction latency to `< 300ms`.

### E. Multi-Layered Security & Sandbox Governance
1. **Edge Route Protection (`src/proxy.ts`):** Redirects unauthenticated sessions away from `/dashboard`, `/workouts/start`, `/applycoach`, and `/user-form` before React tree hydration.
2. **NoSQL Injection & ReDoS Mitigation (`src/lib/security/sanitize.ts`):** Recursively strips `$` operators and `.` key traversal from request bodies, escapes regex metacharacters on search filters, and enforces strict hex `ObjectId` checks (`toSafeObjectId`).
3. **Demo Sandbox Guard (`src/lib/security/demoGuard.ts`):** Allows full read-only exploration of all three role dashboards and non-destructive AI previews via sandbox demo logins while blocking destructive account, CMS, payment, and user-management mutations (`403 Forbidden`).
4. **Mass Assignment Prevention:** Strict payload field allowlists on profile updates (`PATCH /api/user/me`) and runtime Zod validation across input routes.

---

## 5. Multi-Role Feature Matrix

| Module | Trainee Portal | Coach Portal | Admin Center |
| :--- | :---: | :---: | :---: |
| **Workout Builder & Session Timer** | ✅ Create & Log | ✅ Assign to Clients | 👁️ Audit Library |
| **867+ Exercise GIF Catalog** | ✅ Search & Filter | ✅ Add to Plans | ✅ Manage Records |
| **AI Recovery Copilot** | ✅ Active Calibration | ➖ | 👁️ System Logs |
| **Nutrition & Macro Tracker** | ✅ Track Daily Intake | ✅ Author Meal Plans | ➖ |
| **30-Day Fitness Challenges** | ✅ Streaks & Badges | ➖ | ✅ Manage Challenges |
| **Live 1-on-1 Chat** | ✅ With Coach | ✅ With Trainees | ➖ |
| **Consultation Scheduling** | ✅ Book & Join | ✅ Manage Calendar | ➖ |
| **Financial Ledger & Refunds** | ✅ Subscription Status | ✅ Monthly Earnings | ✅ Revenue & Refunds |
| **Coach Verification Queue** | ➖ | ✅ Submit Credentials | ✅ Approve / Reject |
| **Editorial Content & Support** | 👁️ Read Articles/FAQs | ➖ | ✅ CRUD & Inquiries |

---

## 6. Core Data Schema Relationships

```mermaid
erDiagram
    USERS ||--o{ WORKOUT_PLANS : creates
    USERS ||--o{ SCHEDULE_SESSIONS : attends
    USERS ||--o{ NUTRITION_LOGS : tracks
    USERS ||--o{ PAYMENTS : executes
    COACHES ||--o{ WORKOUT_PLANS : assigns
    COACHES ||--o{ SCHEDULE_SESSIONS : hosts
    WORKOUT_PLANS ||--|{ EXERCISES : contains
    USERS ||--o{ CHALLENGE_PROGRESS : records

    USERS {
        ObjectId _id
        string name
        string email
        string role "user | coach | admin | ''"
        string password
        string profileImage
        object fitnessProfile
        date createdAt
    }

    COACHES {
        ObjectId _id
        ObjectId userId
        string[] certifications
        number hourlyRate
        string status "pending | approved | rejected"
        number rating
    }

    WORKOUT_PLANS {
        ObjectId _id
        ObjectId userId
        ObjectId coachId
        string title
        array exercises
        date scheduledDate
    }

    EXERCISES {
        ObjectId _id
        string name
        string targetMuscle
        string equipment
        string gifUrl
        string instructions
    }

    PAYMENTS {
        ObjectId _id
        ObjectId userId
        number amount
        string currency
        string transactionId
        string status "VALIDATED | FAILED | PENDING"
    }
```

---

## 7. Local Verification & Build Commands

```bash
# Install dependencies
npm install

# Run security, validator, AI, and architecture checks
node tests/security/sanitize.test.js
node tests/security/demo_guard.test.js
node tests/validators/contracts.test.js
node tests/ai/copilot.test.js
node tests/ui/settings_decomposition.test.js
node tests/ui/codebase_optimization.test.js
node tests/ui/section_spacing.test.js

# Run static checks & full production build
npx tsc --noEmit
npx eslint src/ --quiet
npm run build
```
