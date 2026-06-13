// upload.js - File upload interface and simulated extraction pipeline

import { DB } from './db.js';

document.addEventListener("DOMContentLoaded", () => {
  const dropzone = document.getElementById("dropzone");
  const fileInput = document.getElementById("file-input");
  const browseBtn = document.getElementById("browse-btn");
  const fileBadge = document.getElementById("file-badge");
  const selectedFileName = document.getElementById("selected-file-name");
  const removeFileBtn = document.getElementById("remove-file-btn");
  const submitBtn = document.getElementById("submit-btn");
  const form = document.getElementById("upload-form");

  let currentFile = null;

  // 1. Drag and Drop handlers
  dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.classList.add("dragover");
  });

  dropzone.addEventListener("dragleave", () => {
    dropzone.classList.remove("dragover");
  });

  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("dragover");
    if (e.dataTransfer.files.length > 0) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  });

  // 2. Browse handlers
  browseBtn.addEventListener("click", () => {
    fileInput.click();
  });

  fileInput.addEventListener("change", () => {
    if (fileInput.files.length > 0) {
      handleFileSelected(fileInput.files[0]);
    }
  });

  // 3. File Selection State Manager
  function handleFileSelected(file) {
    const validExtensions = [".txt", ".pdf"];
    const fileExtension = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();

    if (!validExtensions.includes(fileExtension)) {
      alert("Invalid file format. Please upload a PDF or TXT file.");
      return;
    }

    currentFile = file;
    selectedFileName.textContent = `${file.name} (${formatBytes(file.size)})`;
    fileBadge.style.display = "flex";
    submitBtn.disabled = false;
    dropzone.style.display = "none";
  }

  // Remove file handler
  removeFileBtn.addEventListener("click", () => {
    currentFile = null;
    fileInput.value = "";
    fileBadge.style.display = "none";
    submitBtn.disabled = true;
    dropzone.style.display = "flex";
  });

  // Helper: File sizes formatting
  function formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  // 4. Form Submit & Step Pipeline Simulation
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!currentFile) return;

    // Read content if it's text, otherwise mock it
    let fileContent = "Simulated parsed content of " + currentFile.name;
    const extension = currentFile.name.substring(currentFile.name.lastIndexOf(".")).toLowerCase();

    if (extension === ".txt") {
      const reader = new FileReader();
      reader.onload = function(event) {
        fileContent = event.target.result;
        runSimulatedPipeline(currentFile.name, "TXT", fileContent);
      };
      reader.readAsText(currentFile);
    } else {
      runSimulatedPipeline(currentFile.name, "PDF", fileContent);
    }
  });

  function runSimulatedPipeline(fileName, type, content) {
    const overlay = document.getElementById("processing-overlay");
    const bar = document.getElementById("progress-bar-fill");
    
    const stepUpload = document.getElementById("step-upload");
    const stepParse = document.getElementById("step-parse");
    const stepAi = document.getElementById("step-ai");

    const iconUpload = document.getElementById("step-icon-upload");
    const iconParse = document.getElementById("step-icon-parse");
    const iconAi = document.getElementById("step-icon-ai");

    // Icons SVGs
    const spinnerHtml = `<div class="spinner" style="width:12px; height:12px; border-width: 1.5px;"></div>`;
    const checkHtml = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" style="color: var(--success)">
        <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
      </svg>
    `;
    const bulletHtml = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="4"/>
      </svg>
    `;

    // Reset layout
    overlay.style.display = "flex";
    bar.style.width = "0%";
    
    iconUpload.innerHTML = bulletHtml;
    iconParse.innerHTML = bulletHtml;
    iconAi.innerHTML = bulletHtml;

    // Step 1: Uploading
    setTimeout(() => {
      stepUpload.classList.add("active");
      iconUpload.innerHTML = spinnerHtml;
      bar.style.width = "15%";

      setTimeout(() => {
        stepUpload.classList.remove("active");
        stepUpload.classList.add("completed");
        iconUpload.innerHTML = checkHtml;
        bar.style.width = "33%";
        
        // Step 2: Parsing
        stepParse.classList.add("active");
        iconParse.innerHTML = spinnerHtml;
        bar.style.width = "50%";

        setTimeout(() => {
          stepParse.classList.remove("active");
          stepParse.classList.add("completed");
          iconParse.innerHTML = checkHtml;
          bar.style.width = "66%";

          // Step 3: AI Assessments
          stepAi.classList.add("active");
          iconAi.innerHTML = spinnerHtml;
          bar.style.width = "85%";

          setTimeout(() => {
            stepAi.classList.remove("active");
            stepAi.classList.add("completed");
            iconAi.innerHTML = checkHtml;
            bar.style.width = "100%";

            // Complete save in database
            // Remove extension for title
            const noteTitle = fileName.substring(0, fileName.lastIndexOf(".")) || fileName;
            DB.addNote(noteTitle, type, content, "Ready");

            setTimeout(() => {
              window.location.href = "/src/pages/notes/library.html";
            }, 600);

          }, 1500); // AI Gen duration
        }, 1200); // Parse duration
      }, 1000); // Upload duration
    }, 200);
  }
});
