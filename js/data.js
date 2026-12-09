/* 星願公主 — 原創致敬養成遊戲
   資料層：能力、活動、事件、結局
   所有角色、劇情與美術皆為原創。 */

// 最終 WebP 美術已內建；加上 ?art=svg 可預覽原創 SVG 佔位圖。
const ART_FINAL = new URLSearchParams(location.search).get("art") !== "svg";

const GAME = {
  title: "星願公主",
  subtitle: "Starlight Princess",
  totalTurns: 48,
  saveKey: "starlight-princess-save-v1",
  galleryKey: "starlight-princess-gallery-v1",
  settingsKey: "starlight-princess-settings-v1",
  startMoney: 500,
  startStress: 10,
  startMood: 70,
  eventChance: 0.3,
  eventPityStep: 0.06,
  eventChanceMax: 0.55,
  microChance: 0.35,
};

const STAT_DEFS = [
  { id: "stamina", name: "體力", icon: "stamina", color: "#C97A5A", desc: "健康與耐力。冒險與勞動的基礎。" },
  { id: "intellect", name: "智力", icon: "intellect", color: "#5B7FA6", desc: "知識、思考與學習能力。" },
  { id: "charm", name: "魅力", icon: "charm", color: "#C96A9B", desc: "吸引他人、表達情感的能力。" },
  { id: "grace", name: "氣質", icon: "grace", color: "#B58A4A", desc: "儀態、教養與宮廷禮儀。" },
  { id: "morality", name: "道德", icon: "morality", color: "#6F9A76", desc: "善良、誠實與責任感。" },
  { id: "combat", name: "武藝", icon: "combat", color: "#A85D4A", desc: "劍術、體術與臨場勇氣。" },
  { id: "magic", name: "魔法", icon: "magic", color: "#7B6BB0", desc: "星辰魔法的理解與運用。" },
  { id: "housework", name: "家事", icon: "housework", color: "#8A7A5C", desc: "烹飪、裁縫與生活自理。" },
  { id: "art", name: "藝術", icon: "art", color: "#C58A5A", desc: "繪畫、音樂與美的感受力。" },
];

const INITIAL_STATS = {
  stamina: 18,
  intellect: 18,
  charm: 20,
  grace: 15,
  morality: 30,
  combat: 10,
  magic: 10,
  housework: 20,
  art: 10,
};

const BLESSINGS = [
  { id: "wisdom", name: "智慧之星", desc: "智力 +8、魔法 +3", effects: { intellect: 8, magic: 3 }, icon: "intellect" },
  { id: "beauty", name: "魅力之星", desc: "魅力 +8、氣質 +3", effects: { charm: 8, grace: 3 }, icon: "charm" },
  { id: "courage", name: "勇氣之星", desc: "武藝 +8、體力 +3", effects: { combat: 8, stamina: 3 }, icon: "combat" },
  { id: "kindness", name: "溫柔之星", desc: "道德 +8、家事 +3", effects: { morality: 8, housework: 3 }, icon: "morality" },
];

const CATEGORIES = [
  { id: "study", name: "修養", icon: "intellect", hint: "花費金錢與時間，磨練能力。" },
  { id: "work", name: "工作", icon: "money", hint: "賺取金錢，但會累積壓力。" },
  { id: "rest", name: "生活", icon: "mood", hint: "放鬆身心，恢復壓力與心情。" },
  { id: "social", name: "社交", icon: "charm", hint: "拓展人脈，遇見意想不到的事。" },
];

const SCENES = {
  home_day: { name: "星丘小屋", bg: "bg_home_day" },
  home_night: { name: "星丘小屋・夜", bg: "bg_home_night" },
  town: { name: "王都市集", bg: "bg_town" },
  castle: { name: "王城舞廳", bg: "bg_castle" },
  forest: { name: "古老森林", bg: "bg_forest" },
  church: { name: "星輝教堂", bg: "bg_church" },
  night: { name: "星丘", bg: "bg_night" },
};

