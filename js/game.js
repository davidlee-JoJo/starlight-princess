/* 星願公主 — 遊戲主邏輯
   純前端、無外部依賴。 */

(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const rand = (n) => Math.floor(Math.random() * n);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = (n) => Number(n).toLocaleString("zh-Hant");
  const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const els = {
    screenTitle: $("#screen-title"),
    screenGame: $("#screen-game"),
    screenEnding: $("#screen-ending"),
    titleBg: $("#title-bg"),
    btnNew: $("#btn-new"),
    btnContinue: $("#btn-continue"),
    btnGalleryTitle: $("#btn-gallery-title"),
    btnSettingsTitle: $("#btn-settings-title"),

    turnChip: $("#turn-chip"),
    moneyValue: $("#money-value"),
    ageChip: $("#age-chip"),
    btnMusic: $("#btn-music"),
    btnLog: $("#btn-log"),
    btnSave: $("#btn-save"),
    btnSettings: $("#btn-settings"),

    portrait: $("#portrait"),
    moodBadge: $("#mood-badge"),
    portraitAge: $("#portrait-age"),
    daughterName: $("#daughter-name"),
    daughterSub: $("#daughter-sub"),
    stressValue: $("#stress-value"),
    stressBar: $("#stress-bar"),
    stressBarWrap: $("#stress-bar-wrap"),
    moodValue: $("#mood-value"),
    moodBar: $("#mood-bar"),
    moodBarWrap: $("#mood-bar-wrap"),
    stats: $("#stats"),
    fragmentCount: $("#fragment-count"),

    sceneA: $("#scene-a"),
    sceneB: $("#scene-b"),
    sceneLabel: $("#scene-label"),
    turnNow: $("#turn-now"),
    dialogue: $("#dialogue"),
    speaker: $("#speaker"),
    dialogueText: $("#dialogue-text"),
    srDialogue: $("#sr-dialogue"),
    btnContinueTurn: $("#btn-continue-turn"),
    summaryChips: $("#summary-chips"),

    tabs: $("#tabs"),
    activityList: $("#activity-list"),
    actionHint: $("#action-hint"),
    turnCounter: $("#turn-counter"),

    endingBg: $("#ending-bg"),
    endingTitle: $("#ending-title"),
    endingSub: $("#ending-sub"),
    endingText: $("#ending-text"),
    endingStats: $("#ending-stats"),
    btnEndingAgain: $("#btn-ending-again"),
    btnEndingGallery: $("#btn-ending-gallery"),
    btnEndingTitle: $("#btn-ending-title"),

    dialogNew: $("#dialog-new"),
    newForm: $("#new-form"),
    nameInput: $("#name-input"),
    blessingGrid: $("#blessing-grid"),
    dialogPrologue: $("#dialog-prologue"),
    prologueText: $("#prologue-text"),
    btnPrologueStart: $("#btn-prologue-start"),

    dialogEvent: $("#dialog-event"),
    eventIcon: $("#event-icon"),
    eventKicker: $("#event-kicker"),
    eventTitle: $("#event-title"),
    eventText: $("#event-text"),
    eventChoices: $("#event-choices"),
    eventResult: $("#event-result"),
    eventResultText: $("#event-result-text"),
    btnEventContinue: $("#btn-event-continue"),

    dialogSettings: $("#dialog-settings"),
    settingBgm: $("#setting-bgm"),
    settingSfx: $("#setting-sfx"),
    settingSpeed: $("#setting-speed"),
    settingTransitions: $("#setting-transitions"),
    btnResetSave: $("#btn-reset-save"),

    dialogGallery: $("#dialog-gallery"),
    galleryGrid: $("#gallery-grid"),
    galleryNote: $("#gallery-note"),

    dialogLog: $("#dialog-log"),
    logList: $("#log-list"),

    dialogEndingDetail: $("#dialog-ending-detail"),
    detailTitle: $("#detail-title"),
    detailCg: $("#detail-cg"),
    detailText: $("#detail-text"),

    dialogConfirm: $("#dialog-confirm"),
    confirmTitle: $("#confirm-title"),
    confirmText: $("#confirm-text"),
    btnConfirmYes: $("#btn-confirm-yes"),
    btnConfirmNo: $("#btn-confirm-no"),

    toast: $("#toast"),
  };

  let state = null;
  let settings = loadSettings();
  let busy = false;
  let waitingForContinue = false;
  let currentTab = "study";
  let pendingEvent = null;
  let lastEventResultText = "";
  let eventResolved = false;
  let typeTimer = null;
  let typeFullText = "";
  let toastTimer = null;
  let sceneIndex = 0;
  let currentScene = null;
  let portraitToken = 0;
  const portraitCache = new Map();
  let confirmCallback = null;

  /* ── 儲存與設定 ─────────────────────────── */

  function loadSettings() {
    const defaults = { bgm: true, sfx: true, speed: "normal", transitions: true };
    try {
      const raw = localStorage.getItem(GAME.settingsKey);
      return raw ? { ...defaults, ...JSON.parse(raw) } : defaults;
    } catch {
      return defaults;
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(GAME.settingsKey, JSON.stringify(settings));
    } catch {
      /* ignore */
    }
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(GAME.saveKey);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || data.version !== 1 || !data.stats) return null;
      return hydrateState(data);
    } catch {
      return null;
    }
  }

  function hydrateState(save) {
    if (!save) return save;
    save.flags = {
      noble: false,
      starlight: 0,
      catAdopted: false,
      catRoofSeen: false,
      catRescued: false,
      luluFriend: false,
      luluClose: false,
      ...(save.flags || {}),
    };
    save.seenEvents = Array.isArray(save.seenEvents) ? save.seenEvents : [];
    save.log = Array.isArray(save.log) ? save.log : [];
    save.eventSeenAt = save.eventSeenAt && typeof save.eventSeenAt === "object" ? save.eventSeenAt : {};
    save.dryTurns = Number.isFinite(save.dryTurns) ? save.dryTurns : 0;
    save.lastEventId = save.lastEventId || null;
    save.activityCounts = save.activityCounts && typeof save.activityCounts === "object" ? save.activityCounts : {};
    save.activityLastVariant =
      save.activityLastVariant && typeof save.activityLastVariant === "object"
        ? save.activityLastVariant
        : {};
    return save;
  }

  function persist() {
    if (!state) return;
    state.version = 1;
    state.savedAt = Date.now();
    try {
      localStorage.setItem(GAME.saveKey, JSON.stringify(state));
    } catch {
      /* localStorage may be unavailable */
    }
  }

  function loadGallery() {
    try {
      const raw = localStorage.getItem(GAME.galleryKey);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function unlockEnding(id) {
    const gallery = loadGallery();
    if (!gallery.includes(id)) {
      gallery.push(id);
      try {
        localStorage.setItem(GAME.galleryKey, JSON.stringify(gallery));
      } catch {
        /* ignore */
      }
    }
  }

  /* ── 小工具 ─────────────────────────────── */

  function toast(message, duration = 2200) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), duration);
  }

  function replaceName(text) {
    return String(text).replaceAll("{name}", state ? state.name : "星璃");
  }

  function turnInfo(turn) {
    const year = 1 + Math.floor((turn - 1) / 6);
    const m1 = ((turn - 1) % 6) * 2 + 1;
    const m2 = m1 + 1;
    const age = clamp(10 + Math.floor(turn / 6), 10, 18);
    return { year, m1, m2, age };
  }

  function stageForAge(age) {
    return age <= 12 ? "child" : age <= 15 ? "teen" : "adult";
  }

  function subtitleForAge(age) {
    if (age <= 12) return "見習星之少女";
    if (age <= 15) return "星丘的見習冒險者";
    return "即將啟程的星之少女";
  }

  function defaultMood() {
    if (!state) return "neutral";
    if (state.stress >= 75 || state.mood <= 30) return "sad";
    if (state.mood >= 78) return "happy";
    return "neutral";
  }

  function activityLock(activity) {
    if (!state) return "";
    if (activity.cost && state.money < activity.cost) {
      return `金錢不足（需要 ${activity.cost} G）`;
    }
    if (activity.requires) {
      for (const [key, value] of Object.entries(activity.requires)) {
        if (key === "money") {
          if (state.money < value) return `金錢不足（需要 ${value} G）`;
        } else if (key === "starlight") {
          if ((state.flags.starlight || 0) < value) return `需要星之碎片 ${value} 枚`;
        } else if ((state.stats[key] || 0) < value) {
          return `需要${STAT_LABELS[key] || key} ${value}`;
        }
      }
    }
    return "";
  }

  function choiceLock(choice) {
    if (!choice.requires) return "";
    for (const [key, value] of Object.entries(choice.requires)) {
      if (key === "money") {
        if (state.money < value) return `需要 ${value} G`;
      } else if (key === "starlight") {
        if ((state.flags.starlight || 0) < value) return `需要星之碎片 ${value} 枚`;
      } else if ((state.stats[key] || 0) < value) {
        return `需要${STAT_LABELS[key] || key} ${value}`;
      }
    }
    return "";
  }

  function applyGain(stat, base, mult) {
    let gain = base * mult;
    const current = state.stats[stat];
    if (current >= 90) gain *= 0.4;
    else if (current >= 75) gain *= 0.7;
    return Math.max(1, Math.round(gain));
  }

  function effectSummary(deltas, moneyDelta, stressDelta, moodDelta) {
    const parts = [];
    for (const [key, value] of Object.entries(deltas)) {
      if (!value) continue;
      if (key === "starlight") {
        parts.push(`星之碎片 ${value > 0 ? "+" : ""}${value}`);
      } else if (STAT_LABELS[key]) {
        parts.push(`${STAT_LABELS[key]} ${value > 0 ? "+" : ""}${value}`);
      }
    }
    if (moneyDelta) parts.push(`金錢 ${moneyDelta > 0 ? "+" : ""}${moneyDelta} G`);
    if (stressDelta) parts.push(`壓力 ${stressDelta > 0 ? "+" : ""}${stressDelta}`);
    if (moodDelta) parts.push(`心情 ${moodDelta > 0 ? "+" : ""}${moodDelta}`);
    return parts.join("、");
  }

  function prefersInstant() {
    return settings.speed === "instant" || reducedMotion();
  }

  function cgBackground(cg) {
    return ART_FINAL
      ? `url('assets/img/cg/${cg}.webp')`
      : `url('assets/img/cg/${cg}.svg')`;
  }

  function setTitleBackground() {
    els.titleBg.style.backgroundImage = ART_FINAL
      ? "url('assets/img/bg/bg_title.webp')"
      : "url('assets/img/bg/bg_title.svg')";
  }

  /* ── 初始化 ─────────────────────────────── */

  function init() {
    buildBlessings();
    bindEvents();
    applySettingsToUI();
    setTitleBackground();
    AudioEngine.setSettings(settings);
    updateMusicButton();
    updateTitle();
  }

  function buildBlessings() {
    els.blessingGrid.innerHTML = BLESSINGS.map(
      (b, index) => `
      <label class="blessing-option">
        <input type="radio" name="blessing" value="${b.id}" ${index === 0 ? "checked" : ""}>
        <span class="blessing-icon"><img src="assets/img/ui/icons/${b.icon}.webp" alt="" width="25" height="25"></span>
        <span>
          <span class="blessing-name">${esc(b.name)}</span>
          <span class="blessing-desc">${esc(b.desc)}</span>
        </span>
      </label>`
    ).join("");
  }

  function applySettingsToUI() {
    els.settingBgm.checked = !!settings.bgm;
    els.settingSfx.checked = !!settings.sfx;
    els.settingSpeed.value = settings.speed || "normal";
    els.settingTransitions.checked = settings.transitions !== false;
  }

  function updateMusicButton() {
    els.btnMusic.setAttribute("aria-pressed", String(!!settings.bgm));
    els.btnMusic.title = settings.bgm ? "關閉音樂" : "開啟音樂";
  }

  function updateTitle() {
    const save = loadSave();
    if (save) {
      els.btnContinue.disabled = false;
      els.btnContinue.textContent = save.finished ? "重溫結局" : "繼續旅程";
    } else {
      els.btnContinue.disabled = true;
      els.btnContinue.textContent = "繼續旅程";
    }
  }

  /* ── 事件綁定 ───────────────────────────── */

  function bindEvents() {
    els.btnNew.addEventListener("click", openNewGame);
    els.btnContinue.addEventListener("click", continueGame);
    els.btnGalleryTitle.addEventListener("click", openGallery);
    els.btnSettingsTitle.addEventListener("click", openSettings);
    els.btnSettings.addEventListener("click", openSettings);
    els.btnMusic.addEventListener("click", toggleMusic);
    els.btnLog.addEventListener("click", openLog);
    els.btnSave.addEventListener("click", () => {
      persist();
      toast("已儲存目前的旅程。");
      AudioEngine.sfx("confirm");
    });

    els.btnContinueTurn.addEventListener("click", continueTurn);
    els.dialogue.addEventListener("click", skipTypewriter);
    els.dialogue.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        skipTypewriter();
      }
    });

    els.tabs.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-cat]");
      if (!tab) return;
      currentTab = tab.dataset.cat;
      AudioEngine.sfx("click");
      renderTabs();
      renderActivities();
    });

    els.tabs.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const index = CATEGORIES.findIndex((c) => c.id === currentTab);
      const dir = event.key === "ArrowRight" ? 1 : -1;
      const next = (index + dir + CATEGORIES.length) % CATEGORIES.length;
      currentTab = CATEGORIES[next].id;
      renderTabs();
      renderActivities();
      const tab = document.getElementById(`tab-${currentTab}`);
      if (tab) tab.focus();
    });

    els.activityList.addEventListener("click", (event) => {
      const card = event.target.closest("[data-activity]");
      if (!card) return;
      chooseActivity(card.dataset.activity);
    });

    els.newForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = els.nameInput.value.trim();
      if (!name || name.length > 8) {
        toast("名字需要 1–8 個字。");
        els.nameInput.focus();
        return;
      }
      const blessing = $('input[name="blessing"]:checked', els.newForm)?.value || "wisdom";
      els.dialogNew.close();
      startNewGame(name, blessing);
    });

    els.btnPrologueStart.addEventListener("click", () => {
      els.dialogPrologue.close();
      busy = false;
      state.portraitMood = defaultMood();
      setScene("home_day");
      renderPortrait(true);
      say(
        "旁白",
        `第 1 年開始了。${state.name}今年 10 歲。這個月，你想讓她做些什麼？`
      );
      showContinue(false);
      persist();
      AudioEngine.sfx("confirm");
    });

    $$("[data-close]").forEach((button) => {
      button.addEventListener("click", () => {
        const dialog = document.getElementById(button.dataset.close);
        if (dialog) dialog.close();
      });
    });

    els.eventChoices.addEventListener("click", (event) => {
      const button = event.target.closest("[data-choice]");
      if (!button || button.disabled) return;
      resolveChoice(Number(button.dataset.choice));
    });

    els.btnEventContinue.addEventListener("click", finishEvent);
    els.dialogEvent.addEventListener("cancel", (event) => {
      event.preventDefault();
      toast("請先做出選擇。");
    });

    els.settingBgm.addEventListener("change", () => {
      settings.bgm = els.settingBgm.checked;
      saveSettings();
      AudioEngine.setSettings(settings);
      if (settings.bgm) AudioEngine.unlock();
      updateMusicButton();
    });

    els.settingSfx.addEventListener("change", () => {
      settings.sfx = els.settingSfx.checked;
      saveSettings();
      AudioEngine.setSettings(settings);
      if (settings.sfx) AudioEngine.sfx("click");
    });

    els.settingSpeed.addEventListener("change", () => {
      settings.speed = els.settingSpeed.value;
      saveSettings();
    });

    els.settingTransitions.addEventListener("change", () => {
      settings.transitions = els.settingTransitions.checked;
      saveSettings();
    });

    els.btnResetSave.addEventListener("click", () => {
      askConfirm(
        "清除目前存檔？",
        "這會刪除目前的養成進度，但不會清除已解鎖的結局畫廊。",
        () => {
          try {
            localStorage.removeItem(GAME.saveKey);
          } catch {
            /* ignore */
          }
          state = null;
          els.dialogSettings.close();
          goTitle();
          toast("存檔已清除。");
        },
        "清除存檔"
      );
    });

    els.galleryGrid.addEventListener("click", (event) => {
      const card = event.target.closest("[data-ending]");
      if (!card) return;
      if (card.dataset.locked === "true") {
        toast("這個結局尚未解鎖。");
        AudioEngine.sfx("error");
        return;
      }
      const ending = ENDINGS.find((e) => e.id === card.dataset.ending);
      if (ending) showEndingDetail(ending);
    });

    els.btnEndingAgain.addEventListener("click", () => {
      AudioEngine.sfx("click");
      showNewDialog();
    });
    els.btnEndingGallery.addEventListener("click", openGallery);
    els.btnEndingTitle.addEventListener("click", goTitle);

    els.btnConfirmYes.addEventListener("click", () => {
      const callback = confirmCallback;
      confirmCallback = null;
      els.dialogConfirm.close();
      if (callback) callback();
    });
    els.btnConfirmNo.addEventListener("click", () => {
      confirmCallback = null;
      els.dialogConfirm.close();
    });
    els.dialogConfirm.addEventListener("close", () => {
      confirmCallback = null;
    });

    document.addEventListener(
      "pointerdown",
      () => {
        AudioEngine.unlock();
      },
      { once: true }
    );
  }

  /* ── 畫面切換 ───────────────────────────── */

  function showScreen(name) {
    els.screenTitle.hidden = name !== "title";
    els.screenGame.hidden = name !== "game";
    els.screenEnding.hidden = name !== "ending";
    if (name === "title") updateTitle();
  }

  function goTitle() {
    showScreen("title");
    document.title = "星願公主 · Starlight Princess";
    currentScene = null;
    busy = false;
    waitingForContinue = false;
    updateTitle();
  }

  function openNewGame() {
    const save = loadSave();
    if (save && !save.finished) {
      askConfirm(
        "開始新的旅程？",
        "目前的存檔會被覆蓋。你確定要重新開始嗎？",
        showNewDialog,
        "重新開始"
      );
    } else {
      showNewDialog();
    }
  }

  function showNewDialog() {
    els.nameInput.value = "星璃";
    const first = $('input[name="blessing"]', els.newForm);
    if (first) first.checked = true;
    if (!els.dialogNew.open) els.dialogNew.showModal();
    setTimeout(() => els.nameInput.focus(), 50);
  }

  function startNewGame(name, blessingId) {
    const blessing = BLESSINGS.find((b) => b.id === blessingId) || BLESSINGS[0];
    const stats = { ...INITIAL_STATS };
    for (const [key, value] of Object.entries(blessing.effects)) {
      stats[key] = clamp(stats[key] + value, 0, 100);
    }

    state = {
      version: 1,
      name,
      blessing: blessing.id,
      turn: 1,
      stats,
      stress: GAME.startStress,
      mood: GAME.startMood,
      money: GAME.startMoney,
      flags: {
        noble: false,
        starlight: 0,
        catAdopted: false,
        catRoofSeen: false,
        catRescued: false,
        luluFriend: false,
        luluClose: false,
      },
      seenEvents: [],
      eventSeenAt: {},
      dryTurns: 0,
      lastEventId: null,
      activityCounts: {},
      activityLastVariant: {},
      log: [],
      portraitMood: "surprised",
      lastResult: null,
      pendingEvent: null,
      finished: false,
      endingId: null,
      createdAt: Date.now(),
    };

    busy = false;
    waitingForContinue = false;
    currentTab = "study";
    currentScene = null;
    showScreen("game");
    renderAll();
    resetScene();
    setScene("night");
    setPortrait("child", "surprised");
    say(
      "旁白",
      `流星墜落的那一夜，你遇見了${state.name}。她抬頭看著你，眼睛像兩顆剛誕生的星星。`
    );
    showContinue(false);
    persist();

    els.prologueText.innerHTML = `
      <p>八年前，你在星丘上發現了一個女孩。你替她取名為「${esc(state.name)}」。她坐在隕石坑裡，懷裡抱著一枚發光的碎片，抬頭看著你，眼睛像兩顆剛誕生的星星。</p>
      <p>星之守門人說，她背負著星辰的祝福，也背負著自己的選擇。你決定收養她，給她一個家，讓她用自己的方式長大。</p>
      <p>八年後，她會成為什麼樣的人？</p>`;

    if (!els.dialogPrologue.open) els.dialogPrologue.showModal();
    AudioEngine.sfx("event");
  }

  function continueGame() {
    const save = loadSave();
    if (!save) {
      toast("目前沒有可以繼續的存檔。");
      updateTitle();
      return;
    }
    state = save;
    busy = false;
    waitingForContinue = !!state.lastResult && !state.pendingEvent && !state.finished;
    currentTab = "study";
    currentScene = null;
    showScreen("game");
    renderAll();
    resetScene();

    if (state.finished) {
      const ending = ENDINGS.find((e) => e.id === state.endingId) || determineEnding();
      showEnding(ending);
      return;
    }

    if (state.pendingEvent) {
      const ev = rehydrateEvent(state.pendingEvent);
      if (ev) {
        waitingForContinue = false;
        setScene(EVENT_SCENES[ev.id] || "home_day");
        setTimeout(
          () => showEvent({ kind: state.pendingEvent.kind, id: ev.id, data: ev }),
          300
        );
        return;
      }
    }

    if (state.lastResult) {
      setScene(state.lastResult.scene || "home_day");
      setPortrait(stageForAge(turnInfo(state.turn).age), state.portraitMood || "neutral");
      say("旁白", state.lastResult.text || "歡迎回來。");
      renderSummary(state.lastResult);
      showContinue(true);
    } else {
      setScene("home_day");
      state.portraitMood = defaultMood();
      renderPortrait(true);
      say(
        "旁白",
        `歡迎回來。第 ${turnInfo(state.turn).year} 年，${state.name}今年 ${turnInfo(state.turn).age} 歲。`
      );
      showContinue(false);
    }
  }

  /* ── 繪製 ───────────────────────────────── */

  function renderAll() {
    if (!state) return;
    renderTopbar();
    renderPortrait();
    renderMeters();
    renderStats();
    renderFragments();
    renderTabs();
    renderActivities();
    renderSummary(state.lastResult);
    updateActionHint();
    updateTurnCounter();
    showContinue(!!state.lastResult && !state.pendingEvent && !state.finished);
    if (state.lastResult) setScene(state.lastResult.scene || "home_day");
  }

  function renderTopbar() {
    if (!state) return;
    const info = turnInfo(state.turn);
    els.turnChip.textContent = `第 ${info.year} 年 · ${info.m1}–${info.m2} 月`;
    els.moneyValue.textContent = fmt(state.money);
    els.ageChip.textContent = `${info.age} 歲`;
    els.turnNow.textContent = String(Math.min(state.turn, GAME.totalTurns));
  }

  function renderPortrait(force = false) {
    if (!state) return;
    const info = turnInfo(state.turn);
    const mood = state.portraitMood || "neutral";
    const stage = stageForAge(info.age);
    els.moodBadge.textContent = MOOD_LABELS[mood] || "平靜";
    els.portraitAge.textContent = `${info.age} 歲`;
    els.daughterName.textContent = state.name;
    els.daughterSub.textContent = subtitleForAge(info.age);
    setPortrait(stage, mood, force);
  }

  function setPortrait(stage, mood, force = false) {
    const key = `${stage}_${mood}`;
    const img = els.portrait;
    if (!force && img.dataset.key === key) return;
    img.dataset.key = key;
    const svg = `assets/img/portraits/portrait_${key}.svg`;
    const webp = `assets/img/portraits/portrait_${key}.webp`;
    const token = ++portraitToken;
    img.onload = null;
    img.onerror = null;
    img.classList.add("is-changing");
    img.alt = state ? `${state.name}，${MOOD_LABELS[mood] || ""}` : "星璃";

    if (!ART_FINAL) {
      img.src = svg;
      portraitCache.set(key, svg);
    } else if (portraitCache.has(key)) {
      img.src = portraitCache.get(key);
    } else {
      img.onload = () => {
        if (token !== portraitToken) return;
        img.onload = null;
        portraitCache.set(key, webp);
      };
      img.onerror = () => {
        if (token !== portraitToken) return;
        img.onerror = null;
        portraitCache.set(key, svg);
        img.src = svg;
      };
      img.src = webp;
    }

    setTimeout(() => img.classList.remove("is-changing"), 180);
  }

  function renderMeters() {
    if (!state) return;
    els.stressValue.textContent = state.stress;
    els.moodValue.textContent = state.mood;
    els.stressValue.style.color = state.stress >= 80 ? "var(--rose)" : "";
    els.stressBar.style.width = `${state.stress}%`;
    els.moodBar.style.width = `${state.mood}%`;
    els.stressBarWrap.setAttribute("aria-valuenow", state.stress);
    els.moodBarWrap.setAttribute("aria-valuenow", state.mood);
  }

  function renderStats(deltas = {}) {
    if (!state) return;
    if (!els.stats.children.length) {
      els.stats.innerHTML = STAT_DEFS.map(
        (s) => `
        <div class="stat-row" data-stat="${s.id}">
          <img src="assets/img/ui/icons/${s.icon}.webp" alt="" width="18" height="18">
          <span class="stat-name">${esc(s.name)}</span>
          <div class="stat-track" role="progressbar" aria-label="${esc(s.name)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${state.stats[s.id]}">
            <span class="stat-fill" style="width:${state.stats[s.id]}%;--stat-color:${s.color}"></span>
          </div>
          <span class="stat-value">${state.stats[s.id]}</span>
        </div>`
      ).join("");
    }

    for (const s of STAT_DEFS) {
      const row = els.stats.querySelector(`[data-stat="${s.id}"]`);
      if (!row) continue;
      const value = state.stats[s.id];
      row.querySelector(".stat-fill").style.width = `${value}%`;
      row.querySelector(".stat-fill").style.setProperty("--stat-color", s.color);
      row.querySelector(".stat-value").textContent = value;
      row.querySelector(".stat-track").setAttribute("aria-valuenow", value);
      if (deltas[s.id]) showDelta(row, deltas[s.id]);
    }
  }

  function showDelta(row, delta) {
    if (!delta) return;
    const el = document.createElement("span");
    el.className = `stat-delta${delta < 0 ? " neg" : ""}`;
    el.textContent = `${delta > 0 ? "+" : ""}${delta}`;
    row.appendChild(el);
    setTimeout(() => el.remove(), 1400);
  }

  function renderFragments() {
    if (!state) return;
    const n = state.flags.starlight || 0;
    els.fragmentCount.textContent = `${n} / 3`;
  }

  function renderTabs() {
    els.tabs.innerHTML = CATEGORIES.map(
      (c) => `
      <button class="tab" id="tab-${c.id}" type="button" role="tab" data-cat="${c.id}"
        aria-selected="${currentTab === c.id}" aria-controls="activity-list" tabindex="${currentTab === c.id ? "0" : "-1"}">
        ${esc(c.name)}
      </button>`
    ).join("");
    els.activityList.setAttribute("aria-labelledby", `tab-${currentTab}`);
  }

  function renderActivities() {
    if (!state) return;
    const list = ACTIVITIES.filter((a) => a.cat === currentTab);
    els.activityList.innerHTML = list
      .map((a) => {
        const lock = activityLock(a);
        const tags = [];
        for (const [key, value] of Object.entries(a.gains)) {
          if (value > 0) tags.push(`+${STAT_LABELS[key]} ${value}`);
        }
        if (a.stress) tags.push(a.stress > 0 ? `壓力 +${a.stress}` : `壓力 ${a.stress}`);
        if (a.mood) tags.push(a.mood > 0 ? `心情 +${a.mood}` : `心情 ${a.mood}`);
        if (a.risk) tags.push("有風險");
        const shownTags = tags.slice(0, 4);
        if (tags.length > 4) shownTags.push("…");
        const moneyLabel = a.cost
          ? `<span class="activity-money cost">−${a.cost} G</span>`
          : a.earn
          ? `<span class="activity-money earn">+${a.earn} G</span>`
          : `<span class="activity-money">免費</span>`;

        return `
          <button class="activity-card${lock ? " is-locked" : ""}" type="button"
            data-activity="${a.id}" aria-disabled="${lock ? "true" : "false"}"
            aria-label="${esc(a.name)}${lock ? `，不可用：${esc(lock)}` : ""}">
            <span class="activity-icon"><img src="assets/img/ui/icons/${a.icon}.webp" alt="" width="30" height="30"></span>
            <span class="activity-body">
              <span class="activity-title-row">
                <span class="activity-name">${esc(a.name)}</span>
                ${moneyLabel}
              </span>
              <span class="activity-desc">${esc(a.desc)}</span>
              <span class="activity-tags">
                ${lock ? `<span class="tag lock">${esc(lock)}</span>` : ""}
                ${shownTags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}
              </span>
            </span>
          </button>`;
      })
      .join("");
    els.activityList.classList.toggle("is-busy", busy || waitingForContinue);
  }

  function updateActionHint() {
    const cat = CATEGORIES.find((c) => c.id === currentTab);
    els.actionHint.textContent = cat ? cat.hint : "";
  }

  function updateTurnCounter() {
    if (!state) return;
    els.turnCounter.textContent = `第 ${state.turn} / ${GAME.totalTurns} 回合`;
  }

  function renderSummary(result) {
    if (!result) {
      els.summaryChips.innerHTML = `<span class="summary-empty">選擇一項活動，開始這個月的生活。</span>`;
      return;
    }
    const chips = [];
    for (const [key, value] of Object.entries(result.deltas || {})) {
      if (!value) continue;
      chips.push(
        `<span class="summary-chip ${value > 0 ? "pos" : "neg"}">${esc(STAT_LABELS[key] || key)} ${value > 0 ? "+" : ""}${value}</span>`
      );
    }
    if (result.moneyDelta) {
      chips.push(
        `<span class="summary-chip ${result.moneyDelta > 0 ? "gold" : "neg"}">金錢 ${result.moneyDelta > 0 ? "+" : ""}${result.moneyDelta} G</span>`
      );
    }
    if (result.stressDelta) {
      chips.push(
        `<span class="summary-chip ${result.stressDelta > 0 ? "neg" : "pos"}">壓力 ${result.stressDelta > 0 ? "+" : ""}${result.stressDelta}</span>`
      );
    }
    if (result.moodDelta) {
      chips.push(
        `<span class="summary-chip ${result.moodDelta > 0 ? "pos" : "neg"}">心情 ${result.moodDelta > 0 ? "+" : ""}${result.moodDelta}</span>`
      );
    }
    if (result.illness) {
      chips.push(`<span class="summary-chip neg">身體不適</span>`);
    }
    if (result.micro) {
      chips.push(`<span class="summary-chip micro">✦ 小插曲</span>`);
    }
    els.summaryChips.innerHTML = chips.length
      ? chips.join("")
      : `<span class="summary-empty">這個月平靜地過去了。</span>`;
  }

  function showContinue(show) {
    els.btnContinueTurn.hidden = !show;
  }

  /* ── 場景與對話 ─────────────────────────── */

  function resetScene() {
    currentScene = null;
    els.sceneA.classList.remove("active");
    els.sceneB.classList.remove("active");
    els.sceneA.style.backgroundImage = "";
    els.sceneB.style.backgroundImage = "";
    sceneIndex = 0;
  }

  function setScene(key) {
    if (!state) return;
    const scene = SCENES[key] || SCENES.home_day;
    if (currentScene === key) {
      els.sceneLabel.textContent = scene.name;
      return;
    }
    currentScene = key;
    const layer = sceneIndex++ % 2 === 0 ? els.sceneA : els.sceneB;
    const other = layer === els.sceneA ? els.sceneB : els.sceneA;
    layer.style.backgroundImage = ART_FINAL
      ? `url('assets/img/bg/${scene.bg}.webp')`
      : `url('assets/img/bg/${scene.bg}.svg')`;
    els.sceneLabel.textContent = scene.name;
    requestAnimationFrame(() => {
      layer.classList.add("active");
      other.classList.remove("active");
    });
  }

  function skipTypewriter() {
    clearTimeout(typeTimer);
    els.dialogueText.textContent = typeFullText;
  }

  function say(speaker, text) {
    clearTimeout(typeTimer);
    els.speaker.textContent = speaker;
    typeFullText = String(text);
    els.dialogueText.textContent = "";
    els.srDialogue.textContent = typeFullText;
    if (prefersInstant()) {
      els.dialogueText.textContent = typeFullText;
      return;
    }
    const delay = settings.speed === "slow" ? 52 : settings.speed === "fast" ? 14 : 26;
    let index = 0;
    const tick = () => {
      els.dialogueText.textContent = typeFullText.slice(0, ++index);
      if (index < typeFullText.length) typeTimer = setTimeout(tick, delay);
    };
    tick();
  }

  /* ── 活動 ───────────────────────────────── */

  async function chooseActivity(id) {
    if (!state || busy || state.finished) return;
    if (waitingForContinue) {
      toast("請先點「繼續」進入下一個月。");
      return;
    }
    if (state.pendingEvent) {
      toast("請先處理目前的事件。");
      return;
    }
    const activity = ACTIVITIES.find((a) => a.id === id);
    if (!activity) return;
    const lock = activityLock(activity);
    if (lock) {
      toast(lock);
      AudioEngine.sfx("error");
      return;
    }

    busy = true;
    els.activityList.classList.add("is-busy");
    showContinue(false);
    AudioEngine.sfx("confirm");

    const result = applyActivity(activity);
    state.lastResult = result;
    state.portraitMood = result.portraitMood;

    if (settings.transitions !== false && typeof PixelTransition !== "undefined") {
      try {
        await PixelTransition.play(activity.cat, { reduced: reducedMotion() });
      } catch {
        /* 過場失敗不應中斷遊戲 */
      }
    }

    const event = determineEvent(activity, result);
    if (!event) applyMicroEvent(activity, result);

    setScene(activity.scene);
    renderPortrait(true);
    renderTopbar();
    renderMeters();
    renderStats(result.deltas);
    renderFragments();
    renderSummary(result);
    say("旁白", result.text);
    addLog(`第 ${state.turn} 回合 · ${activity.name}`, result.logText);

    if (event) {
      state.pendingEvent = { kind: event.kind, id: event.id };
      persist();
      setTimeout(() => {
        showEvent(event);
      }, 720);
    } else {
      busy = false;
      waitingForContinue = true;
      els.activityList.classList.add("is-busy");
      showContinue(true);
      persist();
    }

    AudioEngine.sfx("stat");
  }

  function pickActivityText(activity, count) {
    const narratePool = Array.isArray(activity.narrate) ? activity.narrate : [activity.narrate];
    const quotePool = Array.isArray(activity.quote) ? activity.quote : [activity.quote];
    const last = state.activityLastVariant?.[activity.id] || {};

    let narrateIndex = rand(narratePool.length);
    if (narratePool.length > 1 && narrateIndex === last.narrate) {
      narrateIndex = (narrateIndex + 1 + rand(narratePool.length - 1)) % narratePool.length;
    }

    let quoteIndex = rand(quotePool.length);
    if (quotePool.length > 1 && quoteIndex === last.quote) {
      quoteIndex = (quoteIndex + 1 + rand(quotePool.length - 1)) % quotePool.length;
    }

    if (narrateIndex === last.narrate && quoteIndex === last.quote) {
      quoteIndex = (quoteIndex + 1) % quotePool.length;
    }

    state.activityLastVariant[activity.id] = { narrate: narrateIndex, quote: quoteIndex };

    return {
      narrate: narratePool[narrateIndex],
      quote: quotePool[quoteIndex],
      narrateIndex,
      quoteIndex,
      flavors: pickFlavorLines(activity, count),
    };
  }

  function pickFlavorLines(activity, count) {
    const stage = stageForAge(turnInfo(state.turn).age);
    const moodBand = state.mood >= 75 ? "happy" : state.mood <= 30 ? "sad" : null;
    const used = new Set();
    const lines = [];

    const add = (pool, chance) => {
      if (!pool || lines.length >= 1 || Math.random() >= chance) return;
      const available = pool.filter((line) => !used.has(line));
      if (!available.length) return;
      const line = available[rand(available.length)];
      used.add(line);
      lines.push(line);
    };

    if (count === 1) add(ACTIVITY_FLAVOR.repeat.first, 0.8);
    else if (count >= 6) add(ACTIVITY_FLAVOR.repeat.sixth, 0.7);
    else if (count >= 3) add(ACTIVITY_FLAVOR.repeat.third, 0.6);

    if (moodBand) add(ACTIVITY_FLAVOR.mood[moodBand], 0.55);
    if (state.stress >= 70) add(ACTIVITY_FLAVOR.stress.high, 0.7);
    add(ACTIVITY_FLAVOR.stage[stage], 0.35);
    add(ACTIVITY_FLAVOR.category[activity.cat], 0.25);

    return lines;
  }

  function applyActivity(activity) {
    const before = { stress: state.stress, mood: state.mood, money: state.money };
    const activityCount = (state.activityCounts[activity.id] || 0) + 1;
    state.activityCounts[activity.id] = activityCount;
    const moodMult = state.mood >= 75 ? 1.15 : state.mood <= 30 ? 0.85 : 1;
    const stressMult = state.stress >= 80 ? 0.7 : 1;
    const deltas = {};

    for (const [key, base] of Object.entries(activity.gains || {})) {
      const gain = applyGain(key, base, moodMult * stressMult);
      state.stats[key] = clamp(state.stats[key] + gain, 0, 100);
      deltas[key] = gain;
    }

    if (activity.earn) state.money += activity.earn;
    if (activity.cost) state.money = Math.max(0, state.money - activity.cost);
    if (activity.stress) state.stress = clamp(state.stress + activity.stress, 0, 100);
    if (activity.mood) state.mood = clamp(state.mood + activity.mood, 0, 100);
    if (activity.flags) Object.assign(state.flags, activity.flags);

    let riskText = "";
    let riskHappened = false;
    if (activity.risk && Math.random() < activity.risk.chance) {
      riskHappened = true;
      riskText = activity.risk.text;
      for (const [key, value] of Object.entries(activity.risk.effects)) {
        if (STAT_LABELS[key]) {
          state.stats[key] = clamp(state.stats[key] + value, 0, 100);
          deltas[key] = (deltas[key] || 0) + value;
        } else if (key === "stress") {
          state.stress = clamp(state.stress + value, 0, 100);
        } else if (key === "mood") {
          state.mood = clamp(state.mood + value, 0, 100);
        } else if (key === "money") {
          state.money = Math.max(0, state.money + value);
        }
      }
    }

    const stressDelta = state.stress - before.stress;
    const moodDelta = state.mood - before.mood;
    const moneyDelta = state.money - before.money;

    let portraitMood = "neutral";
    if (state.stress >= 75 || state.mood <= 30) portraitMood = "sad";
    else if (activity.cat === "rest" || state.mood >= 78 || (activity.mood || 0) >= 5) portraitMood = "happy";
    if (activity.cat === "work" && state.stress >= 60) portraitMood = "sad";
    if (riskHappened) portraitMood = "angry";

    const variant = pickActivityText(activity, activityCount);
    const flavorText = variant.flavors.length ? `\n\n${variant.flavors.join("\n")}` : "";
    const text = `${variant.narrate}${flavorText}\n\n「${variant.quote}」${riskText ? `\n\n${riskText}` : ""}`;
    const summary = effectSummary(deltas, moneyDelta, stressDelta, moodDelta);
    const logText = `${variant.narrate}${variant.flavors.length ? ` ${variant.flavors.join(" ")}` : ""}${riskText ? ` ${riskText}` : ""}${summary ? `（${summary}）` : ""}`;

    return {
      activityId: activity.id,
      activityName: activity.name,
      scene: activity.scene,
      text,
      logText,
      variant: {
        narrate: variant.narrateIndex,
        quote: variant.quoteIndex,
        flavors: variant.flavors,
      },
      deltas,
      moneyDelta,
      stressDelta,
      moodDelta,
      portraitMood,
      risk: riskHappened,
      illness: state.stress >= 90,
    };
  }

  /* ── 事件 ───────────────────────────────── */

  const EVENT_SCENES = {
    stray_cat: "home_day",
    merchant: "town",
    meteor: "night",
    thief: "town",
    noble_letter: "castle",
    church_task: "church",
    fairy: "forest",
    festival: "town",
    black_cat: "home_night",
    bookstore: "town",
    tournament: "castle",
    friend: "home_day",
    star_whisper: "home_night",
    rain: "home_day",
    tea: "home_day",
    forbidden_book: "home_day",
    observatory_night: "night",
    magic_outburst: "home_night",
    poetry_recital: "town",
    lost_wallet: "town",
    shop_recommendation: "town",
    warehouse_accident: "town",
    merchant_caravan: "town",
    dream_sea: "night",
    hot_spring: "home_day",
    cat_roof: "home_night",
    garden_nap: "home_day",
    cat_gift: "home_day",
    street_poet: "town",
    charity_bazaar: "church",
    ball_invitation: "castle",
    lulu_letter: "home_day",
    lulu_wedding: "church",
    illness: "home_night",
    star1: "forest",
    star2: "town",
    star3: "night",
    birthday12: "home_day",
    birthday24: "home_day",
    birthday36: "night",
  };

  function requirementsMet(requirements) {
    if (!requirements) return true;
    for (const [key, value] of Object.entries(requirements)) {
      if (key === "money") {
        if (state.money < value) return false;
      } else if (key === "starlight") {
        if ((state.flags.starlight || 0) < value) return false;
      } else if (key === "mood") {
        if (state.mood < value) return false;
      } else if (key === "stress") {
        if (state.stress < value) return false;
      } else if (key === "flags") {
        if (!flagsMatch(value, true)) return false;
      } else if ((state.stats[key] || 0) < value) {
        return false;
      }
    }
    return true;
  }

  function flagsMatch(expected, fallback = true) {
    if (!expected) return true;
    return Object.entries(expected).every(([key, value]) => {
      const actual = !!state.flags[key];
      return actual === (value === undefined ? fallback : !!value);
    });
  }

  function resetEventPity() {
    if (!state) return;
    state.dryTurns = 0;
    state.lastEventId = null;
  }

  function eventCategoryName(cat) {
    const found = CATEGORIES.find((category) => category.id === cat);
    return found ? found.name : "";
  }

  function eventWeight(event, activity) {
    let weight = event.weight ?? 1;
    if (event.cat === activity.cat) weight *= 2;
    else if (event.cat && event.cat !== "any") weight *= 0.6;
    if (event.id === state.lastEventId) weight *= 0.15;
    const last = state.eventSeenAt?.[event.id];
    if (last != null && state.turn - last <= 2) weight *= 0.4;
    return weight;
  }

  function eligibleRandomEvents(activity) {
    const seen = new Set(state.seenEvents || []);
    return RANDOM_EVENTS.filter((event) => {
      if (event.once !== false && seen.has(event.id)) return false;
      if (!requirementsMet(event.requires)) return false;
      if (!flagsMatch(event.requiresFlags, true)) return false;
      if (
        event.excludesFlags &&
        Object.entries(event.excludesFlags).some(([key, value]) => !!state.flags[key] === !!value)
      ) {
        return false;
      }
      if (event.minTurn && state.turn < event.minTurn) return false;
      if (event.maxTurn && state.turn > event.maxTurn) return false;
      if (event.requiresMood != null && state.mood < event.requiresMood) return false;
      if (event.requiresStress != null && state.stress < event.requiresStress) return false;
      const last = state.eventSeenAt?.[event.id];
      if (last != null && state.turn - last < (event.cooldown ?? 6)) return false;
      return true;
    });
  }

  function pickRandomEvent(activity) {
    const pool = eligibleRandomEvents(activity);
    if (!pool.length) return null;

    const total = pool.reduce((sum, event) => sum + eventWeight(event, activity), 0);
    let roll = Math.random() * total;
    for (const event of pool) {
      roll -= eventWeight(event, activity);
      if (roll <= 0) return event;
    }
    return pool[pool.length - 1];
  }

  function determineEvent(activity, result) {
    if (result.illness) {
      resetEventPity();
      return { kind: "random", id: ILLNESS_EVENT.id, data: ILLNESS_EVENT };
    }

    const story = STORY_EVENTS[state.turn];
    if (story) {
      resetEventPity();
      return { kind: "story", id: story.id, data: story };
    }

    const birthday = BIRTHDAY_EVENTS[state.turn];
    if (birthday) {
      resetEventPity();
      return { kind: "birthday", id: birthday.id, data: birthday };
    }

    const chance = Math.min(
      GAME.eventChanceMax,
      GAME.eventChance + (activity.eventBoost || 0) + (state.dryTurns || 0) * GAME.eventPityStep
    );
    if (Math.random() < chance) {
      const event = pickRandomEvent(activity);
      if (event) {
        state.dryTurns = 0;
        state.lastEventId = event.id;
        state.eventSeenAt[event.id] = state.turn;
        return { kind: "random", id: event.id, data: event };
      }
    }
    state.dryTurns = (state.dryTurns || 0) + 1;
    return null;
  }

  function pickMicroEvent(activity) {
    if (Math.random() >= GAME.microChance) return null;
    const pool = MICRO_EVENTS.filter((event) => event.cat === activity.cat || event.cat === "any");
    if (!pool.length) return null;
    const total = pool.reduce((sum, event) => sum + (event.weight ?? 1), 0);
    let roll = Math.random() * total;
    for (const event of pool) {
      roll -= event.weight ?? 1;
      if (roll <= 0) return event;
    }
    return pool[pool.length - 1];
  }

  function applyMicroEvent(activity, result) {
    const micro = pickMicroEvent(activity);
    if (!micro) return;
    const deltas = applyEffects(micro.effects);
    for (const [key, value] of Object.entries(deltas)) {
      if (!value) continue;
      if (key === "money") result.moneyDelta += value;
      else if (key === "stress") result.stressDelta += value;
      else if (key === "mood") result.moodDelta += value;
      else result.deltas[key] = (result.deltas[key] || 0) + value;
    }
    result.micro = micro;
    result.text += `\n\n${micro.text}`;
    result.logText += ` ${micro.text}`;
  }

  function rehydrateEvent(pending) {
    if (!pending) return null;
    if (pending.kind === "story") {
      return Object.values(STORY_EVENTS).find((e) => e.id === pending.id) || null;
    }
    if (pending.kind === "birthday") {
      return Object.values(BIRTHDAY_EVENTS).find((e) => e.id === pending.id) || null;
    }
    if (pending.id === ILLNESS_EVENT.id) return ILLNESS_EVENT;
    return RANDOM_EVENTS.find((e) => e.id === pending.id) || null;
  }

  function showEvent(event) {
    const data = event.data || rehydrateEvent(event);
    if (!data) {
      busy = false;
      showContinue(true);
      return;
    }

    pendingEvent = event;
    eventResolved = false;
    busy = true;
    waitingForContinue = false;
    lastEventResultText = "";
    const categoryName = eventCategoryName(data.cat);
    els.eventKicker.textContent =
      event.kind === "story"
        ? "主線事件"
        : event.kind === "birthday"
        ? "生日"
        : categoryName
        ? `${categoryName}事件`
        : "突發事件";
    els.eventTitle.textContent = replaceName(data.title);
    els.eventText.textContent = replaceName(data.text);
    els.eventIcon.src = `assets/img/ui/events/${data.icon || "star"}.webp`;
    els.eventIcon.onerror = () => {
      els.eventIcon.onerror = null;
      els.eventIcon.src = "assets/img/ui/events/star.webp";
    };
    els.eventResult.hidden = true;
    els.eventChoices.hidden = false;
    els.btnEventContinue.hidden = true;

    els.eventChoices.innerHTML = (data.choices || [])
      .map((choice, index) => {
        const lock = choiceLock(choice);
        const check = choice.check ? ` · ${STAT_LABELS[choice.check.stat] || choice.check.stat}檢定` : "";
        return `
          <button class="choice-btn" type="button" data-choice="${index}" ${lock ? "disabled" : ""}
            aria-label="${esc(choice.label)}${lock ? `，不可用：${esc(lock)}` : ""}">
            <span class="choice-label">${esc(choice.label)}</span>
            <span class="choice-hint">${esc((choice.hint || "") + check)}</span>
            ${lock ? `<span class="choice-req">${esc(lock)}</span>` : ""}
          </button>`;
      })
      .join("");

    setScene(EVENT_SCENES[data.id] || currentScene || "home_day");
    state.portraitMood = "surprised";
    renderPortrait(true);
    if (!els.dialogEvent.open) els.dialogEvent.showModal();
    AudioEngine.sfx("event");
  }

  function resolveChoice(index) {
    if (!pendingEvent || !state) return;
    const data = pendingEvent.data || rehydrateEvent(pendingEvent);
    if (!data) return;
    const choice = data.choices?.[index];
    if (!choice) return;

    const before = { stress: state.stress, mood: state.mood, money: state.money };
    let effects = choice.effects || {};
    let resultText = choice.result || "";
    let checkText = "";

    if (choice.check) {
      const stat = choice.check.stat;
      const roll = rand(21);
      const total = (state.stats[stat] || 0) + roll;
      const success = total >= choice.check.dc;
      const branch = success ? choice.success : choice.fail;
      effects = branch?.effects || {};
      resultText = branch?.result || "";
      checkText = `${STAT_LABELS[stat] || stat}檢定${success ? "成功" : "失敗"}。`;
    }

    const deltas = applyEffects(effects);
    const stressDelta = state.stress - before.stress;
    const moodDelta = state.mood - before.mood;
    const moneyDelta = state.money - before.money;

    let portraitMood = "neutral";
    if ((effects.morality || 0) < 0 || (effects.mood || 0) < 0) portraitMood = "sad";
    if ((effects.stress || 0) >= 10 && (effects.mood || 0) < 0) portraitMood = "angry";
    if ((effects.starlight || 0) > 0 || (effects.mood || 0) > 0 || (effects.morality || 0) > 0) portraitMood = "happy";
    if (choice.check) portraitMood = portraitMood === "neutral" ? "surprised" : portraitMood;
    state.portraitMood = portraitMood;

    renderTopbar();
    renderMeters();
    renderStats(deltas);
    renderFragments();
    renderPortrait(true);

    const summary = effectSummary(deltas, moneyDelta, stressDelta, moodDelta);
    lastEventResultText = `${checkText}${resultText}`;
    els.eventChoices.hidden = true;
    els.eventResult.hidden = false;
    els.eventResultText.innerHTML = `<span>${esc(lastEventResultText)}</span>${summary ? `<span class="event-deltas">${esc(summary)}</span>` : ""}`;
    els.btnEventContinue.hidden = false;
    els.btnEventContinue.focus();

    addLog(replaceName(data.title), `${lastEventResultText}${summary ? `（${summary}）` : ""}`);

    if (pendingEvent.kind === "random" && data.id !== ILLNESS_EVENT.id) {
      if (!state.seenEvents.includes(data.id)) state.seenEvents.push(data.id);
    }
    if ((effects.starlight || 0) > 0) {
      toast("✦ 獲得星之碎片！");
    }

    state.pendingEvent = null;
    persist();
    AudioEngine.sfx("stat");
  }

  function applyEffects(effects) {
    const deltas = {};
    for (const [key, value] of Object.entries(effects || {})) {
      if (key === "money") {
        state.money = Math.max(0, state.money + value);
        deltas.money = value;
      } else if (key === "stress") {
        state.stress = clamp(state.stress + value, 0, 100);
        deltas.stress = value;
      } else if (key === "mood") {
        state.mood = clamp(state.mood + value, 0, 100);
        deltas.mood = value;
      } else if (key === "starlight") {
        state.flags.starlight = clamp((state.flags.starlight || 0) + value, 0, 3);
        deltas.starlight = value;
      } else if (key === "flags") {
        Object.assign(state.flags, value);
      } else if (STAT_LABELS[key]) {
        state.stats[key] = clamp(state.stats[key] + value, 0, 100);
        deltas[key] = value;
      }
    }
    return deltas;
  }

  function finishEvent() {
    if (!pendingEvent) {
      els.dialogEvent.close();
      return;
    }
    els.dialogEvent.close();
    pendingEvent = null;
    eventResolved = true;
    busy = false;
    waitingForContinue = true;
    els.activityList.classList.add("is-busy");
    showContinue(true);
    say("旁白", lastEventResultText || "事件結束了。");
    persist();
    AudioEngine.sfx("confirm");
  }

  /* ── 回合推進 ───────────────────────────── */

  function continueTurn() {
    if (!state || busy || !waitingForContinue) return;
    if (state.pendingEvent) {
      toast("請先處理目前的事件。");
      return;
    }

    AudioEngine.sfx("click");
    waitingForContinue = false;
    state.turn += 1;
    if (state.turn > GAME.totalTurns) {
      finishGame();
      return;
    }

    state.lastResult = null;
    state.portraitMood = defaultMood();
    state.pendingEvent = null;
    const info = turnInfo(state.turn);
    if ((state.turn - 1) % 6 === 0) {
      addLog(`第 ${info.year} 年`, yearSummary(info.year));
      toast(`第 ${info.year} 年開始了。`);
    }

    renderAll();
    resetScene();
    setScene("home_day");
    setPortrait(stageForAge(info.age), defaultMood(), true);
    say(
      "旁白",
      `第 ${info.year} 年，${info.m1}–${info.m2} 月。${state.name}今年 ${info.age} 歲。這個月，你想讓她做些什麼？`
    );
    renderSummary(null);
    showContinue(false);
    busy = false;
    persist();
  }

  function yearSummary(year) {
    const top = STAT_DEFS.slice().sort((a, b) => state.stats[b.id] - state.stats[a.id])[0];
    const lines = [
      `第 ${year} 年開始了。${state.name}又長大了一點。`,
      `這一年，她最擅長的是${top.name}。`,
      `星丘的風依舊溫柔，小屋的燈依舊亮著。`,
      `你看著她，忽然覺得時間過得比想像中快。`,
    ];
    return lines[rand(lines.length)];
  }

  /* ── 結局 ───────────────────────────────── */

  function determineEnding() {
    const s = state.stats;
    const f = state.flags;
    const find = (id) => ENDINGS.find((e) => e.id === id);

    if (f.starlight >= 3 && s.morality >= 50 && s.magic + s.charm + s.intellect >= 200) {
      return find("star_goddess");
    }
    if (s.morality <= 20 && s.magic >= 60) {
      return find("dark_queen");
    }
    if (s.charm >= 75 && s.grace >= 70 && s.intellect >= 60 && s.morality >= 50 && f.noble) {
      return find("queen");
    }
    if (s.charm >= 75 && s.grace >= 65) {
      return find("princess");
    }
    if (s.magic >= 75 && s.intellect >= 60) {
      return find("mage");
    }
    if (s.combat >= 75 && s.stamina >= 65) {
      return find("knight");
    }
    if (s.art >= 75) {
      return find("artist");
    }
    if (s.intellect >= 80) {
      return find("scholar");
    }
    if (s.grace >= 70 && s.housework >= 55) {
      return find("lady");
    }
    if (state.money >= 1500 && s.intellect >= 45) {
      return find("merchant");
    }
    return find("commoner");
  }

  function finishGame() {
    state.finished = true;
    const ending = determineEnding();
    state.endingId = ending.id;
    addLog("終章", `八年後，${state.name}的故事迎來了結局：${ending.title}。`);
    unlockEnding(ending.id);
    persist();
    showEnding(ending);
  }

  function showEnding(ending) {
    showScreen("ending");
    els.endingBg.style.backgroundImage = cgBackground(ending.cg);
    els.endingTitle.textContent = ending.title;
    els.endingSub.textContent = ending.subtitle;
    els.endingText.innerHTML = ending.paragraphs
      .map((p) => `<p>${esc(replaceName(p))}</p>`)
      .join("");
    els.endingStats.innerHTML = STAT_DEFS.map(
      (s) => `
      <div class="ending-stat">
        <span><img src="assets/img/ui/icons/${s.icon}.webp" alt="" width="15" height="15">${esc(s.name)}</span>
        <strong>${state.stats[s.id]}</strong>
      </div>`
    ).join("");
    document.title = `${ending.title} · 星願公主`;
    const content = $(".ending-content");
    if (content) content.scrollTop = 0;
    AudioEngine.sfx("ending");
  }

  /* ── 畫廊 ───────────────────────────────── */

  function openGallery() {
    renderGallery();
    if (!els.dialogGallery.open) els.dialogGallery.showModal();
  }

  function renderGallery() {
    const unlocked = loadGallery();
    const count = ENDINGS.filter((e) => unlocked.includes(e.id)).length;
    els.galleryNote.textContent =
      count === ENDINGS.length
        ? `你已經看過星璃所有的未來（${count} / ${ENDINGS.length}）。`
        : `已解鎖 ${count} / ${ENDINGS.length} 個結局。繼續旅程，看看她還能成為什麼樣的人。`;

    els.galleryGrid.innerHTML = ENDINGS.map((ending) => {
      const isUnlocked = unlocked.includes(ending.id);
      return `
        <button class="gallery-card${isUnlocked ? "" : " is-locked"}" type="button"
          data-ending="${ending.id}" data-locked="${isUnlocked ? "false" : "true"}"
          aria-label="${isUnlocked ? esc(ending.title) : "尚未解鎖的結局"}">
          <span class="gallery-thumb" style="background-image:${cgBackground(ending.cg)}"></span>
          ${
            isUnlocked
              ? `<span class="gallery-card-title">${esc(ending.title)}</span>`
              : `<span class="gallery-lock">✦<small>${esc(ending.hint)}</small></span><span class="gallery-card-title">???</span>`
          }
        </button>`;
    }).join("");
  }

  function showEndingDetail(ending) {
    els.detailTitle.textContent = ending.title;
    els.detailCg.style.backgroundImage = cgBackground(ending.cg);
    els.detailText.innerHTML = ending.paragraphs
      .map((p) => `<p>${esc(replaceName(p))}</p>`)
      .join("");
    if (!els.dialogEndingDetail.open) els.dialogEndingDetail.showModal();
  }

  /* ── 日誌 ───────────────────────────────── */

  function addLog(title, text) {
    if (!state) return;
    state.log.unshift({
      turn: state.turn,
      title,
      text,
      at: Date.now(),
    });
    if (state.log.length > 120) state.log.length = 120;
  }

  function openLog() {
    if (!state) return;
    if (!state.log.length) {
      els.logList.innerHTML = `<div class="log-empty">還沒有任何紀錄。開始這個月的生活吧。</div>`;
    } else {
      els.logList.innerHTML = state.log
        .map(
          (entry) => `
          <div class="log-entry">
            <span class="log-turn">${esc(entry.title)}</span>
            ${esc(entry.text)}
          </div>`
        )
        .join("");
    }
    if (!els.dialogLog.open) els.dialogLog.showModal();
  }

  /* ── 設定與確認 ─────────────────────────── */

  function openSettings() {
    applySettingsToUI();
    if (!els.dialogSettings.open) els.dialogSettings.showModal();
  }

  function toggleMusic() {
    settings.bgm = !settings.bgm;
    saveSettings();
    AudioEngine.setSettings(settings);
    if (settings.bgm) AudioEngine.unlock();
    updateMusicButton();
    toast(settings.bgm ? "音樂已開啟。" : "音樂已關閉。");
  }

  function askConfirm(title, text, onYes, yesLabel = "確定") {
    els.confirmTitle.textContent = title;
    els.confirmText.textContent = text;
    els.btnConfirmYes.textContent = yesLabel;
    confirmCallback = onYes;
    if (!els.dialogConfirm.open) els.dialogConfirm.showModal();
  }

  /* ── 除錯用（不影響一般遊玩） ───────────── */

  window.__starlight = {
    getState: () => state,
    getSettings: () => settings,
    finish: () => {
      if (state) finishGame();
    },
    previewTransition: (category = "study", duration = 1200) =>
      PixelTransition.play(category, { duration }),
    listEvents: () =>
      RANDOM_EVENTS.map((event) => ({
        id: event.id,
        title: event.title,
        cat: event.cat,
        once: event.once !== false,
        weight: event.weight ?? 1,
        cooldown: event.cooldown ?? 6,
        minTurn: event.minTurn ?? null,
      })),
    listMicroEvents: () => MICRO_EVENTS.map((event) => ({ id: event.id, cat: event.cat })),
    previewActivity: (id, count) => {
      const activity = ACTIVITIES.find((candidate) => candidate.id === id);
      if (!activity || !state) return null;
      const nextCount = count ?? (state.activityCounts?.[id] || 0) + 1;
      const variant = pickActivityText(activity, nextCount);
      return {
        id,
        count: nextCount,
        narrate: variant.narrate,
        quote: variant.quote,
        flavors: variant.flavors,
      };
    },
    eligibleEvents: (cat = "study") =>
      eligibleRandomEvents({ cat }).map((event) => ({
        id: event.id,
        cat: event.cat,
        weight: eventWeight(event, { cat }),
      })),
    debugDetermine: (cat = "study") =>
      determineEvent({ cat, eventBoost: 0 }, { illness: false }),
    forceEvent: (id) => {
      if (!state) return false;
      const event = RANDOM_EVENTS.find((candidate) => candidate.id === id);
      if (!event) return false;
      busy = false;
      waitingForContinue = false;
      state.pendingEvent = { kind: "random", id: event.id };
      persist();
      setScene(EVENT_SCENES[event.id] || "home_day");
      showEvent({ kind: "random", id: event.id, data: event });
      return true;
    },
    setTurn: (turn) => {
      if (!state) return false;
      state.turn = clamp(Number(turn) || 1, 1, GAME.totalTurns);
      state.lastResult = null;
      state.pendingEvent = null;
      state.finished = false;
      state.endingId = null;
      state.portraitMood = defaultMood();
      waitingForContinue = false;
      busy = false;
      renderAll();
      resetScene();
      setScene("home_day");
      setPortrait(stageForAge(turnInfo(state.turn).age), state.portraitMood, true);
      persist();
      return state.turn;
    },
  };

  init();
})();
