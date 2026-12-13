// Shared principal sidebar markup, drawer behavior, and active-page state.
(function () {
  "use strict";

  const script = document.currentScript;
  const principalRoot = script
    ? new URL("../", script.src)
    : new URL("../", window.location.href);

  if (!document.querySelector("aside.sidebar, aside.principal-sidebar, aside#sidebar")) {
    return;
  }

  if (!document.querySelector('link[href$="/css/shared-sidebar.css"]')) {
    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = new URL("css/shared-sidebar.css", principalRoot).href;
    document.head.appendChild(stylesheet);
  }

  const links = [
    ["overview", "./overview", "layout-dashboard", "Overview"],
    ["data-analysis", "./data-analysis", "database", "Data Analysis"],
    ["exam-control", "./exam-control/exam-control", "book-check", "Exam Control"],
    ["student-scores", "./student-scores", "podium", "Student Scores"],
    ["student-reports", "./student-reports/student-reports", "clipboard-check", "Student Reports"],
    ["theory", "./theory", "book-check", "Theory"],
    ["broadcasts", "./broadcasts/broadcasts", "megaphone", "Broadcasts"],
    ["students", "./students/students", "person-standing", "Students"],
    ["teachers", "./teachers/teachers", "graduation-cap", "Teachers"],
    ["departments", "./departments/departments", "building-2", "Departments"],
    ["academic-setup", "./academic-setup/academic-setup.html", "calendar-days", "Academic Setup"],
    ["submitted-questions", "./submitted-questions/submitted-questions", "file-text", "Submitted Questions"],
    ["profile", "./profile", "circle-user-round", "Profile"],
  ];

  function init() {
    const existingSidebar =
      document.querySelector("aside.sidebar") ||
      document.querySelector("aside.principal-sidebar") ||
      document.querySelector("aside#sidebar");

    if (!existingSidebar) return;

    const path = window.location.pathname.replace(/\/+$/, "");
    let activeKey = "";

    if (path.includes("/academic-setup")) activeKey = "academic-setup";
    else if (path.includes("/exam-control")) activeKey = "exam-control";
    else if (path.includes("/student-reports")) activeKey = "student-reports";
    else if (path.includes("/submitted-questions")) activeKey = "submitted-questions";
    else if (path.includes("/broadcasts")) activeKey = "broadcasts";
    else if (path.includes("/students")) activeKey = "students";
    else if (path.includes("/teachers")) activeKey = "teachers";
    else if (path.includes("/departments")) activeKey = "departments";
    else {
      for (const [key] of links) {
        if (path.endsWith(`/${key}`) || path.endsWith(`/${key}.html`)) {
          activeKey = key;
          break;
        }
      }
    }

    const navLinks = links
      .map(([key, href, icon, label]) => {
        const url = new URL(href, principalRoot).href;
        return (
          `<a href="${url}" class="nav-link${key === activeKey ? " active" : ""}">` +
          `<i data-lucide="${icon}"></i><span>${label}</span></a>`
        );
      })
      .join("");

    existingSidebar.id = "principalSidebar";
    existingSidebar.className = "sidebar";
    existingSidebar.innerHTML =
      `<div class="sidebar-top">` +
      `<div class="logo-area">` +
      `<img id="schoolLogo" src="${new URL("assets/logo.png", principalRoot).href}" alt="School Logo">` +
      `<div><h2 id="schoolName">Loading school…</h2>` +
      `<p>...Knowledge, Discipline, Excellence...</p></div>` +
      `</div><nav>${navLinks}</nav></div>` +
      `<button class="logout-btn" type="button"><i data-lucide="log-out"></i><span>Logout</span></button>`;

    let overlay = document.getElementById("sidebarOverlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "sidebarOverlay";
      overlay.className = "sidebar-overlay";
      existingSidebar.insertAdjacentElement("afterend", overlay);
    }

    const toggle =
      document.getElementById("menuToggle") ||
      document.getElementById("mobileMenuBtn");

    if (toggle) {
      toggle.id = "menuToggle";
      toggle.type = "button";
      toggle.setAttribute("aria-controls", "principalSidebar");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open navigation");
    }

    function closeSidebar(returnFocus = false) {
      existingSidebar.classList.remove("show");
      overlay.classList.remove("show");
      if (toggle) {
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open navigation");
        if (returnFocus) toggle.focus({ preventScroll: true });
      }
    }

    toggle?.addEventListener("click", () => {
      const isOpen = existingSidebar.classList.toggle("show");
      overlay.classList.toggle("show", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
      toggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });

    overlay.addEventListener("click", () => closeSidebar());
    existingSidebar.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", () => closeSidebar());
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeSidebar(true);
    });

    const drawerQuery = window.matchMedia("(max-width: 1024px)");
    drawerQuery.addEventListener("change", (event) => {
      if (!event.matches) closeSidebar();
    });

    if (window.lucide) window.lucide.createIcons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
