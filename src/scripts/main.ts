import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { reforms } from '../data/reforms';
import { createConfetti } from './confetti';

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
// Escaleta de cada reforma (ver SPEC.md · Tiempos). Un título nunca se mueve mientras
// el anterior sigue en pantalla, y entre la entrada y la salida está completamente quieto.
const IN_D = 0.8; // duración de la entrada de cada palabra
const IN_STAGGER = 0.3; // máximo desfase total entre la primera y la última palabra
const IN_END = IN_D + IN_STAGGER; // 1.1 s: todas las palabras ya están en su sitio
const HOLD = 1.0; // título quieto y legible
const OUT_AT = IN_END + HOLD; // 2.1 s: empieza la salida
const OUT_D = 0.35; // + stagger de salida → ha salido hacia 2.5 s; la siguiente entra solo entonces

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
const yearEl = $('#year');
const yearSpan = $('#year span');
const segments = [...document.querySelectorAll<HTMLButtonElement>('#timeline .yr')].map((btn) => ({
  btn,
  fill: btn.querySelector<HTMLElement>('.yr-fill')!,
  first: Number(btn.dataset.first),
  count: Number(btn.dataset.count),
}));
const indexBtn = $<HTMLButtonElement>('#index-btn');
const indexDlg = $<HTMLDialogElement>('#index');
const thanks = $('#thanks');
const loader = $('#loader');
const loaderNum = $('#loader-num');
const loaderBox = $('.loader-num');
const bgtype = $('.bgtype');
const veil = $('#veil');
const marquee = $('#marquee');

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

// Contraluz neutra: en rojo dejaba manchas rosas (reflejo especular) en mejillas, orejas y patas.
const rim = new THREE.DirectionalLight(0xfff4ee, 1.1);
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
// Perro vivo (SPEC · Release v2): cola, orejas e inclinación de cabeza. Pivotes creados en boot().
let tailPivot: THREE.Object3D | null = null;
let ears: { pivot: THREE.Object3D; side: number }[] = [];
let hovering = false;
let hover = 0; // 0..1 suavizado
let pet = 0; // ilusión puntual (caricia), decae sola
let wagPhase = 0;
const framing = { ty: 1.3, zoom: 1 };
let baseDist = 9.5;

/* ------------------------------------------------------------------ */
/* Confeti                                                             */
/* ------------------------------------------------------------------ */

const confetti = createConfetti(scene, [0xe30613, 0xe30613, 0xbe0923, 0xf4f1ef, 0xf4f1ef, 0x18161b]);
const emitOrigin = new THREE.Vector3();
function emit(count: number, power = 1) {
  if (reduceMotion) return;
  confetti.emit(dogRoot.localToWorld(emitOrigin.copy(NECK_POINT)), count, power);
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

  // Cola, orejas e inclinación: tranquilo en reposo, contento con el puntero encima o al acariciarlo.
  hover += ((state === 'idle' && hovering ? 1 : 0) - hover) * Math.min(1, dt * 5);
  pet = Math.max(0, pet - dt * 0.5);
  const joy = reduceMotion ? 0 : Math.min(1, Math.max(hover, pet, state === 'show' ? 0.5 : 0));
  wagPhase += dt * (4 + 13 * joy);
  if (tailPivot) tailPivot.rotation.y = Math.sin(wagPhase) * (reduceMotion ? 0 : 0.1 + 0.4 * joy);
  for (const { pivot, side } of ears) pivot.rotation.z = side * (0.2 * hover + Math.sin(wagPhase * 0.5) * 0.05 * joy);
  if (state === 'idle') headPivot.rotation.z = hover * 0.16;
  headPivot.position.y = NECK_Y + head.lift + Math.sin(t * 2.4) * 0.05 * head.bob;

  // Respiración
  if (state !== 'busy') dogRoot.scale.y = 1 + Math.sin(t * 2) * 0.006;

  if (!reduceMotion) confetti.update(dt, t);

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
    hovering = hitsDog(e.clientX, e.clientY);
    canvas.style.cursor = hovering ? 'pointer' : '';
  } else if (e.pointerType === 'mouse') hovering = false;
});
openBtn.addEventListener('click', () => state === 'idle' && open());
skipBtn.addEventListener('click', () => state === 'show' && skip());

