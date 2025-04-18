import { showMainMenu } from './mainMenu.js';

export function showCreditos() {
  const menu = document.getElementById('menu');
  menu.innerHTML = `
    <h2>CREATED BY</h2>
    <p style="color: #00ffff;">Tiago Sol Ribeiro – AL79875</p>
    <p style="color: #00ffff;">Rui Félix Requeijo – AL79138</p>
    <p style="color: #00ffff;">Fábio Pinto – AL78320</p>
    <p style="color: #00ffff;">João Mendes – AL79229</p>
    <br>
    <small>Galactic Rebellion · 2025 · All Rights Reserved</small>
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
