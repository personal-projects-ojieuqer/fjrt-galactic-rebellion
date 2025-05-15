import * as THREE from '../../libs/three.module.js';

export function startStorySequence(containerElement, levelNumber, part, onFinish) {
  console.log(`Iniciando sequência de imagens do nível: ${levelNumber} Parte: ${part}`);

  let scene, camera, renderer, images = [], currentIndex = 0;

  scene = new THREE.Scene();
  camera = new THREE.OrthographicCamera(window.innerWidth / -2, window.innerWidth / 2, window.innerHeight / 2, window.innerHeight / -2, 1, 1000);
  camera.position.z = 5;

  renderer = new THREE.WebGLRenderer({ alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);

  containerElement.innerHTML = '';
  containerElement.appendChild(renderer.domElement);

  loadLevelImages(levelNumber, part);

  window.addEventListener('resize', onResize);
  window.addEventListener('keydown', onNextImage);
  window.addEventListener('click', onNextImage);

  animate();

  function loadLevelImages(levelNumber, part) {
    const imageCountByLevel = {
      1: { before: 3, after: 2 },
      2: { before: 2, after: 3 },
      3: { before: 1, after: 2 }
    };

    const imageCount = imageCountByLevel[levelNumber]?.[part] || 1;

    for (let i = 1; i <= imageCount; i++) {
      const imgPath = `src/scenes/story/level${levelNumber}/${part}/img${i}.png`;
      console.log(`A carregar imagem: ${imgPath}`);

      const texture = new THREE.TextureLoader().load(imgPath);
      const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true });
      const geometry = new THREE.PlaneGeometry(window.innerWidth, window.innerHeight);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.visible = false;
      scene.add(mesh);
      images.push(mesh);
    }

    if (images.length > 0) images[0].visible = true;
  }

  function onNextImage(e) {
    if (e.type === 'keydown' && e.code !== 'Space') return;

    images[currentIndex].visible = false;
    currentIndex++;

    if (currentIndex >= images.length) finishSequence();
    else images[currentIndex].visible = true;
  }

  function finishSequence() {
    window.removeEventListener('keydown', onNextImage);
    window.removeEventListener('click', onNextImage);
    window.removeEventListener('resize', onResize);
    if (onFinish) onFinish();
  }

  function onResize() {
    camera.left = window.innerWidth / -2;
    camera.right = window.innerWidth / 2;
    camera.top = window.innerHeight / 2;
    camera.bottom = window.innerHeight / -2;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
  }
}
