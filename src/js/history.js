// history.js - Controls the Quiz History page and demo states

import { DB } from './db.js';

let tableState = localStorage.getItem("adaptiquiz_demo_history_state") || "normal"; // 'normal', 'loading', 'empty'

document.addEventListener("DOMContentLoaded", () => {
  renderHistory();
  setupDemoControls();

  const clearBtn = document.getElementById("clear-history-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (confirm("Are you sure you want to clear all quiz history? This will reset your dashboard statistics.")) {
        DB.clearHistory();
        renderHistory();
      }
    });
  }
});

function renderHistory() {
  const tableBody = document.getElementById("history-table-body");
  if (!tableBody) return;

  tableBody.innerHTML = "";

  // 1. Loading State (Exact match for screenshot: center aligned "Loading history...")
  if (tableState === "loading") {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td colspan="5" class="loading-text-centered">
        Loading history...
      </td>
    `;
    tableBody.appendChild(tr);
    return;
  }

  const history = DB.getHistory();

  // 2. Empty State
  if (tableState === "empty" || history.length === 0) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td colspan="5" class="empty-text-centered">
        No quiz history found. Choose a note to generate your first quiz!
      </td>
    `;
    tableBody.appendChild(tr);
    return;
  }

  // 3. Normal State - Render History Rows
  // Sort from most recent to oldest
  const sortedHistory = [...history].sort((a, b) => new Date(b.dateCreated) - new Date(a.dateCreated));

  sortedHistory.forEach((item, index) => {
    const tr = document.createElement("tr");
    
    // Difficulty badge
    const diffText = item.difficulty || "Medium";
    const diffBadge = `<span class="badge badge-diff-${diffText.toLowerCase()}">${diffText}</span>`;

    // Adaptive state indicator
    const adaptiveBadge = item.adaptive ? 
      `<span style="color: var(--accent-cyan); font-weight: 600; background: rgba(0, 210, 255, 0.08); padding: 4px 8px; border-radius: 4px; font-size: 12px; border: 1.5px solid rgba(0, 210, 255, 0.15)">Yes</span>` : 
      `<span style="color: var(--text-muted); font-size: 13px;">No</span>`;

    // Score layout
    const scoreVal = item.score !== undefined ? `${item.score}/${item.questionsCount}` : "N/A";
    const accuracyVal = item.accuracy !== undefined ? `(${item.accuracy}%)` : "";

    tr.innerHTML = `
      <td>
        <div style="display: flex; flex-direction: column; gap: 4px;">
          <span style="font-weight: 600; color: var(--text-primary);">${escapeHTML(item.title)}</span>
          <span style="font-size: 12px; color: var(--accent-cyan); font-weight: 500;">Score: ${scoreVal} ${accuracyVal}</span>
        </div>
      </td>
      <td>${diffBadge}</td>
      <td>${adaptiveBadge}</td>
      <td style="color: var(--text-secondary);">${item.dateCreated}</td>
      <td>
        <div class="table-actions">
          <button class="action-btn action-btn-review review-quiz-btn" data-index="${index}" title="View detailed results sheet">
            <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" width="16" height="16">
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </button>
        </div>
      </td>
    `;

    tableBody.appendChild(tr);
  });

  // Bind Actions
  document.querySelectorAll(".review-quiz-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const idx = parseInt(e.currentTarget.getAttribute("data-index"), 10);
      const quizItem = sortedHistory[idx];

      // Save item in localStorage and open review page
      localStorage.setItem("adaptiquiz_completed_quiz", JSON.stringify(quizItem));
      window.location.href = "/src/pages/quiz/review.html";
    });
  });
}

function setupDemoControls() {
  const btnNormal = document.getElementById("demo-state-normal");
  const btnLoading = document.getElementById("demo-state-loading");
  const btnEmpty = document.getElementById("demo-state-empty");

  const setActive = (activeBtn) => {
    [btnNormal, btnLoading, btnEmpty].forEach(btn => btn.classList.remove("active"));
    activeBtn.classList.add("active");
  };

  // Set initial active button
  if (tableState === "normal") setActive(btnNormal);
  if (tableState === "loading") setActive(btnLoading);
  if (tableState === "empty") setActive(btnEmpty);

  btnNormal.onclick = () => {
    tableState = "normal";
    localStorage.setItem("adaptiquiz_demo_history_state", "normal");
    setActive(btnNormal);
    renderHistory();
  };

  btnLoading.onclick = () => {
    tableState = "loading";
    localStorage.setItem("adaptiquiz_demo_history_state", "loading");
    setActive(btnLoading);
    renderHistory();
  };

  btnEmpty.onclick = () => {
    tableState = "empty";
    localStorage.setItem("adaptiquiz_demo_history_state", "empty");
    setActive(btnEmpty);
    renderHistory();
  };
}

function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}