const ACTIVITIES = [
  // ── 修養 ──
  {
    id: "literature", cat: "study", name: "文學課", icon: "intellect", scene: "home_day",
    cost: 30, gains: { intellect: 5, grace: 1 }, stress: 5, mood: -1,
    desc: "閱讀歷史、詩歌與各國遊記。",
    narrate: "窗外的銀杏葉落在書頁上，她讀完了第三本歷史書。",
    quote: "原來三百年前，這座城堡也曾經是一片廢墟啊。",
  },
  {
    id: "etiquette", cat: "study", name: "禮儀課", icon: "grace", scene: "home_day",
    cost: 40, gains: { grace: 5, charm: 2 }, stress: 4, mood: 0,
    desc: "學習宮廷禮儀、舞蹈與應對進退。",
    narrate: "她對著鏡子練習行禮，裙襬在木地板上劃出安靜的弧線。",
    quote: "背挺直，下巴微收——這樣看起來，是不是更像一位淑女了？",
  },
  {
    id: "magic", cat: "study", name: "魔法課", icon: "magic", scene: "home_night",
    cost: 50, gains: { magic: 5, intellect: 2 }, stress: 7, mood: -2,
    desc: "研讀星象與咒文，練習操控星光。",
    narrate: "星砂在她指尖盤旋，最後凝成一枚小小的光球。",
    quote: "老師說，魔法不是命令星星，而是請它們幫忙。",
  },
  {
    id: "swords", cat: "study", name: "劍術課", icon: "combat", scene: "forest",
    cost: 40, gains: { combat: 5, stamina: 2 }, stress: 7, mood: -1,
    desc: "在森林空地練習劍術與體能。",
    narrate: "木劍破風的聲音驚起一群麻雀，她的動作比上個月俐落多了。",
    quote: "再來一次。這次，我不會再被樹根絆倒了。",
  },
  {
    id: "art", cat: "study", name: "藝術課", icon: "art", scene: "home_day",
    cost: 35, gains: { art: 5, charm: 1 }, stress: 4, mood: 1,
    desc: "學習繪畫、色彩與音樂。",
    narrate: "她把星丘的夜色畫在紙上，最後在角落添了一顆小小的流星。",
    quote: "如果能把今晚的風也畫進去就好了。",
  },
  {
    id: "housework", cat: "study", name: "家政課", icon: "housework", scene: "home_day",
    cost: 25, gains: { housework: 5, morality: 1 }, stress: 3, mood: 1,
    desc: "學習烹飪、裁縫與居家整理。",
    narrate: "烤箱裡傳來麵包的香氣，她小心地把果醬抹在剛出爐的吐司上。",
    quote: "這次的麵包沒有燒焦，你也要吃一口嗎？",
  },

  // ── 工作 ──
  {
    id: "farm", cat: "work", name: "農場打工", icon: "stamina", scene: "town",
    earn: 70, gains: { stamina: 2, housework: 2, morality: 1 }, stress: 6, mood: 0,
    desc: "在近郊農場幫忙，賺取生活費。",
    narrate: "她彎腰拔了一整排蘿蔔，夕陽把她的影子拉得很長。",
    quote: "原來蘿蔔的葉子這麼刺，農夫先生每天都要做這些啊。",
  },
  {
    id: "church_work", cat: "work", name: "教會雜役", icon: "morality", scene: "church",
    earn: 50, gains: { morality: 3 }, stress: 2, mood: 2,
    desc: "打掃教堂、整理蠟燭，順便聽修士說故事。",
    narrate: "她擦拭彩繪玻璃下的長椅，光斑落在她的手背上。",
    quote: "修士先生說，星星是迷路的人用來找方向的。",
  },
  {
    id: "tavern", cat: "work", name: "酒館服務", icon: "charm", scene: "town",
    earn: 130, gains: { charm: 2, housework: 1 }, stress: 8, mood: 1, morality: -2,
    desc: "端盤子、記帳、聽旅人說遠方的故事。",
    narrate: "酒館裡煙霧繚繞，她端著托盤穿過人群，記住了三桌客人的點單。",
    quote: "那位旅行者說，海的另一邊有會發光的鯨魚。",
  },
  {
    id: "tailor", cat: "work", name: "裁縫店", icon: "housework", scene: "town",
    earn: 100, gains: { housework: 3, art: 2 }, stress: 5, mood: 0,
    desc: "協助裁縫師傅，學習布料與刺繡。",
    narrate: "她花了整個下午拆線，終於把一朵歪掉的玫瑰繡正。",
    quote: "師傅說，慢一點沒關係，針腳會記得你的耐心。",
  },
  {
    id: "tutor", cat: "work", name: "家庭教師", icon: "intellect", scene: "town",
    earn: 160, gains: { intellect: 2, charm: 1 }, stress: 7, mood: 0,
    desc: "教導鎮上的孩子讀書寫字。",
    requires: { intellect: 30 },
    narrate: "她在小黑板前寫下字母，孩子們跟著念，聲音整齊得像一首歌。",
    quote: "老師，星星為什麼不會掉下來？——這個問題，我們明天再一起找答案。",
  },
  {
    id: "guild", cat: "work", name: "冒險者公會", icon: "combat", scene: "forest",
    earn: 90, gains: { combat: 3, stamina: 3 }, stress: 12, mood: 1,
    desc: "接取採集與護衛任務，風險較高。",
    requires: { combat: 25 },
    risk: { chance: 0.22, effects: { stamina: -5, mood: -3 }, text: "任務途中被魔物擦傷，她咬牙包紮後繼續前進。" },
    narrate: "她和公會的夥伴一起穿過森林，把遺失的貨物帶回小鎮。",
    quote: "原來真正的冒險，不是打倒什麼，而是把答應的事做到。",
  },

  // ── 生活 ──
  {
    id: "rest", cat: "rest", name: "好好休息", icon: "mood", scene: "home_day",
    cost: 0, gains: { stamina: 1 }, stress: -22, mood: 8,
    desc: "什麼都不做，讓身體與心都慢下來。",
    narrate: "她窩在窗邊的椅子上睡著了，書本攤開在膝上。",
    quote: "今天……就當一隻曬太陽的貓吧。",
  },
  {
    id: "walk", cat: "rest", name: "散步", icon: "stamina", scene: "forest",
    cost: 0, gains: { stamina: 1 }, stress: -10, mood: 10, eventBoost: 0.15,
    desc: "到森林或星丘走走，可能會遇見些什麼。",
    narrate: "她沿著森林小徑慢慢走，鞋尖沾上了露水與草籽。",
    quote: "你聽，風穿過樹葉的聲音，像不像有人在遠方唱歌？",
  },
  {
    id: "beauty", cat: "rest", name: "美容保養", icon: "charm", scene: "town",
    cost: 60, gains: { charm: 3, grace: 2 }, stress: -6, mood: 5,
    desc: "打理頭髮與儀容，讓自己煥然一新。",
    narrate: "她用玫瑰水洗淨臉龐，把頭髮編成鬆軟的辮子。",
    quote: "偶爾對自己好一點，也是一種很重要的功課。",
  },
  {
    id: "free", cat: "rest", name: "自由活動", icon: "art", scene: "home_day",
    cost: 20, gains: { charm: 1 }, stress: -8, mood: 15,
    desc: "畫畫、發呆、寫信，做自己喜歡的事。",
    narrate: "她把今天的心情寫進日記，最後畫了一顆歪歪的星星。",
    quote: "這頁不給別人看。這是只屬於我的星星。",
  },

  // ── 社交 ──
  {
    id: "ball", cat: "social", name: "城堡舞會", icon: "grace", scene: "castle",
    cost: 120, gains: { charm: 4, grace: 2, morality: 1 }, stress: 5, mood: 4,
    desc: "受邀進入王城，與貴族們共舞。",
    requires: { grace: 35 },
    flags: { noble: true },
    narrate: "水晶燈下，她學會了如何在人群中保持微笑，也學會了傾聽。",
    quote: "原來所謂的優雅，不是站得最高，而是讓身邊的人感到自在。",
  },
  {
    id: "library", cat: "social", name: "圖書館", icon: "intellect", scene: "home_day",
    cost: 0, gains: { intellect: 3 }, stress: 3, mood: 1,
    desc: "在王都圖書館度過安靜的午後。",
    narrate: "她在書架間穿梭，最後抱回一本比手臂還厚的星象圖鑑。",
    quote: "這一頁的星星，和我昨晚看到的一模一樣。",
  },
  {
    id: "pray", cat: "social", name: "教堂祈禱", icon: "morality", scene: "church",
    cost: 0, gains: { morality: 3 }, stress: -6, mood: 4,
    desc: "在星輝教堂裡安靜地祈禱。",
    narrate: "燭光在彩繪玻璃下搖曳，她閉上眼睛，把願望交給星星。",
    quote: "希望大家都平安。也希望……我能成為讓別人安心的人。",
  },
  {
    id: "market", cat: "social", name: "逛市集", icon: "mood", scene: "town",
    cost: 30, gains: { charm: 1 }, stress: -4, mood: 10, eventBoost: 0.15,
    desc: "看看花攤、聽聽街頭藝人，感受人群的溫度。",
    narrate: "她買了一小束白色野花，老闆多送了她一顆糖。",
    quote: "今天的市集好熱鬧，連空氣都是甜的。",
  },
];

