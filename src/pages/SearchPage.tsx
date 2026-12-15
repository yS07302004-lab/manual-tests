import { useMemo, useRef } from 'react';
import TestRow from '../components/TestRow';
import ConditionTiles from '../components/Tiles';
import { representativeFinding, testById } from '../data';
import { clearRecent, recentIds } from '../recent';
import { searchTests } from '../search';
import { IconSearch, IconXCircle } from '../ui/icons';
import { Group, Screen } from '../ui/kit';

type Props = {
  query: string;
  onQuery: (q: string) => void;
  noted: Set<string>;
  hidden: boolean;
  recentVersion: number;
  onClearRecent: () => void;
};

export default function SearchPage({ query, onQuery, noted, hidden, recentVersion, onClearRecent }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const q = query.trim();
  const results = useMemo(() => searchTests(q), [q]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const recent = useMemo(() => recentIds().map((id) => testById.get(id)).filter((t) => !!t), [recentVersion, hidden]);

  return (
    <Screen title="検索" hidden={hidden}>
      <div className="searchfield">
        <IconSearch size={17} />
        <input
          ref={input}
          type="search"
          inputMode="search"
          enterKeyHint="search"
          placeholder="検査名、英名、病態名、別名"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          aria-label="検索"
        />
        {query && (
          <button
            className="searchfield-clear"
            aria-label="検索語を消す"
            onClick={() => {
              onQuery('');
              input.current?.focus();
            }}
          >
            <IconXCircle />
          </button>
        )}
      </div>

      {q ? (
        <Group header={`「${q}」の検査 ${results.length}件`}>
          {results.length === 0 && <div className="row empty">見つかりませんでした</div>}
          {results.map((test) => (
            <TestRow
              key={test.id}
              test={test}
              finding={representativeFinding(test, null)}
              showRegion
              hasNote={noted.has(test.id)}
            />
          ))}
        </Group>
      ) : (
        <>
          {recent.length > 0 && (
            <Group
              header={
                <>
                  最近見た検査
                  <button
                    className="header-action"
                    onClick={() => {
                      clearRecent();
                      onClearRecent();
                    }}
                  >
                    消去
                  </button>
                </>
              }
            >
              {recent.map((test) => (
                <TestRow key={test.id} test={test} finding={representativeFinding(test, null)} hasNote={noted.has(test.id)} />
              ))}
            </Group>
          )}
          <h2 className="section-title">病態から探す</h2>
          <ConditionTiles />
        </>
      )}
    </Screen>
  );
}
