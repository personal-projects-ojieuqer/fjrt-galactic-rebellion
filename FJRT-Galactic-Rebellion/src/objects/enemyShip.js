import * as THREE from '../../libs/three.module.js';

export class EnemyShip {
  constructor(textures = {}) {
    this.group = new THREE.Group();
    this.textures = textures;
    this.#createCore();
    this.#createWings();
  }

  #createCore() {
    // USAR textura de asteroide como substituto de tie-core.jpg
    const texture = new THREE.TextureLoader().load('./media/textures/asteroide.jpg');
 
    const geometry = new THREE.SphereGeometry(0.5, 32, 32, Math.PI / 6, Math.PI * (2 / 3), Math.PI / 6, Math.PI * (2 / 3));
    const material = new THREE.MeshStandardMaterial({ map: texture, metalness: 0.3, roughness: 0.4, color: 0x333333, emissive: new THREE.Color(0x111111), // brilho sutil
  emissiveIntensity: 0.2 });

    const core = new THREE.Mesh(geometry, material);
    core.position.set(0.3, 0, 0);
    this.group.add(core);
  }

  #createWings() {
    const shape = new THREE.Shape();
    const sizeX = 1.2, sizeY = 0.9;

    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i;
      const x = Math.cos(angle) * sizeX;
      const y = Math.sin(angle) * sizeY;
      i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y);
    }
    shape.closePath();

    // USAR textura de asteroide como substituto de painel.jpg
    const texture = new THREE.TextureLoader().load('./media/textures/asteroide.jpg');
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(3, 3);

    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: false });
    const material = new THREE.MeshStandardMaterial({ map: texture, metalness: 0.6, roughness: 0.5 });

    const leftWing = new THREE.Mesh(geometry, material);
    leftWing.rotation.y = Math.PI / 2;
    leftWing.position.x = -1.16;

    const rightWing = leftWing.clone();
    rightWing.position.x = 1.16;

    this.group.add(leftWing, rightWing);
  }

  getMesh() {
    return this.group;
  }
}
