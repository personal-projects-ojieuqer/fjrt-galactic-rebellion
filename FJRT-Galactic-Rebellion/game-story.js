import { sharedAudioListener } from './src/utils/soundManager.js';
import { startStorySequence } from './src/scenes/storySequence.js';

const container = document.getElementById("game-container");
const storyLevel = localStorage.getItem("storyLevel") || "1";
const storyPart = localStorage.getItem("storyModePart") || "before";

if (storyPart === "after") {
  startStorySequence(container, storyLevel, "after", () => {
    console.log(`História AFTER do Level ${storyLevel} terminada. Voltar ao menu.`);
    window.location.href = "mode-selection.html";
  });
} else {
  import(`./src/scenes/level${storyLevel}-crawl.js`)
    .then(module => {
      console.log(`Iniciando Crawl do Level ${storyLevel}`);
      module.startCrawl(container, sharedAudioListener, () => {
        console.log("Crawl terminado. Iniciando imagens BEFORE...");

        startStorySequence(container, storyLevel, "before", () => {
          console.log(`História BEFORE do Level ${storyLevel} terminada. Iniciando jogo da história...`);
          startStoryGame();
        });
      });
    })
    .catch(err => {
      console.error("Erro ao carregar crawl:", err);
      startStoryGame(); // fallback
    });
}

function startStoryGame() {
  console.log("Modo História JOGÁVEL começou!");
  // Aqui podes copiar a parte essencial do teu game.js (mas simplificada para modo história)
  // Ex.: nave, inimigos e lógica adaptada ao modo história
}
