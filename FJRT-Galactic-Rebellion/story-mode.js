import { sharedAudioListener } from './src/utils/soundManager.js';
import { startStorySequence } from './src/scenes/storySequence.js';

function startGame() {
  console.log("Iniciar o jogo agora...");
  window.location.href = "game-story.html";  // Recarrega modo jogo (sem história)
}

window.addEventListener('DOMContentLoaded', () => {
  const storyLevel = localStorage.getItem("storyLevel") || "1";
  const container = document.getElementById("game-container");

  // Primeiro o Crawl
  import(`./src/scenes/level${storyLevel}-crawl.js`)
    .then(crawlModule => {
      crawlModule.startCrawl(container, sharedAudioListener, () => {
        // Depois a sequência de imagens
        startStorySequence(container, storyLevel, startGame);
      });
    })
    .catch(err => {
      console.error("Erro ao carregar crawl:", err);
      startGame();
    });
});
