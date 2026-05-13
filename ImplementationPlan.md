# Mentoring Academy SaaS — Implementation Plan
> For use with Cursor / Windsurf / AI coding agents

---

## 1. Project Overview

A multi-role SaaS for one-to-one mentoring academies with three roles: **Admin**, **Tutor**, and **Student**. The app tracks classes, sessions, earnings, and fees — all informational (no payment gateway). Built with **Next.js 14 App Router**, **shadcn/ui**, and **MongoDB**.

---

## 2. Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) |
| UI Components | shadcn/ui + Tailwind CSS |
| Database | MongoDB via Mongoose |
| Auth | NextAuth.js v5 (Credentials provider) |
| State Management | React Server Components + client `useState` where needed |
| Notifications | In-app only (stored in DB, polled or via `revalidatePath`) |
| Deployment | Vercel (recommended) |

---

## 3. File & Folder Structure

```
/
├── app/
│   ├── (auth)/
│   │   └── login/
│   │       └── page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx                  # Shared sidebar + topbar layout
│   │   ├── admin/
│   │   │   ├── page.tsx                # Admin dashboard
│   │   │   ├── students/
│   │   │   │   ├── page.tsx            # All students list
│   │   │   │   └── [studentId]/
│   │   │   │       └── page.tsx        # Student detail + classes + sessions
│   │   │   ├── tutors/
│   │   │   │   ├── page.tsx            # All tutors list
│   │   │   │   └── [tutorId]/
│   │   │   │       └── page.tsx        # Tutor detail + classes + sessions
│   │   │   ├── classes/
│   │   │   │   └── page.tsx            # All classes list
│   │   │   └── settings/
│   │   │       └── page.tsx            # Currency, academy name, etc.
│   │   ├── tutor/
│   │   │   ├── page.tsx                # Tutor dashboard (earnings summary)
│   │   │   └── classes/
│   │   │       └── [classId]/
│   │   │           └── page.tsx        # Class detail + sessions
│   │   └── student/
│   │       ├── page.tsx                # Student dashboard (classes summary)
│   │       └── classes/
│   │           └── [classId]/
│   │               └── page.tsx        # Class detail + sessions to approve
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── users/route.ts              # POST create user (admin only)
│   │   ├── classes/
│   │   │   ├── route.ts                # GET all, POST create
│   │   │   └── [classId]/
│   │   │       └── route.ts            # GET, PATCH (archive)
│   │   ├── sessions/
│   │   │   ├── route.ts                # POST create session
│   │   │   └── [sessionId]/
│   │   │       ├── route.ts            # PATCH edit/delete
│   │   │       └── approve/route.ts    # PATCH approve by student
│   │   ├── payments/
│   │   │   └── route.ts                # PATCH mark as paid
│   │   └── notifications/
│   │       └── route.ts                # GET unread, PATCH mark read
│   └── layout.tsx                      # Root layout
├── components/
│   ├── ui/                             # shadcn/ui auto-generated
│   ├── shared/
│   │   ├── Sidebar.tsx
│   │   ├── TopBar.tsx
│   │   ├── NotificationBell.tsx
│   │   └── MonthNavigator.tsx          # Prev/next month controls
│   ├── admin/
│   │   ├── CreateUserModal.tsx
│   │   ├── CreateClassModal.tsx
│   │   ├── StudentRow.tsx              # Expandable row
│   │   ├── TutorRow.tsx                # Expandable row
│   │   └── PaymentStatusButton.tsx     # Mark as Paid toggle
│   ├── tutor/
│   │   ├── ClassCard.tsx
│   │   ├── SessionList.tsx
│   │   └── CreateSessionModal.tsx
│   └── student/
│       ├── ClassCard.tsx
│       ├── SessionList.tsx
│       └── ApproveSessionButton.tsx
├── lib/
│   ├── db.ts                           # Mongoose connection
│   ├── auth.ts                         # NextAuth config
│   ├── utils.ts                        # cn(), formatCurrency(), etc.
│   └── constants.ts
├── models/
│   ├── User.ts
│   ├── Class.ts
│   ├── Session.ts
│   ├── Payment.ts
│   └── Notification.ts
├── middleware.ts                        # Route protection by role
├── .env.local
└── seed.ts                             # Admin seed script
```

---

## 4. MongoDB Data Models

### `User`
```ts
{
  _id: ObjectId,
  name: string,
  email: string,
  passwordHash: string,
  role: "admin" | "tutor" | "student",
  createdAt: Date,
  isArchived: boolean        // soft delete
}
```

### `Class`
```ts
{
  _id: ObjectId,
  title: string,
  studentId: ObjectId,       // ref User
  tutorId: ObjectId,         // ref User
  studentFeePerSession: number,
  tutorPayPerSession: number,
  adminCommissionPerSession: number,
  currency: string,          // inherited from settings at time of creation
  createdAt: Date,
  isArchived: boolean
}
```

### `Session`
```ts
{
  _id: ObjectId,
  classId: ObjectId,         // ref Class
  title: string,             // short description
  date: Date,
  time: string,              // "HH:MM"
  durationMinutes: number,
  status: "pending" | "approved",
  createdBy: ObjectId,       // tutorId
  approvedAt: Date | null,
  isArchived: boolean
}
```

