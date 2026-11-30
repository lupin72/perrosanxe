import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { reforms } from '../data/reforms';

gsap.registerPlugin(SplitText);

/* ------------------------------------------------------------------ */
/* Constantes del modelo                                               */
/* ------------------------------------------------------------------ */

// cane_aperto.glb es cane_chiuso.glb con el grupo "Testa" subido 1.05 en Y.
const HEAD_LIFT = 1.05;
// Pivote de la cabeza: a la altura del collar, así gira y se inclina desde el cuello.
const NECK_Y = 1.4;
// Punto desde el que "salen" las reformas y los confeti.
const NECK_POINT = new THREE.Vector3(0, 1.5, 0.1);
// Segundos entre una reforma y la siguiente.
const STEP = 2.1;

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

type State = 'loading' | 'idle' | 'busy' | 'show';
let state: State = 'loading';

/* ------------------------------------------------------------------ */
/* DOM                                                                 */
/* ------------------------------------------------------------------ */

const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector(s) as T;
const canvas = $<HTMLCanvasElement>('#gl');
const stage = $('#stage');
const openBtn = $<HTMLButtonElement>('#open');
const openLabel = $('#open .label');
const skipBtn = $<HTMLButtonElement>('#skip');
const counter = $('#counter');
const counterNum = $('#counter-num');
const bar = $('#bar');
const thanks = $('#thanks');
const loader = $('#loader');
const loaderNum = $('#loader-num');
const loaderBox = $('.loader-num');
const bgtype = $('.bgtype');
const veil = $('#veil');

/* ------------------------------------------------------------------ */
/* Escena                                                              */
/* ------------------------------------------------------------------ */

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 0.9;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.4;

const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
camera.position.set(3.4, 2.6, 8.4);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enableZoom = false;
controls.enablePan = false;
controls.minPolarAngle = Math.PI * 0.3;
controls.maxPolarAngle = Math.PI * 0.53;
controls.rotateSpeed = 0.7;
controls.autoRotate = !reduceMotion;
controls.autoRotateSpeed = 0.9;
controls.target.set(0, 1.3, 0);

const key = new THREE.DirectionalLight(0xfff1e6, 2.1);
key.position.set(3, 6.5, 4.5);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = key.shadow.camera.bottom = -3;
key.shadow.camera.right = key.shadow.camera.top = 3;
key.shadow.radius = 6;
key.shadow.bias = -0.0005;
key.shadow.normalBias = 0.02;
scene.add(key);

const rim = new THREE.DirectionalLight(0xff3348, 1.8);
rim.position.set(-4, 3.5, -5);
scene.add(rim);

const fill = new THREE.DirectionalLight(0xa8b8ff, 0.5);
fill.position.set(-4, 2, 4);
scene.add(fill);

scene.add(new THREE.HemisphereLight(0xfff4ec, 0x1a1012, 0.5));

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(30, 30),
  new THREE.ShadowMaterial({ opacity: 0.45 }),
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Raíz del perro (entrada, squash & stretch) y pivote de la cabeza.
const dogRoot = new THREE.Group();
scene.add(dogRoot);
const headPivot = new THREE.Group();
headPivot.position.y = NECK_Y;
const dogMeshes: THREE.Object3D[] = [];

// Animado con GSAP; el bucle de render los aplica.
const head = { lift: 0, bob: 0, spin: 0, spinSpeed: 0 };
const framing = { ty: 1.3, zoom: 1 };
let baseDist = 9.5;

/* ------------------------------------------------------------------ */
/* Confeti (InstancedMesh)                                             */
/* ------------------------------------------------------------------ */

const CONF_N = reduceMotion ? 1 : 520;
const confetti = new THREE.InstancedMesh(
  new THREE.PlaneGeometry(0.055, 0.1),
  new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.55 }),
  CONF_N,
);
confetti.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
confetti.frustumCulled = false;
confetti.castShadow = true;
scene.add(confetti);

const cPos = new Float32Array(CONF_N * 3);
const cVel = new Float32Array(CONF_N * 3);
const cRot = new Float32Array(CONF_N * 3);
const cSpin = new Float32Array(CONF_N * 3);
const cLife = new Float32Array(CONF_N);
const palette = [0xe0102f, 0xbe0923, 0xf4f1ef, 0xf4f1ef, 0x18161b, 0xff5a6e].map((c) => new THREE.Color(c));
for (let i = 0; i < CONF_N; i++) confetti.setColorAt(i, palette[i % palette.length]);
let cNext = 0;
const dummy = new THREE.Object3D();
const emitOrigin = new THREE.Vector3();

