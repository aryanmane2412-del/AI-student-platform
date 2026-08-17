/* ==========================================================================
   AI Student Platform — assistant.js
   Mock AI study assistant chat. Uses predefined keyword-matched responses
   (frontend-only, no real AI/API calls).
   ========================================================================== */

const KNOWLEDGE = [
  {
    keys: ["machine learning", "ml"],
    a: "Machine learning is a branch of AI where systems learn patterns from data instead of being explicitly programmed. You feed a model examples, it finds relationships, and then it makes predictions on new data. Common types are supervised, unsupervised and reinforcement learning.",
  },
  {
    keys: ["what is ai", "artificial intelligence"],
    a: "Artificial Intelligence (AI) is the field of building systems that can perform tasks that normally require human intelligence — like understanding language, recognising images, making decisions, and solving problems. Machine learning is one of the main techniques used to build AI.",
  },
  {
    keys: ["python"],
    a: "Python is a beginner-friendly, high-level programming language known for its clean syntax. It's hugely popular in AI, data science, web development and automation thanks to libraries like NumPy, Pandas, TensorFlow and Django. It's a great first language for students.",
  },
  {
    keys: ["neural network", "neural net"],
    a: "A neural network is a model inspired by the human brain. It's made of layers of connected 'neurons' that pass signals forward. Each connection has a weight that gets adjusted during training so the network learns to map inputs to outputs. Deep learning uses networks with many layers.",
  },
  {
    keys: ["sql", "database"],
    a: "SQL (Structured Query Language) is used to store, query and manage data in relational databases. With commands like SELECT, INSERT, UPDATE and JOIN you can retrieve and combine data across tables. It's an essential skill for data analysts and backend developers.",
  },
  {
    keys: ["deep learning"],
    a: "Deep learning is a subset of machine learning that uses neural networks with many layers. It excels at complex tasks like image recognition, speech, and natural language. It usually needs a lot of data and computing power, but delivers state-of-the-art results.",
  },
  {
    keys: ["data science"],
    a: "Data science combines statistics, programming and domain knowledge to extract insights from data. A typical workflow is: collect data → clean it → explore & visualise → model → communicate findings. Python and SQL are core tools.",
  },
  {
    keys: ["resume", "cv"],
    a: "For a strong student resume: keep it to one page, lead with your skills and projects, quantify results where possible, and tailor it to each role. You can build one right here on the platform using the Resume Builder!",
  },
  {
    keys: ["interview", "prepare"],
    a: "To prepare for interviews: practise common questions out loud, study core concepts for your role, and do mock interviews. Try the Interview Preparation page to practise HR and technical questions with instant feedback.",
  },
  {
    keys: ["roadmap", "career", "path"],
    a: "A career roadmap breaks your goal into clear stages. For an AI Engineer that's usually: Foundations → Data → Machine Learning → Deep Learning → Generative AI → Career prep. Check out your personalised roadmap on the Career Roadmap page!",
  },
];

const FALLBACK =
  "That's a great question! While I'm a demo assistant with a set of sample answers, I can help with topics like AI, machine learning, Python, neural networks, SQL, resumes, interviews and career roadmaps. Try asking about one of those!";

function getResponse(text) {
  const t = text.toLowerCase();
  for (const item of KNOWLEDGE) {
    if (item.keys.some((k) => t.includes(k))) return item.a;
  }
  return FALLBACK;
}

function appendMessage(role, text) {
  const body = document.getElementById("chat-body");
  const msg = document.createElement("div");
  msg.className = "msg " + role;
  const avatar = role === "ai" ? "🤖" : "🧑";
  msg.innerHTML = `
    <div class="mini-avatar">${avatar}</div>
    <div class="bubble">${text}</div>`;
  body.appendChild(msg);
  body.scrollTop = body.scrollHeight;
  return msg;
}

function showTyping() {
  const body = document.getElementById("chat-body");
  const t = document.createElement("div");
  t.className = "msg ai typing";
  t.id = "typing";
  t.innerHTML = `<div class="mini-avatar">🤖</div>
    <div class="bubble"><i></i><i></i><i></i></div>`;
  body.appendChild(t);
  body.scrollTop = body.scrollHeight;
}

function removeTyping() {
  const t = document.getElementById("typing");
  if (t) t.remove();
}

function sendMessage(text) {
  if (!text.trim()) return;
  appendMessage("user", text.replace(/</g, "&lt;"));
  showTyping();
  setTimeout(() => {
    removeTyping();
    appendMessage("ai", getResponse(text));
  }, 900);
}

function initAssistant() {
  const input = document.getElementById("chat-input");
  const sendBtn = document.getElementById("chat-send");
  if (!input) return;

  function submit() {
    const val = input.value;
    if (!val.trim()) return;
    input.value = "";
    sendMessage(val);
  }

  sendBtn.addEventListener("click", submit);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") submit();
  });

  document.querySelectorAll(".suggestion").forEach((s) =>
    s.addEventListener("click", () => {
      sendMessage(s.textContent.trim());
    })
  );
}

document.addEventListener("DOMContentLoaded", initAssistant);