const RANDOM_EVENTS = [
  {
    id: "stray_cat", title: "迷路的小貓", icon: "cat", cat: "rest", once: true, weight: 1,
    text: "家門口蹲著一隻髒兮兮的小貓，牠抬頭看著{name}，尾巴輕輕掃過地面。",
    choices: [
      { label: "帶牠回家", hint: "心情 ↑ 道德 ↑", effects: { mood: 8, morality: 2, flags: { catAdopted: true } }, result: "小貓吃飽後蜷在她腿上睡著了。她替牠取名叫「星屑」。" },
      { label: "分一點麵包給牠", hint: "金錢 −20、心情 ↑", requires: { money: 20 }, effects: { money: -20, mood: 4 }, result: "小貓吃完麵包，蹭了蹭她的鞋尖才離開。" },
      { label: "請教會收留牠", hint: "道德 ↑", effects: { morality: 1 }, result: "修士答應照顧小貓。她回頭看了好幾次，才捨得走。" },
    ],
  },
  {
    id: "merchant", title: "旅行商人", icon: "moneybag", cat: "social", once: true, weight: 1,
    text: "一位披著斗篷的商人攤開貨物：泛黃的魔法書、鑲著星石的髮飾，還有一瓶據說能讓人作好夢的藥水。",
    choices: [
      { label: "買下魔法書", hint: "金錢 −120、智力 ↑ 魔法 ↑", requires: { money: 120 }, effects: { money: -120, intellect: 3, magic: 2 }, result: "書頁間夾著一張手繪星圖，她如獲至寶。" },
      { label: "買下星石髮飾", hint: "金錢 −80、魅力 ↑", requires: { money: 80 }, effects: { money: -80, charm: 3 }, result: "星石在陽光下閃了一下，像在對她眨眼。" },
      { label: "謝謝，下次再說", hint: "壓力 ↓", effects: { stress: -2 }, result: "商人笑著收起攤子，臨走前送了她一句：「星光照顧有耐心的人。」" },
    ],
  },
  {
    id: "meteor", title: "流星雨", icon: "star", cat: "rest", once: true, weight: 1,
    text: "今晚的星丘格外明亮，流星一顆接一顆劃過天際。{name}拉著你一起抬頭。",
    choices: [
      { label: "一起許願", hint: "心情 ↑ 魔法 ↑", effects: { mood: 10, magic: 2 }, result: "她閉上眼睛許了很久的願，睜開眼時，臉頰被星光照得發亮。" },
      { label: "早點回去休息", hint: "壓力 ↓ 體力 ↑", effects: { stress: -6, stamina: 1 }, result: "她乖乖回房，卻在窗邊看了好一會兒才睡著。" },
    ],
  },
  {
    id: "thief", title: "市集小偷", icon: "moneybag", cat: "social", once: true, weight: 1,
    text: "市集傳來尖叫聲，一個瘦小的身影撞開人群，手裡抓著麵包店老闆的錢袋。",
    choices: [
      { label: "追上去", hint: "武藝檢定", check: { stat: "combat", dc: 28 }, success: { effects: { money: 80, morality: 2 }, result: "她追了兩條街，把小偷堵在巷口。老闆塞給她一袋金幣當謝禮。" }, fail: { effects: { stamina: -5, stress: 4 }, result: "她在轉角絆了一跤，只能看著小偷消失在人群裡。" } },
      { label: "先扶起跌倒的老闆", hint: "道德 ↑", effects: { morality: 3, mood: 2 }, result: "她扶起老闆、幫忙撿拾散落的麵包。錢雖然沒追回來，老闆卻記住了她的名字。" },
    ],
  },
  {
    id: "noble_letter", title: "貴族的邀請", icon: "letter", cat: "social", once: true, weight: 1, requires: { grace: 35 },
    text: "一封燙金邀請函送到家門口：王城的年輕伯爵邀請{name}參加花園茶會。",
    choices: [
      { label: "盛裝赴約", hint: "金錢 −50、魅力 ↑ 氣質 ↑", requires: { money: 50 }, effects: { money: -50, charm: 4, grace: 2, flags: { noble: true } }, result: "她在茶會上舉止得體，伯爵夫人親自為她倒了一杯茶。" },
      { label: "婉拒邀請", hint: "心情 ↑", effects: { mood: 3 }, result: "她寫了一封禮貌的回信，然後繼續讀她的書。" },
    ],
  },
  {
    id: "church_task", title: "教會的委託", icon: "letter", cat: "work", once: true, weight: 1,
    text: "修士請{name}幫忙整理一批要送到偏遠村莊的藥草與冬衣。",
    choices: [
      { label: "接下委託", hint: "金錢 +40、道德 ↑ 壓力 ↑", effects: { money: 40, morality: 4, stress: 3 }, result: "她跟著馬車顛簸了一整天，把物資送到村民手中。" },
      { label: "今天想休息", hint: "壓力 ↓", effects: { stress: -2 }, result: "修士沒有責怪她，只說：「照顧好自己，也是一種善良。」" },
    ],
  },
  {
    id: "fairy", title: "妖精的惡作劇", icon: "potion", cat: "rest", once: true, weight: 1,
    text: "森林深處傳來細小的笑聲。一隻巴掌大的妖精把{name}的髮帶掛在樹梢上，得意地晃著腳。",
    choices: [
      { label: "陪祂玩一會兒", hint: "心情 ↑ 魔法 ↑", effects: { mood: 8, magic: 2 }, result: "妖精玩累了，把髮帶還給她，還在她掌心留下一點會發光的粉末。" },
      { label: "自己爬樹拿回來", hint: "體力 ↑ 壓力 ↑", effects: { stamina: 2, stress: 3 }, result: "她爬得氣喘吁吁，但成功拿回髮帶。妖精在樹上鼓掌。" },
    ],
  },
  {
    id: "festival", title: "豐收祭", icon: "cake", cat: "social", once: true, weight: 1, minTurn: 6,
    text: "王都廣場舉辦豐收祭，空氣裡滿是烤蘋果與蜂蜜的香氣。",
    choices: [
      { label: "下場跳舞", hint: "魅力 ↑ 心情 ↑", effects: { charm: 3, mood: 8 }, result: "她牽著陌生人的手轉了一圈又一圈，笑得比燈籠還亮。" },
      { label: "幫忙擺攤", hint: "金錢 +80、家事 ↑", effects: { money: 80, housework: 2, stress: 4 }, result: "她幫忙賣完兩籃蘋果，老闆分給她一袋銅幣。" },
    ],
  },
  {
    id: "black_cat", title: "黑貓的預言", icon: "cat", cat: "rest", once: true, weight: 1,
    text: "一隻黑貓坐在圍牆上，琥珀色的眼睛直直望著{name}，像在等她開口。",
    choices: [
      { label: "聽牠說話", hint: "魔法 ↑ 壓力 ↑", effects: { magic: 3, stress: 5 }, result: "黑貓只說了一句：「星星記得所有被遺忘的名字。」然後跳下圍牆。" },
      { label: "摸摸牠的頭", hint: "心情 ↑", effects: { mood: 4 }, result: "黑貓瞇起眼睛，發出呼嚕聲。也許牠只是餓了。" },
    ],
  },
  {
    id: "bookstore", title: "舊書店", icon: "book", cat: "study", once: true, weight: 1,
    text: "街角新開了一家舊書店，老闆說今天所有書都半價。",
    choices: [
      { label: "淘一本星象書", hint: "金錢 −60、智力 ↑", requires: { money: 60 }, effects: { money: -60, intellect: 4 }, result: "書頁邊緣寫滿前一位讀者的筆記，字跡秀氣而認真。" },
      { label: "只是看看", hint: "壓力 ↓", effects: { stress: -3 }, result: "她在店裡站了一個下午，讀完了半本遊記才離開。" },
    ],
  },
  {
    id: "tournament", title: "比武大會", icon: "sword", cat: "work", once: true, weight: 1, requires: { combat: 40 }, minTurn: 10,
    text: "王城舉辦比武大會，廣場上擠滿了人。報名處的牌子寫著：優勝者可得一百五十金。",
    choices: [
      { label: "報名參加", hint: "武藝檢定", check: { stat: "combat", dc: 48 }, success: { effects: { combat: 5, money: 150, stress: 10 }, result: "她一路打進決賽，最後以半招之差贏得勝利。全場都在喊她的名字。" }, fail: { effects: { stamina: -6, mood: -5, stress: 6 }, result: "她在第二輪遇上強敵，雖然輸了，卻學到了寶貴的一課。" } },
      { label: "在台下觀戰", hint: "心情 ↑", effects: { mood: 5 }, result: "她認真記下每位選手的步伐，在心裡默默練習。" },
    ],
  },
  {
    id: "friend", title: "朋友的煩惱", icon: "heart", cat: "social", once: true, weight: 1,
    text: "鎮上的女孩露露紅著眼睛來找{name}，說她和最好的朋友吵架了。",
    choices: [
      { label: "坐下來聽她說", hint: "道德 ↑ 心情 ↑", effects: { morality: 3, mood: 5, flags: { luluFriend: true } }, result: "她沒有給建議，只是靜靜聽完。露露離開時，肩膀已經不再那麼緊繃。" },
      { label: "說自己現在很忙", hint: "壓力 ↓ 心情 ↓", effects: { stress: -2, mood: -3 }, result: "露露低聲說了句「沒關係」就走了。她看著朋友的背影，心裡有點空。" },
    ],
  },
  {
    id: "star_whisper", title: "星之低語", icon: "star", cat: "rest", once: false, weight: 0.9, cooldown: 8, requires: { starlight: 1 },
    text: "夜深了，星之碎片在窗台上發出微弱的共鳴，像是在呼喚{name}。",
    choices: [
      { label: "靜心冥想", hint: "魔法 ↑ 壓力 ↓", effects: { magic: 3, stress: -5, mood: 4 }, result: "她順著星光的節奏呼吸，感覺整個人被溫柔地托住。" },
      { label: "把碎片收進抽屜", hint: "壓力 ↓", effects: { stress: -2 }, result: "她輕輕關上抽屜。有些力量，不是現在就需要。" },
    ],
  },
  {
    id: "rain", title: "連日大雨", icon: "rain", cat: "rest", once: false, weight: 0.8, cooldown: 8,
    text: "雨下了整整一週，小屋的窗玻璃上全是水痕。",
    choices: [
      { label: "在家讀書", hint: "智力 ↑ 壓力 ↑", effects: { intellect: 3, stress: 3 }, result: "她把雨聲當成背景音樂，讀完了一整本厚厚的書。" },
      { label: "撐傘出去走走", hint: "心情 ↑ 體力 ↓", effects: { mood: 6, stamina: -2, stress: -4 }, result: "她踩過水窪，裙襬濕了一截，卻笑得像個孩子。" },
    ],
  },
  {
    id: "tea", title: "午後茶會", icon: "tea", cat: "social", once: false, weight: 0.8, cooldown: 8,
    text: "鄰居夫人邀請{name}到她家喝下午茶，桌上擺著剛烤好的司康與玫瑰果醬。",
    choices: [
      { label: "欣然赴約", hint: "金錢 −40、魅力 ↑ 氣質 ↑", requires: { money: 40 }, effects: { money: -40, charm: 2, grace: 2, mood: 5 }, result: "她學會了如何把果醬抹得優雅，也聽到了一些王都的趣聞。" },
      { label: "留在家裡", hint: "壓力 ↓", effects: { stress: -5, mood: 2 }, result: "她泡了一杯自己的茶，坐在窗邊看雲。" },
    ],
  },

  // ── 修養事件 ──
  {
    id: "forbidden_book", title: "禁書區的低語", icon: "book", cat: "study", once: true, weight: 1.2,
    requires: { intellect: 25 },
    text: "王都圖書館的禁書區沒有上鎖。{name}在書架最深處，發現一本沒有書名的黑色典籍，書頁邊緣泛著微光。",
    choices: [
      { label: "翻開閱讀", hint: "智力 ↑ 魔法 ↑ 壓力 ↑", effects: { intellect: 4, magic: 3, stress: 8 }, result: "書頁上的文字像星塵一樣鑽進她的腦海。她讀懂了，也記住了不該記住的東西。" },
      { label: "抄下幾頁", hint: "智力 ↑ 道德 ↑", effects: { intellect: 2, morality: 2, stress: 3 }, result: "她只抄下安全的部分，把書放回原位。離開時，她覺得書架後有人輕輕嘆了口氣。" },
      { label: "交給圖書館員", hint: "道德 ↑ 心情 ↑", effects: { morality: 4, mood: 4 }, result: "老圖書館員接過書，沉默了很久，最後對她說：「有些門，關著是為了保護裡面的人。」" },
    ],
  },
  {
    id: "observatory_night", title: "星象台之夜", icon: "star", cat: "study", once: false, weight: 1, cooldown: 10,
    requires: { magic: 20 }, minTurn: 4,
    text: "王都天文台的塔頂亮著燈。守塔人說今晚有百年一次的星象，問{name}要不要留下來看。",
    choices: [
      { label: "留下觀星", hint: "魔法 ↑ 智力 ↑ 心情 ↑", effects: { magic: 4, intellect: 2, mood: 6 }, result: "她看著星圖在夜空裡一頁頁展開，直到東方泛白才想起要回家。" },
      { label: "幫忙整理星圖", hint: "金錢 +40、智力 ↑ 壓力 ↑", effects: { money: 40, stress: 3, intellect: 2 }, result: "她協助守塔人校對了一整晚的紀錄，換來一小袋謝禮與一句「下次再來」。" },
      { label: "早點回去", hint: "壓力 ↓ 心情 ↑", effects: { stress: -4, mood: 2 }, result: "她向守塔人道別。回家的路上，她還是忍不住回頭看了好幾次。" },
    ],
  },
  {
    id: "magic_outburst", title: "魔法失控", icon: "flame", cat: "study", once: true, weight: 1.3,
    requires: { magic: 15 },
    text: "魔法課上，{name}的咒文突然失控。星砂像暴風一樣散開，整間教室的紙張都浮了起來。",
    choices: [
      { label: "穩住咒文", hint: "魔法檢定", check: { stat: "magic", dc: 40 }, success: { effects: { magic: 5, charm: 2, stress: 4 }, result: "她深吸一口氣，把星砂重新收束成一道細細的光。老師點了點頭。" }, fail: { effects: { stress: 10, stamina: -4, mood: -3 }, result: "星砂炸開，她跌坐在地。老師及時張開結界，但她的手臂還是被劃傷了。" } },
      { label: "請老師幫忙", hint: "壓力 ↓ 道德 ↑", effects: { stress: -2, morality: 2, magic: 1 }, result: "老師揮手讓紙張落回原位，沒有責備她，只說：「知道什麼時候求助，也是魔法的一部分。」" },
      { label: "假裝沒事", hint: "壓力 ↑ 心情 ↓", effects: { stress: 6, mood: -4 }, result: "她若無其事地撿起課本，但整堂課都不敢再碰咒文。" },
    ],
  },
  {
    id: "poetry_recital", title: "詩歌朗誦會", icon: "book", cat: "study", once: true, weight: 1,
    requires: { art: 20 },
    text: "鎮上的詩歌朗誦會貼出公告，歡迎任何人上台。{name}把寫好的詩藏在口袋裡，站在會場外猶豫。",
    choices: [
      { label: "上台朗誦", hint: "魅力 ↑ 氣質 ↑ 壓力 ↑", effects: { charm: 4, grace: 2, stress: 5, mood: 4 }, result: "她的聲音一開始有些發抖，但唸到最後一段時，全場安靜得只剩她的呼吸。" },
      { label: "在台下旁聽", hint: "心情 ↑ 智力 ↑ 藝術 ↑", effects: { mood: 4, intellect: 2, art: 1 }, result: "她坐在最後一排，把喜歡的句子抄進筆記本。回家後，她寫了一首新的詩。" },
      { label: "把詩送給詩人", hint: "藝術 ↑ 道德 ↑", effects: { art: 3, morality: 2, mood: 3 }, result: "老詩人讀完後笑了：「這首詩裡有一顆還沒決定要發光的星星。」" },
    ],
  },

  // ── 工作事件 ──
  {
    id: "lost_wallet", title: "客人的遺失物", icon: "moneybag", cat: "work", once: true, weight: 1.2,
    text: "打烊前，{name}在桌腳邊撿到一個沉甸甸的錢包。裡面有金幣，還有一張孩子的畫像。",
    choices: [
      { label: "交給店長", hint: "道德 ↑ 心情 ↑", effects: { morality: 4, mood: 3 }, result: "隔天失主回來，握著她的手道謝。店長把這件事寫在櫃檯的小黑板上。" },
      { label: "留在身邊", hint: "金錢 +120、道德 ↓ 壓力 ↑", effects: { money: 120, morality: -6, stress: 3 }, result: "她把錢包收進抽屜。那晚她翻來覆去，總覺得有人在外面敲門。" },
      { label: "在原地等失主", hint: "體力 ↓ 道德 ↑ 金錢 +20", effects: { stamina: -2, morality: 3, money: 20 }, result: "她等到街燈亮起，終於看見一個慌張的旅人跑回來。對方硬塞給她一點謝禮。" },
    ],
  },
  {
    id: "shop_recommendation", title: "店長的推薦", icon: "letter", cat: "work", once: true, weight: 1,
    requires: { charm: 30 },
    text: "裁縫店的老闆說，王城商行正在找一位年輕的助手，問{name}有沒有興趣。",
    choices: [
      { label: "接受推薦", hint: "金錢 +150、壓力 ↑ 魅力 ↑", effects: { money: 150, stress: 8, charm: 2 }, result: "她走進商行那天，發現裡面的每個人都穿著她曾經縫過的衣服。" },
      { label: "婉拒好意", hint: "心情 ↑ 道德 ↑", effects: { mood: 4, morality: 2 }, result: "她謝謝老闆的信任，說自己還想在小鎮多學一陣子。老闆笑著拍拍她的肩。" },
      { label: "推薦給朋友", hint: "道德 ↑ 魅力 ↑ 心情 ↑", effects: { morality: 4, charm: 2, mood: 3 }, result: "她把機會讓給了更需要的人。朋友後來寄來一封信，說那裡的風景很好。" },
    ],
  },
  {
    id: "warehouse_accident", title: "貨倉意外", icon: "flame", cat: "work", once: true, weight: 1.2,
    requires: { stamina: 30 },
    text: "貨倉的架子突然發出斷裂聲。一個孩子還站在下面，貨物正往下傾倒。",
    choices: [
      { label: "衝過去救人", hint: "武藝檢定", check: { stat: "combat", dc: 36 }, success: { effects: { morality: 4, money: 60, stamina: -2 }, result: "她撲過去把孩子推開，貨物擦著她的肩膀砸在地上。老闆堅持塞給她一筆謝禮。" }, fail: { effects: { stamina: -8, stress: 8, morality: 2 }, result: "她護住了孩子，自己的腳卻被木箱壓傷。孩子平安，她卻得休息好幾天。" } },
      { label: "大聲警告", hint: "道德 ↑ 壓力 ↑", effects: { morality: 2, stress: 4, mood: -2 }, result: "孩子聽見喊聲跑開，貨物砸在空地上。沒有人受傷，但她整晚都在發抖。" },
      { label: "先保住自己", hint: "壓力 ↓ 道德 ↓ 心情 ↓", effects: { stress: -2, morality: -4, mood: -3 }, result: "她退到安全的地方。事後沒有人責怪她，但她一直記得那個孩子驚恐的眼神。" },
    ],
  },
  {
    id: "merchant_caravan", title: "旅行商隊", icon: "moneybag", cat: "work", once: false, weight: 0.8, cooldown: 12, minTurn: 12,
    text: "旅行商隊要在王都與邊境之間往返，領隊問{name}要不要隨行，幫忙記帳與照顧貨物。",
    choices: [
      { label: "隨隊出發", hint: "金錢 +180、壓力 ↑ 體力 ↓", effects: { money: 180, stress: 12, stamina: -3, intellect: 2 }, result: "她跟著商隊走了十天，看見邊境的星空比王都更亮。" },
      { label: "留在小鎮", hint: "心情 ↑ 家事 ↑", effects: { mood: 5, housework: 1 }, result: "她婉拒了邀請。那天晚上，她把自己的小屋打掃得特別乾淨。" },
      { label: "只送到城門", hint: "金錢 +60、心情 ↑", effects: { money: 60, mood: 2, stress: 2 }, result: "她送商隊到城門，領隊分給她一小袋車馬費，說下次再一起走更遠。" },
    ],
  },

  // ── 生活事件 ──
  {
    id: "dream_sea", title: "夢中的星海", icon: "star", cat: "rest", once: false, weight: 0.9, cooldown: 8,
    requires: { starlight: 1 },
    text: "夜裡，{name}夢見自己站在一片發光的海上。星之碎片在胸口輕輕震動，像是在替她指路。",
    choices: [
      { label: "追尋星光", hint: "魔法 ↑ 心情 ↑ 壓力 ↓", effects: { magic: 4, mood: 8, stress: -3 }, result: "她在夢裡走了很久，醒來時手心還留著一點溫度。" },
      { label: "停下來看海", hint: "壓力 ↓ 心情 ↑", effects: { stress: -8, mood: 5 }, result: "她沒有追，只是靜靜看著浪。醒來後，她覺得心裡某個地方被擦亮了。" },
      { label: "呼喚星星", hint: "魔法 ↑ 心情 ↑", effects: { magic: 2, mood: 3, stress: -2 }, result: "遠處傳來一聲溫柔的回應。她醒來時，窗外的星星正落在她枕邊。" },
    ],
  },
  {
    id: "hot_spring", title: "溫泉旅館", icon: "tea", cat: "rest", once: false, weight: 0.9, cooldown: 8,
    requires: { money: 100 },
    text: "山腳下新開了一間溫泉旅館。老闆說，今晚的湯池正好能看到星星。",
    choices: [
      { label: "去泡溫泉", hint: "金錢 −80、壓力大幅下降", effects: { money: -80, stress: -25, mood: 10, stamina: 2 }, result: "熱氣把她的疲憊一點一點帶走。她靠在池邊，看見星星在霧氣裡一閃一閃。" },
      { label: "在家泡茶", hint: "壓力 ↓ 心情 ↑ 家事 ↑", effects: { stress: -8, mood: 3, housework: 1 }, result: "她燒了一壺熱水，坐在窗邊慢慢喝。雖然沒有溫泉，卻也很安靜。" },
      { label: "幫旅館打掃換住宿", hint: "家事 ↑ 壓力 ↓ 金錢 −20", effects: { money: -20, housework: 3, stress: -12, mood: 6 }, result: "她幫忙整理客房，換來一晚住宿。老闆還多給了她一籃剛蒸好的包子。" },
    ],
  },
  {
    id: "cat_roof", title: "屋頂的貓", icon: "cat", cat: "rest", once: true, weight: 1.1,
    requiresFlags: { catAdopted: true }, minTurn: 5,
    text: "星屑不見了。{name}找了好久，才發現牠蹲在屋頂上，對著一顆特別亮的星星發呆。",
    choices: [
      { label: "陪牠看星星", hint: "心情 ↑ 壓力 ↓", effects: { mood: 6, stress: -4, flags: { catRoofSeen: true } }, result: "她爬上屋頂，坐在星屑旁邊。貓咪把頭靠在她肩上，呼嚕聲蓋過了夜風。" },
      { label: "小心把牠抱下來", hint: "體力 ↓ 道德 ↑", effects: { stamina: -2, morality: 3, flags: { catRoofSeen: true, catRescued: true } }, result: "她踩著搖晃的瓦片把星屑抱回屋裡。貓咪在她懷裡掙扎了一下，最後還是乖乖窩好。" },
      { label: "在下面叫牠", hint: "心情 ↑", effects: { mood: 2, flags: { catRoofSeen: true } }, result: "星屑看了她一眼，慢吞吞地沿著牆跳下來。她發誓下次一定要把窗戶關好。" },
    ],
  },
  {
    id: "garden_nap", title: "花園午睡", icon: "heart", cat: "rest", once: false, weight: 0.9, cooldown: 8,
    requiresStress: 30,
    text: "午後的陽光落在花園長椅上，{name}原本只是想坐一下，眼皮卻越來越重。",
    choices: [
      { label: "好好睡一覺", hint: "壓力大幅下降、心情 ↑", effects: { stress: -12, mood: 8, stamina: 1 }, result: "她醒來時，身上蓋著一件不知道誰留下的外套，花瓣落在她的頭髮上。" },
      { label: "把花園畫下來", hint: "藝術 ↑ 心情 ↑", effects: { art: 4, mood: 4, stress: -4 }, result: "她畫到一半又睡著了。醒來後，畫紙上多了一隻歪歪的蝴蝶。" },
      { label: "起來走一走", hint: "體力 ↑ 心情 ↑", effects: { stamina: 1, mood: 3, stress: -3 }, result: "她伸了個懶腰，沿著花圃慢慢走了一圈。" },
    ],
  },
  {
    id: "cat_gift", title: "星屑的禮物", icon: "cat", cat: "rest", once: true, weight: 0.9,
    requiresFlags: { catRoofSeen: true }, minTurn: 8,
    text: "清晨，{name}在門口發現一隻死老鼠。星屑坐在旁邊，尾巴翹得高高的，一臉得意。",
    choices: [
      { label: "摸摸牠的頭", hint: "心情 ↑ 道德 ↑", effects: { mood: 8, morality: 1 }, result: "她蹲下來摸摸星屑。貓咪把獵物推到她腳邊，像是把全世界最珍貴的寶物送給了她。" },
      { label: "把獵物埋起來", hint: "道德 ↑ 家事 ↑ 心情 ↑", effects: { morality: 3, housework: 2, mood: 3 }, result: "她在花園裡挖了個小坑。星屑全程監工，似乎對這個處理方式不太滿意。" },
      { label: "帶去給教堂的貓", hint: "道德 ↑ 心情 ↑", effects: { morality: 4, mood: 4 }, result: "修士哭笑不得地收下這份「禮物」。教堂的老貓倒是很滿意。" },
    ],
  },

  // ── 社交事件 ──
  {
    id: "street_poet", title: "街頭詩人", icon: "book", cat: "social", once: false, weight: 1, cooldown: 10,
    requires: { art: 20 },
    text: "市集角落有個街頭詩人，正用粉筆在地上寫詩。圍觀的人不多，他卻唸得很認真。",
    choices: [
      { label: "打賞詩人", hint: "金錢 −30、藝術 ↑ 心情 ↑", effects: { money: -30, art: 3, mood: 5 }, result: "詩人收下金幣，替她即興寫了一首關於星星的短詩。" },
      { label: "和他聊詩", hint: "魅力 ↑ 智力 ↑ 藝術 ↑", effects: { charm: 3, intellect: 2, art: 2 }, result: "他們聊到路燈亮起。臨走前，詩人說：「你心裡也有一首還沒寫完的詩。」" },
      { label: "靜靜聽完", hint: "心情 ↑ 壓力 ↓", effects: { mood: 4, stress: -2 }, result: "她站在人群最後面，把整首詩聽完才離開。" },
    ],
  },
  {
    id: "charity_bazaar", title: "孤兒院義賣", icon: "heart", cat: "social", once: true, weight: 1,
    requires: { morality: 40 },
    text: "教堂前的廣場舉辦義賣，為孤兒院籌措冬衣。修士問{name}願不願意幫忙。",
    choices: [
      { label: "捐款", hint: "金錢 −100、道德 ↑ 心情 ↑", effects: { money: -100, morality: 5, mood: 5 }, result: "她沒有留下名字，只把錢袋放進捐款箱。孩子們後來畫了一張卡片放在教堂門口。" },
      { label: "幫忙義賣", hint: "家事 ↑ 魅力 ↑ 壓力 ↑", effects: { housework: 3, charm: 3, stress: 4, morality: 3 }, result: "她從早忙到晚，嗓子都啞了。收攤時，孩子們圍著她唱了一首歌。" },
      { label: "只買一件小東西", hint: "金錢 −20、道德 ↑ 心情 ↑", effects: { money: -20, morality: 2, mood: 3 }, result: "她買了一條手織圍巾。雖然不貴，但她整個冬天都戴著。" },
    ],
  },
  {
    id: "ball_invitation", title: "舞會邀約", icon: "letter", cat: "social", once: true, weight: 1,
    requires: { grace: 40 }, minTurn: 10,
    text: "王城的舞會邀請函又送來了。這次不是茶會，而是正式的星夜舞會。",
    choices: [
      { label: "盛裝赴約", hint: "金錢 −80、魅力 ↑ 氣質 ↑", effects: { money: -80, charm: 5, grace: 3, mood: 4, flags: { noble: true } }, result: "她在舞池中央旋轉，裙襬像一朵盛開的花。有人低聲問：「那位就是星丘的姑娘嗎？」" },
      { label: "婉拒邀請", hint: "心情 ↑ 壓力 ↓", effects: { mood: 3, stress: -3 }, result: "她把邀請函收進抽屜，泡了一杯茶。今晚的星丘比王城更適合她。" },
      { label: "帶朋友一起去", hint: "金錢 −100、魅力 ↑ 道德 ↑", effects: { money: -100, charm: 3, morality: 3, mood: 6, flags: { noble: true } }, result: "她挽著朋友的手走進舞廳。兩個人都不太會跳舞，卻笑了一整晚。" },
    ],
  },
  {
    id: "lulu_letter", title: "老朋友來信", icon: "letter", cat: "social", once: true, weight: 1,
    requiresFlags: { luluFriend: true }, minTurn: 10,
    text: "露露寄來一封信，信紙上有淡淡的薰衣草香。她說自己要去遠方旅行，問{name}要不要一起。",
    choices: [
      { label: "回信答應", hint: "心情 ↑ 道德 ↑ 壓力 ↑", effects: { mood: 6, morality: 2, stress: 2, flags: { luluClose: true } }, result: "她寫了長長的回信，最後在信封上畫了一顆星星。" },
      { label: "回信婉拒", hint: "心情 ↑ 壓力 ↓", effects: { mood: 3, stress: -3 }, result: "她祝露露一路平安，並約好等她回來再一起喝茶。" },
      { label: "暫時不拆信", hint: "壓力 ↓ 心情 ↓", effects: { stress: -2, mood: -2 }, result: "她把信放在窗邊，看了好幾天，最後還是沒有拆開。" },
    ],
  },
  {
    id: "lulu_wedding", title: "露露的婚禮", icon: "heart", cat: "social", once: true, weight: 0.9,
    requiresFlags: { luluClose: true }, minTurn: 30,
    text: "露露要結婚了。喜帖上寫著她的名字，還有一行小字：「如果你能來，我會很高興。」",
    choices: [
      { label: "參加婚禮", hint: "金錢 −60、魅力 ↑ 心情 ↑", effects: { money: -60, charm: 3, mood: 10, morality: 2 }, result: "她坐在台下，看著露露走過紅毯，忽然想起很多年前那個紅著眼睛來找她的小女孩。" },
      { label: "送一份禮物", hint: "金錢 −100、道德 ↑ 心情 ↑", effects: { money: -100, morality: 4, mood: 6 }, result: "她挑了一對星形耳環，附上一張卡片：「願你往後的日子，都有星星照路。」" },
      { label: "寫信祝福", hint: "心情 ↑ 道德 ↑", effects: { mood: 3, morality: 2 }, result: "她沒有去，但寫了一封很長的信。露露回信說，她把信讀給新郎聽了。" },
    ],
  },
];

