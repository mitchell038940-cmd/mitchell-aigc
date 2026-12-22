/* =========================================================
   米契爾的AIGC — Interactive Screening Room & Upload Studio
   ========================================================= */

const STORAGE_KEY = "mitchell_aigc_works_v1";

const DEFAULT_WORKS = [
  {
    id: "oculus",
    title: "光井之間 Oculus",
    category: "實驗美學",
    year: "2026",
    duration: "01:48",
    aspect: "2.39:1",
    tools: ["Veo 3", "Midjourney", "DaVinci Resolve"],
    cover: "assets/hero.jpg",
    sourceType: "sample",
    videoUrl: "",
    description: "探索建築空間與時間靜止的視覺詩。巨大的圓形天窗將午後金光切入積水的粗獷主義大廳，光束裡的微塵與波紋同步流動。",
    prompt: "Cinematic wide film still of a solitary silhouette standing inside a monumental brutalist concrete hall flooded with shallow reflective water, warm golden volumetric sunlight pouring diagonally through a giant circular oculus overhead, drifting dust motes, anamorphic 65mm lens, subtle 35mm film grain.",
    featured: true,
    createdAt: 1797900600000
  },
  {
    id: "lantern-rain",
    title: "雨落燈巷 After the Rain",
    category: "敘事短片",
    year: "2026",
    duration: "02:14",
    aspect: "16:9",
    tools: ["Kling 2.1", "Midjourney", "Suno"],
    cover: "assets/lantern-rain.jpg",
    sourceType: "sample",
    videoUrl: "",
    description: "雨後的濕潤石板路倒映著微暖的燈籠光影，撐著透明傘的旅人緩步走向巷弄深處。向經典華語電影的鎢絲燈色調致敬。",
    prompt: "Quiet wet cobblestone alley at night after rain, warm paper lanterns glowing in soft amber and muted vermilion reflected in dark puddles, gentle mist drifting past wooden eaves, lone traveler with clear umbrella, Kodak Vision3 tungsten lighting.",
    createdAt: 1797890000000
  },
  {
    id: "desert-monolith",
    title: "暮色探測線 Dusk Rover",
    category: "科幻探索",
    year: "2026",
    duration: "01:36",
    aspect: "2.39:1",
    tools: ["Sora", "Flux Pro", "After Effects"],
    cover: "assets/desert-monolith.jpg",
    sourceType: "sample",
    videoUrl: "",
    description: "藍調時刻的赤土沙丘邊界，無人探測車在風沙中短暫停駐。以寫實工業設計與大畫幅景深，營造孤寂卻充滿希望的遠征氛圍。",
    prompt: "Epic IMAX cinematic shot of a sculpted matte-ivory futuristic exploration rover pausing before vast terracotta sand dunes at blue-hour dusk, soft peach horizon glow, windblown fine sand swirling near the tires, monumental scale.",
    createdAt: 1797800000000
  },
  {
    id: "glass-botanical",
    title: "琉璃蘭語 Glass Flora",
    category: "商業概念",
    year: "2026",
    duration: "00:58",
    aspect: "16:9",
    tools: ["Runway Gen-4", "Midjourney", "Soundly"],
    cover: "assets/glass-botanical.jpg",
    sourceType: "sample",
    videoUrl: "",
    description: "為高端香氛與珠寶概念打造的微距視覺短片。手工吹製般的透明蘭花與液態金絲懸浮於黑曜石水波之上，捕捉細膩焦散光影。",
    prompt: "High-fashion experimental macro film still of sculptural translucent blown-glass orchids and liquid gold filaments hovering above ripples of dark obsidian water, delicate caustic light refractions, warm champagne rim lighting.",
    createdAt: 1797700000000
  },
  {
    id: "cloud-express",
    title: "雲端特快車 Cloud Viaduct",
    category: "敘事短片",
    year: "2026",
    duration: "02:05",
    aspect: "16:9",
    tools: ["Veo 3", "Kling 2.1", "DaVinci Resolve"],
    cover: "assets/cloud-express.jpg",
    sourceType: "sample",
    videoUrl: "",
    description: "清晨第一道陽光刺破山嵐，復古黃銅蒸氣列車沿著石造拱橋駛過雲海。透過空拍長鏡頭慢慢推進，喚起遠行的浪漫記憶。",
    prompt: "Poetic cinematic aerial still of a sleek vintage brass-and-cream alpine train crossing a narrow stone viaduct above a swirling sea of sunlit clouds between dramatic slate mountain peaks at golden sunrise.",
    createdAt: 1797600000000
  },
  {
    id: "ocean-lighthouse",
    title: "霧海孤燈 Basalt Beacon",
    category: "實驗美學",
    year: "2026",
    duration: "01:22",
    aspect: "2.39:1",
    tools: ["Runway Gen-4", "Midjourney", "Suno"],
    cover: "assets/ocean-lighthouse.jpg",
    sourceType: "sample",
    videoUrl: "",
    description: "在海霧與巨浪交界的玄武岩峭壁上，黃銅燈塔以穩定的節奏掃出一道溫暖光柱。搭配低頻海浪聲，適合作為夜晚靜心的短片循環。",
    prompt: "Atmospheric cinematic film still of a lone dark basalt sea cliff with a historic brass lighthouse beaming a gentle warm golden shaft of light through swirling teal-slate ocean fog at twilight, moody dramatic waves below.",
    createdAt: 1797500000000
  }
];

