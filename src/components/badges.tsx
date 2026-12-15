import { lrNegativeText, lrNegativeTier, lrPositiveText, lrPositiveTier } from '../format';
import type { EvidenceLevel, Finding } from '../types';

const LEVEL_CLASS: Record<EvidenceLevel, string> = {
  メタ分析: 'lv-meta',
  SR: 'lv-sr',
  単一研究: 'lv-single',
  二次情報: 'lv-secondary',
};

export function EvidenceBadge({ level }: { level: EvidenceLevel }) {
  return <span className={`badge ${LEVEL_CLASS[level]}`}>{level}</span>;
}

export function UnverifiedBadge() {
  return <span className="badge unverified">未精査</span>;
}

/** LR+ のカプセル（色は目安の段階） */
export function LrPlus({ f, label = true }: { f: Finding; label?: boolean }) {
  return (
    <span className={`lr-pill lrp-${lrPositiveTier(f)}`}>
      {label && <small>LR+</small>}
      {lrPositiveText(f)}
    </span>
  );
}

export function LrMinus({ f, label = true }: { f: Finding; label?: boolean }) {
  return (
    <span className={`lr-pill lrn-${lrNegativeTier(f)}`}>
      {label && <small>LR−</small>}
      {lrNegativeText(f)}
    </span>
  );
}
