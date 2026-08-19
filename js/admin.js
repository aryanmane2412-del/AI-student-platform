/* ==========================================================================
   AI Student Platform — admin.js
   Admin panel: simple passcode gate, upload/manage courses + PDFs.
   Frontend-only demo. Passcode is NOT real security — it just gates the
   demo UI and is configurable via localStorage("adminPass"), default "admin".
   ========================================================================== */

const CAREER_GOALS = [
  "AI Engineer",
  "Software Engineer",
  "Data Scientist",
  "Data Analyst",
  "Web Developer",
  "Entrepreneur",
];

/* ---------- Passcode gate ---------- */
function initAdminGate() {
  const gate = document.getElementById("admin-gate");
  const panel = document.getElementById("admin-panel");
  if (!gate) return;

  // Already unlocked this session?
  if (sessionStorage.getItem("adminUnlocked") === "1") {
    gate.classList.add("hidden");
    panel.classList.remove("hidden");
    return;
  }

  const form = document.getElementById("admin-gate-form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("admin-pass");
    const expected = Store.get("adminPass", "admin");
    if (input.value === expected) {
      sessionStorage.setItem("adminUnlocked", "1");
      gate.classList.add("hidden");
      panel.classList.remove("hidden");
      initAdminPanel();
    } else {
      const err = document.getElementById("gate-error");
      err.style.display = "block";
      input.value = "";
      input.focus();
    }
  });
}

/* ---------- Build the career-goal checkboxes ---------- */
function buildGoalChecks(selected = []) {
  return CAREER_GOALS.map(
    (g) => `
    <label class="goal-check ${selected.includes(g) ? "on" : ""}">
      <input type="checkbox" value="${g}" ${selected.includes(g) ? "checked" : ""} />
      <span>${g}</span>
    </label>`
  ).join("");
}

/* ---------- Panel ---------- */
let editingId = null;

function initAdminPanel() {
  const goalsBox = document.getElementById("goal-checks");
  if (goalsBox && !goalsBox.dataset.ready) {
    goalsBox.innerHTML = buildGoalChecks();
    goalsBox.dataset.ready = "1";
    goalsBox.addEventListener("change", (e) => {
      const label = e.target.closest(".goal-check");
      if (label) label.classList.toggle("on", e.target.checked);
    });
  }

  const form = document.getElementById("course-form");
  if (form && !form.dataset.ready) {
    form.dataset.ready = "1";
    form.addEventListener("submit", onSubmitCourse);
    document.getElementById("reset-form").addEventListener("click", resetForm);
  }

  renderStats();
  renderCourseTable();
}

function readGoals() {
  return Array.from(
    document.querySelectorAll("#goal-checks input:checked")
  ).map((i) => i.value);
}

async function onSubmitCourse(e) {
  e.preventDefault();
  const form = e.target;

  const title = form.title.value.trim();
  if (!title) {
    showToast("Please enter a course title");
    return;
  }

  const goals = readGoals();
  if (!goals.length) {
    showToast("Select at least one target career goal");
    return;
  }

  const tags = form.tags.value
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const fileInput = form.pdf;
  const file = fileInput.files[0];

  // Validate PDF (optional field)
  if (file) {
    if (file.type !== "application/pdf") {
      showToast("Only PDF files are allowed");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      showToast("PDF is too large (max 15 MB for this demo)");
      return;
    }
  }

  const id = editingId || "c-" + Date.now();
  const existing = editingId ? CourseStore.get(editingId) : null;

  const course = {
    id,
    title,
    category: form.category.value,
    level: form.level.value,
    duration: form.duration.value.trim() || "Self-paced",
    careerGoals: goals,
    tags,
    description: form.description.value.trim(),
    hasPdf: existing ? existing.hasPdf : false,
    pdfName: existing ? existing.pdfName : "",
    pdfSize: existing ? existing.pdfSize : 0,
    createdAt: existing ? existing.createdAt : Date.now(),
  };

  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true;
  btn.textContent = "Saving...";

  try {
    if (file) {
      await PdfStore.put(id, file);
      course.hasPdf = true;
      course.pdfName = file.name;
      course.pdfSize = file.size;
    }

    if (editingId) {
      CourseStore.update(id, course);
      showToast("Course updated ✓");
    } else {
      CourseStore.add(course);
      showToast("Course uploaded ✓");
    }
    resetForm();
    renderStats();
    renderCourseTable();
  } catch (err) {
    showToast("Could not save the PDF (storage limit). Try a smaller file.");
  } finally {
    btn.disabled = false;
    btn.textContent = editingId ? "Save Changes" : "Upload Course";
  }
}

