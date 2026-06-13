import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        dashboard: resolve(__dirname, 'src/pages/student/dashboard.html'),
        notes_library: resolve(__dirname, 'src/pages/notes/library.html'),
        notes_upload: resolve(__dirname, 'src/pages/notes/upload.html'),
        quiz_generate: resolve(__dirname, 'src/pages/quiz/generate.html'),
        quiz_history: resolve(__dirname, 'src/pages/quiz/history.html'),
        quiz_take: resolve(__dirname, 'src/pages/quiz/take.html'),
        quiz_review: resolve(__dirname, 'src/pages/quiz/review.html'),
      }
    }
  }
});
