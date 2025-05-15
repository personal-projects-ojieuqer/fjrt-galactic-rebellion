const urlParams = new URLSearchParams(window.location.search);
const level = urlParams.get('level') || "1";

const levelModulePath = `./src/scenes/level${level}.js`;

import(levelModulePath)
  .then(module => {
    console.log(`Level ${level} carregado`);
    module.startLevel();
  })
  .catch(err => {
    console.error(`Erro ao carregar level${level}.js`, err);
  });
