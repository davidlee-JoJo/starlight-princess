import fs from "node:fs";
import path from "node:path";

const OUT_PORTRAIT = "assets/img/portraits";
const OUT_BG = "assets/img/bg";
const OUT_CG = "assets/img/cg";
for (const dir of [OUT_PORTRAIT, OUT_BG, OUT_CG]) fs.mkdirSync(dir, { recursive: true });

const INK = "#3A2B3A";
const INK_SOFT = "#6B4B56";

const STAGES = {
  child: {
    label: "child",
    face: "M300 140 C372 140 412 190 414 264 C416 334 384 392 340 414 C322 424 278 424 260 414 C216 392 184 334 186 264 C188 190 228 140 300 140 Z",
    neck: "M262 392 L262 442 C272 462 328 462 338 442 L338 392 Z",
    backHair:
      "M300 112 C394 112 458 182 454 294 C451 362 464 440 442 514 C434 542 416 558 394 564 C400 514 388 470 364 440 C342 472 322 488 300 492 C278 488 258 472 236 440 C212 470 200 514 206 564 C184 558 166 542 158 514 C136 440 149 362 146 294 C142 182 206 112 300 112 Z",
    bangs:
      "M190 252 C194 168 238 126 300 126 C362 126 406 168 410 252 C390 220 366 206 344 214 C332 186 312 172 300 172 C286 190 268 200 252 194 C236 208 214 226 190 252 Z",
    sideL: "M192 242 C178 312 182 382 196 434 C208 382 212 322 216 272 Z",
    sideR: "M408 242 C422 312 418 382 404 434 C392 382 388 322 384 272 Z",
    dress:
      "M300 426 C258 426 218 452 194 498 C168 546 150 628 143 760 L457 760 C450 628 432 546 406 498 C382 452 342 426 300 426 Z",
    dressFill: "url(#dressChild)",
    outfit: "child",
    eyeY: 276,
    eyeDX: 48,
    eyeR: 11,
    mouthY: 352,
    headScale: 1,
    haloR: [258, 330],
  },
  teen: {
    label: "teen",
    face: "M300 138 C368 138 406 190 408 264 C410 334 380 390 338 412 C321 422 279 422 262 412 C220 390 190 334 192 264 C194 190 232 138 300 138 Z",
    neck: "M264 390 L264 444 C274 462 326 462 336 444 L336 390 Z",
    backHair:
      "M300 110 C396 110 460 184 456 298 C453 376 466 500 450 610 C442 660 420 684 396 694 C402 610 390 520 364 468 C342 500 322 514 300 518 C278 514 258 500 236 468 C210 520 198 610 204 694 C180 684 158 660 150 610 C134 500 147 376 144 298 C140 184 204 110 300 110 Z",
    bangs:
      "M188 254 C192 166 238 124 300 124 C362 124 408 166 412 254 C390 220 364 204 342 214 C330 184 312 170 300 170 C286 188 268 198 252 192 C236 206 212 226 188 254 Z",
    sideL: "M190 244 C174 326 178 410 194 470 C208 410 212 338 216 276 Z",
    sideR: "M410 244 C426 326 422 410 406 470 C392 410 388 338 384 276 Z",
    dress:
      "M300 424 C256 424 216 452 192 500 C166 550 148 634 141 760 L459 760 C452 634 434 550 408 500 C384 452 344 424 300 424 Z",
    dressFill: "url(#dressTeen)",
    outfit: "teen",
    eyeY: 274,
    eyeDX: 48,
    eyeR: 11,
    mouthY: 352,
    headScale: 1,
    haloR: [258, 330],
  },
  adult: {
    label: "adult",
    face: "M300 138 C360 138 398 192 400 266 C402 334 376 386 338 408 C322 418 278 418 262 408 C224 386 198 334 200 266 C202 192 240 138 300 138 Z",
    neck: "M266 388 L266 446 C276 464 324 464 334 446 L334 388 Z",
    backHair:
      "M300 112 C382 112 442 172 440 268 C438 322 426 376 410 414 C392 456 360 476 300 476 C240 476 208 456 190 414 C174 376 162 322 160 268 C158 172 218 112 300 112 Z",
    bangs:
      "M196 252 C200 170 240 130 300 130 C360 130 400 170 404 252 C386 220 362 208 340 216 C328 190 312 176 300 176 C286 192 268 202 252 196 C236 210 216 228 196 252 Z",
    sideL: "M198 246 C184 318 188 384 202 426 C212 378 216 318 220 274 Z",
    sideR: "M402 246 C416 318 412 384 398 426 C388 378 384 318 380 274 Z",
    dress:
      "M300 424 C254 424 214 454 190 504 C164 556 146 640 139 760 L461 760 C454 640 436 556 410 504 C386 454 346 424 300 424 Z",
    dressFill: "url(#dressAdult)",
    outfit: "adult",
    eyeY: 274,
    eyeDX: 48,
    eyeR: 11,
    mouthY: 352,
    headScale: 1,
    haloR: [250, 330],
  },
};

