// 👇 Função de loading FORA do showMainMenu
function startLoading(callback) {
  const bar = document.getElementById('loading-bar');
  if (!bar) {
    if (callback) callback();
    return;
  }

  bar.style.width = '0';           // reset inicial
  bar.style.display = 'block';     // garante visibilidade
  void bar.offsetWidth;            // força reflow
  bar.style.transition = 'width 1.2s ease';
  bar.style.width = '100%';        // anima

  setTimeout(() => {
    bar.style.display = 'none';    // opcional: esconder depois
    if (typeof callback === 'function') {
      callback(); // ⬅️ vai para instruções/créditos
    } else {
      window.location.href = "mode-selection.html"; // ⬅️ caso não seja passado
    }
  }, 1500);
}

export function showMainMenu() {
  const menu = document.getElementById('menu');
  if (!menu) return;

  menu.style.display = 'flex';
  menu.style.opacity = 0;
  menu.style.transition = 'opacity 0.8s';

  setTimeout(() => {
    menu.style.opacity = 1;
  }, 10);

  const playBtn = document.getElementById('startBtn');
  const instructionsBtn = document.getElementById('instructionsBtn');
  const creditsBtn = document.getElementById('creditsBtn');
  const exitBtn = document.getElementById('exitBtn');

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      fadeOut(menu, () => {
        startLoading(); // ✅ chamada correta aqui
      });
    });
  }

  if (instructionsBtn) {
  instructionsBtn.addEventListener('click', () => {
    fadeOut(menu, () => {
      startLoading(() => {
        import('./instructions.js').then(mod => mod.showInstrucoes());
      });
    });
  });
}


  if (creditsBtn) {
  creditsBtn.addEventListener('click', () => {
    fadeOut(menu, () => {
      startLoading(() => {
        import('./credits.js').then(mod => mod.showCreditos());
      });
    });
  });
}


  if (exitBtn) {
  exitBtn.addEventListener('click', () => {
    alert("Thanks for playing!");
    window.close();

    // fallback: se não conseguir fechar, avisa o utilizador
    setTimeout(() => {
      if (!window.closed) {
        alert("Não foi possível fechar automaticamente. Fecha esta aba manualmente.");
      }
    }, 200);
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
}
