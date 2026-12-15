import * as THREE from "three";
import outline from "./projection-outline.json";
import { createProjectionFilm } from "./ProjectionFilm";

const height = 4.15;
const width = height * (1037 / 1131);

export async function createProjectionScene(host: HTMLDivElement, canvas: HTMLCanvasElement, artwork: string[], isCurrent: () => boolean, onFilmReady: () => void) {
  const face = await new THREE.TextureLoader().loadAsync("/projection/flurzi-face.webp");
  if (!isCurrent()) {
    face.dispose();
    return null;
  }
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) {
    face.dispose();
    return null;
  }
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  } catch {
    face.dispose();
    throw new Error("A WebGL context is unavailable.");
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.3));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 120);
  const reel = new THREE.Group();
  scene.add(reel);

  const shape = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x * height, y * height)));
  const metalGeometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.20, bevelEnabled: true, bevelSegments: 2, bevelSize: 0.022, bevelThickness: 0.025,
  });
  const metal = new THREE.MeshPhongMaterial({ color: 0x7c471f, specular: 0xf6d28d, shininess: 80 });
  const cast = new THREE.Mesh(metalGeometry, metal);
  cast.position.z = -0.255;
  reel.add(cast);

  const key = new THREE.DirectionalLight(0xffc888, 3.4);
  key.position.set(-4, 2.5, 4);
  const rim = new THREE.DirectionalLight(0xf9be72, 2.8);
  rim.position.set(2, 3, -2);
  const fill = new THREE.DirectionalLight(0x9b673e, 1.3);
  fill.position.set(3, -2, 2);
  scene.add(key, rim, fill, new THREE.AmbientLight(0xf3c586, 0.6));

  face.colorSpace = THREE.SRGBColorSpace;
  face.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const faceGeometry = new THREE.PlaneGeometry(width, height);
  const faceMaterial = new THREE.MeshBasicMaterial({ map: face, transparent: true, alphaTest: 0.18, toneMapped: false });
  reel.add(new THREE.Mesh(faceGeometry, faceMaterial));

  let targetX = 0;
  let targetY = 0;
  let animation = 0;
  let requestedFrame = 0;
  const startedAt = performance.now();
  let enteringAt: number | undefined;
  let isVisible = true;
  let paused = false;
  let filmPosition = 0;
  let lastFrame: number | undefined;
  const film = createProjectionFilm(width, height, artwork, () => {
    onFilmReady();
    schedule();
  });
  reel.add(film.group);

  function render(now: number) {
    requestedFrame = 0;
    if (!isVisible || document.hidden) return;
    if (lastFrame !== undefined && now - lastFrame < 25) { schedule(); return; }
    if (!paused && lastFrame !== undefined) filmPosition += Math.min(now - lastFrame, 70) * 0.00048;
    lastFrame = now;
    film.setPosition(filmPosition);
    const elapsed = now - startedAt;
    const reveal = THREE.MathUtils.smootherstep(elapsed, 0, 1400);
    const entry = enteringAt === undefined ? 0 : THREE.MathUtils.smootherstep(now - enteringAt, 0, 700);
    animation += (targetX - animation) * 0.095;
    reel.rotation.set(0.10 - reveal * 0.13 + targetY * 0.09, -0.79 + reveal * 0.59 + animation * 0.25 + entry * 0.17, -0.19 + reveal * 0.24 - entry * 0.08);
    reel.position.set(reveal * 0.04 - 0.32 * entry, 0.04 - entry * 0.44, 0);
    camera.position.set(0, 0, 6.85 + 1.85 * reveal - 5.85 * entry);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
    if ((!paused && film.ready) || reveal < 1 || (enteringAt !== undefined && entry < 1)
      || Math.abs(targetX - animation) > 0.001) schedule();
  }

  function schedule() {
    if (!requestedFrame && isVisible && !document.hidden) requestedFrame = requestAnimationFrame(render);
  }

  const resize = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = host;
    if (!clientWidth || !clientHeight) return;
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(clientWidth, clientHeight, false);
    schedule();
  });
  resize.observe(host);
  const viewport = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    lastFrame = undefined;
    schedule();
  });
  viewport.observe(host);

  const move = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    const rect = host.getBoundingClientRect();
    targetX = THREE.MathUtils.clamp((event.clientX - rect.left) / rect.width * 2 - 1, -1, 1);
    targetY = THREE.MathUtils.clamp((event.clientY - rect.top) / rect.height * 2 - 1, -1, 1);
    schedule();
  };
  const reset = () => { targetX = 0; targetY = 0; schedule(); };
  host.addEventListener("pointermove", move, { passive: true });
  host.addEventListener("pointerleave", reset);
  const updateVisibility = () => { lastFrame = undefined; schedule(); };
  document.addEventListener("visibilitychange", updateVisibility);
  schedule();

  return {
    enter() { enteringAt = performance.now(); schedule(); },
    setPaused(value: boolean) { paused = value; lastFrame = undefined; schedule(); },
    dispose() {
      cancelAnimationFrame(requestedFrame);
      resize.disconnect();
      viewport.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", reset);
      document.removeEventListener("visibilitychange", updateVisibility);
      film.dispose();
      metalGeometry.dispose();
      metal.dispose();
      faceGeometry.dispose();
      faceMaterial.dispose();
      face.dispose();
      renderer.dispose();
    },
  };
}
