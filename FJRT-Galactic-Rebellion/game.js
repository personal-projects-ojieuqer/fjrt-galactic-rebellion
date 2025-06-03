// === IMPORTAÇÃO DE BIBLIOTECAS NECESSÁRIAS ===
import * as THREE from './libs/three.module.js'; // Biblioteca principal para renderização 3D
import { GLTFLoader } from './libs/GLTFLoader.js'; // Carregamento de modelos .glb
import { preloadAsteroid, preloadEnemyShip } from './src/logic/preload.js'; // Pré-carregamento de modelos
import { spawnAsteroid, spawnEnemy } from './src/logic/spawn.js'; // Geração de asteroides e inimigos
import { shoot, shootSide, shootEnemy } from './src/logic/shooting.js'; // Funções de disparo
import { applyAimAssist } from './src/logic/aimAssist.js'; // Assistência à mira
import { checkCollisions } from './src/logic/collisions.js'; // Verificação de colisões
import { moveShip } from './src/controls/movement.js'; // Movimento da nave
import { updateHUD } from './src/hud/hud.js'; // Atualização do HUD
import {
  damage, addPoints, incrementCombo, setLastHitTime, getHealth,
  setCombo, getCombo, getLastHitTime, incrementGameTime, getIsGameOver,
  setIsGameOver, setTurboMode, getPoints
} from './src/core/gameState.js'; // Estado do jogo (vida, pontuação, combos)
import { createReticle, updateReticlePosition } from './src/render/reticle.js'; // Mira
import { PhysicsEngine } from './src/logic/physics.js'; // Física básica personalizada

// === VARIÁVEIS PRINCIPAIS DO JOGO ===
let ship;
let asteroids = [], enemyShips = [], shots = [], enemyShots = [], explosions = [];
let keys = {}; // Teclas pressionadas
let asteroidSpawnCooldown = 200, enemySpawnCooldown = 300, enemyShootCooldown = 0;
const lastShotTimeRef = { value: 0 }; // Referência temporal para evitar spam de tiros

let isFirstPerson = false; // Modo primeira pessoa
let cameraModeIndex = 0; // 0: terceira pessoa, 1: ortográfica, 2: primeira pessoa
let cameraOffsetByShip = { y: 2.2, z: 7 }; // Posição da câmara em relação à nave
let isLightingEnabled = true; // Indica se a iluminação está ativa

// === CRIAÇÃO DA CENA E CÂMARAS ===
const scene = new THREE.Scene(); // Cena 3D
const physicsEngine = new PhysicsEngine(scene); // Instância do motor de física personalizado
const loader = new THREE.TextureLoader();
let originalBackground = null; // Para restaurar fundo no modo escuro
const originalMaterials = new Map(); // Guardar materiais originais 

// Carrega a textura de fundo (espaço)
loader.load('./media/textures/space.jpg', texture => {
  scene.background = texture;
  originalBackground = texture;
});

const aspect = window.innerWidth / window.innerHeight;
const frustumSize = 30; // Tamanho da "janela" da câmara ortográfica

// === CÂMARAS ===
// Perspetiva (semelhante à visão humana, objetos mais distantes parecem menores)
const perspectiveCamera = new THREE.PerspectiveCamera(85, aspect, 0.1, 1000); // Campo de visão = 85°

// Terceira pessoa, mesma lógica da perspetiva
const thirdPersonCamera = new THREE.PerspectiveCamera(85, aspect, 0.1, 1000);

// Ortográfica (sem perspetiva, objetos têm o mesmo tamanho, útil para prints e visão técnica)
const orthoCamera = new THREE.OrthographicCamera(
  (-frustumSize * aspect) / 2,
  (frustumSize * aspect) / 2,
  frustumSize / 2,
  -frustumSize / 2,
  0.1,
  1000
);

// Posições iniciais das câmaras
perspectiveCamera.position.set(0, 0, 15);
thirdPersonCamera.position.set(0, 0, 15);
orthoCamera.position.set(0, 0, 15);

// === RENDERER ===
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// === CRIAÇÃO DA MIRA ===
const reticle = createReticle();
scene.add(reticle);

// === LUZES ===
// AmbientLight: luz geral na cena
let ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
ambientLight.userData.originalIntensity = ambientLight.intensity;

