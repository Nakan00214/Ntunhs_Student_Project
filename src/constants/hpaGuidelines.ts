/**
 * 衛生福利部國民健康署（HPA）與臺灣醫學會 2022-2026 權威臨床指引數據
 * 來源：
 * 1. 衛生福利部國民健康署「代謝症候群防治計畫」（民國111年7月起推動）
 * 2. 衛生福利部國民健康署 國民營養健康調查（2017-2020、2021-2024最新統計分析）
 * 3. 中華民國心臟學會（TSOC）與台灣高血壓學會（THS）《2022 台灣高血壓治療指引》
 * 4. 衛生福利部國民健康署 成人健康檢查與代謝症候群判定標準
 */

export const HPA_OFFICIAL_DATA = {
  versionYear: '2022-2026',
  authority: '衛生福利部國民健康署 (HPA)',
  programName: '基層醫療院所代謝症候群防治計畫',
  programLaunchDate: '2022年7月',
  
  // 盛行率統計數據（國健署最新國民營養健康調查統計）
  prevalenceStats: {
    adultOverallRate: '24.8%', // 20-64歲台灣成年人約每4人就有1人符合代謝症候群
    seniorRate: '50% 以上', // 65歲以上長者盛行率突破五成
    riskMultipliers: {
      diabetes: '6 倍', // 罹患糖尿病風險高於常人6倍
      hypertension: '4 倍', // 罹患高血壓風險高於常人4倍
      hyperlipidemia: '3 倍', // 罹患高血脂風險高於常人3倍
      cardiovascular: '2 倍', // 罹患心臟病及腦中風風險高於常人2倍
    },
    preventionQuote: '代謝症候群是慢性病發生前的「黃燈」警訊。若能及早改善不良生活型態，超過半數的代謝異常可完全逆轉！'
  },

  // 國健署 5 大代謝症候群判定標準（符合 3 項或以上即判定為代謝症候群）
  metabolicSyndromeCriteria: [
    {
      id: 'waist',
      title: '腹部肥胖（腰圍過粗）',
      standardMale: '≥ 90 公分（約 35.4 吋）',
      standardFemale: '≥ 80 公分（約 31.5 吋）',
      criteriaCutoffMale: 90,
      criteriaCutoffFemale: 80,
      unit: 'cm',
      rationale: '腰圍代表內臟脂肪堆積程度。過多腹部脂肪會持續釋放發炎因子與游離脂肪酸，直接導致胰島素阻抗。',
    },
    {
      id: 'blood_pressure',
      title: '血壓偏高',
      standard: '收縮壓 ≥ 130 mmHg 或 舒張壓 ≥ 85 mmHg',
      criteriaSystolic: 130,
      criteriaDiastolic: 85,
      unit: 'mmHg',
      orMedication: '或已服用醫師處方之降血壓藥物',
      rationale: '2022 台灣高血壓指引已將高血壓標準下修為 130/80 mmHg，若未達 140 亦不可輕忽血管內皮承受的過大衝擊力。',
    },
    {
      id: 'fasting_glucose',
      title: '空腹血糖偏高',
      standard: '空腹血糖 ≥ 100 mg/dL',
      criteriaCutoff: 100,
      unit: 'mg/dL',
      orMedication: '或已服用醫師處方之降血糖藥物',
      rationale: '正常空腹血糖應 < 100 mg/dL；100-125 mg/dL 屬「糖尿病前期」，代表胰島素分泌已出現敏感度疲乏；≥ 126 mg/dL 高度懷疑糖尿病。',
    },
    {
      id: 'triglycerides',
      title: '三酸甘油酯（TG）偏高',
      standard: '空腹三酸甘油酯 ≥ 150 mg/dL',
      criteriaCutoff: 150,
      unit: 'mg/dL',
      orMedication: '或已服用醫師處方之降血脂藥物',
      rationale: '三酸甘油酯是血液中儲存過剩熱量的中性脂肪。過高會使血液黏稠度提升，增加急性胰臟炎與動脈粥狀硬化危機。',
    },
    {
      id: 'hdl_cholesterol',
      title: '高密度脂蛋白膽固醇（HDL-C）偏低',
      standardMale: '< 40 mg/dL',
      standardFemale: '< 50 mg/dL',
      criteriaCutoffMale: 40,
      criteriaCutoffFemale: 50,
      unit: 'mg/dL',
      orMedication: '或已服用升好膽固醇/降血脂相關藥物',
      rationale: 'HDL-C 俗稱「好膽固醇」或「血管清道夫」，負責將末梢血管壁沈積的膽固醇回收至肝臟分解，數值太低代表血管自我防護力崩潰。',
    },
  ],

  // 衛福部 BMI 標準分級（成人）
  bmiStandards: [
    { range: '< 18.5', label: '體重過輕', status: 'warning', desc: '免疫防護較弱，建議評估營養吸收與肌肉量' },
    { range: '18.5 ~ 23.9', label: '健康標準體位', status: 'normal', desc: '理想體態，請持續維持良好生活飲食型態' },
    { range: '24.0 ~ 26.9', label: '過重 (Overweight)', status: 'warning', desc: '心血管與關節負擔開始攀升，建議啟動熱量調節' },
    { range: '27.0 ~ 29.9', label: '輕度肥胖 (Mild Obesity)', status: 'danger', desc: '胰島素阻抗顯著增加，應進行規律體重管理' },
    { range: '30.0 ~ 34.9', label: '中度肥胖 (Moderate Obesity)', status: 'danger', desc: '各項慢性病共病率提高，建議尋求專業減重門診協助' },
    { range: '≥ 35.0', label: '重度肥胖 (Severe Obesity)', status: 'danger', desc: '重大心血管事件高風險族群，須積極醫療介入' },
  ],

  // 國健署 722 居家血壓量測原則（2022 最新指引推廣）
  rule722: {
    name: '國健署 722 居家血壓量測原則',
    slogan: '「7」天連續量、「2」早晚兩次、「2」每次量兩遍',
    items: [
      {
        number: '7',
        title: '連續 7 天量測',
        detail: '連續量測完整一週 7 天，排除單日偶發壓力與情緒干擾，取得真實穩態基準線。',
      },
      {
        number: '2',
        title: '每天量 2 回',
        detail: '早晨起床後 1 小時內（上完廁所、未吃早餐、未服藥前）量一回；晚間睡前 1 小時前量一回。',
      },
      {
        number: '2',
        title: '每回量 2 遍',
        detail: '每回測量時先靜坐休息 5 分鐘，量測兩次並間隔 1 分鐘，取兩次數值的「平均值」記錄於血壓簿。',
      },
    ],
  },

  // 衛福部 得舒飲食（DASH Diet）五大原則
  dashDietPrinciples: [
    {
      title: '主食全穀雜糧',
      rule: '每天至少 1/3 主食選用糙米、燕麥、地瓜或多穀米，取代精緻白米麵食，提供充足膳食纖維與鎂離子。',
    },
    {
      title: '蔬果天天 5+5',
      rule: '每日攝取多色蔬菜 4-5 份、新鮮水果 2-3 份，補充豐富的鉀離子與抗氧化多酚，促進鈉離子自然排出。',
    },
    {
      title: '低脂乳品每日 1-2 杯',
      rule: '選擇脫脂或低脂鮮乳、無糖優格，補充優質鈣質，有助於調節血管平滑肌收縮與放鬆。',
    },
    {
      title: '白肉好魚取代紅肉',
      rule: '以去皮雞肉、深海魚（鮭魚、秋刀魚、鯖魚含豐富 Omega-3）或黃豆製品為主，少吃五花肉、培根與內臟。',
    },
    {
      title: '適量堅果用好油',
      rule: '每天吃一湯匙無調味堅果種子，烹調使用橄欖油、芥花油或苦茶油，嚴格避開油炸物與人造反式脂肪。',
    },
  ],

  // 成人預防保健檢查公費資格（含 2025 年 1 月起下修至 30 歲新制）
  freeAdultScreening: {
    eligibility0: '30 歲至 39 歲民眾：每 5 年一次免費健檢（2025 年新制擴增）。',
    eligibility1: '40 歲至 64 歲民眾：每 3 年一次免費健檢。',
    eligibility2: '65 歲以上長者、55 歲以上原住民：每年一次免費健檢。',
    eligibility3: '35 歲以上且小兒麻痺患者：每年一次免費健檢。',
    serviceItems: '檢查項目涵蓋：身體檢查、身高體重腰圍、血壓、血液生化（血糖、總膽固醇、TG、HDL-C、LDL-C、尿酸）、肝腎功能（GOT/GPT、肌酸酐、eGFR）、尿蛋白及慢性疾病風險評估與健康諮詢。',
  },
};
