export type MealSlotKey = 'breakfast' | 'lunch' | 'dinner';

export interface MealSwapOption {
  id: string;
  meal: string;
  slotKey: MealSlotKey;
  avoid: string;
  replaceWith: string;
  reason: string;
}

interface SwapSeed {
  avoids: string[];
  mains: string[];
  sides: string[];
  drinksOrSoups: string[];
  reason: string;
}

const BREAKFAST_HANDCRAFTED: Omit<MealSwapOption, 'id' | 'slotKey'>[] = [
  {
    meal: '元氣早餐',
    avoid: '鐵板麵加蛋＋中杯含糖大冰奶',
    replaceWith: '烤地瓜一顆＋茶葉蛋＋無糖高纖豆漿',
    reason: '避開反式脂肪與精緻澱粉糖彈，地瓜抗性澱粉與豆漿蛋白質讓餐後血糖平穩不嗜睡。',
  },
  {
    meal: '元氣早餐',
    avoid: '培根蛋餅淋厚醬油膏＋含糖紅茶',
    replaceWith: '蔬菜起司全麥蛋餅（不淋醬）＋無糖熱美式',
    reason: '加工培根與醬油膏鈉含量極高，改以原味全麥搭配蔬菜可大幅減少血壓波動。',
  },
  {
    meal: '元氣早餐',
    avoid: '油條燒餅＋含糖米漿',
    replaceWith: '全麥鮪魚蔬菜三明治（去美乃滋）＋無糖鮮奶',
    reason: '油條吸油量高易拉高三酸甘油酯，鮪魚與鮮奶則提供 Omega-3 與鈣質守護血管。',
  },
  {
    meal: '元氣早餐',
    avoid: '奶酥厚片吐司＋三合一即溶咖啡',
    replaceWith: '無糖希臘優格佐原味堅果與藍莓＋水煮蛋',
    reason: '奶酥與三合一含大量精製糖與飽和脂肪，優格堅果可補充好油脂與益生菌。',
  },
  {
    meal: '元氣早餐',
    avoid: '蔥抓餅加卡啦雞腿＋含糖冬瓜茶',
    replaceWith: '超商嫩雞胸沙拉＋地瓜半條＋無糖綠茶',
    reason: '抓餅層層酥油搭配油炸雞腿熱量破表，改為原型雞胸與高纖蔬果更穩糖控脂。',
  },
  {
    meal: '元氣早餐',
    avoid: '滷肉飯配貢丸湯當早餐',
    replaceWith: '燕麥片沖泡低脂鮮奶＋荷包蛋＋奇異果一顆',
    reason: '燕麥 β-葡聚醣有助降低壞膽固醇，奇異果富含高鉀與維生素 C 協助排鈉穩壓。',
  },
];

const LUNCH_HANDCRAFTED: Omit<MealSwapOption, 'id' | 'slotKey'>[] = [
  {
    meal: '均衡午餐',
    avoid: '炸排骨便當（白飯淋滷汁）＋半糖珍珠奶茶',
    replaceWith: '滷雞腿去皮便當（紫米飯減半、三樣深綠青菜）＋無糖烏龍茶',
    reason: '去掉裹粉油炸外皮與高鈉滷汁，先吃菜再吃肉最後吃紫米飯，可有效壓低飯後血糖高峰。',
  },
  {
    meal: '均衡午餐',
    avoid: '牛肉乾拌麵＋滷味拼盤淋沙茶醬',
    replaceWith: '自助餐烤鯖魚＋燙地瓜葉＋涼拌豆腐＋五穀飯半碗',
    reason: '鯖魚富含 Omega-3 幫助降低三酸甘油酯，避開高鈉沙茶醬更能保護血管壁。',
  },
  {
    meal: '均衡午餐',
    avoid: '勾芡肉羹飯／大腸麵線＋含糖青茶',
    replaceWith: '清燉蛤蜊絲瓜麵線（湯少喝）＋燙青菜不淋肉燥＋豆干',
    reason: '太白粉勾芡讓升糖指數飆升，改為清湯原型食材搭配植物蛋白更能穩定午後血糖。',
  },
  {
    meal: '均衡午餐',
    avoid: '咖哩炸豬排蛋包飯＋濃郁玉米濃湯',
    replaceWith: '香煎鮭魚藜麥健康餐盒（和風醬減半）＋無糖麥茶',
    reason: '咖哩塊與濃湯暗藏大量飽和脂肪與精緻澱粉，鮭魚藜麥提供優質蛋白質與好油脂。',
  },
  {
    meal: '均衡午餐',
    avoid: '鍋貼 10 顆淋辣油醬油＋酸辣湯',
    replaceWith: '燙青菜兩份＋白切去皮雞肉＋蒸蛋＋糙米飯半碗',
    reason: '鍋貼內餡肥肉比例高且油煎吸油，改採水煮清蒸主菜可輕鬆減少 400 大卡負擔。',
  },
  {
    meal: '均衡午餐',
    avoid: '炒飯加量＋酥炸甜不辣',
    replaceWith: '超商烤雞腿時蔬餐盒＋毛豆仁一包＋無糖氣泡水',
    reason: '炒飯為高油高澱粉組合，以高纖毛豆與烤雞腿替換能兼顧飽足感與血脂控制。',
  },
];

