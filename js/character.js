/* Katreddi Harish — 3D character (idle breathing + wave)
   Model: public/models/harish-character.glb
   The loader accepts a raw binary GLB, and also a base64-encoded copy
   (the GitHub connector used to deploy this site only pushes UTF-8 text,
   so the deployed .glb is base64(gzip(GLB)) text that is decoded and
   inflated here to the exact original GLB bytes before parsing). Replacing it with a raw binary
   GLB later needs no code change. */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const MODEL_URL = "public/models/harish-character.glb";
const stage = document.getElementById("characterStage");
const canvas = document.getElementById("characterCanvas");
const statusEl = document.getElementById("characterStatus");
const waveBtn = document.getElementById("characterWave");
const fallback = document.getElementById("characterFallback");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMobile = window.matchMedia("(max-width: 920px)").matches;

if (stage && canvas) init();

function setStatus(text) { if (statusEl) statusEl.textContent = text; }

async function fetchModelBuffer(onProgress) {
  const res = await fetch(MODEL_URL);
  if (!res.ok) throw new Error("Model request failed: " + res.status);
  const total = Number(res.headers.get("content-length")) || 0;
  let buffer;
  if (res.body && res.body.getReader) {
    const reader = res.body.getReader();
    const chunks = [];
    let received = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.length;
      if (total && onProgress) onProgress(Math.min(99, Math.round((received / total) * 100)));
    }
    const bytes = new Uint8Array(received);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
    buffer = bytes.buffer;
  } else {
    buffer = await res.arrayBuffer();
  }
  const head = new Uint8Array(buffer.slice(0, 4));
  const isRawGlb = head[0] === 0x67 && head[1] === 0x6c && head[2] === 0x54 && head[3] === 0x46; // "glTF"
  if (isRawGlb) return buffer;
  // Deployed copy is base64(gzip(GLB)) text (see header note): decode,
  // then inflate to the exact original GLB bytes.
  const text = new TextDecoder().decode(buffer).replace(/\s+/g, "");
  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) { // gzip
    if ("DecompressionStream" in window) {
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
      return await new Response(stream).arrayBuffer();
    }
    const pako = await import("https://cdn.jsdelivr.net/npm/pako@2.1.0/+esm");
    return pako.ungzip(bytes).buffer;
  }
  return bytes.buffer;
}

function init() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile, alpha: true, powerPreference: "high-performance" });
  } catch (e) {
    setStatus("3D is not available on this device.");
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  camera.position.set(0, 1.05, 4.35);
  camera.lookAt(0, 0.92, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x1a0d12, 1.15));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(2.5, 3.5, 3);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x8a1830, 1.6);
  rim.position.set(-3, 2, -2.5);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xc9c9c9, 0.55);
  fill.position.set(-2.5, 1.2, 3);
  scene.add(fill);

  // Soft ground disc under the character
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 48),
    new THREE.MeshBasicMaterial({ color: 0x6e1020, transparent: true, opacity: 0.35 })
  );
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.001;
  scene.add(disc);
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.62, 0.645, 64),
    new THREE.MeshBasicMaterial({ color: 0xc9c9c9, transparent: true, opacity: 0.5, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.002;
  scene.add(ring);

  const root = new THREE.Group();
  scene.add(root);

  let mixer = null;
  let idleAction = null;
  let waveAction = null;
  let waving = false;
  let targetRotY = 0;

  function playIdle(fade = 0.45) {
    if (!idleAction) return;
    idleAction.reset().setLoop(THREE.LoopRepeat, Infinity).fadeIn(fade).play();
    waving = false;
  }
  function playWave() {
    if (!waveAction || waving) return;
    waving = true;
    waveAction.reset().setLoop(THREE.LoopOnce, 1);
    waveAction.clampWhenFinished = true;
    if (idleAction) idleAction.fadeOut(0.3);
    waveAction.fadeIn(0.3).play();
    setStatus("Harish waves hello 👋");
  }

  if (waveBtn) waveBtn.addEventListener("click", playWave);
  if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      targetRotY = ((e.clientX - r.left) / r.width - 0.5) * 0.55;
    });
    stage.addEventListener("pointerleave", () => { targetRotY = 0; });
  }

  function resize() {
    const w = stage.clientWidth || 320;
    const h = stage.clientHeight || 420;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = camera.aspect < 0.85 ? 5.1 : 4.35;
    camera.updateProjectionMatrix();
  }
  resize();
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(stage);
  else window.addEventListener("resize", resize);

  let visible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; }, { threshold: 0.02 }).observe(stage);
  }

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    if (!visible || document.hidden) { clock.getDelta(); return; }
    const dt = Math.min(clock.getDelta(), 0.05);
    if (mixer && !reducedMotion) mixer.update(dt);
    root.rotation.y += (targetRotY - root.rotation.y) * 0.06;
    renderer.render(scene, camera);
  }
  animate();

  let started = false;
  async function load() {
    if (started) return;
    started = true;
    try {
      const buffer = await fetchModelBuffer((pct) => setStatus("Loading 3D character… " + pct + "%"));
      setStatus("Preparing character…");
      const gltf = await new GLTFLoader().parseAsync(buffer, "");
      const model = gltf.scene;
      // Centre the model on X/Z, feet on the ground disc.
      const box = new THREE.Box3().setFromObject(model);
      const centre = box.getCenter(new THREE.Vector3());
      model.position.x -= centre.x;
      model.position.z -= centre.z;
      model.position.y -= box.min.y;
      root.add(model);

      mixer = new THREE.AnimationMixer(model);
      const find = (name) => {
        const clip = gltf.animations.find((a) => a.name === name) ||
                     gltf.animations.find((a) => a.name.startsWith(name));
        return clip ? mixer.clipAction(clip) : null;
      };
      idleAction = find("Idle_Breathing");
      waveAction = find("Wave_Gesture");
      mixer.addEventListener("finished", (e) => {
        if (waveAction && e.action === waveAction) {
          waveAction.fadeOut(0.4);
          playIdle(0.4);
          setStatus("Idle — breathing");
        }
      });
      if (idleAction) playIdle(0.2);
      if (fallback) fallback.style.display = "none";
      if (waveBtn) waveBtn.disabled = !waveAction;
      setStatus(waveAction ? "Idle — breathing. Tap “Wave hello”." : "Character loaded.");
      if (!reducedMotion && waveAction) window.setTimeout(playWave, 1400);
    } catch (err) {
      console.error("Character load failed", err);
      setStatus("3D character could not load — the rest of the portfolio still works.");
    }
  }

  // Load when the hero is near the viewport (it is at the top, so promptly,
  // but never block first paint on the model download).
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { io.disconnect(); load(); }
    }, { rootMargin: "200px" });
    io.observe(stage);
  } else {
    load();
  }
}
