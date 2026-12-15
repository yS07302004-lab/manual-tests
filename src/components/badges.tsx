import type { EvidenceLevel } from '../types';

const LEVEL_CLASS: Record<EvidenceLevel, string> = {
  メタ分析: 'lv-meta',
  SR: 'lv-sr',
  単一研究: 'lv-single',
  二次情報: 'lv-secondary',
};

export function EvidenceBadge({ level }: { level: EvidenceLevel }) {
  return <span className={`badge ${LEVEL_CLASS[level]}`}>{level}</span>;
}