const CATEGORIES = ["全部", "敘事短片", "科幻探索", "實驗美學", "商業概念"];

// State
let works = loadWorks();
let sessionLocalUrls = new Set();
let activeCategory = "全部";
let searchQuery = "";
let sortMode = "newest";
let currentFilmId = null;
let uploadMode = "local";
let pendingLocalFile = null;
let simTimer = null;
let simElapsed = 0;
let simDuration = 60;
let simPlaying = false;

// DOM Elements
const siteHeader = document.getElementById("siteHeader");
const navLinks = document.getElementById("navLinks");
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const filterTabs = document.getElementById("filterTabs");
const galleryGrid = document.getElementById("galleryGrid");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const statWorksCount = document.getElementById("statWorksCount");

const playerModal = document.getElementById("playerModal");
const playerStage = document.getElementById("playerStage");
const playerTitle = document.getElementById("playerTitle");
const playerCat = document.getElementById("playerCat");
const playerDesc = document.getElementById("playerDesc");
const playerPromptBox = document.getElementById("playerPromptBox");
const playerPrompt = document.getElementById("playerPrompt");
const playerMetaList = document.getElementById("playerMetaList");
const playerTools = document.getElementById("playerTools");
const prevFilmBtn = document.getElementById("prevFilmBtn");
const nextFilmBtn = document.getElementById("nextFilmBtn");
const deleteFilmBtn = document.getElementById("deleteFilmBtn");
const copyPromptBtn = document.getElementById("copyPromptBtn");

const uploadModal = document.getElementById("uploadModal");
const uploadForm = document.getElementById("uploadForm");
const tabLocalMode = document.getElementById("tabLocalMode");
const tabUrlMode = document.getElementById("tabUrlMode");
const localModeFields = document.getElementById("localModeFields");
const urlModeFields = document.getElementById("urlModeFields");
const videoDropzone = document.getElementById("videoDropzone");
const videoFileInput = document.getElementById("videoFileInput");
const filePreviewBar = document.getElementById("filePreviewBar");
const filePreviewThumb = document.getElementById("filePreviewThumb");
const filePreviewName = document.getElementById("filePreviewName");
const filePreviewMeta = document.getElementById("filePreviewMeta");
const clearFileBtn = document.getElementById("clearFileBtn");

const toastContainer = document.getElementById("toastContainer");

// ---------- Persistence ----------
function loadWorks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.filter((item) => item && item.sourceType !== "local");
      }
    }
  } catch (err) {
    console.warn("Failed to load works from storage:", err);
  }
  return structuredClone(DEFAULT_WORKS);
}

