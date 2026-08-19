/* ==========================================================================
   AI Student Platform — courses-data.js
   Shared course data layer used by BOTH the admin panel and the student
   courses page. Frontend-only:
     • Course metadata  -> localStorage  (key: "courses")
     • Course PDF files  -> IndexedDB     (db: "aisp", store: "pdfs")
     • matchCourses()    -> lightweight "AI" recommendation scoring
   ========================================================================== */

/* ---------- Seed data (shown until an admin uploads their own) ---------- */
const SEED_COURSES = [
  {
    id: "seed-python-basics",
    title: "Python Programming Fundamentals",
    category: "Programming",
    level: "Beginner",
    duration: "4 weeks",
    careerGoals: ["AI Engineer", "Software Engineer", "Data Scientist", "Data Analyst"],
    tags: ["Python"],
    description: "Master Python from scratch — variables, loops, functions, and problem solving. The foundation for AI, data science and backend development.",
    hasPdf: false,
    createdAt: 0,
  },
  {
    id: "seed-ml-intro",
    title: "Introduction to Machine Learning",
    category: "Artificial Intelligence",
    level: "Intermediate",
    duration: "6 weeks",
    careerGoals: ["AI Engineer", "Data Scientist"],
    tags: ["Machine Learning", "Python"],
    description: "Understand supervised & unsupervised learning, model evaluation, and build your first ML models with scikit-learn.",
    hasPdf: false,
    createdAt: 0,
  },
  {
    id: "seed-web-dev",
    title: "Modern Web Development",
    category: "Web Development",
    level: "Beginner",
    duration: "5 weeks",
    careerGoals: ["Web Developer", "Software Engineer", "Entrepreneur"],
    tags: ["HTML/CSS", "JavaScript"],
    description: "Build responsive, professional websites with HTML, CSS and JavaScript — no frameworks required.",
    hasPdf: false,
    createdAt: 0,
  },
  {
    id: "seed-sql",
    title: "SQL & Databases for Analysts",
    category: "Data Science",
    level: "Beginner",
    duration: "3 weeks",
    careerGoals: ["Data Analyst", "Data Scientist"],
    tags: ["SQL"],
    description: "Query, join and analyse data with SQL — the essential skill for every data role.",
    hasPdf: false,
    createdAt: 0,
  },
];

/* ==========================================================================
   CourseStore — metadata in localStorage
   ========================================================================== */
const CourseStore = {
  _key: "courses",
  _seeded: "coursesSeeded",

  all() {
    // Seed once so the pages aren't empty on first visit.
    if (!localStorage.getItem(this._seeded)) {
      localStorage.setItem(this._key, JSON.stringify(SEED_COURSES));
      localStorage.setItem(this._seeded, "1");
    }
    try {
      return JSON.parse(localStorage.getItem(this._key)) || [];
    } catch (e) {
      return [];
    }
  },

  save(list) {
    localStorage.setItem(this._key, JSON.stringify(list));
  },

  add(course) {
    const list = this.all();
    list.unshift(course);
    this.save(list);
  },

  update(id, patch) {
    const list = this.all().map((c) => (c.id === id ? { ...c, ...patch } : c));
    this.save(list);
  },

  remove(id) {
    this.save(this.all().filter((c) => c.id !== id));
  },

  get(id) {
    return this.all().find((c) => c.id === id) || null;
  },
};

/* ==========================================================================
   PdfStore — file blobs in IndexedDB (Promise-based)
   ========================================================================== */
const PdfStore = {
  _db: null,

  open() {
    if (this._db) return Promise.resolve(this._db);
    return new Promise((resolve, reject) => {
      const req = indexedDB.open("aisp", 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains("pdfs")) {
          req.result.createObjectStore("pdfs");
        }
      };
      req.onsuccess = () => {
        this._db = req.result;
        resolve(this._db);
      };
      req.onerror = () => reject(req.error);
    });
  },

  async put(id, blob) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("pdfs", "readwrite");
      tx.objectStore("pdfs").put(blob, id);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
  },

  async get(id) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("pdfs", "readonly");
      const req = tx.objectStore("pdfs").get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  },

  async remove(id) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("pdfs", "readwrite");
      tx.objectStore("pdfs").delete(id);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
  },
};

/* ==========================================================================
   matchCourses() — the "AI" that distributes courses per student profile.
   Scores each course against the student's career goal, study year and
   existing skills, then returns them sorted best-first with a reason.
   ========================================================================== */
function matchCourses(profile, courses) {
  profile = profile || {};
  const goal = profile.goal || "";
  const skills = (Array.isArray(profile.skills) ? profile.skills : []).map((s) =>
    s.toLowerCase()
  );
  const year = profile.year || "";

  // Map a study year to the level that best fits it.
  const yearLevel = {
    "1st Year": "Beginner",
    "2nd Year": "Beginner",
    "3rd Year": "Intermediate",
    "4th Year": "Advanced",
  }[year];

  return courses
    .map((course) => {
      let score = 0;
      const reasons = [];

      // Strongest signal: the course targets the student's career goal.
      if (goal && course.careerGoals && course.careerGoals.includes(goal)) {
        score += 6;
        reasons.push(`Matches your goal: ${goal}`);
      }

      // Level appropriate to the student's year.
      if (yearLevel && course.level === yearLevel) {
        score += 3;
        reasons.push(`Right level for ${year}`);
      } else if (course.level === "Beginner") {
        score += 1;
      }

      // Skill relevance: overlap with what the student already knows/needs.
      const courseTags = (course.tags || []).map((t) => t.toLowerCase());
      const overlap = courseTags.filter((t) => skills.includes(t));
      if (overlap.length) {
        score += overlap.length * 2;
        reasons.push(`Builds on: ${overlap.join(", ")}`);
      } else if (courseTags.length && goal) {
        // A skill the student doesn't have yet but the goal needs → skill gap.
        score += 1;
        reasons.push("Closes a skill gap");
      }

      return { course, score, reasons };
    })
    .sort((a, b) => b.score - a.score);
}

/* Human-readable file size */
function formatBytes(bytes) {
  if (!bytes) return "0 KB";
  const kb = bytes / 1024;
  return kb < 1024 ? kb.toFixed(0) + " KB" : (kb / 1024).toFixed(1) + " MB";
}
