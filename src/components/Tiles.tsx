import { conditionTiles } from '../data';
import { href } from '../router';
import { Link } from '../ui/kit';

// Apple Music のジャンルタイルのような色。iOS のシステムカラーから
const COLORS = [
  ['#e5484d', '#b3262b'],
  ['#ff6482', '#d6345a'],
  ['#ff9f0a', '#d97706'],
  ['#30b0c7', '#1b7f93'],
  ['#5e5ce6', '#3d3ab8'],
  ['#bf5af2', '#8e2fc0'],
  ['#34c759', '#1f8f3d'],
  ['#0a84ff', '#0a5fc2'],
  ['#ac8e68', '#7f6545'],
  ['#64d2ff', '#2f9fd1'],
  ['#ff375f', '#c11d42'],
  ['#66d4cf', '#2a9f9a'],
];

/** 病態のタイル（2列）。タップでその病態の検査（除外向き／確定向き）へ */
export default function ConditionTiles() {
  const tiles = conditionTiles();
  return (
    <div className="tiles">
      {tiles.map((t, i) => {
        const [a, b] = COLORS[i % COLORS.length];
        return (
          <Link
            key={t.key}
            to={href({ name: 'condition', key: t.key })}
            className={`tile${t.filter.kind === 'group' ? ' wide' : ''}`}
          >
            <span className="tile-bg" style={{ background: `linear-gradient(135deg, ${a}, ${b})` }} />
            <span className="tile-count">{t.testCount}検査</span>
            <span className="tile-label">
              {t.sub && <small>{t.sub}</small>}
              {t.label}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