function emit(count: number, power = 1) {
  if (reduceMotion) return;
  dogRoot.localToWorld(emitOrigin.copy(NECK_POINT));
  for (let n = 0; n < count; n++) {
    const i = cNext;
    cNext = (cNext + 1) % CONF_N;
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * 0.25;
    cPos[i * 3] = emitOrigin.x + Math.cos(a) * r;
    cPos[i * 3 + 1] = emitOrigin.y + Math.random() * 0.1;
    cPos[i * 3 + 2] = emitOrigin.z + Math.sin(a) * r;
    const spread = 1.2 + Math.random() * 1.8 * power;
    cVel[i * 3] = Math.cos(a) * spread;
    cVel[i * 3 + 1] = (3.5 + Math.random() * 3) * power;
    cVel[i * 3 + 2] = Math.sin(a) * spread + 0.4;
    for (let k = 0; k < 3; k++) {
      cRot[i * 3 + k] = Math.random() * Math.PI * 2;
      cSpin[i * 3 + k] = (Math.random() - 0.5) * 14;
    }
    cLife[i] = 2.8 + Math.random() * 1.6;
  }
}

function updateConfetti(dt: number, t: number) {
  if (reduceMotion) return;
  const drag = Math.exp(-1.6 * dt);
  for (let i = 0; i < CONF_N; i++) {
    const life = cLife[i];
    if (life <= 0) {
      dummy.scale.setScalar(0);
    } else {
      cLife[i] = life - dt;
      const ix = i * 3;
      const onGround = cPos[ix + 1] <= 0.012;
      if (!onGround) {
        cVel[ix] = cVel[ix] * drag + Math.sin(t * 3 + i) * 1.2 * dt;
        cVel[ix + 1] = cVel[ix + 1] * drag - 7.5 * dt;
        cVel[ix + 2] = cVel[ix + 2] * drag + Math.cos(t * 2.6 + i) * 1.2 * dt;
        cPos[ix] += cVel[ix] * dt;
        cPos[ix + 1] = Math.max(0.012, cPos[ix + 1] + cVel[ix + 1] * dt);
        cPos[ix + 2] += cVel[ix + 2] * dt;
        cRot[ix] += cSpin[ix] * dt;
        cRot[ix + 1] += cSpin[ix + 1] * dt;
        cRot[ix + 2] += cSpin[ix + 2] * dt;
        dummy.rotation.set(cRot[ix], cRot[ix + 1], cRot[ix + 2]);
      } else {
        dummy.rotation.set(-Math.PI / 2, 0, cRot[ix + 2]);
      }
      dummy.position.set(cPos[ix], cPos[ix + 1], cPos[ix + 2]);
      dummy.scale.setScalar(Math.min(1, cLife[i] * 1.5));
    }
    dummy.updateMatrix();
    confetti.setMatrixAt(i, dummy.matrix);
  }
  confetti.instanceMatrix.needsUpdate = true;
}

/* ------------------------------------------------------------------ */
/* Bucle                                                               */
/* ------------------------------------------------------------------ */

const pointer = new THREE.Vector2();
const look = new THREE.Vector2();
const clock = new THREE.Clock();
const offset = new THREE.Vector3();
const neckScreen = { x: innerWidth / 2, y: innerHeight / 2 };
const tmp = new THREE.Vector3();

function applyFraming() {
  offset.copy(camera.position).sub(controls.target).setLength(baseDist * framing.zoom);
  controls.target.set(0, framing.ty, 0);
  camera.position.copy(controls.target).add(offset);
}

function resize() {
  const w = innerWidth;
  const h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  // En vertical el perro necesita más distancia para caber de ancho.
  baseDist = camera.aspect < 1 ? 9.5 / Math.max(camera.aspect, 0.5) ** 0.85 : 9.5;
}
addEventListener('resize', resize);
resize();

renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  applyFraming();
  controls.update(dt);

  // La cabeza mira el puntero cuando está en reposo.
  const follow = state === 'idle' ? 1 : 0;
  look.x += (pointer.x * 0.4 * follow - look.x) * Math.min(1, dt * 4);
  look.y += (-pointer.y * 0.18 * follow - look.y) * Math.min(1, dt * 4);
  head.spin += head.spinSpeed * dt;
  headPivot.rotation.y = head.spin + look.x;
  headPivot.rotation.x = look.y;
  headPivot.position.y = NECK_Y + head.lift + Math.sin(t * 2.4) * 0.05 * head.bob;

  // Respiración
  if (state !== 'busy') dogRoot.scale.y = 1 + Math.sin(t * 2) * 0.006;

  updateConfetti(dt, t);

  dogRoot.localToWorld(tmp.copy(NECK_POINT)).project(camera);
  neckScreen.x = (tmp.x * 0.5 + 0.5) * innerWidth;
  neckScreen.y = (-tmp.y * 0.5 + 0.5) * innerHeight;

  renderer.render(scene, camera);
});

/* ------------------------------------------------------------------ */
/* Interacción                                                         */
/* ------------------------------------------------------------------ */

const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
function hitsDog(x: number, y: number) {
  ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  return raycaster.intersectObjects(dogMeshes, false).length > 0;
}

let down: { x: number; y: number; t: number } | null = null;
canvas.addEventListener('pointerdown', (e) => {
  down = { x: e.clientX, y: e.clientY, t: performance.now() };
});
canvas.addEventListener('pointerup', (e) => {
  if (!down) return;
  const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
  const quick = performance.now() - down.t < 400;
  down = null;
  if (moved < 6 && quick && state === 'idle' && hitsDog(e.clientX, e.clientY)) open();
});
addEventListener('pointermove', (e) => {
  pointer.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  if (state === 'idle' && !down && e.pointerType === 'mouse') {
    canvas.style.cursor = hitsDog(e.clientX, e.clientY) ? 'pointer' : '';
  }
});
openBtn.addEventListener('click', () => state === 'idle' && open());
skipBtn.addEventListener('click', () => state === 'show' && skip());
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state === 'show') skip();
});

/* ------------------------------------------------------------------ */
/* Reformas                                                            */
/* ------------------------------------------------------------------ */

let showTl: gsap.core.Timeline | null = null;
// Cada título vive en su propia timeline; se construye justo cuando le toca.
const live = new Set<{ tl: gsap.core.Timeline; split?: SplitText; el: HTMLElement }>();

function makeReform(title: string, year: number, i: number) {
  const el = document.createElement('div');
  el.className = `reform v${i % 4}`;
  const meta = document.createElement('p');
  meta.className = 'reform-meta';
  meta.append(`N.º ${String(i + 1).padStart(2, '0')}`);
  const dot = document.createElement('span');
  dot.textContent = '●';
  meta.append(dot, String(year));
  const h = document.createElement('h2');
  h.className = 'reform-title';
  h.textContent = title;
  h.style.setProperty('--len', String(Math.min(title.length, 26)));
  el.append(meta, h);
  stage.append(el);
  return { el, meta, h };
}

// Solo transform y opacity: nada de blur, peso o tracking animados,
// que obligan al navegador a recalcular y repintar textos enormes en cada frame.
const IN = 1.0; // entrada
const OUT = STEP - 0.5; // empieza la salida; entre medias el título se lee quieto

