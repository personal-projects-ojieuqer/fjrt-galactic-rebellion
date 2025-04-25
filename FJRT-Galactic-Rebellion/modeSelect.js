document.getElementById("freeMode").addEventListener("click", () => {
  // Guarda modo livre no localStorage (caso queiras usar depois no jogo)
  localStorage.setItem("gameMode", "free");
  window.location.href = "ship-selection.html";
});

document.getElementById("storyMode").addEventListener("click", () => {
  localStorage.setItem("gameMode", "story");
  // Se quiseres implementar já o modo história:
  // window.location.href = "game.html";
  
  // Se ainda estiver desativado:
  alert("Modo história ainda não implementado");
});



window.goBack = function () {
  window.location.href = "index.html";
};


