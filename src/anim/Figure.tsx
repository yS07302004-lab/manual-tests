import type { Animation } from '../types';
import { inRange } from './interpolate';
import {
  BODY,
  add,
  anchorPoint,
  armPoints,
  forceDir,
  project,
  scale,
  type Posture,
  type Pose,
  type Vec,
  type View,
} from './kinematics';

type Props = { pose: Pose; t: number; anim: Animation };

const VIEWBOX: Record<string, [number, number, number, number]> = {
  standing: [-82, -214, 164, 143], // 上半身が中心（x, y, w, h）。最大挙上した手まで入る
  sitting: [-82, -214, 164, 143],
  supine: [-184, -44, 160, 139],
};

/**
 * 共通の人体モデル（正面図・側面図・背臥位）。右上肢だけが動く。
 * 骨格を太い線で描き、体幹より奥にある部分は体幹の前に描かない
 */
export default function Figure({ pose, t, anim }: Props) {
  const view: View = anim.view ?? 'front';
  const posture: Posture = anim.posture ?? 'standing';
  const P = (v: Vec) => project(v, view, posture);
  const arm = armPoints(pose);

  // 体幹・頭・左腕（動かない）
  const neck: Vec = [0, 148, 0];
  const head: Vec = [0, 162, 0];
  const hipR: Vec = [11, 96, 0];
  const hipL: Vec = [-11, 96, 0];
  const torsoPts = [BODY.shoulderR, [16, 118, 1] as Vec, hipR, hipL, [-16, 118, 1] as Vec, BODY.shoulderL];
  const sideTorso: Vec[] = [
    [0, 142, 9],
    [0, 120, 12],
    [0, 100, 10],
    [0, 94, -9],
    [0, 120, -10],
    [0, 143, -8],
  ];
  const torso = (view === 'side' && posture !== 'supine' ? sideTorso : torsoPts).map(P);
  const torsoPath = `M${torso.map((p) => `${p.x},${p.y}`).join(' L')} Z`;
  const lElbow: Vec = [-20, 111, -1];
  const lWrist: Vec = [-21, 86, 2];

  // 下肢（立位・座位）
  const legs: Vec[][] =
    posture === 'sitting'
      ? [
          [hipR, [11, 94, 40], [11, 52, 42]],
          [hipL, [-11, 94, 40], [-11, 52, 42]],
        ]
      : posture === 'standing'
        ? [
            [hipR, [11, 52, 1], [11, 8, -1]],
            [hipL, [-11, 52, 1], [-11, 8, -1]],
          ]
        : [
            [hipR, [11, 52, 0], [11, 8, 3]],
            [hipL, [-11, 52, 0], [-11, 8, 3]],
          ];

  // 腕の各部分。奥行きで体幹の前後に振り分ける
  const segs: { a: Vec; b: Vec; w: number; cls: string }[] = [
    { a: arm.shoulder, b: arm.elbow, w: 8.5, cls: 'limb' },
    { a: arm.elbow, b: arm.wrist, w: 7, cls: 'limb' },
    { a: arm.wrist, b: arm.hand, w: 6.5, cls: 'limb hand' },
  ];
  const torsoDepth = 0;
  const depthOf = (v: Vec) => P(v).d;
  const behind = segs.filter((s) => (depthOf(s.a) + depthOf(s.b)) / 2 < torsoDepth - 8);
  const front = segs.filter((s) => !behind.includes(s));

  const line = (a: Vec, b: Vec, w: number, cls: string, key: string) => {
    const pa = P(a),
      pb = P(b);
    return <line key={key} x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} strokeWidth={w} className={cls} />;
  };

  const [vx, vy, vw, vh] = VIEWBOX[posture];
  const hl = (anim.highlight ?? []).filter((h) => inRange(h.t, t));
  const ex = (anim.examiner ?? []).filter((e) => inRange(e.t, t));
  const pHead = P(head);
  const pThumbBase = P(add(arm.wrist, scale(norm2(arm.hand, arm.wrist), 3)));
  const pThumb = P(arm.thumb);

  return (
    <svg className="figure" viewBox={`${vx} ${vy} ${vw} ${vh}`} role="img" aria-label="検査の動き">
      {posture === 'supine' && <rect className="table" x={-176} y={-24} width={146} height={50} rx={4} />}
      {posture === 'sitting' && (
        <path
          className="chair"
          d={(() => {
            const a = P([20, 92, -14]),
              b = P([20, 92, 44]),
              c = P([20, 50, 44]);
            return `M${a.x},${a.y} L${b.x},${b.y} M${b.x},${b.y} L${c.x},${c.y}`;
          })()}
        />
      )}

      {legs.map((leg, i) => (
        <polyline key={i} className="limb far" points={leg.map((v) => `${P(v).x},${P(v).y}`).join(' ')} strokeWidth={10} />
      ))}

      {/* 左腕（奥） */}
      {view === 'front' || posture === 'supine' ? (
        <polyline
          className="limb far"
          points={[BODY.shoulderL, lElbow, lWrist].map((v) => `${P(v).x},${P(v).y}`).join(' ')}
          strokeWidth={7.5}
        />
      ) : null}

      {behind.map((s, i) => line(s.a, s.b, s.w, s.cls + ' far', `b${i}`))}

      <path className="torso" d={torsoPath} />
      {line(neck, [0, 152, 0], 7, 'limb', 'neck')}
      <circle className="head" cx={pHead.x} cy={pHead.y} r={10} />
      {/* 鼻の向き（どちらを向いているか） */}
      {posture !== 'supine' && (() => {
        const n = P([0, 162, 10]);
        return <circle className="nose" cx={n.x} cy={n.y} r={1.6} />;
      })()}

      {front.map((s, i) => line(s.a, s.b, s.w, s.cls, `f${i}`))}
      {/* 母指の向き */}
      <line className="thumb" x1={pThumbBase.x} y1={pThumbBase.y} x2={pThumb.x} y2={pThumb.y} strokeWidth={3.6} />
      {[arm.shoulder, arm.elbow, arm.wrist].map((v, i) => {
        const p = P(v);
        return <circle key={i} className="joint" cx={p.x} cy={p.y} r={2.2} />;
      })}

      {hl.map((h, i) => {
        const p = P(anchorPoint(h.at, pose));
        return (
          <g key={`h${i}`} className="hl">
            <circle className="hl-pulse" cx={p.x} cy={p.y} r={6} />
            <circle className="hl-dot" cx={p.x} cy={p.y} r={3.2} />
          </g>
        );
      })}

      {ex.map((e, i) => (
        <Examiner key={`e${i}`} e={e} pose={pose} P={P} />
      ))}
    </svg>
  );
}

