import type { ReactNode } from 'react';
import { EvidenceBadge, LrMinus, LrPlus, UnverifiedBadge } from '../components/badges';
import { conditionTitle, entryByPick, parseFilterKey, type ConditionEntry } from '../data';
import { pct } from '../format';
import { href } from '../router';
import { Link, Screen } from '../ui/kit';

type RowDef = { label: string; cell: (e: ConditionEntry) => ReactNode; best?: (es: ConditionEntry[]) => ConditionEntry | null };

// いちばん良い値に印を付ける（値がないものは除く）
const bestBy = (get: (e: ConditionEntry) => number | null, higher: boolean) => (es: ConditionEntry[]) => {
  const vals = es.map((e) => ({ e, v: get(e) })).filter((x) => x.v !== null) as { e: ConditionEntry; v: number }[];
  if (vals.length < 2) return null;
  vals.sort((a, b) => (higher ? b.v - a.v : a.v - b.v));
  return vals[0].v === vals[1].v ? null : vals[0].e;
};

const ROWS: RowDef[] = [
  { label: '病態', cell: (e) => e.finding.condition },
  { label: '感度', cell: (e) => pct(e.finding.sensitivity), best: bestBy((e) => e.finding.sensitivity, true) },
  { label: '特異度', cell: (e) => pct(e.finding.specificity), best: bestBy((e) => e.finding.specificity, true) },
  {
    label: 'LR+',
    cell: (e) => <LrPlus f={e.finding} label={false} />,
    best: bestBy((e) => e.finding.lr_positive ?? (e.finding.specificity === 100 ? Infinity : null), true),
  },
  { label: 'LR−', cell: (e) => <LrMinus f={e.finding} label={false} />, best: bestBy((e) => e.finding.lr_negative, false) },
  {
    label: '根拠',
    cell: (e) => (
      <span className="stack">
        <EvidenceBadge level={e.finding.evidence_level} />
        {!e.finding.verified && <UnverifiedBadge />}
      </span>
    ),
  },
  { label: '参照基準', cell: (e) => e.finding.reference_standard || '—' },
  { label: '研究デザイン', cell: (e) => e.finding.study_design || '—' },
  { label: '出典', cell: (e) => e.finding.source || '—' },
];

export default function ComparePage({ conditionKey, picks }: { conditionKey: string; picks: string[] }) {
  const filter = parseFilterKey(conditionKey);
  const entries = picks.map(entryByPick).filter((e): e is ConditionEntry => e !== null).slice(0, 3);
  const back = { label: filter ? conditionTitle(filter) : '病態', fallback: { name: 'condition' as const, key: conditionKey } };

  return (
    <Screen title="比較" subtitle={filter ? conditionTitle(filter) : undefined} back={back}>
      <div className="compare" style={{ ['--cols' as string]: entries.length }}>
        <div className="cmp-row cmp-head">
          <span />
          {entries.map((e) => (
            <Link key={e.pick} to={href({ name: 'test', id: e.test.id })} className="cmp-name">
              {e.test.name_ja}
            </Link>
          ))}
        </div>
        {ROWS.map((r) => {
          const best = r.best?.(entries) ?? null;
          return (
            <div className="cmp-row" key={r.label}>
              <span className="cmp-label">{r.label}</span>
              {entries.map((e) => (
                <span key={e.pick} className={`cmp-cell${best === e ? ' best' : ''}${r.label === '出典' || r.label === '研究デザイン' ? ' small' : ''}`}>
                  {r.cell(e)}
                </span>
              ))}
            </div>
          );
        })}
      </div>
      <p className="fineprint">枠で囲んだ値は、並べた中でいちばん良い値です（感度・特異度・LR+は高いほど、LR−は低いほど）。研究ごとに対象や参照基準が違うので、数値だけで単純に比べないでください。</p>
    </Screen>
  );
}
