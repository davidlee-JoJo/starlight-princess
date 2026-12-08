import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const SRC =
  process.env.ART_SRC ||
  "C:/Users/David-L14/.gemini/antigravity/scratch/starlight-princess/assets/img";
const OUT = "assets/img";

const portraits = [
  "child_neutral", "child_happy", "child_sad", "child_angry", "child_surprised",
  "teen_neutral", "teen_happy", "teen_sad", "teen_angry", "teen_surprised",
  "adult_neutral", "adult_happy", "adult_sad", "adult_angry", "adult_surprised",
];
const backgrounds = [
  "home_day", "home_night", "town", "castle", "forest", "church", "night", "title",
];
const cgs = [
  "star_goddess", "queen", "princess", "mage", "knight", "artist",
  "scholar", "lady", "merchant", "commoner", "dark_queen",
];

let total = 0;

async function convert(src, dest, width, height, quality) {
  await sharp(src)
    .resize(width, height, { fit: "cover" })
    .webp({ quality, alphaQuality: 100, effort: 6, smartSubsample: true })
    .toFile(dest);
  const size = fs.statSync(dest).size;
  total += size;
  console.log(`${path.relative(OUT, dest).replaceAll("\\", "/")}  ${(size / 1024).toFixed(0)} KB`);
}

async function main() {
  for (const name of portraits) {
    await convert(
      path.join(SRC, "portraits", `portrait_${name}.PNG`),
      path.join(OUT, "portraits", `portrait_${name}.webp`),
      800,
      1000,
      88
    );
  }
  for (const name of backgrounds) {
    await convert(
      path.join(SRC, "bg", `bg_${name}.PNG`),
      path.join(OUT, "bg", `bg_${name}.webp`),
      1600,
      900,
      84
    );
  }
  for (const name of cgs) {
    await convert(
      path.join(SRC, "cg", `cg_${name}.PNG`),
      path.join(OUT, "cg", `cg_${name}.webp`),
      1600,
      900,
      86
    );
  }
  console.log(`\nTotal: ${(total / 1024 / 1024).toFixed(2)} MB`);
}

await main();
