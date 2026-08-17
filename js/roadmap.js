/* ==========================================================================
   AI Student Platform — roadmap.js
   Renders the AI Engineer roadmap, lets users cycle each item's status
   (Not Started -> In Progress -> Completed), and tracks overall progress.
   ========================================================================== */

const ROADMAP = [
  {
    title: "Stage 1 — Foundations",
    sub: "Build the fundamentals you'll rely on everywhere.",
    items: ["Python", "Git & GitHub", "Mathematics"],
  },
  {
    title: "Stage 2 — Data",
    sub: "Learn to wrangle, query and visualise data.",
    items: ["NumPy", "Pandas", "SQL", "Data Visualization"],
  },
  {
    title: "Stage 3 — Machine Learning",
    sub: "Core ML concepts and how to evaluate models.",
    items: ["Supervised Learning", "Unsupervised Learning", "Model Evaluation"],
  },
  {
    title: "Stage 4 — Deep Learning",
    sub: "Neural networks and modern frameworks.",
    items: ["Neural Networks", "PyTorch/TensorFlow", "Computer Vision", "NLP"],
  },
  {
    title: "Stage 5 — Generative AI",
    sub: "Where the industry is heading right now.",
    items: ["LLMs", "Prompt Engineering", "RAG", "AI Agents"],
  },
  {
    title: "Stage 6 — Career",
    sub: "Turn skills into offers.",
    items: ["Projects", "GitHub", "Resume", "Interview", "Internship"],
  },
];

const STATUS_CYCLE = ["not-started", "in-progress", "completed"];
const STATUS_LABEL = {
  "not-started": "Not Started",
  "in-progress": "In Progress",
  completed: "Completed",
};

function loadRoadmapState() {
  return Store.get("roadmapStatus", {});
}

function totalItems() {
  return ROADMAP.reduce((n, s) => n + s.items.length, 0);
}

function updateRoadmapProgress() {
  const state = loadRoadmapState();
  const total = totalItems();
  const completed = Object.values(state).filter((s) => s === "completed").length;
  const pct = total ? Math.round((completed / total) * 100) : 0;

  const ring = document.querySelector(".progress-ring");
  if (ring) {
    ring.style.setProperty("--pct", pct);
    const strong = ring.querySelector("strong");
    if (strong) strong.textContent = pct + "%";
  }
  const pctText = document.getElementById("rm-pct");
  if (pctText) pctText.textContent = pct + "%";
  const countText = document.getElementById("rm-count");
  if (countText) countText.textContent = `${completed} of ${total} skills completed`;
}

function renderRoadmap() {
  const timeline = document.getElementById("timeline");
  if (!timeline) return;
  const state = loadRoadmapState();

  timeline.innerHTML = ROADMAP.map((stage) => {
    const items = stage.items
      .map((name) => {
        const key = name.toLowerCase();
        const status = state[key] || "not-started";
        return `
        <div class="rm-item">
          <span class="rm-name">${name}</span>
          <button class="rm-status" data-key="${key}" data-status="${status}">
            ${STATUS_LABEL[status]}
          </button>
        </div>`;
      })
      .join("");
    const allDone = stage.items.every(
      (n) => (state[n.toLowerCase()] || "not-started") === "completed"
    );
    return `
      <div class="stage ${allDone ? "complete" : ""}">
        <div class="stage-title">${stage.title}</div>
        <div class="stage-sub">${stage.sub}</div>
        <div class="stage-items">${items}</div>
      </div>`;
  }).join("");

  timeline.querySelectorAll(".rm-status").forEach((btn) => {
    btn.addEventListener("click", () => {
      const state = loadRoadmapState();
      const key = btn.dataset.key;
      const cur = state[key] || "not-started";
      const next = STATUS_CYCLE[(STATUS_CYCLE.indexOf(cur) + 1) % STATUS_CYCLE.length];
      state[key] = next;
      Store.set("roadmapStatus", state);
      renderRoadmap(); // re-render to refresh stage completion state
      updateRoadmapProgress();
    });
  });

  updateRoadmapProgress();
}

document.addEventListener("DOMContentLoaded", renderRoadmap);
