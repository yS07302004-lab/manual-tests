import { useEffect, useState } from 'react';
import { testById } from './data';
import { notedIds } from './notes';
import ComparePage from './pages/ComparePage';
import ConditionPage from './pages/ConditionPage';
import ConditionsPage from './pages/ConditionsPage';
import SearchPage from './pages/SearchPage';
import TestPage from './pages/TestPage';
import TestsPage, { type TestsState } from './pages/TestsPage';
import { isTab, useRoute, type Route } from './router';
import type { SortMode } from './types';
import TabBar from './ui/TabBar';
import { Screen } from './ui/kit';

const SORT_KEY = 'manual-tests:sort';

export default function App() {
  const route = useRoute();
  const [tests, setTests] = useState<TestsState>(() => ({
    region: '肩',
    filterKey: '',
    sort: (localStorage.getItem(SORT_KEY) as SortMode | null) ?? 'rule_out',
  }));
  const [query, setQuery] = useState('');
  const [noted, setNoted] = useState<Set<string>>(new Set());
  const [recentVersion, setRecentVersion] = useState(0);
  // 詳細から戻る先（どのタブから開いたか）
  const [lastTab, setLastTab] = useState<Route>({ name: 'tests' });

  useEffect(() => localStorage.setItem(SORT_KEY, tests.sort), [tests.sort]);
  useEffect(() => {
    if (isTab(route)) {
      setLastTab(route);
      notedIds().then(setNoted);
      setRecentVersion((v) => v + 1);
    }
    if (route.name === 'condition') setLastTab({ name: 'conditions' });
  }, [route]);

  const pushed = !isTab(route);

  return (
    <>
      {/* タブの画面は消さずに隠す：戻ったときに入力や選択がそのまま残る */}
      <TestsPage state={tests} onChange={setTests} noted={noted} hidden={route.name !== 'tests'} />
      <ConditionsPage hidden={route.name !== 'conditions'} />
      <SearchPage
        query={query}
        onQuery={setQuery}
        noted={noted}
        hidden={route.name !== 'search'}
        recentVersion={recentVersion}
        onClearRecent={() => setRecentVersion((v) => v + 1)}
      />

      {pushed && <Pushed route={route} lastTab={lastTab} filterKey={tests.filterKey} />}

      <TabBar route={route} />
    </>
  );
}

function Pushed({ route, lastTab, filterKey }: { route: Route; lastTab: Route; filterKey: string }) {
  if (route.name === 'test') {
    const test = testById.get(route.id);
    const label = lastTab.name === 'search' ? '検索' : lastTab.name === 'conditions' ? '病態' : '検査';
    if (!test)
      return (
        <Screen title="見つかりません" back={{ label, fallback: lastTab }}>
          <p className="explain">検査「{route.id}」はありません。</p>
        </Screen>
      );
    return (
      <TestPage
        key={test.id}
        test={test}
        highlightFilterKey={lastTab.name === 'tests' ? filterKey : ''}
        back={{ label, fallback: lastTab }}
      />
    );
  }
  if (route.name === 'condition') return <ConditionPage key={route.key} conditionKey={route.key} />;
  if (route.name === 'compare') return <ComparePage conditionKey={route.key} picks={route.picks} />;
  return null;
}