function playReform(i: number) {
  const { title, year } = reforms[i];
  const { el, meta, h } = makeReform(title, year, i);
  const entry: { tl: gsap.core.Timeline; split?: SplitText; el: HTMLElement } = { tl: gsap.timeline(), el };
  const tl = gsap.timeline({
    defaults: { force3D: true },
    onComplete: () => {
      entry.split?.revert();
      el.remove();
      live.delete(entry);
    },
  });
  entry.tl = tl;
  live.add(entry);

  tl.set(el, { visibility: 'visible' }, 0);
  // Deriva lenta durante todo el título: da vida sin estorbar la lectura.
  tl.fromTo(el, { yPercent: 2 }, { yPercent: -2, duration: STEP, ease: 'none' }, 0);
  tl.from(meta, { yPercent: 100, opacity: 0, duration: 0.8, ease: 'expo.out' }, 0.1);
  tl.to(meta, { opacity: 0, duration: 0.3, ease: 'power1.in' }, OUT);

  if (reduceMotion) {
    tl.from(h, { opacity: 0, duration: 0.4 }, 0).to(h, { opacity: 0, duration: 0.35 }, OUT);
    return;
  }

  const split = new SplitText(h, { type: 'lines,words,chars', mask: 'lines', linesClass: 'line' });
  entry.split = split;
  const chars = split.chars;
  const n = chars.length;
  // El stagger total no pasa de ~0.45 s, sea cual sea la longitud del título.
  const each = Math.min(0.028, 0.45 / n);

  switch (i % 4) {
    case 0: // sube desde la máscara
      tl.from(chars, { yPercent: 115, rotate: 6, duration: IN, ease: 'expo.out', stagger: each }, 0);
      tl.to(chars, { yPercent: -115, rotate: -3, duration: 0.45, ease: 'power3.in', stagger: each * 0.35 }, OUT);
      break;
    case 1: // serif que florece desde el centro
      gsap.set(split.lines, { overflow: 'visible' });
      tl.from(
        chars,
        { opacity: 0, scale: 0.4, yPercent: 35, duration: IN + 0.1, ease: 'expo.out', stagger: { each: each * 1.2, from: 'center' } },
        0,
      );
      tl.to(chars, { opacity: 0, yPercent: -40, duration: 0.4, ease: 'power2.in', stagger: { each: each * 0.4, from: 'edges' } }, OUT);
      break;
    case 2: // crece desde la línea base
      gsap.set(split.lines, { overflow: 'visible' });
      tl.from(chars, { scaleY: 0, opacity: 0, transformOrigin: '50% 100%', duration: IN, ease: 'expo.out', stagger: each }, 0);
      tl.to(
        chars,
        { scaleY: 0, transformOrigin: '50% 0%', duration: 0.4, ease: 'power3.in', stagger: { each: each * 0.35, from: 'end' } },
        OUT,
      );
      break;
    case 3: // sale disparada de la cabeza
      gsap.set(split.lines, { overflow: 'visible' });
      tl.fromTo(
        h,
        { x: () => neckScreen.x - innerWidth / 2, y: () => neckScreen.y - innerHeight / 2, scale: 0.3, opacity: 0, rotate: -6 },
        { x: 0, y: 0, scale: 1, opacity: 1, rotate: 0, duration: IN + 0.1, ease: 'expo.out', immediateRender: false },
        0,
      );
      tl.from(chars, { rotationX: -90, transformPerspective: 800, duration: IN, ease: 'expo.out', stagger: each * 0.8 }, 0.05);
      tl.to(h, { scale: 1.35, opacity: 0, duration: 0.45, ease: 'power2.in' }, OUT);
      break;
  }
}

function buildShow() {
  const total = reforms.length;
  const tl = gsap.timeline({ onComplete: close });
  gsap.set(bar, { scaleX: 0 });
  tl.to(bar, { scaleX: 1, duration: total * STEP, ease: 'none' }, 0);
  reforms.forEach((_, i) => {
    tl.call(
      () => {
        counterNum.textContent = String(i + 1).padStart(2, '0');
        playReform(i);
        emit(16, 0.8);
      },
      [],
      i * STEP,
    );
  });
  return tl;
}

function clearShow() {
  showTl?.kill();
  showTl = null;
  live.forEach(({ tl, split, el }) => {
    tl.kill();
    split?.revert();
    el.remove();
  });
  live.clear();
}

/* ------------------------------------------------------------------ */
/* Secuencias                                                          */
/* ------------------------------------------------------------------ */

let thanksSplit: { t1: SplitText; t2: SplitText } | null = null;