function saveWorks() {
  try {
    const persistable = works.filter((w) => w.sourceType !== "local");
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persistable));
  } catch (err) {
    console.warn("Failed to save works:", err);
  }
}

// ---------- Helpers ----------
function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function parseDurationSeconds(durStr = "01:00") {
  const parts = String(durStr).trim().split(":").map(Number);
  if (parts.length === 2 && !parts.some(Number.isNaN)) {
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 3 && !parts.some(Number.isNaN)) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  return 60;
}

function formatSeconds(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function extractYouTubeId(url) {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) {
      return u.pathname.replace("/", "").trim();
    }
    if (u.hostname.includes("youtube.com")) {
      if (u.searchParams.get("v")) return u.searchParams.get("v");
      const m = u.pathname.match(/\/(embed|shorts)\/([^/?#]+)/);
      if (m) return m[2];
    }
  } catch (_) {}
  return null;
}

function extractVimeoId(url) {
  try {
    const u = new URL(url);
    if (u.hostname.includes("vimeo.com")) {
      const m = u.pathname.match(/\/(\d+)/);
      if (m) return m[1];
    }
  } catch (_) {}
  return null;
}

function showToast(msg) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  toastContainer.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateY(8px)";
    el.style.transition = "all 0.25s ease";
    setTimeout(() => el.remove(), 260);
  }, 2800);
}

function sourceLabel(type) {
  switch (type) {
    case "local": return "本機影片";
    case "youtube": return "YouTube";
    case "vimeo": return "Vimeo";
    case "mp4": return "MP4 串流";
    default: return "範例放映";
  }
}

// ---------- Rendering ----------
function getVisibleWorks() {
  const galleryWorks = works.filter((w) => {
    // Keep hero featured film accessible via hero button AND in grid only if filtered or total <= 6
    const catMatch = activeCategory === "全部" || w.category === activeCategory;
    if (!catMatch) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      w.title.toLowerCase().includes(q) ||
      (w.description || "").toLowerCase().includes(q) ||
      (w.prompt || "").toLowerCase().includes(q) ||
      (w.tools || []).some((t) => t.toLowerCase().includes(q))
    );
  });

  const sorted = [...galleryWorks];
  if (sortMode === "duration") {
    sorted.sort((a, b) => parseDurationSeconds(b.duration) - parseDurationSeconds(a.duration));
  } else if (sortMode === "title") {
    sorted.sort((a, b) => a.title.localeCompare(b.title, "zh-Hant"));
  } else {
    sorted.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }
  return sorted;
}

function renderFilterTabs() {
  filterTabs.innerHTML = CATEGORIES.map((cat) => {
    const count = cat === "全部" ? works.length : works.filter((w) => w.category === cat).length;
    const active = cat === activeCategory;
    return `
      <button type="button" class="filter-tab ${active ? "active" : ""}" data-cat="${escapeHtml(cat)}" role="tab" aria-selected="${active}">
        ${escapeHtml(cat)}<span class="filter-count">${count}</span>
      </button>
    `;
  }).join("");

  filterTabs.querySelectorAll(".filter-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCategory = btn.dataset.cat;
      renderFilterTabs();
      renderGallery();
    });
  });
}

