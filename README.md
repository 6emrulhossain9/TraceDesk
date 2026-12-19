# TraceDeck

**Build Skills. Track Progress. Prove Your Potential.**

TraceDeck is a personal cybersecurity, learning, career, and productivity operating system built with Next.js 15 App Router, TypeScript, Tailwind CSS v4, PostgreSQL (Cloud SQL + Drizzle ORM), Firebase Authentication, and server-side Gemini mentoring.

## Modules

- **Command Center** (`/dashboard`): Live summary metrics, daily missions CRUD, 7-day Recharts activity chart, active projects, and quick actions.
- **Skills & Roadmaps** (`/skills`, `/skills/[id]`, `/roadmaps`): 14 default cybersecurity/CS categories, proficiency gap tracking, evidence logs, and 6 editable roadmap tracks.
- **Cybersecurity Lab Journal** (`/labs`, `/labs/[id]`): Structured writeups, defensive security report findings, Markdown preview with copyable code blocks, and Markdown export.
- **Knowledge Vault** (`/knowledge`, `/knowledge/[id]`): Technical notes, commands, cheat sheets, favorites, tags, archiving, and Markdown export.
- **Projects & Public Portfolio** (`/projects`, `/projects/[id]`, `/portfolio`): Milestones, tasks, tech stack, and a public view projecting only explicitly published project fields.
- **Career Hub** (`/career`, `/career/applications`, `/career/interviews`, `/career/education`): Job/internship pipeline, interview prep checklists, career goals, and education applications.
- **Productivity** (`/productivity`, `/productivity/tasks`, `/productivity/goals`, `/productivity/habits`, `/productivity/focus`): Tasks, goal milestones, habit streaks, and Pomodoro focus timer.
- **AI Personal Mentor** (`/ai-mentor`): Server-side `@google/genai` mentoring with opt-in workspace context checkboxes and prompt-injection boundaries.
- **Analytics & Settings** (`/analytics`, `/settings`, `/profile`): Cross-module Recharts analytics, light/dark themes, starter template import/removal, JSON/CSV export, and account deletion.

## Architecture & Persistence

- **Frontend**: Next.js 15 App Router, React 19, Tailwind CSS v4 with custom light/dark CSS variables (`--td-*`), Lucide icons, Recharts.
- **Database**: PostgreSQL (Cloud SQL) via Drizzle ORM (`src/db/schema.ts`, 27 normalized tables with UUID keys, cascading foreign keys, and indexes).
- **Auth**: Firebase Google Sign-In on the client with server-side Bearer ID token verification via `firebase-admin`. Unauthenticated users can explore a clearly labeled local **Template Preview Sandbox** stored in `localStorage` without bypassing private API authentication.
- **AI Mentor**: Server-side route (`POST /api/ai/mentor`) calling `@google/genai` `ai.interactions.create` with `store: false` and `process.env.GEMINI_API_KEY`. Returns HTTP 503 honestly when unconfigured instead of mocking replies.

## Environment Variables

Configure these in your environment (see `.env.example`):

- `GEMINI_API_KEY` — Server-only Gemini API key for `/api/ai/mentor`.
- `APP_URL` — Public base URL of the running application.
- `SQL_HOST` — PostgreSQL host.
- `SQL_DB_NAME` — PostgreSQL database name.
- `SQL_USER` / `SQL_PASSWORD` — Runtime database credentials.
- `SQL_ADMIN_USER` / `SQL_ADMIN_PASSWORD` — Schema migration credentials used by `src/db/drizzle.config.ts`.

## Local Development & Verification

```bash
npm install
npx tsx --test lib/domain.test.ts
npm run lint
npm run build
```

## Security Safeguards

- Private `/api/*` routes enforce Firebase ID token verification and row-level ownership (`eq(table.userId, profile.id)`).
- Request payloads are validated with Zod; external URLs are sanitized to `http:` or `https:` only.
- Public portfolio endpoint (`GET /api/portfolio`) projects strictly public-safe fields where `isPublic = true`.
- AI Mentor wraps user-selected context inside an `AUTHORIZED_CONTEXT` boundary and instructs the model to treat it as untrusted data.
- Parameterized Drizzle ORM queries prevent SQL injection; no `dangerouslySetInnerHTML` is used.

## Known Limitations

- The Template Preview Sandbox stores changes only in the current browser (`localStorage`). Sign in with Google to persist data across devices in PostgreSQL.
- Live AI Mentor responses require `GEMINI_API_KEY` to be configured on the server and an authenticated session in production.
