/**
 * 関節角度 → 3D位置 → 2D（画面）の計算。
 *
 * 体の座標（cm）：x＝患者の右（検査する側の外側）、y＝上、z＝前。
 * 動かすのは右上肢だけ（肩甲上腕関節・肘・前腕）。
 *
 * 肩の向きは「挙上面 φ（0＝外転の面、90＝屈曲の面）」「挙上角 θ」「軸回旋 ψ（＋が内旋）」で表す。
 *   R = Ry(φ)·Rz(θ)·Ry(−φ)·Ry(ψ)
 * （Ry(φ)·Rz(θ)·Ry(−φ) は、面 φ の中で θ だけ持ち上げる回転。ψ は上腕の長軸まわり）
 */

export type Vec = [number, number, number];
export type Mat = [Vec, Vec, Vec]; // 行ベクトル3本

/** 関節の名前と、解剖学的な可動域（この範囲に丸める） */
export const JOINT_LIMITS = {
  shoulder_flex: [-60, 180], // 屈曲（負は伸展）
  shoulder_abd: [0, 180], // 外転（前額面）
  shoulder_scaption: [0, 180], // 肩甲骨面での挙上
  shoulder_hadd: [-45, 140], // 水平内転（負は水平外転）。挙上面を前（内側）へ回す
  shoulder_ir: [-90, 90], // 内旋（負は外旋）
  elbow_flex: [0, 150],
  forearm_pron: [-90, 90], // 回内（負は回外）。0＝中間位（肘90°で母指が上）
  gh_drop: [0, 3], // 上腕骨頭の下方へのずれ（cm）。サルカスサイン用
} as const;

export type JointName = keyof typeof JOINT_LIMITS;
export type Pose = Record<JointName, number>;

export const ZERO_POSE: Pose = {
  shoulder_flex: 0,
  shoulder_abd: 0,
  shoulder_scaption: 0,
  shoulder_hadd: 0,
  shoulder_ir: 0,
  elbow_flex: 0,
  forearm_pron: 0,
  gh_drop: 0,
};

export function clampPose(p: Pose): Pose {
  const out = { ...p };
  for (const k of Object.keys(JOINT_LIMITS) as JointName[]) {
    const [lo, hi] = JOINT_LIMITS[k];
    out[k] = Math.min(hi, Math.max(lo, p[k]));
  }
  return out;
}

const rad = (d: number) => (d * Math.PI) / 180;

function mul(a: Mat, b: Mat): Mat {
  const r = [0, 1, 2].map((i) => [0, 1, 2].map((j) => a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j]));
  return r as Mat;
}

export function apply(m: Mat, v: Vec): Vec {
  return [
    m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
    m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
    m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
  ];
}

/** y軸まわり：x → (cos, 0, sin)、z → (−sin, 0, cos) */
function Ry(deg: number): Mat {
  const c = Math.cos(rad(deg)),
    s = Math.sin(rad(deg));
  return [
    [c, 0, -s],
    [0, 1, 0],
    [s, 0, c],
  ];
}

/** z軸まわり：−y（下垂）→ (sin, −cos, 0)（外側へ挙上） */
function Rz(deg: number): Mat {
  const c = Math.cos(rad(deg)),
    s = Math.sin(rad(deg));
  return [
    [c, -s, 0],
    [s, c, 0],
    [0, 0, 1],
  ];
}

/** x軸まわり：−y → (0, −cos, sin)（肘の屈曲で前腕が前へ） */
function Rx(deg: number): Mat {
  const c = Math.cos(rad(deg)),
    s = Math.sin(rad(deg));
  return [
    [1, 0, 0],
    [0, c, s],
    [0, -s, c],
  ];
}

export const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k, a[2] * k];
export const len = (a: Vec) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: Vec): Vec => {
  const l = len(a) || 1;
  return scale(a, 1 / l);
};

/** 屈曲・外転・肩甲骨面挙上・水平内転をまとめて、挙上面 φ と挙上角 θ にする */
export function elevation(p: Pose): { plane: number; elev: number } {
  const f = p.shoulder_flex,
    a = p.shoulder_abd,
    s = p.shoulder_scaption;
  let plane: number, elev: number;
  if (s >= Math.max(Math.abs(f), a)) {
    plane = 30;
    elev = s;
  } else if (f < 0 && -f >= a) {
    plane = -90; // 伸展：後ろへ
    elev = -f;
  } else {
    elev = Math.max(f, a);
    plane = f <= 0 && a <= 0 ? 90 : (Math.atan2(Math.max(f, 0), a) * 180) / Math.PI;
  }
  return { plane: plane + p.shoulder_hadd, elev };
}

// 体の寸法（cm）
export const BODY = {
  shoulderR: [18, 140, 0] as Vec,
  shoulderL: [-18, 140, 0] as Vec,
  humerus: 30,
  forearm: 26,
  hand: 9,
};

export type ArmPoints = {
  shoulder: Vec;
  elbow: Vec;
  wrist: Vec;
  hand: Vec;
  thumb: Vec; // 母指の先（向きの目印）
  humerusDir: Vec;
  R: Mat;
};

