/* ==========================================================================
   AI Student Platform — dashboard.js
   Interactive tasks, animated progress ring & skill bars, quick actions.
   ========================================================================== */

const DEFAULT_TASKS = [
  { id: "t1", text: "Complete Python Functions", done: false },
  { id: "t2", text: "Learn NumPy Basics", done: false },
  { id: "t3", text: "Solve 5 Coding Problems", done: false },
  { id: "t4", text: "Build Mini AI Project", done: false },
];

const DEFAULT_SKILLS = [
  { name: "Python", pct: 80 },
  { name: "HTML/CSS", pct: 75 },
  { name: "JavaScript", pct: 45 },
  { name: "SQL", pct: 30 },
  { name: "Machine Learning", pct: 20 },
];

function renderTasks() {
  const list = document.getElementById("task-list");
  if (!list) return;
  const tasks = Store.get("tasks", DEFAULT_TASKS);

  list.innerHTML = "";
  tasks.forEach((t) => {
    const item = document.createElement("div");
    item.className = "task" + (t.done ? " done" : "");
    item.innerHTML = `
      <input type="checkbox" id="${t.id}" ${t.done ? "checked" : ""} />
      <label for="${t.id}">${t.text}</label>`;
    const cb = item.querySelector("input");
    cb.addEventListener("change", () => {
      t.done = cb.checked;
      Store.set("tasks", tasks);
      item.classList.toggle("done", cb.checked);
      updateTaskProgress(tasks);
      if (cb.checked) showToast("Nice work! Task completed 🎉");
    });
    list.appendChild(item);
  });
  updateTaskProgress(tasks);
}

function updateTaskProgress(tasks) {
  const done = tasks.filter((t) => t.done).length;
  const badge = document.getElementById("task-count");
  if (badge) badge.textContent = `${done}/${tasks.length} done`;
  const stat = document.getElementById("task-count-stat");
  if (stat) stat.textContent = `${done}/${tasks.length}`;
}

function renderSkills() {
  const box = document.getElementById("skill-list");
  if (!box) return;
  const skills = Store.get("skillLevels", DEFAULT_SKILLS);
  box.innerHTML = skills
    .map(
      (s) => `
    <div class="skill">
      <div class="skill-row"><span>${s.name}</span><span>${s.pct}%</span></div>
      <div class="progress-bar"><span data-pct="${s.pct}"></span></div>
    </div>`
    )
    .join("");
  // animate after paint
  requestAnimationFrame(() => {
    box.querySelectorAll(".progress-bar > span").forEach((el) => {
      el.style.width = el.dataset.pct + "%";
    });
  });
}

function initProgressRing() {
  const ring = document.querySelector(".progress-ring");
  if (!ring) return;
  const pct = Number(ring.dataset.pct || 60);
  // Animate the conic sweep
  let cur = 0;
  const step = () => {
    cur += 2;
    if (cur > pct) cur = pct;
    ring.style.setProperty("--pct", cur);
    const strong = ring.querySelector("strong");
    if (strong) strong.textContent = cur + "%";
    if (cur < pct) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function initQuickActions() {
  document.querySelectorAll("[data-goto]").forEach((btn) => {
    btn.addEventListener("click", () => {
      location.href = btn.dataset.goto;
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderTasks();
  renderSkills();
  initProgressRing();
  initQuickActions();
});
