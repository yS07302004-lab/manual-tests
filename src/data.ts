import type {
  Condition,
  ConditionFilter,
  ConditionGroup,
  ConditionsFile,
  Finding,
  RegionFile,
  SortMode,
  Test,
} from './types';
import conditionsJson from '../data/conditions.json';

/** 部位タブの並び。データのない部位はグレー表示 */
export const REGIONS = ['肩', '肘', '手', '頸部', '腰部', '股', '膝', '足'] as const;

// data/ にある部位JSON（tests を持つもの）をすべて読む。部位の追加はファイルを1つ足すだけ
const modules = import.meta.glob<RegionFile>('../data/*.json', { eager: true, import: 'default' });
export const regionFiles: RegionFile[] = Object.entries(modules)
  .filter(([path, m]) => !path.endsWith('/conditions.json') && Array.isArray(m.tests))
  .map(([, m]) => m);

export const allTests: Test[] = regionFiles.flatMap((r) => r.tests);
export const testById = new Map(allTests.map((t) => [t.id, t]));
export const regionsWithData = new Set(allTests.map((t) => t.region));
export const dataVersion = regionFiles.map((r) => `${r.region} ${r.version}`).join(' / ');

export const conditions = conditionsJson as ConditionsFile;
export const conditionByName = new Map<string, Condition>(conditions.conditions.map((c) => [c.name, c]));
export const groupById = new Map<string, ConditionGroup>(conditions.groups.map((g) => [g.id, g]));

export function matchesFilter(conditionName: string, filter: ConditionFilter): boolean {
  if (filter.kind === 'condition') return conditionName === filter.name;
  return conditionByName.get(conditionName)?.group === filter.id;
}

export function filterLabel(filter: ConditionFilter): string {
  return filter.kind === 'condition' ? filter.name : `${groupById.get(filter.id)?.name ?? filter.id}（すべて）`;
}

export const LEVEL_RANK: Record<Finding['evidence_level'], number> = {
  メタ分析: 0,
  SR: 1,
  単一研究: 2,
  二次情報: 3,
};

/**
 * 一覧で使う代表の数値。
 * 病態を選んでいるときはその病態の数値、選んでいないときは検査の中でいちばんエビデンスレベルの高い数値。
 * 同じレベルが複数あれば精査済みを優先し、それでも同じならデータの順。
 */
export function representativeFinding(test: Test, filter: ConditionFilter | null): Finding | null {
  const candidates = filter ? test.findings.filter((f) => matchesFilter(f.condition, filter)) : test.findings;
  if (candidates.length === 0) return null;
  return [...candidates].sort(
    (a, b) => LEVEL_RANK[a.evidence_level] - LEVEL_RANK[b.evidence_level] || Number(b.verified) - Number(a.verified),
  )[0];
}

/** LR+ の並べ替え用の値。特異度100%で null のものは ∞、数値がないものは最下位 */
function lrPositiveKey(f: Finding): number {
  if (f.lr_positive !== null) return f.lr_positive;
  return f.specificity === 100 ? Infinity : -Infinity;
}

const desc = (a: number | null, b: number | null) => (b ?? -Infinity) - (a ?? -Infinity);
const asc = (a: number | null, b: number | null) => (a ?? Infinity) - (b ?? Infinity);
const cmp = (x: number) => (Number.isNaN(x) ? 0 : x); // ∞ - ∞ 対策

export function compareFindings(a: Finding, b: Finding, mode: SortMode): number {
  switch (mode) {
    case 'rule_out': // 感度の高い順、同じならLR−の低い順
      return cmp(desc(a.sensitivity, b.sensitivity)) || cmp(asc(a.lr_negative, b.lr_negative));
    case 'rule_in': // 特異度の高い順、同じならLR+の高い順
      return cmp(desc(a.specificity, b.specificity)) || cmp(lrPositiveKey(b) - lrPositiveKey(a));
    case 'lr_positive': // LR+の高い順、同じなら特異度の高い順
      return cmp(lrPositiveKey(b) - lrPositiveKey(a)) || cmp(desc(a.specificity, b.specificity));
  }
}

export type ListItem = { test: Test; finding: Finding | null };

export function buildList(tests: Test[], filter: ConditionFilter | null, mode: SortMode): ListItem[] {
  const items = tests
    .map((test) => ({ test, finding: representativeFinding(test, filter) }))
    .filter((it) => !filter || it.finding !== null);
  // Array.prototype.sort は安定ソートなので、同点はデータの順のまま
  return items.sort((a, b) => {
    if (!a.finding || !b.finding) return a.finding ? -1 : b.finding ? 1 : 0;
    return compareFindings(a.finding, b.finding, mode);
  });
}