function defs(stage) {
  const c = STAGES[stage];
  return `
  <defs>
    <radialGradient id="halo" cx="50%" cy="40%" r="58%">
      <stop offset="0" stop-color="#FFF9EA" stop-opacity=".95"/>
      <stop offset=".62" stop-color="#F3E2C4" stop-opacity=".45"/>
      <stop offset="1" stop-color="#F3E2C4" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FFEBDD"/>
      <stop offset=".55" stop-color="#FBD8C4"/>
      <stop offset="1" stop-color="#EFC1A8"/>
    </linearGradient>
    <linearGradient id="hair" x1=".15" y1="0" x2=".8" y2="1">
      <stop offset="0" stop-color="#9A6040"/>
      <stop offset=".35" stop-color="#6E402B"/>
      <stop offset=".7" stop-color="#7E4A31"/>
      <stop offset="1" stop-color="#B47A50"/>
    </linearGradient>
    <linearGradient id="iris" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2C5F4E"/>
      <stop offset=".55" stop-color="#4E9476"/>
      <stop offset="1" stop-color="#8BC7A6"/>
    </linearGradient>
    <linearGradient id="dressChild" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#34456B"/>
      <stop offset="1" stop-color="#1C2742"/>
    </linearGradient>
    <linearGradient id="dressTeen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#F7E9CF"/>
      <stop offset="1" stop-color="#E7D0A8"/>
    </linearGradient>
    <linearGradient id="dressAdult" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2C3B66"/>
      <stop offset=".55" stop-color="#1D294C"/>
      <stop offset="1" stop-color="#131B36"/>
    </linearGradient>
    <linearGradient id="silver" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#F8F2E2"/>
      <stop offset=".5" stop-color="#CFC5AE"/>
      <stop offset="1" stop-color="#A99A80"/>
    </linearGradient>
    <filter id="softShadow" x="-30%" y="-20%" width="160%" height="160%">
      <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#3A2B3A" flood-opacity=".18"/>
    </filter>
    <filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="8" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>`;
}

