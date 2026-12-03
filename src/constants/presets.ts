import { PresetCase } from '../types/health';

export const PRESET_CASES: PresetCase[] = [
  {
    id: 'case_tech_worker',
    title: '38歲 科技業外食工程師',
    tagline: '久坐熬夜、手搖飲外食族・三高前期邊緣預警',
    demographic: '男性 38 歲 / 身高 174cm / 體重 78kg',
    description: '長期加班久坐，常喝微糖手搖飲與便當，健檢發現腰圍偏粗、空腹血糖達 108 mg/dL 邊緣值，血壓 132/86 mmHg，處於糖尿病前期與代謝症候群爆發臨界點。',
    data: {
      gender: 'male',
      age: 38,
      height: 174,
      weight: 78,
      waist: 91, // ≥ 90 (Met)
      systolicBP: 132, // ≥ 130 (Met)
      diastolicBP: 86, // ≥ 85 (Met)
      fastingGlucose: 108, // ≥ 100 (Met)
      triglycerides: 168, // ≥ 150 (Met)
      hdlCholesterol: 42, // >= 40 (Normal)
      totalCholesterol: 215,
      ldlCholesterol: 139,
      hba1c: 5.8,
      takesBPMeds: false,
      takesGlucoseMeds: false,
      takesLipidMeds: false,
      smokerStatus: 'former',
      exerciseMinutesWeekly: 40,
    },
  },
  {
    id: 'case_manager_syndrome',
    title: '52歲 企業主管（典型代謝症候群）',
    tagline: '應酬頻繁、腹部脂肪堆積・4項指標確診紅字',
    demographic: '女性 52 歲 / 身高 160cm / 體重 68kg',
    description: '應酬飲酒聚餐多，腰圍達 84 公分，血壓 138/88 mmHg，三酸甘油酯達 220 mg/dL，好膽固醇僅 42 mg/dL，符合 4 項代謝症候群診斷指標，未來糖尿病心血管風險暴增。',
    data: {
      gender: 'female',
      age: 52,
      height: 160,
      weight: 68,
      waist: 84, // ≥ 80 (Met)
      systolicBP: 138, // ≥ 130 (Met)
      diastolicBP: 88, // ≥ 85 (Met)
      fastingGlucose: 112, // ≥ 100 (Met)
      triglycerides: 220, // ≥ 150 (Met)
      hdlCholesterol: 42, // < 50 (Met)
      totalCholesterol: 238,
      ldlCholesterol: 152,
      hba1c: 6.0,
      takesBPMeds: false,
      takesGlucoseMeds: false,
      takesLipidMeds: false,
      smokerStatus: 'never',
      exerciseMinutesWeekly: 30,
    },
  },
  {
    id: 'case_senior_citizen',
    title: '68歲 社區銀髮長者',
    tagline: '收縮壓血管硬化偏高、好膽固醇不足・輕度過重',
    demographic: '男性 68 歲 / 身高 166cm / 體重 70kg',
    description: '血管彈性隨年齡衰退，收縮壓偏高 144 mmHg，好膽固醇 37 mg/dL，平時自覺身體硬朗無痛感，屬於典型易被忽視的「沉默型心血管風險長輩」。',
    data: {
      gender: 'male',
      age: 68,
      height: 166,
      weight: 70,
      waist: 88, // < 90 (Normal)
      systolicBP: 144, // ≥ 130 (Met)
      diastolicBP: 82, // < 85
      fastingGlucose: 96, // < 100 (Normal)
      triglycerides: 142, // < 150 (Normal)
      hdlCholesterol: 37, // < 40 (Met)
      totalCholesterol: 198,
      ldlCholesterol: 132,
      hba1c: 5.5,
      takesBPMeds: true, // 服用降血壓藥 (Met)
      takesGlucoseMeds: false,
      takesLipidMeds: false,
      smokerStatus: 'never',
      exerciseMinutesWeekly: 90,
    },
  },
  {
    id: 'case_healthy_youth',
    title: '28歲 規律運動健康青年',
    tagline: '健康均衡飲食、規律重訓・各項指標全綠燈標竿',
    demographic: '男性 28 歲 / 身高 178cm / 體重 71kg',
    description: '堅持每週運動累積超過 200 分鐘，低油低鹽高纖飲食，腰圍 78 公分，血壓 116/74 mmHg，各項生理生化指標皆在國健署健康標準內。',
    data: {
      gender: 'male',
      age: 28,
      height: 178,
      weight: 71,
      waist: 78,
      systolicBP: 116,
      diastolicBP: 74,
      fastingGlucose: 86,
      triglycerides: 88,
      hdlCholesterol: 58,
      totalCholesterol: 172,
      ldlCholesterol: 96,
      hba1c: 5.1,
      takesBPMeds: false,
      takesGlucoseMeds: false,
      takesLipidMeds: false,
      smokerStatus: 'never',
      exerciseMinutesWeekly: 220,
    },
  },
  {
    id: 'case_urgent_care',
    title: '46歲 高度異常警示者',
    tagline: '空腹血糖 ≥ 126、三酸甘油酯突破 280・急需門診就醫',
    demographic: '女性 46 歲 / 身高 158cm / 體重 74kg',
    description: '空腹血糖 134 mg/dL 已達臨床糖尿病診斷門檻，三酸甘油酯達 285 mg/dL，伴隨中度肥胖，需盡速攜帶報告至新陳代謝科就醫確診。',
    data: {
      gender: 'female',
      age: 46,
      height: 158,
      weight: 74,
      waist: 89, // ≥ 80 (Met)
      systolicBP: 142, // ≥ 130 (Met)
      diastolicBP: 92, // ≥ 85 (Met)
      fastingGlucose: 134, // ≥ 100 (Met & >= 126 Danger)
      triglycerides: 285, // ≥ 150 (Met)
      hdlCholesterol: 39, // < 50 (Met)
      totalCholesterol: 255,
      ldlCholesterol: 159,
      hba1c: 7.1,
      takesBPMeds: false,
      takesGlucoseMeds: false,
      takesLipidMeds: false,
      smokerStatus: 'current',
      exerciseMinutesWeekly: 15,
    },
  },
];
