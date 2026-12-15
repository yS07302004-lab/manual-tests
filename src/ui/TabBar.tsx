import { useEffect, useState } from 'react';
import { href, type Route } from '../router';
import { IconGrid, IconList, IconSearch } from './icons';

const TABS = [
  { name: 'tests', label: '検査', Icon: IconList, route: { name: 'tests' } as Route },
  { name: 'conditions', label: '病態', Icon: IconGrid, route: { name: 'conditions' } as Route },
] as const;

/** 今いる画面がどのタブに属するか */
function tabOf(route: Route): 'tests' | 'conditions' | 'search' {
  if (route.name === 'condition' || route.name === 'compare' || route.name === 'conditions') return 'conditions';
  if (route.name === 'search') return 'search';
  return 'tests';
}

/**
 * iOS 26 風の浮かぶタブバー（すりガラス）。下へスクロールすると小さくなり、上へ戻すと元に戻る
 */
export default function TabBar({ route }: { route: Route }) {
  const current = tabOf(route);
  const [mini, setMini] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      setMini(y > last && y > 80);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMini(false), [route]);

  const onTab = (to: Route) => (e: React.MouseEvent) => {
    // 今いるタブをもう一度押したら先頭へ
    if (location.hash === href(to) || (location.hash === '' && to.name === 'tests')) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <nav className={`tabbar${mini ? ' mini' : ''}`} aria-label="タブ">
      <div className="tabbar-pill glass">
        {TABS.map(({ name, label, Icon, route: to }) => (
          <a
            key={name}
            href={href(to)}
            onClick={onTab(to)}
            className={`tab${current === name ? ' on' : ''}`}
            aria-current={current === name ? 'page' : undefined}
          >
            <Icon size={22} />
            <span>{label}</span>
          </a>
        ))}
      </div>
      <a
        href={href({ name: 'search' })}
        onClick={onTab({ name: 'search' })}
        className={`tabbar-search glass${current === 'search' ? ' on' : ''}`}
        aria-label="検索"
        aria-current={current === 'search' ? 'page' : undefined}
      >
        <IconSearch size={22} />
      </a>
    </nav>
  );
}
