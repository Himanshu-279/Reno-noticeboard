# Notice Board

A notice board with full create, read, update and delete (CRUD), built for the
Reno Platforms Web Development Internship assignment. Notices appear as
responsive cards, Urgent notices always float to the top with a red badge, and
everything is persisted in a hosted Postgres database.

- **Live demo:** https://reno-noticeboard.vercel.app
- **Repository:** https://github.com/Himanshu-279/Reno-noticeboard

## Tech stack

- **Next.js** (Pages Router) + React
- **Prisma** as the ORM
- **PostgreSQL** on [Neon](https://neon.tech) (hosted, free tier)
- **Tailwind CSS** for styling
- Deployed on **Vercel**

## Features

- **List** notices as responsive cards — one column on mobile, up to three on desktop.
- **Create** and **edit** through a single form that pre-fills the current values when editing.
- **Delete** with a confirmation step so nothing is removed by accident.
- **Urgent notices** always sit above Normal ones and carry a red badge — sorted in the database query (Prisma `orderBy`), not in the browser.
- **Server-side validation** on every write: required fields can't be empty, `category` and `priority` are constrained, and the publish date must be valid.
- Notices persist in Postgres and survive refreshes and redeploys.

### Notice fields

| Field        | Type                          | Notes                              |
| ------------ | ----------------------------- | ---------------------------------- |
| title        | text                          | required                           |
| body         | text                          | required                           |
| category     | `Exam` / `Event` / `General`  | dropdown                           |
| priority     | `Normal` / `Urgent`           | Urgent sorts to the top            |
| publishDate  | date                          | required, must be a valid date     |
| image        | uploaded image                | optional (bonus)                   |

## API

All writes go through API routes under `pages/api/` using the correct HTTP methods
and status codes. Validation lives inside the routes, not only in the browser.

| Method | Route                | Purpose                                            |
| ------ | -------------------- | -------------------------------------------------- |
| GET    | `/api/notices`       | list all notices, Urgent-first                      |
| POST   | `/api/notices`       | create a notice (`201`, `400` on invalid input)     |
| GET    | `/api/notices/[id]`  | fetch one notice (`404` if missing)                 |
| PUT    | `/api/notices/[id]`  | update a notice                                     |
| DELETE | `/api/notices/[id]`  | delete a notice (`204`)                             |

## Run locally

**Prerequisites:** Node.js 18+ and npm.

```bash
# 1. Install dependencies
npm install

# 2. Add your database URL
cp .env.example .env
#   then edit .env and paste your Neon/Postgres connection string:
#   DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"

# 3. Create the Notice table
npm run db:push      # runs `prisma db push`

# 4. Start the dev server
npm run dev
```

Open http://localhost:3000.

> A local SQLite file won't work once deployed (Vercel resets its filesystem),
> so a hosted Postgres such as Neon is used.

## Project structure

```
pages/
  index.js               # notice list (server-rendered)
  notices/
    new.js               # add form
    edit/[id].js         # edit form (loads existing values)
  api/notices/
    index.js             # GET list, POST create
    [id].js              # GET / PUT / DELETE one notice
components/
  NoticeCard.js          # card UI + inline delete confirmation
  NoticeForm.js          # shared add/edit form
lib/
  prisma.js              # Prisma client singleton
  validation.js          # shared server-side validation
prisma/
  schema.prisma          # Notice model
```

## How Urgent-first ordering works

The list is ordered in the database, never in the browser:

```js
orderBy: [{ priority: "desc" }, { publishDate: "desc" }]
```

Because `"Urgent"` sorts after `"Normal"` alphabetically, descending puts every
Urgent notice above the Normal ones, newest first within each group. Doing it in
the Prisma query keeps it correct no matter where the data is rendered from.

## Deployment

The app is deployed on Vercel from this repository. The only extra step is
setting a `DATABASE_URL` environment variable to the Neon connection string in
the Vercel project settings (use Neon's pooled connection string for serverless).
`postinstall` runs `prisma generate`, so the Prisma client is built during deploy.

## What I'd improve with more time

- **Pagination, search and category filters** for once the list grows.
- **Authentication** so only staff can post or edit, plus a richer text editor
  for the body.
- **Optimistic updates and toast feedback** for a smoother editing experience.
- **Prisma migrations** instead of `db push` for a reviewable schema history.
- **External image storage** (e.g., Vercel Blob or S3) so images are served via CDN
  instead of stored as base64 in the database row.

## How I used AI

AI tools are permitted for this assignment, and I used an AI assistant
(Claude) as a pair-programmer while building this. Specifically it helped me:

- scaffold the project and wire up Prisma with Neon;
- draft and review the API routes, validation and UI components;
- debug a Prisma version issue — the newest Prisma 7 changed its configuration
  model, so I pinned the stable v6 that matches the documented setup;
- write this README and the local test cases.

The design decisions (schema, API shape, Urgent-first ordering, server-side
validation) are mine, and I read and understood every line before keeping it. I
tested the app end to end — create, read, update, delete, validation and the
Urgent ordering — locally before deploying.
