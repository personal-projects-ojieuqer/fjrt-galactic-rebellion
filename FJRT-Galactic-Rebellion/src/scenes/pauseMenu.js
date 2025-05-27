window.addEventListener("DOMContentLoaded", () => {
  window.isPaused = false;

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (isPaused) {
        resumeGame();
      } else {
        pauseGame();
      }
    }
  });

  window.pauseGame = function () {
    isPaused = true;
    const menu = document.getElementById("pauseMenu");
    if (menu) menu.style.display = "flex";
  }

  window.resumeGame = function () {
    isPaused = false;
    const menu = document.getElementById("pauseMenu");
    if (menu) menu.style.display = "none";
  }
});

function returnToMenu() {
  window.location.href = "story-selection.html";
}

function returnToMenuFreeMode() {
  window.location.href = "ship-selection.html";
}