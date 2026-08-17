/* ==========================================================================
   AI Student Platform — profile.js
   Displays profile from localStorage and allows inline editing.
   Also powers the Settings page (theme, notifications, logout).
   ========================================================================== */

/* ---------- Profile page ---------- */
function initProfile() {
  const root = document.getElementById("profile-root");
  if (!root) return;

  const profile = Store.get("profile", {});

  function fill() {
    const p = Store.get("profile", {});
    const name = p.name || "Student";
    setText("[data-p-name]", name);
    setText("[data-p-initial]", name.trim().charAt(0).toUpperCase() || "S");
    setText("[data-p-college]", p.college || "—");
    setText("[data-p-course]", p.course || "—");
    setText("[data-p-year]", p.year || "—");
    setText("[data-p-goal]", p.goal || "—");
    setText("[data-p-studytime]", p.studytime || "—");
    setText("[data-p-email]", p.email || "—");

    const skillsBox = document.getElementById("profile-skills");
    if (skillsBox) {
      const skills = Array.isArray(p.skills) ? p.skills : [];
      skillsBox.innerHTML = skills.length
        ? skills.map((s) => `<span class="chip">${s}</span>`).join("")
        : '<span style="color:var(--text-muted)">No skills added yet</span>';
    }
  }

  function setText(sel, val) {
    document.querySelectorAll(sel).forEach((el) => (el.textContent = val));
  }

  fill();

  // Edit modal / inline form
  const editBtn = document.getElementById("edit-profile");
  const form = document.getElementById("profile-form");
  const editView = document.getElementById("profile-edit");
  const displayView = document.getElementById("profile-display");

  if (editBtn && form) {
    editBtn.addEventListener("click", () => {
      const p = Store.get("profile", {});
      form.name.value = p.name || "";
      form.college.value = p.college || "";
      form.course.value = p.course || "";
      form.year.value = p.year || "";
      form.goal.value = p.goal || "";
      form.skills.value = Array.isArray(p.skills) ? p.skills.join(", ") : "";
      displayView.classList.add("hidden");
      editView.classList.remove("hidden");
    });

    document.getElementById("cancel-edit").addEventListener("click", () => {
      editView.classList.add("hidden");
      displayView.classList.remove("hidden");
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const p = Store.get("profile", {});
      p.name = form.name.value.trim();
      p.college = form.college.value.trim();
      p.course = form.course.value.trim();
      p.year = form.year.value;
      p.goal = form.goal.value.trim();
      p.skills = form.skills.value
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      Store.set("profile", p);
      fill();
      editView.classList.add("hidden");
      displayView.classList.remove("hidden");
      showToast("Profile updated ✓");
    });
  }
}

/* ---------- Settings page ---------- */
function initSettings() {
  const root = document.getElementById("settings-root");
  if (!root) return;

  // Theme choice cards
  const current = document.documentElement.getAttribute("data-theme") || "light";
  document.querySelectorAll(".theme-opt").forEach((opt) => {
    opt.classList.toggle("active", opt.dataset.theme === current);
    opt.addEventListener("click", () => {
      applyTheme(opt.dataset.theme);
      document
        .querySelectorAll(".theme-opt")
        .forEach((o) => o.classList.toggle("active", o === opt));
      showToast(`Switched to ${opt.dataset.theme} mode`);
    });
  });

  // Notification toggles (persisted)
  const notif = Store.get("notifications", {
    study: true,
    project: true,
    career: false,
  });
  document.querySelectorAll("[data-notif]").forEach((input) => {
    const key = input.dataset.notif;
    input.checked = !!notif[key];
    input.addEventListener("change", () => {
      notif[key] = input.checked;
      Store.set("notifications", notif);
      showToast("Preference saved");
    });
  });

  // Account actions
  const editLink = document.getElementById("go-edit-profile");
  if (editLink) editLink.addEventListener("click", () => (location.href = "profile.html"));

  const logoutBtn = document.getElementById("logout-btn");
  if (logoutBtn) logoutBtn.addEventListener("click", logout);
}

document.addEventListener("DOMContentLoaded", () => {
  initProfile();
  initSettings();
});