const MICRO_EVENTS = [
  { id: "micro_study_tea", cat: "study", weight: 1, text: "圖書館管理員請她喝了一杯熱茶。", effects: { mood: 2, stress: -2 } },
  { id: "micro_study_note", cat: "study", weight: 1, text: "她在舊書裡找到一張手寫星圖。", effects: { intellect: 1, art: 1 } },
  { id: "micro_study_rain", cat: "study", weight: 1, text: "雨聲剛好適合背誦。", effects: { intellect: 1, stress: -1 } },
  { id: "micro_study_star", cat: "study", weight: 1, text: "窗外的星星對她眨了一下眼。", effects: { magic: 1, mood: 2 } },
  { id: "micro_work_tip", cat: "work", weight: 1, text: "客人多給了一點小費。", effects: { money: 15, mood: 1 } },
  { id: "micro_work_recipe", cat: "work", weight: 1, text: "廚房阿姨教她一道湯。", effects: { housework: 2 } },
  { id: "micro_work_song", cat: "work", weight: 1, text: "同事哼了一首歌，她記住了旋律。", effects: { art: 1, mood: 2 } },
  { id: "micro_work_rest", cat: "work", weight: 1, text: "店長讓她提早休息。", effects: { stress: -3 } },
  { id: "micro_rest_cat", cat: "rest", weight: 1, text: "貓咪在窗台陪她打盹。", effects: { mood: 3 } },
  { id: "micro_rest_flower", cat: "rest", weight: 1, text: "她在路邊摘到一朵小花。", effects: { mood: 2, charm: 1 } },
  { id: "micro_rest_dream", cat: "rest", weight: 1, text: "她夢見自己飛過星海。", effects: { magic: 1, stress: -2 } },
  { id: "micro_rest_bread", cat: "rest", weight: 1, text: "烤麵包的香氣充滿小屋。", effects: { housework: 1, mood: 2 } },
  { id: "micro_social_gossip", cat: "social", weight: 1, text: "她聽到一段有趣的王都傳聞。", effects: { intellect: 1, mood: 1 } },
  { id: "micro_social_flower", cat: "social", weight: 1, text: "花店老闆送她一枝花。", effects: { charm: 1, mood: 2 } },
  { id: "micro_social_laugh", cat: "social", weight: 1, text: "孩子們的笑聲讓她放鬆下來。", effects: { stress: -2, mood: 2 } },
  { id: "micro_social_letter", cat: "social", weight: 1, text: "她收到一封短短的問候信。", effects: { morality: 1, mood: 2 } },
];

