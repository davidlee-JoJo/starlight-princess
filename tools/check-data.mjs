/* 靜態檢查：事件、活動、旗標與平衡資料。
   用法：node tools/check-data.mjs（npm test 會一併執行） */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const problems = [];
const checks = [];

function fail(message) {
  problems.push(message);
}

function ok(message) {
  checks.push(message);
}

function readData() {
  const source = fs.readFileSync(path.join(ROOT, "js/data.js"), "utf8");
  const context = {
    location: { search: "" },
    URLSearchParams,
    console,
  };
  vm.createContext(context);
  vm.runInContext(
    `${source}\n;globalThis.__DATA__ = {
      GAME, STAT_DEFS, CATEGORIES, ACTIVITIES, ACTIVITY_FLAVOR, RANDOM_EVENTS, MICRO_EVENTS,
      STORY_EVENTS, BIRTHDAY_EVENTS, ENDINGS, ILLNESS_EVENT
    };`,
    context,
    { filename: "js/data.js" }
  );
  return context.__DATA__;
}

function main() {
  const data = readData();
  const statKeys = new Set(data.STAT_DEFS.map((stat) => stat.id));
  const categoryIds = new Set(data.CATEGORIES.map((cat) => cat.id));
  const effectKeys = new Set([...statKeys, "money", "stress", "mood", "starlight", "flags"]);
  const requirementKeys = new Set([...effectKeys, "flags"]);
  const iconNames = new Set();

  const allEvents = [
    ...data.RANDOM_EVENTS,
    ...Object.values(data.STORY_EVENTS),
    ...Object.values(data.BIRTHDAY_EVENTS),
    data.ILLNESS_EVENT,
  ];

  const ids = new Set();
  for (const event of allEvents) {
    if (!event.id) fail(`事件缺少 id：${event.title || "(無標題)"}`);
    if (ids.has(event.id)) fail(`事件 id 重複：${event.id}`);
    ids.add(event.id);
    if (!event.title) fail(`事件缺少標題：${event.id}`);
    if (!event.text) fail(`事件缺少 text：${event.id}`);
    if (!event.icon) fail(`事件缺少 icon：${event.id}`);
    if (event.icon) iconNames.add(event.icon);
    if (event.icon && !fs.existsSync(path.join(ROOT, "assets/img/ui/events", `${event.icon}.webp`))) {
      fail(`事件 icon 不存在：${event.id} -> ${event.icon}.webp`);
    }
    if (event.cat && event.cat !== "any" && !categoryIds.has(event.cat)) {
      fail(`事件類別無效：${event.id} -> ${event.cat}`);
    }
    if (event.weight != null && !(event.weight > 0)) fail(`事件權重無效：${event.id}`);
    if (event.cooldown != null && event.cooldown < 0) fail(`事件冷卻無效：${event.id}`);
    if (event.minTurn != null && (event.minTurn < 1 || event.minTurn > data.GAME.totalTurns)) {
      fail(`事件 minTurn 超出範圍：${event.id}`);
    }
    if (event.maxTurn != null && (event.maxTurn < 1 || event.maxTurn > data.GAME.totalTurns)) {
      fail(`事件 maxTurn 超出範圍：${event.id}`);
    }
    if (event.requiresMood != null && (event.requiresMood < 0 || event.requiresMood > 100)) {
      fail(`事件 requiresMood 超出範圍：${event.id}`);
    }
    if (event.requiresStress != null && (event.requiresStress < 0 || event.requiresStress > 100)) {
      fail(`事件 requiresStress 超出範圍：${event.id}`);
    }
    for (const [key, value] of Object.entries(event.requiresFlags || {})) {
      if (typeof value !== "boolean") fail(`事件 requiresFlags 必須是布林值：${event.id} -> ${key}`);
    }
    for (const [key, value] of Object.entries(event.requires || {})) {
      if (!requirementKeys.has(key)) fail(`事件 requires 使用未知 key：${event.id} -> ${key}`);
      if (key === "flags" && (!value || typeof value !== "object")) {
        fail(`事件 requires.flags 格式錯誤：${event.id}`);
      }
    }
    for (const key of Object.keys(event.requiresFlags || {})) {
      if (!["catAdopted", "catRoofSeen", "catRescued", "luluFriend", "luluClose", "noble"].includes(key)) {
        fail(`事件 requiresFlags 使用未知旗標：${event.id} -> ${key}`);
      }
    }
  }
  ok(`事件 id／icon／欄位（${allEvents.length} 個）`);

  const randomIds = new Set();
  for (const event of data.RANDOM_EVENTS) {
    if (randomIds.has(event.id)) fail(`隨機事件 id 重複：${event.id}`);
    randomIds.add(event.id);
    if (!event.cat) fail(`隨機事件缺少 cat：${event.id}`);
    if (!Array.isArray(event.choices) || event.choices.length < 2) {
      fail(`事件至少需要兩個選項：${event.id}`);
    }
    for (const [index, choice] of (event.choices || []).entries()) {
      const where = `${event.id} 選項 ${index + 1}`;
      if (!choice.label) fail(`${where} 缺少 label`);
      if (!choice.hint) fail(`${where} 缺少 hint`);
      if (choice.effects) {
        for (const key of Object.keys(choice.effects)) {
          if (!effectKeys.has(key)) fail(`${where} 使用未知 effects key：${key}`);
        }
      }
      if (choice.check) {
        if (!statKeys.has(choice.check.stat)) fail(`${where} 檢定使用未知能力：${choice.check.stat}`);
        if (!(choice.check.dc > 0)) fail(`${where} 檢定 DC 無效`);
        for (const branch of ["success", "fail"]) {
          if (!choice[branch]) fail(`${where} 缺少 ${branch} 分支`);
          else if (!choice[branch].result) fail(`${where} ${branch} 缺少 result`);
        }
      } else if (!choice.result) {
        fail(`${where} 缺少 result`);
      }
    }
  }
  ok(`隨機事件選項（${data.RANDOM_EVENTS.length} 個事件）`);

  const catCounts = new Map(data.CATEGORIES.map((cat) => [cat.id, 0]));
  for (const event of data.RANDOM_EVENTS) {
    if (event.cat && catCounts.has(event.cat)) catCounts.set(event.cat, catCounts.get(event.cat) + 1);
  }
  for (const [cat, count] of catCounts) {
    if (count < 3) fail(`類別 ${cat} 的隨機事件不足 3 個（目前 ${count}）`);
  }
  ok(`各類別事件數量：${[...catCounts].map(([cat, count]) => `${cat} ${count}`).join("、")}`);

  for (const micro of data.MICRO_EVENTS) {
    if (!micro.id || !micro.text) fail(`微型事件缺少 id 或 text：${micro.id || "(未知)"}`);
    if (micro.cat !== "any" && !categoryIds.has(micro.cat)) fail(`微型事件類別無效：${micro.id}`);
    for (const key of Object.keys(micro.effects || {})) {
      if (!effectKeys.has(key)) fail(`微型事件使用未知 effects key：${micro.id} -> ${key}`);
    }
  }
  ok(`微型事件（${data.MICRO_EVENTS.length} 個）`);

  const setFlags = new Set();
  for (const activity of data.ACTIVITIES) {
    for (const flag of Object.keys(activity.flags || {})) setFlags.add(flag);
  }
  for (const event of allEvents) {
    for (const choice of event.choices || []) {
      for (const flag of Object.keys(choice.effects?.flags || {})) setFlags.add(flag);
      for (const branch of [choice.success, choice.fail]) {
        for (const flag of Object.keys(branch?.effects?.flags || {})) setFlags.add(flag);
      }
    }
  }
  for (const event of data.RANDOM_EVENTS) {
    for (const flag of Object.keys(event.requiresFlags || {})) {
      if (!setFlags.has(flag)) fail(`事件需要的旗標沒有來源：${event.id} -> ${flag}`);
    }
  }
  ok(`事件旗標來源（${setFlags.size} 個）`);

  for (const activity of data.ACTIVITIES) {
    if (!categoryIds.has(activity.cat)) fail(`活動類別無效：${activity.id} -> ${activity.cat}`);
    if (!activity.scene) fail(`活動缺少場景：${activity.id}`);
    for (const key of Object.keys(activity.gains || {})) {
      if (!statKeys.has(key)) fail(`活動使用未知能力：${activity.id} -> ${key}`);
    }
    for (const [field, minimum] of [["narrate", 5], ["quote", 5]]) {
      const pool = activity[field];
      if (!Array.isArray(pool) || pool.length < minimum) {
        fail(`活動 ${activity.id} 的 ${field} 至少需要 ${minimum} 句`);
        continue;
      }
      if (new Set(pool).size !== pool.length) fail(`活動 ${activity.id} 的 ${field} 有重複句子`);
      for (const line of pool) {
        if (typeof line !== "string" || !line.trim()) fail(`活動 ${activity.id} 的 ${field} 有空句子`);
      }
    }
  }
  ok(`活動資料（${data.ACTIVITIES.length} 個，每個 5 種敘述／台詞）`);

  const flavor = data.ACTIVITY_FLAVOR;
  const flavorGroups = {
    stage: ["child", "teen", "adult"],
    mood: ["happy", "sad"],
    stress: ["high"],
    repeat: ["first", "third", "sixth"],
    category: [...categoryIds],
  };
  for (const [group, keys] of Object.entries(flavorGroups)) {
    for (const key of keys) {
      const pool = flavor?.[group]?.[key];
      if (!Array.isArray(pool) || pool.length < 2) {
        fail(`情境句 ${group}.${key} 至少需要 2 句`);
        continue;
      }
      if (new Set(pool).size !== pool.length) fail(`情境句 ${group}.${key} 有重複句子`);
      for (const line of pool) {
        if (typeof line !== "string" || !line.trim()) fail(`情境句 ${group}.${key} 有空句子`);
      }
    }
  }
  ok("活動情境句（年齡／心情／壓力／重複次數／類別）");

  if (!(data.GAME.eventChance > 0 && data.GAME.eventChance < 1)) fail("eventChance 設定無效");
  if (!(data.GAME.microChance > 0 && data.GAME.microChance < 1)) fail("microChance 設定無效");
  if (!(data.GAME.eventChanceMax >= data.GAME.eventChance)) fail("eventChanceMax 必須大於等於 eventChance");
  ok("事件機率設定");

  for (const line of checks) console.log(`  ✓ ${line}`);
  if (problems.length) {
    console.error(`\n✗ ${problems.length} 個問題：`);
    for (const problem of problems) console.error(`  - ${problem}`);
    process.exitCode = 1;
  } else {
    console.log("\n事件資料全部通過。");
  }
}

main();
