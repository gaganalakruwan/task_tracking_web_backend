# TeamSync

A project & task tracking platform with a backend API and web app.

| Part | Technology |
|------|-----------|
| Backend API | NestJS + PostgreSQL |
| Web App | Next.js |

> 📱 **Mobile app** is submitted as a separate repository. See the mobile repo's own README for setup instructions.

---

## What You Need to Install First

Before running anything, install these four tools. Click each link and follow their installer:

### 1. Node.js (version 20 or higher)
Download from: https://nodejs.org/en/download  
→ Choose the **LTS** version → run the installer → click Next until done.

Verify it worked — open Terminal (Mac) or Command Prompt (Windows) and type:
```bash
node --version
```
You should see something like `v20.11.0`. If you do, Node.js is installed.

---

### 2. pnpm (package manager)
After Node.js is installed, run this in your Terminal:
```bash
npm install -g pnpm
```
Verify:
```bash
pnpm --version
```
You should see a version number like `9.0.0`.

---

### 3. Docker Desktop
Download from: https://www.docker.com/products/docker-desktop/  
→ Download for your operating system → run the installer → open Docker Desktop and wait until it says **"Docker is running"** in the bottom left corner.

> Docker is what runs the database. Make sure Docker Desktop is open and running before the next steps.

---

### 4. Git
Download from: https://git-scm.com/downloads  
→ Run the installer → keep all default options.

Verify:
```bash
git --version
```

---

## Step 1 — Download the Project

Open Terminal (Mac: press `Cmd + Space`, type "Terminal") or Command Prompt (Windows).

Run these commands one at a time:

```bash
git clone <YOUR_REPO_URL> teamsync
```
```bash
cd teamsync
```
```bash
pnpm install
```

> `pnpm install` downloads all the code libraries the project needs. It may take 2–3 minutes.

---

## Step 2 — Set Up the Configuration Files

Run these three commands to create your local configuration files:

```bash
cp .env.example .env
```

```bash
cp apps/backend/.env.example apps/backend/.env
```

```bash
cp apps/web/.env.example apps/web/.env.local
```

> These commands copy the example settings into the real config files. You do **not** need to edit anything — the defaults work for local development out of the box.

**What each file controls:**

| File | What it configures |
|------|--------------------|
| `.env` | Used by Docker Compose to start Postgres and the API container |
| `apps/backend/.env` | Used when running the backend directly with `pnpm dev:backend` |
| `apps/web/.env.local` | Which URL the web app uses to reach the backend API |

> ⚠️ These files are **not** committed to git because they can contain secrets. That is why you need to create them from the `.env.example` templates.

---

## Step 3 — Start the Database and Backend API

Make sure **Docker Desktop is open and running**, then run:

```bash
docker compose up
```

This will:
1. Download and start a PostgreSQL database
2. Build and start the backend API

**Wait until you see this line in the terminal:**
```
api  | [NestApplication] Nest application successfully started
```

This means the backend is running. Do not close this terminal window.

✅ Backend API is now running at: **http://localhost:3000**  
✅ API Documentation (Swagger): **http://localhost:3000/api/docs**

---

## Step 4 — Add Demo Data (Seed the Database)

Open a **new Terminal window** (keep the previous one running), then run:

```bash
cd teamsync
cd apps/backend
npx prisma db seed
```

> This creates demo users, a project, and tasks in the database so you have something to look at.

**Demo login accounts created:**

| Email | Password | Role |
|-------|----------|------|
| `admin@teamsync.com` | `Password123!` | Admin |
| `manager@teamsync.com` | `Password123!` | Manager |
| `member@teamsync.com` | `Password123!` | Member (mobile app only) |

---

## Step 5 — Run the Web App

In the same new terminal window, go back to the project root:

```bash
cd ../..
```

Then start the web app:

```bash
pnpm dev:web
```

**Wait until you see:**
```
▲ Next.js 14.x.x
- Local: http://localhost:3001
```

✅ Web app is now running at: **http://localhost:3001**

Open your browser and go to **http://localhost:3001**

Log in with:
- Email: `manager@teamsync.com`
- Password: `Password123!`

---

## Step 6 — Run the Mobile App

The mobile app requires one extra step — finding your computer's IP address so your phone can connect to the backend.

### 6.1 Find your computer's IP address

**On Mac:** Open Terminal and run:
```bash
ipconfig getifaddr en0
```
You will see something like: `192.168.1.44` — copy this number.

**On Windows:** Open Command Prompt and run:
```bash
ipconfig
```
Look for **IPv4 Address** under your Wi-Fi adapter. It looks like `192.168.1.44`.

> ⚠️ Your phone must be connected to the **same Wi-Fi network** as your computer.

---

### 6.2 Update the IP address in the mobile app

Open the file `task/src/lib/api.ts` in any text editor.

Find this line:
```typescript
export const API_BASE_URL = 'http://192.168.1.44:3000/api';
```

Replace `192.168.1.44` with **your own IP address** from the step above. Save the file.

---

### 6.3 Install Expo Go on your phone

- **iPhone:** Search "Expo Go" on the App Store and install it
- **Android:** Search "Expo Go" on the Google Play Store and install it

---

### 6.4 Start the mobile app

Open a **new Terminal window**, then run:

```bash
cd teamsync/task
yarn install
npx expo start --clear
```

> `yarn install` may take 1–2 minutes the first time.

A **QR code** will appear in the terminal.

- **iPhone:** Open the Camera app and point it at the QR code → tap the notification that appears
- **Android:** Open the Expo Go app → tap "Scan QR code" → point at the QR code

The app will load on your phone in about 30 seconds.

Log in with:
- Email: `member@teamsync.com`
- Password: `Password123!`

