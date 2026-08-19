/* ==========================================================================
   AI Student Platform — courses.js
   Student "My Courses" page. Uses matchCourses() to distribute courses to
   the logged-in student based on their profile, and lets them view/download
   any attached PDF (loaded from IndexedDB as an object URL).
   ========================================================================== */

function levelClass(level) {
  return (
    {
      Beginner: "lv-beg",
      Intermediate: "lv-int",
      Advanced: "lv-adv",
    }[level] || "lv-beg"
  );
}

function renderCourses() {
  const grid = document.getElementById("courses-grid");
  if (!grid) return;

  const profile = Store.get("profile", {});
  const all = CourseStore.all();
  const ranked = matchCourses(profile, all);

  // Header context
  const ctx = document.getElementById("match-context");
  if (ctx) {
    ctx.textContent = profile.goal
      ? `Matched to your goal: ${profile.goal}${profile.year ? " · " + profile.year : ""}`
      : "Complete your profile to get personalised matches.";
  }

  if (!ranked.length) {
    grid.innerHTML =
      '<p style="color:var(--text-muted)">No courses available yet. Check back soon!</p>';
    return;
  }

  grid.innerHTML = ranked
    .map(({ course: c, score, reasons }, idx) => {
      const recommended = idx === 0 && score > 0;
      return `
      <div class="course-card ${recommended ? "recommended" : ""}">
        ${recommended ? '<span class="rec-badge">⭐ Top match for you</span>' : ""}
        <div class="cc-head">
          <span class="lv ${levelClass(c.level)}">${c.level}</span>
          <span class="cc-cat">${c.category}</span>
        </div>
        <h3>${escapeCourse(c.title)}</h3>
        <p class="cc-desc">${escapeCourse(c.description || "")}</p>
        ${
          c.tags && c.tags.length
            ? `<div class="cc-tags">${c.tags
                .map((t) => `<span class="ptag">${escapeCourse(t)}</span>`)
                .join("")}</div>`
            : ""
        }
        ${
          reasons && reasons.length && score > 0
            ? `<div class="cc-why">🤖 ${reasons.map(escapeCourse).join(" • ")}</div>`
            : ""
        }
        <div class="cc-foot">
          <span class="cc-dur">⏱ ${escapeCourse(c.duration || "Self-paced")}</span>
          ${
            c.hasPdf
              ? `<div class="cc-actions">
                   <button class="btn btn-outline btn-sm" data-view="${c.id}">View PDF</button>
                   <button class="btn btn-primary btn-sm" data-dl="${c.id}">Download</button>
                 </div>`
              : `<span class="cc-nopdf">Material coming soon</span>`
          }
        </div>
      </div>`;
    })
    .join("");

  grid.querySelectorAll("[data-view]").forEach((b) =>
    b.addEventListener("click", () => openPdf(b.dataset.view, false))
  );
  grid.querySelectorAll("[data-dl]").forEach((b) =>
    b.addEventListener("click", () => openPdf(b.dataset.dl, true))
  );
}

async function openPdf(id, download) {
  const course = CourseStore.get(id);
  try {
    const blob = await PdfStore.get(id);
    if (!blob) {
      showToast("PDF not found in this browser");
      return;
    }
    const url = URL.createObjectURL(blob);
    if (download) {
      const a = document.createElement("a");
      a.href = url;
      a.download = (course && course.pdfName) || (course.title + ".pdf");
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast("Downloading " + a.download);
    } else {
      window.open(url, "_blank");
    }
    // Revoke a little later so the open/download can start.
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (e) {
    showToast("Could not open the PDF");
  }
}

function escapeCourse(s) {
  return (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

document.addEventListener("DOMContentLoaded", renderCourses);