const DINNER_HANDCRAFTED: Omit<MealSwapOption, 'id' | 'slotKey'>[] = [
  {
    meal: '輕盈晚餐',
    avoid: '麻辣鍋吃到飽（喝湯配王子麵）＋啤酒',
    replaceWith: '昆布蔬菜清湯鍋（涮鯛魚片與板豆腐、不沾沙茶改蔥蒜醋）',
    reason: '火鍋湯底與酒精是三酸甘油酯飆升主因，昆布清湯配魚片高纖低鈉，睡前血糖更平穩。',
  },
  {
    meal: '輕盈晚餐',
    avoid: '鹽酥雞宵夜拼盤＋含糖檸檬愛玉',
    replaceWith: '清蒸鱸魚＋蒜炒空心菜＋番茄蛋花湯＋地瓜小半條',
    reason: '高溫回鍋油會誘發血管發炎反應，清蒸鮮魚搭配高鉀蔬菜有助夜間血壓平穩下降。',
  },
  {
    meal: '輕盈晚餐',
    avoid: '紅燒爌肉飯＋高鈉醃漬醬菜',
    replaceWith: '和風嫩豆腐沙拉＋香煎雞胸肉＋清炒菇類＋少量十穀飯',
    reason: '晚餐減少精緻澱粉與飽和脂肪攝取，能明顯改善隔天清晨空腹血糖與內臟脂肪堆積。',
  },
  {
    meal: '輕盈晚餐',
    avoid: '起司焗烤義大利麵＋大蒜奶油麵包',
    replaceWith: '番茄海鮮清炒筆管麵（麵減半）＋烤花椰菜＋無糖花草茶',
    reason: '白醬與焗烤起司飽和脂肪極高，改以番茄紅醬與海鮮抗氧化並控制夜間熱量。',
  },
  {
    meal: '輕盈晚餐',
    avoid: '泡麵加蛋配火腿罐頭',
    replaceWith: '關東煮白蘿蔔＋杏鮑菇＋高麗菜捲＋茶葉蛋（不喝湯）',
    reason: '泡麵單碗鈉量常破 1800mg，改選原型根莖與蔬菜搭配蛋類，兼顧方便與血壓安全。',
  },
  {
    meal: '輕盈晚餐',
    avoid: '夜市牛排淋黑胡椒醬＋鐵板麵＋紅茶',
    replaceWith: '乾煎里肌牛排（撒海鹽黑胡椒、不加醬）＋雙份花椰菜＋蒸南瓜',
    reason: '勾芡黑胡椒醬含糖又高鈉，改以蒸南瓜取代鐵板麵能大幅減少餐後血糖震盪。',
  },
];