### `Payment`
```ts
{
  _id: ObjectId,
  classId: ObjectId,
  month: string,             // "2025-06" (YYYY-MM)
  type: "student" | "tutor",
  targetUserId: ObjectId,
  totalAmount: number,
  isPaid: boolean,
  markedPaidAt: Date | null,
  markedPaidBy: ObjectId     // adminId
}
```

### `Notification`
```ts
{
  _id: ObjectId,
  recipientId: ObjectId,
  message: string,
  link: string,              // e.g. "/tutor/classes/abc123"
  isRead: boolean,
  createdAt: Date
}
```

### `Settings` (single document, admin-owned)
```ts
{
  _id: ObjectId,
  currency: string,          // e.g. "INR", "USD"
  currencySymbol: string,    // e.g. "₹", "$"
  academyName: string
}
```

---

## 5. Authentication & Authorization

- **NextAuth.js v5** with `CredentialsProvider`
- Passwords hashed with `bcryptjs`
- Session stores `{ id, name, email, role }` in JWT
- `middleware.ts` protects routes:
  - `/admin/*` → role must be `"admin"`
  - `/tutor/*` → role must be `"tutor"`
  - `/student/*` → role must be `"student"`
  - Redirect to `/login` if unauthenticated
- **Seeding**: Run `npx ts-node seed.ts` to create the single admin account (email + password from `.env.local`)

---

## 6. Feature-by-Feature API & Page Spec

---

### 6.1 Admin — User Management

**Create User**
- Route: `POST /api/users`
- Body: `{ name, email, password, role: "tutor"|"student" }`
- Action: Hash password, insert User document
- UI: "Add User" button → `CreateUserModal` with role toggle (Student / Tutor)

---

### 6.2 Admin — Class Management

**Create Class**
- Route: `POST /api/classes`
- Body: `{ title, studentId, tutorId, studentFeePerSession, tutorPayPerSession, adminCommissionPerSession }`
- Action: Insert Class. Create two `Notification` records: one for tutor, one for student ("You have been added to class: [title]")
- UI: `CreateClassModal` — dropdowns for student/tutor filtered by role, number inputs for fees
- Can be triggered from: Admin top-level Classes page, or from inside a Tutor detail page

**Archive Class**
- Route: `PATCH /api/classes/[classId]` `{ isArchived: true }`
- Soft deletes — still visible in history but greyed out

---

### 6.3 Admin — Students View (`/admin/students`)

**Page layout:**
- Table of all non-archived students
- Columns: Name | Enrolled Date | Total Fees Due This Month | Actions
- "Total Fees Due This Month" = sum of `(studentFeePerSession × approved session count)` across all classes for current month
- Click a row → expands to show that student's enrolled classes
- Click a class → show session history table

**Session History Table:**
- Columns: Session Title | Date | Time | Duration | Status (Approved / Pending)

**Payment Tracking:**
- Per class per month: show total amount + `PaymentStatusButton` ("Mark as Paid" / "Paid ✓")
- Persisted in `Payment` collection

---

### 6.4 Admin — Tutors View (`/admin/tutors`)

Same expandable pattern as Students.

**Columns:** Name | Enrolled Date | Total Payment Due This Month

- Expand tutor → see classes → inside each class: session history + payment status button
- "Add New Class" button inside tutor expand panel (pre-fills tutorId in modal)

---

### 6.5 Admin — Settings (`/admin/settings`)

- Currency selector (common currencies + custom input)
- Academy name
- Saved to `Settings` collection (upsert single doc)

---

### 6.6 Tutor — Dashboard (`/tutor`)

**Top section:** Total earnings current month (sum across all classes)
- Month navigator (← May 2025 →) to browse past months

**Classes section:** Cards for each active class
- Card shows: Class title, Student name, Rate per session, Approved sessions this month, Earnings this month
- Click → `/tutor/classes/[classId]`

---

### 6.7 Tutor — Class Detail (`/tutor/classes/[classId]`)

- Class info header (title, student, rate)
- Monthly earnings for selected month
- Session list table: Title | Date | Time | Duration | Status
- **"Add Session"** button → `CreateSessionModal`
  - Fields: Title/Description, Date, Time, Duration (minutes)
  - On submit: inserts Session (status: pending), creates Notification for student
- Tutor can **edit** a pending session (all fields editable until student approves)
- Tutor can **delete** a pending session

---

### 6.8 Student — Dashboard (`/student`)

- Focus: Classes, not fees (fees shown subtly)
- Classes grid: each card shows class title, tutor name, pending approvals badge
- Total fees current month shown as a small summary chip at the top (not prominent)
- Month navigator

---

### 6.9 Student — Class Detail (`/student/classes/[classId]`)

- Session list: Title | Date | Time | Duration | Status
- Pending sessions show **"Approve"** button
- On approve: PATCH session status → "approved", create Notification for tutor ("Student approved session: [title]")
- Fees for current month shown at bottom of page

