import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const SRC = "assets/img/ui/_source";
const OUT = "assets/img/ui";
const ICON_OUT = path.join(OUT, "icons");
const EVENT_OUT = path.join(OUT, "events");

fs.mkdirSync(ICON_OUT, { recursive: true });
fs.mkdirSync(EVENT_OUT, { recursive: true });

function toRgba(data, info) {
  const { width, height, channels } = info;
  const rgba = Buffer.alloc(width * height * 4);
  for (let i = 0, j = 0; i < width * height; i++, j += channels) {
    rgba[i * 4] = data[j];
    rgba[i * 4 + 1] = data[j + 1];
    rgba[i * 4 + 2] = data[j + 2];
    rgba[i * 4 + 3] = 255;
  }
  return rgba;
}

function cornerAverage(rgba, width, height) {
  const pts = [
    0,
    width - 1,
    (height - 1) * width,
    width * height - 1,
  ];
  let r = 0, g = 0, b = 0;
  for (const p of pts) {
    r += rgba[p * 4];
    g += rgba[p * 4 + 1];
    b += rgba[p * 4 + 2];
  }
  return [r / 4, g / 4, b / 4];
}

function removeBackground(rgba, width, height, tolerance) {
  const [br, bg, bb] = cornerAverage(rgba, width, height);
  const total = width * height;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0, tail = 0;

  const matches = (idx) => {
    const o = idx * 4;
    const dr = rgba[o] - br;
    const dg = rgba[o + 1] - bg;
    const db = rgba[o + 2] - bb;
    return dr * dr + dg * dg + db * db <= tolerance * tolerance;
  };

  const push = (idx) => {
    if (visited[idx]) return;
    if (!matches(idx)) return;
    visited[idx] = 1;
    queue[tail++] = idx;
  };

  for (let x = 0; x < width; x++) {
    push(x);
    push((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    push(y * width);
    push(y * width + width - 1);
  }

  while (head < tail) {
    const idx = queue[head++];
    rgba[idx * 4 + 3] = 0;
    const x = idx % width;
    const y = (idx - x) / width;
    if (x > 0) push(idx - 1);
    if (x < width - 1) push(idx + 1);
    if (y > 0) push(idx - width);
    if (y < height - 1) push(idx + width);
  }
  return rgba;
}

function alphaBounds(rgba, width, height) {
  let minX = width, minY = height, maxX = -1, maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (rgba[(y * width + x) * 4 + 3] > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  return { minX, minY, maxX, maxY };
}

function cropRgba(rgba, width, height, box) {
  const w = box.maxX - box.minX + 1;
  const h = box.maxY - box.minY + 1;
  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) {
    const srcStart = ((box.minY + y) * width + box.minX) * 4;
    const dstStart = y * w * 4;
    rgba.copy(out, dstStart, srcStart, srcStart + w * 4);
  }
  return { data: out, width: w, height: h };
}

function trimTransparent(rgba, width, height, pad = 8) {
  const b = alphaBounds(rgba, width, height);
  if (b.maxX < 0) return { data: rgba, width, height };
  const box = {
    minX: Math.max(0, b.minX - pad),
    minY: Math.max(0, b.minY - pad),
    maxX: Math.min(width - 1, b.maxX + pad),
    maxY: Math.min(height - 1, b.maxY + pad),
  };
  return cropRgba(rgba, width, height, box);
}

async function loadRgba(file) {
  const img = sharp(file);
  const meta = await img.metadata();
  const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, info, meta };
}

async function savePng(rgba, width, height, file) {
  await sharp(rgba, { raw: { width, height, channels: 4 } })
    .png({ compressionLevel: 9 })
    .toFile(file);
}

async function saveWebp(rgba, width, height, file, quality = 90) {
  await sharp(rgba, { raw: { width, height, channels: 4 } })
    .webp({ quality, alphaQuality: 100, effort: 6 })
    .toFile(file);
}

async function saveBoth(rgba, width, height, base, quality = 90) {
  await savePng(rgba, width, height, `${base}.png`);
  await saveWebp(rgba, width, height, `${base}.webp`, quality);
}

async function processSimple(name, outName, tolerance, pad = 8) {
  const { data, info } = await loadRgba(path.join(SRC, name));
  const rgba = removeBackground(toRgba(data, info), info.width, info.height, tolerance);
  const trimmed = trimTransparent(rgba, info.width, info.height, pad);
  await saveBoth(trimmed.data, trimmed.width, trimmed.height, path.join(OUT, outName));
  console.log(`${name} -> ${outName}.png/webp  ${trimmed.width}x${trimmed.height}`);
  return trimmed;
}

async function processSprite(name, outDir, names, tolerance, size = 128) {
  const { data, info } = await loadRgba(path.join(SRC, name));
  const rgba = removeBackground(toRgba(data, info), info.width, info.height, tolerance);
  const cols = 4, rows = 3;
  const xEdges = [0, 300, 600, 900, info.width];
  const yEdges = [0, Math.round(info.height / 3), Math.round((info.height * 2) / 3), info.height];
  const manifest = {};
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const cellW = xEdges[c + 1] - xEdges[c];
      const cellH = yEdges[r + 1] - yEdges[r];
      const cell = Buffer.alloc(cellW * cellH * 4);
      for (let y = 0; y < cellH; y++) {
        const src = ((yEdges[r] + y) * info.width + xEdges[c]) * 4;
        rgba.copy(cell, y * cellW * 4, src, src + cellW * 4);
      }
      const trimmed = trimTransparent(cell, cellW, cellH, 6);
      const side = Math.max(trimmed.width, trimmed.height);
      const square = Buffer.alloc(side * side * 4);
      const ox = Math.floor((side - trimmed.width) / 2);
      const oy = Math.floor((side - trimmed.height) / 2);
      for (let y = 0; y < trimmed.height; y++) {
        const src = y * trimmed.width * 4;
        const dst = ((y + oy) * side + ox) * 4;
        trimmed.data.copy(square, dst, src, src + trimmed.width * 4);
      }
      const resized = await sharp(square, { raw: { width: side, height: side, channels: 4 } })
        .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();
      const meta = await sharp(resized).metadata();
      const raw = await sharp(resized).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      const key = names[idx];
      const base = path.join(outDir, key);
      await saveBoth(raw.data, meta.width, meta.height, base, 92);
      manifest[key] = {
        png: `${path.basename(outDir)}/${key}.png`,
        webp: `${path.basename(outDir)}/${key}.webp`,
      };
      console.log(`  ${key}: ${meta.width}x${meta.height}`);
    }
  }
  return manifest;
}

