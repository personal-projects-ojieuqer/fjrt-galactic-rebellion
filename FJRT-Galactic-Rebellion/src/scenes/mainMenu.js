import { showInstrucoes } from './instructions.js';
import { showCreditos } from './credits.js';

export function showMainMenu() {
    const menu = document.getElementById('menu');
      // Remover qualquer estilo especial anterior
    menu.classList.remove('showing-instructions');
    menu.classList.remove('showing-credits');
    
    menu.innerHTML = `
      <h1>GALACTIC <br> REBELLION</h1>
      <h2> POWERED BY FJRT</h2>
      <div class="menu-buttons">
        <button id="startBtn">PLAY</button>
        <button id="instructionsBtn">INSTRUCTIONS</button>
        <button id="creditsBtn">CREDITS</button>
        <button id="exitBtn">EXIT</button>
      </div>
    `;
  
    menu.style.display = 'flex';
    fadeIn(menu);
  
    
    setTimeout(() => {
      const playBtn = document.getElementById('startBtn');
      const instructionsBtn = document.getElementById('instructionsBtn');
      const creditsBtn = document.getElementById('creditsBtn');
      const exitBtn = document.getElementById('exitBtn');
  
      playBtn?.addEventListener('click', () => {
        fadeOut(menu, () => {
          window.location.href = "mode-selection.html";
        });
      });
  
      instructionsBtn?.addEventListener('click', () => {
        fadeOut(menu, () => {
          import('./instructions.js').then(mod => mod.showInstrucoes());
        });
      });
  
      creditsBtn?.addEventListener('click', () => {
        fadeOut(menu, () => {
          import('./credits.js').then(mod => mod.showCreditos());
        });
      });
  
      exitBtn?.addEventListener('click', () => {
        alert("Obrigado por jogar!");
      });
    }, 50);
    function fadeIn(element) {
        element.style.display = 'flex';
        element.style.opacity = 0;
        element.style.transition = 'opacity 0.8s';
        setTimeout(() => {
          element.style.opacity = 1;
        }, 10);
      }
      
      function fadeOut(element, callback) {
        element.style.opacity = 1;
        element.style.transition = 'opacity 0.8s';
        element.style.opacity = 0;
        setTimeout(() => {
          element.style.display = 'none';
          if (callback) callback();
        }, 800);
      }
      
  }
  