// Navegación del show: rueda, swipe vertical, flechas y la línea de años.
const NEXT_KEYS = new Set(['ArrowRight', 'ArrowDown', 'PageDown']);
const PREV_KEYS = new Set(['ArrowLeft', 'ArrowUp', 'PageUp']);
addEventListener('keydown', (e) => {
  if (state !== 'show') return;
  if (e.key === 'Escape') skip();
  else if (NEXT_KEYS.has(e.key)) step(1);
  else if (PREV_KEYS.has(e.key)) step(-1);
  else return;
  e.preventDefault();
});
// Un gesto de trackpad dispara decenas de eventos: uno solo cuenta, luego hay que soltar un momento.
let wheelLock = 0;
addEventListener(
  'wheel',
  (e) => {
    if (state !== 'show' || Math.abs(e.deltaY) < 12) return;
    const now = performance.now();
    if (now > wheelLock) step(Math.sign(e.deltaY));
    wheelLock = now + 450;
  },
  { passive: true },
);
let touch: { x: number; y: number } | null = null;
addEventListener('touchstart', (e) => { touch = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
addEventListener('touchend', (e) => {
  if (!touch || state !== 'show') return;
  const dx = e.changedTouches[0].clientX - touch.x;
  const dy = e.changedTouches[0].clientY - touch.y;
  touch = null;
  if (Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx) * 1.3) step(dy < 0 ? 1 : -1);
});
segments.forEach(({ btn, first }) => btn.addEventListener('click', () => goTo(first)));

// Índice final con las fuentes
indexBtn.addEventListener('click', () => {
  if (state !== 'idle') return;
  indexDlg.showModal();
  indexDlg.scrollTop = 0;
  if (!reduceMotion) {
    gsap.fromTo(indexDlg, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out' });
    gsap.fromTo(
      indexDlg.querySelectorAll('.ix-head > *, .ix-year'),
      { yPercent: 40, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.04, clearProps: 'transform,opacity' },
    );
  }
});
$('#index-close').addEventListener('click', () => indexDlg.close());

/* ------------------------------------------------------------------ */
/* Reformas                                                            */
/* ------------------------------------------------------------------ */

type Entry = { i: number; tl: gsap.core.Timeline; split?: SplitText; el: HTMLElement; leave?: boolean };
const live = new Set<Entry>();
const total = reforms.length;
let cur = -1; // reforma en pantalla
let curEntry: Entry | null = null;
let ready: Entry | null = null; // la siguiente, ya montada y en pausa
let pending: number | null = null; // destino pedido por quien mira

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

// Se prepara con antelación (DOM + SplitText + timeline en pausa) mientras el título anterior
// está quieto: así el frame en que arranca la animación no tiene que medir ni maquetar nada.
// Solo transform y opacity, y se anima por palabras (pocas capas), nunca letra a letra.
function prepareReform(i: number): Entry {
  const { title, year } = reforms[i];
  const { el, meta, h } = makeReform(title, year, i);
  const tl = gsap.timeline({
    paused: true,
    defaults: { force3D: true },
    onComplete: () => {
      discard(entry);
      if (entry === curEntry) {
        curEntry = null;
        advance();
      }
    },
  });
  const entry: Entry = { i, tl, el };
  live.add(entry);
  // Navegación pedida durante la entrada: espera a que el título llegue y entonces sale.
  tl.call(() => { if (entry.leave) leave(entry); }, [], IN_END);
  // La siguiente se monta cuando esta ya está quieta, nunca durante una animación de texto.
  tl.call(() => { if (!entry.leave) ensureReady(pending ?? i + 1); }, [], IN_END + 0.1);

  tl.set(el, { visibility: 'visible' }, 0);
  tl.from(meta, { yPercent: 100, opacity: 0, duration: IN_D, ease: 'expo.out' }, 0.05);
  tl.to(meta, { opacity: 0, duration: OUT_D, ease: 'power1.in' }, OUT_AT);

  if (reduceMotion) {
    tl.from(h, { opacity: 0, duration: 0.4 }, 0).to(h, { opacity: 0, duration: OUT_D }, OUT_AT);
    return entry;
  }

  const split = new SplitText(h, { type: 'lines,words', mask: 'lines', linesClass: 'line', wordsClass: 'word' });
  entry.split = split;
  const dir = i % 4 === 1 ? -1 : 1; // la serif entra desde arriba, las demás desde abajo
  // Por líneas: si las palabras de dos líneas se mueven a la vez, la de abajo choca con la de arriba.
  // Entrada en orden de lectura; cada línea arranca cuando la anterior casi ha llegado (expo.out).
  // Salida: primero la línea del lado hacia el que se sale, para que ninguna empuje a la otra.
  const lines = (split.lines as HTMLElement[]).map((l) => [...l.querySelectorAll<HTMLElement>('.word')]).filter((w) => w.length);
  const n = lines.length;
  const lineGap = n > 1 ? Math.min(0.16, (IN_STAGGER - 0.06) / (n - 1)) : 0;
  const outGap = n > 1 ? 0.05 / (n - 1) : 0;
  lines.forEach((words, l) => {
    const each = words.length > 1 ? Math.min(0.03, 0.06 / (words.length - 1)) : 0;
    const outOrder = dir === 1 ? l : n - 1 - l;
    tl.from(words, { yPercent: 110 * dir, duration: IN_D, ease: 'expo.out', stagger: each }, l * lineGap);
    tl.to(words, { yPercent: -110 * dir, duration: OUT_D, ease: 'power3.in' }, OUT_AT + outOrder * outGap);
  });
  return entry;
}

function discard(e: Entry) {
  e.tl.kill();
  e.split?.revert();
  e.el.remove();
  live.delete(e);
}

function ensureReady(i: number) {
  if (i >= total || ready?.i === i) return;
  if (ready) discard(ready);
  ready = prepareReform(i);
}

// Cuando un título ha salido del todo entra el siguiente (o el pedido): nunca dos en movimiento.
function advance() {
  const target = pending ?? cur + 1;
  pending = null;
  if (target >= total) return close();
  if (ready?.i === target) return start(ready);
  // No estaba montada: se monta ahora y arranca en el frame siguiente.
  ensureReady(target);
  const e = ready!;
  requestAnimationFrame(() => { if (state === 'show' && ready === e) start(e); });
}

function start(e: Entry) {
  ready = null;
  cur = e.i;
  curEntry = e;
  if (pending === cur) pending = null;
  else if (pending !== null) e.leave = true;
  counterNum.textContent = String(cur + 1).padStart(2, '0');
  segments.forEach(({ btn, fill, first, count }) => {
    const p = Math.min(1, Math.max(0, (cur + 1 - first) / count));
    btn.classList.toggle('on', cur >= first && cur < first + count);
    gsap.to(fill, { scaleX: p, duration: 0.6, ease: 'power2.out', overwrite: true });
  });
  showYear(reforms[cur].year);
  e.tl.play();
  emit(16, 0.8);
}

// Ir a una reforma (o a `total` = final). Respeta la escaleta: si el título actual está entrando,
// sale en cuanto llega; si está quieto, sale ya; si ya está saliendo, basta con cambiar el destino.
function goTo(target: number) {
  if (state !== 'show') return;
  target = Math.max(0, Math.min(total, target));
  if (target === (pending ?? cur)) return;
  pending = target;
  const e = curEntry;
  if (!e) return;
  const t = e.tl.time();
  if (t < IN_END) e.leave = true;
  else if (t < OUT_AT) leave(e);
}

// El título está quieto: se monta el destino ahora y la salida empieza en el frame siguiente,
// así el frame que arranca una animación no tiene que maquetar nada.
function leave(e: Entry) {
  e.leave = true;
  if (pending !== null) ensureReady(pending);
  requestAnimationFrame(() => { if (e === curEntry && e.tl.time() < OUT_AT) e.tl.time(OUT_AT); });
}
const step = (d: number) => goTo((pending ?? cur) + d);

let shownYear = 0;
function showYear(y: number) {
  if (y === shownYear) return;
  const dir = y > shownYear ? 1 : -1;
  const first = shownYear === 0;
  shownYear = y;
  gsap.killTweensOf(yearSpan);
  const tl = gsap.timeline();
  if (!first) tl.to(yearSpan, { yPercent: -100 * dir, opacity: 0, duration: 0.35, ease: 'power3.in' });
  tl.call(() => { yearSpan.textContent = String(y); });
  tl.fromTo(yearSpan, { yPercent: 100 * dir, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, ease: 'expo.out' });
}

function startShow() {
  state = 'show';
  // solo en dev: ?from=N empieza el show en la reforma N (para revisar un título concreto)
  const from = import.meta.env.DEV ? Number(new URLSearchParams(location.search).get('from')) || 0 : 0;
  pending = from;
  ensureReady(from);
  requestAnimationFrame(advance);
}

function clearShow() {
  live.forEach(discard);
  cur = -1;
  curEntry = ready = null;
  pending = null;
  shownYear = 0;
  gsap.killTweensOf(yearSpan);
  gsap.set(fillsOf(), { scaleX: 0 });
}
const fillsOf = () => segments.map((s) => s.fill);

/* ------------------------------------------------------------------ */
/* Secuencias                                                          */
/* ------------------------------------------------------------------ */

let thanksSplit: { t1: SplitText; t2: SplitText } | null = null;

function open() {
  state = 'busy';
  controls.autoRotate = false;
  canvas.style.cursor = '';
  const tl = gsap.timeline({
    onComplete: startShow,
  });
  pet = 1;
  hovering = false;

  // Esconder lo anterior
  tl.to(openBtn, { autoAlpha: 0, y: 20, duration: 0.4, ease: 'power2.in' }, 0);
  tl.to(indexBtn, { autoAlpha: 0, duration: 0.3 }, 0);
  if (thanksSplit) {
    const { t1, t2 } = thanksSplit;
    tl.to([...t1.chars, ...t2.chars], { yPercent: -110, opacity: 0, duration: 0.4, ease: 'power2.in', stagger: 0.015 }, 0);
    tl.set(thanks, { visibility: 'hidden' });
  }

  // Encuadre: la cámara se aleja y sube para que quepa la cabeza abierta
  tl.to(framing, { ty: 1.85, zoom: 1.28, duration: 1.4, ease: 'power3.inOut' }, 0.1);
  // Durante el show el fondo es el año en curso, no «Perro Sanxe»
  tl.to(bgtype, { opacity: 0, duration: 1.2, ease: 'power3.inOut' }, 0.1);
  tl.set(yearEl, { autoAlpha: 1 }, 0.1);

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
  tl.to(counter, { autoAlpha: 1, duration: 0.5 }, 'pop+=0.4');
  tl.call(() => marquee.classList.add('on'), [], 'pop+=0.4');
  tl.to(marquee, { autoAlpha: 1, duration: 0.6 }, 'pop+=0.4');
  tl.set(skipBtn, { visibility: 'visible' }, 'pop+=0.4');
  tl.to(skipBtn, { opacity: 1, duration: 0.5 }, 'pop+=0.4');
}

let skipping = false;
function skip() {
  if (skipping) return;
  skipping = true;
  gsap.to(stage, {
    opacity: 0,
    duration: 0.3,
    onComplete: () => {
      clearShow();
      gsap.set(stage, { opacity: 1 });
      skipping = false;
      close();
    },
  });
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

  tl.to(counter, { autoAlpha: 0, duration: 0.4 }, 0);
  tl.to(skipBtn, { opacity: 0, duration: 0.4 }, 0);
  tl.to(yearEl, { autoAlpha: 0, duration: 0.6 }, 0);
  tl.to(marquee, { autoAlpha: 0, duration: 0.4, onComplete: () => marquee.classList.remove('on') }, 0);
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
  tl.to(bgtype, { opacity: 1, duration: 1.6, ease: 'power3.inOut' }, 0.2);

  // Gracias, perro.
  tl.add(showThanks(), 'land+=0.15');

  tl.call(() => { openLabel.textContent = 'Acarícialo otra vez'; });
  tl.fromTo(openBtn, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out' });
  tl.fromTo(indexBtn, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out' }, '<0.1');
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
      if (RED_PARTS.has(mesh.name)) {
        mesh.material = (mesh.material as THREE.MeshStandardMaterial).clone();
        (mesh.material as THREE.MeshStandardMaterial).color.set(PSOE_RED);
      }
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      dogMeshes.push(mesh);
    }
  });
  dogRoot.add(model);

  // Pivotes (la geometría del GLB está en coordenadas de mundo, con nodos en el origen):
  // la cola gira donde sale del cuerpo, las orejas colgantes desde arriba.
  const tail = model.getObjectByName('tail');
  if (tail) tailPivot = pivotAt(tail, 0.49, 0.49, -0.3);
  ears = (['ear1', 'ear-1'] as const).flatMap((name, k) => {
    const ear = model.getObjectByName(name);
    const side = k === 0 ? 1 : -1;
    return ear ? [{ pivot: pivotAt(ear, 0.62 * side, 2.4, -0.09), side }] : [];
  });

  intro();
}

function pivotAt(obj: THREE.Object3D, x: number, y: number, z: number) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  obj.parent!.add(g);
  g.add(obj);
  obj.position.set(-x, -y, -z);
  return g;
}

// El GLB trae el rojo como #E13468 (frambuesa). Rojo del logo PSOE: #E30613 (sRGB).
const PSOE_RED = '#e30613';
const RED_PARTS = new Set(['cape', 'collar', 'knot', 'bow1', 'bow-1']);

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
  tl.fromTo(indexBtn, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'expo.out' }, 1.8);
}

gsap.set(loader, { clipPath: 'inset(0 0 0% 0)' });
boot().catch((err) => {
  console.error(err);
  loaderNum.parentElement!.textContent = 'No se pudo cargar el perro.';
});