function open() {
  state = 'busy';
  controls.autoRotate = false;
  canvas.style.cursor = '';
  const tl = gsap.timeline({
    onComplete: () => {
      state = 'show';
      showTl = buildShow();
    },
  });

  // Esconder lo anterior
  tl.to(openBtn, { autoAlpha: 0, y: 20, duration: 0.4, ease: 'power2.in' }, 0);
  if (thanksSplit) {
    const { t1, t2 } = thanksSplit;
    tl.to([...t1.chars, ...t2.chars], { yPercent: -110, opacity: 0, duration: 0.4, ease: 'power2.in', stagger: 0.015 }, 0);
    tl.set(thanks, { visibility: 'hidden' });
  }

  // Encuadre: la cámara se aleja y sube para que quepa la cabeza abierta
  tl.to(framing, { ty: 1.85, zoom: 1.28, duration: 1.4, ease: 'power3.inOut' }, 0.1);
  tl.to(bgtype, { opacity: 0.25, scale: 1.08, duration: 1.4, ease: 'power3.inOut' }, 0.1);

  // Anticipación (squash) y pop
  tl.to(dogRoot.scale, { x: 1.05, y: 0.9, z: 1.05, duration: 0.28, ease: 'power2.in' }, 0.25);
  tl.addLabel('pop', 0.53);
  tl.to(dogRoot.scale, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'elastic.out(1.1, 0.35)' }, 'pop');
  tl.to(head, { lift: HEAD_LIFT, duration: 1, ease: 'back.out(2.4)' }, 'pop');
  tl.fromTo(headPivot.rotation, { z: 0 }, { z: 0.22, duration: 0.25, ease: 'power2.out', yoyo: true, repeat: 1 }, 'pop');
  tl.call(() => emit(170, 1.25), [], 'pop');
  tl.to(head, { bob: 1, spinSpeed: reduceMotion ? 0 : 0.9, duration: 1.2, ease: 'power2.inOut' }, 'pop+=0.4');
  tl.to(renderer, { toneMappingExposure: 0.5, duration: 1, ease: 'power2.inOut' }, 'pop+=0.2');

  tl.to(veil, { opacity: 1, duration: 1, ease: 'power2.inOut' }, 'pop+=0.5');

  // HUD
  tl.to(counter, { opacity: 1, duration: 0.5 }, 'pop+=0.4');
  tl.set(skipBtn, { visibility: 'visible' }, 'pop+=0.4');
  tl.to(skipBtn, { opacity: 1, duration: 0.5 }, 'pop+=0.4');
}

function skip() {
  if (!showTl) return;
  gsap.to(stage, {
    opacity: 0,
    duration: 0.3,
    onComplete: () => {
      clearShow();
      gsap.set(stage, { opacity: 1 });
      close();
    },
  });
  showTl.pause();
  live.forEach(({ tl }) => tl.pause());
}

function close() {
  if (state !== 'show') return;
  state = 'busy';
  clearShow();
  const tl = gsap.timeline({
    onComplete: () => {
      state = 'idle';
      controls.autoRotate = !reduceMotion;
    },
  });

  tl.to([counter, skipBtn], { opacity: 0, duration: 0.4 }, 0);
  tl.to(veil, { opacity: 0, duration: 0.8, ease: 'power2.inOut' }, 0);
  tl.set(skipBtn, { visibility: 'hidden' });

  // La cabeza deja de girar y vuelve de frente
  const fullTurn = Math.PI * 2;
  const target = Math.ceil(head.spin / fullTurn + 0.25) * fullTurn;
  tl.to(head, { spinSpeed: 0, bob: 0, duration: 0.3 }, 0);
  tl.to(head, { spin: target, duration: 1.1, ease: 'power3.inOut' }, 0);

  // Se cierra con rebote
  tl.addLabel('drop', 1.05);
  tl.to(head, { lift: 0, duration: 0.55, ease: 'power3.in' }, 'drop');
  tl.addLabel('land', 'drop+=0.55');
  tl.to(dogRoot.scale, { x: 1.06, y: 0.88, z: 1.06, duration: 0.12, ease: 'power2.out' }, 'land');
  tl.to(dogRoot.scale, { x: 1, y: 1, z: 1, duration: 1, ease: 'elastic.out(1.2, 0.3)' }, 'land+=0.12');
  tl.call(() => emit(220, 1.4), [], 'land');
  tl.to(renderer, { toneMappingExposure: 0.9, duration: 0.8, ease: 'power2.out' }, 'land');
  tl.call(() => { head.spin = 0; }, [], 'land+=0.2');

  // Encuadre final: el perro baja para dejar sitio al titular
  tl.to(framing, { ty: 2.25, zoom: 1.22, duration: 1.6, ease: 'power3.inOut' }, 0.2);
  tl.to(bgtype, { opacity: 1, scale: 1, duration: 1.6, ease: 'power3.inOut' }, 0.2);

  // Gracias, perro.
  tl.add(showThanks(), 'land+=0.15');

  tl.call(() => { openLabel.textContent = 'Ábrela otra vez'; });
  tl.fromTo(openBtn, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out' });
}

function showThanks() {
  thanksSplit?.t1.revert();
  thanksSplit?.t2.revert();
  const t1 = new SplitText('#thanks .t1', { type: 'chars', mask: 'chars' });
  const t2 = new SplitText('#thanks .t2', { type: 'chars' });
  thanksSplit = { t1, t2 };
  const tl = gsap.timeline();
  tl.set(thanks, { visibility: 'visible' });
  if (reduceMotion) {
    tl.from(thanks, { opacity: 0, duration: 0.6 });
    return tl;
  }
  tl.from(t1.chars, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.04 }, 0);
  tl.from(
    t2.chars,
    {
      yPercent: -90,
      rotate: () => gsap.utils.random(-18, 18),
      opacity: 0,
      duration: 1.3,
      ease: 'expo.out',
      stagger: 0.06,
    },
    0.25,
  );
  return tl;
}

