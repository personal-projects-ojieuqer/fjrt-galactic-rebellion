document.getElementById("freeMode").addEventListener("click", () => {
  // Guarda modo livre no localStorage (caso queiras usar depois no jogo)
  localStorage.setItem("gameMode", "free");
  window.location.href = "ship-selection.html";
});

document.getElementById("storyMode").addEventListener("click", () => {
  localStorage.setItem("gameMode", "story");
  window.location.href = "story-mode.html";
});


window.goBack = function () {
  window.location.href = "index.html";
};


