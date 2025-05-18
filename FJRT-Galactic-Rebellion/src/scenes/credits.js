import { showMainMenu } from './mainMenu.js';

export function showCreditos() {
  const menu = document.getElementById('menu');
  menu.classList.add('showing-credits');

  menu.innerHTML = `
    <div class="credits-wrapper">
      <h2 class="credits-title">CREATED BY</h2>
      <ul class="credits-list">
        <li>Fábio Pinto – AL78320</li>
        <li>João Mendes – AL79229</li>
        <li>Rui Requeijo – AL79138</li>
        <li>Tiago Sol – AL79875</li>
      </ul>
      <p class="credits-footer">Galactic Rebellion - 2025 · All Rights Reserved</p>
      <button id="backBtn" class="back-btn">← Back to Menu</button>
    </div>
  `;

  applyCreditStyles();

  menu.style.display = 'flex';
  fadeIn(menu);

  const overlay = document.querySelector('.overlay');
  if (overlay) overlay.style.background = 'rgba(0, 0, 0, 0.75)';

  setTimeout(() => {
  const backBtn = document.getElementById('backBtn');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      fadeOut(menu, () => window.location.reload());
    });
  }
}, 0);

}

function fadeIn(element) {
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


// 🔧 Aplica estilo de créditos elegante
function applyCreditStyles() {
  const style = document.createElement('style');
  style.textContent = `
    .credits-wrapper {
      text-align: center;
      max-width: 700px;
      margin: 0 auto;
      animation: fadeInUp 1s ease;
    }

    .credits-title {
      font-family: 'Orbitron', sans-serif;
      font-size: 2.5rem;
      color: white;
      margin-bottom: 25px;
      text-shadow: 0 0 12px white;
    }

    .credits-list {
      list-style: none;
      padding: 0;
      margin-bottom: 30px;
    }

    .credits-list li {
      font-size: 1.3rem;
      margin: 12px 0;
      color: white;
    }

    .credits-footer {
      font-size: 0.95rem;
      opacity: 0.7;
      margin-bottom: 40px;
    }

    .back-btn {
      padding: 12px 30px;
      font-size: 1.1rem;
      background: transparent;
      color: white;
      border: 2px solid white;
      border-radius: 10px;
      cursor: pointer;
      transition: 0.3s ease;
      text-transform: uppercase;
      font-family: 'Orbitron', sans-serif;
    }

    .back-btn:hover {
      background: white;
      color: black;
      box-shadow: 0 0 12px white;
    }

    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `;
  document.head.appendChild(style);
}
