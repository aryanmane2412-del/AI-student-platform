/* ==========================================================================
   AI Student Platform — projects.js
   Project idea generator using predefined mock data based on selected
   technology, difficulty, domain and time.
   ========================================================================== */

const PROJECT_BANK = [
  {
    title: "Student Performance Predictor",
    tech: "Python + Pandas + Scikit-learn",
    difficulty: "Beginner",
    domain: "Machine Learning",
    time: "7 days",
    desc: "Build a machine-learning project that predicts student performance using historical academic data, then visualise the key factors that drive results.",
    learn: ["Data cleaning with Pandas", "Train/test splitting", "Regression models", "Model evaluation metrics"],
    steps: [
      "Collect and load a sample student dataset",
      "Clean and preprocess the data",
      "Explore correlations between features",
      "Train a regression model",
      "Evaluate accuracy and interpret results",
    ],
    match: { tech: "Python", difficulty: "Beginner", domain: "Machine Learning" },
  },
  {
    title: "Personal Portfolio Website",
    tech: "HTML + CSS + JavaScript",
    difficulty: "Beginner",
    domain: "Web Development",
    time: "3 days",
    desc: "Design a responsive personal portfolio to showcase your projects, skills and resume — a must-have for every student developer.",
    learn: ["Semantic HTML", "Responsive layouts", "CSS animations", "DOM manipulation"],
    steps: [
      "Plan sections: hero, about, projects, contact",
      "Build the responsive layout with CSS grid/flex",
      "Add smooth scrolling and hover effects",
      "Wire up a contact form with JS validation",
      "Deploy to GitHub Pages",
    ],
    match: { tech: "HTML/CSS", difficulty: "Beginner", domain: "Web Development" },
  },
  {
    title: "Movie Recommendation Engine",
    tech: "Python + Pandas + Scikit-learn",
    difficulty: "Intermediate",
    domain: "Artificial Intelligence",
    time: "1 Week",
    desc: "Create a content-based recommendation system that suggests movies to users based on genres, ratings and similarity scores.",
    learn: ["Feature vectors", "Cosine similarity", "Recommendation logic", "Evaluating recommendations"],
    steps: [
      "Load a movies dataset",
      "Engineer features from genres and tags",
      "Compute similarity matrix",
      "Return top-N recommendations",
      "Wrap it in a simple CLI or notebook",
    ],
    match: { tech: "Python", difficulty: "Intermediate", domain: "Artificial Intelligence" },
  },
  {
    title: "Task Manager Web App",
    tech: "JavaScript + LocalStorage",
    difficulty: "Intermediate",
    domain: "Web Development",
    time: "1 Week",
    desc: "Build a full-featured task manager with categories, due dates and persistence — no backend required, powered entirely by the browser.",
    learn: ["State management in JS", "LocalStorage persistence", "Event handling", "Dynamic DOM rendering"],
    steps: [
      "Design the data model for tasks",
      "Build add / edit / delete flows",
      "Persist state to LocalStorage",
      "Add filtering and sorting",
      "Polish the UI and transitions",
    ],
    match: { tech: "JavaScript", difficulty: "Intermediate", domain: "Web Development" },
  },
  {
    title: "Sales Dashboard & Analytics",
    tech: "Python + Pandas + Matplotlib",
    difficulty: "Intermediate",
    domain: "Data Science",
    time: "1 Week",
    desc: "Analyse a sales dataset and produce an insightful dashboard of trends, top products and revenue breakdowns.",
    learn: ["Exploratory data analysis", "Aggregation & grouping", "Data visualisation", "Storytelling with data"],
    steps: [
      "Load and inspect the sales data",
      "Clean and aggregate by category/month",
      "Create charts for key metrics",
      "Compile charts into a dashboard",
      "Summarise business insights",
    ],
    match: { tech: "Python", difficulty: "Intermediate", domain: "Data Science" },
  },
  {
    title: "Handwritten Digit Recognizer",
    tech: "Python + TensorFlow/Keras",
    difficulty: "Advanced",
    domain: "Machine Learning",
    time: "1 Month",
    desc: "Train a neural network on the MNIST dataset to recognise handwritten digits, then build a small interface to test your own drawings.",
    learn: ["Neural network architecture", "Training & validation", "Overfitting control", "Model deployment basics"],
    steps: [
      "Load the MNIST dataset",
      "Build a CNN model",
      "Train and validate the network",
      "Tune hyperparameters",
      "Test predictions on custom input",
    ],
    match: { tech: "Python", difficulty: "Advanced", domain: "Machine Learning" },
  },
  {
    title: "Inventory Management System",
    tech: "Java + SQL",
    difficulty: "Advanced",
    domain: "App Development",
    time: "1 Month",
    desc: "Design an inventory system with product tracking, stock alerts and reporting, backed by a relational schema.",
    learn: ["OOP design", "SQL schema design", "CRUD operations", "Reporting queries"],
    steps: [
      "Design the database schema",
      "Model products and transactions",
      "Implement CRUD operations",
      "Add low-stock alerts",
      "Generate summary reports",
    ],
    match: { tech: "Java", difficulty: "Advanced", domain: "App Development" },
  },
  {
    title: "Weather Analytics with SQL",
    tech: "SQL + Data Visualization",
    difficulty: "Beginner",
    domain: "Data Science",
    time: "3 Days",
    desc: "Query a weather dataset to uncover seasonal trends and extremes, then present the findings visually.",
    learn: ["SQL queries & joins", "Aggregation functions", "Filtering data", "Presenting results"],
    steps: [
      "Import weather data into a table",
      "Write queries for averages and extremes",
      "Group results by season",
      "Export results",
      "Visualise the trends",
    ],
    match: { tech: "SQL", difficulty: "Beginner", domain: "Data Science" },
  },
];

