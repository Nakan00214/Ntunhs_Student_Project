import {
  HealthInputs,
  MetricEvaluation,
  MetabolicSyndromeResult,
  RadarDataPoint,
  LifestylePrescription,
  StatusLevel,
} from '../types/health';

/**
 * 依據衛生福利部國民健康署標準計算 BMI
 */
export function calculateBMI(heightCm: number, weightKg: number): {
  bmi: number;
  status: StatusLevel;
  label: string;
} {
  if (heightCm <= 0 || weightKg <= 0) {
    return { bmi: 0, status: 'normal', label: '未評估' };
  }
  const heightM = heightCm / 100;
  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));

  if (bmi < 18.5) {
    return { bmi, status: 'warning', label: '體重過輕' };
  } else if (bmi < 24.0) {
    return { bmi, status: 'normal', label: '健康標準' };
  } else if (bmi < 27.0) {
    return { bmi, status: 'warning', label: '體重過重' };
  } else if (bmi < 30.0) {
    return { bmi, status: 'danger', label: '輕度肥胖' };
  } else if (bmi < 35.0) {
    return { bmi, status: 'danger', label: '中度肥胖' };
  } else {
    return { bmi, status: 'danger', label: '重度肥胖' };
  }
}

/**
 * 依據國健署五大核心指標判定代謝症候群
 */
export function evaluateMetabolicSyndrome(inputs: HealthInputs): MetabolicSyndromeResult {
  const isMale = inputs.gender === 'male';

  // 1. 腹部肥胖（腰圍）
  const waistMet = isMale ? inputs.waist >= 90 : inputs.waist >= 80;

  // 2. 血壓偏高
  const bpMet =
    inputs.systolicBP >= 130 || inputs.diastolicBP >= 85 || inputs.takesBPMeds;

  // 3. 空腹血糖偏高
  const glucoseMet = inputs.fastingGlucose >= 100 || inputs.takesGlucoseMeds;

  // 4. 三酸甘油酯偏高
  const tgMet = inputs.triglycerides >= 150 || inputs.takesLipidMeds;

  // 5. 高密度膽固醇偏低
  const hdlMet = isMale
    ? inputs.hdlCholesterol < 40 || inputs.takesLipidMeds
    : inputs.hdlCholesterol < 50 || inputs.takesLipidMeds;

  const criteriaResults = {
    waist: waistMet,
    bp: bpMet,
    glucose: glucoseMet,
    tg: tgMet,
    hdl: hdlMet,
  };

  const count = [waistMet, bpMet, glucoseMet, tgMet, hdlMet].filter(Boolean).length;
  const isDiagnosed = count >= 3;

  let overallStatus: StatusLevel = 'normal';
  let overallStatusTitle = '健康平穩（綠燈維持）';
  let overallSummary = '目前五項代謝症候群指標均在國健署安全標準範圍內，請持續維持良好生活飲食習慣！';

  if (isDiagnosed) {
    overallStatus = 'danger';
    overallStatusTitle = '高度警戒（紅燈警示：符合代謝症候群）';
    overallSummary = `已符合 ${count} 項代謝症候群診斷指標。國健署統計顯示，未來罹患糖尿病風險高達一般人 6 倍、高血壓 4 倍，強烈建議攜帶報告至家醫科或新陳代謝科進一步評估。`;
  } else if (count > 0) {
    overallStatus = 'warning';
    overallStatusTitle = '前期預警（黃燈提醒：邊緣異常）';
    overallSummary = `目前已出現 ${count} 項邊緣異常指標。此時為「生活型態逆轉黃金期」，透過及時調整飲食與運動，超過五成能成功逆轉回綠燈！`;
  }

  return {
    criteriaMetCount: count,
    totalCriteria: 5,
    isDiagnosed,
    overallStatus,
    overallStatusTitle,
    overallSummary,
    criteriaResults,
    relativeRisks: {
      diabetes: isDiagnosed ? 6 : count > 0 ? 2.5 : 1,
      hypertension: isDiagnosed ? 4 : count > 0 ? 2 : 1,
      hyperlipidemia: isDiagnosed ? 3 : count > 0 ? 1.8 : 1,
      cardiovascular: isDiagnosed ? 2 : count > 0 ? 1.4 : 1,
    },
  };
}

/**
 * 產生各項生化指標的白話解讀與燈號評估
 */
