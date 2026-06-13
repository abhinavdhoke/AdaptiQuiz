// review.js - Controls the Quiz Results & Review page

document.addEventListener("DOMContentLoaded", () => {
  loadCompletedQuiz();
});

function loadCompletedQuiz() {
  const sessionData = localStorage.getItem("adaptiquiz_completed_quiz");
  if (!sessionData) {
    alert("No completed quiz results found. Redirecting to history...");
    window.location.href = "/src/pages/quiz/history.html";
    return;
  }

  const result = JSON.parse(sessionData);

  // 1. Populate stats header
  document.getElementById("results-title").textContent = result.title;
  document.getElementById("score-fraction").textContent = `${result.score}/${result.questionsCount}`;
  document.getElementById("score-accuracy").textContent = `${result.accuracy}%`;
  document.getElementById("score-mode").textContent = result.adaptive ? "Adaptive" : "Standard";
  
  // Format time (elapsedSeconds)
  const mins = Math.floor(result.elapsedSeconds / 60);
  const secs = result.elapsedSeconds % 60;
  const timeFormatted = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  document.getElementById("score-time").textContent = timeFormatted;

  // 2. Render review list
  const listContainer = document.getElementById("questions-review-list");
  if (!listContainer) return;
  listContainer.innerHTML = "";

  const checkIcon = `
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
      <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  `;

  const crossIcon = `
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
      <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  `;

  const letters = ['A', 'B', 'C', 'D'];

  result.questions.forEach((q, idx) => {
    const userAnswer = result.answers[idx];
    const isCorrect = userAnswer === q.answer;

    const item = document.createElement("div");
    item.className = "review-item";
    
    // Header
    const header = document.createElement("div");
    header.className = "review-item-header";
    header.innerHTML = `
      <div class="review-item-title-col">
        <div class="indicator-icon ${isCorrect ? 'indicator-correct' : 'indicator-incorrect'}">
          ${isCorrect ? checkIcon : crossIcon}
        </div>
        <span class="q-text-summary">${escapeHTML(q.question)}</span>
      </div>
      <div style="display: flex; align-items: center; gap: 12px; margin-left: 12px;">
        <span class="badge badge-diff-${q.difficulty.toLowerCase()}" style="font-size: 10px;">${q.difficulty}</span>
        <svg class="toggle-arrow" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </div>
    `;

    // Toggle drawer click handler
    header.onclick = () => {
      item.classList.toggle("open");
    };

    // Body container
    const body = document.createElement("div");
    body.className = "review-item-body";

    // Options listings
    let optionsHtml = "";
    q.options.forEach((opt, optIdx) => {
      let optClass = "";
      let optCheckSymbol = "";

      if (optIdx === q.answer) {
        optClass = "review-opt-correct";
        optCheckSymbol = `<span style="color: var(--success); margin-left: auto; font-size: 16px;">✓</span>`;
      } else if (optIdx === userAnswer) {
        optClass = "review-opt-incorrect";
        optCheckSymbol = `<span style="color: var(--danger); margin-left: auto; font-size: 16px;">✗</span>`;
      }

      optionsHtml += `
        <div class="review-opt ${optClass}">
          <span class="review-opt-lbl">${letters[optIdx]}.</span>
          <span>${escapeHTML(opt)}</span>
          ${optCheckSymbol}
        </div>
      `;
    });

    body.innerHTML = `
      <div class="review-options">
        ${optionsHtml}
      </div>
      <div class="explanation-box">
        <div class="explanation-title">Explanation</div>
        <div>${escapeHTML(q.explanation)}</div>
      </div>
    `;

    item.appendChild(header);
    item.appendChild(body);
    listContainer.appendChild(item);
  });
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
