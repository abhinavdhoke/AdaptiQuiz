// library.js - Controls the Notes Library view and demo states

import { DB } from './db.js';

let tableState = localStorage.getItem("adaptiquiz_demo_notes_state") || "normal"; // 'normal', 'error', 'empty'

document.addEventListener("DOMContentLoaded", () => {
  renderNotes();
  setupDemoControls();
});

function renderNotes() {
  const tableBody = document.getElementById("notes-table-body");
  if (!tableBody) return;

  tableBody.innerHTML = "";

  // 1. Error State (Exact match for screenshot: center aligned red text)
  if (tableState === "error") {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td colspan="5" class="error-text-centered">
        Error loading notes.
      </td>
    `;
    tableBody.appendChild(tr);
    return;
  }

  const notes = DB.getNotes();

  // 2. Empty State
  if (tableState === "empty" || notes.length === 0) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td colspan="5" class="empty-text-centered">
        No study material found. Click "Upload Note" to get started.
      </td>
    `;
    tableBody.appendChild(tr);
    return;
  }

  // 3. Normal State - Render Notes List
  notes.forEach(note => {
    const tr = document.createElement("tr");
    
    // Status formatting
    let statusClass = "table-status-ready";
    let statusText = note.status;
    let statusIcon = `
      <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor">
        <circle cx="4" cy="4" r="3"/>
      </svg>
    `;

    if (note.status === "Processing") {
      statusClass = "table-status-processing";
      statusIcon = `<div class="spinner" style="width: 12px; height: 12px; border-width: 2px;"></div>`;
    } else if (note.status === "Failed") {
      statusClass = "table-status-failed";
    }

    // Actions cells HTML
    const actionsHtml = `
      <div class="table-actions">
        ${note.status === 'Ready' ? `
          <button class="action-btn action-btn-quiz" data-id="${note.id}" title="Generate AI Quiz from this note">
            <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" width="16" height="16">
              <path stroke-linecap="round" stroke-linejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
        ` : ''}
        <button class="action-btn action-btn-danger delete-note-btn" data-id="${note.id}" title="Delete Note">
          <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" width="16" height="16">
            <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    `;

    tr.innerHTML = `
      <td style="font-weight: 600; color: var(--text-primary);">${escapeHTML(note.title)}</td>
      <td><span style="font-size: 12px; font-weight: 700; color: var(--text-secondary); background: rgba(255,255,255,0.05); padding: 4px 8px; border-radius: 4px;">${note.type}</span></td>
      <td>
        <span class="table-status ${statusClass}">
          ${statusIcon}
          ${statusText}
        </span>
      </td>
      <td style="color: var(--text-secondary);">${note.dateAdded}</td>
      <td>${actionsHtml}</td>
    `;

    tableBody.appendChild(tr);
  });

  // Bind Actions
  document.querySelectorAll(".action-btn-quiz").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const noteId = e.currentTarget.getAttribute("data-id");
      window.location.href = `/src/pages/quiz/generate.html?noteId=${noteId}`;
    });
  });

  document.querySelectorAll(".delete-note-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const noteId = e.currentTarget.getAttribute("data-id");
      const note = DB.getNote(noteId);
      if (confirm(`Are you sure you want to delete the note "${note.title}"?`)) {
        DB.deleteNote(noteId);
        renderNotes();
      }
    });
  });
}

function setupDemoControls() {
  const btnNormal = document.getElementById("demo-state-normal");
  const btnError = document.getElementById("demo-state-error");
  const btnEmpty = document.getElementById("demo-state-empty");

  const setActive = (activeBtn) => {
    [btnNormal, btnError, btnEmpty].forEach(btn => btn.classList.remove("active"));
    activeBtn.classList.add("active");
  };

  // Set initial active button
  if (tableState === "normal") setActive(btnNormal);
  if (tableState === "error") setActive(btnError);
  if (tableState === "empty") setActive(btnEmpty);

  btnNormal.onclick = () => {
    tableState = "normal";
    localStorage.setItem("adaptiquiz_demo_notes_state", "normal");
    setActive(btnNormal);
    renderNotes();
  };

  btnError.onclick = () => {
    tableState = "error";
    localStorage.setItem("adaptiquiz_demo_notes_state", "error");
    setActive(btnError);
    renderNotes();
  };

  btnEmpty.onclick = () => {
    tableState = "empty";
    localStorage.setItem("adaptiquiz_demo_notes_state", "empty");
    setActive(btnEmpty);
    renderNotes();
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