export function evaluateAllMetrics(inputs: HealthInputs): MetricEvaluation[] {
  const isMale = inputs.gender === 'male';
  const bmiInfo = calculateBMI(inputs.height, inputs.weight);

  const metrics: MetricEvaluation[] = [];

  // 1. 腰圍 (腹部肥胖)
  const waistThreshold = isMale ? 90 : 80;
  const waistWarning = isMale ? 85 : 75;
  const isWaistDanger = inputs.waist >= waistThreshold;
  const isWaistWarning = !isWaistDanger && inputs.waist >= waistWarning;

  metrics.push({
    id: 'waist',
    name: '腰圍（腹部肥胖指標）',
    shortName: '腰圍',
    category: 'anthropometric',
    value: inputs.waist,
    unit: 'cm',
    status: isWaistDanger ? 'danger' : isWaistWarning ? 'warning' : 'normal',
    statusLabel: isWaistDanger ? '超標（內臟脂肪蓄積）' : isWaistWarning ? '邊緣警戒' : '標準理想',
    standardRangeText: isMale ? '< 90 公分（約35.4吋）' : '< 80 公分（約31.5吋）',
    metaphorTitle: '肚子裡的「隱形發炎工廠」',
    metaphorDesc: '腹部深層脂肪不同於皮下脂肪，它就像一座晝夜不停運轉的化學工廠，會向肝臟與血液釋放大量游離脂肪酸與發炎激素，直接導致全身胰島素敏感度下降。',
    clinicalMeaning: '內臟脂肪過多與脂肪肝、胰島素阻抗、代謝症候群有直接因果關係。',
    actionGuideline: '啟動減醣低升糖飲食，每日減少 300-500 大卡熱量赤字，搭配每週 150 分鐘快走。',
    isMetabolicCriteria: true,
    isCriteriaMet: isWaistDanger,
    officialReference: '國健署成人代謝症候群判定標準 (男≥90cm / 女≥80cm)',
  });

  // 2. BMI
  metrics.push({
    id: 'bmi',
    name: '身體質量指數 (BMI)',
    shortName: 'BMI',
    category: 'anthropometric',
    value: bmiInfo.bmi,
    unit: 'kg/m²',
    status: bmiInfo.status,
    statusLabel: bmiInfo.label,
    standardRangeText: '18.5 ~ 23.9 kg/m²',
    metaphorTitle: '身體骨骼與臟器的「整體載重比」',
    metaphorDesc: 'BMI 就像車輛的總載重比例。若車身長期超重行駛，引擎（心臟）與輪軸（關節）將承受持續性額外耗損。',
    clinicalMeaning: 'BMI ≥ 24 為過重，≥ 27 為肥胖。肥胖是高血壓、睡眠呼吸中止症與第二型糖尿病的強烈危險因子。',
    actionGuideline: '若處於過重或肥胖，以每個月漸進式減輕 1-2 公斤為安全目標。',
    isMetabolicCriteria: false,
    isCriteriaMet: bmiInfo.status === 'danger',
    officialReference: '衛福部國民健康署成人體位判讀標準',
  });

  // 3. 收縮壓與舒張壓
  const isBPDanger = inputs.systolicBP >= 130 || inputs.diastolicBP >= 85 || inputs.takesBPMeds;
  const isBPWarning = !isBPDanger && (inputs.systolicBP >= 120 || inputs.diastolicBP >= 80);

  metrics.push({
    id: 'blood_pressure',
    name: '血壓（收縮壓 / 舒張壓）',
    shortName: '血壓',
    category: 'blood_pressure',
    value: inputs.systolicBP,
    unit: `/${inputs.diastolicBP} mmHg`,
    status: isBPDanger ? 'danger' : isBPWarning ? 'warning' : 'normal',
    statusLabel: isBPDanger
      ? inputs.takesBPMeds ? '服藥控制中' : '偏高（血管高壓衝擊）'
      : isBPWarning ? '血壓偏高前期' : '標準平穩',
    standardRangeText: '收縮壓 < 120 且 舒張壓 < 80 mmHg（代謝標準 < 130/85）',
    metaphorTitle: '血管壁上的「強烈高壓水流」',
    metaphorDesc: '血壓就像自來水管內壁的水流衝擊力。水壓長期超標，會讓柔韌的橡皮水管提早變脆硬化，甚至在腦部或心臟狹窄處引發破裂或阻塞。',
    clinicalMeaning: '2022台灣高血壓指引將標準下修至130/80 mmHg。長年忽視高血壓是腦中風與心肌梗塞的第一元兇。',
    actionGuideline: '嚴格落實「得舒飲食（DASH）」、每日鹽分低於6克，並實施居家血壓「722原則」早晚記錄。',
    isMetabolicCriteria: true,
    isCriteriaMet: isBPDanger,
    officialReference: '2022 台灣高血壓指引 & 國健署代謝標準 (≥130/85 mmHg)',
  });

  // 4. 空腹血糖 (AC Sugar)
  const isGlucoseDanger = inputs.fastingGlucose >= 126;
  const isGlucoseMet = inputs.fastingGlucose >= 100 || inputs.takesGlucoseMeds;
  const isGlucoseWarning = isGlucoseMet && !isGlucoseDanger;

  metrics.push({
    id: 'fasting_glucose',
    name: '空腹血糖 (AC Sugar)',
    shortName: '血糖',
    category: 'glycemic',
    value: inputs.fastingGlucose,
    unit: 'mg/dL',
    status: isGlucoseDanger ? 'danger' : isGlucoseWarning ? 'warning' : 'normal',
    statusLabel: isGlucoseDanger
      ? '顯著偏高（高度懷疑糖尿病）'
      : isGlucoseWarning ? '糖尿病前期警戒' : '標準正常',
    standardRangeText: '70 ~ 99 mg/dL（≥100 為前期，≥126 懷疑糖尿病）',
    metaphorTitle: '卡在血管裡「進不去細胞的能量」',
    metaphorDesc: '血液中的葡萄糖就像送往細胞的燃料，而胰島素是開門的鑰匙。當鑰匙孔生鏽（胰島素阻抗），葡萄糖進不去細胞轉化能量，全泡在血液裡把血管醃壞。',
    clinicalMeaning: '100-125 mg/dL 屬糖尿病前期，是阻止惡化為真正糖尿病的最佳反轉時機；≥ 126 mg/dL 需盡速回診糖化血色素檢測。',
    actionGuideline: '戒除所有含糖飲料，改吃糙米全穀，餐後 30 分鐘內散步走動 15 分鐘吸收餐後游離葡萄糖。',
    isMetabolicCriteria: true,
    isCriteriaMet: isGlucoseMet,
    officialReference: '國健署代謝症候群標準 (≥100 mg/dL) & 糖尿病學會臨床指引',
  });

  // 5. 三酸甘油酯 (TG)
  const isTGDanger = inputs.triglycerides >= 200;
  const isTGMet = inputs.triglycerides >= 150 || inputs.takesLipidMeds;
  const isTGWarning = isTGMet && !isTGDanger;

  metrics.push({
    id: 'triglycerides',
    name: '三酸甘油酯 (TG 中性脂肪)',
    shortName: '三酸甘油酯',
    category: 'lipid',
    value: inputs.triglycerides,
    unit: 'mg/dL',
    status: isTGDanger ? 'danger' : isTGWarning ? 'warning' : 'normal',
    statusLabel: isTGDanger ? '過高（血液油濃稠）' : isTGWarning ? '邊緣偏高' : '標準清爽',
    standardRangeText: '< 150 mg/dL（≥150 超標，≥500 易引發急性胰臟炎）',
    metaphorTitle: '血液中漂浮的「多餘熱量油滴」',
    metaphorDesc: '三酸甘油酯是身體吃進多餘澱粉、油炸物或酒精後轉化出的中性油滴。油滴太多會讓清澈的血液變得像混濁高湯，增加心臟泵血負擔。',
    clinicalMeaning: 'TG 超標常伴隨脂肪肝與代謝異常；數值突破 500 mg/dL 時更具有急性胰臟炎之急症風險。',
    actionGuideline: '禁止飲酒、嚴格少吃油炸酥皮點心與精緻糖，每週至少攝取 2 次富含 Omega-3 的深海魚（如鮭魚、秋刀魚）。',
    isMetabolicCriteria: true,
    isCriteriaMet: isTGMet,
    officialReference: '國健署成人預防保健與代謝症候群判定標準 (≥150 mg/dL)',
  });

  // 6. 高密度脂蛋白膽固醇 (HDL-C)
  const hdlThreshold = isMale ? 40 : 50;
  const isHDLDanger = inputs.hdlCholesterol < hdlThreshold || inputs.takesLipidMeds;
  const isHDLWarning = !isHDLDanger && inputs.hdlCholesterol < (hdlThreshold + 5);

  metrics.push({
    id: 'hdl_cholesterol',
    name: '高密度膽固醇 (HDL-C 好膽固醇)',
    shortName: '好膽固醇',
    category: 'lipid',
    value: inputs.hdlCholesterol,
    unit: 'mg/dL',
    status: isHDLDanger ? 'danger' : isHDLWarning ? 'warning' : 'normal',
    statusLabel: isHDLDanger ? '偏低警戒（清道夫短缺）' : isHDLWarning ? '邊緣偏低' : '防護充足',
    standardRangeText: isMale ? '≥ 40 mg/dL（越高越具保護力）' : '≥ 50 mg/dL（越高越具保護力）',
    metaphorTitle: '巡弋血管管壁的「特警清道夫」',
    metaphorDesc: 'HDL 就像血管內的垃圾回收車，專門把卡在血管壁上的過多膽固醇清掃乾淨並載回肝臟代謝。數值越低，代表清道夫嚴重缺工，血管壁更容易藏污納垢。',
    clinicalMeaning: '好膽固醇不足會加速動脈粥狀硬化，是心肌梗塞的獨立危險因子。',
    actionGuideline: '唯有「規律有氧運動」與「戒菸」能有效提升好膽固醇，並補充橄欖油、堅果等單元不飽和脂肪。',
    isMetabolicCriteria: true,
    isCriteriaMet: isHDLDanger,
    officialReference: '國健署代謝症候群判定標準 (男<40 / 女<50 mg/dL)',
  });

  // 7. 低密度脂蛋白膽固醇 (LDL-C) - 選填，若有填
  if (inputs.ldlCholesterol !== undefined && inputs.ldlCholesterol > 0) {
    const ldlVal = inputs.ldlCholesterol;
    const isLDLDanger = ldlVal >= 160;
    const isLDLWarning = ldlVal >= 130 && ldlVal < 160;

    metrics.push({
      id: 'ldl_cholesterol',
      name: '低密度膽固醇 (LDL-C 壞膽固醇)',
      shortName: '壞膽固醇',
      category: 'lipid',
      value: ldlVal,
      unit: 'mg/dL',
      status: isLDLDanger ? 'danger' : isLDLWarning ? 'warning' : 'normal',
      statusLabel: isLDLDanger ? '過高（沉積動脈硬化）' : isLDLWarning ? '邊緣偏高' : '理想控制',
      standardRangeText: '< 100 mg/dL（邊緣 100-129，偏高 ≥130，超標 ≥160）',
      metaphorTitle: '隨處塞車沉澱的「血管泥沙」',
      metaphorDesc: 'LDL 顆粒容易被氧化沉積在血管內壁形成斑塊，就像在原本平整的水泥牆上堆起一坨坨油泥，逐漸堵塞水管通道。',
      clinicalMeaning: '動脈硬化與心臟冠狀動脈阻塞的最核心元兇，心血管高風險者建議嚴格控制在 100 或 70 mg/dL 以下。',
      actionGuideline: '嚴格限制飽和脂肪酸（牛油、豬油、椰子油、動物皮脂），增加水溶性膳食纖維（燕麥、黑木耳）。',
      isMetabolicCriteria: false,
      isCriteriaMet: isLDLDanger,
      officialReference: '台灣動脈硬化暨血脂學會臨床血脂治療指引',
    });
  }

  // 8. 糖化血色素 (HbA1c) - 選填
  if (inputs.hba1c !== undefined && inputs.hba1c > 0) {
    const a1c = inputs.hba1c;
    const isA1cDanger = a1c >= 6.5;
    const isA1cWarning = a1c >= 5.7 && a1c < 6.5;

    metrics.push({
      id: 'hba1c',
      name: '糖化血色素 (HbA1c)',
      shortName: '糖化血色素',
      category: 'glycemic',
      value: a1c,
      unit: '%',
      status: isA1cDanger ? 'danger' : isA1cWarning ? 'warning' : 'normal',
      statusLabel: isA1cDanger ? '超標（糖尿病診斷指標）' : isA1cWarning ? '糖尿病前期（5.7-6.4%）' : '標準正常',
      standardRangeText: '4.0 ~ 5.6 %（5.7~6.4% 為前期，≥6.5% 診斷糖尿病）',
      metaphorTitle: '紅血球的「近三個月泡糖成績單」',
      metaphorDesc: '紅血球在體內存活約 120 天，若血液一直處於高糖狀態，紅血球表面就會像沾滿焦糖般被糖化，忠實記錄過去 2-3 個月的平均血糖表現，無法靠體檢前一天節食作弊。',
      clinicalMeaning: '反映長期平均血糖控制。長期高於 6.5% 會大幅增加糖尿病腎病變與視網膜病變風險。',
      actionGuideline: '至新陳代謝科複查，遵循營養師三餐熱量規劃，規律量測配對血糖。',
      isMetabolicCriteria: false,
      isCriteriaMet: isA1cDanger,
      officialReference: '美國糖尿病學會 (ADA) 與中華民國糖尿病學會指引',
    });
  }

  return metrics;
}

