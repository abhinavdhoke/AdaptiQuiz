// generate.js - Handles quiz parameters form submission and quiz model generation

import { DB } from './db.js';

document.addEventListener("DOMContentLoaded", () => {
  const selectNote = document.getElementById("select-note");
  const alertNoNotes = document.getElementById("no-notes-alert");
  const form = document.getElementById("generate-form");
  const submitBtn = form.querySelector("button[type='submit']");

  // 1. Load notes into selector dropdown
  const notes = DB.getNotes().filter(n => n.status === "Ready");

  if (notes.length === 0) {
    // Show warning alert and disable submit button
    alertNoNotes.style.display = "block";
    selectNote.innerHTML = `<option value="" disabled selected>No notes uploaded yet</option>`;
    selectNote.disabled = true;
    submitBtn.disabled = true;
    return;
  }

  // Populate list
  selectNote.innerHTML = `<option value="" disabled>-- Select a note --</option>`;
  notes.forEach(note => {
    const opt = document.createElement("option");
    opt.value = note.id;
    opt.textContent = `${note.title} (${note.type})`;
    selectNote.appendChild(opt);
  });

  // Pre-select if URL parameter exists (e.g. ?noteId=note-1)
  const urlParams = new URLSearchParams(window.location.search);
  const preselectedNoteId = urlParams.get("noteId");
  if (preselectedNoteId && notes.some(n => n.id === preselectedNoteId)) {
    selectNote.value = preselectedNoteId;
  } else {
    // Default select first item
    selectNote.selectedIndex = 1;
  }

  // 2. Form submit handler
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const noteId = selectNote.value;
    const difficulty = document.getElementById("difficulty").value;
    const count = parseInt(document.getElementById("question-count").value, 10);
    const adaptive = document.getElementById("enable-adaptive").checked;

    const note = DB.getNote(noteId);
    if (!note) return;

    // Generate questions matching specs
    const questions = DB.generateQuizQuestions(noteId, difficulty, count);

    // Create active quiz session schema
    const activeQuizSession = {
      id: "active-" + Date.now(),
      noteId: noteId,
      title: `${note.title} Quiz`,
      difficulty,
      questionsCount: count,
      adaptive,
      questions,
      currentIndex: 0,
      answers: [], // Stores user's selected option indices
      score: 0,
      startTime: Date.now()
    };

    // Save to local session storage and redirect to quiz player
    localStorage.setItem("adaptiquiz_active_quiz", JSON.stringify(activeQuizSession));
    window.location.href = "/src/pages/quiz/take.html";
  });
});
