import * as THREE from './libs/three.module.js';

import * as CANNON from './libs/cannon-es.js';
import { PhysicsEngine } from './physics.js';

import { GLTFLoader } from './libs/GLTFLoader.js';

import { Asteroide } from './src/objects/asteroid.js';
import { EnemyShip } from './src/objects/enemyShip.js';

// Variáveis globais
let ship, asteroids = [], enemyShips = [], shots = [];
let points = 0, health = 100, timeSurvived = 0;
let gameTime = 0;
let shipSpeed = 0.1;
let keys = {};
let asteroidSpawnCooldown = 200;  // atraso inicial (~3.3s)
let enemySpawnCooldown = 300;     // atraso inicial (~5s)
let isGameOver = false;


// Configuração inicial da cena
const scene = new THREE.Scene();
const physicsEngine = new PhysicsEngine(scene);
const loader = new THREE.TextureLoader();
loader.load('./media/textures/space.jpg', function (texture) {
  scene.background = texture;
});
let camera, perspectiveCamera, orthoCamera;
const aspect = window.innerWidth / window.innerHeight;

// Câmara Perspetiva
perspectiveCamera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
perspectiveCamera.position.set(0, 0, 15);

// Câmara Ortográfica
const frustumSize = 20;
orthoCamera = new THREE.OrthographicCamera(
  (frustumSize * aspect) / -2,
  (frustumSize * aspect) / 2,
  frustumSize / 2,
  frustumSize / -2,
  0.1,
  1000
);
orthoCamera.position.set(0, 0, 15);

// Começar com perspetiva
camera = perspectiveCamera;
const cameraModeLabel = document.getElementById("cameraMode");



const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Luz ambiente
const light = new THREE.HemisphereLight(0xffffff, 0x333333, 0.5);  // Luz ambiente com intensidade reduzida
scene.add(light);

// Adicionando luz direcional para iluminar mais a nave
const directionalLight = new THREE.DirectionalLight(0xffffff, 2);  // Luz direcional com intensidade reduzida
directionalLight.position.set(2, 3, 5).normalize();  // Posiciona a luz
scene.add(directionalLight);

// Adicionar luz pontual
const pointLight = new THREE.PointLight(0xffffff, 1.2, 100);  // Luz pontual com intensidade reduzida
pointLight.position.set(0, 5, 10);  // Posição da luz
scene.add(pointLight);

//Adicionar uma luz ambiente fraca
//Para evitar que tudo fique completamente escuro onde não há luz direta
const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);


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
    const asteroidObj = new Asteroide();
    const asteroid = asteroidObj.getMesh();
    asteroid.position.set(
    Math.random() * 10 - 5,
    Math.random() * 10 - 5,
    -10
   );

    scene.add(asteroid);
    asteroids.push(asteroid);
  }
}

