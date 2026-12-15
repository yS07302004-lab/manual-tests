import { useEffect, useState } from 'react';

/**
 * ハッシュで画面を切り替える（GitHub Pages のサブパスでも動き、スマホの「戻る」も効く）
 *   #/                 検査（タブ）
 *   #/conditions       病態（タブ）
 *   #/search           検索（タブ）
 *   #/test/<id>        検査の詳細
 *   #/condition/<key>  病態ごとの検査（除外向き／確定向き）
 *   #/compare/<key>/<id#i,id#i,...>  比較
 */
export type Route =
  | { name: 'tests' }
  | { name: 'conditions' }
  | { name: 'search' }
  | { name: 'test'; id: string }
  | { name: 'condition'; key: string }
  | { name: 'compare'; key: string; picks: string[] };

export type TabName = 'tests' | 'conditions' | 'search';

export function parseRoute(hash: string = location.hash): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  switch (parts[0]) {
    case 'conditions':
      return { name: 'conditions' };
    case 'search':
      return { name: 'search' };
    case 'test':
      return parts[1] ? { name: 'test', id: parts[1] } : { name: 'tests' };
    case 'condition':
      return parts[1] ? { name: 'condition', key: parts[1] } : { name: 'conditions' };
    case 'compare':
      return parts[1] && parts[2]
        ? { name: 'compare', key: parts[1], picks: parts[2].split(',') }
        : { name: 'conditions' };
    default:
      return { name: 'tests' };
  }
}

export function href(route: Route): string {
  const e = encodeURIComponent;
  switch (route.name) {
    case 'tests':
      return '#/';
    case 'conditions':
      return '#/conditions';
    case 'search':
      return '#/search';
    case 'test':
      return `#/test/${e(route.id)}`;
    case 'condition':
      return `#/condition/${e(route.key)}`;
    case 'compare':
      return `#/compare/${e(route.key)}/${route.picks.map(e).join(',')}`;
  }
}

export function isTab(route: Route): route is { name: TabName } {
  return route.name === 'tests' || route.name === 'conditions' || route.name === 'search';
}

// ---- スクロール位置：進むときは先頭へ、戻る・タブ切り替えでは前の位置に戻す ----
const scrollByHash = new Map<string, number>();
let pendingForward = false;
let depth = 0; // アプリ内で「進んだ」回数。0 のときの戻るは親の画面へ

/** 画面を進める（リンクの onClick から呼ぶ。href はそのまま効かせる） */
export function markForward() {
  pendingForward = true;
}

export function push(route: Route) {
  markForward();
  location.hash = href(route);
}

export function goBack(fallback: Route) {
  if (depth > 0) history.back();
  else location.hash = href(fallback);
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseRoute());
  useEffect(() => {
    let current = location.hash || '#/';
    const onHash = () => {
      scrollByHash.set(current, window.scrollY);
      const next = location.hash || '#/';
      const forward = pendingForward;
      pendingForward = false;
      if (forward) depth += 1;
      else if (depth > 0 && !isTab(parseRoute(next))) depth -= 1;
      else if (isTab(parseRoute(next))) depth = 0;
      current = next;
      setRoute(parseRoute(next));
      const y = forward ? 0 : (scrollByHash.get(next) ?? 0);
      // 描画のあとでスクロールする
      requestAnimationFrame(() => window.scrollTo(0, y));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return route;
}