const ILLNESS_EVENT = {
  id: "illness", title: "身體發出的警訊", icon: "rain", once: false,
  text: "{name}連續好幾天熬夜讀書，今天早上起來時頭重腳輕，額頭燙得嚇人。",
  choices: [
    { label: "好好休息一天", hint: "金錢 −80、壓力大幅下降", requires: { money: 80 }, effects: { money: -80, stress: -30, stamina: -3, mood: -5 }, result: "她喝下熱湯，睡了一整天。醒來時，窗外的星星已經出來了。" },
    { label: "吃點藥，繼續撐著", hint: "體力 ↓ 心情 ↓", effects: { stress: -10, stamina: -8, mood: -10 }, result: "她吞下苦澀的藥，硬撐著把今天的計畫做完。你看著她蒼白的臉，有些心疼。" },
  ],
};

const STORY_EVENTS = {
  8: {
    id: "star1", title: "星之碎片・微光", icon: "star", story: true,
    text: "森林深處，{name}發現一團微弱的光。那是一枚從天上掉下來的星之碎片，旁邊還蜷著一隻受傷的星靈。",
    choices: [
      { label: "留下來照顧星靈", hint: "金錢 −50、道德 ↑、獲得星之碎片", requires: { money: 50 }, effects: { money: -50, morality: 5, mood: 5, starlight: 1 }, result: "她用藥草替星靈包紮，守了一整夜。天亮時，星靈化成一點光，鑽進她的掌心。" },
      { label: "帶去教堂求助", hint: "道德 ↑、獲得星之碎片", effects: { morality: 3, stress: 3, starlight: 1 }, result: "修士與她一起祈禱。星靈恢復後，留下碎片作為謝禮。" },
      { label: "假裝沒有看見", hint: "金錢 +100", effects: { money: 100, mood: -5, morality: -2 }, result: "她撿走星靈身旁的錢袋，快步離開。身後的光，慢慢暗了下去。" },
    ],
  },
  22: {
    id: "star2", title: "星之碎片・試煉", icon: "flame", story: true,
    text: "豐收祭的夜晚，市集突然起火。濃煙中傳來孩子的哭聲，而星之碎片正在火場中央發亮。",
    choices: [
      { label: "衝進火場救人", hint: "武藝檢定、獲得星之碎片", check: { stat: "combat", dc: 34 }, success: { effects: { starlight: 1, morality: 8, stamina: -3, stress: 6 }, result: "她披著濕布衝進火場，抱出兩個孩子，也在最後一刻抓住了星之碎片。" }, fail: { effects: { stamina: -8, stress: 12, mood: -5 }, result: "她被濃煙逼退，幸好消防隊及時趕到。孩子平安，碎片卻在混亂中消失了。" } },
      { label: "用魔法壓制火勢", hint: "魔法檢定、獲得星之碎片", check: { stat: "magic", dc: 34 }, success: { effects: { starlight: 1, magic: 3, stress: 5 }, result: "她召來一場星輝之雨，火勢漸漸熄滅。碎片在灰燼中靜靜發光。" }, fail: { effects: { stress: 10, mood: -4 }, result: "她的魔力不夠，火勢直到天亮才被撲滅。碎片已經不知去向。" } },
      { label: "先帶大家撤離", hint: "道德 ↑", effects: { morality: 4, mood: -3, stress: 5 }, result: "她沒有拿到碎片，但所有人都平安。她告訴自己，這已經足夠。" },
    ],
  },
  40: {
    id: "star3", title: "星之碎片・抉擇", icon: "star", story: true,
    text: "星丘上空出現一道巨大的星門。星之守門人的聲音在她耳邊響起：「妳已經走到這裡了。要接受星辰的力量，還是走自己的路？」",
    choices: [
      { label: "接受星辰之力", hint: "魔法 ↑、壓力 ↑、獲得星之碎片", effects: { starlight: 1, magic: 10, stress: 10, mood: 5 }, result: "星門化作光雨落在她身上。她感覺自己聽得見每一顆星星的心跳。" },
      { label: "拒絕力量，守護平凡", hint: "道德 ↑、心情 ↑、獲得星之碎片", effects: { starlight: 1, morality: 10, mood: 10, stress: -5 }, result: "她向星門鞠躬，說：「我想用自己的雙腳走到那裡。」星門沒有消失，反而變得更溫柔。" },
      { label: "要求更多的力量", hint: "魔法 ↑↑、道德 ↓", effects: { magic: 15, morality: -10, stress: 15 }, result: "星門給了她遠超負荷的力量。她的眼睛一瞬間變成銀色，又慢慢恢復原狀。" },
    ],
  },
};

