import { useMemo } from 'react';
import TestRow from '../components/TestRow';
import { REGIONS, allTests, buildList, dataVersion, filterKey, filterOptions, parseFilterKey, regionsWithData } from '../data';
import type { SortMode } from '../types';
import { Group, PopupButton, Screen, Segmented } from '../ui/kit';

export type TestsState = { region: string; filterKey: string; sort: SortMode };

const SORT_HINT: Record<SortMode, string> = {
  rule_out: '感度の高い順（同じならLR−の低い順）',
  rule_in: '特異度の高い順（同じならLR+の高い順）',
  lr_positive: 'LR+の高い順',
};

type Props = { state: TestsState; onChange: (s: TestsState) => void; noted: Set<string>; hidden: boolean };

export default function TestsPage({ state, onChange, noted, hidden }: Props) {
  const update = (patch: Partial<TestsState>) => onChange({ ...state, ...patch });
  const regionTests = useMemo(() => allTests.filter((t) => t.region === state.region), [state.region]);
  const options = useMemo(() => filterOptions(regionTests), [regionTests]);
  const filter = parseFilterKey(state.filterKey);
  const items = useMemo(() => buildList(regionTests, filter, state.sort), [regionTests, state.filterKey, state.sort]); // eslint-disable-line react-hooks/exhaustive-deps
  const current = options.find((o) => filterKey(o.filter) === state.filterKey);

  return (
    <Screen title="検査" hidden={hidden}>
      <div className="chips" role="tablist" aria-label="部位">
        {REGIONS.map((r) => (
          <button
            key={r}
            role="tab"
            aria-selected={r === state.region}
            className={`chip${r === state.region ? ' on' : ''}`}
            disabled={!regionsWithData.has(r)}
            onClick={() => update({ region: r, filterKey: '' })}
          >
            {r}
          </button>
        ))}
      </div>

      <div className="toolbar">
        <Segmented
          label="並べ替え"
          value={state.sort}
          onChange={(sort) => update({ sort })}
          options={[
            { value: 'rule_out', label: '除外したい' },
            { value: 'rule_in', label: '確定したい' },
            { value: 'lr_positive', label: 'LR+順' },
          ]}
        />
        <div className="toolbar-row">
          <PopupButton
            label="病態で絞り込む"
            value={state.filterKey}
            display={current ? current.label : 'すべての病態'}
            active={!!current}
            onChange={(v) => update({ filterKey: v })}
          >
            <option value="">すべての病態（{regionTests.length}）</option>
            {options.map((o) => (
              <option key={filterKey(o.filter)} value={filterKey(o.filter)}>
                {o.indent ? '　' : ''}
                {o.label}（{o.count}）
              </option>
            ))}
          </PopupButton>
          <span className="toolbar-hint">{SORT_HINT[state.sort]}</span>
        </div>
      </div>

      <Group
        header={`${items.length}件`}
        footer={filter === null ? '病態を選んでいないときは、各検査でエビデンスレベルの最も高い数値を表示しています。' : undefined}
      >
        {items.map(({ test, finding }) => (
          <TestRow key={test.id} test={test} finding={finding} hasNote={noted.has(test.id)} />
        ))}
      </Group>

      <p className="fineprint">データ：{dataVersion}</p>
    </Screen>
  );
}