/* Score each project against the selected filters and return the best match. */
function pickProject(filters) {
  let best = null;
  let bestScore = -1;
  PROJECT_BANK.forEach((p) => {
    let score = 0;
    if (filters.tech && p.match.tech === filters.tech) score += 3;
    if (filters.difficulty && p.difficulty === filters.difficulty) score += 2;
    if (filters.domain && p.match.domain === filters.domain) score += 2;
    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  });
  return best;
}

function renderProject(p, time) {
  const box = document.getElementById("project-result");
  if (!box) return;
  box.innerHTML = `
    <div class="project-card reveal visible">
      <span class="pill">Recommended for you</span>
      <h3 style="font-size:1.5rem;margin-top:12px;">${p.title}</h3>
      <div class="ptag-row">
        <span class="ptag">${p.tech}</span>
        <span class="ptag">${p.domain}</span>
      </div>
      <p style="color:var(--text-muted)">${p.desc}</p>
      <div class="project-meta">
        <div class="m"><div class="k">Difficulty</div><div class="v">${p.difficulty}</div></div>
        <div class="m"><div class="k">Technology</div><div class="v">${p.tech}</div></div>
        <div class="m"><div class="k">Estimated Time</div><div class="v">${time || p.time}</div></div>
      </div>
      <h4>What you'll learn</h4>
      <ul class="learn-list">${p.learn.map((l) => `<li>${l}</li>`).join("")}</ul>
      <h4>Project steps</h4>
      <ol class="steps-list">${p.steps.map((s) => `<li>${s}</li>`).join("")}</ol>
      <button class="btn btn-primary mt-3" id="start-project">Start Project</button>
    </div>`;

  document.getElementById("start-project").addEventListener("click", () => {
    showToast("Project added to your dashboard 🚀");
  });
  box.scrollIntoView({ behavior: "smooth", block: "start" });
}

function initProjects() {
  const form = document.getElementById("project-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const filters = {
      tech: form.tech.value,
      difficulty: form.difficulty.value,
      domain: form.domain.value,
    };
    const time = form.time.value;

    const box = document.getElementById("project-result");
    box.innerHTML = `<div class="card text-center" style="padding:40px;">
        <div class="pill">Generating<span class="dots">...</span></div>
        <p style="margin-top:12px;color:var(--text-muted)">Finding the perfect project for you</p>
      </div>`;

    setTimeout(() => {
      const p = pickProject(filters);
      renderProject(p, time);
    }, 700);
  });
}

document.addEventListener("DOMContentLoaded", initProjects);