function norm2(a: Vec, b: Vec): Vec {
  const d: Vec = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const l = Math.hypot(...d) || 1;
  return [d[0] / l, d[1] / l, d[2] / l];
}

type Ex = NonNullable<Animation['examiner']>[number];

/** 検者の手：固定＝手のひら、抵抗＝体に向かう矢印、牽引＝体から離れる二重線の矢印 */
function Examiner({ e, pose, P }: { e: Ex; pose: Pose; P: (v: Vec) => { x: number; y: number } }) {
  const at = anchorPoint(e.at, pose);
  const p = P(at);
  if (e.type === '固定') {
    return (
      <g className="ex ex-fix" transform={`translate(${p.x} ${p.y})`}>
        <rect x={-6} y={-4.5} width={12} height={9} rx={4.5} />
        <path d="M-3 -4.5v-3 M0 -4.5v-3.8 M3 -4.5v-3" />
      </g>
    );
  }
  const d = forceDir(e.dir ?? (e.type === '牽引' ? 'down' : 'down'), e.at, pose);
  const L = 15;
  // 抵抗：矢印の先が目印に当たる。牽引：目印から外へ引っぱる
  const from = e.type === '抵抗' ? add(at, scale(d, -L - 2)) : add(at, scale(d, 3));
  const to = e.type === '抵抗' ? add(at, scale(d, -3)) : add(at, scale(d, L + 3));
  const a = P(from),
    b = P(to);
  const ang = Math.atan2(b.y - a.y, b.x - a.x);
  const head = (x: number, y: number) =>
    `M${x},${y} L${x - 5 * Math.cos(ang - 0.5)},${y - 5 * Math.sin(ang - 0.5)} L${x - 5 * Math.cos(ang + 0.5)},${y - 5 * Math.sin(ang + 0.5)} Z`;
  return (
    <g className={`ex ${e.type === '抵抗' ? 'ex-resist' : 'ex-pull'}`}>
      <line x1={a.x} y1={a.y} x2={b.x - 3 * Math.cos(ang)} y2={b.y - 3 * Math.sin(ang)} />
      <path d={head(b.x, b.y)} />
    </g>
  );
}
