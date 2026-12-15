import * as THREE from "three";

type StripPoint = [x: number, top: number, bottom: number];

// Image windows in the existing gold ribbon, measured on its 352 × 384 reference.
const windows: StripPoint[][] = [
  [[65, 65, 66], [88, 53, 67], [112, 42, 67], [145, 31, 66], [181, 24, 68], [213, 21, 69], [250, 19, 68], [281, 20, 59], [309, 20, 43], [331, 21, 23]],
  [[10, 224, 268], [25, 205, 269], [44, 192, 259], [65, 179, 244], [92, 165, 228], [116, 149, 213], [135, 135, 200]],
  [[41, 300, 346], [58, 285, 339], [77, 277, 330], [99, 269, 323], [120, 261, 315], [135, 256, 311]],
];

const tileWidth = 192;
const tileHeight = 112;

export function createProjectionFilm(width: number, height: number, sources: string[], onReady: () => void) {
  const group = new THREE.Group();
  const atlas = document.createElement("canvas");
  const context = atlas.getContext("2d");
  const texture = new THREE.CanvasTexture(atlas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;

  const material = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false, color: 0xffe9d6 });
  const geometries: THREE.BufferGeometry[] = [];
  let live = true;
  let loaded = 0;

  for (const [index, window] of windows.entries()) {
    const positions: number[] = [];
    const uv: number[] = [];
    const indices: number[] = [];
    for (const [point, [x, top, bottom]] of window.entries()) {
      const horizontal = x / 352 - 0.5;
      const z = 0.012 + Math.sin(Math.PI * point / (window.length - 1)) * 0.025;
      const u = index * 1.6 + (x - window[0][0]) / 76;
      positions.push(horizontal * width, (0.5 - top / 384) * height, z,
        horizontal * width, (0.5 - bottom / 384) * height, z);
      uv.push(u, 1, u, 0);
      if (point) {
        const start = (point - 1) * 2;
        indices.push(start, start + 1, start + 2, start + 1, start + 3, start + 2);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setIndex(indices);
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geometries.push(geometry);
    group.add(new THREE.Mesh(geometry, material));
  }
  group.visible = false;

  const images = Array.from(new Set(sources.filter(Boolean))).slice(0, 5).map(source => new Promise<HTMLImageElement | null>(resolve => {
    const image = new Image();
    if (source.startsWith("https://")) image.crossOrigin = "anonymous";
    const timeout = window.setTimeout(() => finish(null), 6000);
    function finish(result: HTMLImageElement | null) {
      window.clearTimeout(timeout);
      image.onload = null;
      image.onerror = null;
      resolve(result);
    }
    image.onload = () => finish(image);
    image.onerror = () => finish(null);
    image.src = source;
  }));

  void Promise.all(images).then(results => {
    if (!live || !context) return;
    const artwork = results.filter((image): image is HTMLImageElement => image !== null);
    if (!artwork.length) return;
    loaded = artwork.length;
    atlas.width = tileWidth * loaded;
    atlas.height = tileHeight;
    context.fillStyle = "#100d17";
    context.fillRect(0, 0, atlas.width, atlas.height);
    artwork.forEach((image, index) => {
      const scale = Math.max((tileWidth - 8) / image.naturalWidth, tileHeight / image.naturalHeight);
      const imageWidth = image.naturalWidth * scale;
      const imageHeight = image.naturalHeight * scale;
      const x = index * tileWidth + 4;
      context.save();
      context.beginPath();
      context.rect(x, 0, tileWidth - 8, tileHeight);
      context.clip();
      context.drawImage(image, x + (tileWidth - 8 - imageWidth) / 2, (tileHeight - imageHeight) / 2, imageWidth, imageHeight);
      context.restore();
    });
    texture.repeat.x = 1 / loaded;
    texture.needsUpdate = true;
    group.visible = true;
    onReady();
  });

  return {
    group,
    get ready() { return loaded > 0; },
    setPosition(frames: number) {
      if (loaded) texture.offset.x = (frames / loaded) % 1;
    },
    dispose() {
      live = false;
      for (const geometry of geometries) geometry.dispose();
      material.dispose();
      texture.dispose();
    },
  };
}