function resetForm() {
  editingId = null;
  const form = document.getElementById("course-form");
  form.reset();
  document.querySelectorAll("#goal-checks input").forEach((i) => {
    i.checked = false;
    i.closest(".goal-check").classList.remove("on");
  });
  document.getElementById("form-title").textContent = "Upload New Course";
  form.querySelector('button[type="submit"]').textContent = "Upload Course";
  const cancel = document.getElementById("reset-form");
  cancel.textContent = "Clear";
}

function editCourse(id) {
  const c = CourseStore.get(id);
  if (!c) return;
  editingId = id;
  const form = document.getElementById("course-form");
  form.title.value = c.title;
  form.category.value = c.category;
  form.level.value = c.level;
  form.duration.value = c.duration;
  form.tags.value = (c.tags || []).join(", ");
  form.description.value = c.description || "";
  document.querySelectorAll("#goal-checks input").forEach((i) => {
    const on = (c.careerGoals || []).includes(i.value);
    i.checked = on;
    i.closest(".goal-check").classList.toggle("on", on);
  });
  document.getElementById("form-title").textContent = "Edit Course";
  form.querySelector('button[type="submit"]').textContent = "Save Changes";
  document.getElementById("reset-form").textContent = "Cancel";
  form.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function deleteCourse(id) {
  if (!confirm("Delete this course? This cannot be undone.")) return;
  CourseStore.remove(id);
  try {
    await PdfStore.remove(id);
  } catch (e) {
    /* ignore */
  }
  showToast("Course deleted");
  if (editingId === id) resetForm();
  renderStats();
  renderCourseTable();
}

function renderStats() {
  const courses = CourseStore.all();
  const withPdf = courses.filter((c) => c.hasPdf).length;
  const goals = new Set();
  courses.forEach((c) => (c.careerGoals || []).forEach((g) => goals.add(g)));

  setNum("stat-courses", courses.length);
  setNum("stat-pdfs", withPdf);
  setNum("stat-goals", goals.size);

  function setNum(id, n) {
    const el = document.getElementById(id);
    if (el) el.textContent = n;
  }
}

function renderCourseTable() {
  const box = document.getElementById("course-table");
  if (!box) return;
  const courses = CourseStore.all();

  if (!courses.length) {
    box.innerHTML =
      '<p style="color:var(--text-muted);padding:20px;text-align:center;">No courses yet. Upload your first course above.</p>';
    return;
  }

  box.innerHTML = courses
    .map(
      (c) => `
    <div class="course-row">
      <div class="cr-main">
        <div class="cr-title">${escapeHtml(c.title)}
          ${c.hasPdf ? '<span class="pill" style="margin-left:8px;">📄 PDF</span>' : ""}
        </div>
        <div class="cr-meta">
          <span class="ptag">${c.category}</span>
          <span class="ptag">${c.level}</span>
          <span class="ptag">${c.duration}</span>
        </div>
        <div class="cr-goals">${(c.careerGoals || [])
          .map((g) => `<span class="chip">${g}</span>`)
          .join("")}</div>
      </div>
      <div class="cr-actions">
        <button class="btn btn-outline btn-sm" data-edit="${c.id}">Edit</button>
        <button class="btn btn-ghost btn-sm" data-del="${c.id}">Delete</button>
      </div>
    </div>`
    )
    .join("");

  box.querySelectorAll("[data-edit]").forEach((b) =>
    b.addEventListener("click", () => editCourse(b.dataset.edit))
  );
  box.querySelectorAll("[data-del]").forEach((b) =>
    b.addEventListener("click", () => deleteCourse(b.dataset.del))
  );
}

function escapeHtml(s) {
  return (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

document.addEventListener("DOMContentLoaded", initAdminGate);
