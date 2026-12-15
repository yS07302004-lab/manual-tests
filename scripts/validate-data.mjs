// data/ の JSON を確認する。問題があれば終了コード1（ビルドも止まる）。
// - findings[].condition が conditions.json に載っているか
// - 必須項目と型
// - 特異度100%なのに LR+ が入っていないか
// - lr_calculated: true の値が感度・特異度からの計算と合っているか
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
// アニメの関節名・可動域・目印はアプリと同じ定義を使う（Node 22 は .ts をそのまま読める）
import { JOINT_LIMITS, ANCHORS } from '../src/anim/kinematics.ts';

const dataDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');
const read = (f) => JSON.parse(readFileSync(join(dataDir, f), 'utf8'));

const conditions = read('conditions.json');
const groupIds = new Set(conditions.groups.map((g) => g.id));
const names = new Set();
const errors = [];
const warnings = [];

for (const c of conditions.conditions) {
  if (names.has(c.name)) errors.push(`conditions.json: 病態名が重複: ${c.name}`);
  names.add(c.name);
  if (c.group !== null && !groupIds.has(c.group)) errors.push(`conditions.json: 存在しないグループ ${c.group}（${c.name}）`);
}

const LEVELS = ['メタ分析', 'SR', '単一研究', '二次情報'];
const used = new Set();
const ids = new Set();
const regionFiles = readdirSync(dataDir).filter((f) => f.endsWith('.json') && f !== 'conditions.json');

for (const file of regionFiles) {
  const region = read(file);
  if (!Array.isArray(region.tests)) continue;
  for (const t of region.tests) {
    const at = `${file} ${t.id}`;
    if (ids.has(t.id)) errors.push(`${at}: id が重複`);
    ids.add(t.id);
    for (const k of ['id', 'region', 'name_ja', 'name_en', 'positive', 'combo', 'note', 'my_notes']) {
      if (typeof t[k] !== 'string') errors.push(`${at}: ${k} が文字列でない`);
    }
    if (!Array.isArray(t.method) || t.method.length === 0) errors.push(`${at}: method が空`);
    if (!t.animation || !Array.isArray(t.animation.keyframes)) errors.push(`${at}: animation.keyframes がない`);
    else checkAnimation(at, t.animation);
    if (!Array.isArray(t.findings) || t.findings.length === 0) errors.push(`${at}: findings が空`);
    (t.findings ?? []).forEach((f, i) => {
      const fa = `${at} findings[${i}]（${f.condition}）`;
      used.add(f.condition);
      if (!names.has(f.condition)) errors.push(`${fa}: 病態名が conditions.json にない`);
      if (!LEVELS.includes(f.evidence_level)) errors.push(`${fa}: evidence_level が不正: ${f.evidence_level}`);
      for (const k of ['sensitivity', 'specificity', 'lr_positive', 'lr_negative']) {
        if (f[k] !== null && typeof f[k] !== 'number') errors.push(`${fa}: ${k} が数値でも null でもない`);
      }
      for (const k of ['source', 'reference_standard', 'study_design', 'note']) {
        if (typeof f[k] !== 'string') errors.push(`${fa}: ${k} が文字列でない`);
      }
      if (typeof f.verified !== 'boolean' || typeof f.lr_calculated !== 'boolean') errors.push(`${fa}: verified / lr_calculated が真偽値でない`);
      if (f.specificity === 100 && f.lr_positive !== null) errors.push(`${fa}: 特異度100%なら lr_positive は null`);
      if (f.lr_calculated && f.sensitivity !== null && f.specificity !== null) {
        const se = f.sensitivity / 100, sp = f.specificity / 100;
        const lp = sp === 1 ? null : se / (1 - sp);
        const ln = sp === 0 ? null : (1 - se) / sp;
        const off = (a, b) => (a === null || b === null ? a !== b : Math.abs(a - b) > 0.02 + 0.01 * Math.abs(b));
        if (off(f.lr_positive, lp)) warnings.push(`${fa}: LR+ ${f.lr_positive} が計算値 ${lp?.toFixed(2)} と合わない`);
        if (off(f.lr_negative, ln)) warnings.push(`${fa}: LR− ${f.lr_negative} が計算値 ${ln?.toFixed(2)} と合わない`);
      }
    });
  }
}

function checkAnimation(at, a) {
  const DIRS = ['up', 'down', 'anterior', 'posterior', 'medial', 'lateral', 'proximal', 'distal', 'ir', 'er', 'pronation', 'supination'];
  if (a.status === '作成済み' && a.keyframes.length < 2) errors.push(`${at}: 作成済みなのにキーフレームが2つ未満`);
  if (a.view && !['front', 'side'].includes(a.view)) errors.push(`${at}: view が不正: ${a.view}`);
  if (a.posture && !['standing', 'sitting', 'supine'].includes(a.posture)) errors.push(`${at}: posture が不正: ${a.posture}`);
  let lastT = -1;
  for (const k of a.keyframes) {
    if (typeof k.t !== 'number' || k.t < 0 || k.t > 1) errors.push(`${at}: キーフレームの t が0〜1でない`);
    if (k.t < lastT) errors.push(`${at}: キーフレームが t の順に並んでいない`);
    lastT = k.t;
    for (const [j, v] of Object.entries(k)) {
      if (j === 't') continue;
      if (!(j in JOINT_LIMITS)) errors.push(`${at}: 知らない関節名 ${j}`);
      else if (v < JOINT_LIMITS[j][0] || v > JOINT_LIMITS[j][1]) warnings.push(`${at}: ${j}=${v} が可動域 ${JOINT_LIMITS[j]} の外（丸めて表示）`);
    }
  }
  const range = (r) => Array.isArray(r) && r.length === 2 && r[0] >= 0 && r[1] <= 1 && r[0] <= r[1];
  for (const e of a.examiner ?? []) {
    if (!range(e.t)) errors.push(`${at}: examiner の t が不正`);
    if (!['固定', '抵抗', '牽引'].includes(e.type)) errors.push(`${at}: examiner の type が不正: ${e.type}`);
    if (!ANCHORS.includes(e.at)) errors.push(`${at}: 知らない目印 ${e.at}`);
    if (e.dir && !DIRS.includes(e.dir)) errors.push(`${at}: 知らない向き ${e.dir}`);
  }
  for (const h of a.highlight ?? []) {
    if (!range(h.t)) errors.push(`${at}: highlight の t が不正`);
    if (!ANCHORS.includes(h.at)) errors.push(`${at}: 知らない目印 ${h.at}`);
  }
  for (const c of a.captions ?? []) if (!range(c.t)) errors.push(`${at}: captions の t が不正`);
}

for (const n of names) if (!used.has(n)) warnings.push(`conditions.json: どの検査にも使われていない病態: ${n}`);

warnings.forEach((w) => console.warn('注意: ' + w));
if (errors.length) {
  errors.forEach((e) => console.error('エラー: ' + e));
  process.exit(1);
}
console.log(`データOK: ${regionFiles.length}ファイル・${ids.size}検査（注意 ${warnings.length}件）`);
