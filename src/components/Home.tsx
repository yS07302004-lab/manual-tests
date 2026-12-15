import { useMemo } from 'react';
import {
  REGIONS,
  allTests,
  buildList,
  dataVersion,
  filterKey,
  filterOptions,
  parseFilterKey,
  regionsWithData,
  representativeFinding,
} from '../data';
import { searchTests } from '../search';
import type { SortMode } from '../types';
import TestCard from './TestCard';

export type HomeState = { region: string; query: string; filterKey: string; sort: SortMode };

const SORTS: { mode: SortMode; label: string; hint: string }[] = [
  { mode: 'rule_out', label: '除外したい', hint: '感度の高い順' },
  { mode: 'rule_in', label: '確定したい', hint: '特異度の高い順' },
  { mode: 'lr_positive', label: 'LR+順', hint: 'LR+の高い順' },
];

type Props = { state: HomeState; onChange: (s: HomeState) => void; noted: Set<string> };

export default function Home({ state, onChange, noted }: Props) {
  const update = (patch: Partial<HomeState>) => onChange({ ...state, ...patch });
  const regionTests = useMemo(() => allTests.filter((t) => t.region === state.region), [state.region]);
  const options = useMemo(() => filterOptions(regionTests), [regionTests]);
  const filter = parseFilterKey(state.filterKey);
  const searching = state.query.trim() !== '';

  const items = useMemo(() => {
    if (searching) {
      // 検索は全部位が対象。並びは一致の強い順
      return searchTests(state.query).map((test) => ({ test, finding: representativeFinding(test, null) }));
    }
    return buildList(regionTests, filter, state.sort);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searching, state.query, regionTests, state.filterKey, state.sort]);

  return (
    <div className="home">
      <header className="home-head">
        <div className="search">
          <input
            type="search"
            inputMode="search"
            enterKeyHint="search"
            placeholder="検査名・英名・病態名で検索"
            value={state.query}
            onChange={(e) => update({ query: e.target.value })}
            aria-label="検索"
          />
          {searching && (
            <button className="clear" onClick={() => update({ query: '' })} aria-label="検索語を消す">
              ×
            </button>
          )}
        </div>
        {!searching && (
          <nav className="regions" aria-label="部位">
            {REGIONS.map((r) => {
              const has = regionsWithData.has(r);
              return (
                <button
                  key={r}
                  className={r === state.region ? 'active' : ''}
                  disabled={!has}
                  onClick={() => update({ region: r, filterKey: '' })}
                >
                  {r}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      <main className="page">
        {!searching && (
          <div className="controls">
            <div className="sorts" role="radiogroup" aria-label="並べ替え">
              {SORTS.map((s) => (
                <button
                  key={s.mode}
                  role="radio"
                  aria-checked={state.sort === s.mode}
                  className={state.sort === s.mode ? 'active' : ''}
                  onClick={() => update({ sort: s.mode })}
                >
                  <span>{s.label}</span>
                  <small>{s.hint}</small>
                </button>
              ))}
            </div>
            <div className="filter-row">
              <select
                value={state.filterKey}
                onChange={(e) => update({ filterKey: e.target.value })}
                aria-label="病態で絞り込む"
                className={state.filterKey ? 'on' : ''}
              >
                <option value="">すべての病態（{regionTests.length}検査）</option>
                {options.map((o) => (
                  <option key={filterKey(o.filter)} value={filterKey(o.filter)}>
                    {o.indent ? '　└ ' : ''}
                    {o.label}（{o.count}）
                  </option>
                ))}
              </select>
              <button className="by-condition" disabled title="段階4で作ります">
                病態から探す
                <small>準備中</small>
              </button>
            </div>
          </div>
        )}

        <p className="count">
          {searching ? `「${state.query.trim()}」${items.length}件` : `${items.length}件`}
          {!searching && filter === null && <span>（各検査でエビデンスレベルの最も高い数値を表示）</span>}
        </p>

        <ul className="cards">
          {items.map(({ test, finding }) => (
            <li key={test.id}>
              <TestCard
                test={test}
                finding={finding}
                showRegion={searching}
                hasNote={noted.has(test.id)}
              />
            </li>
          ))}
        </ul>
        {items.length === 0 && <p className="empty">見つかりませんでした</p>}

        <p className="footnote">データ：{dataVersion}</p>
      </main>
    </div>
  );
}
