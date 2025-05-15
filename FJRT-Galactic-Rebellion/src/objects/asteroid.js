import * as THREE from '../../libs/three.module.js';


export class Asteroide {
  constructor(texturePath = './media/textures/asteroide.jpg') {
    this.mesh = this.#createAsteroid(texturePath);
  }

  #createAsteroid(texturePath) {
    const loader = new THREE.TextureLoader();
    const texture = loader.load(texturePath);


    const radius = 0.8;
    const geometry = new THREE.SphereGeometry(radius, 48, 48);
    const posAttr = geometry.attributes.position;

    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const z = posAttr.getZ(i);
      const dir = new THREE.Vector3(x, y, z).normalize();
      const deform = 0.95 + Math.random() * 0.1;
      posAttr.setXYZ(i, dir.x * radius * deform, dir.y * radius * deform, dir.z * radius * deform);
    }

    posAttr.needsUpdate = true;
    geometry.computeVertexNormals();

    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.4,
      metalness: 0.3,
      emissive: new THREE.Color(0x111111), // brilho sutil
      emissiveIntensity: 0.3,
      flatShading: false
    });

    return new THREE.Mesh(geometry, material);
  }

  getMesh() {
    return this.mesh;
  }
}
