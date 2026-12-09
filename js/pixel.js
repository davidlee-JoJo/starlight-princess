/* 星願公主 — 8-bit 類別過場
   以 Canvas 程序化繪製像素動畫，不使用外部圖片或音檔。 */

const PixelTransition = (() => {
  const overlay = document.getElementById("pixel-transition");
  const canvas = document.getElementById("pixel-canvas");
  const kicker = document.getElementById("pixel-transition-kicker");
  const label = document.getElementById("pixel-transition-label");
  const bar = document.getElementById("pixel-transition-progress");
  const ctx = canvas ? canvas.getContext("2d") : null;

  const W = 160;
  const H = 120;
  const U = 2; // 每個邏輯像素放大 2 倍

  const THEMES = {
    study: {
      bg: "#10162b", bg2: "#1b2545", ink: "#f7e6b0", accent: "#f2c14e",
      accent2: "#7fd1ff", dark: "#070a16", skin: "#f3c9a3",
    },
    work: {
      bg: "#24140d", bg2: "#382015", ink: "#ffe6b8", accent: "#e0913a",
      accent2: "#ffd166", dark: "#120805", skin: "#f3c9a3",
    },
    rest: {
      bg: "#0d1e2a", bg2: "#173243", ink: "#d8f3ee", accent: "#8fd6c9",
      accent2: "#b9a7ff", dark: "#061018", skin: "#f3c9a3",
    },
    social: {
      bg: "#251221", bg2: "#3a1b31", ink: "#ffe3ef", accent: "#f08bb4",
      accent2: "#ffd166", dark: "#140811", skin: "#f3c9a3",
    },
  };

  const LABELS = {
    study: ["修養", "STUDY"],
    work: ["工作", "WORK"],
    rest: ["生活", "REST"],
    social: ["社交", "SOCIAL"],
  };

  const STARS = [
    [8, 8], [17, 5], [29, 12], [43, 6], [55, 10], [68, 7], [74, 17],
    [12, 21], [38, 16], [61, 23], [24, 26], [50, 28], [70, 30],
  ];

  let active = null;

  if (ctx) ctx.imageSmoothingEnabled = false;

  function fill(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * U, y * U, w * U, h * U);
  }

  function disc(cx, cy, radius, color) {
    for (let y = -radius; y <= radius; y += 1) {
      const w = Math.floor(Math.sqrt(radius * radius - y * y));
      fill(cx - w, cy + y, w * 2 + 1, 1, color);
    }
  }

  function star(x, y, color) {
    fill(x, y, 1, 1, color);
    fill(x - 1, y, 1, 1, color);
    fill(x + 1, y, 1, 1, color);
    fill(x, y - 1, 1, 1, color);
    fill(x, y + 1, 1, 1, color);
  }

  function heart(x, y, color) {
    fill(x + 1, y, 2, 1, color);
    fill(x, y + 1, 4, 1, color);
    fill(x, y + 2, 4, 1, color);
    fill(x + 1, y + 3, 2, 1, color);
  }

  function zGlyph(x, y, color) {
    fill(x, y, 3, 1, color);
    fill(x + 2, y + 1, 1, 1, color);
    fill(x + 1, y + 2, 1, 1, color);
    fill(x, y + 3, 3, 1, color);
  }

  function coin(x, y, theme) {
    fill(x, y, 4, 4, theme.accent2);
    fill(x + 1, y + 1, 2, 2, theme.ink);
    fill(x + 1, y + 4, 2, 1, theme.dark);
  }

  function bubble(x, y, w, h, theme) {
    fill(x, y, w, h, theme.ink);
    fill(x + 1, y + 1, w - 2, h - 2, theme.bg2);
    fill(x + 3, y + h, 2, 2, theme.ink);
    fill(x + 4, y + h + 1, 1, 1, theme.bg2);
  }

  function person(x, y, color, theme) {
    fill(x + 2, y, 6, 6, theme.skin);
    fill(x + 1, y - 2, 8, 3, color);
    fill(x, y + 6, 10, 10, color);
    fill(x + 2, y + 8, 6, 1, theme.dark);
    fill(x + 3, y + 2, 1, 1, theme.dark);
    fill(x + 6, y + 2, 1, 1, theme.dark);
  }

  function backdrop(theme, t) {
    fill(0, 0, 80, 60, theme.bg);
    for (let y = 0; y < 60; y += 6) fill(0, y, 80, 1, theme.bg2);
    for (let y = 2; y < 60; y += 4) {
      for (let x = (y / 2) % 4 === 0 ? 1 : 3; x < 80; x += 4) {
        fill(x, y, 1, 1, theme.bg2);
      }
    }
    STARS.forEach(([x, y], i) => {
      const twinkle = (Math.floor(t * 18) + i) % 7;
      if (twinkle < 5) fill(x, y, 1, 1, theme.ink);
      if (twinkle === 1) star(x, y, theme.accent);
    });
    fill(0, 51, 80, 9, theme.dark);
    for (let x = 0; x < 80; x += 7) fill(x, 51, 3, 1, theme.bg2);
  }

  function frame(theme) {
    fill(0, 0, 80, 1, theme.accent);
    fill(0, 59, 80, 1, theme.accent);
    fill(0, 0, 1, 60, theme.accent);
    fill(79, 0, 1, 60, theme.accent);
    fill(0, 0, 2, 1, theme.dark);
    fill(78, 0, 2, 1, theme.dark);
    fill(0, 59, 2, 1, theme.dark);
    fill(78, 59, 2, 1, theme.dark);
  }

  function drawStudy(theme, t, f) {
    fill(14, 46, 52, 2, theme.dark);
    // 蠟燭
    fill(12, 36, 4, 10, theme.ink);
    fill(13, 34, 2, 2, theme.accent2);
    if (f % 3 !== 0) fill(13, 32, 2, 2, theme.accent);
    // 書本
    fill(24, 40, 34, 9, theme.accent);
    fill(26, 42, 30, 5, theme.ink);
    fill(40, 40, 2, 9, theme.dark);
    const flip = Math.abs(Math.sin(t * Math.PI * 3));
    const fw = Math.max(1, Math.round(13 * flip));
    fill(27, 42, fw, 4, theme.bg2);
    fill(53 - fw, 42, fw, 4, theme.bg2);
    for (let i = 0; i < 3; i += 1) fill(28, 43 + i, 10, 1, theme.accent2);
    // 漂浮星塵
    for (let i = 0; i < 7; i += 1) {
      const x = 22 + i * 6 + Math.round(Math.sin(t * 8 + i) * 2);
      const y = 30 - ((Math.floor(t * 26) + i * 5) % 18);
      star(x, y, i % 2 ? theme.accent : theme.accent2);
    }
  }

  function drawWork(theme, t) {
    fill(0, 50, 80, 10, theme.dark);
    // 鐵砧
    fill(26, 50, 28, 3, theme.dark);
    fill(30, 46, 20, 4, theme.ink);
    fill(34, 42, 12, 4, theme.accent);
    // 鎚子
    const angle = -1.1 + Math.abs(Math.sin(t * Math.PI * 4)) * 1.7;
    const px = 48;
    const py = 34;
    for (let i = 0; i < 11; i += 1) {
      fill(Math.round(px + Math.cos(angle) * i), Math.round(py + Math.sin(angle) * i), 1, 1, theme.ink);
    }
    const hx = Math.round(px + Math.cos(angle) * 12);
    const hy = Math.round(py + Math.sin(angle) * 12);
    fill(hx - 2, hy - 2, 5, 4, theme.accent);
    fill(hx - 1, hy - 3, 3, 1, theme.accent2);
    // 火花
    if (Math.sin(t * Math.PI * 4) > 0.85) {
      star(34, 40, theme.accent2);
      star(44, 40, theme.accent);
      star(39, 37, theme.ink);
    }
    // 金幣
    const bounce = Math.abs(Math.sin(t * Math.PI * 3));
    coin(58, 44 - Math.round(bounce * 6), theme);
    coin(64, 46 - Math.round(bounce * 4), theme);
    coin(70, 48, theme);
    for (let i = 0; i < 4; i += 1) fill(20 + i * 4, 52, 1, 1, theme.bg2);
  }

  function drawRest(theme, t) {
    disc(62, 12, 7, theme.accent2);
    disc(65, 10, 6, theme.bg);
    const breath = Math.round(Math.sin(t * Math.PI * 2));
    // 貓
    fill(30, 45, 20, 7 + breath, theme.accent2);
    fill(26, 40, 10, 8, theme.accent2);
    fill(26, 38, 2, 2, theme.accent2);
    fill(33, 38, 2, 2, theme.accent2);
    fill(28, 43, 1, 1, theme.dark);
    fill(32, 43, 1, 1, theme.dark);
    fill(29, 45, 1, 1, theme.accent);
    fill(50, 47, 4, 1, theme.accent2);
    fill(53, 45, 1, 2, theme.accent2);
    fill(53, 44, 2, 1, theme.accent2);
    // 睡眠 Z
    const zy = 34 - Math.round((t * 20) % 16);
    zGlyph(46, zy, theme.ink);
    zGlyph(52, zy - 6, theme.accent2);
    // 毯子
    fill(28, 51, 24, 3, theme.bg2);
    // 螢火
    for (let i = 0; i < 4; i += 1) {
      const x = 12 + i * 5 + Math.round(Math.sin(t * 6 + i) * 2);
      const y = 34 - ((Math.floor(t * 12) + i * 4) % 14);
      fill(x, y, 1, 1, theme.accent);
    }
  }

  function drawSocial(theme, t) {
    fill(18, 50, 44, 3, theme.dark);
    person(22, 38, theme.accent2, theme);
    person(50, 38, theme.accent, theme);
    const bob = Math.round(Math.sin(t * Math.PI * 2) * 2);
    bubble(10, 14 + bob, 18, 10, theme);
    bubble(46, 10 - bob, 20, 11, theme);
    fill(14, 18 + bob, 2, 2, theme.dark);
    fill(18, 18 + bob, 2, 2, theme.dark);
    fill(22, 18 + bob, 2, 2, theme.dark);
    fill(50, 14 - bob, 2, 2, theme.dark);
    fill(54, 14 - bob, 2, 2, theme.dark);
    fill(58, 14 - bob, 2, 2, theme.dark);
    for (let i = 0; i < 4; i += 1) {
      const x = 30 + i * 7 + Math.round(Math.sin(t * 5 + i) * 2);
      const y = 36 - ((Math.floor(t * 18) + i * 6) % 22);
      heart(x, y, i % 2 ? theme.accent : theme.accent2);
    }
  }

  function draw(category, t, now) {
    if (!ctx) return;
    const theme = THEMES[category] || THEMES.study;
    const f = Math.floor(now / 90);
    backdrop(theme, t);
    if (category === "work") drawWork(theme, t);
    else if (category === "rest") drawRest(theme, t);
    else if (category === "social") drawSocial(theme, t);
    else drawStudy(theme, t, f);
    frame(theme);
  }

  function play(category, options = {}) {
    if (!overlay || !ctx) return Promise.resolve();
    if (active) return active;

    const key = LABELS[category] ? category : "study";
    const reduced = options.reduced === true;
    const duration = reduced ? 180 : options.duration || 1250;
    const start = performance.now();
    let raf = 0;
    let timer = 0;
    let finished = false;

    overlay.dataset.category = key;
    kicker.textContent = LABELS[key][0];
    label.textContent = LABELS[key][1];
    bar.style.width = reduced ? "100%" : "0%";
    overlay.hidden = false;
    overlay.getBoundingClientRect();
    overlay.classList.add("is-open");

    if (typeof AudioEngine !== "undefined") AudioEngine.sfx(`pixel_${key}`);

    active = new Promise((resolve) => {
      const finish = () => {
        if (finished) return;
        finished = true;
        cancelAnimationFrame(raf);
        clearTimeout(timer);
        overlay.removeEventListener("pointerdown", onSkip);
        window.removeEventListener("keydown", onKey);
        overlay.classList.remove("is-open");
        setTimeout(() => {
          overlay.hidden = true;
          active = null;
          resolve();
        }, reduced ? 80 : 150);
      };

      const onSkip = (event) => {
        event.preventDefault();
        finish();
      };

      const onKey = (event) => {
        if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          finish();
        }
      };

      overlay.addEventListener("pointerdown", onSkip);
      window.addEventListener("keydown", onKey);

      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        draw(key, reduced ? 0.35 : t, now);
        bar.style.width = `${Math.round(t * 100)}%`;
        if (t < 1) raf = requestAnimationFrame(step);
        else finish();
      };

      draw(key, reduced ? 0.35 : 0, start);
      raf = requestAnimationFrame(step);
      timer = setTimeout(finish, duration + 600);
    });

    return active;
  }

  return { play };
})();
