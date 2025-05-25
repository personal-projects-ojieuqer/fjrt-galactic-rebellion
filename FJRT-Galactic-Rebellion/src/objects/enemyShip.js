import * as THREE from '../../libs/three.module.js';

let cachedModel = null;

export function preloadEnemyShip(callback) {
  const enemy = new EnemyShip();
  cachedModel = enemy.getMesh();
  callback();
}

export function getEnemyClone() {
  return cachedModel.clone();
}

export class EnemyShip {  
  constructor(textures = {}) {
    this.group = new THREE.Group();
    this.textures = textures;

    this.#createCorpo();
    this.#createCockpit();
    this.#createAros();
    this.#createWings();
  }

  #loadTexture(path, repeatX = 1, repeatY = 1, rotation = 0) {
    const tex = new THREE.TextureLoader().load(path);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.rotation = rotation;
    tex.center.set(0.5, 0.5);
    return tex;
  }

  #createCorpo() {
    const texturaCorpo = this.#loadTexture(this.textures.corpo || './media/textures/corpoNaveTextura.jpg', 4, 4);
    const geometry = new THREE.CylinderGeometry(0.25, 0.25, 2.3, 32);
    const material = new THREE.MeshStandardMaterial({ map: texturaCorpo, metalness: 0.5, roughness: 0.7 });
    const corpo = new THREE.Mesh(geometry, material);
    corpo.rotation.z = Math.PI / 2;
    this.group.add(corpo);
  }

  #createCockpit() {
    const texturaEsfera = this.#loadTexture(this.textures.cockpit || './media/textures/cockpitTextura.jpg', 1.5, 1.5);
    const geometry = new THREE.SphereGeometry(0.5, 32, 32, 0, Math.PI * 2, Math.PI / 6, Math.PI * (2 / 3));
    const material = new THREE.MeshStandardMaterial({ map: texturaEsfera, metalness: 0.5, roughness: 0.6 });
    const esfera = new THREE.Mesh(geometry, material);
    esfera.position.set(0.3, 0, 0);
    this.group.add(esfera);
  }

  #createAros() {
    const texturaAro = this.#loadTexture(this.textures.aro || './media/textures/corpoNaveTextura.jpg');
    const geometry = new THREE.TorusGeometry(0.25, 0.1, 20, 100);
    const material = new THREE.MeshStandardMaterial({ map: texturaAro });
    const anelFrontal = new THREE.Mesh(geometry, material);
    anelFrontal.rotation.y = Math.PI / 2;
    anelFrontal.position.x = -0.75;
    this.group.add(anelFrontal);
  }

  #createWings() {
    const texturaAsa = this.#loadTexture(this.textures.asas || './media/textures/asasTextura.jpg', 0.3, 0.3, Math.PI / 2);
    const shape = new THREE.Shape();
    const sizeX = 1.1, sizeY = 1.4;
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i;
      const x = Math.cos(angle) * sizeX;
      const y = Math.sin(angle) * sizeY;
      i === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y);
    }
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: false });
    const material = new THREE.MeshStandardMaterial({ map: texturaAsa, metalness: 0.8, roughness: 0.6 });
    const asaEsquerda = new THREE.Mesh(geometry, material);
    asaEsquerda.rotation.y = Math.PI / 2;
    asaEsquerda.position.x = -1.16;
    const asaDireita = asaEsquerda.clone();
    asaDireita.position.x = 1.16;
    this.group.add(asaEsquerda, asaDireita);
  }

  getMesh() {
    return this.group;
  }
}