const BREAKFAST_SEED: SwapSeed = {
  avoids: [
    '培根蛋餅淋厚醬油膏',
    '鐵板麵加蛋與荷包蛋',
    '燒餅油條配含糖米漿',
    '卡啦雞腿堡淋千島醬',
    '奶酥厚片吐司配甜奶茶',
    '蔥抓餅加起司火腿',
    '蘿蔔糕煎焦淋甜辣醬',
    '菠蘿麵包配調味乳',
    '肉鬆飯糰加油條脆片',
    '巧克力鬆餅淋糖漿',
    '鍋貼配含糖冰豆漿',
    '熱狗堡配碳酸飲料',
  ],
  mains: [
    '烤地瓜小條＋茶葉蛋',
    '全麥蔬菜蛋吐司（去美乃滋）',
    '原味燕麥片＋水煮蛋',
    '嫩煎雞胸全麥捲餅',
    '蒸南瓜一碗＋毛豆仁',
    '鮪魚洋蔥全麥三明治（無醬）',
    '雜糧饅頭半顆夾煎蛋青菜',
    '無糖希臘優格佐奇亞籽與堅果',
    '原味蔬菜蛋餅（不淋醬油膏）',
    '豆腐蔬菜溫沙拉＋半顆地瓜',
    '五穀飯糰（少油不加油條）',
    '香蕉半根＋水煮蛋＋原味核桃',
    '烤鮭魚飯糰（海苔原味）',
    '藜麥毛豆蛋沙拉盒',
    '紫米地瓜粥配嫩豆腐',
  ],
  sides: [''],
  drinksOrSoups: [
    '無糖高纖豆漿',
    '低脂鮮奶',
    '無糖熱美式',
    '無糖溫綠茶',
    '無糖黑豆漿',
    '無糖麥茶',
  ],
  reason: '以全穀原型澱粉搭配優質蛋白與無糖飲品，避免早晨血糖雲霄飛車與高鈉醬料負擔。',
};

const LUNCH_SEED: SwapSeed = {
  avoids: [
    '炸排骨便當淋滷汁',
    '酥炸雞腿飯配甜手搖飲',
    '勾芡肉羹飯配含糖紅茶',
    '乾拌油麵加滷味淋沙茶',
    '炒飯加量配炸花枝丸',
    '咖哩炸豬排飯配濃湯',
    '大腸蚵仔麵線配甜冬瓜茶',
    '鍋貼十顆淋蒜蓉醬油',
    '紅燒控肉便當配鹹酸菜',
    '油炸臭豆腐配含糖青茶',
    '奶油培根義大利麵',
    '滷肉飯大碗配炸豆腐',
  ],
  mains: [
    '烤鯖魚＋紫米飯半碗',
    '去皮滷雞腿＋五穀飯半碗',
    '香煎鮭魚＋藜麥地瓜飯',
    '清蒸鯛魚片＋糙米飯半碗',
    '舒肥嫩雞胸＋烤南瓜與毛豆',
    '蔥油白切去皮雞＋十穀飯半碗',
    '蒜泥瘦肉片＋糙米飯半碗',
    '乾煎虱目魚肚（吸油）＋五穀飯半碗',
    '番茄豆腐燉雞丁＋地瓜半條',
    '板豆腐滷豆干雙拼＋紫米飯半碗',
    '清燉牛腱切盤＋五穀飯半碗',
    '烤秋刀魚＋糙米飯半碗',
    '蛤蜊絲瓜＋蒸蛋＋紫米飯半碗',
    '海帶結滷海帶＋水煮嫩雞＋地瓜',
    '香菇蒸雞腿＋十穀飯半碗',
  ],
  sides: [
    '兩份燙深綠青菜（不淋肉燥）',
    '花椰菜＋涼拌秋葵',
    '炒空心菜＋海帶芽豆腐',
    '燙地瓜葉＋涼拌小黃瓜',
    '清炒高麗菜＋木耳炒蛋',
    '燙青江菜＋番茄炒蛋',
  ],
  drinksOrSoups: [''],
  reason: '實踐「先吃菜、再吃肉魚豆蛋、最後吃全穀飯」順序，大幅減少反式脂肪、過量鈉與飯後血糖波動。',
};