// HemisphereLight: simula luz do céu e chão
let hemisphereLight = new THREE.HemisphereLight(0x88ccff, 0x333333, 0.3);
hemisphereLight.userData.originalIntensity = hemisphereLight.intensity;

// DirectionalLight: luz como a do sol (com direção)
let directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
directionalLight.position.set(5, 10, 7.5);
directionalLight.userData.originalIntensity = directionalLight.intensity;

// PointLight: emite luz para todas as direções a partir de um ponto
let pointLight = new THREE.PointLight(0xffffff, 1.2);
pointLight.position.set(0, 2, 15);
pointLight.userData.originalIntensity = pointLight.intensity;

scene.add(ambientLight, hemisphereLight, directionalLight, pointLight);

// Estados das luzes (para atualizar HUD e restaurar visibilidade)
const lightStates = {
  ambient: true,
  hemisphere: false,
  directional: false,
  point: false
};

// Atualiza o HUD das luzes com estado atual
function updateLightHUD() {
  const amb = document.getElementById("lightAmbient");
  const hem = document.getElementById("lightHemisphere");
  const dir = document.getElementById("lightDirectional");
  const poi = document.getElementById("lightPoint");
  if (amb) amb.textContent = `Ambient Light: ${ambientLight.visible ? "On" : "Off"}`;
  if (hem) hem.textContent = `Hemisphere Light: ${hemisphereLight.visible ? "On" : "Off"}`;
  if (dir) dir.textContent = `Directional Light: ${directionalLight.visible ? "On" : "Off"}`;
  if (poi) poi.textContent = `Point Light: ${pointLight.visible ? "On" : "Off"}`;

  const allOff = !ambientLight.visible && !hemisphereLight.visible && !directionalLight.visible && !pointLight.visible;
  if (allOff) {
    scene.background = new THREE.Color(0x000000);
    scene.traverse(obj => {
      if (obj.isMesh && obj.material) {
        if (!originalMaterials.has(obj.uuid)) {
          originalMaterials.set(obj.uuid, obj.material.clone());
        }
        obj.material = obj.material.clone();
        if (obj.material.color) obj.material.color.set(0x000000);
        if (obj.material.emissive) obj.material.emissive.set(0x000000);
        obj.material.emissiveIntensity = 0;
      }
    });
  } else {
    if (originalBackground) scene.background = originalBackground;
    scene.traverse(obj => {
      if (obj.isMesh && originalMaterials.has(obj.uuid)) {
        obj.material.dispose();
        obj.material = originalMaterials.get(obj.uuid).clone();
      }
    });
  }
}

// Função para ativar ou desativar uma luz específica (ambient, hemisphere, directional, point)
function toggleLight(type) {
  const light = {
    ambient: ambientLight,
    hemisphere: hemisphereLight,
    directional: directionalLight,
    point: pointLight
  }[type];

  if (!light) return; // Se não encontrar a luz, sai
  light.visible = !light.visible; // Alterna visibilidade
  light.intensity = light.visible ? light.userData.originalIntensity : 0; // Se visível, mantém intensidade original, senão zera
  lightStates[type] = light.visible;
  updateLightHUD(); // Atualiza o painel que mostra estado das luzes
}

// Atualiza o HUD que mostra o tipo de câmara atual
function updateCameraHUD() {
  const cameraLabel = document.getElementById("cameraType");
  if (!cameraLabel) return;
  cameraLabel.textContent =
    cameraModeIndex === 0 ? "Perspective" :
    cameraModeIndex === 1 ? "Orthographic" :
    "First Person"; // Atualiza o texto com o nome da câmara
}

// Função que carrega a nave escolhida pelo jogador (X-Wing ou Falcon)
function loadShip(shipName) {
  const loader = new GLTFLoader();
  const modelPath = shipName === 'xwing' ? './media/models/x-wing.glb' : './media/models/falcon.glb';
  loader.load(modelPath, gltf => {
    if (ship) scene.remove(ship); // Remove nave antiga se existir
    ship = gltf.scene;
    // Define escala e offset de câmara com base no modelo
    if (shipName === 'xwing') {
      ship.scale.set(0.1, 0.1, 0.1);
      cameraOffsetByShip = { y: 2.8, z: 6.2 };
    } else {
      ship.scale.set(0.008, 0.008, 0.008);
      cameraOffsetByShip = { y: 2.2, z: 7 };
    }
    ship.position.set(0, -0.25, 0);
    ship.rotation.set(0, Math.PI, 0);
    scene.add(ship); // Adiciona nave à cena
  });
}