/** 部位の中に出てくる病態（絞り込みの選択肢）。グループ → その中の病態 → グループのない病態の順 */
export type FilterOption = { filter: ConditionFilter; label: string; count: number; indent: boolean };

export function filterOptions(tests: Test[]): FilterOption[] {
  const count = (filter: ConditionFilter) =>
    tests.filter((t) => t.findings.some((f) => matchesFilter(f.condition, filter))).length;
  const present = new Set(tests.flatMap((t) => t.findings.map((f) => f.condition)));
  const opts: FilterOption[] = [];
  for (const g of conditions.groups) {
    const members = conditions.conditions.filter((c) => c.group === g.id && present.has(c.name));
    if (members.length === 0) continue;
    const gf: ConditionFilter = { kind: 'group', id: g.id };
    opts.push({ filter: gf, label: filterLabel(gf), count: count(gf), indent: false });
    for (const c of members) {
      const cf: ConditionFilter = { kind: 'condition', name: c.name };
      opts.push({ filter: cf, label: c.name, count: count(cf), indent: true });
    }
  }
  for (const c of conditions.conditions) {
    if (c.group !== null || !present.has(c.name)) continue;
    const cf: ConditionFilter = { kind: 'condition', name: c.name };
    opts.push({ filter: cf, label: c.name, count: count(cf), indent: false });
  }
  return opts;
}

export function filterKey(filter: ConditionFilter | null): string {
  if (!filter) return '';
  return filter.kind === 'group' ? `g:${filter.id}` : `c:${filter.name}`;
}

export function parseFilterKey(key: string): ConditionFilter | null {
  if (key.startsWith('g:')) return { kind: 'group', id: key.slice(2) };
  if (key.startsWith('c:')) return { kind: 'condition', name: key.slice(2) };
  return null;
}

// ---- 病態から探す ----

/** 病態ページに並べる1件（検査×病態×研究） */
export type ConditionEntry = { test: Test; finding: Finding; index: number; pick: string };

export function entriesFor(filter: ConditionFilter): ConditionEntry[] {
  return allTests.flatMap((test) =>
    test.findings.flatMap((finding, index) =>
      matchesFilter(finding.condition, filter) ? [{ test, finding, index, pick: `${test.id}#${index}` }] : [],
    ),
  );
}

export function entryByPick(pick: string): ConditionEntry | null {
  const [id, i] = pick.split('#');
  const test = testById.get(id);
  const finding = test?.findings[Number(i)];
  return test && finding ? { test, finding, index: Number(i), pick } : null;
}

/**
 * 除外向き／確定向きの振り分け：感度 ≥ 特異度なら除外向き、それ以外は確定向き。
 * 並びは一覧の「除外したい」「確定したい」と同じ。
 */
export function splitRuleOutIn(entries: ConditionEntry[]) {
  const ruleOut = entries.filter((e) => (e.finding.sensitivity ?? -1) >= (e.finding.specificity ?? -1));
  const ruleIn = entries.filter((e) => !ruleOut.includes(e));
  ruleOut.sort((a, b) => compareFindings(a.finding, b.finding, 'rule_out'));
  ruleIn.sort((a, b) => compareFindings(a.finding, b.finding, 'rule_in'));
  return { ruleOut, ruleIn };
}

/** LR+ が2未満かつ LR− が0.5超：どちらの向きにも判断を動かしにくい */
export function isWeak(f: Finding): boolean {
  const lp = f.lr_positive ?? (f.specificity === 100 ? Infinity : 0);
  const ln = f.lr_negative ?? 1;
  return lp < 2 && ln > 0.5;
}

/** 病態のタイル（グループ → グループのない病態 → グループの中の病態）。データに出てくるものだけ */
export type ConditionTile = { key: string; filter: ConditionFilter; label: string; sub: string; testCount: number };

export function conditionTiles(): ConditionTile[] {
  const present = new Set(allTests.flatMap((t) => t.findings.map((f) => f.condition)));
  const tiles: ConditionTile[] = [];
  const add = (filter: ConditionFilter, label: string, sub: string) => {
    const testCount = new Set(entriesFor(filter).map((e) => e.test.id)).size;
    if (testCount > 0) tiles.push({ key: filterKey(filter), filter, label, sub, testCount });
  };
  for (const g of conditions.groups) add({ kind: 'group', id: g.id }, g.name, 'まとめて');
  for (const c of conditions.conditions) {
    if (!present.has(c.name)) continue;
    const g = c.group ? groupById.get(c.group) : undefined;
    add({ kind: 'condition', name: c.name }, c.name, g ? g.name : '');
  }
  return tiles;
}

export function conditionTitle(filter: ConditionFilter): string {
  return filter.kind === 'condition' ? filter.name : (groupById.get(filter.id)?.name ?? filter.id);
}