function renderGallery() {
  if (statWorksCount) statWorksCount.textContent = String(works.length);
  const items = getVisibleWorks();

  // Apply diptych editorial rhythm when showing default unfiltered gallery
  const useEditorial = activeCategory === "全部" && !searchQuery && items.length >= 5;
  galleryGrid.classList.toggle("editorial-layout", useEditorial);

  // Exclude hero flagship only when showing full gallery and hero card exists, so hero image isn't duplicated right below
  const displayItems = useEditorial
    ? items.filter((w) => w.id !== "oculus")
    : items;

  if (displayItems.length === 0) {
    galleryGrid.innerHTML = `
      <div class="empty-state">
        <h3>找不到符合條件的作品</h3>
        <p>試著切換其他分類、清除搜尋關鍵字，或直接新增你的第一支 AIGC 影片。</p>
        <button type="button" class="btn btn-primary btn-sm" id="emptyUploadBtn">新增影片作品</button>
      </div>
    `;
    const btn = document.getElementById("emptyUploadBtn");
    if (btn) btn.addEventListener("click", () => openUploadModal("local"));
    return;
  }

  galleryGrid.innerHTML = displayItems.map((item) => {
    const badgeText = item.sourceType !== "sample" ? sourceLabel(item.sourceType) : "";
    const coverSrc = item.cover || "assets/hero.jpg";
    return `
      <article class="film-card" data-id="${escapeHtml(item.id)}" tabindex="0" role="button" aria-label="播放 ${escapeHtml(item.title)}">
        <div class="film-thumb-wrap">
          <img class="film-thumb" src="${escapeHtml(coverSrc)}" alt="${escapeHtml(item.title)}" loading="lazy" />
          <div class="film-overlay" aria-hidden="true">
            <div class="play-ring">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style="margin-left:2px;">
                <path d="M8 5v14l11-7z"/>
              </svg>
            </div>
          </div>
          ${badgeText ? `<span class="film-source-badge">${escapeHtml(badgeText)}</span>` : ""}
          <span class="film-duration">${escapeHtml(item.duration || "01:00")}</span>
        </div>
        <div class="film-meta-top">
          <span class="film-cat">${escapeHtml(item.category)}</span>
          <span>${escapeHtml(item.year || "2026")} · ${escapeHtml(item.aspect || "16:9")}</span>
        </div>
        <h3 class="film-title">${escapeHtml(item.title)}</h3>
        <p class="film-desc">${escapeHtml(item.description || "")}</p>
        <div class="film-tools">
          ${(item.tools || []).slice(0, 3).map((t) => `<span class="tool-tag">${escapeHtml(t)}</span>`).join("")}
        </div>
      </article>
    `;
  }).join("");

  galleryGrid.querySelectorAll(".film-card").forEach((card) => {
    const open = () => openPlayerModal(card.dataset.id);
    card.addEventListener("click", open);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });
}

// ---------- Screening Room Modal ----------
function stopSimPlayer() {
  if (simTimer) {
    clearInterval(simTimer);
    simTimer = null;
  }
  simPlaying = false;
}

