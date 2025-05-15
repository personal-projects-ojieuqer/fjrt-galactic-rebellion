import * as THREE from '../../libs/three.module.js'; // ✅ para ficheiros dentro de src/utils


let scene, camera, renderer;
let scrollText, sound;
let finishedCallback = null;

export function startCrawl(container, sharedListener, onFinish) {
console.log("Crawl iniciado!");
  finishedCallback = onFinish;

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);

  camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 1, 2000);
  camera.position.set(0, 10, 100);
  camera.rotation.x = -0.35;

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  // Estrelas
  const starsGeometry = new THREE.BufferGeometry();
  const positions = [];
  for (let i = 0; i < 1000; i++) {
    positions.push((Math.random() - 0.5) * 1000);
    positions.push((Math.random() - 0.5) * 1000);
    positions.push(-Math.random() * 1000);
  }
  starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const starsMaterial = new THREE.PointsMaterial({ color: 0xffffff });
  scene.add(new THREE.Points(starsGeometry, starsMaterial));

  // Texto
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 3500;
  const ctx = canvas.getContext('2d');
  ctx.font = 'bold 100px Arial';
  ctx.fillStyle = 'yellow';
  ctx.textAlign = 'center';

  const crawlText = `\n\n\n\n\n\n\n\n\n\n\n
   Episode V
   \n\n 
   THE EMPIRE STRIKES BACK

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
the far reaches of space....`;

  crawlText.split('\n').forEach((line, i) => {
    ctx.fillText(line, canvas.width / 2, 100 + i * 80);
  });

  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true });
  const geometry = new THREE.PlaneGeometry(250, 350); // ligeiramente menor
  scrollText = new THREE.Mesh(geometry, material);
  scrollText.position.set(0, -50, -130); // começa mais perto
  scrollText.rotation.x = -1 // mais inclinado
  scene.add(scrollText);

  // Som
  sound = new THREE.Audio(sharedListener);
  const loader = new THREE.AudioLoader();
  loader.load('./media/audio/starwars-sound.mp3', (buffer) => {
    sound.setBuffer(buffer);
    sound.setLoop(false);
    sound.setVolume(0.5);
  
    // Força reativação do AudioContext se necessário
    const context = THREE.AudioContext.getContext?.() || sound.context;
    const resumeContext = () => {
      if (context && context.state === 'suspended') {
        context.resume();
      }
      sound.play();
    };
  
    // Só começa após interação
    window.addEventListener('click', resumeContext, { once: true });
    window.addEventListener('keydown', resumeContext, { once: true });
  });

  window.addEventListener('resize', onResize);
  animate();
}

function animate() {
  requestAnimationFrame(animate);
  if (scrollText) {
    scrollText.position.y += 0.05;
    if (scrollText.position.y > 100) {
      endCrawl();
    }
  }
  renderer.render(scene, camera);
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function endCrawl() {
    renderer.dispose();
    scene.clear();
    renderer.domElement.remove();
  
    if (finishedCallback) {
      finishedCallback(); // Inicia o jogo!
    }
  }
  
