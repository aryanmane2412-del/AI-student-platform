/* ==========================================================================
   AI Student Platform — resume.js
   Live resume builder with add/remove sections and a real-time preview.
   Data persists to localStorage under "resume".
   ========================================================================== */

const RESUME_DEFAULT = {
  name: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  github: "",
  college: "",
  degree: "",
  gradYear: "",
  cgpa: "",
  skills: [],
  projects: [],
  experience: [],
  achievements: [],
};

let resume = Object.assign({}, RESUME_DEFAULT, Store.get("resume", {}));

function saveResume() {
  Store.set("resume", resume);
  renderPreview();
}

/* ---------- Bind simple text fields ---------- */
function bindFields() {
  document.querySelectorAll("[data-field]").forEach((input) => {
    const key = input.dataset.field;
    if (resume[key]) input.value = resume[key];
    input.addEventListener("input", () => {
      resume[key] = input.value;
      saveResume();
    });
  });
}

/* ---------- Skills (chip input) ---------- */
function initSkills() {
  const input = document.getElementById("skill-field");
  const addBtn = document.getElementById("add-skill");
  const list = document.getElementById("skill-chips");
  if (!input || !list) return;

  function renderChips() {
    list.innerHTML = resume.skills
      .map(
        (s, i) =>
          `<span class="chip">${s}<button data-i="${i}" aria-label="remove">×</button></span>`
      )
      .join("");
    list.querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        resume.skills.splice(Number(b.dataset.i), 1);
        saveResume();
        renderChips();
      })
    );
  }

  function add() {
    const val = input.value.trim();
    if (!val) return;
    resume.skills.push(val);
    input.value = "";
    saveResume();
    renderChips();
  }

  addBtn.addEventListener("click", add);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      add();
    }
  });
  renderChips();
}

/* ---------- Repeatable sections (projects, experience, achievements) ---------- */
const REPEATABLE = {
  projects: {
    container: "projects-list",
    addBtn: "add-project",
    fields: [
      { key: "name", label: "Project name", type: "text" },
      { key: "tech", label: "Technologies", type: "text" },
      { key: "desc", label: "Description", type: "textarea" },
    ],
  },
  experience: {
    container: "experience-list",
    addBtn: "add-experience",
    fields: [
      { key: "role", label: "Role / Title", type: "text" },
      { key: "org", label: "Company / Organisation", type: "text" },
      { key: "period", label: "Duration (e.g. 2024 – Present)", type: "text" },
      { key: "desc", label: "Description", type: "textarea" },
    ],
  },
  achievements: {
    container: "achievements-list",
    addBtn: "add-achievement",
    fields: [{ key: "text", label: "Achievement", type: "text" }],
  },
};

function initRepeatable(section) {
  const cfg = REPEATABLE[section];
  const container = document.getElementById(cfg.container);
  const addBtn = document.getElementById(cfg.addBtn);
  if (!container) return;

  function render() {
    container.innerHTML = resume[section]
      .map((entry, i) => {
        const inner = cfg.fields
          .map((f) => {
            const val = entry[f.key] || "";
            if (f.type === "textarea") {
              return `<div class="field"><label>${f.label}</label>
                <textarea data-sec="${section}" data-i="${i}" data-k="${f.key}" rows="2">${val}</textarea></div>`;
            }
            return `<div class="field"><label>${f.label}</label>
              <input type="text" data-sec="${section}" data-i="${i}" data-k="${f.key}" value="${val.replace(/"/g, "&quot;")}" /></div>`;
          })
          .join("");
        return `<div class="repeatable">
          <button class="remove-btn" data-remove="${section}" data-i="${i}" aria-label="remove">×</button>
          ${inner}
        </div>`;
      })
      .join("");

    // Bind inputs
    container.querySelectorAll("[data-sec]").forEach((el) => {
      el.addEventListener("input", () => {
        const i = Number(el.dataset.i);
        resume[el.dataset.sec][i][el.dataset.k] = el.value;
        saveResume();
      });
    });
    // Bind remove
    container.querySelectorAll("[data-remove]").forEach((b) => {
      b.addEventListener("click", () => {
        resume[section].splice(Number(b.dataset.i), 1);
        saveResume();
        render();
      });
    });
  }

  addBtn.addEventListener("click", () => {
    const blank = {};
    cfg.fields.forEach((f) => (blank[f.key] = ""));
    resume[section].push(blank);
    saveResume();
    render();
  });

  render();
}

/* ---------- Live preview ---------- */
function esc(s) {
  return (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function renderPreview() {
  const p = document.getElementById("resume-preview");
  if (!p) return;

  const contact = [
    resume.email,
    resume.phone,
    resume.location,
    resume.linkedin,
    resume.github,
  ]
    .filter(Boolean)
    .map((c) => `<span>${esc(c)}</span>`)
    .join("");

  const eduLine =
    resume.college || resume.degree
      ? `<div class="rp-item">
          <div class="rp-t"><span>${esc(resume.degree || "Degree")}</span><span>${esc(resume.gradYear || "")}</span></div>
          <div class="rp-d">${esc(resume.college || "")}${resume.cgpa ? " · CGPA: " + esc(resume.cgpa) : ""}</div>
        </div>`
      : "";

  const skills = resume.skills.length
    ? `<div class="rp-skills">${resume.skills.map((s) => `<span>${esc(s)}</span>`).join("")}</div>`
    : "";

  const projects = resume.projects
    .filter((x) => x.name)
    .map(
      (x) => `<div class="rp-item">
        <div class="rp-t"><span>${esc(x.name)}</span><span>${esc(x.tech || "")}</span></div>
        <div class="rp-d">${esc(x.desc || "")}</div></div>`
    )
    .join("");

  const experience = resume.experience
    .filter((x) => x.role || x.org)
    .map(
      (x) => `<div class="rp-item">
        <div class="rp-t"><span>${esc(x.role || "")}${x.org ? " · " + esc(x.org) : ""}</span><span>${esc(x.period || "")}</span></div>
        <div class="rp-d">${esc(x.desc || "")}</div></div>`
    )
    .join("");

  const achievements = resume.achievements
    .filter((x) => x.text)
    .map((x) => `<div class="rp-item"><div class="rp-d">• ${esc(x.text)}</div></div>`)
    .join("");

  const section = (title, body) =>
    body ? `<div class="rp-section"><h3>${title}</h3>${body}</div>` : "";

  p.innerHTML = `
    <h2 class="rp-name">${esc(resume.name) || "Your Name"}</h2>
    <div class="rp-contact">${contact || "<span>your.email@example.com</span>"}</div>
    ${section("Education", eduLine)}
    ${section("Skills", skills)}
    ${section("Projects", projects)}
    ${section("Experience", experience)}
    ${section("Achievements", achievements)}
  `;
}

function initDownload() {
  const btn = document.getElementById("download-resume");
  if (!btn) return;
  btn.addEventListener("click", () => {
    // Frontend-only placeholder: open a print-friendly view
    showToast("Preparing your resume for download...");
    setTimeout(() => window.print(), 500);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  // Prefill name/email from profile if empty
  const profile = Store.get("profile", {});
  if (!resume.name && profile.name) resume.name = profile.name;
  if (!resume.email && profile.email) resume.email = profile.email;
  if (!resume.college && profile.college) resume.college = profile.college;
  if (!resume.degree && profile.course) resume.degree = profile.course;
  if (!resume.skills.length && Array.isArray(profile.skills))
    resume.skills = [...profile.skills];

  bindFields();
  initSkills();
  Object.keys(REPEATABLE).forEach(initRepeatable);
  initDownload();
  renderPreview();
});
