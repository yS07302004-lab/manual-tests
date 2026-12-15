// 自分の臨床メモは IndexedDB に保存する（同梱データの my_notes は使わない）
import { createStore, get, set, del, keys } from 'idb-keyval';

const store = createStore('manual-tests', 'notes');

export type SavedNote = { text: string; updatedAt: string };

export async function loadNote(testId: string): Promise<SavedNote | undefined> {
  return get<SavedNote>(testId, store);
}

export async function saveNote(testId: string, text: string): Promise<void> {
  if (text.trim() === '') return del(testId, store);
  await set(testId, { text, updatedAt: new Date().toISOString() } satisfies SavedNote, store);
}

/** メモがある検査のID（一覧に印を付けるため） */
export async function notedIds(): Promise<Set<string>> {
  return new Set((await keys(store)).map(String));
}
