const state = {
  ecoCoins: Number(localStorage.getItem("ecoCoins")) || 120,
  reports: JSON.parse(localStorage.getItem("reports")) || [],
  profile: JSON.parse(localStorage.getItem("profile")) || {
    name: "",
    barangay: "",
    coins: Number(localStorage.getItem("ecoCoins")) || 120
  },
  theme: localStorage.getItem("theme") || "light",
  guideFilter: "all",
  guideSearch: ""
};

const screens = document.querySelectorAll(".screen");
const navButtons = document.querySelectorAll(".nav-btn");
const featureButtons = document.querySelectorAll(".feature-card");
const quickButtons = document.querySelectorAll(".small-action");
const backButtons = document.querySelectorAll(".back-btn");
const openProfileBtn = document.getElementById("openProfileBtn");
const themeBtn = document.getElementById("themeBtn");
const reportForm = document.getElementById("reportForm");
const reportSuccess = document.getElementById("reportSuccess");
const toast = document.getElementById("toast");
const coinsDisplay = document.getElementById("coinsDisplay");
const reportsDisplay = document.getElementById("reportsDisplay");
const completedDisplay = document.getElementById("completedDisplay");
const ecoCoinsEl = document.getElementById("ecoCoins");
const coinMessage = document.getElementById("coinMessage");
const rewardList = document.getElementById("rewardList");
const activityList = document.getElementById("activityList");
const profileForm = document.getElementById("profileForm");
const profileName = document.getElementById("profileName");
const profileBarangay = document.getElementById("profileBarangay");
const profileCoins = document.getElementById("profileCoins");
const saveProfileBtn = profileForm.querySelector(".primary-btn");
const guideCards = document.getElementById("guideCards");
const guideSearch = document.getElementById("guideSearch");
const filterBtns = document.querySelectorAll(".filter-btn");
const photoUpload = document.getElementById("photoUpload");
const photoPreviewWrap = document.getElementById("photoPreviewWrap");
const photoPreview = document.getElementById("photoPreview");
const historyList = document.getElementById("historyList");
const resetDataBtn = document.getElementById("resetDataBtn");
const greeting = document.getElementById("greeting");
const viewAllBtn = document.querySelector(".section-head .text-btn");

const guideData = [
  {
    category: "biodegradable",
    icon: "🍂",
    title: "Biodegradable",
    desc: "Food scraps, leaves, paper towels, garden waste, fruit peels.",
    examples: ["Food scraps", "Leaves", "Paper towels", "Fruit peel"],
    do: "Great for composting.",
  },
  {
    category: "recyclable",
    icon: "♻️",
    title: "Recyclable",
    desc: "Bottles, cans, cartons, newspapers, and clean plastics.",
    examples: ["Bottles", "Cans", "Cartons", "Clean plastics"],
    do: "Clean and dry before recycling.",
  },
  {
    category: "residual",
    icon: "🗑️",
    title: "Residual",
    desc: "Waste that cannot be composted or recycled, like sachets and contaminated items.",
    examples: ["Sachets", "Dirty tissues", "Broken items", "Contaminated wrappers"],
    do: "Place in sealed plastic before disposal.",
  }
];

const rewardData = [
  { cost: 100, title: "10 PHP mobile load", desc: "Partner Store reward", status: "Available" },
  { cost: 150, title: "School supplies voucher", desc: "Notebook or pen set", status: "Available" },
  { cost: 200, title: "Eco-bag", desc: "Reusable barangay eco-bag", status: "Available" }
];

function saveState() {
  localStorage.setItem("ecoCoins", state.ecoCoins);
  localStorage.setItem("reports", JSON.stringify(state.reports));
  localStorage.setItem("profile", JSON.stringify(state.profile));
  localStorage.setItem("theme", state.theme);
}

