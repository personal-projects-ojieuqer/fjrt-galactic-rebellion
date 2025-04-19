import { showMainMenu } from './mainMenu.js';

export function showInstrucoes() {
  const menu = document.getElementById('menu');
  
  // Aplica a classe de instruções ANTES do conteúdo novo
  menu.classList.add('showing-instructions');

  menu.innerHTML = `
    <h2>HOW TO PLAY</h2>
    <p>Welcome to Galactic Rebellion. Choose between <em>Campaign Mode</em> or <em>Free Mode</em>.</p>
    <ul>
      <li>🚀 <strong>MOVEMENT</strong> – Use W A S D to move</li>
      <li>🔫 <strong>SHOOT</strong> – Left click or Spacebar</li>
      <li>⏸️ <strong>PAUSE</strong> – Press Esc</li>
      <li>💙 <strong>LIFE BAR</strong> – Shown at the bottom</li>
    </ul>
    <button id="backBtn">Voltar</button>
  `;

  menu.style.display = 'flex';
  fadeIn(menu);

  document.getElementById('backBtn').addEventListener('click', () => {
    fadeOut(menu, showMainMenu);
  });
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

function fadeIn(element) {
  element.style.opacity = 0;
  element.style.transition = 'opacity 0.8s';
  setTimeout(() => {
    element.style.opacity = 1;
  }, 10);
}