export function armPoints(pose: Pose): ArmPoints {
  const p = clampPose(pose);
  const { plane, elev } = elevation(p);
  const R = mul(mul(mul(Ry(plane), Rz(elev)), Ry(-plane)), Ry(p.shoulder_ir));
  const shoulder: Vec = add(BODY.shoulderR, [0, -p.gh_drop, 0]);
  const humerusDir = apply(R, [0, -1, 0]);
  const elbow = add(shoulder, scale(humerusDir, BODY.humerus));
  const E = Rx(p.elbow_flex);
  const forearmDir = apply(R, apply(E, [0, -1, 0]));
  const wrist = add(elbow, scale(forearmDir, BODY.forearm));
  const hand = add(wrist, scale(forearmDir, BODY.hand));
  // 母指：下垂・中間位で前（+z）。回内で内側（−x）へ
  const pr = rad(p.forearm_pron);
  const thumbDir = apply(R, apply(E, [-Math.sin(pr), 0, Math.cos(pr)]));
  const thumb = add(add(wrist, scale(forearmDir, 3)), scale(thumbDir, 7));
  return { shoulder, elbow, wrist, hand, thumb, humerusDir, R };
}

// ---- 体の目印（検者の手・痛みの場所） ----
export const ANCHORS = [
  'scapula',
  'acromion',
  'subacromial',
  'ac_joint',
  'anterior_shoulder',
  'posterior_shoulder',
  'lateral_shoulder',
  'humeral_head',
  'bicipital_groove',
  'glenohumeral',
  'sulcus',
  'humerus',
  'elbow',
  'forearm',
  'wrist',
  'hand',
  'belly',
] as const;
export type Anchor = (typeof ANCHORS)[number];

export function anchorPoint(at: string, pose: Pose): Vec {
  const a = armPoints(pose);
  const s = BODY.shoulderR;
  switch (at as Anchor) {
    case 'scapula':
      return add(s, [-6, 0, -7]);
    case 'acromion':
      return add(s, [2, 5, 0]);
    case 'subacromial':
      return add(s, [2, 2, 1]);
    case 'ac_joint':
      return add(s, [-4, 5, 1]);
    case 'anterior_shoulder':
      return add(s, [0, -2, 6]);
    case 'posterior_shoulder':
      return add(s, [0, -2, -6]);
    case 'lateral_shoulder':
      return add(s, [5, -3, 0]);
    case 'humeral_head':
      return add(a.shoulder, scale(a.humerusDir, 3));
    case 'bicipital_groove':
      return add(add(a.shoulder, scale(a.humerusDir, 6)), apply(a.R, [0, 0, 3.5]));
    case 'glenohumeral':
      return add(s, [-1, -1, 0]);
    case 'sulcus':
      return add(s, [3, 1, 1]);
    case 'humerus':
      return add(a.shoulder, scale(a.humerusDir, BODY.humerus / 2));
    case 'elbow':
      return a.elbow;
    case 'forearm':
      return add(a.elbow, scale(sub(a.wrist, a.elbow), 0.5));
    case 'wrist':
      return a.wrist;
    case 'hand':
      return add(a.wrist, scale(sub(a.hand, a.wrist), 0.5));
    case 'belly':
      return [0, 108, 13];
    default:
      return s;
  }
}

/**
 * 検者の力の向き（体の座標の単位ベクトル）。
 * up/down/anterior/posterior/medial/lateral/proximal/distal のほか、
 * ir/er/pronation/supination は角度を少し変えたときの目印の動きから求める
 */
export function forceDir(dir: string, at: string, pose: Pose): Vec {
  const a = armPoints(pose);
  const nudge = (joint: JointName, d: number) => {
    const p2 = { ...pose, [joint]: pose[joint] + d };
    const target = joint === 'forearm_pron' ? (q: Pose) => armPoints(q).thumb : (q: Pose) => anchorPoint(at, q);
    return norm(sub(target(p2), target(pose)));
  };
  switch (dir) {
    case 'up':
      return [0, 1, 0];
    case 'down':
      return [0, -1, 0];
    case 'anterior':
      return [0, 0, 1];
    case 'posterior':
      return [0, 0, -1];
    case 'medial':
      return [-1, 0, 0];
    case 'lateral':
      return [1, 0, 0];
    case 'proximal':
      return scale(a.humerusDir, -1);
    case 'distal':
      return a.humerusDir;
    case 'ir':
      return nudge('shoulder_ir', 4);
    case 'er':
      return nudge('shoulder_ir', -4);
    case 'pronation':
      return nudge('forearm_pron', 6);
    case 'supination':
      return nudge('forearm_pron', -6);
    default:
      return [0, -1, 0];
  }
}

// ---- 画面への投影 ----
export type View = 'front' | 'side';
export type Posture = 'standing' | 'sitting' | 'supine';

/**
 * 2Dに投影する。奥行きが少し見えるよう、斜めから見た投影（オブリーク）にしている。
 * 返り値の d は「見る人に近いほど大きい」奥行き（描く順番に使う）
 */
export function project(v: Vec, view: View, posture: Posture): { x: number; y: number; d: number } {
  const [x, y, z] = v;
  if (posture === 'supine') {
    // 背臥位を天井から見る：頭が左、患者の右が下。前（z）が見る人の側
    return { x: -y + 0.22 * z, y: x - 0.32 * z, d: z };
  }
  if (view === 'side') {
    // 患者の右側から見る：前（z）が左
    return { x: -z + 0.22 * x, y: -y + 0.14 * x, d: x };
  }
  // 正面から見る：患者の右が左。少し上・右から見下ろす
  return { x: -x + 0.24 * z, y: -y + 0.16 * z, d: z };
}
