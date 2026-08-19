# AI Student Platform

Your AI-powered career companion. **Learn smarter. Build projects. Prepare for your career.**

A modern, professional, **frontend-only** web app for college students that helps with career
planning, learning, projects, resume building, interview preparation, and AI study assistance.

> Built with **HTML5 + CSS3 + Vanilla JavaScript** only. No frameworks, no backend, no build step.
> All functionality runs in the browser using sample/mock data and `localStorage`.

---

## ✨ Features

| Page | What it does |
|------|--------------|
| **Landing** (`index.html`) | Hero, features, how-it-works, dashboard preview, pricing, responsive nav |
| **Login / Sign Up** | Simulated auth with frontend validation |
| **Onboarding** | 7-step wizard (name, college, course, year, skills, goal, study time) → saved to `localStorage` |
| **Dashboard** (`dashboard.html`) | Greeting, progress ring, interactive tasks, animated skill bars, quick actions |
| **Career Roadmap** (`roadmap.html`) | Visual timeline; mark items Not Started → In Progress → Completed; live progress |
| **Project Generator** (`projects.html`) | Generates a matching project from mock data based on your filters |
| **Resume Builder** (`resume.html`) | Add/remove sections with a **live preview**; print-to-PDF download |
| **Interview Prep** (`interview.html`) | Mock interviewer, questions by type/difficulty, instant feedback |
| **AI Study Assistant** (`assistant.html`) | Chat UI with predefined keyword-based responses |
| **My Courses** (`courses.html`) | AI-matched courses distributed by career goal, year & skills; view/download PDFs |
| **Admin Panel** (`admin.html`) | Passcode-gated staff area to upload courses + PDF materials and manage them |
| **Profile** (`profile.html`) | View & edit your profile; persisted to `localStorage` |
| **Settings** (`settings.html`) | Light/Dark theme toggle, notification preferences, logout |

## 🗂️ Admin panel & AI course distribution

- Open **`admin.html`** (demo passcode: **`admin`** — reachable from the landing footer or Settings → Account).
- Upload a course with a title, category, level, duration, skill tags, **target career goals**, and an optional **PDF** (up to 15 MB).
- Course metadata is stored in `localStorage`; PDF files are stored in the browser's **IndexedDB** (so larger files work without a backend).
- On the student **My Courses** page, a lightweight matcher (`matchCourses()`) scores every course against the signed-in student's **career goal**, **study year** (→ level) and **skills**, then distributes them best-match-first with a "why this matched" reason. Attached PDFs can be viewed or downloaded in-browser.

> Everything is frontend-only — the "AI distribution" is a transparent scoring function, and all data lives in the visitor's own browser.

## 🎨 Highlights

- Light & **Dark mode** (saved across sessions)
- Fully **responsive** (desktop, laptop, tablet, mobile) with a hamburger menu and off-canvas sidebar
- Smooth animations, hover states, scroll reveals, animated progress bars
- Data persistence via `localStorage` (profile, tasks, roadmap, resume, settings)

## 📂 Structure

```
ai-student-platform/
├── index.html, login.html, signup.html, dashboard.html, roadmap.html,
│   projects.html, resume.html, interview.html, assistant.html,
│   profile.html, settings.html
├── css/   → style.css, landing.css, auth.css, dashboard.css, responsive.css
├── js/    → main.js, auth.js, dashboard.js, roadmap.js, projects.js,
│            resume.js, interview.js, assistant.js, profile.js
└── assets/ → images/, icons/
```

## 🚀 Run it

No build tools required. Either:

- Open `index.html` directly in your browser, **or**
- Serve the folder (recommended so all links work cleanly):

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

---

_This is a frontend demo project. All data is mock/sample data stored locally in your browser._
