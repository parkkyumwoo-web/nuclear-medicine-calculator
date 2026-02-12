# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Clear Time (클리어 타임)** — A Korean-language PWA for nuclear medicine radiation safety calculations. Patient-story-driven UX: wizard (exam selection + family members) -> real-time dashboard with per-family-member safety countdowns. Backend with PostgreSQL + Prisma for calculation history and push notification scheduling. Scientific basis from ICRP, UNSCEAR, and peer-reviewed literature (see `REFERENCES.md`).

## Commands

```bash
npm run dev          # Dev server on localhost:3000
npm run build        # Production build (runs prisma generate first)
npm run start        # Start production server
npm run lint         # ESLint (flat config, eslint.config.mjs)
npx vitest run       # Run all tests
npx vitest run src/lib/__tests__/calculator.test.ts  # Run single test file
npm run db:migrate   # Run Prisma migrations
npm run db:push      # Push schema to DB without migration
npm run db:studio    # Open Prisma Studio
```

## Architecture

**Stack:** Next.js 16 (App Router) + React 19 + TypeScript (strict) + Tailwind CSS 4 + Recharts 3 + PostgreSQL + Prisma 7 + Web Push API

**Path alias:** `@/*` -> `./src/*`

### Key directories

- `src/app/` — Next.js App Router with multiple pages:
  - `page.tsx` — Routing hub (redirects based on session state)
  - `onboarding/` — First-time user onboarding
  - `wizard/` — Step-by-step exam + family wizard
  - `dashboard/` — Main real-time safety dashboard
  - `history/` — Calculation history list
  - `api/` — 8 API routes (session, family-members, calculations, push, cron)
- `src/lib/calculator.ts` — **Core business logic (100% preserved).** Pure functions for radiation physics.
- `src/lib/prisma.ts` — Prisma client singleton (uses @prisma/adapter-pg)
- `src/lib/notifications.ts` — Notification schedule creation logic
- `src/lib/push.ts` — web-push utility
- `src/lib/api-client.ts` — Frontend API wrapper functions
- `src/data/nuclides.ts` — Static reference data (100% preserved)
- `src/types/` — Domain types: `nuclide.ts`, `family.ts` (FAMILY_MEMBER_TYPES), `session.ts`, `api.ts`
- `src/components/wizard/` — ExamCard, ExamSelector, FamilyMemberCard, FamilySelector, DoseInput, WizardProgress
- `src/components/dashboard/` — BodyStatusCard, FamilySafetyCard, FamilySafetyTimer, IsotopeClearCard, DecayChartSection, DoseComparisonCard, NotificationBanner
- `src/components/shared/` — Header, BottomNav, ProgressBar, CountdownTimer, SafetyBadge
- `src/components/history/` — HistoryList, HistoryCard
- `src/contexts/SessionContext.tsx` — Session React Context (deviceId-based guest sessions)
- `src/hooks/` — useSession, useFamilyMembers, useCalculation, useCalculationHistory, usePushNotification, useCountdown, useExaminations, useInstallPrompt
- `prisma/schema.prisma` — DB schema (Session, FamilyMember, Calculation, SafetyResult, Notification, PushSubscription)

### Data flow

`/` redirects based on onboarding status -> `/wizard` for new calculations -> `/dashboard?calcId=X` for viewing results. SessionContext provides deviceId-based session management. API routes call `calculator.ts` pure functions server-side. Dashboard polls every 30 seconds + 1-second countdown timers.

### Styling

Tailwind CSS with CSS custom properties for theming (light/dark via `prefers-color-scheme`). Glass morphism effects on mobile header/tab bar. iOS safe area insets supported.

## Domain Notes

- Calculations follow ICRP standards. Changes to `calculator.ts` or `nuclides.ts` must preserve scientific accuracy.
- All UI text is in Korean.
- PWA: manifest at `public/manifest.json`, service worker with push notification support in `public/sw.js`.
- Guest auth via deviceId (UUID in localStorage), no login required.

## Environment Variables

```
DATABASE_URL=postgresql://...
VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...
VAPID_SUBJECT=mailto:admin@cleartime.app
CRON_SECRET=...
NEXT_PUBLIC_VAPID_PUBLIC_KEY=...
```
