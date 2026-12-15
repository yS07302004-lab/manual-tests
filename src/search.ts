import Fuse from 'fuse.js';
import { allTests, conditionByName, groupById } from './data';
import type { Test } from './types';

/**
 * 検索用に文字をそろえる：全角半角（NFKC）、大文字小文字、ひらがな→カタカナ、
 * 空白・中黒・ハイフン・長音を無視。「にあー」「ニア」「neer」のどれでも引けるようにする
 */
export function normalize(s: string): string {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60))
    .replace(/[\s・･\-‐ー－_()（）]/g, '');
}

type Doc = { test: Test; name: string; nameEn: string; conditions: string; aliases: string };

const docs: Doc[] = allTests.map((test) => {
  const conds = [...new Set(test.findings.map((f) => f.condition))];
  const aliases = conds.flatMap((name) => {
    const c = conditionByName.get(name);
    const g = c?.group ? groupById.get(c.group) : undefined;
    return [...(c?.aliases ?? []), ...(g ? [g.name, ...g.aliases] : [])];
  });
  return {
    test,
    name: normalize(test.name_ja),
    nameEn: normalize(test.name_en),
    conditions: normalize(conds.join('|')),
    aliases: normalize(aliases.join('|')),
  };
});

const fuse = new Fuse(docs, {
  keys: [
    { name: 'name', weight: 3 },
    { name: 'nameEn', weight: 2 },
    { name: 'conditions', weight: 1.5 },
    { name: 'aliases', weight: 1 },
  ],
  threshold: 0.3,
  ignoreLocation: true,
});

/**
 * 部分一致を優先（名前 → 病態 → 別名の順）。部分一致が1件もないときだけ Fuse のあいまい一致を使う
 * （「slap」で subscapularis が出るような、関係のない候補が混ざらないように）
 */
export function searchTests(query: string): Test[] {
  const q = normalize(query);
  if (!q) return [];
  const exact = (pick: (d: Doc) => string) => docs.filter((d) => pick(d).includes(q)).map((d) => d.test);
  const hits = [
    ...exact((d) => d.name + '|' + d.nameEn),
    ...exact((d) => d.conditions),
    ...exact((d) => d.aliases),
  ];
  if (hits.length > 0) return [...new Set(hits)];
  return fuse.search(q).map((r) => r.item.test);
}