/**
 * 產生雷達圖五大維度標準化座標數據（0-100，50為國健署警示門檻）
 */
export function getRadarDataPoints(inputs: HealthInputs): RadarDataPoint[] {
  const isMale = inputs.gender === 'male';

  // 1. 腰圍 (男 90 / 女 80 為 50 分門檻)
  const waistThreshold = isMale ? 90 : 80;
  // 60-120 cm 範圍映射
  const waistNorm = Math.min(100, Math.max(10, ((inputs.waist - 60) / (waistThreshold + 25 - 60)) * 100));

  // 2. 血壓 (以收縮壓 130 / 舒張壓 85 取高者，門檻為 50 分)
  const bpScoreSys = ((inputs.systolicBP - 90) / 70) * 100; // 90 to 160
  const bpScoreDia = ((inputs.diastolicBP - 60) / 45) * 100; // 60 to 105
  const bpNorm = Math.min(100, Math.max(15, Math.max(bpScoreSys, bpScoreDia)));

  // 3. 空腹血糖 (100 為 50 分門檻，範圍 70-160)
  const glucoseNorm = Math.min(100, Math.max(10, ((inputs.fastingGlucose - 70) / (150 - 70)) * 100));

  // 4. 三酸甘油酯 (150 為 50 分門檻，範圍 50-350)
  const tgNorm = Math.min(100, Math.max(10, ((inputs.triglycerides - 50) / (300 - 50)) * 100));

  // 5. 好膽固醇逆向 (男 40 / 女 50，好膽固醇越低越危險，因此以不足程度計分)
  const hdlThreshold = isMale ? 40 : 50;
  // If actual HDL >= 65 -> norm ~ 15 (very safe). If HDL <= 30 -> norm ~ 85 (very risky).
  const hdlDeficit = Math.max(0, (hdlThreshold + 20) - inputs.hdlCholesterol);
  const hdlNorm = Math.min(100, Math.max(15, (hdlDeficit / 40) * 100));

  return [
    {
      axis: '腹部腰圍',
      shortAxis: '腰圍',
      value: Math.round(waistNorm),
      actualValue: inputs.waist,
      unit: 'cm',
      status: (inputs.waist >= waistThreshold) ? 'danger' : 'normal',
      thresholdValue: waistThreshold,
    },
    {
      axis: '動脈血壓',
      shortAxis: '血壓',
      value: Math.round(bpNorm),
      actualValue: inputs.systolicBP,
      unit: `/${inputs.diastolicBP} mmHg`,
      status: (inputs.systolicBP >= 130 || inputs.diastolicBP >= 85 || inputs.takesBPMeds) ? 'danger' : 'normal',
      thresholdValue: 130,
    },
    {
      axis: '空腹血糖',
      shortAxis: '血糖',
      value: Math.round(glucoseNorm),
      actualValue: inputs.fastingGlucose,
      unit: 'mg/dL',
      status: (inputs.fastingGlucose >= 100 || inputs.takesGlucoseMeds) ? 'danger' : 'normal',
      thresholdValue: 100,
    },
    {
      axis: '三酸甘油酯',
      shortAxis: '血脂TG',
      value: Math.round(tgNorm),
      actualValue: inputs.triglycerides,
      unit: 'mg/dL',
      status: (inputs.triglycerides >= 150 || inputs.takesLipidMeds) ? 'danger' : 'normal',
      thresholdValue: 150,
    },
    {
      axis: '好膽固醇不足',
      shortAxis: 'HDL缺乏',
      value: Math.round(hdlNorm),
      actualValue: inputs.hdlCholesterol,
      unit: 'mg/dL',
      status: (isMale ? inputs.hdlCholesterol < 40 : inputs.hdlCholesterol < 50) ? 'danger' : 'normal',
      thresholdValue: hdlThreshold,
    },
  ];
}

