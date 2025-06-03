import * as THREE from '../../libs/three.module.js';
import * as CANNON from '../../libs/cannon-es.js';

export class PhysicsEngine {
  constructor(scene) {
    this.scene = scene;
    this.world = new CANNON.World({
      gravity: new CANNON.Vec3(0, 0, 0), // sem gravidade no espaço
    });
    this.fragments = [];
  }

explode(position, count = 10) {
    
    const fragments = [];

    for (let i = 0; i < count; i++) {
        //tamanho
      const fragmentSize = Math.random() * 0.4 + 0.6; //tamanho entre 0.6 e 1.0
    
      const isSphere = Math.random() < 0.5;    //probabilidade de ser esfera ou cubo
      
      let geometry,shape;

      if (isSphere) {
        geometry = new THREE.SphereGeometry(fragmentSize / 2, 8, 8); // esfera visual
        shape = new CANNON.Sphere(fragmentSize / 2);                 // física
      } else {
        geometry = new THREE.BoxGeometry(fragmentSize, fragmentSize, fragmentSize);
        shape = new CANNON.Box(new CANNON.Vec3(fragmentSize / 2, fragmentSize / 2, fragmentSize / 2));
      }

      const material = new THREE.MeshStandardMaterial({
        color: 0x222222,
        metalness: 0.3,
        roughness: 0.7 
        });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.copy(position);
      this.scene.add(mesh);

      // Parte física (Cannon-es)
      const body = new CANNON.Body({
        mass: 0.2,
        position: new CANNON.Vec3(position.x, position.y, position.z),
        shape: shape
      });

      // Impulso aleatório
      const force = new CANNON.Vec3(
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 8,    //força impulso 
        (Math.random() - 0.5) * 8
      );
      body.velocity = force;

      this.world.addBody(body);
      this.fragments.push({ mesh, body });

      // Remove fragmento após 4 segundos
      setTimeout(() => {
        this.scene.remove(mesh);
        this.world.removeBody(body);
      }, 4000);
    }
  }

  update() {
    this.world.step(1 / 60); // física
    for (let f of this.fragments) {
      f.mesh.position.copy(f.body.position);
      f.mesh.quaternion.copy(f.body.quaternion);
    }
  }
}