const BIRTHDAY_EVENTS = {
  12: {
    id: "birthday12", title: "十二歲生日", icon: "cake", birthday: true,
    text: "今天是{name}的十二歲生日。你準備了一個小蛋糕，還有一份禮物。",
    choices: [
      { label: "送她一本故事書", hint: "智力 ↑ 心情 ↑", effects: { intellect: 6, mood: 5 }, result: "她當晚就把書讀完了，還興奮地跟你分享最喜歡的篇章。" },
      { label: "送她一把木劍", hint: "武藝 ↑ 體力 ↑", effects: { combat: 6, stamina: 2, mood: 4 }, result: "她在院子裡揮了一下午的劍，晚餐時手臂還在發抖。" },
      { label: "送她一枚星形髮夾", hint: "魅力 ↑ 氣質 ↑", effects: { charm: 6, grace: 2, mood: 5 }, result: "她小心翼翼地戴上髮夾，對著鏡子笑了好久。" },
    ],
  },
  24: {
    id: "birthday24", title: "十四歲生日", icon: "cake", birthday: true,
    text: "十四歲的生日，{name}已經長高了不少。她說今年的願望是「變得更可靠」。",
    choices: [
      { label: "送她一張星圖", hint: "魔法 ↑ 智力 ↑", effects: { magic: 6, intellect: 3, mood: 4 }, result: "她把星圖掛在床頭，每晚睡前都要看上幾眼。" },
      { label: "送她一件旅行斗篷", hint: "氣質 ↑ 魅力 ↑", effects: { grace: 6, charm: 3, mood: 4 }, result: "斗篷的顏色很襯她。她轉了一圈，問你：「這樣像不像冒險者？」" },
      { label: "送她一雙結實的靴子", hint: "體力 ↑ 武藝 ↑", effects: { stamina: 4, combat: 4, mood: 3 }, result: "她立刻穿著新靴子跑了出去，回來時鞋底沾滿了泥。" },
    ],
  },
  36: {
    id: "birthday36", title: "十六歲生日", icon: "cake", birthday: true,
    text: "十六歲生日。{name}在星丘上坐了很久，最後回頭問你：「你覺得，我現在是個什麼樣的人？」",
    choices: [
      { label: "送她一套畫具", hint: "藝術 ↑↑", effects: { art: 8, mood: 5 }, result: "她沒有立刻回答，只是低頭笑了。那天晚上，她畫了一幅星丘的夜景送給你。" },
      { label: "送她一枚護身符", hint: "道德 ↑ 壓力 ↓", effects: { morality: 5, stress: -10, mood: 5 }, result: "她把護身符貼身收好，說：「這樣，不管去哪裡都不會迷路了。」" },
      { label: "送她一件舞會禮服", hint: "魅力 ↑ 氣質 ↑", effects: { charm: 8, grace: 3, mood: 5 }, result: "她換上禮服，在鏡子前轉了一圈。你突然發現，她已經不是那個需要你牽著手的小女孩了。" },
    ],
  },
};