/**
 * 依據異常組合動態產生個人化飲食運動與就醫處方
 */
export function generateLifestylePrescription(
  inputs: HealthInputs,
  evalResult: MetabolicSyndromeResult
): LifestylePrescription {
  const isMale = inputs.gender === 'male';
  const waistMet = isMale ? inputs.waist >= 90 : inputs.waist >= 80;
  const bpMet = inputs.systolicBP >= 130 || inputs.diastolicBP >= 85 || inputs.takesBPMeds;
  const glucoseMet = inputs.fastingGlucose >= 100 || inputs.takesGlucoseMeds;
  const tgMet = inputs.triglycerides >= 150 || inputs.takesLipidMeds;
  const hdlMet = isMale ? inputs.hdlCholesterol < 40 : inputs.hdlCholesterol < 50;

  // 1. 飲食原則
  const principles: string[] = [];
  principles.push('每餐掌握「蔬菜佔半盤、優質蛋白佔 1/4、全穀未精緻澱粉佔 1/4」黃金餐盤原則。');

  if (bpMet) {
    principles.push('嚴格執行「得舒飲食（DASH）」高鉀高鎂高鈣原則，炒菜鹽分減半，避開醃漬罐頭與加工香腸肉乾。');
  }
  if (glucoseMet) {
    principles.push('落實「低升糖（Low GI）進食順序」：先喝清湯、再吃蔬菜與蛋白質，最後吃全穀雜糧，延緩胃排空防血糖驟升。');
  }
  if (tgMet) {
    principles.push('嚴格限縮精緻果糖（珍奶、手搖飲）與酒精代謝路徑，避免肝臟快速將糖分合成三酸甘油酯儲存。');
  }
  if (hdlMet) {
    principles.push('以單元不飽和脂肪酸（特級初榨橄欖油、酪梨、無調味堅果）取代豬油牛油，增加抗氧化脂質屏障。');
  }
  if (waistMet) {
    principles.push('每日設定 300-500 大卡熱量赤字，戒除睡前 3 小時宵夜，給予肝臟充足夜間燃脂消化時間。');
  }

  // 一日三餐替換範例
  const mealSwaps = [
    {
      meal: '早餐 Breakfast',
      avoid: '鐵板麵+奶精大冰奶、卡啦雞腿堡、燒餅油條',
      replaceWith: '無糖高纖豆漿 / 低脂鮮乳 + 燕麥片 / 水煮蛋 + 地瓜一顆',
      reason: '避開反式脂肪與精緻高油澱粉，提供長效飽足感與穩定胰島素分泌。',
    },
    {
      meal: '午餐 Lunch',
      avoid: '油炸排骨便當、勾芡牛肉羹麵、酸辣湯餃',
      replaceWith: '清蒸/烤鯖魚或雞胸肉便當（請店家白飯減半或換多穀米，多一份燙深綠色青菜不淋肉燥）',
      reason: '深海魚富含 Omega-3 助降 TG，高纖蔬菜加速膽汁酸排出。',
    },
    {
      meal: '晚餐 Dinner',
      avoid: '麻辣火鍋、炸物啤酒宵夜、炒飯加蛋加量',
      replaceWith: '清湯豆腐蔬菜鍋（昆布湯底、大量高麗菜黑木耳、菇類、非油炸凍豆腐與白蝦）',
      reason: '極低鈉、高水溶性纖維，夜間消化無負擔且有助於清晨血壓維持平穩。',
    },
  ];

  // 2. 運動計畫
  const currentEx = inputs.exerciseMinutesWeekly;
  const targetEx = 150; // WHO & 國健署 150 分鐘中度有氧標準
  const weeklyGoalText = currentEx >= targetEx
    ? `目前每週已達成 ${currentEx} 分鐘，已符合國健署標準！建議加入每週 2 次肌力抗阻運動（如深蹲、阻力帶），進一步提升肌肉葡萄糖儲存容量。`
    : `目前每週約 ${currentEx} 分鐘，距離國健署 150 分鐘標準尚缺 ${targetEx - currentEx} 分鐘。建議每週規劃 5 天、每天 30 分鐘，或每次 15 分鐘分次累積！`;

  const recommendedActivities = [
    '中等強度快走（微喘但還能說話的程度，每分鐘約 110-120 步）',
    '戶外單車或室內飛輪（提升心肺代謝耐力，膝關節友善）',
    '徒手深蹲或下肢阻力運動（人體大腿股四頭肌是消耗血糖的最大蓄水庫）',
    '水中有氧或健走（關節負重減輕 80%，特別適合 BMI 過重長者）',
  ];

  const tips = [
    '飯後 30-45 分鐘散步 15 分鐘，能立刻降低當餐餐後血糖峰值達 20-30%。',
    '運動不必一次做滿一小時，每次只要持續 10 分鐘以上皆能算入每週 150 分鐘累積額度。',
  ];

  // 3. 建議就醫科別與掛號指南
  const recommendedDepartments: string[] = [];
  let urgencyLevel: 'regular' | 'soon' | 'urgent' = 'regular';
  let urgencyText = '維持年度例行性健康檢查與生活型態追蹤即可。';

  if (inputs.fastingGlucose >= 126 || inputs.triglycerides >= 400 || inputs.systolicBP >= 160) {
    urgencyLevel = 'urgent';
    urgencyText = '數值已達重要疾病診斷警戒值，建議 1 至 2 週內盡速就醫由醫師複查評估！';
    recommendedDepartments.push('新陳代謝科 / 內分泌科', '心臟內科');
  } else if (evalResult.isDiagnosed) {
    urgencyLevel = 'soon';
    urgencyText = '符合代謝症候群確診，建議 1 個月內至全民健保「代謝症候群防治計畫」合作診所或醫院門診就醫。';
    recommendedDepartments.push('家庭醫學科（可加入國健署代謝症候群防治計畫收案個管）', '新陳代謝科');
  } else if (evalResult.criteriaMetCount > 0) {
    urgencyLevel = 'soon';
    urgencyText = '目前屬於慢性病前期黃金逆轉期，可至家醫科諮詢或透過營養門診輔導。';
    recommendedDepartments.push('家庭醫學科', '健康管理門診 / 營養諮詢');
  } else {
    recommendedDepartments.push('家庭醫學科（維持定期預防保健）');
  }

  const questionsForDoctor = [
    `醫師您好，我的健檢報告顯示有 ${evalResult.criteriaMetCount} 項紅字，請問這符合國健署「代謝症候群」或三高前期嗎？`,
    '以我目前的數值，建議先透過 3-6 個月生活飲食與運動調整，還是需要考慮藥物保護器官？',
    '貴院所是否有加入衛福部「代謝症候群防治計畫」？我是否能加入專屬個管追蹤與定期驗血？',
  ];

  const itemsToBring = [
    '近一年完整健康檢查紙本報告書（或開啟健保快易通 App 健康存摺）',
    '連續 7 天之「722 居家早晚血壓記錄本」',
    '目前平時正在服用的所有慢性病藥物、處方籤或保健食品清單',
  ];

  return {
    dietPlan: {
      title: '個人化「得舒飲食 × 減醣降脂」一日指南',
      description: '結合衛福部最新飲食指南，針對您的異常指標組合精準替換餐食，不需挨餓即可減輕肝腎代謝負擔。',
      principles,
      mealSwaps,
    },
    exercisePlan: {
      targetMinutes: 150,
      currentMinutes: currentEx,
      weeklyGoalText,
      recommendedActivities,
      tips,
    },
    monitoringPlan: {
      rule722: {
        title: '居家血壓監測「722 原則」自主記錄',
        description: '血壓易受白袍恐懼與奔波影響，連續一週居家量測最能反映血管真實狀態。',
        steps: [
          { step: '7', detail: '連續量測 7 天，建立穩健基線' },
          { step: '2', detail: '每天早晚量 2 回（早晨起床排尿後、夜間就寢前）' },
          { step: '2', detail: '每回測量 2 遍（間隔1分鐘，取兩次平均讀數）' },
        ],
      },
      glucoseTracking: glucoseMet ? '建議糖尿病前期每週選 2 天量測「清晨空腹」與「晚餐後 2 小時」配對血糖。' : undefined,
    },
    consultationGuide: {
      recommendedDepartments,
      urgencyLevel,
      urgencyText,
      questionsForDoctor,
      itemsToBring,
    },
  };
}
