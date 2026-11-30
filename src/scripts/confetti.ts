import * as THREE from 'three';

/*
 * Coriandoli di carta (SPEC.md · Coriandoli).
 * - Tre forme, mai piatte: stelle filanti arricciate, rettangoli e dischi leggermente curvati
 *   (la curvatura fa scorrere la luce sulla carta mentre girano).
 * - Fisica da carta: esplodono veloci, poi frenano e scendono lenti oscillando,
 *   ribaltandosi attorno al proprio asse (flutter), non ruotando a caso su tre assi.
 * - A terra si posano piatti, poi spariscono rimpicciolendo.
 */

type Shape = { geo: THREE.BufferGeometry; share: number };

// Piega una geometria piana sul suo asse z con f(x, y).
function bend(geo: THREE.BufferGeometry, f: (x: number, y: number) => number) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, f(p.getX(i), p.getY(i)));
  geo.computeVertexNormals();
  return geo;
}

const SHAPES: Shape[] = [
  // stella filante: striscia lunga arricciata a S
  { geo: bend(new THREE.PlaneGeometry(0.03, 0.2, 1, 16), (_, y) => 0.03 * Math.sin((y / 0.2) * Math.PI * 1.6)), share: 0.3 },
  // rettangolo con curvatura a tegola
  { geo: bend(new THREE.PlaneGeometry(0.06, 0.085, 6, 6), (x) => 1.6 * x * x), share: 0.45 },
  // dischetto a coppa
  { geo: bend(new THREE.CircleGeometry(0.032, 20), (x, y) => 2.2 * (x * x + y * y)), share: 0.25 },
];

const GRAVITY = 9;
const FLOOR = 0.012;

export function createConfetti(scene: THREE.Scene, colors: THREE.ColorRepresentation[], total = 600) {
  const material = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.5, metalness: 0.05 });
  const palette = colors.map((c) => new THREE.Color(c));
  const dummy = new THREE.Object3D();

  const pools = SHAPES.map(({ geo, share }) => {
    const n = Math.round(total * share);
    const mesh = new THREE.InstancedMesh(geo, material, n);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.castShadow = true;
    dummy.scale.setScalar(0);
    dummy.updateMatrix();
    for (let i = 0; i < n; i++) {
      mesh.setColorAt(i, palette[Math.floor(Math.random() * palette.length)]);
      mesh.setMatrixAt(i, dummy.matrix);
    }
    scene.add(mesh);
    return {
      mesh,
      n,
      next: 0,
      pos: new Float32Array(n * 3),
      vel: new Float32Array(n * 3),
      // flip (ribaltamento), yaw (direzione), velocità di flip, fase e frequenza dell'oscillazione
      flip: new Float32Array(n),
      yaw: new Float32Array(n),
      flipSpeed: new Float32Array(n),
      phase: new Float32Array(n),
      freq: new Float32Array(n),
      terminal: new Float32Array(n),
      size: new Float32Array(n),
      life: new Float32Array(n),
    };
  });

  function emit(origin: THREE.Vector3, count: number, power = 1) {
    for (let c = 0; c < count; c++) {
      let r = Math.random();
      const p = pools.find((_, k) => (r -= SHAPES[k].share) < 0) ?? pools[0];
      const i = p.next;
      p.next = (p.next + 1) % p.n;
      const a = Math.random() * Math.PI * 2;
      const rad = Math.random() * 0.2;
      p.pos[i * 3] = origin.x + Math.cos(a) * rad;
      p.pos[i * 3 + 1] = origin.y + Math.random() * 0.1;
      p.pos[i * 3 + 2] = origin.z + Math.sin(a) * rad;
      const spread = (1 + Math.random() * 2.2) * power;
      p.vel[i * 3] = Math.cos(a) * spread;
      p.vel[i * 3 + 1] = (4 + Math.random() * 3.5) * power;
      p.vel[i * 3 + 2] = Math.sin(a) * spread + 0.5;
      p.flip[i] = Math.random() * Math.PI * 2;
      p.yaw[i] = Math.random() * Math.PI * 2;
      p.flipSpeed[i] = (5 + Math.random() * 9) * (Math.random() < 0.5 ? -1 : 1);
      p.phase[i] = Math.random() * Math.PI * 2;
      p.freq[i] = 1.5 + Math.random() * 2.5;
      p.terminal[i] = 0.7 + Math.random() * 0.8;
      p.size[i] = 0.7 + Math.random() * 0.6;
      p.life[i] = 4 + Math.random() * 2.5;
    }
  }

  function update(dt: number, t: number) {
    const airX = Math.exp(-2.2 * dt);
    for (const p of pools) {
      let alive = false;
      for (let i = 0; i < p.n; i++) {
        if (p.life[i] <= 0) continue;
        alive = true;
        p.life[i] -= dt;
        const ix = i * 3;
        const grounded = p.pos[ix + 1] <= FLOOR;
        if (!grounded) {
          // in salita frena l'aria; in discesa si arriva presto alla velocità limite della carta
          let vy = p.vel[ix + 1] - GRAVITY * dt;
          vy = vy > 0 ? vy * Math.exp(-1.2 * dt) : Math.max(vy, -p.terminal[i]);
          p.vel[ix + 1] = vy;
          // oscillazione laterale tipica della carta che cade, più ampia quando scende piano
          const falling = vy < 0 ? 1 : 0.2;
          const sway = Math.sin(t * p.freq[i] + p.phase[i]) * 1.6 * falling;
          p.vel[ix] = p.vel[ix] * airX + Math.cos(p.yaw[i]) * sway * dt;
          p.vel[ix + 2] = p.vel[ix + 2] * airX + Math.sin(p.yaw[i]) * sway * dt;
          p.pos[ix] += p.vel[ix] * dt;
          p.pos[ix + 1] = Math.max(FLOOR, p.pos[ix + 1] + vy * dt);
          p.pos[ix + 2] += p.vel[ix + 2] * dt;
          p.flip[i] += p.flipSpeed[i] * dt;
          p.yaw[i] += 0.6 * dt * Math.sign(p.flipSpeed[i]);
          dummy.rotation.set(p.flip[i], p.yaw[i], Math.sin(t * p.freq[i] + p.phase[i]) * 0.5, 'YXZ');
        } else {
          dummy.rotation.set(-Math.PI / 2, 0, p.yaw[i]);
        }
        dummy.position.set(p.pos[ix], p.pos[ix + 1], p.pos[ix + 2]);
        dummy.scale.setScalar(p.size[i] * Math.min(1, p.life[i] * 2));
        if (p.life[i] <= 0) dummy.scale.setScalar(0);
        dummy.updateMatrix();
        p.mesh.setMatrixAt(i, dummy.matrix);
      }
      if (alive) p.mesh.instanceMatrix.needsUpdate = true;
    }
  }

  return { emit, update };
}
