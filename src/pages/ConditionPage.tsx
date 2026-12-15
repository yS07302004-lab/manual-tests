import { useEffect, useMemo, useState } from 'react';
import { EvidenceBadge, LrMinus, LrPlus, UnverifiedBadge } from '../components/badges';
import {
  conditionByName,
  conditionTitle,
  entriesFor,
  groupById,
  isWeak,
  parseFilterKey,
  splitRuleOutIn,
  type ConditionEntry,
} from '../data';
import { pct } from '../format';
import { href, push } from '../router';
import { IconCheck } from '../ui/icons';
import { Link, Screen } from '../ui/kit';

const MAX_PICKS = 3;

export default function ConditionPage({ conditionKey }: { conditionKey: string }) {
  const filter = parseFilterKey(conditionKey);
  const entries = useMemo(() => (filter ? entriesFor(filter) : []), [conditionKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const { ruleOut, ruleIn } = useMemo(() => splitRuleOutIn(entries), [entries]);
  const [picks, setPicks] = useState<string[]>([]);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 1800);
    return () => clearTimeout(t);
  }, [toast]);

  if (!filter) return <Screen title="病態が見つかりません" back={{ label: '病態', fallback: { name: 'conditions' } }}>{null}</Screen>;

  const title = conditionTitle(filter);
  const info = filter.kind === 'condition' ? conditionByName.get(filter.name) : undefined;
  const group = filter.kind === 'group' ? groupById.get(filter.id) : info?.group ? groupById.get(info.group) : undefined;
  const aliases = filter.kind === 'group' ? group?.aliases : info?.aliases;
  const showSub = filter.kind === 'group';

  const toggle = (pick: string) =>
    setPicks((p) => {
      if (p.includes(pick)) return p.filter((x) => x !== pick);
      if (p.length >= MAX_PICKS) {
        setToast(`比べられるのは${MAX_PICKS}つまでです`);
        return p;
      }
      return [...p, pick];
    });

  const column = (list: ConditionEntry[], mode: 'out' | 'in') => (
    <div className="col">
      <h2 className="col-title">
        {mode === 'out' ? '除外向き' : '確定向き'}
        <small>{mode === 'out' ? '感度が高い順' : '特異度が高い順'}</small>
      </h2>
      {list.length === 0 && <p className="col-empty">なし</p>}
      {list.map((e) => {
        const on = picks.includes(e.pick);
        const f = e.finding;
        return (
          <article key={e.pick} className={`mini-card${on ? ' picked' : ''}${isWeak(f) ? ' weak' : ''}`}>
            <button
              className={`pick${on ? ' on' : ''}`}
              aria-pressed={on}
              aria-label={`${e.test.name_ja}を比較に${on ? '入れない' : '入れる'}`}
              onClick={() => toggle(e.pick)}
            >
              {on && <IconCheck size={12} />}
            </button>
            <Link to={href({ name: 'test', id: e.test.id })} className="mini-link">
              <h3>{e.test.name_ja}</h3>
              {showSub && <p className="mini-sub">{f.condition}</p>}
              <div className="mini-main">
                <span className="mini-label">{mode === 'out' ? '感度' : '特異度'}</span>
                <span className="mini-value">{pct(mode === 'out' ? f.sensitivity : f.specificity)}</span>
              </div>
              <div className="mini-lr">{mode === 'out' ? <LrMinus f={f} /> : <LrPlus f={f} />}</div>
              <div className="mini-badges">
                <EvidenceBadge level={f.evidence_level} />
                {!f.verified && <UnverifiedBadge />}
                {isWeak(f) && <span className="badge weak-badge">判断を動かしにくい</span>}
              </div>
            </Link>
          </article>
        );
      })}
    </div>
  );

  return (
    <Screen
      title={title}
      subtitle={[group && filter.kind === 'condition' ? `${group.name}のひとつ` : '', aliases?.length ? `別名：${aliases.join('、')}` : '']
        .filter(Boolean)
        .join('　')}
      back={{ label: '病態', fallback: { name: 'conditions' } }}
    >
      <p className="explain">
        感度が特異度以上の検査を「除外向き」、それ以外を「確定向き」に分けています。
        チェックを付けると最大{MAX_PICKS}つまで横に並べて比べられます。研究ごとの数値は別々に並べています。
      </p>
      <div className="two-cols">
        {column(ruleOut, 'out')}
        {column(ruleIn, 'in')}
      </div>

      <div className={`compare-bar${picks.length ? ' show' : ''}`}>
        <button className="ghost" onClick={() => setPicks([])}>
          選択を解除
        </button>
        <button
          className="primary"
          disabled={picks.length < 2}
          onClick={() => push({ name: 'compare', key: conditionKey, picks })}
        >
          {picks.length < 2 ? 'もう1つ選ぶ' : `${picks.length}つを比較`}
        </button>
      </div>
      {toast && <div className="toast glass">{toast}</div>}
    </Screen>
  );
}
