import { lrPositiveText, lrPositiveTier, pct } from '../format';
import type { Finding, Test } from '../types';
import { EvidenceBadge } from './badges';

type Props = { test: Test; finding: Finding | null; showRegion: boolean; hasNote: boolean };

export default function TestCard({ test, finding, showRegion, hasNote }: Props) {
  const others = test.findings.length - 1;
  return (
    <a className="card" href={`#/test/${encodeURIComponent(test.id)}`}>
      <div className="card-title">
        <strong>{test.name_ja}</strong>
        {hasNote && <span className="note-mark" title="メモあり">メモ</span>}
        {showRegion && <span className="region-mark">{test.region}</span>}
      </div>
      {finding ? (
        <>
          <div className="card-cond">
            {finding.condition}
            {others > 0 && <span className="more">ほか{others}件</span>}
          </div>
          <div className="card-nums">
            <span>
              <small>感度</small>
              {pct(finding.sensitivity)}
            </span>
            <span>
              <small>特異度</small>
              {pct(finding.specificity)}
            </span>
            <span className={`lr lrp-${lrPositiveTier(finding)}`}>
              <small>LR+</small>
              {lrPositiveText(finding)}
            </span>
            <EvidenceBadge level={finding.evidence_level} />
            {!finding.verified && <span className="badge unverified">未精査</span>}
          </div>
        </>
      ) : (
        <div className="card-cond">数値なし</div>
      )}
    </a>
  );
}