function openPlayerModal(id) {
  const work = works.find((w) => w.id === id);
  if (!work) return;
  currentFilmId = work.id;
  stopSimPlayer();

  playerTitle.textContent = work.title;
  playerCat.textContent = work.category;
  playerDesc.textContent = work.description || "尚無創作簡介。";

  if (work.prompt && work.prompt.trim()) {
    playerPromptBox.hidden = false;
    playerPrompt.textContent = work.prompt;
  } else {
    playerPromptBox.hidden = true;
  }

  playerMetaList.innerHTML = `
    <div class="meta-row"><dt>片源類型</dt><dd>${escapeHtml(sourceLabel(work.sourceType))}</dd></div>
    <div class="meta-row"><dt>片長</dt><dd>${escapeHtml(work.duration || "--:--")}</dd></div>
    <div class="meta-row"><dt>畫面比例</dt><dd>${escapeHtml(work.aspect || "16:9")}</dd></div>
    <div class="meta-row"><dt>年份</dt><dd>${escapeHtml(work.year || "2026")}</dd></div>
  `;

  playerTools.innerHTML = (work.tools || [])
    .map((t) => `<span class="tool-tag">${escapeHtml(t)}</span>`)
    .join("");

  // Render Stage
  if (work.sourceType === "youtube" && work.embedId) {
    playerStage.innerHTML = `
      <iframe
        src="https://www.youtube.com/embed/${encodeURIComponent(work.embedId)}?autoplay=1&rel=0"
        title="${escapeHtml(work.title)}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowfullscreen
      ></iframe>
    `;
  } else if (work.sourceType === "vimeo" && work.embedId) {
    playerStage.innerHTML = `
      <iframe
        src="https://player.vimeo.com/video/${encodeURIComponent(work.embedId)}?autoplay=1"
        title="${escapeHtml(work.title)}"
        allow="autoplay; fullscreen; picture-in-picture"
        allowfullscreen
      ></iframe>
    `;
  } else if ((work.sourceType === "local" || work.sourceType === "mp4") && work.videoUrl) {
    playerStage.innerHTML = `
      <video src="${escapeHtml(work.videoUrl)}" poster="${escapeHtml(work.cover || "")}" controls autoplay playsinline></video>
    `;
  } else {
    // Interactive cinema preview mode for sample artworks
    simDuration = parseDurationSeconds(work.duration);
    simElapsed = 0;
    playerStage.innerHTML = `
      <div class="sim-player playing" id="simPlayer">
        <img class="sim-poster" src="${escapeHtml(work.cover)}" alt="${escapeHtml(work.title)}" />
        <div class="sim-letterbox-badge">PREVIEW · 靜態範例放映（上傳影片後將自動播放實片）</div>
        <div class="sim-controls">
          <div class="sim-progress-track" id="simTrack" role="slider" aria-label="預覽進度條">
            <div class="sim-progress-fill" id="simFill"></div>
          </div>
          <div class="sim-bar">
            <button type="button" class="sim-play-btn" id="simToggleBtn">
              <span id="simToggleIcon">❚❚</span>
              <span id="simToggleLabel">暫停預覽</span>
            </button>
            <span id="simTimecode">00:00 / ${escapeHtml(work.duration || "01:00")}</span>
          </div>
        </div>
      </div>
    `;
    startSimLoop();
  }

  playerModal.classList.add("open");
  document.body.style.overflow = "hidden";
}

function startSimLoop() {
  const simPlayerEl = document.getElementById("simPlayer");
  const simFill = document.getElementById("simFill");
  const simTimecode = document.getElementById("simTimecode");
  const simToggleBtn = document.getElementById("simToggleBtn");
  const simToggleIcon = document.getElementById("simToggleIcon");
  const simToggleLabel = document.getElementById("simToggleLabel");
  const simTrack = document.getElementById("simTrack");

  simPlaying = true;

  const updateUI = () => {
    const pct = simDuration > 0 ? Math.min(100, (simElapsed / simDuration) * 100) : 0;
    if (simFill) simFill.style.width = `${pct}%`;
    if (simTimecode) simTimecode.textContent = `${formatSeconds(simElapsed)} / ${formatSeconds(simDuration)}`;
    if (simPlayerEl) simPlayerEl.classList.toggle("playing", simPlaying);
    if (simToggleIcon) simToggleIcon.textContent = simPlaying ? "❚❚" : "▶";
    if (simToggleLabel) simToggleLabel.textContent = simPlaying ? "暫停預覽" : "繼續預覽";
  };

  simTimer = setInterval(() => {
    if (!simPlaying) return;
    simElapsed += 0.25;
    if (simElapsed >= simDuration) simElapsed = 0;
    updateUI();
  }, 250);

  if (simToggleBtn) {
    simToggleBtn.addEventListener("click", () => {
      simPlaying = !simPlaying;
      updateUI();
    });
  }

  if (simTrack) {
    simTrack.addEventListener("click", (e) => {
      const rect = simTrack.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      simElapsed = ratio * simDuration;
      updateUI();
    });
  }
}

function closePlayerModal() {
  stopSimPlayer();
  playerModal.classList.remove("open");
  playerStage.innerHTML = "";
  document.body.style.overflow = "";
  currentFilmId = null;
}

function switchFilm(delta) {
  if (!currentFilmId || works.length === 0) return;
  const idx = works.findIndex((w) => w.id === currentFilmId);
  if (idx === -1) return;
  const nextIdx = (idx + delta + works.length) % works.length;
  openPlayerModal(works[nextIdx].id);
}

