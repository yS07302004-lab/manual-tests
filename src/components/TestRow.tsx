import { pct } from '../format';
import { href } from '../router';
import type { Finding, Test } from '../types';
import { Row } from '../ui/kit';
import { EvidenceBadge, LrPlus, UnverifiedBadge } from './badges';

/** 一覧の1行：検査名／主な病態／感度・特異度／LR+ */
export default function TestRow({
  test,
  finding,
  showRegion,
  hasNote,
}: {
  test: Test;
  finding: Finding | null;
  showRegion?: boolean;
  hasNote?: boolean;
}) {
  const others = test.findings.length - 1;
  return (
    <Row href={href({ name: 'test', id: test.id })} trailing={finding && <LrPlus f={finding} />}>
      <div className="row-title">
        {test.name_ja}
        {hasNote && <span className="dot-note" aria-label="メモあり" />}
      </div>
      {finding ? (
        <>
          <div className="row-sub">
            {showRegion && <span className="region-tag">{test.region}</span>}
            {finding.condition}
            {others > 0 && <span className="muted">　ほか{others}件</span>}
          </div>
          <div className="row-meta">
            <span>感度 <b>{pct(finding.sensitivity)}</b></span>
            <span>特異度 <b>{pct(finding.specificity)}</b></span>
            <EvidenceBadge level={finding.evidence_level} />
            {!finding.verified && <UnverifiedBadge />}
          </div>
        </>
      ) : (
        <div className="row-sub">数値なし</div>
      )}
    </Row>
  );
}
