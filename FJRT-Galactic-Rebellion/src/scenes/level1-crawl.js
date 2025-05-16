import * as THREE from '../../libs/three.module.js';

let scene, camera, renderer;
let scrollText, texture, sound;
let finishedCallback = null;

const crawlDuration = 20;  // segundos
let startTime = null;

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
  canvas.width = 2500;
  canvas.height = 6000;
  const ctx = canvas.getContext('2d');
  ctx.font = 'bold 100px Arial';
  ctx.fillStyle = 'yellow';
  ctx.textAlign = 'center';

    const crawlText = `
   Episode IV
   \n\n 
   A NEW HOPE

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
freedom to the galaxy....`;

  crawlText.split('\n').forEach((line, i) => {
    ctx.fillText(line, canvas.width / 2, 100 + i * 80);
  });

  texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.offset.y = 1;
  texture.repeat.y = 1;

  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true });
  const geometry = new THREE.PlaneGeometry(250, 350);
  scrollText = new THREE.Mesh(geometry, material);
  scrollText.position.set(0, 0, -80);
  scrollText.rotation.x = -0.9;
  scene.add(scrollText);

  // Som
  sound = new THREE.Audio(sharedListener);
  const loader = new THREE.AudioLoader();
  loader.load('./media/audio/starwars-sound.mp3', (buffer) => {
    sound.setBuffer(buffer);
    sound.setLoop(false);
    sound.setVolume(0.5);

    const context = THREE.AudioContext.getContext?.() || sound.context;
    const resumeContext = () => {
      if (context && context.state === 'suspended') {
        context.resume();
      }
      sound.play();
    };

    window.addEventListener('click', resumeContext, { once: true });
    window.addEventListener('keydown', resumeContext, { once: true });
  });

  window.addEventListener('resize', onResize);
  animate();
}

function animate(timestamp) {
  if (!startTime) startTime = timestamp;

  const elapsed = (timestamp - startTime) / 1000;
  const progress = Math.min(elapsed / crawlDuration, 1);  // Clamp 0-1

  texture.offset.y = 1 - progress;  // Scroll proporcional ao tempo

  if (progress >= 1) {
    endCrawl();
    return;
  }

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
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
    finishedCallback();
  }
}