async function processStarFragment() {
  const { data, info } = await loadRgba(path.join(SRC, "ui_star_fragment.png"));
  const rgba = toRgba(data, info);
  const { width, height } = info;
  const cx = width / 2, cy = height / 2;
  const radius = Math.min(width, height) / 2;
  const round = Buffer.from(rgba);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const d = Math.hypot(x - cx, y - cy) / radius;
      let a = 1;
      if (d > 0.72) a = Math.max(0, 1 - (d - 0.72) / 0.26);
      a = a * a * (3 - 2 * a);
      round[i + 3] = Math.round(round[i + 3] * a);
    }
  }
  const trimmed = trimTransparent(round, width, height, 4);
  const side = Math.max(trimmed.width, trimmed.height);
  const square = Buffer.alloc(side * side * 4);
  const ox = Math.floor((side - trimmed.width) / 2);
  const oy = Math.floor((side - trimmed.height) / 2);
  for (let y = 0; y < trimmed.height; y++) {
    const src = y * trimmed.width * 4;
    const dst = ((y + oy) * side + ox) * 4;
    trimmed.data.copy(square, dst, src, src + trimmed.width * 4);
  }
  const out = await sharp(square, { raw: { width: side, height: side, channels: 4 } })
    .resize(512, 512, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  await saveBoth(out.data, 512, 512, path.join(OUT, "ui_star_fragment"), 94);
  console.log("ui_star_fragment.png -> ui_star_fragment.png/webp (512x512, radial fade)");
}

async function processPaper() {
  const file = path.join(SRC, "ui_paper_texture.png");
  await sharp(file).resize(1024, 1024, { fit: "cover" }).png({ compressionLevel: 9 }).toFile(path.join(OUT, "ui_paper_texture.png"));
  await sharp(file).resize(1024, 1024, { fit: "cover" }).webp({ quality: 88, effort: 6 }).toFile(path.join(OUT, "ui_paper_texture.webp"));
  console.log("ui_paper_texture.png -> 1024x1024 png/webp");
}

const iconNames = [
  "stamina", "intellect", "charm", "grace",
  "morality", "combat", "magic", "housework",
  "art", "money", "stress", "mood",
];
const eventNames = [
  "cat", "letter", "cake", "moneybag",
  "potion", "sword", "star", "heart",
  "rain", "flame", "book", "tea",
];

const manifest = {
  icons: await processSprite("ui_icons.png", ICON_OUT, iconNames, 30, 128),
  events: await processSprite("ui_event_icons.png", EVENT_OUT, eventNames, 30, 128),
};

await processSimple("logo_starlight.png", "logo_starlight", 26, 10);
await processSimple("ui_divider.png", "ui_divider", 26, 10);
await processSimple("ui_ornament_corner.png", "ui_ornament_corner", 26, 10);
await processStarFragment();
await processPaper();

fs.writeFileSync(path.join(OUT, "ui-manifest.json"), JSON.stringify(manifest, null, 2));
console.log("Wrote ui-manifest.json");
