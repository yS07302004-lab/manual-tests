import { useEffect, useRef, useState } from 'react';
import { loadNote, saveNote } from '../notes';

type Status = 'loading' | 'idle' | 'dirty' | 'saved' | 'error';

/** 入力が止まって0.6秒後、または画面を離れるときに自動保存 */
export default function NoteEditor({ testId }: { testId: string }) {
  const [text, setText] = useState('');
  const [status, setStatus] = useState<Status>('loading');
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const latest = useRef({ text: '', dirty: false });

  useEffect(() => {
    let alive = true;
    loadNote(testId)
      .then((n) => {
        if (!alive) return;
        setText(n?.text ?? '');
        latest.current = { text: n?.text ?? '', dirty: false };
        setUpdatedAt(n?.updatedAt ?? null);
        setStatus('idle');
      })
      .catch(() => alive && setStatus('error'));
    return () => {
      alive = false;
    };
  }, [testId]);

  const flush = async () => {
    if (!latest.current.dirty) return;
    latest.current.dirty = false;
    try {
      await saveNote(testId, latest.current.text);
      setUpdatedAt(new Date().toISOString());
      setStatus('saved');
    } catch {
      setStatus('error');
    }
  };

  useEffect(() => {
    if (status !== 'dirty') return;
    const t = setTimeout(flush, 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, status]);

  // 戻る・アプリを閉じる直前にも保存する
  useEffect(() => {
    const onHide = () => document.visibilityState === 'hidden' && flush();
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      flush();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const label =
    status === 'loading'
      ? '読み込み中…'
      : status === 'dirty'
        ? '入力中…'
        : status === 'error'
          ? '保存できませんでした'
          : updatedAt
            ? `保存済み（${new Date(updatedAt).toLocaleString('ja-JP', { dateStyle: 'short', timeStyle: 'short' })}）`
            : '入力すると自動で保存されます';

  return (
    <div className="note-editor">
      <textarea
        value={text}
        disabled={status === 'loading'}
        placeholder="気づいたこと・やり方のコツなど"
        rows={5}
        onChange={(e) => {
          setText(e.target.value);
          latest.current = { text: e.target.value, dirty: true };
          setStatus('dirty');
        }}
        onBlur={flush}
      />
      <p className={`note-status ${status}`}>{label}</p>
    </div>
  );
}
