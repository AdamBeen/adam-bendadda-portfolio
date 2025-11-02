// ===============================
//  Portfolio — Adam Bendadda
//  Lang / Theme / Data Loading
// ===============================

// -------- I18N --------
const i18n = {
    fr: {
      hero_title: "Salut, je suis <span class=\"name\">Adam Bendadda</span>",
      hero_subtitle:
        "Data Analyst junior — j’extrais, nettoie et transforme les données pour aider à prendre des décisions claires et mesurables.",
      cta_projects: "Voir mes projets",
      cat_title: "Catégories",
      cat_analysis: "Transformer les données en décisions claires",
      cat_ds: "Prédire et découvrir grâce aux modèles",
      cat_de: "Construire des pipelines robustes et automatisés",
      download_cv: "Télécharger mon CV (PDF)",
      made:
        "Créé avec ❤ par Adam Bendadda — Propulsé par HTML, CSS et JavaScript",
      pa_title: "Data / Business Analysis",
      pa_sub: "Transformer les données en décisions claires",
      ds_title: "Data Science",
      ds_sub: "Prédire et découvrir grâce aux modèles",
      de_title: "Data Engineering",
      de_sub: "Construire des pipelines robustes et automatisés",
      filter_tool: "Filtrer par outil",
      filter_year: "Filtrer par année",
      all_tools: "Tous",
      all_years: "Toutes",
    },
    en: {
      hero_title: "Hi, I’m <span class=\"name\">Adam Bendadda</span>",
      hero_subtitle:
        "Junior Data Analyst — I extract, clean and transform data to drive clear, measurable decisions.",
      cta_projects: "See my projects",
      cat_title: "Categories",
      cat_analysis: "Turn data into clear decisions",
      cat_ds: "Predict and discover with models",
      cat_de: "Build robust, automated pipelines",
      download_cv: "Download my CV (PDF)",
      made:
        "Built with ❤ by Adam Bendadda — Powered by HTML, CSS and JavaScript",
      pa_title: "Data / Business Analysis",
      pa_sub: "Turn data into clear decisions",
      ds_title: "Data Science",
      ds_sub: "Predict and discover with models",
      de_title: "Data Engineering",
      de_sub: "Build robust, automated pipelines",
      filter_tool: "Filter by tool",
      filter_year: "Filter by year",
      all_tools: "All",
      all_years: "All",
    },
  };
  
  let currentLang = localStorage.getItem("lang") || "fr";
  
  // -------- THEME --------
  function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) btn.textContent = theme === "dark" ? "☀️" : "🌙";
  }
  
  function toggleTheme() {
    const cur = document.documentElement.getAttribute("data-theme") || "light";
    setTheme(cur === "light" ? "dark" : "light");
  }
  
  // -------- LANGUAGE --------
  function applyI18n() {
    const dict = i18n[currentLang] || i18n.fr;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.innerHTML = dict[key];
    });
  }
  
  function toggleLang() {
    currentLang = currentLang === "fr" ? "en" : "fr";
    localStorage.setItem("lang", currentLang);
    applyI18n();
    populateCategoryCounts();
    rerenderProjectsIfAny();
  }
  
  // -------- HOME PAGE: Category counts --------
  async function populateCategoryCounts() {
    const wrap = document.getElementById("category-cards");
    if (!wrap) return;
  
    const inProjects = /\/projects\/[^/]+\.html$/.test(location.pathname);
    const jsonPath = inProjects
      ? "../assets/projects.json"
      : "assets/projects.json";
  
    try {
      const res = await fetch(jsonPath, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
  
      const counts = { data_analysis: 0, data_science: 0, data_engineering: 0 };
      (data.projects || []).forEach((p) => {
        counts[p.category] = (counts[p.category] || 0) + 1;
      });
  
      wrap.querySelectorAll(".card.cat").forEach((card) => {
        const cat = card.getAttribute("data-cat");
        const c = counts[cat] || 0;
        const label =
          currentLang === "fr" ? "projets disponibles" : "projects available";
        const node = card.querySelector("[data-count]");
        if (node) node.textContent = `${c} ${label}`;
      });
    } catch (err) {
      console.error("Category count failed:", err);
    }
  }
  
  // -------- PROJECTS PAGE --------
  function detectPageCategory() {
    const attr = document.body.getAttribute("data-page-category");
    if (attr) return attr;
  
    const file = (location.pathname.split("/").pop() || "").toLowerCase();
    if (file.includes("data-analysis")) return "data_analysis";
    if (file.includes("data-science")) return "data_science";
    if (file.includes("data-engineering")) return "data_engineering";
    return null;
  }
  
  async function renderProjectsPage() {
    const list = document.getElementById("projects-list");
    if (!list) return;
  
    const inProjects = /\/projects\/[^/]+\.html$/.test(location.pathname);
    const jsonPath = inProjects
      ? "../assets/projects.json"
      : "assets/projects.json";
  
    const pageCategory = detectPageCategory();
  
    try {
      const res = await fetch(jsonPath, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
  
      const selTool = document.getElementById("filter-tool");
      const selYear = document.getElementById("filter-year");
  
      // populate years
      if (selYear && selYear.childElementCount <= 1) {
        const years = Array.from(
          new Set((data.projects || []).map((p) => p.year))
        ).sort((a, b) => a - b);
        years.forEach((y) => {
          const o = document.createElement("option");
          o.value = String(y);
          o.textContent = y;
          selYear.appendChild(o);
        });
      }
  
      function passFilters(p) {
        const tool = selTool?.value || "all";
        const year = selYear?.value || "all";
        const toolOk = tool === "all" || (p.tech || []).includes(tool);
        const yearOk = year === "all" || String(p.year) === year;
        const catOk = !pageCategory || p.category === pageCategory;
        return toolOk && yearOk && catOk;
      }
  
      // ✅ Project Card (2 boutons)
      function projectCard(p) {
        const t =
          (p.title && p.title[currentLang]) || p.title?.fr || p.id;
        const d =
          (p.description && p.description[currentLang]) || "";
        const rel = inProjects ? "../" : "";
        const img = p.image
          ? p.image.startsWith("assets/")
            ? rel + p.image
            : p.image
          : rel + "assets/placeholder.png";
  
        const techBadges = (p.tech || [])
          .map((x) => `<span class="badge">${x}</span>`)
          .join("");
  
        const snippets = (p.snippets || [])
          .slice(0, 2)
          .map((code) => `<pre><code>${code}</code></pre>`)
          .join("");
  
        const dashLabel =
          currentLang === "fr" ? "Voir le dashboard (PDF)" : "View dashboard (PDF)";
        const ghLabel =
          currentLang === "fr" ? "Voir sur GitHub" : "View on GitHub";
  
        const ghBtn = p.github
          ? `<a class="btn primary" href="${p.github}" target="_blank" rel="noreferrer">${ghLabel}</a>`
          : "";
        const dashBtn = p.dashboard
          ? `<a class="btn ghost" href="${rel}${p.dashboard}" target="_blank" rel="noreferrer">${dashLabel}</a>`
          : "";
  
        return `
          <article class="project-card">
            <img src="${img}" alt="${t} preview" />
            <div>
              <h3>${t}</h3>
              <div class="project-meta">${techBadges}<span class="badge">${p.year}</span></div>
              <p class="muted">${d}</p>
              ${snippets}
              <div class="project-actions">
                ${ghBtn}
                ${dashBtn}
              </div>
            </div>
          </article>`;
      }
  
      function render() {
        const items = (data.projects || []).filter(passFilters);
        list.innerHTML = items.length
          ? items.map(projectCard).join("")
          : `<p class="muted">${
              currentLang === "fr"
                ? "Aucun projet pour ces filtres."
                : "No projects for these filters."
            }</p>`;
      }
  
      selTool && selTool.addEventListener("change", render);
      selYear && selYear.addEventListener("change", render);
      render();
  
      console.log("[Projects] loaded:", {
        jsonPath,
        pageCategory,
        count: (data.projects || []).length,
      });
    } catch (err) {
      console.error("Failed to load projects.json:", err);
      list.innerHTML = `<p class="muted">${
        currentLang === "fr"
          ? "Impossible de charger les projets. Vérifie le chemin du JSON et sers le site via http:// (Live Server / Netlify / GitHub Pages)."
          : "Cannot load projects. Check JSON path and serve over http:// (Live Server / Netlify / GitHub Pages)."
      }</p>`;
    }
  }
  
  function rerenderProjectsIfAny() {
    const list = document.getElementById("projects-list");
    if (list) renderProjectsPage();
  }
  
  // -------- INIT --------
  document.addEventListener("DOMContentLoaded", () => {
    // Theme
    const storedTheme = localStorage.getItem("theme") || "light";
    setTheme(storedTheme);
    document
      .getElementById("theme-toggle")
      ?.addEventListener("click", toggleTheme);
  
    // Lang
    applyI18n();
    document
      .getElementById("lang-toggle")
      ?.addEventListener("click", toggleLang);
  
    // Data
    populateCategoryCounts();
    renderProjectsPage();
  
    // Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        if (id && id.startsWith("#")) {
          e.preventDefault();
          document.querySelector(id)?.scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  });
  