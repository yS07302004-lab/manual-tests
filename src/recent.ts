// 最近開いた検査（検索画面に出す）。この端末の localStorage に保存
const KEY = 'manual-tests:recent';
const MAX = 8;

export function recentIds(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function addRecent(id: string) {
  const next = [id, ...recentIds().filter((x) => x !== id)].slice(0, MAX);
  localStorage.setItem(KEY, JSON.stringify(next));
}

export function clearRecent() {
  localStorage.removeItem(KEY);
}