function showScreen(id) {
  screens.forEach(screen => screen.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  navButtons.forEach(btn => btn.classList.toggle("active", btn.dataset.target === id));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function toastMsg(message) {
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(toastMsg.timer);
  toastMsg.timer = setTimeout(() => toast.classList.add("hidden"), 2500);
}

function showSaveFeedback(button, isReset = false) {
  const originalText = button.textContent;
  const originalBg = button.style.background;
  
  button.textContent = isReset ? "Reset!" : "Saved ✓";
  button.className = isReset ? "primary-btn reset-feedback" : "primary-btn save-feedback";
  
  setTimeout(() => {
    button.textContent = originalText;
    button.className = "primary-btn";
    button.style.background = originalBg;
  }, 1500);
}

function updateDashboard() {
  coinsDisplay.textContent = state.ecoCoins;
  reportsDisplay.textContent = state.reports.length;
  completedDisplay.textContent = state.reports.filter(r => r.status === "Completed").length;
  ecoCoinsEl.textContent = state.ecoCoins;
  profileCoins.value = state.profile.coins || state.ecoCoins;
  profileName.value = state.profile.name || "";
  profileBarangay.value = state.profile.barangay || "";

  const nextReward = rewardData.find(r => state.ecoCoins < r.cost);
  coinMessage.textContent = nextReward
    ? `You are ${nextReward.cost - state.ecoCoins} points away from your next reward.`
    : "You can redeem all listed rewards now.";

  greeting.textContent = state.profile.name
    ? `Welcome, ${state.profile.name}! Help keep your barangay clean and earn rewards!`
    : "Help keep your barangay clean and earn rewards!";

  renderRewards();
  renderHistory();
  saveState();
}

function renderRewards() {
  rewardList.innerHTML = "";
  rewardData.forEach(reward => {
    const canRedeem = state.ecoCoins >= reward.cost;
    const card = document.createElement("div");
    card.className = "reward-card";
    card.innerHTML = `
      <div>
        <h4>${reward.cost} Eco-Coins</h4>
        <p>${reward.title}</p>
        <p>${reward.desc}</p>
      </div>
      <button class="redeem-btn" ${canRedeem ? "" : "disabled"} data-cost="${reward.cost}">
        Redeem
      </button>
    `;
    rewardList.appendChild(card);
  });

  rewardList.querySelectorAll(".redeem-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const cost = Number(btn.dataset.cost);
      if (state.ecoCoins >= cost) {
        state.ecoCoins -= cost;
        state.profile.coins = state.ecoCoins;
        state.reports.unshift({
          date: new Date().toLocaleString(),
          title: `Redeemed reward worth ${cost} coins`,
          type: "Reward redemption",
          status: "Completed"
        });
        toastMsg("Reward redeemed successfully.");
        updateDashboard();
      }
    });
  });
}

function renderGuide() {
  const query = state.guideSearch.toLowerCase();
  const filtered = guideData.filter(item => {
    const matchesFilter = state.guideFilter === "all" || item.category === state.guideFilter;
    const text = `${item.title} ${item.desc} ${item.examples.join(" ")}`.toLowerCase();
    const matchesSearch = text.includes(query);
    return matchesFilter && matchesSearch;
  });

  guideCards.innerHTML = filtered.map(item => `
    <div class="seg-card ${item.category}">
      <div class="seg-head">
        <span class="seg-icon">${item.icon}</span>
        <h3>${item.title}</h3>
      </div>
      <p>${item.desc}</p>
      <p><strong>Examples:</strong> ${item.examples.join(", ")}</p>
      <p><strong>Tip:</strong> ${item.do}</p>
    </div>
  `).join("");

  if (!filtered.length) {
    guideCards.innerHTML = `<div class="info-box">No matching waste type found.</div>`;
  }
}

function renderHistory() {
  historyList.innerHTML = "";
  if (!state.reports.length) {
    historyList.innerHTML = `<div class="info-box">No reports yet. Start by submitting a waste report.</div>`;
    return;
  }

  state.reports.forEach((report) => {
    const item = document.createElement("div");
    item.className = "history-item";
    item.innerHTML = `
      <h4>${report.title}</h4>
      <p><strong>Type:</strong> ${report.type}</p>
      <p><strong>Barangay:</strong> ${report.barangay}</p>
      <p><strong>Location:</strong> ${report.location}</p>
      <p><strong>Priority:</strong> ${report.priority}</p>
      <p><strong>Date:</strong> ${report.date}</p>
      <span class="badge">${report.status}</span>
    `;
    historyList.appendChild(item);
  });
}

