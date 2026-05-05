const desktop = document.getElementById("desktop");
const windows = Array.from(document.querySelectorAll(".window"));
const dockButtons = Array.from(document.querySelectorAll(".dock-button"));
const terminalScreen = document.getElementById("terminalScreen");
const terminalInput = document.getElementById("terminalInput");
const liveTime = document.getElementById("liveTime");
const copyEmailButton = document.getElementById("copyEmail");
const copyFeedback = document.getElementById("copyFeedback");
const email = "noureddinezouana@gmail.com";

let topZ = 30;

function setActiveState() {
  dockButtons.forEach((button) => {
    const id = button.dataset.open;
    const windowEl = document.querySelector(`.window[data-window="${id}"]`);
    button.classList.toggle("active", Boolean(windowEl && windowEl.classList.contains("is-open")));
  });
}

function bringToFront(windowEl) {
  topZ += 1;
  windowEl.style.zIndex = topZ;
}

function keepWindowInBounds(windowEl) {
  const margin = 10;
  const rect = windowEl.getBoundingClientRect();
  const maxLeft = window.innerWidth - rect.width - margin;
  const maxTop = window.innerHeight - rect.height - 92;
  const left = Math.max(margin, Math.min(rect.left, Math.max(margin, maxLeft)));
  const top = Math.max(64, Math.min(rect.top, Math.max(64, maxTop)));

  windowEl.style.left = `${left}px`;
  windowEl.style.top = `${top}px`;
}

function openWindow(id) {
  const windowEl = document.querySelector(`.window[data-window="${id}"]`);
  if (!windowEl) return;

  windowEl.style.display = "block";
  windowEl.classList.add("is-open");
  bringToFront(windowEl);
  keepWindowInBounds(windowEl);

  gsap.killTweensOf(windowEl);
  gsap.fromTo(
    windowEl,
    { opacity: 0, scale: 0.85, y: 20 },
    { opacity: 1, scale: 1, y: 0, duration: 0.36, ease: "power3.out" }
  );

  setActiveState();

  if (id === "terminal") {
    setTimeout(() => terminalInput.focus(), 150);
  }
}

function closeWindow(id) {
  const windowEl = document.querySelector(`.window[data-window="${id}"]`);
  if (!windowEl) return;

  gsap.killTweensOf(windowEl);
  gsap.to(windowEl, {
    opacity: 0,
    scale: 0.85,
    y: 20,
    duration: 0.24,
    ease: "power2.in",
    onComplete: () => {
      windowEl.style.display = "none";
      windowEl.classList.remove("is-open");
      setActiveState();
    }
  });
}

function toggleWindow(id) {
  const windowEl = document.querySelector(`.window[data-window="${id}"]`);
  if (!windowEl) return;

  if (windowEl.classList.contains("is-open")) {
    closeWindow(id);
    return;
  }

  openWindow(id);
}

function makeDraggable(windowEl) {
  const handle = windowEl.querySelector(".window-header");
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let startLeft = 0;
  let startTop = 0;

  handle.addEventListener("pointerdown", (event) => {
    if (event.target.classList.contains("dot")) return;

    dragging = true;
    bringToFront(windowEl);
    startX = event.clientX;
    startY = event.clientY;

    const rect = windowEl.getBoundingClientRect();
    startLeft = rect.left;
    startTop = rect.top;

    handle.setPointerCapture(event.pointerId);
  });

  handle.addEventListener("pointermove", (event) => {
    if (!dragging) return;

    const rect = windowEl.getBoundingClientRect();
    const margin = 8;
    const dockSafeArea = window.innerWidth < 640 ? 98 : 84;
    const maxLeft = window.innerWidth - rect.width - margin;
    const maxTop = window.innerHeight - rect.height - dockSafeArea;
    const nextLeft = startLeft + event.clientX - startX;
    const nextTop = startTop + event.clientY - startY;

    windowEl.style.left = `${Math.max(margin, Math.min(nextLeft, Math.max(margin, maxLeft)))}px`;
    windowEl.style.top = `${Math.max(58, Math.min(nextTop, Math.max(58, maxTop)))}px`;
  });

  handle.addEventListener("pointerup", () => {
    dragging = false;
  });

  handle.addEventListener("pointercancel", () => {
    dragging = false;
  });
}