// Função para criar inimigos
function createEnemyShips() {
  for (let i = 0; i < 2; i++) {
    const enemyObj = new EnemyShip();
    const enemy = enemyObj.getMesh();
    enemy.position.set(
    Math.random() * 10 - 5,
    Math.random() * 10 - 5,
    -10  // Em vez de -30
    );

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
  const laserSound = new Audio('./media/audio/laser-312360.mp3');
  laserSound.play();
}

// Função para mover a nave
function moveShip() {
  if (keys['w'] || keys['arrowup']) ship.position.y += shipSpeed;
  if (keys['s'] || keys['arrowdown']) ship.position.y -= shipSpeed;
  if (keys['a'] || keys['arrowleft']) ship.position.x -= shipSpeed;
  if (keys['d'] || keys['arrowright']) ship.position.x += shipSpeed;
}

function toggleCamera() {
  if (camera === perspectiveCamera) {
    camera = orthoCamera;
    document.getElementById("cameraType").textContent = "Ortográfica";
  } else {
    camera = perspectiveCamera;
    document.getElementById("cameraType").textContent = "Perspetiva";
  }
}


// Função para animar o jogo
function animate() {
  if (isGameOver) return; // PARA a animação se o jogo acabou

  requestAnimationFrame(animate);

  // Atualizar tempo
  updateTime();

  // Mover a nave
  moveShip();

  // Spawn de asteroides
  asteroidSpawnCooldown--;
  if (asteroidSpawnCooldown <= 0 && asteroids.length < 10) {
    let x, y;
    do {
      x = Math.random() * 10 - 5;
      y = Math.random() * 10 - 5;
    } while (Math.abs(x - ship.position.x) < 2 && Math.abs(y - ship.position.y) < 2);  // distância mínima

    const asteroidObj = new Asteroide();
    const asteroid = asteroidObj.getMesh();
    asteroid.position.set(x, y, -15);

    scene.add(asteroid);
    asteroids.push(asteroid);
    asteroidSpawnCooldown = 150;  // intervalo normal após o primeiro
  }


  // Spawn de naves inimigas
  enemySpawnCooldown--;
  if (enemySpawnCooldown <= 0 && enemyShips.length < 5) {
    let x, y;
    do {
      x = Math.random() * 10 - 5;
      y = Math.random() * 10 - 5;
    } while (Math.abs(x - ship.position.x) < 2 && Math.abs(y - ship.position.y) < 2);

    const enemyObj = new EnemyShip();
    const enemy = enemyObj.getMesh();
    enemy.position.set(x, y, -15);

    scene.add(enemy);
    enemyShips.push(enemy);
    enemySpawnCooldown = 250;
  }



    if (ship) {
    const lightOffset = new THREE.Vector3(0, 2, 5); // Ajuste de posição relativa
    pointLight.position.copy(ship.position).add(lightOffset);
  }
    // Mover asteroides
    asteroids.forEach(asteroid => {
    asteroid.position.z += 0.1;
    if (asteroid.position.z > 10) asteroid.position.z = -30;

    asteroid.rotation.x += 0.01;
    asteroid.rotation.y += 0.01;
  });

  enemyShips.forEach(enemy => {
    enemy.position.z += 0.2;
    if (enemy.position.z > 10) enemy.position.z = -30;

    enemy.rotation.y += 0.01;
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

    // Verifica se a vida chegou a zero e se o jogo ainda não terminou
    if (health <= 0 && !isGameOver) {
    isGameOver = true; // Marca o estado de fim de jogo para impedir novas ações

    const gameOverDiv = document.getElementById("game-over"); // Obtém a div do ecrã de Game Over
    const finalScore = document.getElementById("final-score"); // Obtém o elemento que irá mostrar a pontuação final

    finalScore.innerText = `Pontuação final: ${points}`; // Atualiza o texto com a pontuação final do jogador
    gameOverDiv.style.display = "block"; // Torna visível o ecrã de Game Over
  }

  physicsEngine.update();

}

// Função para verificar colisões
function checkCollisions() {

// Criar duas caixas delimitadoras (bounding boxes) para deteção de colisões
const box1 = new THREE.Box3(); // Caixa que será usada para objetos como asteroides ou naves inimigas
const box2 = new THREE.Box3(); // Caixa que será usada para a nave do jogador

  // Verificar colisão com asteroides
for (let i = 0; i < asteroids.length; i++) {
  const asteroid = asteroids[i];
  box1.setFromObject(asteroid);
  box2.setFromObject(ship);

  if (box1.intersectsBox(box2)) {
    health -= 5;

    physicsEngine.explode(asteroid.position.clone());

    scene.remove(asteroid);
    asteroids.splice(i, 1);
    i--;

    const explosionSound = new Audio('./media/audio/explosion-312361.mp3');
    explosionSound.play();
  }
}


 // Verificar colisão com naves inimigas
for (let i = 0; i < enemyShips.length; i++) {
  const enemy = enemyShips[i];
  box1.setFromObject(enemy);
  box2.setFromObject(ship);

  if (box1.intersectsBox(box2)) {
    health -= 10;

    physicsEngine.explode(enemy.position.clone());

    scene.remove(enemy);
    enemyShips.splice(i, 1);
    i--;

    const explosionSound = new Audio('./media/audio/explosion-312361.mp3');
    explosionSound.play();
  }
}

  // Verificar colisão entre tiros e naves inimigas
// Colisão entre tiros e inimigos/asteroides
for (let i = 0; i < shots.length; i++) {
  const shot = shots[i];
  const shotBox = new THREE.Box3().setFromObject(shot);
  let hit = false;

  // Verificar colisão com naves inimigas
  for (let j = 0; j < enemyShips.length; j++) {
    const enemy = enemyShips[j];
    const enemyBox = new THREE.Box3().setFromObject(enemy);

    if (shotBox.intersectsBox(enemyBox)) {
      points += 10;

      physicsEngine.explode(enemy.position.clone());

      scene.remove(shot);
      scene.remove(enemy);
      shots.splice(i, 1);
      enemyShips.splice(j, 1);
      i--;
      hit = true;

      const explosionSound = new Audio('./media/audio/explosion-312361.mp3');
      explosionSound.play();
      break; // Não testar mais este tiro
    }
  }

  // Verificar colisão com asteroides
  for (let j = 0; j < asteroids.length; j++) {
    const asteroid = asteroids[j];
    const asteroidBox = new THREE.Box3().setFromObject(asteroid);

    if (shotBox.intersectsBox(asteroidBox)) {
      points += 5;

      physicsEngine.explode(asteroid.position.clone());

      scene.remove(shot);
      scene.remove(asteroid);
      shots.splice(i, 1);
      asteroids.splice(j, 1);
      i--;

      const explosionSound = new Audio('./media/audio/explosion-312361.mp3');
      explosionSound.play();
      break;
    }
  }
}

}


// Função para controlar os movimentos com o teclado
window.addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.code === 'Space') shoot(); // Disparar com a barra de espaço
  if (e.key.toLowerCase() === 'c') toggleCamera(); // Alternar entre câmaras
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

window.addEventListener('resize', () => {
  const aspect = window.innerWidth / window.innerHeight;

  // Atualiza câmara perspetiva
  perspectiveCamera.aspect = aspect;
  perspectiveCamera.updateProjectionMatrix();

  // Atualiza câmara ortográfica
  orthoCamera.left = (-frustumSize * aspect) / 2;
  orthoCamera.right = (frustumSize * aspect) / 2;
  orthoCamera.top = frustumSize / 2;
  orthoCamera.bottom = -frustumSize / 2;
  orthoCamera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Iniciar o jogo
animate();

