import type { Finding } from './types';

/** 小数は2桁まで、末尾の0は消す */
export function num(x: number): string {
  return String(Number(x.toFixed(2)));
}

export function pct(x: number | null): string {
  return x === null ? '—' : `${num(x)}%`;
}

/** LR+ の表示。特異度100%で null のときは「∞（参考値）」 */
export function lrPositiveText(f: Finding): string {
  if (f.lr_positive !== null) return num(f.lr_positive);
  return f.specificity === 100 ? '∞（参考値）' : '—';
}

export function lrNegativeText(f: Finding): string {
  return f.lr_negative === null ? '—' : num(f.lr_negative);
}

/** LRの目安の段階（4が最も強い）。LR+：10以上／5〜10／2〜5／2未満、LR−：0.1以下／0.1〜0.2／0.2〜0.5／0.5超 */
export function lrPositiveTier(f: Finding): 0 | 1 | 2 | 3 | 4 {
  const v = f.lr_positive ?? (f.specificity === 100 ? Infinity : null);
  if (v === null) return 0;
  return v >= 10 ? 4 : v >= 5 ? 3 : v >= 2 ? 2 : 1;
}

export function lrNegativeTier(f: Finding): 0 | 1 | 2 | 3 | 4 {
  const v = f.lr_negative;
  if (v === null) return 0;
  return v <= 0.1 ? 4 : v <= 0.2 ? 3 : v <= 0.5 ? 2 : 1;
}
