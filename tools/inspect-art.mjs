import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

// 產生立繪／背景／CG 聯絡表，方便檢查最終美術。輸出目錄已列入 .gitignore。
const root =
  process.env.ART_SRC ||
  "C:/Users/David-L14/.gemini/antigravity/scratch/starlight-princess/assets/img";
const out = "assets/img/_inspect";
fs.mkdirSync(out, { recursive: true });

const gap = 10;

async function portraits() {
  const stages = ["child", "teen", "adult"];
  const moods = ["neutral", "happy", "sad", "angry", "surprised"];
  const pw = 300;
  const ph = 375;
  const comps = [];
  for (let r = 0; r < stages.length; r++) {
    for (let c = 0; c < moods.length; c++) {
      const file = path.join(root, "portraits", `portrait_${stages[r]}_${moods[c]}.PNG`);
      const buf = await sharp(file)
        .resize(pw, ph, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
        .png()
        .toBuffer();
      comps.push({ input: buf, left: gap + c * (pw + gap), top: gap + r * (ph + gap) });
    }
  }
  await sharp({
    create: {
      width: gap + moods.length * (pw + gap),
      height: gap + stages.length * (ph + gap),
      channels: 4,
      background: { r: 244, g: 234, b: 216, alpha: 1 },
    },
  })
    .composite(comps)
    .jpeg({ quality: 86 })
    .toFile(path.join(out, "portraits.jpg"));
}

async function backgrounds() {
  const names = ["home_day", "home_night", "town", "castle", "forest", "church", "night", "title"];
  const bw = 400;
  const bh = 225;
  const comps = [];
  for (let i = 0; i < names.length; i++) {
    const file = path.join(root, "bg", `bg_${names[i]}.PNG`);
    const buf = await sharp(file).resize(bw, bh, { fit: "cover" }).jpeg({ quality: 82 }).toBuffer();
    comps.push({
      input: buf,
      left: gap + (i % 4) * (bw + gap),
      top: gap + Math.floor(i / 4) * (bh + gap),
    });
  }
  await sharp({
    create: {
      width: gap + 4 * (bw + gap),
      height: gap + 2 * (bh + gap),
      channels: 3,
      background: { r: 20, g: 18, b: 36 },
    },
  })
    .composite(comps)
    .jpeg({ quality: 86 })
    .toFile(path.join(out, "bg.jpg"));
}

async function cgs() {
  const names = [
    "star_goddess", "queen", "princess", "mage", "knight", "artist",
    "scholar", "lady", "merchant", "commoner", "dark_queen",
  ];
  const bw = 400;
  const bh = 225;
  const comps = [];
  for (let i = 0; i < names.length; i++) {
    const file = path.join(root, "cg", `cg_${names[i]}.PNG`);
    const buf = await sharp(file).resize(bw, bh, { fit: "cover" }).jpeg({ quality: 82 }).toBuffer();
    comps.push({
      input: buf,
      left: gap + (i % 4) * (bw + gap),
      top: gap + Math.floor(i / 4) * (bh + gap),
    });
  }
  await sharp({
    create: {
      width: gap + 4 * (bw + gap),
      height: gap + 3 * (bh + gap),
      channels: 3,
      background: { r: 20, g: 18, b: 36 },
    },
  })
    .composite(comps)
    .jpeg({ quality: 86 })
    .toFile(path.join(out, "cg.jpg"));
}

await portraits();
await backgrounds();
await cgs();
console.log("done");
