// dashboard.js - Populates statistics and initializes charts with Chart.js

import { DB } from './db.js';

document.addEventListener("DOMContentLoaded", () => {
  renderStats();
  renderCharts();
  
  // Listen for changes in theme to redraw charts with correct label colors
  const themeToggle = document.getElementById("theme-toggle");
  const floatingThemeBtn = document.getElementById("floating-theme-btn");
  
  if (themeToggle) themeToggle.addEventListener("click", () => setTimeout(renderCharts, 100));
  if (floatingThemeBtn) floatingThemeBtn.addEventListener("click", () => setTimeout(renderCharts, 100));
});

function renderStats() {
  const stats = DB.getStats();
  
  const totalQuizzesEl = document.getElementById("stat-total-quizzes");
  const avgAccuracyEl = document.getElementById("stat-avg-accuracy");
  const streakEl = document.getElementById("stat-streak");
  const revisionsEl = document.getElementById("stat-revisions");

  if (totalQuizzesEl) totalQuizzesEl.textContent = stats.totalQuizzes;
  if (avgAccuracyEl) avgAccuracyEl.textContent = stats.avgAccuracy + "%";
  if (streakEl) streakEl.textContent = stats.streak;
  if (revisionsEl) revisionsEl.textContent = stats.revisions;

  // Let's set details about the changes based on database entries
  const history = DB.getHistory();
  const quizzesThisWeek = history.filter(q => {
    const quizDate = new Date(q.dateCreated);
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    return quizDate >= oneWeekAgo;
  }).length;

  const quizzesChangeEl = document.getElementById("stat-quizzes-change");
  if (quizzesChangeEl) {
    quizzesChangeEl.textContent = `+${quizzesThisWeek} this week`;
  }
}

let accuracyChartInstance = null;
let masteryChartInstance = null;

function renderCharts() {
  const isLight = document.body.classList.contains("light-theme");
  const labelColor = isLight ? "#475569" : "#94a3b8";
  const gridColor = isLight ? "rgba(0, 0, 0, 0.05)" : "rgba(255, 255, 255, 0.03)";
  const angleLineColor = isLight ? "rgba(0, 0, 0, 0.08)" : "rgba(255, 255, 255, 0.05)";

  const trendData = DB.getAccuracyTrend();
  const masteryData = DB.getTopicMastery();

  // 1. Accuracy Trend Line Chart
  const lineCtx = document.getElementById('accuracyTrendChart');
  if (lineCtx) {
    if (accuracyChartInstance) {
      accuracyChartInstance.destroy();
    }

    const gradient = lineCtx.getContext('2d').createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, 'rgba(0, 210, 255, 0.25)');
    gradient.addColorStop(1, 'rgba(0, 210, 255, 0.0)');

    accuracyChartInstance = new Chart(lineCtx, {
      type: 'line',
      data: {
        labels: trendData.labels,
        datasets: [{
          label: 'Accuracy %',
          data: trendData.data,
          borderColor: '#00d2ff',
          borderWidth: 3,
          pointBackgroundColor: '#00d2ff',
          pointBorderColor: isLight ? '#ffffff' : '#0b0d19',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7,
          tension: 0.3, // Curve tension
          fill: true,
          backgroundColor: gradient
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false // We use our own custom HTML legend
          },
          tooltip: {
            backgroundColor: isLight ? '#ffffff' : '#14182a',
            titleColor: isLight ? '#0f172a' : '#ffffff',
            bodyColor: isLight ? '#475569' : '#94a3b8',
            borderColor: 'rgba(0, 210, 255, 0.3)',
            borderWidth: 1,
            padding: 12,
            displayColors: false,
            callbacks: {
              label: function(context) {
                return `Accuracy: ${context.parsed.y}%`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: {
              display: false // No vertical grids
            },
            ticks: {
              color: labelColor,
              font: {
                family: 'Inter',
                size: 11
              }
            }
          },
          y: {
            min: 0,
            max: 100,
            ticks: {
              stepSize: 10,
              color: labelColor,
              font: {
                family: 'Inter',
                size: 11
              },
              callback: function(value) {
                return value + '%';
              }
            },
            grid: {
              color: gridColor
            }
          }
        }
      }
    });
  }

  // 2. Topic Mastery Radar Chart
  const radarCtx = document.getElementById('topicMasteryChart');
  if (radarCtx) {
    if (masteryChartInstance) {
      masteryChartInstance.destroy();
    }

    masteryChartInstance = new Chart(radarCtx, {
      type: 'radar',
      data: {
        labels: masteryData.labels,
        datasets: [{
          label: 'Mastery Level',
          data: masteryData.data,
          borderColor: '#9b51e0',
          borderWidth: 2,
          backgroundColor: 'rgba(155, 81, 224, 0.15)',
          pointBackgroundColor: '#9b51e0',
          pointBorderColor: isLight ? '#ffffff' : '#0b0d19',
          pointBorderWidth: 2,
          pointRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false // Use custom legend
          },
          tooltip: {
            backgroundColor: isLight ? '#ffffff' : '#14182a',
            titleColor: isLight ? '#0f172a' : '#ffffff',
            bodyColor: isLight ? '#475569' : '#94a3b8',
            borderColor: 'rgba(155, 81, 224, 0.3)',
            borderWidth: 1,
            padding: 12,
            displayColors: false
          }
        },
        scales: {
          r: {
            min: 0,
            max: 100,
            ticks: {
              stepSize: 20,
              display: false // Hide raw concentric circle numbers
            },
            grid: {
              color: gridColor
            },
            angleLines: {
              color: angleLineColor
            },
            pointLabels: {
              color: labelColor,
              font: {
                family: 'Inter',
                size: 12,
                weight: '500'
              }
            }
          }
        }
      }
    });
  }
}