const ENDINGS = [
  {
    id: "star_goddess", title: "星之女神", subtitle: "The Star Goddess", cg: "cg_star_goddess", tone: "gold",
    hint: "集齊三枚星之碎片，並讓星璃擁有足夠的力量與善良。",
    paragraphs: [
      "八年後的星丘，夜空為{name}敞開。三枚星之碎片在她掌心化為銀河，溫柔地繞著她旋轉。",
      "她沒有成為任何人的所有物，也沒有被王冠或權力留下。她成為星辰與大地之間的守門人，替迷路的人點燈，替疲憊的人守夜。",
      "每隔一段時間，她還是會回到星丘的小屋，烤一盤有點焦的麵包，坐在窗邊和你說說話。她說，星星再多，也要記得回家的路。",
    ],
  },
  {
    id: "queen", title: "星辰女王", subtitle: "The Star Queen", cg: "cg_queen", tone: "gold",
    hint: "魅力、氣質與智力兼具，並踏入王城社交圈。",
    paragraphs: [
      "{name}戴上了王冠。那頂王冠比想像中沉，但她站得很穩。",
      "她沒有把王座當成終點，而是把它當成一張更大的書桌。她改革稅制、興建學校，讓每一個孩子都能讀書，也讓每一顆星星都能被看見。",
      "人民說，女王的笑像冬夜裡的爐火。她聽了只是笑笑，然後繼續批閱下一份公文。",
    ],
  },
  {
    id: "princess", title: "玫瑰王妃", subtitle: "The Rose Princess", cg: "cg_princess", tone: "rose",
    hint: "魅力與氣質出眾，成為王城裡最耀眼的存在。",
    paragraphs: [
      "{name}嫁入了王室。婚禮那天，整座王城的玫瑰都開了。",
      "她很快發現，王妃不只是站在陽台上揮手。她用自己的方式照顧孤兒院、舉辦義賣，讓華麗的宮廷多了一点人情味。",
      "有人說她幸運。她只是想起星丘的風，想起你教她的事：真正的光，不是被多少人看見，而是能照亮多少人。",
    ],
  },
  {
    id: "mage", title: "宮廷魔法師", subtitle: "Court Mage", cg: "cg_mage", tone: "violet",
    hint: "魔法與智力達到高峰，進入王城魔法學院。",
    paragraphs: [
      "{name}的名字被刻在王城魔法學院的長廊上。她是近百年來最年輕的宮廷魔法師。",
      "她研究星辰的軌跡，也研究如何用魔法讓農田豐收、讓旅人平安回家。她的實驗室裡總是有很多書，還有一隻喜歡睡在星圖上的貓。",
      "偶爾，她會回到星丘，一個人坐到天亮。她說那不是懷念，只是提醒自己：魔法再大，也要從一顆小小的星星開始。",
    ],
  },
  {
    id: "knight", title: "白銀騎士團長", subtitle: "Knight Commander", cg: "cg_knight", tone: "silver",
    hint: "武藝與體力出眾，成為王國最可靠的劍。",
    paragraphs: [
      "{name}穿上了銀白鎧甲，成為王國最年輕的騎士團長。她的劍術乾淨俐落，正如她的人。",
      "她巡視邊境、護送商隊，也教導新兵如何在戰鬥中保護彼此。她常說：「劍不是用來證明自己有多強，而是用來讓身後的人不必害怕。」",
      "每次回到王都，她都會先去市集買一袋蘋果，再繞到星丘坐一會兒。鎧甲很重，但她的步伐一直很輕。",
    ],
  },
  {
    id: "artist", title: "星夜畫家", subtitle: "Starlight Artist", cg: "cg_artist", tone: "amber",
    hint: "藝術達到高峰，讓世界看見星丘的顏色。",
    paragraphs: [
      "{name}的畫展在王都引起了轟動。人們說，她的畫裡有一種只有在星丘才能看見的光。",
      "她畫星空、畫市集、畫雨後的森林，也畫一個在窗邊等她回家的人。她不再需要向任何人證明什麼，只是誠實地畫著自己看見的世界。",
      "展覽最後一天，她把最喜歡的那幅畫留在展廳角落，沒有署名。畫的是一個小女孩，站在星丘上，抬頭看著很遠很遠的地方。",
    ],
  },
  {
    id: "scholar", title: "大賢者", subtitle: "The Sage", cg: "cg_scholar", tone: "blue",
    hint: "智力達到頂峰，成為王國最受敬重的學者。",
    paragraphs: [
      "{name}花了八年時間讀完王都圖書館的每一本書，又花了更長的時間寫下自己的那一本。",
      "她的著作被翻譯成各國語言，學者們稱她為「星之賢者」。但她最喜歡的，還是傍晚時分坐在窗邊，替來問問題的孩子們解釋星星為什麼會發光。",
      "她說，知識不是用來把別人比下去的。知識是一盞燈，提得越高，越能照亮腳下的路。",
    ],
  },
  {
    id: "lady", title: "名門淑女", subtitle: "The Lady", cg: "cg_lady", tone: "rose",
    hint: "氣質與家事兼具，將生活經營成一首溫柔的詩。",
    paragraphs: [
      "{name}把星丘的小屋整理得溫暖而明亮。窗台上總有花，爐子上總有湯，桌上總有一本讀到一半的書。",
      "她沒有成為傳說，卻成了許多人記憶裡最安心的那盞燈。鄰居的孩子喜歡來找她學寫字，旅人喜歡在她家歇腳，連路過的貓都知道這裡有食物。",
      "有人問她會不會覺得可惜。她笑著搖頭：「能把平凡的日子過好，本身就很了不起啊。」",
    ],
  },
  {
    id: "merchant", title: "黃金商會會長", subtitle: "Merchant Queen", cg: "cg_merchant", tone: "gold",
    hint: "累積足夠的財富與智慧，建立自己的商會。",
    paragraphs: [
      "{name}從一個小小的市集攤位開始，建立了橫跨三國的商會。她的名字成了誠信的代名詞。",
      "她沒有忘記自己從哪裡來。商會的利潤有一部分固定用來修路、蓋學校、幫助付不起學費的孩子。她說，錢要流動才有價值，人也是。",
      "每次簽完一筆大訂單，她都會給自己放半天假，去市集買一束白色的花。老闆還是會多送她一顆糖。",
    ],
  },
  {
    id: "commoner", title: "平凡幸福", subtitle: "A Quiet Happiness", cg: "cg_commoner", tone: "green",
    hint: "沒有走上最耀眼的路，卻找到了屬於自己的幸福。",
    paragraphs: [
      "{name}沒有成為女王，也沒有成為傳說。她回到了星丘，在離家不遠的地方住了下來。",
      "她種花、烤麵包、替鄰居照顧孩子，偶爾去王都看一場戲。日子很普通，卻每一天都扎扎實實地屬於她。",
      "某個夏夜，她坐在星丘上，看著滿天星星，忽然想起八年前那個拉著你衣角的小女孩。她輕輕笑了，對身邊的你說：「謝謝你，讓我成為我自己。」",
    ],
  },
  {
    id: "dark_queen", title: "暗夜女王", subtitle: "The Dark Queen", cg: "cg_dark_queen", tone: "dark",
    hint: "擁有強大的魔法，卻讓道德沉入黑夜。",
    paragraphs: [
      "{name}得到了她想要的力量。星門在她身後關上，整個王國的夜空從此少了一半的星星。",
      "她坐上王座，用恐懼維持秩序。沒有人敢直視她的眼睛，也沒有人敢問她是否快樂。",
      "只有在某些深夜，她會獨自走到星丘，看著那枚不再發光的碎片。風裡似乎還留著八年前的笑聲，但她已經想不起來，自己最初為什麼想要力量。",
    ],
  },
];

const MOOD_LABELS = {
  happy: "愉快",
  neutral: "平靜",
  sad: "低落",
  angry: "煩躁",
  surprised: "驚訝",
};

const STAT_LABELS = Object.fromEntries(STAT_DEFS.map((s) => [s.id, s.name]));
const STAT_ICONS = Object.fromEntries(STAT_DEFS.map((s) => [s.id, s.icon]));
const STAT_COLORS = Object.fromEntries(STAT_DEFS.map((s) => [s.id, s.color]));
