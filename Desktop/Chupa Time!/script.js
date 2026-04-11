const TEXT = {
  en: {
    navLabel: "Pages",
    homeBtn: "Go Home",
    langEn: "English",
    langHe: "Hebrew",
    installHint: "Tip: On mobile/Chrome, use 'Add to Home Screen' to install as an app.",
    pageLinks: {
      "./index.html": "Home",
      "./about.html": "The Name",
      "./schedule.html": "What To Expect",
      "./customs.html": "Customs",
      "./deeper-meanings.html": "Deeper Meanings",
      "./meditations.html": "Meditations",
      "./prayers.html": "Prayers",
      "./contact.html": "Contact"
    }
  },
  he: {
    navLabel: "דפים",
    homeBtn: "חזרה לדף הבית",
    langEn: "אנגלית",
    langHe: "עברית",
    installHint: "טיפ: בנייד/כרום אפשר לבחור 'הוספה למסך הבית' כדי להתקין כאפליקציה.",
    pageLinks: {
      "./index.html": "בית",
      "./about.html": "שם האתר",
      "./schedule.html": "מה צפוי בטקס",
      "./customs.html": "מנהגים",
      "./deeper-meanings.html": "משמעויות עמוקות",
      "./meditations.html": "מדיטציות",
      "./prayers.html": "תפילות",
      "./contact.html": "יצירת קשר"
    }
  }
};

const ORIGINAL_TEXT_NODES = [];
const TRANSLATION_CACHE = JSON.parse(localStorage.getItem("translationCache") || "{}");

function getPageName() {
  const file = window.location.pathname.split("/").pop() || "index.html";
  return file;
}

function cacheKey(from, to, text) {
  return `${from}|${to}|${text}`;
}

function saveCache() {
  localStorage.setItem("translationCache", JSON.stringify(TRANSLATION_CACHE));
}

async function translateText(text, fromLang, toLang) {
  const trimmed = text.trim();
  if (!trimmed) return text;

  const key = cacheKey(fromLang, toLang, trimmed);
  if (TRANSLATION_CACHE[key]) {
    return text.replace(trimmed, TRANSLATION_CACHE[key]);
  }

  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(
      trimmed
    )}&langpair=${fromLang}|${toLang}`;
    const response = await fetch(url);
    const data = await response.json();
    const translated = data?.responseData?.translatedText;
    if (translated && translated !== trimmed) {
      TRANSLATION_CACHE[key] = translated;
      saveCache();
      return text.replace(trimmed, translated);
    }
  } catch (_) {
    return text;
  }
  return text;
}

function collectOriginalTextNodes() {
  if (ORIGINAL_TEXT_NODES.length) return;

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.nodeValue || !node.nodeValue.trim()) {
        return NodeFilter.FILTER_REJECT;
      }
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      
      // Stop machine translator from touching your manually created prayer blocks
      if (parent.closest(".lang-he") || parent.closest(".prayer-container") || parent.closest(".hebrew-text")) {
        return NodeFilter.FILTER_REJECT;
      }
      
      const tag = parent.tagName;
      if (["SCRIPT", "STYLE", "NOSCRIPT"].includes(tag)) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    }
  });

  let current = walker.nextNode();
  while (current) {
    ORIGINAL_TEXT_NODES.push({
      node: current,
      original: current.nodeValue
    });
    current = walker.nextNode();
  }
}

async function translatePageContent(toLang) {
  collectOriginalTextNodes();

  if (toLang === "en") {
    ORIGINAL_TEXT_NODES.forEach((entry) => {
      entry.node.nodeValue = entry.original;
    });
    return;
  }

  const seen = new Map();
  for (const entry of ORIGINAL_TEXT_NODES) {
    const parent = entry.node.parentElement;
    if (parent && parent.closest(".lang-en")) {
      continue;
    }

    const original = entry.original;
    const trimmed = original.trim();
    if (!trimmed) continue;

    if (!seen.has(trimmed)) {
      seen.set(trimmed, await translateText(trimmed, "en", "he"));
    }
    const translated = seen.get(trimmed);
    entry.node.nodeValue = original.replace(trimmed, translated);
  }
}

async function applyLanguage(lang) {
  const choice = lang === "he" ? "he" : "en";
  document.documentElement.setAttribute("lang-choice", choice);

  const enBtn = document.getElementById("lang-en");
  const heBtn = document.getElementById("lang-he");
  if (enBtn && heBtn) {
    enBtn.classList.toggle("active", choice === "en");
    heBtn.classList.toggle("active", choice === "he");
  }

  const ui = TEXT[choice];
  const navLabel = document.getElementById("nav-label");
  const homeBtn = document.getElementById("home-btn");
  const installHint = document.getElementById("install-hint");
  if (navLabel) navLabel.textContent = ui.navLabel;
  if (homeBtn) homeBtn.textContent = ui.homeBtn;
  if (installHint) installHint.textContent = ui.installHint;
  if (enBtn) enBtn.textContent = ui.langEn;
  if (heBtn) heBtn.textContent = ui.langHe;

  document.querySelectorAll(".page-links a").forEach((link) => {
    const href = link.getAttribute("href");
    if (href && ui.pageLinks[href]) {
      link.textContent = ui.pageLinks[href];
    }
  });

  // --- START DUAL LANGUAGE TOGGLE ---
  if (choice === "en") {
    // English Mode: Show BOTH Hebrew and English
    document.querySelectorAll('.hebrew-text, .english-text, .lang-en').forEach(el => el.style.display = 'block');
    document.querySelectorAll('.lang-he').forEach(el => el.style.display = 'none'); 
  } else {
    // Hebrew Mode: Show ONLY Hebrew
    document.querySelectorAll('.hebrew-text, .lang-he').forEach(el => el.style.display = 'block');
    document.querySelectorAll('.english-text, .lang-en').forEach(el => el.style.display = 'none');
  }
  // --- END DUAL LANGUAGE TOGGLE ---

  await translatePageContent(choice);
}

function highlightCurrentPage() {
  const current = getPageName();
  document.querySelectorAll(".page-links a").forEach((link) => {
    if (link.getAttribute("href") === current) {
      link.classList.add("active");
    }
  });
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const stored = localStorage.getItem("siteLang") || "en";
  applyLanguage(stored);
  highlightCurrentPage();
  registerServiceWorker();

  const enBtn = document.getElementById("lang-en");
  const heBtn = document.getElementById("lang-he");
  if (enBtn) {
    enBtn.addEventListener("click", async () => {
      localStorage.setItem("siteLang", "en");
      await applyLanguage("en");
    });
  }
  if (heBtn) {
    heBtn.addEventListener("click", async () => {
      localStorage.setItem("siteLang", "he");
      await applyLanguage("he");
    });
  }
});

