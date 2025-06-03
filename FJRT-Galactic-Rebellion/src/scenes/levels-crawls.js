import * as THREE from '../../libs/three.module.js';

let scene, camera, renderer;
let scrollText, texture, sound;
let finishedCallback = null;

const crawlDuration = 30;  // Duração do Crawl 
let startTime = null;

// Função principal exportada para iniciar o crawl
export function startCrawl(container, sharedListener, onFinish) {
  console.log("Crawl iniciado!");
  finishedCallback = onFinish; // Guarda callback para ser chamado no fim

   // Cria a cena
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000); // Fundo preto (espaço)

  // Define a câmara com perspetiva
  camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 2000); 
  camera.position.set(0, 10, 100); // Posição da câmara
  camera.rotation.x = -0.35;  // Inclinação para ver o texto a subir

  // Renderer WebGL
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.innerHTML = '';    // Limpa conteúdo anterior do container
  container.appendChild(renderer.domElement); // Adiciona canvas ao container

  // Gera Estrelas de forma aleatória
  const starsGeometry = new THREE.BufferGeometry();
  const positions = [];
  for (let i = 0; i < 1000; i++) {
    positions.push((Math.random() - 0.5) * 1000); // x
    positions.push((Math.random() - 0.5) * 1000); // y
    positions.push(-Math.random() * 1000);  // z (profundidade)
  }
  starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const starsMaterial = new THREE.PointsMaterial({ color: 0xffffff });
  scene.add(new THREE.Points(starsGeometry, starsMaterial));  // Adiciona ao fundo

  // Crawl Texts por nível
  const crawlTexts = {
    "1": `
      Episode IV
   \n\n
   A NEW HOPE
\n\n
It is a period of civil war.
Rebel spaceships, striking
from a hidden base, have
won their first victory
against the evil Galactic
Empire.

During the battle, rebel
spies managed to steal
secret plans to the Empire's
ultimate weapon, the
DEATH STAR, an armored space
station with enough
power to destroy an entire
planet.

Pursued by the Empire's
sinister agents, Princess
Leia races home aboard her
starship, custodian of the
stolen plans that can save
her people and restore
freedom to the galaxy....`,

    "2": `
   Episode V
   \n\n 
   THE EMPIRE STRIKES BACK
    \n\n
It is a dark time for the
Rebellion. Although the Death
Star has been destroyed,
Imperial troops have driven the
Rebel forces from their hidden
base and pursued them across
the galaxy.

Evading the dreaded Imperial
Starfleet, a group of freedom
fighters led by Luke Skywalker
has established a new secret
base on the remote ice world
of Hoth.

The evil lord Darth Vader,
obsessed with finding young
Skywalker, has dispatched
thousands of remote probes into
the far reaches of space....`,

    "3": `
   Episode VI
   \n\n 
   RETURN OF THE JEDI
   \n\n
Luke Skywalker has returned to
his home planet of Tatooine in
an attempt to rescue his
friend Han Solo from the
clutches of the vile gangster
Jabba the Hutt.

Little does Luke know that the
GALACTIC EMPIRE has secretly
begun construction on a new
armored space station even
more powerful than the first
dreaded Death Star.

When completed, this ultimate
weapon will spell certain doom
for the small band of rebels
struggling to restore freedom
to the galaxy...`
  };

  //Obtem o nivel atual
  const storyLevel = localStorage.getItem('storyLevel') || "1";
  const crawlText = crawlTexts[storyLevel] || crawlTexts["1"];

  // Cria um canvas parade desenhar o texto do craw
  const canvas = document.createElement('canvas');
  canvas.width = 2500;
  canvas.height = 6000;
  const ctx = canvas.getContext('2d');
  ctx.font = 'bold 100px Arial';
  ctx.fillStyle = 'yellow';
  ctx.textAlign = 'center';

  // Escreve cada linha do texto no canvas
  crawlText.split('\n').forEach((line, i) => {
    ctx.fillText(line.trim(), canvas.width / 2, 100 + i * 80);
  });

  // Cria uma textura a partir do canvas
  texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.offset.y = 1;  // começa no fim (fora do ecrã)
  texture.repeat.y = 1;  // normal (não espelhar)

  // Cria plano com o texto como textura
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true });
  const geometry = new THREE.PlaneGeometry(250, 350);
  scrollText = new THREE.Mesh(geometry, material);
  scrollText.position.set(0, 0, -80);
  scrollText.rotation.x = -0.9;
  scene.add(scrollText);

  // Som ambiente de star wars
  sound = new THREE.Audio(sharedListener);
  const loader = new THREE.AudioLoader();
  loader.load('./media/audio/starwars-sound.mp3', (buffer) => {
    sound.setBuffer(buffer);
    sound.setLoop(false); //Toca so 1x
    sound.setVolume(0.5); //volume médio

    // Trata do desbloqueio do contexto de áudio (caso esteja suspenso)
    const context = THREE.AudioContext.getContext?.() || sound.context;
    if (context && context.state === 'suspended') {
      context.resume().then(() => {
        sound.play();
      });
    } else {
      sound.play();
}

  });
  // Responsivo ao redimensionar janela
  window.addEventListener('resize', onResize);

  // Começa a animação
  requestAnimationFrame(animate);
}
// Deslocamento inicial da textura (posição y)
const offsetStart = 0.85;  

// Função de animação do texto
function animate(timestamp) {
  if (!startTime) startTime = timestamp;

  const elapsed = (timestamp - startTime) / 1000;  // Tempo passado em segundos
  const progress = Math.min(elapsed / crawlDuration, 1);  // Progresso [0,1]

  texture.offset.y = offsetStart - progress * offsetStart;  // Move o texto

  if (progress >= 1) {
    endCrawl();   // Termina o crawl se chegou ao fim
    return;
  }

  renderer.render(scene, camera);  // Renderiza a cena
  requestAnimationFrame(animate);  // Próximo frame
}

// Atualiza câmara e renderer no redimensionamento da janela
function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// Função chamada no fim do crawl
function endCrawl() {
  renderer.dispose(); // Libera recursos do renderer
  scene.clear();  // Limpa a cena
  renderer.domElement.remove();  // Remove canvas do DOM

  if (finishedCallback) {
    finishedCallback();   // Chama o callback de conclusão (vai para imagens)
  }
}
