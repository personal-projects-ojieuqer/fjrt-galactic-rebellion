import { showMainMenu } from './mainMenu.js';

export function showInstrucoes() {
  const menu = document.getElementById('menu');
  if (!menu) return;

  menu.classList.add('showing-instructions');

  menu.innerHTML = `
    <div class="instructions-wrapper">
      <h2 class="instructions-title">HOW TO PLAY</h2>
      <p class="instructions-intro">Welcome to <strong>Galactic Rebellion</strong>.<br>
      Choose between <em>Campaign Mode</em> or <em>Free Mode</em>.</p>
      
      <ul class="instructions-list">
        <li>🚀 <strong>MOVEMENT</strong> – Use W A S D to move</li>
        <li>⚡ <strong>BOOST</strong> – Hold Shift to increase speed</li>
        <li>🎥 <strong>CAMERA</strong> – Press C to switch camera modes</li>
        <li>💡 <strong>AMBIENT LIGHT</strong> – Press I to toggle ambient light</li>
        <li>💡 <strong>HEMISPHERE LIGHT</strong> – Press L to toggle hemisphere light</li>
        <li>💡 <strong>DIRECTIONAL LIGHT</strong> – Press O to toggle directional light</li>
        <li>💡 <strong>POINT LIGHT</strong> – Press P to toggle point light</li>
        <li>🔫 <strong>SHOOT</strong> – Left click or Spacebar</li>
        <li>💣 <strong>DIFERENT SHOOT</strong> – Press Z to for a diferent shoot</li>
        <li>⏸️ <strong>PAUSE</strong> – Press Esc to pause the game</li>
        <li>💙 <strong>LIFE BAR</strong> – Displayed at the bottom</li>
      </ul>

      <button id="backBtn" class="back-btn">← Back to Menu</button>
    </div>
  `;

  applyInstructionStyles();

  menu.style.display = 'flex';
  fadeIn(menu);

  const overlay = document.querySelector('.overlay');
  if (overlay) overlay.style.background = 'rgba(0, 0, 0, 0.75)';

  document.getElementById('backBtn')?.addEventListener('click', () => {
  fadeOut(menu, () => window.location.reload());
});

}

// Estilos aplicados dinamicamente
function applyInstructionStyles() {
  const style = document.createElement('style');
  style.textContent = `
    .instructions-wrapper {
  text-align: center;
  max-width: 800px;
  margin: 0 auto;
  transform: translateY(-40px);
  animation: fadeInUp 1s ease;
}


    .instructions-title {
      font-family: 'Orbitron', sans-serif;
      font-size: 2.8rem;
      color: white;
      text-shadow: 0 0 10px white;
      margin-bottom: 20px;
    }

    .instructions-intro {
      font-size: 1.1rem;
      color: #ccc;
      margin-bottom: 30px;
    }

    .instructions-list {
      list-style: none;
      padding: 0;
      margin-bottom: 40px;
    }

    .instructions-list li {
      font-size: 1.2rem;
      margin: 15px 0;
      color: white;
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
