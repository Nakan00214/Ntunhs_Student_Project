export type Gender = 'male' | 'female';

export type StatusLevel = 'normal' | 'warning' | 'danger';

export interface HealthInputs {
  gender: Gender;
  age: number;
  height: number; // cm
  weight: number; // kg
  waist: number; // cm
  systolicBP: number; // mmHg
  diastolicBP: number; // mmHg
  fastingGlucose: number; // mg/dL
  triglycerides: number; // mg/dL
  hdlCholesterol: number; // mg/dL
  totalCholesterol?: number; // mg/dL
  ldlCholesterol?: number; // mg/dL
  hba1c?: number; // %
  takesBPMeds: boolean;
  takesGlucoseMeds: boolean;
  takesLipidMeds: boolean;
  smokerStatus: 'never' | 'former' | 'current';
  exerciseMinutesWeekly: number;
}

export interface MetricEvaluation {
  id: string;
  name: string;
  shortName: string;
  category: 'anthropometric' | 'blood_pressure' | 'glycemic' | 'lipid';
  value: number;
  unit: string;
  status: StatusLevel;
  statusLabel: string;
  standardRangeText: string;
  metaphorTitle: string;
  metaphorDesc: string;
  clinicalMeaning: string;
  actionGuideline: string;
  isMetabolicCriteria: boolean;
  isCriteriaMet: boolean;
  officialReference: string;
}

export interface MetabolicSyndromeResult {
  criteriaMetCount: number;
  totalCriteria: number;
  isDiagnosed: boolean;
  overallStatus: StatusLevel;
  overallStatusTitle: string;
  overallSummary: string;
  criteriaResults: {
    waist: boolean;
    bp: boolean;
    glucose: boolean;
    tg: boolean;
    hdl: boolean;
  };
  relativeRisks: {
    diabetes: number; // 6x
    hypertension: number; // 4x
    hyperlipidemia: number; // 3x
    cardiovascular: number; // 2x
  };
}

export interface RadarDataPoint {
  axis: string;
  shortAxis: string;
  value: number; // normalized 0 - 100
  actualValue: number;
  unit: string;
  status: StatusLevel;
  thresholdValue: number;
}

export interface LifestylePrescription {
  dietPlan: {
    title: string;
    description: string;
    principles: string[];
    mealSwaps: {
      meal: string;
      avoid: string;
      replaceWith: string;
      reason: string;
    }[];
  };
  exercisePlan: {
    targetMinutes: number;
    currentMinutes: number;
    weeklyGoalText: string;
    recommendedActivities: string[];
    tips: string[];
  };
  monitoringPlan: {
    rule722: {
      title: string;
      description: string;
      steps: { step: string; detail: string }[];
    };
    glucoseTracking?: string;
  };
  consultationGuide: {
    recommendedDepartments: string[];
    urgencyLevel: 'regular' | 'soon' | 'urgent';
    urgencyText: string;
    questionsForDoctor: string[];
    itemsToBring: string[];
  };
}

export interface PresetCase {
  id: string;
  title: string;
  tagline: string;
  demographic: string;
  description: string;
  data: HealthInputs;
}
