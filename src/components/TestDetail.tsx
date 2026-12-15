import { useEffect } from 'react';
import { conditionByName, groupById, matchesFilter, parseFilterKey } from '../data';
import { lrNegativeText, lrNegativeTier, lrPositiveText, lrPositiveTier, pct } from '../format';
import type { Finding, Test } from '../types';
import { EvidenceBadge } from './badges';
import NoteEditor from './NoteEditor';

type Props = { test: Test; highlightFilterKey: string; onBack: () => void };

export default function TestDetail({ test, highlightFilterKey, onBack }: Props) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  const filter = parseFilterKey(highlightFilterKey);

  return (
    <div className="detail">
      <header className="detail-head">
        <button className="back" onClick={onBack} aria-label="一覧に戻る">
          ‹ 一覧
        </button>
        <div className="detail-title">
          <h1>{test.name_ja}</h1>
          <p>{test.name_en}</p>
        </div>
      </header>

      <main className="page">
        <section className="anim-box" aria-label="アニメ">
          {test.animation.status === '作成済み' ? <p>（アニメは段階3で表示します）</p> : <p>アニメ未作成</p>}
        </section>

        <section>
          <h2>検査方法</h2>
          <ol className="method">
            {test.method.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ol>
        </section>

        <section>
          <h2>陽性所見</h2>
          <p className="positive">{test.positive}</p>
        </section>

        <section>
          <h2>病態ごとの数値</h2>
          <div className="findings">
            {test.findings.map((f, i) => (
              <FindingBlock key={i} f={f} highlight={filter !== null && matchesFilter(f.condition, filter)} />
            ))}
          </div>
          <LrLegend />
        </section>

        {(test.combo || test.note) && (
          <section>
            {test.combo && (
              <>
                <h2>組み合わせ</h2>
                <p className="memo-text">{test.combo}</p>
              </>
            )}
            {test.note && (
              <>
                <h2>注意点</h2>
                <p className="memo-text">{test.note}</p>
              </>
            )}
          </section>
        )}

        <section>
          <h2>自分の臨床メモ</h2>
          <NoteEditor testId={test.id} />
        </section>
      </main>
    </div>
  );
}

function FindingBlock({ f, highlight }: { f: Finding; highlight: boolean }) {
  const c = conditionByName.get(f.condition);
  const group = c?.group ? groupById.get(c.group) : undefined;
  return (
    <article className={`finding${highlight ? ' highlight' : ''}`}>
      <div className="finding-head">
        <h3>
          {f.condition}
          {group && <span className="group-tag">{group.name}</span>}
        </h3>
        <div className="finding-badges">
          <EvidenceBadge level={f.evidence_level} />
          {!f.verified && <span className="badge unverified">未精査</span>}
        </div>
      </div>
      <dl className="nums">
        <div>
          <dt>感度</dt>
          <dd>{pct(f.sensitivity)}</dd>
        </div>
        <div>
          <dt>特異度</dt>
          <dd>{pct(f.specificity)}</dd>
        </div>
        <div className={`lr lrp-${lrPositiveTier(f)}`}>
          <dt>LR+</dt>
          <dd>{lrPositiveText(f)}</dd>
        </div>
        <div className={`lr lrn-${lrNegativeTier(f)}`}>
          <dt>LR−</dt>
          <dd>{lrNegativeText(f)}</dd>
        </div>
      </dl>
      {f.lr_calculated && <p className="calc-note">LRは感度・特異度からの計算値</p>}
      {f.note && <p className="finding-note">{f.note}</p>}
      <details>
        <summary>出典・研究デザイン・参照基準</summary>
        <dl className="meta">
          <dt>出典</dt>
          <dd>{f.source || '—'}</dd>
          <dt>研究デザイン</dt>
          <dd>{f.study_design || '—'}</dd>
          <dt>参照基準</dt>
          <dd>{f.reference_standard || '—'}</dd>
        </dl>
      </details>
    </article>
  );
}

function LrLegend() {
  return (
    <details className="legend">
      <summary>LRの色の目安</summary>
      <div className="legend-rows">
        <div>
          <span className="lr lrp-4">10以上</span>
          <span className="lr lrp-3">5〜10</span>
          <span className="lr lrp-2">2〜5</span>
          <span className="lr lrp-1">2未満</span>
          <small>LR+（高いほど確定に強い）</small>
        </div>
        <div>
          <span className="lr lrn-4">0.1以下</span>
          <span className="lr lrn-3">0.1〜0.2</span>
          <span className="lr lrn-2">0.2〜0.5</span>
          <span className="lr lrn-1">0.5超</span>
          <small>LR−（低いほど除外に強い）</small>
        </div>
      </div>
    </details>
  );
}
