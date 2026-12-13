<div align="center">

# ApplyBoard

**A job and internship application tracker with an AI assistant.**
Import a job ad from a link, see how well your CV matches it, write the cover letter, and never miss a deadline.

[**Live demo**](https://applyboard-rouge.vercel.app) · [API docs (Swagger)](https://applyboard-api.onrender.com/api/docs)

[![CI](https://github.com/zaineb-belkhiria/applyboard/actions/workflows/ci.yml/badge.svg)](https://github.com/zaineb-belkhiria/applyboard/actions/workflows/ci.yml)

![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?logo=tailwindcss&logoColor=white)
![Gemini](https://img.shields.io/badge/Google_Gemini-8E75B2?logo=googlegemini&logoColor=white)

![ApplyBoard board](docs/screenshots/board.png)

</div>

## Try it in one click

Open the [live demo](https://applyboard-rouge.vercel.app) and click **Try the live demo**. You get a sandbox account with 12 realistic applications, an AI analysis and a cover letter already filled in. Nothing to sign up for, and the demo account deletes itself after 24 hours.

> The API runs on Render's free plan and sleeps after 15 minutes without visitors. The first request can take about a minute to wake it up.

## Features

**Track**
- **Kanban board** with drag and drop between Wishlist, Applied, Interview, Offer and Rejected. Cards show alerts (deadline, follow-up, interview soon), the AI match score and how many documents are ready.
- **List view** with search, filters, sorting and pagination.
- **Application page** with all the details, a **timeline** of every status change, and a **document checklist** (CV, cover letter, transcript…).
- **Calendar** of interviews, deadlines and follow-ups, with **.ics export** to Google Calendar, Outlook or Apple Calendar.
- **Dashboard**: response and interview rates, a weekly goal with an 8-week history and a streak, and a list of **next actions** sorted by urgency.

**Import**
- **Paste a job link** and the form fills itself. It uses the official APIs of **Greenhouse** and **Lever**, then the schema.org `JobPosting` data that most job sites publish, then the page's meta tags.
- **Paste any job ad text** and the AI extracts company, position, location, type, deadline, salary and contact.

**AI assistant (Google Gemini)**
- **Match analysis**: a score out of 100, the skills the job asks for (must-have or nice-to-have, in your CV or not), your strengths, and how to handle each gap.
- **Cover letter** in English, French, German or Spanish, following each country's conventions and using only facts from your CV.
- **Translate** any letter with one click.
- **Find the documents** a job ad asks for and add them to the checklist.
- **Profile & CV**: upload a PDF CV (read in the browser with pdf.js), extract your skills by category, and get an honest review of your CV.

**Everywhere**
- Light and dark theme, responsive layout, keyboard-friendly controls.
- Works for any country and any kind of role: internships, student jobs, full-time jobs and theses.

## Screenshots

| | |
|---|---|
| ![Landing page](docs/screenshots/landing.png) | ![Dashboard](docs/screenshots/dashboard.png) |
| **Landing page** with a one-click demo | **Dashboard**: rates, weekly goal, next actions |
| ![Application page](docs/screenshots/application.png) | ![AI assistant](docs/screenshots/ai-assistant.png) |
| **Application page**: details, documents, timeline | **AI assistant**: match analysis and cover letter |
| ![Calendar](docs/screenshots/calendar.png) | ![Profile and CV](docs/screenshots/profile.png) |
| **Calendar** with .ics export | **Profile & CV**: skills, targets, CV review |
| ![Board in dark mode](docs/screenshots/board-dark.png) | ![Application page in dark mode](docs/screenshots/application-dark.png) |
| **Dark mode** | |

## Tech stack

| Part | Tools |
|---|---|
| Frontend | React 19, Vite, React Router 7, TanStack Query 5, Tailwind CSS 4, dnd-kit, lucide-react, pdf.js |
| Backend | Node.js, Express 5, Mongoose 9, zod 4, JSON Web Tokens, bcrypt, express-rate-limit, Swagger UI |
| Database | MongoDB Atlas |
| AI | Google Gemini REST API with structured JSON output |
| Hosting | Vercel (frontend), Render (API) |

## How it works

```mermaid
flowchart LR
    U[Browser<br/>React + TanStack Query] -->|/api/* same origin| V[Vercel<br/>static site + rewrite]
    V -->|proxy| R[Render<br/>Express API]
    R --> M[(MongoDB Atlas)]
    R -->|job ad + CV| G[Google Gemini]
    R -->|import a link| J[Greenhouse / Lever APIs<br/>or the job page]
```

Vercel forwards every `/api/*` request to the API, so the browser only talks to one origin. This keeps the login cookie first-party and avoids CORS problems.

## Engineering decisions

- **Authentication**: the JWT is stored in an **httpOnly, Secure, SameSite cookie**, so JavaScript on the page can never read it. Passwords are hashed with bcrypt.
- **Validation**: every request body and query is checked by a **zod** schema. Unknown fields are removed, so a user cannot set `owner` or the AI results by hand.
- **Ownership**: every database query is filtered by the logged-in user, so nobody can read or change someone else's application.
- **Rate limiting**: separate limits for login and signup, the AI routes (per user) and the link import.
- **Safe link import (SSRF protection)**: the server resolves the hostname and refuses private or local IP addresses, follows redirects by hand and checks each one, and limits the time and the size of the download.
- **Prompt-injection guard**: job ads and CVs are untrusted text. They are wrapped in tags the model is told to treat as data only, and every AI answer is validated, trimmed and clamped on the server before it is saved.
- **Reliable AI calls**: structured JSON output with a schema, retries with backoff when the model is busy (429/500/503), a fallback model, a 90-second timeout, and detection of truncated answers.
- **Demo accounts** expire by themselves thanks to a MongoDB **TTL index**: no cron job is needed.
- **Fast UI**: optimistic updates for drag and drop and for the checklist, so the screen changes at once and rolls back if the server refuses.
- **XSS**: links must start with `http://` or `https://`, so a `javascript:` link can't be saved. (A test caught this one: the first version accepted it.)

## API overview

Full interactive documentation: [`/api/docs`](https://applyboard-api.onrender.com/api/docs)

| Method | Route | What it does |
|---|---|---|
| POST | `/api/auth/signup` · `/login` · `/logout` · `/demo` | Account and session |
| GET | `/api/auth/me` | The logged-in user |
| GET, POST | `/api/applications` | List (search, filters, pages) / create |
| GET, PATCH, DELETE | `/api/applications/:id` | One application |
| GET | `/api/applications/board` | All cards grouped by status |
| PATCH | `/api/applications/:id/move` | Drag and drop: new status and position |
| GET | `/api/applications/stats` | Dashboard numbers and next actions |
| POST | `/api/applications/:id/analyze` | AI match analysis |
| POST | `/api/applications/:id/cover-letter` | AI cover letter |
| POST | `/api/applications/:id/checklist/suggest` | AI finds the documents in the job ad |
| POST | `/api/import` | Import a job from a link |
| POST | `/api/ai/extract` · `/translate` · `/cv/skills` · `/cv/review` | Other AI tools |
| GET, PATCH | `/api/profile` | Profile, CV and weekly goal |

## Run it locally

You need **Node.js 22+** and a MongoDB database (local, or a free MongoDB Atlas cluster).

```bash
git clone https://github.com/zaineb-belkhiria/applyboard.git
cd applyboard

# 1. API
cd backend
npm install
cp .env.example .env      # then fill in the values (see below)
npm run dev               # http://localhost:5000  ·  docs: /api/docs

# 2. Frontend (in a second terminal)
cd frontend
npm install
npm run dev               # http://localhost:5173
```

### Environment variables (`backend/.env`)

| Name | Example | What it is |
|---|---|---|
| `PORT` | `5000` | Port of the API |
| `MONGO_URI` | `mongodb://127.0.0.1:27017/applyboard` | MongoDB connection string |
| `JWT_SECRET` | a long random string | Signs the login tokens |
| `JWT_EXPIRES_IN` | `7d` | How long a login lasts |
| `CLIENT_URL` | `http://localhost:5173` | The frontend's address (CORS) |
| `NODE_ENV` | `development` | `production` on the server |
| `GEMINI_API_KEY` | from Google AI Studio | Only needed for the AI features |

Never commit `.env`: it is listed in `.gitignore`.

## Tests

```bash
cd backend && npm test     # 24 API tests: Vitest + Supertest on a real MongoDB
cd frontend && npm test    # unit tests for dates and the .ics export
```

The API tests use a separate database called `applyboard_test`, which they empty before and after. Your real data is never touched.
The AI tests replace Gemini with a fake answer, so they are free and always give the same result.

What they check: sign-up, login and the httpOnly cookie; that nobody can read or change someone else's applications; validation;
search, filters and pages; drag and drop order; the timeline history; the dashboard numbers; SSRF protection on link import;
cleaning of AI answers; and the document suggestions.

**GitHub Actions** runs all of it, plus lint and the production build, on every push ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).
The backend job starts its own MongoDB container.

## Project structure

```
applyboard/
├── .github/workflows/ci.yml  tests + lint + build on every push
├── backend/
│   ├── server.js
│   ├── tests/                API tests (Vitest + Supertest)
│   └── src/
│       ├── app.js            Express app: security, routes, errors
│       ├── config/           database connection
│       ├── constants/        statuses, types, languages, profile fields
│       ├── controllers/      what each route does
│       ├── docs/             Swagger description
│       ├── middleware/       auth, validation, rate limits
│       ├── models/           User, Application (Mongoose)
│       ├── routes/
│       ├── services/         Gemini client, prompts, safe fetch, import adapters, demo data
│       └── validators/       zod schemas
└── frontend/
    └── src/
        ├── api/              fetch wrapper + one file per resource
        ├── components/       UI pieces (board, dashboard, profile, timeline, checklist…)
        ├── context/          auth and theme
        ├── hooks/            TanStack Query hooks
        ├── lib/              dates, constants, .ics export, shared styles (+ unit tests)
        └── pages/            one file per screen
```

## What's next

- E-mail reminders for deadlines and follow-ups
- Share a read-only board with a mentor

## Author

Built by **Zaineb Belkhiria** · [GitHub](https://github.com/zaineb-belkhiria)
