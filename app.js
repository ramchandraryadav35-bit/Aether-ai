const modeMeta = {
  pulse: {
    title: "Morning Pulse",
    subtitle: "Your 60-second daily snapshot — schedule, renewals, and top priorities."
  },
  capture: {
    title: "Capture & Recall",
    subtitle: "Private on-device knowledge vault with instant semantic filtering."
  },
  delegate: {
    title: "Draft & Delegate",
    subtitle: "Cross-app action engine trained on your personal writing tone and rules."
  },
  reset: {
    title: "Evening Reset",
    subtitle: "Close out today, carry over unfinished tasks, and clear mental clutter."
  }
};

const initialVault = [
  {
    tag: "Receipt",
    text: "Laptop Pro 14 Purchase — Invoice #INV-88412 ($1,899). 2-year hardware warranty valid until Nov 2027.",
    date: "Nov 18"
  },
  {
    tag: "Follow-up",
    text: "Rohan is relocating to Pune next month for a Product Lead role; send him local café recommendations.",
    date: "Dec 10"
  },
  {
    tag: "Guardrail",
    text: "Never schedule meetings before 10:00 AM. Keep email drafts concise and direct.",
    date: "Active Rule"
  },
  {
    tag: "Note",
    text: "Architecture idea: Use SQLite-vec for local embeddings and MLX for fast on-device inference.",
    date: "Dec 11"
  }
];

let vaultItems = JSON.parse(localStorage.getItem("aether_vault")) || initialVault;

// Navigation switching
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    const mode = btn.dataset.mode;
    document.getElementById("modeTitle").textContent = modeMeta[mode].title;
    document.getElementById("modeSubtitle").textContent = modeMeta[mode].subtitle;

    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    document.getElementById(`view-${mode}`).classList.add("active");

    if (mode === "reset") renderResetList();
  });
});

// Hybrid routing toggle
let offlineOnly = true;
const privacyBtn = document.getElementById("togglePrivacyBtn");
privacyBtn.addEventListener("click", () => {
  offlineOnly = !offlineOnly;
  privacyBtn.textContent = offlineOnly
    ? "Routing: 100% Offline"
    : "Routing: Hybrid (PII Stripped)";
});

// Vault rendering & search
function renderVault(filter = "") {
  const container = document.getElementById("vaultList");
  const q = filter.trim().toLowerCase();
  const filtered = vaultItems.filter(
    (item) =>
      item.text.toLowerCase().includes(q) || item.tag.toLowerCase().includes(q)
  );

  container.innerHTML = filtered
    .map(
      (item) => `
      <div class="vault-item">
        <span class="vault-tag">${item.tag} · ${item.date}</span>
        <p>${item.text}</p>
      </div>
    `
    )
    .join("");
}

document.getElementById("saveCaptureBtn").addEventListener("click", () => {
  const input = document.getElementById("captureInput");
  const tag = document.getElementById("captureTag").value;
  const text = input.value.trim();
  if (!text) return;

  vaultItems.unshift({ tag, text, date: "Just now" });
  localStorage.setItem("aether_vault", JSON.stringify(vaultItems));
  input.value = "";
  renderVault(document.getElementById("vaultSearch").value);
});

document.getElementById("vaultSearch").addEventListener("input", (e) => {
  renderVault(e.target.value);
});

// Draft & Delegate presets + execution
document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.getElementById("delegatePrompt").value = chip.dataset.prompt;
  });
});

document.getElementById("runDelegateBtn").addEventListener("click", () => {
  const prompt = document.getElementById("delegatePrompt").value.trim().toLowerCase();
  const out = document.getElementById("delegateOutput");
  if (!prompt) return;

  let response = "";
  if (prompt.includes("warranty") || prompt.includes("laptop")) {
    response =
      "Found local record: Invoice #INV-88412 (Laptop Pro 14, purchased Nov 18).\n\n" +
      "Subject: Hardware Warranty Claim — Invoice #INV-88412\n\n" +
      "Hi Support Team,\n" +
      "I am reaching out regarding my Laptop Pro 14 (Invoice #INV-88412, covered under the 2-year hardware warranty). Please let me know the next steps for a diagnostic check.\n\n" +
      "Best regards";
  } else if (prompt.includes("rohan")) {
    response =
      "Context pulled from Dec 10 note: Rohan is moving to Pune for a Product Lead role.\n\n" +
      "Draft Message:\n" +
      "Hey Rohan — huge congrats again on the new Product Lead role in Pune! Let me know once you're settled in; happy to share a few great coffee spots around town.";
  } else {
    response =
      "Executed locally using your personal style rules (concise, direct):\n\n" +
      "• Completed: Q4 roadmap review\n" +
      "• In Progress: Laptop warranty follow-up & Pune notes for Rohan\n" +
      "• Tomorrow Focus: Protected 90-minute deep work block at 3:00 PM";
  }

  out.textContent = response;
  out.classList.remove("hidden");
});

// Evening Reset sync with Morning Pulse checkboxes
function renderResetList() {
  const container = document.getElementById("resetChecklist");
  const tasks = document.querySelectorAll("#pulseTasks li");
  container.innerHTML = "";

  tasks.forEach((li) => {
    const checked = li.querySelector("input").checked;
    const label = li.textContent.trim();
    const row = document.createElement("div");
    row.className = "reset-row";
    row.innerHTML = `
      <span>${label}</span>
      <strong>${checked ? "Done ✓" : "Roll to Tomorrow →"}</strong>
    `;
    container.appendChild(row);
  });
}

document.getElementById("commitResetBtn").addEventListener("click", () => {
  const dump = document.getElementById("brainDump").value.trim();
  if (dump) {
    vaultItems.unshift({ tag: "Note", text: dump, date: "Evening Reset" });
    localStorage.setItem("aether_vault", JSON.stringify(vaultItems));
    document.getElementById("brainDump").value = "";
    renderVault();
  }
  document.getElementById("resetConfirm").textContent =
    "Saved to local vault. Tomorrow's Morning Pulse is ready.";
});

// Initial render
renderVault();