// Carrega a nave escolhida (guardada em localStorage)
const selectedShip = localStorage.getItem("selectedShip");
if (selectedShip) loadShip(selectedShip);

// Atualiza o tempo de combo (reinicia combo se passar 3s sem destruir inimigo)
function updateTime() {
  if (getCombo() > 1 && (Date.now() - getLastHitTime() > 3000)) {
    setCombo(1);
    setLastHitTime(0);
  }
  incrementGameTime(); // Avança o tempo do jogo
}

// Função principal do jogo que é chamada a cada frame (animação contínua)
function animate() {
  requestAnimationFrame(animate);

  if (!ship) return;

  // Verifica fim de jogo (vida a 0)
  if (getHealth() <= 0 && !getIsGameOver()) {
    setIsGameOver(true);
    const gameOverPanel = document.getElementById("game-over");
    const finalScoreLabel = document.getElementById("final-score");
    if (gameOverPanel && finalScoreLabel) {
      finalScoreLabel.textContent = `Pontuação final: ${getPoints()}`;
      gameOverPanel.style.display = "block"; // Mostra painel de fim de jogo
    }
  }

  if (getIsGameOver()) return;

  updateTime(); // Atualiza lógica de tempo/combo
  moveShip(ship, keys, 0.25); // Move a nave com base nas teclas

  asteroidSpawnCooldown--;
  enemySpawnCooldown--;
  enemyShootCooldown--;

  // Cria asteroides e inimigos se estiver na hora
  if (asteroidSpawnCooldown <= 0 && asteroids.length < 10) {
    spawnAsteroid(asteroids, scene);
    asteroidSpawnCooldown = 150;
  }

  if (enemySpawnCooldown <= 0 && enemyShips.length < 6) {
    spawnEnemy(enemyShips, scene);
    enemySpawnCooldown = 180;
  }

  if (enemyShootCooldown <= 0) {
    enemyShips.forEach(enemy => shootEnemy(enemy, enemyShots, scene));
    enemyShootCooldown = 90;
  }

  // Aplica mira automática
  applyAimAssist(shots, [...enemyShips, ...asteroids]);

  // Verifica colisões e aplica lógica de pontuação, dano, etc
  checkCollisions({
    ship,
    asteroids,
    enemyShips,
    shots,
    enemyShots,
    scene,
    explosions,
    physicsEngine,
    onDamage: damage,
    onScore: (type) => {
      incrementCombo();
      setLastHitTime(Date.now());
      const value = type === 'enemy' ? 50 : 30;
      addPoints(value * getCombo());
    }
  });

  // Atualiza partículas de explosão
  const delta = 0.016;
  explosions.forEach((explosion, index) => {
    explosion.update(delta);
    if (explosion.particles.length === 0) explosions.splice(index, 1);
  });

  // Move asteroides e inimigos (e remove os que saem da cena)
  [...asteroids, ...enemyShips].forEach((obj, i, arr) => {
    obj.position.z += 0.01;
    if (obj.position.z > 20) {
      scene.remove(obj);
      arr.splice(i, 1);
    }
  });

  // Move os tiros do jogador
  shots.forEach((shot, i) => {
    shot.position.z -= 0.4;
    if (shot.position.z < -50) {
      scene.remove(shot);
      shots.splice(i, 1);
    }
  });

  // Move os tiros inimigos
  enemyShots.forEach((shot, i) => {
    shot.position.add(shot.userData.velocity || new THREE.Vector3(0, 0, 0.2));
    if (shot.position.z < -50 || shot.position.z > 50) {
      scene.remove(shot);
      enemyShots.splice(i, 1);
    }
  });

  updateHUD(); // Atualiza interface
  if (ship && reticle) {
    updateReticlePosition(reticle, ship); // Atualiza mira
  }

  let activeCamera;

  // Câmaras:
  // 0 - Terceira pessoa (atrás da nave)
  // 1 - Ortográfica (vista de cima)
  // 2 - Primeira pessoa (na frente da nave)

  if (cameraModeIndex === 2 && ship) {
    const shipWorldPos = new THREE.Vector3();
    ship.getWorldPosition(shipWorldPos);

    const shipDirection = new THREE.Vector3();
    ship.getWorldDirection(shipDirection);

    const cameraPos = shipWorldPos.clone().add(
      shipDirection.clone().multiplyScalar(-cameraOffsetByShip.z)
    );
    cameraPos.y += cameraOffsetByShip.y;

    perspectiveCamera.position.copy(cameraPos);
    perspectiveCamera.lookAt(shipWorldPos.clone().add(shipDirection.multiplyScalar(20)));

    activeCamera = perspectiveCamera;
  } else {
    activeCamera = cameraModeIndex === 0 ? thirdPersonCamera : orthoCamera;
  }

  renderer.render(scene, activeCamera); // Renderiza cena com a câmara atual

  physicsEngine.update(); // Atualiza física
}

