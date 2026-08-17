/* ==========================================================================
   AI Student Platform — auth.js
   Simulated login/signup validation (frontend-only, no real backend).
   ========================================================================== */

/* ---------- Validation helpers ---------- */
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

function setError(field, message) {
  const wrap = field.closest(".field");
  if (!wrap) return;
  wrap.classList.add("invalid");
  const err = wrap.querySelector(".error");
  if (err && message) err.textContent = message;
}

function clearError(field) {
  const wrap = field.closest(".field");
  if (wrap) wrap.classList.remove("invalid");
}

/* ---------- Login ---------- */
function initLogin() {
  const form = document.getElementById("login-form");
  if (!form) return;

  const email = form.querySelector("#email");
  const password = form.querySelector("#password");

  [email, password].forEach((f) =>
    f.addEventListener("input", () => clearError(f))
  );

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;

    if (!isEmail(email.value)) {
      setError(email, "Enter a valid email address");
      ok = false;
    }
    if (password.value.length < 6) {
      setError(password, "Password must be at least 6 characters");
      ok = false;
    }
    if (!ok) return;

    // Simulate a login
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = "Signing in...";

    setTimeout(() => {
      Store.set("auth", { email: email.value.trim(), at: Date.now() });
      // If profile exists, go to dashboard; otherwise onboarding
      const hasProfile = Store.get("profile", null);
      showToast("Welcome back!");
      setTimeout(
        () => (location.href = hasProfile ? "dashboard.html" : "signup.html"),
        600
      );
    }, 900);
  });

  const google = document.getElementById("google-btn");
  if (google) {
    google.addEventListener("click", () => {
      Store.set("auth", { email: "student@gmail.com", provider: "google", at: Date.now() });
      showToast("Signed in with Google");
      const hasProfile = Store.get("profile", null);
      setTimeout(
        () => (location.href = hasProfile ? "dashboard.html" : "signup.html"),
        600
      );
    });
  }
}

/* ---------- Signup ---------- */
function initSignup() {
  const form = document.getElementById("signup-form");
  if (!form) return;

  const name = form.querySelector("#fullname");
  const email = form.querySelector("#email");
  const password = form.querySelector("#password");
  const confirm = form.querySelector("#confirm");

  [name, email, password, confirm].forEach((f) =>
    f.addEventListener("input", () => clearError(f))
  );

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;

    if (name.value.trim().length < 2) {
      setError(name, "Please enter your full name");
      ok = false;
    }
    if (!isEmail(email.value)) {
      setError(email, "Enter a valid email address");
      ok = false;
    }
    if (password.value.length < 6) {
      setError(password, "Use at least 6 characters");
      ok = false;
    }
    if (confirm.value !== password.value) {
      setError(confirm, "Passwords do not match");
      ok = false;
    }
    if (!ok) return;

    // Seed profile with the name and move to onboarding
    const profile = Store.get("profile", {});
    profile.name = name.value.trim();
    profile.email = email.value.trim();
    Store.set("profile", profile);
    Store.set("auth", { email: email.value.trim(), at: Date.now() });

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    btn.textContent = "Creating account...";
    setTimeout(() => {
      // Reveal onboarding (same page)
      document.getElementById("signup-view").classList.add("hidden");
      document.getElementById("onboarding-view").classList.remove("hidden");
      window.scrollTo({ top: 0 });
      if (typeof initOnboarding === "function") initOnboarding();
    }, 800);
  });
}

/* ==========================================================================
   Multi-step onboarding
   Collects: name, college, course, year, skills (multi), goal, study time.
   Persists to localStorage under "profile" and seeds a default roadmap.
   ========================================================================== */
function initOnboarding() {
  const root = document.getElementById("onboarding-view");
  if (!root || root.dataset.ready) return;
  root.dataset.ready = "1";

  const steps = Array.from(root.querySelectorAll(".onboard-step"));
  const bar = root.querySelector(".onboard-progress > span");
  const label = root.querySelector(".onboard-step-label");
  const btnPrev = root.querySelector("[data-prev]");
  const btnNext = root.querySelector("[data-next]");
  let current = 0;

  const data = Store.get("profile", {});
  // Prefill name from signup
  const nameInput = root.querySelector("#ob-name");
  if (nameInput && data.name) nameInput.value = data.name;

  function render() {
    steps.forEach((s, i) => s.classList.toggle("active", i === current));
    const pct = ((current + 1) / steps.length) * 100;
    bar.style.width = pct + "%";
    label.textContent = `Step ${current + 1} of ${steps.length}`;
    btnPrev.classList.toggle("hidden", current === 0);
    btnNext.textContent =
      current === steps.length - 1 ? "Create My Dashboard" : "Continue";
  }

  // Single & multi select chips
  root.querySelectorAll(".options").forEach((group) => {
    const multi = group.dataset.multi === "true";
    group.querySelectorAll(".option").forEach((opt) => {
      opt.addEventListener("click", () => {
        if (multi) {
          opt.classList.toggle("selected");
        } else {
          group
            .querySelectorAll(".option")
            .forEach((o) => o.classList.remove("selected"));
          opt.classList.add("selected");
        }
      });
    });
  });

  function collectStep(index) {
    const step = steps[index];
    const key = step.dataset.key;
    if (!key) return true;

    if (step.dataset.type === "input") {
      const input = step.querySelector("input");
      const val = input.value.trim();
      if (!val) {
        input.focus();
        showToast("Please fill this in to continue");
        return false;
      }
      data[key] = val;
    } else if (step.dataset.type === "multi") {
      const sel = Array.from(step.querySelectorAll(".option.selected")).map(
        (o) => o.textContent.trim()
      );
      if (!sel.length) {
        showToast("Select at least one option");
        return false;
      }
      data[key] = sel;
    } else {
      const sel = step.querySelector(".option.selected");
      if (!sel) {
        showToast("Please choose an option");
        return false;
      }
      data[key] = sel.textContent.trim();
    }
    Store.set("profile", data);
    return true;
  }

  btnNext.addEventListener("click", () => {
    if (!collectStep(current)) return;
    if (current < steps.length - 1) {
      current++;
      render();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      // Finish
      Store.set("profile", data);
      showToast("Building your dashboard...");
      setTimeout(() => (location.href = "dashboard.html"), 900);
    }
  });

  btnPrev.addEventListener("click", () => {
    if (current > 0) {
      current--;
      render();
    }
  });

  render();
}

document.addEventListener("DOMContentLoaded", () => {
  initLogin();
  initSignup();
  // If landing straight on an onboarding-only view, init it.
  if (document.getElementById("onboarding-view") && !document.getElementById("signup-form")) {
    initOnboarding();
  }
});
