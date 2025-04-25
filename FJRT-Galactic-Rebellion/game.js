import * as THREE from './libs/three.module.js';
import { GLTFLoader } from './libs/GLTFLoader.js';

// Variáveis globais
let ship, asteroids = [], enemyShips = [], shots = [];
let points = 0, health = 100, timeSurvived = 0;
let gameTime = 0;
let shipSpeed = 0.1;
let keys = {};

// Configuração inicial da cena
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000); // fundo preto
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.set(0, 0, 15);  // Ajustar a posição z da câmera

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Luz ambiente
const light = new THREE.HemisphereLight(0xffffff, 0x222222, 1);  // Luz ambiente com intensidade reduzida
scene.add(light);

// Adicionando luz direcional para iluminar mais a nave
const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);  // Luz direcional com intensidade reduzida
directionalLight.position.set(1, 1, 1).normalize();  // Posiciona a luz
scene.add(directionalLight);

// Adicionar luz pontual
const pointLight = new THREE.PointLight(0xffffff, 1, 50);  // Luz pontual com intensidade reduzida
pointLight.position.set(0, 5, 10);  // Posição da luz
scene.add(pointLight);

// Função para carregar a nave
function loadShip(shipName) {
  const loader = new GLTFLoader();
  const modelPath = shipName === 'xwing' ? './media/models/x-wing.glb' : './media/models/falcon.glb';

  loader.load(modelPath, (gltf) => {
    // Remover a nave anterior se existir
    if (ship) {
      scene.remove(ship);
    }

    ship = gltf.scene;
    ship.scale.set(0.1, 0.1, 0.1); // Ajustando a escala da nave para 0.1 (diminuindo)
    ship.position.set(0, 0, 0);    // Posicionando a nave no centro
    ship.rotation.set(0, Math.PI, 0); // Ajuste de rotação para virar a nave corretamente
    scene.add(ship);
  }, undefined, (error) => {
    console.error('Erro ao carregar a nave:', error);
  });
}

// Verifique se a nave foi salva no localStorage
const selectedShip = localStorage.getItem("selectedShip");
if (selectedShip) {
  loadShip(selectedShip);  // Carregar a nave selecionada
} else {
  console.error("Nenhuma nave foi selecionada.");
}

// Função para criar asteroides
function createAsteroids() {
  for (let i = 0; i < 5; i++) {
    const geometry = new THREE.SphereGeometry(0.3, 8, 8);
    const material = new THREE.MeshBasicMaterial({ color: 0x888888 });
    const asteroid = new THREE.Mesh(geometry, material);
    asteroid.position.set(Math.random() * 10 - 5, Math.random() * 10 - 5, Math.random() * -30);
    scene.add(asteroid);
    asteroids.push(asteroid);
  }
}

// Função para criar inimigos
function createEnemyShips() {
  for (let i = 0; i < 2; i++) {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshBasicMaterial({ color: 0xff0000 });
    const enemy = new THREE.Mesh(geometry, material);
    enemy.position.set(Math.random() * 10 - 5, Math.random() * 10 - 5, Math.random() * -30);
    scene.add(enemy);
    enemyShips.push(enemy);
  }
}

// Função para atualizar o tempo
function updateTime() {
  gameTime++;
  timeSurvived = gameTime / 60;  // Tempo em segundos
}

// Função para criar disparos
function shoot() {
  const shotGeometry = new THREE.SphereGeometry(0.05, 8, 8);
  const shotMaterial = new THREE.MeshBasicMaterial({ color: 0xffff00 });
  const shot = new THREE.Mesh(shotGeometry, shotMaterial);
  shot.position.set(ship.position.x, ship.position.y, ship.position.z - 1);
  scene.add(shot);
  shots.push(shot);

  // Tocar o som do laser
  const laserSound = new Audio('./media/audio/laser.mp3');
  laserSound.play();
}