const DINNER_SEED: SwapSeed = {
  avoids: [
    '麻辣鍋喝湯配王子麵',
    '鹽酥雞拼盤配含糖飲料',
    '夜市鐵板牛排淋厚黑胡椒醬',
    '起司焗烤飯配奶油餐包',
    '泡麵加蛋配加工火腿',
    '紅燒爌肉飯配醃漬醬菜',
    '炸雞桶餐配可樂薯條',
    '熱炒宮保雞丁與三杯中卷配啤酒',
    '沙茶牛肉炒麵加量',
    '滷味淋重鹹甜辣醬配科學麵',
    '燒烤五花肉配含糖沙瓦',
    '勾芡海鮮燴飯加量',
  ],
  mains: [
    '昆布蔬菜清湯涮鯛魚片',
    '清蒸鱸魚佐薑絲蔥花',
    '香煎去皮雞腿排（原味海鹽）',
    '嫩豆腐鮮菇白菜鍋（少喝湯）',
    '烤鮭魚菲力佐檸檬汁',
    '蒜炒瘦肉絲配木耳',
    '番茄燉牛肉（去浮油）',
    '乾煎干貝鮮蝦時蔬盤',
    '蒸蛋＋涼拌柴魚板豆腐',
    '義式香草烤雞胸佐花椰菜',
    '和風鰹魚湯燙鮮蝦與毛豆',
    '破布子清蒸鱈魚（少汁）',
    '薑絲蛤蜊湯配白切雞胸',
    '味噌鮭魚豆腐（淡味噌）',
    '烤杏鮑菇＋香煎雞柳條',
  ],
  sides: [
    '蒜炒青花菜＋半碗五穀飯',
    '清炒空心菜＋小條烤地瓜',
    '燙大陸妹＋蒸南瓜三塊',
    '炒鴻喜菇＋三分之一碗糙米飯',
    '涼拌洋蔥番茄＋毛豆仁',
    '清燙菠菜＋半碗紫米飯',
  ],
  drinksOrSoups: [''],
  reason: '晚餐降低油炸、勾芡與精製澱粉比例並補充高鉀蔬菜，能有效穩定夜間血壓與隔日清晨空腹血糖。',
};

function buildSlotBank(
  slotKey: MealSlotKey,
  mealLabel: string,
  handcrafted: Omit<MealSwapOption, 'id' | 'slotKey'>[],
  seed: SwapSeed
): MealSwapOption[] {
  const results: MealSwapOption[] = [];
  let seq = 1;

  for (const item of handcrafted) {
    results.push({
      id: `${slotKey}_${seq++}`,
      slotKey,
      ...item,
    });
  }

  // Generate 180+ authentic, varied combinations per slot (total > 540 across 3 meals)
  const extras = seed.drinksOrSoups[0] ? seed.drinksOrSoups : seed.sides;
  for (let m = 0; m < seed.mains.length; m++) {
    for (let e = 0; e < extras.length; e++) {
      for (let aOffset = 0; aOffset < 2; aOffset++) {
        const avoidIdx = (m * extras.length + e + aOffset * 5) % seed.avoids.length;
        const avoid = seed.avoids[avoidIdx];
        const replaceWith = `${seed.mains[m]}＋${extras[e]}`;
        results.push({
          id: `${slotKey}_${seq++}`,
          meal: mealLabel,
          slotKey,
          avoid,
          replaceWith,
          reason: seed.reason,
        });
      }
    }
  }

  return results;
}

export const MEAL_SWAPS_BANK: Record<MealSlotKey, MealSwapOption[]> = {
  breakfast: buildSlotBank('breakfast', '元氣早餐', BREAKFAST_HANDCRAFTED, BREAKFAST_SEED),
  lunch: buildSlotBank('lunch', '均衡午餐', LUNCH_HANDCRAFTED, LUNCH_SEED),
  dinner: buildSlotBank('dinner', '輕盈晚餐', DINNER_HANDCRAFTED, DINNER_SEED),
};

export const TOTAL_MEAL_SWAP_COUNT =
  MEAL_SWAPS_BANK.breakfast.length +
  MEAL_SWAPS_BANK.lunch.length +
  MEAL_SWAPS_BANK.dinner.length;

/**
 * 依三餐類別抽取尚未看過的下一個替換方案（背景靜默洗牌，確保長期點擊不重複）
 */
export function pickNextMealSwap(
  slotKey: MealSlotKey,
  seenIds: Set<string>,
  currentId?: string
): MealSwapOption {
  const pool = MEAL_SWAPS_BANK[slotKey];
  let candidates = pool.filter((item) => !seenIds.has(item.id) && item.id !== currentId);
  if (candidates.length === 0) {
    // 抽滿一輪後重置該餐洗牌紀錄
    for (const item of pool) {
      seenIds.delete(item.id);
    }
    candidates = pool.filter((item) => item.id !== currentId);
  }
  const picked = candidates[Math.floor(Math.random() * candidates.length)] || pool[0];
  seenIds.add(picked.id);
  return picked;
}
