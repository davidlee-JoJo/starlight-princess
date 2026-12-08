import fs from "node:fs";
import path from "node:path";

const OUT_BG = "assets/img/bg";
const OUT_CG = "assets/img/cg";
for (const dir of [OUT_BG, OUT_CG]) fs.mkdirSync(dir, { recursive: true });

const INK = "#2A2438";
const GOLD = "#C9A35C";
const CREAM = "#F4EAD8";

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function starField(count, seed, x0 = 0, y0 = 0, w = 1600, h = 620) {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = x0 + r() * w;
    const y = y0 + r() * h;
    const rad = 0.7 + r() * 2.1;
    const op = 0.25 + r() * 0.7;
    out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad.toFixed(2)}" fill="#FFF6D8" opacity="${op.toFixed(2)}"/>`;
    if (i % 23 === 0) {
      const s = 4 + r() * 7;
      out += `<path d="M${x} ${y - s} L${x + s * 0.24} ${y - s * 0.24} L${x + s} ${y} L${x + s * 0.24} ${y + s * 0.24} L${x} ${y + s} L${x - s * 0.24} ${y + s * 0.24} L${x - s} ${y} L${x - s * 0.24} ${y - s * 0.24} Z" fill="#FFF3C8" opacity="${(0.55 + r() * 0.35).toFixed(2)}"/>`;
    }
  }
  return out;
}

function flowers(seed, yBase, count = 40, color = "#F2D9A0") {
  const r = rng(seed);
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = r() * 1600;
    const y = yBase + r() * 130;
    const s = 2 + r() * 4;
    out += `<path d="M${x} ${y} q ${s * 0.6} ${-s * 2} ${s * 1.6} ${-s * 3}" fill="none" stroke="#5B6B4A" stroke-width="1.2" opacity=".55"/>`;
    out += `<circle cx="${x + s * 1.6}" cy="${y - s * 3}" r="${s * 0.7}" fill="${color}" opacity="${(0.55 + r() * 0.35).toFixed(2)}"/>`;
  }
  return out;
}

function commonDefs() {
  return `
    <radialGradient id="vignette" cx="50%" cy="45%" r="72%">
      <stop offset=".55" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#140F24" stop-opacity=".38"/>
    </radialGradient>
    <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#12132E"/>
      <stop offset=".45" stop-color="#242452"/>
      <stop offset=".78" stop-color="#4B3F6B"/>
      <stop offset="1" stop-color="#7A5F72"/>
    </linearGradient>
    <linearGradient id="daySky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#A9CFE4"/>
      <stop offset=".55" stop-color="#E6E3D0"/>
      <stop offset="1" stop-color="#F7E6C4"/>
    </linearGradient>
    <linearGradient id="duskSky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4A4B7E"/>
      <stop offset=".5" stop-color="#A2768A"/>
      <stop offset="1" stop-color="#E8B78B"/>
    </linearGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F3DFA8"/>
      <stop offset=".5" stop-color="#C9A35C"/>
      <stop offset="1" stop-color="#8A6A2E"/>
    </linearGradient>
    <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#FFF6D0" stop-opacity=".9"/>
      <stop offset=".45" stop-color="#F3DFA0" stop-opacity=".35"/>
      <stop offset="1" stop-color="#F3DFA0" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="fireGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#FFD27A" stop-opacity=".9"/>
      <stop offset=".5" stop-color="#E77A3E" stop-opacity=".35"/>
      <stop offset="1" stop-color="#E77A3E" stop-opacity="0"/>
    </radialGradient>
    <filter id="blur12"><feGaussianBlur stdDeviation="12"/></filter>
    <filter id="blur24"><feGaussianBlur stdDeviation="24"/></filter>
    <filter id="blur40"><feGaussianBlur stdDeviation="40"/></filter>
    <filter id="softShadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#1A1428" flood-opacity=".22"/>
    </filter>
    <filter id="glow">
      <feGaussianBlur stdDeviation="6" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <linearGradient id="figureHair" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2C2348"/>
      <stop offset="1" stop-color="#120F24"/>
    </linearGradient>
    <linearGradient id="figureDress" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1E1A36"/>
      <stop offset="1" stop-color="#0E0F22"/>
    </linearGradient>`;
}