function eye(cx, cy, r, mood, side) {
  const outer = side === "left" ? -1 : 1;
  const lashOuter = cx + outer * 26;
  const lashTip = cx + outer * 32;
  const iris = (radius = r) => `
    <circle cx="${cx}" cy="${cy}" r="${radius}" fill="url(#iris)"/>
    <circle cx="${cx}" cy="${cy}" r="${Math.max(4, radius * 0.46)}" fill="#1F2D28"/>
    <circle cx="${cx - 4}" cy="${cy - 4}" r="${Math.max(2.4, radius * 0.3)}" fill="#FFFFFF"/>
    <circle cx="${cx + 4}" cy="${cy + 3}" r="${Math.max(1.2, radius * 0.14)}" fill="#FFFFFF" opacity=".75"/>`;

  if (mood === "happy") {
    return `
      <path d="M${cx - 22} ${cy + 3} Q${cx} ${cy - 20} ${cx + 22} ${cy + 3}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M${lashOuter} ${cy + 1} L${lashTip} ${cy - 5}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  }

  if (mood === "surprised") {
    return `
      <path d="M${cx - 24} ${cy} Q${cx} ${cy - 30} ${cx + 24} ${cy} Q${cx} ${cy + 26} ${cx - 24} ${cy} Z" fill="#FFF9EE" stroke="${INK}" stroke-width="2.5"/>
      ${iris(r + 2)}
      <path d="M${cx - 26} ${cy - 2} Q${cx} ${cy - 32} ${cx + 26} ${cy - 2}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M${lashOuter} ${cy - 2} L${lashTip} ${cy - 9}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  }

  if (mood === "sad") {
    return `
      <path d="M${cx - 22} ${cy} Q${cx} ${cy - 22} ${cx + 22} ${cy} Q${cx} ${cy + 16} ${cx - 22} ${cy} Z" fill="#FFF9EE" stroke="${INK}" stroke-width="2.5"/>
      ${iris(r - 1)}
      <path d="M${cx - 23} ${cy - 3} Q${cx} ${cy - 25} ${cx + 23} ${cy - 3}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M${cx - 18} ${cy - 14} Q${cx} ${cy - 22} ${cx + 18} ${cy - 14}" fill="none" stroke="#8E5B52" stroke-width="2" opacity=".55"/>
      <path d="M${lashOuter} ${cy - 2} L${lashTip} ${cy - 7}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="${cx + outer * 18}" cy="${cy + 12}" r="2.2" fill="#BFE7F2" opacity=".9"/>`;
  }

  if (mood === "angry") {
    return `
      <path d="M${cx - 22} ${cy} Q${cx} ${cy - 18} ${cx + 22} ${cy} Q${cx} ${cy + 14} ${cx - 22} ${cy} Z" fill="#FFF9EE" stroke="${INK}" stroke-width="2.5"/>
      ${iris(r - 1)}
      <path d="M${cx - 23} ${cy - 2} Q${cx} ${cy - 21} ${cx + 23} ${cy - 2}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M${lashOuter} ${cy - 1} L${lashTip} ${cy - 6}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  }

  return `
    <path d="M${cx - 22} ${cy} Q${cx} ${cy - 24} ${cx + 22} ${cy} Q${cx} ${cy + 17} ${cx - 22} ${cy} Z" fill="#FFF9EE" stroke="${INK}" stroke-width="2.5"/>
    ${iris(r)}
    <path d="M${cx - 23} ${cy - 1} Q${cx} ${cy - 27} ${cx + 23} ${cy - 1}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>
    <path d="M${lashOuter} ${cy - 1} L${lashTip} ${cy - 7}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
}

function brow(cx, cy, mood, side) {
  const outer = side === "left" ? -1 : 1;
  const inner = cx - outer * 20;
  const outerX = cx + outer * 20;
  if (mood === "sad") {
    return `<path d="M${outerX} ${cy + 2} Q${cx} ${cy - 7} ${inner} ${cy - 4}" fill="none" stroke="${INK}" stroke-width="4.2" stroke-linecap="round"/>`;
  }
  if (mood === "angry") {
    return `<path d="M${outerX} ${cy - 4} Q${cx} ${cy - 2} ${inner} ${cy + 6}" fill="none" stroke="${INK}" stroke-width="4.6" stroke-linecap="round"/>`;
  }
  if (mood === "surprised") {
    return `<path d="M${outerX} ${cy - 4} Q${cx} ${cy - 12} ${inner} ${cy - 4}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  }
  return `<path d="M${outerX} ${cy} Q${cx} ${cy - 8} ${inner} ${cy - 2}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
}

function mouth(mood, cy) {
  if (mood === "happy") {
    return `<path d="M282 ${cy - 4} Q300 ${cy + 22} 318 ${cy - 4} Q300 ${cy + 8} 282 ${cy - 4} Z" fill="#B85C68" stroke="#8E3F4C" stroke-width="2"/>
      <path d="M292 ${cy + 8} Q300 ${cy + 15} 308 ${cy + 8}" fill="#E88C95"/>`;
  }
  if (mood === "sad") {
    return `<path d="M288 ${cy + 6} Q300 ${cy - 2} 312 ${cy + 6}" fill="none" stroke="#9C4F58" stroke-width="3.2" stroke-linecap="round"/>`;
  }
  if (mood === "angry") {
    return `<path d="M288 ${cy + 6} Q300 ${cy + 12} 312 ${cy + 6}" fill="none" stroke="#9C4F58" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M300 ${cy + 10} L300 ${cy + 15}" stroke="#9C4F58" stroke-width="2" opacity=".5"/>`;
  }
  if (mood === "surprised") {
    return `<ellipse cx="300" cy="${cy + 4}" rx="9" ry="12" fill="#B85C68" stroke="#8E3F4C" stroke-width="2"/>`;
  }
  return `<path d="M286 ${cy} Q300 ${cy + 8} 314 ${cy}" fill="none" stroke="#9C4F58" stroke-width="3.2" stroke-linecap="round"/>`;
}

function outfit(stage, mood) {
  if (stage === "child") {
    return `
      <path d="M258 438 C272 470 328 470 342 438 L362 506 C330 534 270 534 238 506 Z" fill="#FFF8EC" stroke="${INK}" stroke-width="2.5"/>
      <path d="M236 462 L258 462 L268 560 L246 560 Z" fill="url(#dressChild)" stroke="${INK}" stroke-width="2.5"/>
      <path d="M364 462 L342 462 L332 560 L354 560 Z" fill="url(#dressChild)" stroke="${INK}" stroke-width="2.5"/>
      <path d="M258 438 Q272 462 300 462 Q328 462 342 438 Q334 478 300 484 Q266 478 258 438 Z" fill="#FFFDF6" stroke="${INK}" stroke-width="2.2"/>
      <path d="M282 486 L300 502 L318 486 L330 514 L300 536 L270 514 Z" fill="#C94F5E" stroke="#7E2F3C" stroke-width="2.4"/>
      <circle cx="300" cy="512" r="5" fill="#F3D9A0" stroke="#7E2F3C" stroke-width="1.5"/>
      <circle cx="253" cy="520" r="4" fill="#F3D9A0" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="347" cy="520" r="4" fill="#F3D9A0" stroke="${INK}" stroke-width="1.5"/>`;
  }
  if (stage === "teen") {
    return `
      <path d="M210 456 C240 430 360 430 390 456 C420 492 430 548 418 592 C382 560 342 548 300 548 C258 548 218 560 182 592 C170 548 180 492 210 456 Z" fill="#3F6F6A" stroke="${INK}" stroke-width="3"/>
      <path d="M210 456 C240 436 360 436 390 456" fill="none" stroke="#9BC7B8" stroke-width="4" opacity=".7"/>
      <path d="M300 470 L300 548" stroke="#2E5450" stroke-width="2" opacity=".45"/>
      <circle cx="300" cy="476" r="8" fill="#F3D9A0" stroke="${INK}" stroke-width="2"/>
      <path d="M250 520 L360 632" stroke="#7A4A2E" stroke-width="15" stroke-linecap="round"/>
      <path d="M250 520 L360 632" stroke="#A97145" stroke-width="6" stroke-linecap="round" opacity=".65"/>
      <rect x="326" y="606" width="82" height="64" rx="10" fill="#8A5A3A" stroke="${INK}" stroke-width="3"/>
      <path d="M342 610 L342 666" stroke="#5D3826" stroke-width="3" opacity=".6"/>
      <circle cx="300" cy="570" r="6" fill="url(#silver)" stroke="${INK}" stroke-width="1.8"/>`;
  }
  return `
    <path d="M198 470 C226 446 374 446 402 470 C426 520 438 610 444 760 L156 760 C162 610 174 520 198 470 Z" fill="url(#dressAdult)" stroke="${INK}" stroke-width="3"/>
    <path d="M208 470 C180 540 164 640 158 760 L214 760 C220 650 236 566 262 518 Z" fill="#FFFFFF" opacity=".12"/>
    <path d="M392 470 C420 540 436 640 442 760 L386 760 C380 650 364 566 338 518 Z" fill="#FFFFFF" opacity=".1"/>
    <path d="M262 518 C282 548 318 548 338 518" fill="none" stroke="#C9A35C" stroke-width="2.5" opacity=".8"/>
    <path d="M238 580 C260 600 340 600 362 580" fill="none" stroke="#C9A35C" stroke-width="2" opacity=".55"/>
    <path d="M228 640 C260 662 340 662 372 640" fill="none" stroke="#C9A35C" stroke-width="1.8" opacity=".45"/>
    <path d="M300 470 L300 760" stroke="#0E152B" stroke-width="2" opacity=".25"/>
    <circle cx="300" cy="510" r="7" fill="url(#silver)" stroke="${INK}" stroke-width="2"/>
    <path d="M300 517 L300 542" stroke="#C9A35C" stroke-width="2"/>
    <circle cx="300" cy="548" r="5" fill="#F3D9A0" stroke="#8A6A2E" stroke-width="1.5"/>`;
}

function hairpin(stage) {
  const x = stage === "adult" ? 392 : 205;
  const y = stage === "adult" ? 198 : 198;
  const dir = stage === "adult" ? 1 : -1;
  return `
    <g transform="translate(${x} ${y}) rotate(${dir * -10})" filter="url(#glow)">
      <path d="M0 -23 L6 -7 L23 -7 L9 3 L14 20 L0 10 L-14 20 L-9 3 L-23 -7 L-6 -7 Z" fill="url(#silver)" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="0" cy="0" r="3.5" fill="#FFF9E8"/>
    </g>
    <path d="M${x + dir * 4} ${y + 18} Q${x + dir * 12} ${y + 32} ${x + dir * 8} ${y + 44}" fill="none" stroke="#C9A35C" stroke-width="2"/>
    <path d="M${x + dir * 8} ${y + 46} l4 -7 l7 1 l-4 6 l6 4 l-8 3 l-3 8 l-3 -8 l-8 -2 l6 -4 Z" fill="url(#silver)" stroke="${INK}" stroke-width="1.8"/>`;
}

function portrait(stage, mood) {
  const s = STAGES[stage];
  const eyeY = s.eyeY;
  const leftX = 300 - s.eyeDX;
  const rightX = 300 + s.eyeDX;
  const blushOpacity = mood === "happy" || mood === "angry" ? 0.34 : 0.22;
  const adultBun =
    stage === "adult"
      ? `<ellipse cx="300" cy="148" rx="92" ry="48" fill="url(#hair)" stroke="${INK}" stroke-width="3"/>
         <path d="M228 146 C250 118 350 118 372 146" fill="none" stroke="#C58A5E" stroke-width="3" opacity=".55"/>
         <path d="M236 158 C260 136 340 136 364 158" fill="none" stroke="#8A5236" stroke-width="2" opacity=".5"/>`
      : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 760" width="600" height="760" role="img" aria-label="星璃 ${stage} ${mood}">
${defs(stage)}
  <ellipse cx="300" cy="386" rx="${s.haloR[0]}" ry="${s.haloR[1]}" fill="url(#halo)"/>
  <g filter="url(#softShadow)">
    ${adultBun}
    <path d="${s.backHair}" fill="url(#hair)" stroke="${INK}" stroke-width="3"/>
    <path d="${s.dress}" fill="${s.dressFill}" stroke="${INK}" stroke-width="3"/>
    ${outfit(stage, mood)}
    <path d="${s.neck}" fill="url(#skin)" stroke="${INK}" stroke-width="2.8"/>
    <ellipse cx="190" cy="286" rx="17" ry="28" fill="url(#skin)" stroke="${INK}" stroke-width="2.4"/>
    <ellipse cx="410" cy="286" rx="17" ry="28" fill="url(#skin)" stroke="${INK}" stroke-width="2.4"/>
    <path d="${s.face}" fill="url(#skin)" stroke="${INK}" stroke-width="3"/>
    <path d="${s.bangs}" fill="url(#hair)" stroke="${INK}" stroke-width="3"/>
    <path d="${s.sideL}" fill="url(#hair)" stroke="${INK}" stroke-width="2.6"/>
    <path d="${s.sideR}" fill="url(#hair)" stroke="${INK}" stroke-width="2.6"/>
    <path d="M205 260 C212 228 234 208 258 204" fill="none" stroke="#D69A6C" stroke-width="3" opacity=".55"/>
    <path d="M395 260 C388 228 366 208 342 204" fill="none" stroke="#D69A6C" stroke-width="3" opacity=".55"/>
    <path d="M214 214 C230 202 248 198 262 202" fill="none" stroke="#E3B184" stroke-width="2.2" opacity=".5"/>
    <path d="M386 214 C370 202 352 198 338 202" fill="none" stroke="#E3B184" stroke-width="2.2" opacity=".5"/>
    ${eye(leftX, eyeY, s.eyeR, mood, "left")}
    ${eye(rightX, eyeY, s.eyeR, mood, "right")}
    ${brow(leftX, eyeY - 38, mood, "left")}
    ${brow(rightX, eyeY - 38, mood, "right")}
    <path d="M296 320 Q302 326 308 320" fill="none" stroke="#B77A68" stroke-width="2.5" stroke-linecap="round"/>
    <ellipse cx="228" cy="322" rx="24" ry="12" fill="#E58A8A" opacity="${blushOpacity}"/>
    <ellipse cx="372" cy="322" rx="24" ry="12" fill="#E58A8A" opacity="${blushOpacity}"/>
    ${mouth(mood, s.mouthY)}
    ${hairpin(stage)}
    <path d="M262 438 Q300 456 338 438" fill="none" stroke="#E7B49A" stroke-width="2" opacity=".5"/>
  </g>
</svg>`;
}

for (const stage of Object.keys(STAGES)) {
  for (const mood of ["neutral", "happy", "sad", "angry", "surprised"]) {
    const file = path.join(OUT_PORTRAIT, `portrait_${stage}_${mood}.svg`);
    fs.writeFileSync(file, portrait(stage, mood));
    console.log("wrote", file);
  }
}