/* ------------------------------------------------------------------ */
/* Carga e intro                                                       */
/* ------------------------------------------------------------------ */

const progress = { v: 0 };
function setProgress(p: number) {
  gsap.to(progress, {
    v: p,
    duration: 0.4,
    overwrite: true,
    onUpdate: () => { loaderNum.textContent = String(Math.round(progress.v)); },
  });
}

async function boot() {
  const modelUrl = document.body.dataset.model!;
  const fonts = Promise.all([
    document.fonts.load('800 1em "Bricolage Grotesque Variable"'),
    document.fonts.load('200 1em "Bricolage Grotesque Variable"'),
    document.fonts.load('italic 1em "Instrument Serif"'),
  ]);
  const gltf = await new GLTFLoader().loadAsync(modelUrl, (e) => {
    if (e.total) setProgress((e.loaded / e.total) * 100);
  });
  await fonts;
  setProgress(100);

  const model = gltf.scene;
  const testa = model.getObjectByName('Testa');
  if (!testa?.parent) throw new Error('El modelo no tiene el grupo "Testa"');
  testa.parent.add(headPivot);
  headPivot.add(testa);
  testa.position.y = -NECK_Y;

  model.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      const mesh = o as THREE.Mesh;
      smooth(mesh);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      dogMeshes.push(mesh);
    }
  });
  dogRoot.add(model);

  intro();
}

// Il GLB non ha normali: GLTFLoader allora usa flat shading e si vedono i poligoni.
// Saldiamo i vertici duplicati sulle cuciture e calcoliamo normali lisce.
// Le primitive minuscole (es. il box del badge) restano a spigoli vivi.
function smooth(mesh: THREE.Mesh) {
  if (mesh.geometry.attributes.normal || mesh.geometry.attributes.position.count < 64) return;
  const geo = mergeVertices(mesh.geometry, 1e-4);
  geo.computeVertexNormals();
  mesh.geometry.dispose();
  mesh.geometry = geo;
  const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
  mat.flatShading = false;
  // Riflessi troppo nitidi mostrano i riquadri dell'ambiente: un filo di rugosità li ammorbidisce.
  mat.roughness = Math.max(mat.roughness, 0.28);
  mesh.material = mat;
}

function intro() {
  dogRoot.scale.setScalar(0.001);
  dogRoot.rotation.y = -Math.PI * 1.5;
  gsap.set(bgtype.children, { yPercent: 100, opacity: 0 });

  const tl = gsap.timeline({
    delay: 0.35,
    onComplete: () => {
      state = 'idle';
      loader.remove();
    },
  });
  tl.to(loaderBox, { yPercent: -60, opacity: 0, duration: 0.5, ease: 'expo.in' }, 0);
  tl.to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut' }, 0.3);
  tl.to(bgtype.children, { yPercent: 0, opacity: 1, duration: 1.4, ease: 'expo.out', stagger: 0.12 }, 0.9);
  tl.to(dogRoot.scale, { x: 1, y: 1, z: 1, duration: 1.6, ease: 'elastic.out(1, 0.45)' }, 0.95);
  tl.to(dogRoot.rotation, { y: 0, duration: 1.8, ease: 'expo.out' }, 0.95);
  tl.call(() => emit(90, 0.9), [], 1.1);
  tl.fromTo(openBtn, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'expo.out' }, 1.7);
}

gsap.set(loader, { clipPath: 'inset(0 0 0% 0)' });
boot().catch((err) => {
  console.error(err);
  loaderNum.parentElement!.textContent = 'No se pudo cargar el perro.';
});