// Event Listeners
navButtons.forEach(btn => btn.addEventListener("click", () => showScreen(btn.dataset.target)));
featureButtons.forEach(btn => btn.addEventListener("click", () => showScreen(btn.dataset.target)));
quickButtons.forEach(btn => btn.addEventListener("click", () => showScreen(btn.dataset.target)));
backButtons.forEach(btn => btn.addEventListener("click", () => showScreen(btn.dataset.target)));
openProfileBtn.addEventListener("click", () => showScreen("profileScreen"));

// View All button now shows ALL history
viewAllBtn.addEventListener("click", () => showScreen("reportHistoryScreen"));

themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  state.theme = document.body.classList.contains("dark") ? "dark" : "light";
  themeBtn.textContent = state.theme === "dark" ? "☀️" : "🌙";
  saveState();
});

guideSearch.addEventListener("input", (e) => {
  state.guideSearch = e.target.value;
  renderGuide();
});

filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.guideFilter = btn.dataset.filter;
    renderGuide();
  });
});

photoUpload.addEventListener("change", () => {
  const file = photoUpload.files[0];
  if (!file) {
    photoPreviewWrap.classList.add("hidden");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    photoPreview.src = reader.result;
    photoPreviewWrap.classList.remove("hidden");
  };
  reader.readAsDataURL(file);
});

reportForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const barangay = document.getElementById("barangay").value;
  const location = document.getElementById("locationDetails").value;
  const problemType = document.getElementById("problemType").value;
  const priority = document.getElementById("priority").value;
  const note = document.getElementById("note").value;

  if (!barangay || !location || !problemType) {
    toastMsg("Please complete all required fields.");
    return;
  }

  state.ecoCoins += priority === "Urgent" ? 20 : priority === "High" ? 15 : 10;
  state.profile.coins = state.ecoCoins;

  state.reports.unshift({
    date: new Date().toLocaleString(),
    title: `${problemType} reported`,
    type: problemType,
    barangay,
    location,
    priority,
    note,
    status: priority === "Urgent" ? "Urgent" : "Pending"
  });

  reportForm.reset();
  photoPreviewWrap.classList.add("hidden");
  reportSuccess.textContent = "Thank you! Your report has been sent to the barangay.";
  reportSuccess.classList.remove("hidden");

  toastMsg("Waste report submitted.");
  updateDashboard();

  setTimeout(() => reportSuccess.classList.add("hidden"), 3000);
});

// FIXED Profile Save - shows "Saved ✓" feedback
profileForm.addEventListener("submit", (e) => {
  e.preventDefault();
  state.profile.name = profileName.value.trim();
  state.profile.barangay = profileBarangay.value.trim();
  state.profile.coins = Number(profileCoins.value) || 0;
  state.ecoCoins = state.profile.coins;
  showSaveFeedback(saveProfileBtn);
  toastMsg("Profile saved successfully!");
  updateDashboard();
});

// FIXED Reset Data - resets everything and shows feedback
resetDataBtn.addEventListener("click", () => {
  if (!confirm("Reset ALL data? This will clear your name, barangay, eco-coins, reports, and everything else.")) return;
  
  // Show reset feedback on reset button
  showSaveFeedback(resetDataBtn, true);
  
  // Reset everything
  localStorage.clear();
  state.ecoCoins = 120;
  state.reports = [];
  state.profile = { name: "", barangay: "", coins: 120 };
  state.theme = "light";
  
  document.body.classList.remove("dark");
  themeBtn.textContent = "🌙";
  
  updateDashboard();
  renderGuide();
  showScreen("homeScreen");
  toastMsg("All data has been reset!");
});

// Problem type selectors
const selectButtons = document.querySelectorAll(".select-btn");
const problemTypeInput = document.getElementById("problemType");
selectButtons.forEach(button => {
  button.addEventListener("click", () => {
    selectButtons.forEach(btn => {
      btn.textContent = "Select";
      btn.classList.remove("selected");
    });
    button.textContent = "Selected";
    button.classList.add("selected");
    problemTypeInput.value = button.dataset.value;
  });
});

// Initialize
if (state.theme === "dark") {
  document.body.classList.add("dark");
  themeBtn.textContent = "☀️";
}

updateDashboard();
renderGuide();
showScreen("homeScreen");