import { useEffect } from 'react';
import AnimationPlayer from '../anim/Player';
import { EvidenceBadge, LrMinus, LrPlus, UnverifiedBadge } from '../components/badges';
import NoteEditor from '../components/NoteEditor';
import { conditionByName, groupById, matchesFilter, parseFilterKey } from '../data';
import { pct } from '../format';
import { addRecent } from '../recent';
import type { Route } from '../router';
import type { Finding, Test } from '../types';
import { Group, Screen } from '../ui/kit';

type Props = { test: Test; highlightFilterKey: string; back: { label: string; fallback: Route } };

export default function TestPage({ test, highlightFilterKey, back }: Props) {
  useEffect(() => addRecent(test.id), [test.id]);
  const filter = parseFilterKey(highlightFilterKey);

  return (
    <Screen title={test.name_ja} subtitle={test.name_en} back={back}>
      <AnimationPlayer animation={test.animation} />

      <Group header="検査方法">
        <ol className="steps">
          {test.method.map((m, i) => (
            <li key={i}>
              <span className="step-no">{i + 1}</span>
              <span>{m}</span>
            </li>
          ))}
        </ol>
      </Group>

      <Group header="陽性所見">
        <p className="positive">{test.positive}</p>
      </Group>

      <h2 className="group-header outside">病態ごとの数値</h2>
      <div className="findings">
        {test.findings.map((f, i) => (
          <FindingCard key={i} f={f} highlight={filter !== null && matchesFilter(f.condition, filter)} />
        ))}
      </div>
      <details className="legend">
        <summary>LRの色の目安</summary>
        <div className="legend-rows">
          <div>
            <span className="lr-pill lrp-4">10以上</span>
            <span className="lr-pill lrp-3">5〜10</span>
            <span className="lr-pill lrp-2">2〜5</span>
            <span className="lr-pill lrp-1">2未満</span>
            <small>LR+　高いほど確定に強い</small>
          </div>
          <div>
            <span className="lr-pill lrn-4">0.1以下</span>
            <span className="lr-pill lrn-3">0.1〜0.2</span>
            <span className="lr-pill lrn-2">0.2〜0.5</span>
            <span className="lr-pill lrn-1">0.5超</span>
            <small>LR−　低いほど除外に強い</small>
          </div>
        </div>
      </details>

      {test.combo && (
        <Group header="組み合わせ">
          <p className="cell-text">{test.combo}</p>
        </Group>
      )}
      {test.note && (
        <Group header="注意点">
          <p className="cell-text">{test.note}</p>
        </Group>
      )}

      <Group header="自分の臨床メモ" footer="この端末にだけ保存されます">
        <NoteEditor testId={test.id} />
      </Group>
    </Screen>
  );
}

function FindingCard({ f, highlight }: { f: Finding; highlight: boolean }) {
  const c = conditionByName.get(f.condition);
  const group = c?.group ? groupById.get(c.group) : undefined;
  return (
    <article className={`finding${highlight ? ' highlight' : ''}`}>
      <div className="finding-head">
        <h3>{f.condition}</h3>
        <div className="finding-badges">
          {group && <span className="badge group-badge">{group.name}</span>}
          <EvidenceBadge level={f.evidence_level} />
          {!f.verified && <UnverifiedBadge />}
        </div>
      </div>
      <div className="stats">
        <div>
          <span>感度</span>
          <b>{pct(f.sensitivity)}</b>
        </div>
        <div>
          <span>特異度</span>
          <b>{pct(f.specificity)}</b>
        </div>
        <div>
          <span>LR+</span>
          <LrPlus f={f} label={false} />
        </div>
        <div>
          <span>LR−</span>
          <LrMinus f={f} label={false} />
        </div>
      </div>
      {f.lr_calculated && <p className="finding-foot">LRは感度・特異度からの計算値</p>}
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