> Note: Only **Member** accounts can log in to the mobile app. Admin and Manager accounts use the web app.

---

## How to Stop Everything

To stop the backend and database:
1. Go to the terminal where `docker compose up` is running
2. Press `Ctrl + C`
3. Then run:
```bash
docker compose down
```

To stop the web app or mobile app:
- Go to their terminal and press `Ctrl + C`

---

## Restarting After You've Already Set It Up

Next time you want to run the project (you don't need to install anything again):

**Terminal 1 — Backend:**
```bash
cd teamsync
docker compose up
```

**Terminal 2 — Web App:**
```bash
cd teamsync
pnpm dev:web
```

**Terminal 3 — Mobile App (optional):**
```bash
cd teamsync/task
npx expo start --clear
```

---

## Troubleshooting

**"docker: command not found"**  
→ Docker Desktop is not installed or not open. Open Docker Desktop first.

**"docker compose up" shows an error about ports**  
→ Something else is using port 3000 or 5434. Close other applications and try again.

**The web app shows "Failed to fetch" or a network error**  
→ Make sure `docker compose up` is still running in another terminal.

**The mobile app shows "Network request failed"**  
→ Check that your phone and computer are on the same Wi-Fi. Double-check the IP address in `task/src/lib/api.ts`.

**"pnpm: command not found"**  
→ Run `npm install -g pnpm` first.

**Database seed fails with "already exists" error**  
→ The seed was already run. This is fine — skip this step.

---

## Quick Reference

| URL | What it is |
|-----|-----------|
| http://localhost:3000 | Backend API |
| http://localhost:3000/api/docs | Swagger API documentation |
| http://localhost:3001 | Web app |

---

## Project Files Overview

```
teamsync/
├── apps/
│   ├── backend/     ← NestJS backend API + database schema
│   └── web/         ← Next.js web application
├── task/            ← React Native mobile app (Expo)
├── docker-compose.yml  ← Starts the database + API with one command
├── .env.example     ← Configuration template
├── ARCHITECTURE.md  ← AWS cloud deployment plan
└── README.md        ← This file
```

---

## Architecture Decisions

### JWT Token Storage (Web App)
Tokens are stored in **memory + an httpOnly cookie** instead of `localStorage`. `localStorage` is accessible by any JavaScript on the page — an XSS attack would expose the token. An `httpOnly` cookie cannot be read by JavaScript at all. The access token lives in memory and the refresh token in a secure cookie, giving XSS protection while keeping the login experience smooth.

### Data Fetching (Web App)
The web app uses **SWR** for loading data from the API. SWR automatically refreshes data when you switch browser tabs, deduplicates simultaneous requests, and handles loading/error states with minimal code. It is a better fit for this kind of interactive dashboard than manually managing `useEffect` and `useState`.

### Offline Cache (Mobile App)
**Zustand** with `AsyncStorage` stores the last successful task fetch on the device. When the phone loses internet, the app shows the cached tasks with a yellow "Showing cached data" banner. When the connection returns, fresh data replaces the cache automatically.

---

## Part D — Database Design

### Entity Relationship Diagram

```mermaid
erDiagram
    User {
        string id PK
        string email UK
        string passwordHash
        string name
        Role role
        string hashedRefreshToken
        datetime createdAt
    }

    Project {
        string id PK
        string name
        string description
        string ownerId FK
        datetime createdAt
    }

    ProjectMember {
        string id PK
        string projectId FK
        string userId FK
        ProjectRole role
    }

    Task {
        string id PK
        string projectId FK
        string assigneeId FK
        string title
        string description
        TaskStatus status
        TaskPriority priority
        datetime dueDate
        datetime startedAt
        datetime completedAt
        datetime createdAt
        datetime updatedAt
    }

    Comment {
        string id PK
        string taskId FK
        string authorId FK
        string body
        datetime createdAt
    }

    User ||--o{ Project : "owns"
    User ||--o{ ProjectMember : "belongs to"
    Project ||--o{ ProjectMember : "has members"
    Project ||--o{ Task : "contains"
    User ||--o{ Task : "assigned to"
    Task ||--o{ Comment : "has"
    User ||--o{ Comment : "authors"
```

### Indexing Strategy

At 1M+ rows the `Task` table becomes the primary performance bottleneck. The application queries it along three dimensions: **project scope** (`projectId`), **filter columns** (`status`, `priority`, `assigneeId`), and **sort order** (`dueDate`). Without indexes, each of these queries triggers a full table scan.

**Indexes applied (in `schema.prisma`):**

```prisma
@@index([projectId, status])
@@index([projectId, assigneeId])
@@index([projectId, priority])
@@index([dueDate])
```

`[projectId, status]` — The most common dashboard query is "show all TODO tasks in project X". A composite index on `(projectId, status)` lets Postgres satisfy this with an index range scan instead of filtering 1M rows. `projectId` is the leading column because every task query is scoped to a project first.

`[projectId, assigneeId]` — The mobile app and the assignee filter on the dashboard both query "tasks in project X assigned to user Y". This composite index handles it in O(log n) rather than O(n).

`[projectId, priority]` — Supports priority-based filtering and sorting within a project. Kept separate from the status index because status and priority filters are rarely combined — two narrow indexes outperform one wide composite in this pattern.

`[dueDate]` — Supports global sorting by due date (the mobile task list orders by `dueDate asc`). A single-column index is sufficient here since due-date sorts operate across projects.

As the table grows, `EXPLAIN ANALYZE` on these queries should confirm index-only scans. For active-task queries a partial index (e.g. `WHERE status != 'DONE'`) can further reduce index size.

---

> ⚠️ Never commit `.env` — it is gitignored. Only `.env.example` (with placeholder values) is committed.
