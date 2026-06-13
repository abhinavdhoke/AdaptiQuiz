// layout.js - Injects common layout header & sidebar and manages dark/light theme

document.addEventListener("DOMContentLoaded", () => {
  injectLayout();
  setupTheme();
  highlightActiveNav();
});

function injectLayout() {
  const headerEl = document.getElementById("app-header");
  const sidebarEl = document.getElementById("app-sidebar");

  // SVG Icons
  const bookIcon = `
    <svg class="logo-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 21c-1.5-1.5-4.5-1.5-6-1.5h-2c-.5 0-1-.5-1-1v-14c0-.5.5-1 1-1h2c1.5 0 4.5 0 6 1.5M12 21c1.5-1.5 4.5-1.5 6-1.5h2c.5 0 1-.5 1-1v-14c0-.5-.5-1-1-1h-2c-1.5 0-4.5 0-6 1.5M12 5v16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    </svg>
  `;

  const sunIcon = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="4"/>
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
    </svg>
  `;

  const moonIcon = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
    </svg>
  `;

  // 1. Inject Header Content
  if (headerEl) {
    // Determine the root offset (useful in case we are running in subdirectories)
    // We can just use absolute paths starting with / since Vite serves from root.
    headerEl.innerHTML = `
      <a href="/src/pages/student/dashboard.html" class="logo-container">
        ${bookIcon}
        <span class="logo-text">AdaptQuiz</span>
      </a>
      <div class="header-right">
        <button id="theme-toggle" class="theme-toggle-btn" title="Toggle Theme">
          ${sunIcon}
        </button>
        <a href="/src/pages/student/dashboard.html" class="nav-link" id="header-dashboard-link">Dashboard</a>
        <button class="logout-btn" id="logout-button">Logout</button>
      </div>
    `;
    
    // Bind logout
    document.getElementById("logout-button").addEventListener("click", handleLogout);
  }

  // 2. Inject Sidebar Content
  if (sidebarEl) {
    sidebarEl.innerHTML = `
      <div class="sidebar-nav-group">
        <a href="/src/pages/student/dashboard.html" class="sidebar-link" id="nav-dashboard">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M3 12l9-9 9 9M5 10v10a1 1 0 001 1h3m10-11v11a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          Dashboard
        </a>
      </div>

      <div class="sidebar-nav-group">
        <span class="sidebar-label">Knowledge Base</span>
        <a href="/src/pages/notes/library.html" class="sidebar-link" id="nav-notes">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.168.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          My Notes
        </a>
        <a href="/src/pages/notes/upload.html" class="sidebar-sub-link" id="nav-upload-note">
          Upload Note
        </a>
      </div>

      <div class="sidebar-nav-group">
        <span class="sidebar-label">Assessments</span>
        <a href="/src/pages/quiz/generate.html" class="sidebar-link" id="nav-quiz">
          <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          AI Quiz
        </a>
        <a href="/src/pages/quiz/history.html" class="sidebar-sub-link" id="nav-history">
          History
        </a>
      </div>
    `;
  }

  // 3. Inject Floating Theme Toggle if not present in footer, to match the visual in bottom-right corner of screenshots
  if (!document.getElementById("floating-theme-toggle-container")) {
    const floatContainer = document.createElement("div");
    floatContainer.id = "floating-theme-toggle-container";
    floatContainer.className = "floating-theme-switch";
    floatContainer.innerHTML = `
      <button class="floating-switch-btn" id="floating-theme-btn" title="Toggle Light/Dark Theme">
        ${sunIcon}
      </button>
    `;
    document.body.appendChild(floatContainer);
    
    document.getElementById("floating-theme-btn").addEventListener("click", toggleTheme);
  }
}

function setupTheme() {
  const currentTheme = localStorage.getItem("adaptiquiz_theme") || "dark";
  const body = document.body;

  if (currentTheme === "light") {
    body.classList.add("light-theme");
  } else {
    body.classList.remove("light-theme");
  }

  updateThemeIcons(currentTheme);
}

function toggleTheme() {
  const body = document.body;
  let newTheme = "dark";

  if (body.classList.contains("light-theme")) {
    body.classList.remove("light-theme");
    newTheme = "dark";
  } else {
    body.classList.add("light-theme");
    newTheme = "light";
  }

  localStorage.setItem("adaptiquiz_theme", newTheme);
  updateThemeIcons(newTheme);
}

function updateThemeIcons(theme) {
  const sunIcon = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="4"/>
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
    </svg>
  `;

  const moonIcon = `
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
    </svg>
  `;

  const headerBtn = document.getElementById("theme-toggle");
  const floatingBtn = document.getElementById("floating-theme-btn");

  const iconMarkup = theme === "light" ? moonIcon : sunIcon;

  if (headerBtn) headerBtn.innerHTML = iconMarkup;
  if (floatingBtn) floatingBtn.innerHTML = iconMarkup;
}

function highlightActiveNav() {
  const path = window.location.pathname;

  // Reset all
  const links = [
    { id: "nav-dashboard", pattern: "dashboard.html" },
    { id: "nav-notes", pattern: "library.html" },
    { id: "nav-upload-note", pattern: "upload.html" },
    { id: "nav-quiz", pattern: "generate.html" },
    { id: "nav-history", pattern: "history.html" }
  ];

  links.forEach(l => {
    const el = document.getElementById(l.id);
    if (el) {
      if (path.includes(l.pattern)) {
        el.classList.add("active");
        
        // Also highlight parent if it is a sub-link
        if (l.id === "nav-upload-note") {
          const parent = document.getElementById("nav-notes");
          if (parent) parent.classList.add("active");
        } else if (l.id === "nav-history") {
          const parent = document.getElementById("nav-quiz");
          if (parent) parent.classList.add("active");
        }
      } else {
        el.classList.remove("active");
      }
    }
  });

  // Bind theme switcher in header if not already bound
  const headerThemeBtn = document.getElementById("theme-toggle");
  if (headerThemeBtn) {
    headerThemeBtn.onclick = toggleTheme;
  }
}

function handleLogout() {
  if (confirm("Are you sure you want to log out?")) {
    alert("You have logged out of AdaptQuiz.");
    // Redirect to landing or login page
    window.location.href = "/index.html";
  }
}