function wrap(inner, defs = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900" role="img">
  <defs>${commonDefs()}${defs}</defs>
  ${inner}
  <rect width="1600" height="900" fill="url(#vignette)"/>
</svg>`;
}

function nightScene({ title = false } = {}) {
  const moonX = title ? 1210 : 1280;
  const moonY = title ? 180 : 170;
  const moonR = title ? 78 : 64;
  return wrap(`
    <rect width="1600" height="900" fill="url(#nightSky)"/>
    <ellipse cx="800" cy="310" rx="760" ry="210" fill="#8E7FB8" opacity=".18" transform="rotate(-12 800 310)" filter="url(#blur40)"/>
    <ellipse cx="800" cy="310" rx="520" ry="90" fill="#C7B6E8" opacity=".12" transform="rotate(-12 800 310)" filter="url(#blur24)"/>
    ${starField(240, title ? 7 : 11)}
    <circle cx="${moonX}" cy="${moonY}" r="${moonR * 2.4}" fill="url(#moonGlow)"/>
    <circle cx="${moonX}" cy="${moonY}" r="${moonR}" fill="#FBF0C4" filter="url(#glow)"/>
    <circle cx="${moonX}" cy="${moonY}" r="${moonR * 0.86}" fill="#FFF7D9"/>
    <circle cx="${moonX - moonR * 0.3}" cy="${moonY - moonR * 0.18}" r="${moonR * 0.12}" fill="#E8D49A" opacity=".55"/>
    <circle cx="${moonX + moonR * 0.25}" cy="${moonY + moonR * 0.22}" r="${moonR * 0.08}" fill="#E8D49A" opacity=".45"/>
    <circle cx="${moonX + moonR * 0.05}" cy="${moonY - moonR * 0.38}" r="${moonR * 0.06}" fill="#E8D49A" opacity=".4"/>
    <path d="M0 640 Q260 560 520 620 T1020 610 T1600 660 L1600 900 L0 900 Z" fill="#242750"/>
    <path d="M0 720 Q320 650 640 712 T1220 700 T1600 745 L1600 900 L0 900 Z" fill="#1B1D3D"/>
    <g fill="#14152E">
      <rect x="1110" y="520" width="300" height="150"/>
      <rect x="1130" y="470" width="54" height="190"/>
      <rect x="1210" y="430" width="66" height="230"/>
      <rect x="1305" y="480" width="54" height="180"/>
      <rect x="1370" y="530" width="46" height="130"/>
      <path d="M1130 470 L1157 426 L1184 470 Z"/>
      <path d="M1210 430 L1243 376 L1276 430 Z"/>
      <path d="M1305 480 L1332 440 L1359 480 Z"/>
      <path d="M1370 530 L1393 496 L1416 530 Z"/>
    </g>
    <g fill="#F3D58C" opacity=".75">
      <rect x="1150" y="500" width="10" height="18" rx="5"/>
      <rect x="1232" y="470" width="10" height="18" rx="5"/>
      <rect x="1324" y="515" width="10" height="18" rx="5"/>
      <rect x="1384" y="560" width="8" height="14" rx="4"/>
    </g>
    <path d="M0 790 Q420 720 840 778 T1600 760 L1600 900 L0 900 Z" fill="#15162E"/>
    ${flowers(31, 810, 54, "#E8CFA0")}
    ${title ? titleFigure() : ""}
    <path d="M120 160 L420 92" stroke="#FFF3C8" stroke-width="3" opacity=".65" stroke-linecap="round"/>
    <path d="M120 160 L88 152" stroke="#FFF3C8" stroke-width="2" opacity=".4" stroke-linecap="round"/>
    <path d="M1360 330 L1500 286" stroke="#FFF3C8" stroke-width="2" opacity=".45" stroke-linecap="round"/>
  `);
}

function titleFigure() {
  return `
    <g transform="translate(430 590)">
      <ellipse cx="0" cy="70" rx="230" ry="280" fill="#E8C978" opacity=".09" filter="url(#blur40)"/>
      <ellipse cx="0" cy="226" rx="190" ry="24" fill="#0C0D1D" opacity=".55" filter="url(#blur12)"/>
      <path d="M-52 70 C-124 108 -176 178 -216 246 L-146 246 C-118 192 -86 150 -42 116 Z" fill="#0C0D1D" opacity=".92"/>
      <path d="M-52 70 C-124 108 -176 178 -216 246" fill="none" stroke="#E8C978" stroke-width="2.4" opacity=".38"/>
      <path d="M0 -58 C-44 -58 -70 -28 -66 12 C-64 54 -78 102 -62 140 C-52 164 -28 172 -14 172 L14 172 C28 172 52 164 62 140 C78 102 64 54 66 12 C70 -28 44 -58 0 -58 Z" fill="url(#figureHair)"/>
      <path d="M-54 58 C-30 44 30 44 54 58 C60 88 50 112 40 132 C62 164 92 204 120 236 L-120 236 C-92 204 -62 164 -40 132 C-50 112 -60 88 -54 58 Z" fill="url(#figureDress)"/>
      <path d="M-54 66 C-72 96 -80 138 -82 178" fill="none" stroke="#1E1A36" stroke-width="18" stroke-linecap="round"/>
      <path d="M54 66 C72 96 78 128 70 158" fill="none" stroke="#1E1A36" stroke-width="18" stroke-linecap="round"/>
      <circle cx="70" cy="162" r="9" fill="#1E1A36"/>
      <path d="M-18 -10 C-18 -46 18 -46 18 -10 C18 20 10 38 0 42 C-10 38 -18 20 -18 -10 Z" fill="#1E1A36"/>
      <path d="M0 -60 C-40 -60 -62 -30 -60 8 C-58 30 -48 48 -34 60 C-20 72 20 72 34 60 C48 48 58 30 60 8 C62 -30 40 -60 0 -60 Z" fill="url(#figureHair)"/>
      <path d="M-42 132 Q0 146 42 132" fill="none" stroke="#E8C978" stroke-width="2.4" opacity=".5"/>
      <path d="M0 146 L0 236" stroke="#2A2340" stroke-width="2" opacity=".8"/>
      <path d="M58 -30 C74 -2 78 36 70 72 C64 104 54 128 44 144" fill="none" stroke="#F3DFA0" stroke-width="2.6" opacity=".7"/>
      <path d="M60 70 C80 116 96 178 108 236" fill="none" stroke="#F3DFA0" stroke-width="2.6" opacity=".62"/>
      <path d="M-54 64 C-30 52 30 52 54 64" fill="none" stroke="#E8C978" stroke-width="2.2" opacity=".5"/>
      <path d="M-62 112 C-70 138 -78 168 -86 200" fill="none" stroke="#E8C978" stroke-width="1.8" opacity=".3"/>
      <g transform="translate(-38 -6) rotate(-12)" filter="url(#glow)">
        <path d="M0 -13 L4 -4 L13 -4 L6 2 L8 11 L0 6 L-8 11 L-6 2 L-13 -4 L-4 -4 Z" fill="#F6E6B0"/>
      </g>
      <g transform="translate(88 142)" filter="url(#glow)">
        <path d="M0 -12 L4 -4 L12 -4 L6 2 L8 10 L0 6 L-8 10 L-6 2 L-12 -4 L-4 -4 Z" fill="#F6E6B0" opacity=".95"/>
      </g>
      <path d="M-58 -12 C-50 -44 -24 -62 0 -62 C24 -62 50 -44 58 -12" fill="none" stroke="#8A7AA8" stroke-width="2" opacity=".55"/>
      <path d="M-44 96 C-20 110 20 110 44 96" fill="none" stroke="#4A4270" stroke-width="2" opacity=".55"/>
    </g>`;
}

function homeScene({ night = false } = {}) {
  const wall1 = night ? "#2B2A4A" : "#F3E3C4";
  const wall2 = night ? "#1B1B34" : "#E7CFA8";
  const floor = night ? "#3A2E3E" : "#C99A6A";
  const wood = night ? "#4A3340" : "#8A5A3A";
  const woodLight = night ? "#5B4050" : "#A97145";
  const windowSky = night ? "url(#nightSky)" : "url(#daySky)";
  const curtain = night ? "#5A4B6B" : "#F7EDD8";
  const text = night ? "#F6E6B0" : "#6B4B3A";
  return wrap(`
    <rect width="1600" height="900" fill="${wall1}"/>
    <rect y="650" width="1600" height="250" fill="${floor}"/>
    <rect y="640" width="1600" height="18" fill="${wood}"/>
    <rect x="70" y="170" width="330" height="490" rx="10" fill="${wood}" stroke="#3A2B3A" stroke-width="4"/>
    <rect x="88" y="188" width="294" height="454" fill="${night ? "#1E1D36" : "#EAD5AE"}"/>
    <g stroke="${wood}" stroke-width="7">
      <path d="M88 300 H382"/><path d="M88 414 H382"/><path d="M88 528 H382"/>
    </g>
    ${[
      [110, 220, 24, 74, "#B25F6D"], [140, 240, 18, 54, "#5B7FA6"], [164, 214, 28, 80, "#C9A35C"],
      [198, 236, 20, 58, "#6F9A76"], [224, 222, 26, 72, "#8A6A9A"], [256, 246, 18, 48, "#C97A5A"],
      [110, 334, 22, 72, "#6F9A76"], [138, 352, 26, 54, "#B25F6D"], [170, 330, 18, 76, "#5B7FA6"],
      [194, 348, 28, 58, "#C9A35C"], [228, 336, 20, 70, "#8A6A9A"], [254, 356, 24, 50, "#C97A5A"],
      [110, 448, 26, 70, "#C9A35C"], [142, 464, 18, 54, "#8A6A9A"], [166, 444, 28, 74, "#B25F6D"],
      [200, 462, 20, 56, "#5B7FA6"], [226, 450, 24, 68, "#6F9A76"], [256, 468, 18, 50, "#C97A5A"],
    ].map(([x, y, w, h, c]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}" opacity="${night ? .55 : .85}" stroke="#3A2B3A" stroke-width="2"/>`).join("")}
    <rect x="1000" y="120" width="420" height="430" rx="6" fill="${wood}" stroke="#3A2B3A" stroke-width="5"/>
    <rect x="1022" y="142" width="376" height="386" fill="${windowSky}"/>
    ${night ? starField(30, 5, 1030, 150, 360, 300) : `<circle cx="1300" cy="210" r="46" fill="#FFF4CE" opacity=".8" filter="url(#blur12)"/>`}
    <g stroke="${wood}" stroke-width="10" opacity=".95">
      <path d="M1210 142 V528"/><path d="M1022 350 H1398"/>
    </g>
    <path d="M1000 142 Q940 240 968 390 Q992 460 1000 530 L1040 530 Q1018 420 1040 300 Q1056 210 1040 142 Z" fill="${curtain}" opacity=".9" stroke="#3A2B3A" stroke-width="3"/>
    <path d="M1420 142 Q1480 240 1452 390 Q1428 460 1420 530 L1380 530 Q1402 420 1380 300 Q1364 210 1380 142 Z" fill="${curtain}" opacity=".9" stroke="#3A2B3A" stroke-width="3"/>
    <g opacity="${night ? .16 : .14}">
      <path d="M1040 160 L760 760 L900 760 L1120 160 Z" fill="#FFF4CE"/>
      <path d="M1180 160 L980 760 L1080 760 L1260 160 Z" fill="#FFF4CE"/>
    </g>
    <rect x="430" y="470" width="260" height="240" rx="12" fill="${night ? "#3B3348" : "#B9A58A"}" stroke="#3A2B3A" stroke-width="5"/>
    <rect x="458" y="510" width="204" height="170" rx="8" fill="${night ? "#141326" : "#4A3030"}"/>
    <circle cx="560" cy="620" r="110" fill="url(#fireGlow)" opacity="${night ? .9 : .55}"/>
    <path d="M520 650 Q536 590 560 610 Q580 570 598 630 Q610 670 588 680 Q560 690 544 676 Q524 666 520 650 Z" fill="#F0A24A" opacity=".95"/>
    <path d="M544 660 Q552 622 566 634 Q578 610 586 650 Q590 672 574 676 Q556 680 548 670 Z" fill="#FFE2A0"/>
    <rect x="610" y="570" width="390" height="26" rx="8" fill="${woodLight}" stroke="#3A2B3A" stroke-width="4"/>
    <rect x="636" y="596" width="22" height="164" fill="${wood}" stroke="#3A2B3A" stroke-width="3"/>
    <rect x="952" y="596" width="22" height="164" fill="${wood}" stroke="#3A2B3A" stroke-width="3"/>
    <rect x="700" y="522" width="150" height="48" rx="4" fill="${night ? "#D8C8A8" : "#FFF8E8"}" transform="rotate(-4 775 546)" stroke="#3A2B3A" stroke-width="2"/>
    <path d="M720 538 H828 M720 550 H812 M720 562 H820" stroke="#B9A58A" stroke-width="2" opacity=".7"/>
    <path d="M878 512 Q892 476 906 512 L900 570 L886 570 Z" fill="#E8D6B8" stroke="#3A2B3A" stroke-width="2"/>
    <path d="M892 512 Q898 486 904 512" fill="#FFF8E8" stroke="#3A2B3A" stroke-width="1.5"/>
    <rect x="902" y="566" width="26" height="8" rx="4" fill="${GOLD}" stroke="#3A2B3A" stroke-width="2"/>
    <g transform="translate(1100 500)">
      <rect x="0" y="40" width="430" height="230" rx="14" fill="${wood}" stroke="#3A2B3A" stroke-width="5"/>
      <rect x="-10" y="0" width="450" height="80" rx="18" fill="${woodLight}" stroke="#3A2B3A" stroke-width="5"/>
      <rect x="20" y="58" width="390" height="200" rx="12" fill="${night ? "#4A3C58" : "#F0DCB8"}" stroke="#3A2B3A" stroke-width="3"/>
      <path d="M20 130 Q120 90 220 128 T410 120 V258 H20 Z" fill="${night ? "#6A5578" : "#D9A9A0"}" opacity=".8"/>
      <path d="M20 180 Q140 140 260 178 T410 170 V258 H20 Z" fill="${night ? "#5A4B6B" : "#B25F6D"}" opacity=".55"/>
      <rect x="40" y="70" width="120" height="54" rx="18" fill="#FFF8E8" opacity=".9"/>
      <rect x="180" y="70" width="120" height="54" rx="18" fill="#FFF8E8" opacity=".9"/>
    </g>
    <ellipse cx="800" cy="780" rx="430" ry="78" fill="${night ? "#4A3A4A" : "#B25F6D"}" opacity=".35"/>
    <ellipse cx="800" cy="780" rx="360" ry="60" fill="${night ? "#5A4B6B" : "#D9A9A0"}" opacity=".28"/>
    <g transform="translate(360 610)">
      <path d="M-46 120 L46 120 L34 210 L-34 210 Z" fill="#B25F6D" stroke="#3A2B3A" stroke-width="4"/>
      <path d="M0 120 C-60 80 -86 26 -54 -4 C-28 -28 0 6 0 42 C0 6 28 -28 54 -4 C86 26 60 80 0 120 Z" fill="#4F7A5A" stroke="#3A2B3A" stroke-width="3"/>
      <path d="M0 120 C-30 70 -20 20 0 0 C20 20 30 70 0 120 Z" fill="#6F9A76" stroke="#3A2B3A" stroke-width="2"/>
    </g>
    <g fill="${text}" opacity=".75">
      <path d="M1200 250 l8 18 l18 8 l-18 8 l-8 18 l-8 -18 l-18 -8 l18 -8 Z"/>
      <path d="M1470 330 l5 12 l12 5 l-12 5 l-5 12 l-5 -12 l-12 -5 l12 -5 Z"/>
    </g>
  `);
}

function townScene() {
  return wrap(`
    <rect width="1600" height="900" fill="url(#daySky)"/>
    <circle cx="1230" cy="180" r="150" fill="#FFF2C8" opacity=".28" filter="url(#blur40)"/>
    <path d="M0 560 Q260 500 520 540 T1040 530 T1600 560 L1600 900 L0 900 Z" fill="#A8B98A" opacity=".75"/>
    <path d="M0 640 Q300 590 620 630 T1220 620 T1600 650 L1600 900 L0 900 Z" fill="#8FA47A" opacity=".8"/>
    <g fill="#6E7F78" opacity=".55">
      <rect x="1120" y="430" width="260" height="160"/>
      <rect x="1140" y="380" width="44" height="210"/>
      <rect x="1210" y="350" width="56" height="240"/>
      <rect x="1300" y="400" width="44" height="190"/>
      <path d="M1140 380 L1162 340 L1184 380 Z"/>
      <path d="M1210 350 L1238 300 L1266 350 Z"/>
      <path d="M1300 400 L1322 364 L1344 400 Z"/>
    </g>
    <g stroke="#3A2B3A" stroke-width="4">
      <path d="M40 700 L40 380 L260 300 L480 380 L480 700 Z" fill="#EAD3AC"/>
      <path d="M40 380 L260 300 L480 380" fill="#B25F6D"/>
      <path d="M80 700 L80 450 L200 450 L200 700" fill="#8A5A3A"/>
      <path d="M290 700 L290 470 L430 470 L430 700" fill="#D9B98A"/>
      <path d="M1130 700 L1130 400 L1340 330 L1550 400 L1550 700 Z" fill="#E7D0A8"/>
      <path d="M1130 400 L1340 330 L1550 400" fill="#3F6F6A"/>
      <path d="M1180 700 L1180 480 L1300 480 L1300 700" fill="#7A4A2E"/>
      <path d="M1370 700 L1370 480 L1490 480 L1490 700" fill="#7A4A2E"/>
    </g>
    <g fill="#F3D58C" stroke="#3A2B3A" stroke-width="2">
      <rect x="100" y="480" width="60" height="70" rx="4"/>
      <rect x="320" y="500" width="60" height="70" rx="4"/>
      <rect x="1200" y="510" width="60" height="70" rx="4"/>
      <rect x="1390" y="510" width="60" height="70" rx="4"/>
    </g>
    <g stroke="#3A2B3A" stroke-width="3">
      <rect x="520" y="560" width="230" height="110" rx="6" fill="#C9A35C"/>
      <path d="M500 560 L770 560 L740 510 L530 510 Z" fill="#F4EAD8"/>
      <path d="M520 520 L750 520 L750 560 L520 560 Z" fill="#B25F6D" opacity=".8"/>
      <path d="M535 520 L565 560 M575 520 L605 560 M615 520 L645 560 M655 520 L685 560 M695 520 L725 560" stroke="#F4EAD8" stroke-width="10" opacity=".85"/>
      <rect x="850" y="580" width="210" height="90" rx="6" fill="#8A5A3A"/>
      <path d="M830 580 L1080 580 L1050 530 L860 530 Z" fill="#F4EAD8"/>
      <path d="M850 540 L1060 540 L1060 580 L850 580 Z" fill="#3F6F6A" opacity=".8"/>
      <path d="M865 540 L895 580 M905 540 L935 580 M945 540 L975 580 M985 540 L1015 580 M1025 540 L1055 580" stroke="#F4EAD8" stroke-width="10" opacity=".85"/>
    </g>
    <g fill="#C97A5A" stroke="#3A2B3A" stroke-width="2">
      <circle cx="570" cy="545" r="12"/><circle cx="610" cy="545" r="12"/><circle cx="650" cy="545" r="12"/>
      <circle cx="900" cy="565" r="12"/><circle cx="940" cy="565" r="12"/><circle cx="980" cy="565" r="12"/>
    </g>
    <path d="M0 760 Q400 720 800 750 T1600 740 L1600 900 L0 900 Z" fill="#C9B08A"/>
    <g fill="none" stroke="#8A6A4A" stroke-width="2" opacity=".45">
      <path d="M0 800 Q200 780 400 800 T800 800 T1200 800 T1600 800"/>
      <path d="M0 840 Q200 820 400 840 T800 840 T1200 840 T1600 840"/>
    </g>
    <g stroke="#3A2B3A" stroke-width="2">
      <path d="M500 200 Q800 260 1100 200" fill="none" stroke="#8A5A3A" stroke-width="3"/>
      ${[540, 640, 740, 840, 940, 1040].map((x, i) => `<path d="M${x} ${220 + Math.sin(i) * 8} l-18 44 l36 0 Z" fill="${i % 2 ? "#B25F6D" : "#C9A35C"}" opacity=".9"/>`).join("")}
    </g>
    <g fill="#5B6B4A" opacity=".55">
      <path d="M150 760 q10 -40 24 -52 q4 26 -6 52 Z"/>
      <path d="M1460 760 q-10 -40 -24 -52 q-4 26 6 52 Z"/>
    </g>
  `);
}

function castleScene() {
  return wrap(`
    <rect width="1600" height="900" fill="#242347"/>
    <rect width="1600" height="650" fill="#2E2C56"/>
    <path d="M0 0 H1600 V650 H0 Z" fill="url(#castleWall)"/>
    <g fill="#1A1936" stroke="#C9A35C" stroke-width="2">
      <rect x="80" y="80" width="90" height="570" rx="8"/>
      <rect x="1430" y="80" width="90" height="570" rx="8"/>
      <rect x="360" y="100" width="60" height="550" rx="6"/>
      <rect x="1180" y="100" width="60" height="550" rx="6"/>
    </g>
    <g>
      <path d="M540 120 Q540 40 650 40 Q760 40 760 120 V520 H540 Z" fill="#15142C"/>
      <path d="M540 120 Q540 40 650 40 Q760 40 760 120 V520 H540 Z" fill="url(#windowSky)" opacity=".9"/>
      <path d="M900 120 Q900 40 1010 40 Q1120 40 1120 120 V520 H900 Z" fill="#15142C"/>
      <path d="M900 120 Q900 40 1010 40 Q1120 40 1120 120 V520 H900 Z" fill="url(#windowSky)" opacity=".9"/>
      <g stroke="#C9A35C" stroke-width="6" opacity=".8">
        <path d="M650 40 V520"/><path d="M540 300 H760"/>
        <path d="M1010 40 V520"/><path d="M900 300 H1120"/>
      </g>
      <circle cx="650" cy="150" r="70" fill="#F3DFA0" opacity=".18" filter="url(#blur24)"/>
      <circle cx="1010" cy="150" r="70" fill="#F3DFA0" opacity=".18" filter="url(#blur24)"/>
    </g>
    <g fill="#7A2338" opacity=".92">
      <path d="M470 90 Q430 200 470 330 Q500 440 480 560 L560 560 Q540 420 560 280 Q580 160 540 90 Z"/>
      <path d="M1130 90 Q1170 200 1130 330 Q1100 440 1120 560 L1040 560 Q1060 420 1040 280 Q1020 160 1060 90 Z"/>
    </g>
    <g fill="none" stroke="#C9A35C" stroke-width="3" opacity=".75">
      <path d="M500 110 Q476 220 506 340 Q526 440 512 540"/>
      <path d="M1100 110 Q1124 220 1094 340 Q1074 440 1088 540"/>
    </g>
    <g transform="translate(800 0)">
      <path d="M0 0 V180" stroke="#C9A35C" stroke-width="4"/>
      <path d="M-120 180 Q-120 120 0 120 Q120 120 120 180 Z" fill="#C9A35C" opacity=".9"/>
      <path d="M-90 180 Q-90 145 0 145 Q90 145 90 180 Z" fill="#F3DFA0"/>
      <g fill="#FFF3C8">
        ${[-80, -40, 0, 40, 80].map((x) => `<rect x="${x - 3}" y="105" width="6" height="26" rx="3"/><circle cx="${x}" cy="102" r="8" fill="#FFE7A0" filter="url(#glow)"/>`).join("")}
      </g>
    </g>
    <path d="M0 650 H1600 V900 H0 Z" fill="#3B355E"/>
    <path d="M0 650 H1600 V690 H0 Z" fill="#C9A35C" opacity=".55"/>
    <path d="M0 690 H1600 V900 H0 Z" fill="url(#floor)" opacity=".85"/>
    <path d="M580 690 L1020 690 L1180 900 L420 900 Z" fill="#7A2338" opacity=".75"/>
    <g stroke="#C9A35C" stroke-width="2" opacity=".45">
      <path d="M0 760 H1600"/><path d="M0 830 H1600"/>
      <path d="M400 690 L200 900"/><path d="M600 690 L500 900"/><path d="M800 690 L800 900"/><path d="M1000 690 L1100 900"/><path d="M1200 690 L1400 900"/>
    </g>
    <g fill="#F3DFA0" opacity=".28" filter="url(#blur24)">
      <ellipse cx="650" cy="760" rx="160" ry="30"/>
      <ellipse cx="1010" cy="760" rx="160" ry="30"/>
    </g>
  `, `<linearGradient id="castleWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#383667"/><stop offset="1" stop-color="#262448"/></linearGradient>
     <linearGradient id="windowSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#12132E"/><stop offset="1" stop-color="#5B4B7A"/></linearGradient>
     <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A4470"/><stop offset="1" stop-color="#211F40"/></linearGradient>`);
}

function forestScene() {
  return wrap(`
    <rect width="1600" height="900" fill="url(#forestSky)"/>
    <circle cx="820" cy="220" r="260" fill="#FFF2C8" opacity=".18" filter="url(#blur40)"/>
    <g fill="#2E4A3A" opacity=".55">
      <path d="M0 640 Q180 500 360 620 T720 600 T1080 620 T1440 590 T1600 640 V900 H0 Z"/>
    </g>
    <g fill="#1F362C">
      <path d="M80 900 L120 360 L170 360 L210 900 Z"/>
      <path d="M1420 900 L1460 320 L1510 320 L1550 900 Z"/>
      <path d="M300 900 L330 440 L370 440 L400 900 Z"/>
      <path d="M1220 900 L1250 420 L1290 420 L1320 900 Z"/>
    </g>
    <g fill="#2E4A3A" opacity=".9">
      <circle cx="140" cy="320" r="210"/><circle cx="40" cy="420" r="160"/>
      <circle cx="1480" cy="280" r="220"/><circle cx="1580" cy="390" r="170"/>
      <circle cx="330" cy="410" r="150"/><circle cx="1260" cy="390" r="160"/>
    </g>
    <g opacity=".16">
      <path d="M700 0 L520 900 L660 900 L800 0 Z" fill="#FFF6D8"/>
      <path d="M900 0 L780 900 L880 900 L990 0 Z" fill="#FFF6D8"/>
      <path d="M1050 0 L980 900 L1040 900 L1110 0 Z" fill="#FFF6D8"/>
    </g>
    <path d="M600 900 Q700 720 760 640 Q820 570 800 480 L860 480 Q880 580 940 660 Q1010 740 1060 900 Z" fill="#B9A47E" opacity=".55"/>
    <path d="M660 900 Q740 740 790 670 Q830 610 820 540 L850 540 Q870 620 920 690 Q980 770 1020 900 Z" fill="#D8C49A" opacity=".4"/>
    <g fill="#3E5F45" stroke="#1F362C" stroke-width="2">
      <path d="M180 760 q-60 -40 -80 -10 q30 40 80 30 Z"/>
      <path d="M180 760 q60 -50 84 -22 q-24 46 -84 42 Z"/>
      <path d="M1380 780 q-70 -50 -94 -18 q34 48 94 36 Z"/>
      <path d="M1380 780 q70 -60 96 -28 q-28 54 -96 46 Z"/>
      <path d="M420 820 q-50 -40 -70 -14 q24 36 70 28 Z"/>
      <path d="M1180 820 q50 -40 70 -14 q-24 36 -70 28 Z"/>
    </g>
    <g fill="#F3DFA0">
      ${Array.from({ length: 26 }, (_, i) => {
        const x = 200 + ((i * 137) % 1200);
        const y = 500 + ((i * 97) % 280);
        return `<circle cx="${x}" cy="${y}" r="${1.6 + (i % 3)}" opacity="${0.35 + (i % 5) * 0.12}" filter="url(#glow)"/>`;
      }).join("")}
    </g>
    <g fill="#7A8A6A" opacity=".5">
      <path d="M0 860 Q200 820 400 850 T800 850 T1200 850 T1600 860 V900 H0 Z"/>
    </g>
  `, `<linearGradient id="forestSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C7D8A8"/><stop offset=".5" stop-color="#E9E2B8"/><stop offset="1" stop-color="#7F9A6A"/></linearGradient>`);
}

function churchScene() {
  return wrap(`
    <rect width="1600" height="900" fill="#2E2A46"/>
    <path d="M0 0 H1600 V900 H0 Z" fill="url(#churchWall)"/>
    <g fill="#1E1B36" stroke="#4A4268" stroke-width="4">
      <path d="M0 0 H1600 V120 H0 Z"/>
      <path d="M0 0 L300 120 L300 0 Z"/><path d="M1600 0 L1300 120 L1300 0 Z"/>
    </g>
    <g>
      <path d="M600 120 Q600 40 800 40 Q1000 40 1000 120 V520 H600 Z" fill="#15142C"/>
      <path d="M620 120 Q620 60 800 60 Q980 60 980 120 V500 H620 Z" fill="#1B1A36"/>
      <g opacity=".95">
        <path d="M800 60 L800 500" stroke="#C9A35C" stroke-width="6"/>
        <path d="M620 300 H980" stroke="#C9A35C" stroke-width="6"/>
        <path d="M800 60 L620 300 M800 60 L980 300 M800 500 L620 300 M800 500 L980 300" stroke="#C9A35C" stroke-width="3" opacity=".5"/>
        <circle cx="800" cy="200" r="90" fill="#B25F6D" opacity=".55"/>
        <circle cx="710" cy="300" r="60" fill="#5B7FA6" opacity=".55"/>
        <circle cx="890" cy="300" r="60" fill="#6F9A76" opacity=".55"/>
        <circle cx="800" cy="410" r="70" fill="#C9A35C" opacity=".5"/>
      </g>
      <circle cx="800" cy="270" r="230" fill="#F3DFA0" opacity=".1" filter="url(#blur40)"/>
    </g>
    <g opacity=".13">
      <path d="M620 120 L420 900 L600 900 L760 120 Z" fill="#FFF4CE"/>
      <path d="M980 120 L1180 900 L1000 900 L840 120 Z" fill="#FFF4CE"/>
    </g>
    <g fill="#3A3352" stroke="#1E1B36" stroke-width="3">
      <rect x="100" y="520" width="300" height="40" rx="10"/>
      <rect x="120" y="560" width="40" height="220"/>
      <rect x="340" y="560" width="40" height="220"/>
      <rect x="1200" y="520" width="300" height="40" rx="10"/>
      <rect x="1220" y="560" width="40" height="220"/>
      <rect x="1440" y="560" width="40" height="220"/>
      <rect x="620" y="610" width="360" height="40" rx="8"/>
      <rect x="660" y="650" width="40" height="180"/>
      <rect x="900" y="650" width="40" height="180"/>
      <rect x="700" y="740" width="200" height="34" rx="8"/>
    </g>
    <g fill="#C9A35C">
      <rect x="700" y="600" width="200" height="16" rx="6"/>
      <rect x="760" y="560" width="80" height="50" rx="6" fill="#F3DFA0"/>
    </g>
    <g>
      ${[520, 620, 700, 900, 980, 1080].map((x, i) => `
        <rect x="${x}" y="${i % 2 ? 480 : 500}" width="10" height="80" rx="4" fill="#F4EAD8"/>
        <ellipse cx="${x + 5}" cy="${i % 2 ? 476 : 496}" rx="8" ry="14" fill="#FFE7A0" filter="url(#glow)"/>`).join("")}
    </g>
    <path d="M0 720 H1600 V900 H0 Z" fill="#25213D"/>
    <g stroke="#4A4268" stroke-width="2" opacity=".5">
      <path d="M0 780 H1600"/><path d="M0 840 H1600"/>
      <path d="M300 720 L180 900"/><path d="M600 720 L520 900"/><path d="M1000 720 L1080 900"/><path d="M1300 720 L1420 900"/>
    </g>
  `, `<linearGradient id="churchWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A3558"/><stop offset="1" stop-color="#26223F"/></linearGradient>`);
}

function titleScene() {
  return nightScene({ title: true });
}

const backgrounds = {
  bg_home_day: homeScene({ night: false }),
  bg_home_night: homeScene({ night: true }),
  bg_town: townScene(),
  bg_castle: castleScene(),
  bg_forest: forestScene(),
  bg_church: churchScene(),
  bg_night: nightScene(),
  bg_title: titleScene(),
};

for (const [name, svg] of Object.entries(backgrounds)) {
  const file = path.join(OUT_BG, `${name}.svg`);
  fs.writeFileSync(file, svg);
  console.log("wrote", file);
}

// ---------- Ending CGs ----------
const portraitSvg = (stage, mood) => fs.readFileSync(path.join("assets/img/portraits", `portrait_${stage}_${mood}.svg`), "utf8");
const portraitData = (stage, mood) => {
  const svg = portraitSvg(stage, mood).replace('fill="url(#halo)"', 'opacity=".34" fill="url(#halo)"');
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
};

function emblem(kind, dark = false) {
  const gold = dark ? "#B68BD8" : GOLD;
  const pale = dark ? "#E3C8F0" : "#F3DFA0";
  const symbols = {
    crown: `<path d="M-70 20 L-70 -40 L-32 -6 L0 -52 L32 -6 L70 -40 L70 20 Z" fill="${gold}" stroke="#3A2B3A" stroke-width="5"/>
      <rect x="-76" y="20" width="152" height="22" rx="6" fill="${pale}" stroke="#3A2B3A" stroke-width="4"/>
      <circle cx="0" cy="-14" r="8" fill="${pale}"/><circle cx="-44" cy="4" r="6" fill="${pale}"/><circle cx="44" cy="4" r="6" fill="${pale}"/>`,
    sword: `<path d="M0 -78 L14 -48 L10 38 L0 58 L-10 38 L-14 -48 Z" fill="${pale}" stroke="#3A2B3A" stroke-width="5"/>
      <rect x="-52" y="30" width="104" height="14" rx="7" fill="${gold}" stroke="#3A2B3A" stroke-width="4"/>
      <rect x="-7" y="44" width="14" height="48" rx="7" fill="${gold}" stroke="#3A2B3A" stroke-width="4"/>
      <circle cx="0" cy="98" r="10" fill="${pale}" stroke="#3A2B3A" stroke-width="4"/>`,
    wand: `<path d="M-58 70 L44 -32" stroke="${gold}" stroke-width="16" stroke-linecap="round"/>
      <path d="M-58 70 L44 -32" stroke="${pale}" stroke-width="6" stroke-linecap="round" opacity=".6"/>
      <path d="M52 -58 l10 24 l24 10 l-24 10 l-10 24 l-10 -24 l-24 -10 l24 -10 Z" fill="${pale}" stroke="#3A2B3A" stroke-width="4"/>`,
    palette: `<path d="M-70 10 C-70 -50 -20 -78 30 -70 C82 -62 96 -14 66 22 C50 42 24 32 18 50 C10 72 -22 78 -46 62 C-64 50 -70 34 -70 10 Z" fill="${pale}" stroke="#3A2B3A" stroke-width="5"/>
      <circle cx="-28" cy="-20" r="10" fill="#B25F6D"/><circle cx="8" cy="-36" r="10" fill="#5B7FA6"/>
      <circle cx="40" cy="-8" r="10" fill="#6F9A76"/><circle cx="-40" cy="18" r="10" fill="#C9A35C"/>
      <circle cx="14" cy="38" r="10" fill="#8A6A9A"/>`,
    book: `<path d="M-78 -46 Q-38 -62 0 -38 Q38 -62 78 -46 L78 52 Q38 36 0 58 Q-38 36 -78 52 Z" fill="${pale}" stroke="#3A2B3A" stroke-width="5"/>
      <path d="M0 -38 V58" stroke="#3A2B3A" stroke-width="4"/>
      <path d="M-64 -30 Q-34 -40 0 -24 M-64 -8 Q-34 -18 0 -2 M-64 14 Q-34 4 0 20" fill="none" stroke="${gold}" stroke-width="4"/>
      <path d="M64 -30 Q34 -40 0 -24 M64 -8 Q34 -18 0 -2 M64 14 Q34 4 0 20" fill="none" stroke="${gold}" stroke-width="4"/>`,
    tea: `<path d="M-60 -10 H50 V20 Q50 60 10 64 H-20 Q-60 60 -60 20 Z" fill="${pale}" stroke="#3A2B3A" stroke-width="5"/>
      <path d="M50 2 Q86 2 86 30 Q86 56 50 54" fill="none" stroke="#3A2B3A" stroke-width="5"/>
      <path d="M-74 68 H64" stroke="${gold}" stroke-width="6" stroke-linecap="round"/>
      <path d="M-34 -30 Q-22 -48 -34 -66 M4 -30 Q16 -48 4 -66" fill="none" stroke="${gold}" stroke-width="4" opacity=".7"/>`,
    coin: `<circle cx="0" cy="0" r="66" fill="${gold}" stroke="#3A2B3A" stroke-width="5"/>
      <circle cx="0" cy="0" r="50" fill="none" stroke="${pale}" stroke-width="4" opacity=".8"/>
      <path d="M0 -32 L8 -8 L32 -8 L12 6 L20 30 L0 16 L-20 30 L-12 6 L-32 -8 L-8 -8 Z" fill="${pale}" stroke="#3A2B3A" stroke-width="3"/>`,
    star: `<path d="M0 -82 L18 -24 L80 -24 L30 12 L48 72 L0 34 L-48 72 L-30 12 L-80 -24 L-18 -24 Z" fill="${pale}" stroke="#3A2B3A" stroke-width="5"/>
      <circle cx="0" cy="0" r="12" fill="#FFF9E8"/>`,
    rose: `<path d="M0 70 C-46 26 -64 -6 -46 -32 C-32 -52 -8 -48 0 -26 C8 -48 32 -52 46 -32 C64 -6 46 26 0 70 Z" fill="#C25E72" stroke="#3A2B3A" stroke-width="5"/>
      <path d="M0 44 C-20 18 -28 2 -18 -12 C-10 -22 2 -16 4 -4 C10 -18 24 -16 26 -4 C28 10 16 26 0 44 Z" fill="${pale}" opacity=".55"/>`,
    flower: `<path d="M0 70 V10" stroke="#4F7A5A" stroke-width="8" stroke-linecap="round"/>
      <path d="M0 20 C-34 20 -52 2 -52 -16 C-28 -20 -8 -8 0 12 Z" fill="#6F9A76" stroke="#3A2B3A" stroke-width="4"/>
      <path d="M0 30 C34 30 52 12 52 -6 C28 -10 8 2 0 22 Z" fill="#6F9A76" stroke="#3A2B3A" stroke-width="4"/>
      <circle cx="0" cy="-26" r="24" fill="${pale}" stroke="#3A2B3A" stroke-width="5"/>
      <circle cx="-28" cy="-38" r="18" fill="#C25E72" stroke="#3A2B3A" stroke-width="4"/>
      <circle cx="28" cy="-38" r="18" fill="#C25E72" stroke="#3A2B3A" stroke-width="4"/>
      <circle cx="0" cy="-58" r="18" fill="#C25E72" stroke="#3A2B3A" stroke-width="4"/>`,
    darkcrown: `<path d="M-76 28 L-76 -46 L-34 -10 L0 -62 L34 -10 L76 -46 L76 28 Z" fill="#5B3A78" stroke="#2A1838" stroke-width="5"/>
      <rect x="-82" y="28" width="164" height="24" rx="6" fill="#B68BD8" stroke="#2A1838" stroke-width="4"/>
      <circle cx="0" cy="-18" r="8" fill="#E3C8F0"/><circle cx="-46" cy="2" r="6" fill="#E3C8F0"/><circle cx="46" cy="2" r="6" fill="#E3C8F0"/>
      <path d="M-50 52 l-8 18 M0 52 l0 20 M50 52 l8 18" stroke="#B68BD8" stroke-width="4"/>`,
  };
  return `<g transform="translate(300 430)">
    <circle cx="0" cy="0" r="150" fill="${dark ? "#2A1838" : "#F4EAD8"}" opacity=".82" stroke="${gold}" stroke-width="4"/>
    <circle cx="0" cy="0" r="136" fill="none" stroke="${gold}" stroke-width="1.5" opacity=".6"/>
    <g filter="url(#softShadow)">${symbols[kind] || symbols.star}</g>
  </g>`;
}

function cg({ bg, stage = "adult", mood = "happy", kind = "star", dark = false, tint = "", portraitX = 1040, portraitY = 80, portraitW = 640, emblemX = 300, emblemY = 430, mirror = false }) {
  const p = portraitData(stage, mood);
  const bgData = `data:image/svg+xml;base64,${Buffer.from(bg).toString("base64")}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900" role="img">
  <defs>${commonDefs()}
    <linearGradient id="textFade" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#140F24" stop-opacity=".82"/>
      <stop offset=".42" stop-color="#140F24" stop-opacity=".55"/>
      <stop offset=".72" stop-color="#140F24" stop-opacity="0"/>
    </linearGradient>
    ${tint}
  </defs>
  <image href="${bgData}" x="0" y="0" width="1600" height="900" preserveAspectRatio="xMidYMid slice"/>
  <rect width="1600" height="900" fill="${dark ? "#1A0E24" : "#140F24"}" opacity="${dark ? ".38" : ".18"}"/>
  <g transform="translate(${mirror ? 1600 - portraitX - portraitW : portraitX} ${portraitY})${mirror ? " scale(-1 1) translate(-" + portraitW + " 0)" : ""}">
    <image href="${p}" x="0" y="0" width="${portraitW}" height="${portraitW * 760 / 600}" preserveAspectRatio="xMidYMax meet"/>
  </g>
  <rect width="1600" height="900" fill="url(#textFade)"/>
  <g transform="translate(${emblemX} ${emblemY})" opacity=".82">${emblem(kind, dark).replace('transform="translate(300 430)"', "")}</g>
  <g opacity=".8">
    ${starField(24, 99, 80, 80, 520, 300)}
  </g>
</svg>`;
}

function cgBackground(name) {
  const map = {
    night: nightScene(),
    castle: castleScene(),
    town: townScene(),
    home: homeScene({ night: false }),
    homeNight: homeScene({ night: true }),
    forest: forestScene(),
    church: churchScene(),
  };
  return map[name] || nightScene();
}

function innerOf(svg) {
  return svg.replace(/^[\s\S]*?<defs>[\s\S]*?<\/defs>/, "").replace(/<\/?svg[^>]*>/g, "");
}

const cgs = {
  cg_star_goddess: cg({ bg: cgBackground("night"), stage: "adult", mood: "happy", kind: "star", portraitX: 980, portraitY: 40, portraitW: 720 }),
  cg_queen: cg({ bg: cgBackground("castle"), stage: "adult", mood: "neutral", kind: "crown", portraitX: 980, portraitY: 40, portraitW: 700 }),
  cg_princess: cg({ bg: cgBackground("castle"), stage: "adult", mood: "happy", kind: "rose", portraitX: 980, portraitY: 40, portraitW: 700 }),
  cg_mage: cg({ bg: cgBackground("homeNight"), stage: "adult", mood: "neutral", kind: "wand", portraitX: 980, portraitY: 40, portraitW: 700 }),
  cg_knight: cg({ bg: cgBackground("castle"), stage: "adult", mood: "angry", kind: "sword", portraitX: 980, portraitY: 40, portraitW: 700 }),
  cg_artist: cg({ bg: cgBackground("home"), stage: "adult", mood: "happy", kind: "palette", portraitX: 980, portraitY: 40, portraitW: 700 }),
  cg_scholar: cg({ bg: cgBackground("home"), stage: "adult", mood: "neutral", kind: "book", portraitX: 980, portraitY: 40, portraitW: 700 }),
  cg_lady: cg({ bg: cgBackground("home"), stage: "adult", mood: "happy", kind: "tea", portraitX: 980, portraitY: 40, portraitW: 700 }),
  cg_merchant: cg({ bg: cgBackground("town"), stage: "adult", mood: "happy", kind: "coin", portraitX: 980, portraitY: 40, portraitW: 700 }),
  cg_commoner: cg({ bg: cgBackground("forest"), stage: "adult", mood: "happy", kind: "flower", portraitX: 980, portraitY: 40, portraitW: 700 }),
  cg_dark_queen: cg({ bg: cgBackground("castle"), stage: "adult", mood: "angry", kind: "darkcrown", dark: true, portraitX: 980, portraitY: 40, portraitW: 700 }),
};

for (const [name, svg] of Object.entries(cgs)) {
  const file = path.join(OUT_CG, `${name}.svg`);
  fs.writeFileSync(file, svg);
  console.log("wrote", file);
}