// Detecção de teclas para interação com a cena
window.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;

  if (e.key.toLowerCase() === 'c') {
    cameraModeIndex = (cameraModeIndex + 1) % 3;
    isFirstPerson = cameraModeIndex === 2;
    updateCameraHUD(); // Troca de câmara
  }

  // Controlos de luzes
  if (e.key.toLowerCase() === 'l') toggleLight("ambient");
  if (e.key.toLowerCase() === 'i') toggleLight("hemisphere");
  if (e.key.toLowerCase() === 'o') toggleLight("directional");
  if (e.key.toLowerCase() === 'p') toggleLight("point");

  if (e.key.toLowerCase() === 'z') shootSide(ship, scene, shots); // Disparo lateral
  if (e.key.toLowerCase() === 'shift') setTurboMode(true); // Ativa turbo
  if (e.code === 'Space') shoot(ship, scene, shots, lastShotTimeRef); // Disparo normal
});

window.addEventListener('keyup', e => {
  keys[e.key.toLowerCase()] = false;
  if (e.key.toLowerCase() === 'shift') setTurboMode(false);
});

// Ajusta câmaras ao tamanho da janela
window.addEventListener('resize', () => {
  const aspect = window.innerWidth / window.innerHeight;
  perspectiveCamera.aspect = aspect;
  thirdPersonCamera.aspect = aspect;
  perspectiveCamera.updateProjectionMatrix();
  thirdPersonCamera.updateProjectionMatrix();

  orthoCamera.left = (-frustumSize * aspect) / 2;
  orthoCamera.right = (frustumSize * aspect) / 2;
  orthoCamera.top = frustumSize / 2;
  orthoCamera.bottom = -frustumSize / 2;
  orthoCamera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
});

// HUDs para mostrar estado das luzes e tipo de câmara
const lightHUD = document.createElement("div");
lightHUD.id = "lightHUD";
lightHUD.style.position = "absolute";
lightHUD.style.top = "10px";
lightHUD.style.right = "10px";
lightHUD.style.padding = "10px";
lightHUD.style.backgroundColor = "rgba(0, 0, 0, 0.6)";
lightHUD.style.color = "white";
lightHUD.style.fontFamily = "monospace";
lightHUD.style.fontSize = "12px";
lightHUD.style.borderRadius = "8px";
lightHUD.style.zIndex = 1000;
document.body.appendChild(lightHUD);

const cameraHUD = document.createElement("div");
cameraHUD.id = "cameraType";
cameraHUD.style.position = "absolute";
cameraHUD.style.top = "10px";
cameraHUD.style.left = "10px";
cameraHUD.style.padding = "10px";
cameraHUD.style.backgroundColor = "rgba(0, 0, 0, 0.6)";
cameraHUD.style.color = "white";
cameraHUD.style.fontFamily = "monospace";
cameraHUD.style.fontSize = "12px";
cameraHUD.style.borderRadius = "8px";
cameraHUD.style.zIndex = 1000;
document.body.appendChild(cameraHUD);

updateLightHUD();
updateCameraHUD();

preloadAsteroid();
preloadEnemyShip();
animate();