const terminalCommands = {
  help: `Available commands:
help, about, skills, projects, bricotrust, debriefing, contact, clear`,
  about: "Noureddine Zouana - Full-Stack Developer specialized in Laravel, Vue.js, Docker, and structured web applications.",
  skills: "Laravel, Vue.js, PHP, Docker, PostgreSQL, MySQL, Postman, Git, GitHub, REST API, Blade, JavaScript.",
  projects: `1. BricoTrust - Artisan Marketplace - Laravel API & Vue.js
2. Debriefing System - Internal Pedagogical Management System - Laravel & Blade`,
  bricotrust: `BricoTrust connects clients with trusted local artisans through profile validation, geolocation search, reviews, reports, and leaderboard ranking.
GitHub: https://github.com/noureddinezn/FileRouge`,
  debriefing: `Debriefing System helps trainers and administration manage briefs, sprints, classes, competencies, and learner progress.
GitHub: https://github.com/noureddinezn/Gestion_debreifing`,
  contact: `Email: noureddinezouana@gmail.com
LinkedIn: Noureddine Zouana`
};

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function appendTerminalLine(html, className = "terminal-output") {
  const row = document.createElement("div");
  row.className = className;
  row.innerHTML = html;
  terminalScreen.insertBefore(row, terminalScreen.querySelector(".terminal-input-row"));
  gsap.from(row, { opacity: 0, y: 4, duration: 0.18, ease: "power2.out" });
  terminalScreen.scrollTop = terminalScreen.scrollHeight;
}

function runTerminalCommand(rawCommand) {
  const command = rawCommand.trim().toLowerCase();

  appendTerminalLine(
    `<span class="terminal-prompt">noureddine@portfolio:~$</span> ${escapeHtml(rawCommand)}`,
    "terminal-line"
  );

  if (command === "clear") {
    Array.from(terminalScreen.querySelectorAll(".terminal-output, .terminal-line")).forEach((line) => line.remove());
    return;
  }

  const output = terminalCommands[command] || 'Command not found. Type "help" to see available commands.';
  appendTerminalLine(escapeHtml(output));
}

function updateTime() {
  const now = new Date();
  liveTime.textContent = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
}

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(email);
  } catch (error) {
    const helper = document.createElement("textarea");
    helper.value = email;
    document.body.appendChild(helper);
    helper.select();
    document.execCommand("copy");
    helper.remove();
  }

  copyFeedback.classList.add("visible");
  setTimeout(() => copyFeedback.classList.remove("visible"), 1800);
}

dockButtons.forEach((button) => {
  button.addEventListener("click", () => toggleWindow(button.dataset.open));
});

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => closeWindow(button.dataset.close));
});

windows.forEach((windowEl) => {
  makeDraggable(windowEl);
  windowEl.addEventListener("pointerdown", () => bringToFront(windowEl));
});

terminalScreen.addEventListener("click", () => terminalInput.focus());
terminalInput.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;

  runTerminalCommand(terminalInput.value);
  terminalInput.value = "";
});

copyEmailButton.addEventListener("click", copyEmail);

desktop.addEventListener("mousemove", (event) => {
  const x = (event.clientX / window.innerWidth - 0.5) * 34;
  const y = (event.clientY / window.innerHeight - 0.5) * 34;

  desktop.style.setProperty("--mx", `${x}px`);
  desktop.style.setProperty("--my", `${y}px`);
});

window.addEventListener("resize", () => {
  windows.forEach((windowEl) => {
    if (windowEl.classList.contains("is-open")) {
      keepWindowInBounds(windowEl);
    }
  });
});

updateTime();
setInterval(updateTime, 1000);

gsap.from(".topbar", { opacity: 0, y: -20, duration: 0.55, ease: "power3.out" });
gsap.from(".desktop-card", { opacity: 0, x: -24, duration: 0.62, delay: 0.12, ease: "power3.out" });
gsap.from(".mission-card", { opacity: 0, x: 24, duration: 0.62, delay: 0.18, ease: "power3.out" });
gsap.from(".dock", { opacity: 0, y: 28, duration: 0.6, delay: 0.24, ease: "power3.out" });

setTimeout(() => openWindow("about"), 520);
