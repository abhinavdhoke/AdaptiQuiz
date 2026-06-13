// take.js - Controls the Quiz Player interface and Adaptive Mode scaling

import { DB } from './db.js';

let activeQuiz = null;
let timerInterval = null;

document.addEventListener("DOMContentLoaded", () => {
  loadActiveQuiz();
  setupTimer();
  renderCurrentQuestion();
  
  document.getElementById("next-btn").onclick = handleNextQuestion;
});

function loadActiveQuiz() {
  const session = localStorage.getItem("adaptiquiz_active_quiz");
  if (!session) {
    alert("No active quiz session found. Redirecting to generator...");
    window.location.href = "/src/pages/quiz/generate.html";
    return;
  }
  activeQuiz = JSON.parse(session);

  // Set titles and badges
  document.getElementById("quiz-title-header").textContent = activeQuiz.title;
  
  const diffBadge = document.getElementById("badge-base-diff");
  diffBadge.textContent = activeQuiz.difficulty;
  diffBadge.className = `badge badge-diff-${activeQuiz.difficulty.toLowerCase()}`;

  if (activeQuiz.adaptive) {
    document.getElementById("badge-adaptive").style.display = "inline-block";
  }
}

function setupTimer() {
  const timerText = document.getElementById("quiz-timer-text");
  const startTime = activeQuiz.startTime || Date.now();
  activeQuiz.startTime = startTime;
  
  timerInterval = setInterval(() => {
    const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
    const mins = Math.floor(elapsedSeconds / 60).toString().padStart(2, '0');
    const secs = (elapsedSeconds % 60).toString().padStart(2, '0');
    timerText.textContent = `${mins}:${secs}`;
  }, 1000);
}

function renderCurrentQuestion() {
  const idx = activeQuiz.currentIndex;
  const q = activeQuiz.questions[idx];
  const total = activeQuiz.questionsCount;

  // 1. Progress updates
  document.getElementById("question-index-text").textContent = `Question ${idx + 1} of ${total}`;
  
  const percentComplete = Math.round((idx / total) * 100);
  document.getElementById("question-percent-text").textContent = `${percentComplete}% Complete`;
  document.getElementById("quiz-progress-fill").style.width = `${percentComplete}%`;

  // 2. Question difficulty badge
  const diffBadge = document.getElementById("question-difficulty-badge");
  diffBadge.textContent = q.difficulty;
  diffBadge.className = `badge question-difficulty-tag badge-diff-${q.difficulty.toLowerCase()}`;

  // 3. Question text
  document.getElementById("question-text").textContent = q.question;

  // 4. Options
  const container = document.getElementById("options-container");
  container.innerHTML = "";

  const letters = ['A', 'B', 'C', 'D'];
  q.options.forEach((opt, optIdx) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "option-card";
    
    // Check if previously selected
    if (activeQuiz.answers[idx] === optIdx) {
      card.classList.add("selected");
    }

    card.innerHTML = `
      <div class="option-letter">${letters[optIdx]}</div>
      <div class="option-content">${escapeHTML(opt)}</div>
    `;

    card.onclick = () => {
      // Toggle select styles
      document.querySelectorAll(".option-card").forEach(c => c.classList.remove("selected"));
      card.classList.add("selected");

      // Save answer
      activeQuiz.answers[idx] = optIdx;
      localStorage.setItem("adaptiquiz_active_quiz", JSON.stringify(activeQuiz));

      // Enable next button
      document.getElementById("next-btn").disabled = false;
    };

    container.appendChild(card);
  });

  // Next button labelling
  const nextBtn = document.getElementById("next-btn");
  if (idx === total - 1) {
    nextBtn.innerHTML = `
      Submit Quiz
      <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    `;
  } else {
    nextBtn.innerHTML = `
      Next Question
      <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
      </svg>
    `;
  }

  // Next button state
  nextBtn.disabled = activeQuiz.answers[idx] === undefined;
}

function handleNextQuestion() {
  const idx = activeQuiz.currentIndex;
  const total = activeQuiz.questionsCount;
  const currentQuestion = activeQuiz.questions[idx];
  const userAnswer = activeQuiz.answers[idx];
  const isCorrect = userAnswer === currentQuestion.answer;

  // 1. Adaptive Scaling Logic
  if (activeQuiz.adaptive && idx < total - 1) {
    let nextDifficulty = currentQuestion.difficulty;

    if (isCorrect) {
      // Scale difficulty up: Easy -> Medium -> Hard
      if (currentQuestion.difficulty === "Easy") nextDifficulty = "Medium";
      else if (currentQuestion.difficulty === "Medium") nextDifficulty = "Hard";
    } else {
      // Scale difficulty down: Hard -> Medium -> Easy
      if (currentQuestion.difficulty === "Hard") nextDifficulty = "Medium";
      else if (currentQuestion.difficulty === "Medium") nextDifficulty = "Easy";
    }

    // Replace the next question in list with a matching difficulty from DB question pool
    if (nextDifficulty !== currentQuestion.difficulty) {
      const freshQuestions = DB.generateQuizQuestions(activeQuiz.noteId, nextDifficulty, 1);
      if (freshQuestions && freshQuestions.length > 0) {
        // Swap next question in index
        activeQuiz.questions[idx + 1] = freshQuestions[0];
      }
    }
  }

  // 2. Routing Page Indices
  if (idx === total - 1) {
    // End Quiz
    clearInterval(timerInterval);
    
    // Calculate final scores
    let correctCount = 0;
    activeQuiz.questions.forEach((q, qIdx) => {
      if (activeQuiz.answers[qIdx] === q.answer) {
        correctCount++;
      }
    });

    const elapsedSeconds = Math.floor((Date.now() - activeQuiz.startTime) / 1000);
    const accuracy = Math.round((correctCount / total) * 100);

    const completedQuiz = {
      noteId: activeQuiz.noteId,
      title: activeQuiz.title,
      difficulty: activeQuiz.difficulty,
      adaptive: activeQuiz.adaptive,
      questionsCount: total,
      score: correctCount,
      accuracy: accuracy,
      elapsedSeconds: elapsedSeconds,
      questions: activeQuiz.questions,
      answers: activeQuiz.answers
    };

    // Save permanently in history
    DB.addHistory(completedQuiz);

    // Save in session for review page
    localStorage.setItem("adaptiquiz_completed_quiz", JSON.stringify(completedQuiz));
    localStorage.removeItem("adaptiquiz_active_quiz");

    // Redirect to review page
    window.location.href = "/src/pages/quiz/review.html";
  } else {
    // Move to next question
    activeQuiz.currentIndex++;
    localStorage.setItem("adaptiquiz_active_quiz", JSON.stringify(activeQuiz));
    renderCurrentQuestion();
  }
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
