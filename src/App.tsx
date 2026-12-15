import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Home, { type HomeState } from './components/Home';
import TestDetail from './components/TestDetail';
import { testById } from './data';
import { notedIds } from './notes';
import type { SortMode } from './types';

/** #/test/<id> なら詳細、それ以外はホーム。ブラウザ・スマホの「戻る」でそのまま戻れる */
function parseHash(): string | null {
  const m = location.hash.match(/^#\/test\/(.+)$/);
  return m ? decodeURIComponent(m[1]) : null;
}

const SORT_KEY = 'manual-tests:sort';

export default function App() {
  const [testId, setTestId] = useState<string | null>(parseHash);
  const [home, setHome] = useState<HomeState>(() => ({
    region: '肩',
    query: '',
    filterKey: '',
    sort: (localStorage.getItem(SORT_KEY) as SortMode | null) ?? 'rule_out',
  }));
  const [noted, setNoted] = useState<Set<string>>(new Set());
  // ホームから詳細を開いたか。そうなら「戻る」は履歴を戻る。URLで直接開いたときはホームへ移る
  const fromHome = useRef(false);
  const homeScroll = useRef(0);
  const current = useRef(testId);

  useEffect(() => {
    const onHash = () => {
      const next = parseHash();
      if (current.current === null && next !== null) {
        homeScroll.current = window.scrollY;
        fromHome.current = true;
      } else if (next === null) {
        fromHome.current = false;
      }
      current.current = next;
      setTestId(next);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => localStorage.setItem(SORT_KEY, home.sort), [home.sort]);

  useLayoutEffect(() => {
    if (testId === null) window.scrollTo(0, homeScroll.current);
  }, [testId]);

  // ホームに戻るたびにメモの印を読み直す
  useEffect(() => {
    if (testId === null) notedIds().then(setNoted);
  }, [testId]);

  const test = testId ? testById.get(testId) : undefined;

  return (
    <>
      {/* ホームは消さずに隠す：戻ったときに検索語・絞り込み・スクロール位置がそのまま残る */}
      <div hidden={testId !== null}>
        <Home state={home} onChange={setHome} noted={noted} />
      </div>
      {testId !== null &&
        (test ? (
          <TestDetail
            key={test.id}
            test={test}
            highlightFilterKey={home.query ? '' : home.filterKey}
            onBack={() => (fromHome.current ? history.back() : (location.hash = '#/'))}
          />
        ) : (
          <main className="page">
            <p>検査が見つかりません：{testId}</p>
            <a href="#/">ホームへ</a>
          </main>
        ))}
    </>
  );
}
