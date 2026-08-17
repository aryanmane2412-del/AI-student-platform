/* ==========================================================================
   AI Student Platform — main.js
   Shared helpers used across pages: theme, navigation, toasts, scroll reveal,
   app shell (sidebar) behaviour, and small utilities.
   ========================================================================== */

/* ---------- Storage helpers ---------- */
const Store = {
  get(key, fallback = null) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch (e) {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  },
  remove(key) {
    localStorage.removeItem(key);
  },
};

/* ---------- Toast ---------- */
function showToast(message, duration = 2600) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  requestAnimationFrame(() => toast.classList.add("show"));
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove("show"), duration);
}

/* ---------- Theme ---------- */
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  Store.set("theme", theme);
  // Keep any theme toggle icon in sync
  document.querySelectorAll("[data-theme-icon]").forEach((el) => {
    el.textContent = theme === "dark" ? "☀️" : "🌙";
  });
}

function initTheme() {
  const saved = Store.get("theme", "light");
  applyTheme(saved);

  // Simple toggle buttons in public/app headers
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const current =
        document.documentElement.getAttribute("data-theme") || "light";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  });
}

/* ---------- Public navbar (hamburger) ---------- */
function initPublicNav() {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (!toggle || !links) return;

  toggle.addEventListener("click", () => {
    toggle.classList.toggle("active");
    links.classList.toggle("open");
  });

  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => {
      toggle.classList.remove("active");
      links.classList.remove("open");
    })
  );
}

/* ---------- Scroll reveal ---------- */
function initReveal() {
  const els = document.querySelectorAll(".reveal");
  if (!els.length) return;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  els.forEach((el) => io.observe(el));
}

/* ---------- App shell: off-canvas sidebar + active link ---------- */
function initAppShell() {
  const sidebar = document.querySelector(".sidebar");
  const menuBtn = document.querySelector(".menu-btn");
  const backdrop = document.querySelector(".backdrop");
  if (!sidebar) return;

  function openSidebar() {
    sidebar.classList.add("open");
    if (backdrop) backdrop.classList.add("show");
  }
  function closeSidebar() {
    sidebar.classList.remove("open");
    if (backdrop) backdrop.classList.remove("show");
  }

  if (menuBtn) menuBtn.addEventListener("click", openSidebar);
  if (backdrop) backdrop.addEventListener("click", closeSidebar);

  // Highlight the current page in the sidebar
  const here = location.pathname.split("/").pop() || "dashboard.html";
  sidebar.querySelectorAll(".side-nav a").forEach((a) => {
    const href = a.getAttribute("href");
    if (href === here) a.classList.add("active");
    a.addEventListener("click", closeSidebar);
  });

  // Populate the sidebar user block from stored profile
  const profile = Store.get("profile", {});
  const name = profile.name || "Student";
  const nameEl = sidebar.querySelector("[data-user-name]");
  const goalEl = sidebar.querySelector("[data-user-goal]");
  const avaEl = sidebar.querySelector("[data-user-initial]");
  if (nameEl) nameEl.textContent = name;
  if (goalEl) goalEl.textContent = profile.goal || "Set your goal";
  if (avaEl) avaEl.textContent = name.trim().charAt(0).toUpperCase() || "S";
}

/* ---------- Animate progress bars when they enter the viewport ---------- */
function initProgressBars() {
  const bars = document.querySelectorAll(".progress-bar > span[data-pct]");
  if (!bars.length) return;
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          el.style.width = el.dataset.pct + "%";
          io.unobserve(el);
        }
      });
    },
    { threshold: 0.3 }
  );
  bars.forEach((b) => io.observe(b));
}

/* ---------- Logout helper (used by settings/profile) ---------- */
function logout() {
  Store.remove("auth");
  showToast("Logged out");
  setTimeout(() => (location.href = "login.html"), 700);
}

/* ---------- Boot ---------- */
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initPublicNav();
  initReveal();
  initAppShell();
  initProgressBars();

  // Update greeting time-of-day where present
  document.querySelectorAll("[data-greeting]").forEach((el) => {
    const h = new Date().getHours();
    const part = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
    const profile = Store.get("profile", {});
    const name = (profile.name || "Student").split(" ")[0];
    el.textContent = `${part}, ${name}`;
  });

  // Reflect career goal anywhere it's tagged
  const profile = Store.get("profile", {});
  document.querySelectorAll("[data-goal]").forEach((el) => {
    el.textContent = profile.goal || "AI Engineer";
  });
});
