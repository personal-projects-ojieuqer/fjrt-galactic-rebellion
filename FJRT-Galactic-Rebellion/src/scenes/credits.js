import { showMainMenu } from './mainMenu.js';

export function showCreditos() {
  const menu = document.getElementById('menu');
  menu.classList.add('showing-credits');

  menu.innerHTML = `
    <h2>CREATED BY</h2>
    <ul>
      <li>Fábio Pinto – AL78320</li>
      <li>João Mendes – AL79229 </li>
      <li>Rui Requeijo – AL79138</li>
      <li>Tiago Sol – AL79875 </li>
    </ul>
    <p>Galactic Rebellion - 2025 · All Rights Reserved</p>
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