---

## 7. In-App Notifications

**Storage:** `Notification` collection per user

**Bell icon in TopBar:**
- Shows count of unread notifications
- Dropdown lists recent notifications with message + link
- Click notification → navigate to link + mark as read
- "Mark all as read" button

**Triggers:**
| Event | Recipient | Message |
|---|---|---|
| Class created | Tutor | "You have been assigned to class: [title]" |
| Class created | Student | "You have been enrolled in class: [title]" |
| Session created by Tutor | Student | "New session added in [class title]: [session title]" |
| Session approved by Student | Tutor | "Session approved: [session title] in [class title]" |

**API:**
- `GET /api/notifications` — returns unread for logged-in user
- `PATCH /api/notifications` — mark as read (single or all)

---

## 8. Month Navigation & Earnings Calculation

All earnings/fees pages support a month navigator component:

```
← April 2025    May 2025    →
```

**Earnings logic (computed on server, not stored):**
- Filter sessions by `classId` + `date` within selected month + `status === "approved"`
- Tutor earnings for a class = `count × tutorPayPerSession`
- Student fees for a class = `count × studentFeePerSession`
- Admin commission for a class = `count × adminCommissionPerSession`

**Payment status** (stored in `Payment` collection):
- Keyed by `classId + month + type`
- Admin toggles isPaid per class per month

---

## 9. Middleware & Route Protection

```ts
// middleware.ts
export function middleware(req) {
  const token = getToken(req)
  const path = req.nextUrl.pathname

  if (!token) return redirect('/login')
  if (path.startsWith('/admin') && token.role !== 'admin') return redirect('/')
  if (path.startsWith('/tutor') && token.role !== 'tutor') return redirect('/')
  if (path.startsWith('/student') && token.role !== 'student') return redirect('/')
}
```

After login, redirect by role:
- `admin` → `/admin`
- `tutor` → `/tutor`
- `student` → `/student`

---

## 10. Seed Script

```ts
// seed.ts
// Run once: npx ts-node seed.ts
// Creates the single admin user from .env.local
// ENV vars needed: ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME, MONGODB_URI
```

---

## 11. Environment Variables (`.env.local`)

```
MONGODB_URI=
NEXTAUTH_SECRET=
NEXTAUTH_URL=http://localhost:3000
ADMIN_EMAIL=admin@academy.com
ADMIN_PASSWORD=yourpassword
ADMIN_NAME=Academy Admin
```

---

## 12. shadcn/ui Components to Install

```bash
npx shadcn-ui@latest init
npx shadcn-ui@latest add button input label card table badge
npx shadcn-ui@latest add dialog dropdown-menu select separator avatar
npx shadcn-ui@latest add toast popover command
```

---

## 13. Build Order (Recommended Phases)

### Phase 1 — Foundation
1. Init Next.js app, install shadcn/ui, connect MongoDB
2. Create all Mongoose models
3. Implement NextAuth credentials auth
4. Write seed script, create admin user
5. Build shared layout (Sidebar, TopBar, role-based nav)
6. Implement middleware route protection

### Phase 2 — Admin Core
7. Admin: Create User (student/tutor) modal + API
8. Admin: Create Class modal + API
9. Admin: Students list page with expandable rows
10. Admin: Tutors list page with expandable rows
11. Admin: Session history view inside class
12. Admin: Settings page (currency config)

### Phase 3 — Tutor & Student
13. Tutor: Dashboard with earnings summary + month nav
14. Tutor: Class detail + session list
15. Tutor: Create/edit/delete session modal + API
16. Student: Dashboard with classes grid
17. Student: Class detail + approve session button

### Phase 4 — Notifications & Payments
18. Notification system (DB, API, bell component)
19. Trigger notifications on all relevant events
20. Payment tracking (Mark as Paid button + API)

### Phase 5 — Polish
21. Loading states, empty states, error handling
22. Toast feedback on all mutations
23. Mobile responsiveness pass
24. Soft delete / archive flows
25. Final UI consistency pass

---

## 14. Key Rules to Tell Cursor

Include these as a `RULES.md` or paste into Cursor's system prompt:

```
- Use Next.js 14 App Router only. No pages/ directory.
- All DB calls happen in Server Components or Route Handlers only. No client-side DB access.
- Use Mongoose for all MongoDB interactions. Define models in /models/.
- Use shadcn/ui for all UI components. Do not use any other component library.
- Use server actions or API routes for mutations. Prefer API routes for clarity.
- All monetary values stored as plain numbers (no formatting in DB).
- formatCurrency() in lib/utils.ts handles all display formatting using settings currency.
- Soft delete only — never permanently delete Users, Classes, or Sessions.
- Role check in every API route using getServerSession(). Never trust client-sent role.
- Notifications are fire-and-forget — never block a mutation waiting for notification insert.
- Keep components small and single-purpose. Colocate page-specific components near their page.
```

---

## 15. Commission Display Note

The admin commission field is stored per class but only shown in the Admin views. It is never exposed in Tutor or Student API responses. Ensure API routes for `/tutor` and `/student` never return `adminCommissionPerSession`.