// Função para mover a nave
function moveShip() {
  if (keys['w'] || keys['arrowup']) ship.position.y += shipSpeed;
  if (keys['s'] || keys['arrowdown']) ship.position.y -= shipSpeed;
  if (keys['a'] || keys['arrowleft']) ship.position.x -= shipSpeed;
  if (keys['d'] || keys['arrowright']) ship.position.x += shipSpeed;
}

// Função para animar o jogo
function animate() {
  requestAnimationFrame(animate);

  // Atualizar tempo
  updateTime();

  // Mover a nave
  moveShip();

  // Mover asteroides
  asteroids.forEach(asteroid => {
    asteroid.position.z += 0.1;
    if (asteroid.position.z > 10) asteroid.position.z = -30;
  });

  // Mover inimigos
  enemyShips.forEach(enemy => {
    enemy.position.z += 0.2;
    if (enemy.position.z > 10) enemy.position.z = -30;
  });

  // Atualizar tiros
  shots.forEach(shot => {
    shot.position.z -= 0.3;
    if (shot.position.z < -30) scene.remove(shot);
  });

  // Verificar colisões
  checkCollisions();

  // Renderizar cena
  renderer.render(scene, camera);

  // Exibir HUD
  displayHUD();
}

// Função para verificar colisões
function checkCollisions() {
  for (let i = 0; i < asteroids.length; i++) {
    const asteroid = asteroids[i];
    if (asteroid.position.distanceTo(ship.position) < 1) {
      health -= 10; // Perde vida ao bater em um asteroide
      scene.remove(asteroid);
      asteroids.splice(i, 1); // Remove o asteroide do array
      i--; // Corrige o índice após a remoção
      // Tocar o som da explosão
      const explosionSound = new Audio('./media/audio/explosion.mp3');
      explosionSound.play();
    }
  }

  for (let i = 0; i < enemyShips.length; i++) {
    const enemy = enemyShips[i];
    if (enemy.position.distanceTo(ship.position) < 1) {
      health -= 20; // Perde vida ao bater em um inimigo
      scene.remove(enemy);
      enemyShips.splice(i, 1); // Remove o inimigo do array
      i--; // Corrige o índice após a remoção
      // Tocar o som da explosão
      const explosionSound = new Audio('./media/audio/explosion.mp3');
      explosionSound.play();
    }
  }

  for (let i = 0; i < shots.length; i++) {
    const shot = shots[i];
    for (let j = 0; j < enemyShips.length; j++) {
      const enemy = enemyShips[j];
      if (shot.position.distanceTo(enemy.position) < 1) {
        points += 10; // Ganho pontos ao destruir inimigos
        scene.remove(shot);
        scene.remove(enemy);
        shots.splice(i, 1); // Remove o tiro do array
        enemyShips.splice(j, 1); // Remove o inimigo do array
        i--; // Corrige o índice após a remoção
        j--; // Corrige o índice após a remoção
        // Tocar o som da explosão
        const explosionSound = new Audio('./media/audio/explosion.mp3');
        explosionSound.play();
      }
    }
  }
}

// Função para controlar os movimentos com o teclado
window.addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.code === 'Space') shoot(); // Disparar com a barra de espaço
});

window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
});

// Função para exibir HUD (Pontos, Tempo e Barra de Vida)
function displayHUD() {
  const pointsDisplay = document.getElementById("points");
  const timeDisplay = document.getElementById("time");

  // Atualizando os pontos e o tempo no HUD
  pointsDisplay.innerText = `Pontos: ${points}`;
  timeDisplay.innerText = `Tempo: ${Math.floor(timeSurvived)}s`;

  // Atualizando a barra de vida
  const healthBar = document.getElementById("health-bar");
  healthBar.style.width = health + '%';

  // Mudando a cor da barra de vida conforme a saúde
  if (health <= 30) {
    healthBar.style.backgroundColor = 'red';
  } else {
    healthBar.style.backgroundColor = 'green';
  }
}


// Iniciar o jogo
createAsteroids();
createEnemyShips();
animate();
