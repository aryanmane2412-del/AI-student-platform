/* ==========================================================================
   AI Student Platform — interview.js
   Mock interview experience: pick a type + difficulty, answer questions,
   receive canned feedback and a model answer.
   ========================================================================== */

const QUESTION_BANK = {
  HR: [
    { q: "Tell me about yourself.", model: "Structure it as present (who you are / what you study), past (relevant experience or projects), and future (why this role). Keep it under 90 seconds." },
    { q: "Why do you want to work here?", model: "Show you researched the company: connect their mission or products to your goals and skills." },
    { q: "What is your greatest strength?", model: "Pick one real strength, back it with a specific example, and tie it to the role." },
    { q: "Where do you see yourself in 5 years?", model: "Show ambition and growth while staying realistic and aligned with the role." },
  ],
  Technical: [
    { q: "Explain the difference between an array and a linked list.", model: "Arrays offer O(1) indexed access but costly insertions; linked lists offer O(1) insertion/deletion but O(n) access. Mention memory layout." },
    { q: "What is time complexity and why does it matter?", model: "It describes how runtime grows with input size (Big-O). It matters for scalability and choosing efficient algorithms." },
    { q: "What is the difference between a stack and a queue?", model: "Stack is LIFO, queue is FIFO. Give real examples: undo history vs. print jobs." },
  ],
  Python: [
    { q: "What is the difference between a list and a tuple in Python?", model: "Lists are mutable, tuples are immutable. Tuples are hashable and slightly faster; use them for fixed collections." },
    { q: "Explain list comprehension with an example.", model: "A concise way to build lists: [x*x for x in range(5)]. Mention readability and when a loop is clearer." },
    { q: "What are Python decorators?", model: "Functions that wrap other functions to add behaviour without changing their code, using the @ syntax." },
  ],
  "Machine Learning": [
    { q: "Explain the difference between supervised and unsupervised learning.", model: "Supervised uses labelled data to predict outputs (classification/regression); unsupervised finds structure in unlabelled data (clustering/dimensionality reduction)." },
    { q: "What is overfitting and how do you prevent it?", model: "When a model memorises training data and fails to generalise. Prevent with more data, regularisation, cross-validation, and simpler models." },
    { q: "What is the bias-variance tradeoff?", model: "Bias is error from wrong assumptions; variance is sensitivity to data. You balance the two to minimise total error." },
  ],
  AI: [
    { q: "What is the difference between AI, Machine Learning and Deep Learning?", model: "AI is the broad goal of intelligent behaviour; ML is a subset that learns from data; Deep Learning is a subset of ML using neural networks." },
    { q: "What is a Large Language Model (LLM)?", model: "A neural network trained on huge text corpora to predict tokens, enabling generation, summarisation and reasoning over language." },
    { q: "What is prompt engineering?", model: "Designing inputs to guide an LLM toward better outputs — using clear instructions, examples, and context." },
  ],
  "Web Development": [
    { q: "What is the difference between == and === in JavaScript?", model: "== compares with type coercion; === compares value and type. Prefer === to avoid surprises." },
    { q: "Explain the box model in CSS.", model: "Every element is a box: content, padding, border, margin. box-sizing: border-box makes width include padding+border." },
    { q: "What is the DOM?", model: "The Document Object Model — a tree representation of the page that JavaScript can read and modify." },
  ],
};

const FEEDBACK_TEMPLATES = [
  "Good structure! You covered the key points. Try adding a concrete example to make it more memorable.",
  "Solid answer. Consider being more concise and leading with your main point first.",
  "Nice effort! You're on the right track — strengthen it by explaining the 'why' behind your reasoning.",
  "Well articulated. To level up, connect your answer back to a real project or experience.",
];

let interviewState = { questions: [], index: 0, answers: [] };

function startInterview(type, difficulty) {
  const bank = QUESTION_BANK[type] || QUESTION_BANK.HR;
  interviewState = {
    type,
    difficulty,
    questions: bank.slice(0, Math.min(4, bank.length)),
    index: 0,
    answers: [],
  };
  document.getElementById("interview-setup").classList.add("hidden");
  document.getElementById("interview-stage").classList.remove("hidden");
  renderQuestion();
}

function renderQuestion() {
  const s = interviewState;
  const total = s.questions.length;
  const cur = s.questions[s.index];

  document.getElementById("q-num").textContent = `Question ${s.index + 1} of ${total}`;
  document.getElementById("q-text").textContent = cur.q;
  document.getElementById("answer-input").value = "";
  document.getElementById("feedback-box").innerHTML = "";

  // progress dots
  const prog = document.getElementById("interview-progress");
  prog.innerHTML = s.questions
    .map((_, i) => `<span class="${i <= s.index ? "active" : ""}"></span>`)
    .join("");

  const submitBtn = document.getElementById("submit-answer");
  submitBtn.textContent = "Submit Answer";
  submitBtn.disabled = false;
  document.getElementById("next-question").classList.add("hidden");
}

function initInterview() {
  const setupForm = document.getElementById("interview-form");
  if (!setupForm) return;

  setupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    startInterview(setupForm.type.value, setupForm.difficulty.value);
  });

  document.getElementById("submit-answer").addEventListener("click", () => {
    const input = document.getElementById("answer-input");
    if (!input.value.trim()) {
      showToast("Type your answer before submitting");
      return;
    }
    const cur = interviewState.questions[interviewState.index];
    interviewState.answers.push(input.value.trim());

    const feedback = FEEDBACK_TEMPLATES[interviewState.index % FEEDBACK_TEMPLATES.length];
    document.getElementById("feedback-box").innerHTML = `
      <div class="feedback">
        <h4>✓ Feedback</h4>
        <p>${feedback}</p>
        <div class="model-ans"><strong>Model answer:</strong> ${cur.model}</div>
      </div>`;

    document.getElementById("submit-answer").disabled = true;
    const nextBtn = document.getElementById("next-question");
    nextBtn.classList.remove("hidden");
    nextBtn.textContent =
      interviewState.index === interviewState.questions.length - 1
        ? "Finish Interview"
        : "Next Question →";
  });

  document.getElementById("next-question").addEventListener("click", () => {
    if (interviewState.index < interviewState.questions.length - 1) {
      interviewState.index++;
      renderQuestion();
    } else {
      finishInterview();
    }
  });

  document.getElementById("restart-interview").addEventListener("click", () => {
    document.getElementById("interview-stage").classList.add("hidden");
    document.getElementById("interview-complete").classList.add("hidden");
    document.getElementById("interview-setup").classList.remove("hidden");
  });
}

function finishInterview() {
  document.getElementById("interview-stage").classList.add("hidden");
  const done = document.getElementById("interview-complete");
  done.classList.remove("hidden");
  document.getElementById("summary-count").textContent =
    interviewState.answers.length;
  document.getElementById("summary-type").textContent =
    `${interviewState.type} · ${interviewState.difficulty}`;
}

document.addEventListener("DOMContentLoaded", initInterview);
