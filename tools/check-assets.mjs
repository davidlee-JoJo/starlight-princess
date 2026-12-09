/* 靜態檢查：美術檔案、尺寸、透明度、參照與 JS 語法。
   用法：npm test（或 node tools/check-assets.mjs） */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const problems = [];
const checks = [];

function fail(message) {
  problems.push(message);
}

function ok(message) {
  checks.push(message);
}

function rel(file) {
  return path.relative(ROOT, file).replaceAll("\\", "/");
}

function exists(file) {
  return fs.existsSync(path.join(ROOT, file));
}

const portraits = ["child", "teen", "adult"].flatMap((stage) =>
  ["neutral", "happy", "sad", "angry", "surprised"].map((mood) => `${stage}_${mood}`)
);
const backgrounds = ["home_day", "home_night", "town", "castle", "forest", "church", "night", "title"];
const cgs = [
  "star_goddess", "queen", "princess", "mage", "knight", "artist",
  "scholar", "lady", "merchant", "commoner", "dark_queen",
];

async function checkImage(file, width, height, { alpha = false } = {}) {
  const full = path.join(ROOT, file);
  if (!fs.existsSync(full)) {
    fail(`缺少檔案：${file}`);
    return;
  }
  const buffer = fs.readFileSync(full);
  const riff = buffer.subarray(0, 4).toString("ascii");
  const webp = buffer.subarray(8, 12).toString("ascii");
  if (riff !== "RIFF" || webp !== "WEBP") fail(`不是有效的 WebP：${file}`);
  const meta = await sharp(full).metadata();
  if (meta.width !== width || meta.height !== height) {
    fail(`${file} 尺寸為 ${meta.width}x${meta.height}，預期 ${width}x${height}`);
  }
  if (alpha && !meta.hasAlpha) fail(`${file} 缺少透明通道`);
  if (!alpha && meta.hasAlpha) fail(`${file} 不應有透明通道`);
}

async function main() {
  for (const key of portraits) {
    await checkImage(`assets/img/portraits/portrait_${key}.webp`, 800, 1000, { alpha: true });
    if (!exists(`assets/img/portraits/portrait_${key}.svg`)) {
      fail(`缺少 SVG 備援：portrait_${key}.svg`);
    }
  }
  ok(`立繪 ${portraits.length} 張（800x1000、透明）`);

  for (const name of backgrounds) {
    await checkImage(`assets/img/bg/bg_${name}.webp`, 1600, 900);
    if (!exists(`assets/img/bg/bg_${name}.svg`)) fail(`缺少 SVG 備援：bg_${name}.svg`);
  }
  ok(`背景 ${backgrounds.length} 張（1600x900）`);

  for (const name of cgs) {
    await checkImage(`assets/img/cg/cg_${name}.webp`, 1600, 900);
    if (!exists(`assets/img/cg/cg_${name}.svg`)) fail(`缺少 SVG 備援：cg_${name}.svg`);
  }
  ok(`結局 CG ${cgs.length} 張（1600x900）`);

  // index.html 的靜態圖片參照
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  for (const match of html.matchAll(/assets\/img\/[A-Za-z0-9_./-]+\.(?:webp|png|svg|jpg)/g)) {
    if (!exists(match[0])) fail(`index.html 參照不存在的檔案：${match[0]}`);
  }
  if (!html.includes('href="assets/img/bg/bg_title.webp"')) {
    fail("index.html 未預載最終標題背景 bg_title.webp");
  }
  if (!html.includes('id="portrait"') || !html.includes("portrait_child_neutral.webp")) {
    fail("index.html 的初始立繪不是最終 WebP");
  }
  ok("index.html 圖片參照");

  // CSS 的靜態圖片參照
  const css = fs.readFileSync(path.join(ROOT, "css/style.css"), "utf8");
  for (const match of css.matchAll(/\.\.\/assets\/img\/[A-Za-z0-9_./-]+\.(?:webp|png|svg|jpg)/g)) {
    const file = match[0].replace("../", "");
    if (!exists(file)) fail(`style.css 參照不存在的檔案：${file}`);
  }
  ok("style.css 圖片參照");

  // JS 語法
  for (const file of ["js/data.js", "js/audio.js", "js/pixel.js", "js/game.js"]) {
    try {
      execFileSync(process.execPath, ["--check", path.join(ROOT, file)], { stdio: "pipe" });
    } catch (error) {
      fail(`${file} 語法錯誤：${error.stderr?.toString().trim() || error.message}`);
    }
  }
  ok("JS 語法");

  // 美術開關與舊 PNG 邏輯
  const data = fs.readFileSync(path.join(ROOT, "js/data.js"), "utf8");
  if (!data.includes('get("art") !== "svg"')) {
    fail("js/data.js 的 ART_FINAL 預設值不正確");
  }
  const game = fs.readFileSync(path.join(ROOT, "js/game.js"), "utf8");
  if (/\bART_PNG\b/.test(game) || /\bART_PNG\b/.test(data)) {
    fail("仍殘留舊的 ART_PNG 邏輯");
  }
  for (const pattern of [
    "assets/img/portraits/portrait_${key}.webp",
    "assets/img/bg/${scene.bg}.webp",
    "assets/img/cg/${cg}.webp",
  ]) {
    if (!game.includes(pattern)) fail(`js/game.js 缺少 WebP 參照：${pattern}`);
  }
  ok("ART_FINAL / WebP 參照");

  // UI 素材：每個 png 都要有 webp
  const uiDirs = ["assets/img/ui", "assets/img/ui/icons", "assets/img/ui/events"];
  let uiCount = 0;
  for (const dir of uiDirs) {
    const full = path.join(ROOT, dir);
    for (const name of fs.readdirSync(full)) {
      if (!name.endsWith(".png")) continue;
      uiCount += 1;
      if (!fs.existsSync(path.join(full, name.replace(/\.png$/, ".webp")))) {
        fail(`UI 素材缺少 WebP：${dir}/${name}`);
      }
    }
  }
  ok(`UI 素材 ${uiCount} 組 png/webp`);

  // 輸出
  for (const line of checks) console.log(`  ✓ ${line}`);
  if (problems.length) {
    console.error(`\n✗ ${problems.length} 個問題：`);
    for (const problem of problems) console.error(`  - ${problem}`);
    process.exitCode = 1;
  } else {
    console.log("\n全部通過。");
  }
}

await main();