// ---------- Upload & Embed Studio ----------
function setUploadMode(mode) {
  uploadMode = mode;
  tabLocalMode.classList.toggle("active", mode === "local");
  tabLocalMode.setAttribute("aria-selected", String(mode === "local"));
  tabUrlMode.classList.toggle("active", mode === "url");
  tabUrlMode.setAttribute("aria-selected", String(mode === "url"));
  localModeFields.hidden = mode !== "local";
  urlModeFields.hidden = mode !== "url";
}

function openUploadModal(mode = "local") {
  setUploadMode(mode);
  uploadModal.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeUploadModal() {
  uploadModal.classList.remove("open");
  document.body.style.overflow = "";
}

function clearPendingFile() {
  pendingLocalFile = null;
  videoFileInput.value = "";
  filePreviewBar.classList.remove("visible");
  filePreviewThumb.removeAttribute("src");
}

function handleLocalFile(file) {
  if (!file || !file.type.startsWith("video/")) {
    showToast("請選擇有效的影片檔案（MP4 / WebM / MOV）");
    return;
  }

  const objectUrl = URL.createObjectURL(file);
  sessionLocalUrls.add(objectUrl);

  const probe = document.createElement("video");
  probe.muted = true;
  probe.playsInline = true;
  probe.preload = "metadata";
  probe.src = objectUrl;

  const finalize = (durationSec, posterDataUrl, width, height) => {
    const durationStr = durationSec ? formatSeconds(durationSec) : "00:30";
    const ratio = width && height ? (height > width * 1.1 ? "9:16" : width > height * 2.1 ? "2.39:1" : "16:9") : "16:9";
    pendingLocalFile = {
      file,
      objectUrl,
      durationStr,
      poster: posterDataUrl || "assets/hero.jpg",
      aspect: ratio
    };

    filePreviewName.textContent = file.name;
    filePreviewMeta.textContent = `${(file.size / (1024 * 1024)).toFixed(1)} MB · ${durationStr} · ${ratio}`;
    filePreviewThumb.src = pendingLocalFile.poster;
    filePreviewBar.classList.add("visible");

    const titleInput = document.getElementById("workTitleInput");
    if (!titleInput.value.trim()) {
      titleInput.value = file.name.replace(/\.[^.]+$/, "").replaceAll(/[-_]/g, " ");
    }
    const durInput = document.getElementById("workDurationInput");
    if (!durInput.value.trim()) durInput.value = durationStr;
    document.getElementById("workAspectInput").value = ratio;
  };

  probe.addEventListener("loadeddata", () => {
    const targetTime = Math.min(1.0, (probe.duration || 0) * 0.15);
    const capture = () => {
      let poster = "";
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 640;
        canvas.height = Math.round((640 * (probe.videoHeight || 9)) / (probe.videoWidth || 16));
        const ctx = canvas.getContext("2d");
        ctx.drawImage(probe, 0, 0, canvas.width, canvas.height);
        poster = canvas.toDataURL("image/jpeg", 0.82);
      } catch (_) {}
      finalize(probe.duration, poster, probe.videoWidth, probe.videoHeight);
    };
    if (targetTime > 0.05) {
      probe.currentTime = targetTime;
      probe.addEventListener("seeked", capture, { once: true });
    } else {
      capture();
    }
  }, { once: true });

  probe.addEventListener("error", () => {
    finalize(30, "assets/hero.jpg", 1920, 1080);
  }, { once: true });
}

uploadForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.getElementById("workTitleInput").value.trim();
  if (!title) {
    showToast("請輸入作品名稱");
    return;
  }

  const category = document.getElementById("workCategoryInput").value;
  const durationInput = document.getElementById("workDurationInput").value.trim();
  const toolsRaw = document.getElementById("workToolsInput").value.trim();
  const aspect = document.getElementById("workAspectInput").value;
  const description = document.getElementById("workDescInput").value.trim();
  const prompt = document.getElementById("workPromptInput").value.trim();
  const tools = toolsRaw
    ? toolsRaw.split(/[,，、]/).map((s) => s.trim()).filter(Boolean)
    : ["AIGC"];

  let newWork = null;

  if (uploadMode === "local") {
    if (!pendingLocalFile) {
      showToast("請先拖曳或選擇一支影片檔案");
      return;
    }
    newWork = {
      id: `local-${Date.now()}`,
      title,
      category,
      year: String(new Date().getFullYear()),
      duration: durationInput || pendingLocalFile.durationStr,
      aspect,
      tools,
      cover: pendingLocalFile.poster,
      sourceType: "local",
      videoUrl: pendingLocalFile.objectUrl,
      description: description || "透過本機上傳即時預覽的 AIGC 影片作品。",
      prompt,
      createdAt: Date.now()
    };
  } else {
    const rawUrl = document.getElementById("videoUrlInput").value.trim();
    const coverUrl = document.getElementById("coverUrlInput").value.trim();
    if (!rawUrl) {
      showToast("請貼上 YouTube、Vimeo 或 MP4 影片連結");
      return;
    }

    const ytId = extractYouTubeId(rawUrl);
    const vimeoId = extractVimeoId(rawUrl);

    if (ytId) {
      newWork = {
        id: `yt-${Date.now()}`,
        title,
        category,
        year: String(new Date().getFullYear()),
        duration: durationInput || "01:30",
        aspect,
        tools,
        cover: coverUrl || `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
        sourceType: "youtube",
        embedId: ytId,
        videoUrl: rawUrl,
        description: description || "YouTube 嵌入播放作品。",
        prompt,
        createdAt: Date.now()
      };
    } else if (vimeoId) {
      newWork = {
        id: `vm-${Date.now()}`,
        title,
        category,
        year: String(new Date().getFullYear()),
        duration: durationInput || "01:30",
        aspect,
        tools,
        cover: coverUrl || "assets/hero.jpg",
        sourceType: "vimeo",
        embedId: vimeoId,
        videoUrl: rawUrl,
        description: description || "Vimeo 嵌入播放作品。",
        prompt,
        createdAt: Date.now()
      };
    } else {
      newWork = {
        id: `mp4-${Date.now()}`,
        title,
        category,
        year: String(new Date().getFullYear()),
        duration: durationInput || "01:00",
        aspect,
        tools,
        cover: coverUrl || "assets/hero.jpg",
        sourceType: "mp4",
        videoUrl: rawUrl,
        description: description || "外部直連影片作品。",
        prompt,
        createdAt: Date.now()
      };
    }
  }

  works.unshift(newWork);
  saveWorks();
  activeCategory = "全部";
  searchQuery = "";
  searchInput.value = "";
  renderFilterTabs();
  renderGallery();
  uploadForm.reset();
  clearPendingFile();
  closeUploadModal();
  showToast(`已新增「${newWork.title}」至放映室`);
  document.getElementById("works").scrollIntoView({ behavior: "smooth" });
});

// ---------- JSON Export / Import ----------
function exportWorksJson() {
  const data = works.filter((w) => w.sourceType !== "local");
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "mitchell-aigc-works.json";
  a.click();
  URL.revokeObjectURL(a.href);
  showToast("已匯出 mitchell-aigc-works.json（本機暫存影片不包含在內）");
}

function importWorksJson(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!Array.isArray(parsed)) throw new Error("格式不正確");
      works = parsed;
      saveWorks();
      renderFilterTabs();
      renderGallery();
      showToast(`已成功匯入 ${works.length} 筆作品資料`);
    } catch (err) {
      showToast("匯入失敗：請確認 JSON 檔案格式正確");
    }
  };
  reader.readAsText(file);
}

// ---------- Wire Events ----------
window.addEventListener("scroll", () => {
  siteHeader.classList.toggle("scrolled", window.scrollY > 40);
}, { passive: true });

mobileMenuBtn.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    mobileMenuBtn.setAttribute("aria-expanded", "false");
  });
});

document.getElementById("heroWatchBtn").addEventListener("click", () => openPlayerModal("oculus"));
document.getElementById("heroMetaPlayBtn").addEventListener("click", () => openPlayerModal("oculus"));
document.getElementById("navUploadBtn").addEventListener("click", () => openUploadModal("local"));
document.getElementById("stripUploadLocalBtn").addEventListener("click", () => openUploadModal("local"));
document.getElementById("stripEmbedUrlBtn").addEventListener("click", () => openUploadModal("url"));
document.getElementById("closePlayerBtn").addEventListener("click", closePlayerModal);
document.getElementById("closeUploadBtn").addEventListener("click", closeUploadModal);
document.getElementById("cancelUploadBtn").addEventListener("click", closeUploadModal);

tabLocalMode.addEventListener("click", () => setUploadMode("local"));
tabUrlMode.addEventListener("click", () => setUploadMode("url"));

videoDropzone.addEventListener("click", () => videoFileInput.click());
videoDropzone.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    videoFileInput.click();
  }
});
videoFileInput.addEventListener("change", () => {
  if (videoFileInput.files && videoFileInput.files[0]) {
    handleLocalFile(videoFileInput.files[0]);
  }
});
videoDropzone.addEventListener("dragover", (e) => {
  e.preventDefault();
  videoDropzone.classList.add("dragover");
});
videoDropzone.addEventListener("dragleave", () => {
  videoDropzone.classList.remove("dragover");
});
videoDropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  videoDropzone.classList.remove("dragover");
  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
    handleLocalFile(e.dataTransfer.files[0]);
  }
});
clearFileBtn.addEventListener("click", clearPendingFile);

searchInput.addEventListener("input", () => {
  searchQuery = searchInput.value.trim();
  renderGallery();
});

sortSelect.addEventListener("change", () => {
  sortMode = sortSelect.value;
  renderGallery();
});

prevFilmBtn.addEventListener("click", () => switchFilm(-1));
nextFilmBtn.addEventListener("click", () => switchFilm(1));

deleteFilmBtn.addEventListener("click", () => {
  if (!currentFilmId) return;
  const target = works.find((w) => w.id === currentFilmId);
  if (!target) return;
  works = works.filter((w) => w.id !== currentFilmId);
  saveWorks();
  closePlayerModal();
  renderFilterTabs();
  renderGallery();
  showToast(`已移除「${target.title}」`);
});

copyPromptBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(playerPrompt.textContent);
    showToast("已複製 Prompt 提示詞");
  } catch (_) {
    showToast("無法自動複製，請手動選取文字");
  }
});

document.getElementById("copyEmailBtn").addEventListener("click", async () => {
  const email = "hello@mitchell-aigc.example";
  try {
    await navigator.clipboard.writeText(email);
    showToast(`已複製示範信箱：${email}`);
  } catch (_) {
    showToast(email);
  }
});

document.getElementById("exportJsonBtn").addEventListener("click", exportWorksJson);
document.getElementById("importJsonBtn").addEventListener("click", () => {
  document.getElementById("importJsonInput").click();
});
document.getElementById("importJsonInput").addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  if (file) importWorksJson(file);
  e.target.value = "";
});

document.getElementById("resetDemoBtn").addEventListener("click", () => {
  works = structuredClone(DEFAULT_WORKS);
  saveWorks();
  activeCategory = "全部";
  searchQuery = "";
  searchInput.value = "";
  renderFilterTabs();
  renderGallery();
  showToast("已重置為預設範例作品");
});

// Close modals on backdrop click or Escape / arrow navigation
playerModal.addEventListener("click", (e) => {
  if (e.target === playerModal) closePlayerModal();
});
uploadModal.addEventListener("click", (e) => {
  if (e.target === uploadModal) closeUploadModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (playerModal.classList.contains("open")) closePlayerModal();
    if (uploadModal.classList.contains("open")) closeUploadModal();
  } else if (playerModal.classList.contains("open")) {
    if (e.key === "ArrowLeft") switchFilm(-1);
    if (e.key === "ArrowRight") switchFilm(1);
  }
});

// Initial render
renderFilterTabs();
renderGallery();
