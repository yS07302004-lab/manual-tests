export type EvidenceLevel = 'メタ分析' | 'SR' | '単一研究' | '二次情報';

export type Finding = {
  condition: string;
  sensitivity: number | null;
  specificity: number | null;
  lr_positive: number | null;
  lr_negative: number | null;
  lr_calculated: boolean;
  evidence_level: EvidenceLevel;
  source: string;
  reference_standard: string;
  study_design: string;
  note: string;
  verified: boolean;
};

export type Keyframe = { t: number } & Record<string, number>;

export type Animation = {
  status: '未作成' | '作成済み';
  view?: 'front' | 'side';
  /** 患者の姿勢（既定は立位）。背臥位は天井から見た図になる */
  posture?: 'standing' | 'sitting' | 'supine';
  duration_ms?: number;
  keyframes: Keyframe[];
  /** 検者の手。dir は力の向き（up/down/anterior/posterior/medial/lateral/proximal/distal/ir/er/pronation/supination） */
  examiner?: { t: [number, number]; type: '固定' | '抵抗' | '牽引'; at: string; dir?: string }[];
  highlight?: { t: [number, number]; at: string; label: string }[];
  /** 図の下に出す一言（いま何をしているか） */
  captions?: { t: [number, number]; text: string }[];
};

export type Test = {
  id: string;
  region: string;
  name_ja: string;
  name_en: string;
  method: string[];
  positive: string;
  findings: Finding[];
  combo: string;
  note: string;
  animation: Animation;
  my_notes: string;
};

export type RegionFile = {
  version: string;
  region: string;
  created: string;
  tests: Test[];
};

export type ConditionGroup = { id: string; name: string; aliases: string[] };
export type Condition = { name: string; group: string | null; aliases: string[] };
export type ConditionsFile = { groups: ConditionGroup[]; conditions: Condition[] };

/** 病態の絞り込み。個別の病態か、親グループ */
export type ConditionFilter = { kind: 'condition'; name: string } | { kind: 'group'; id: string };

export type SortMode = 'rule_out' | 'rule_in' | 'lr_positive';
