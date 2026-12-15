import { useEffect, useMemo, useRef, useState } from 'react';
import type { Animation } from '../types';
import { IconPause, IconPlay } from '../ui/icons';
import Figure from './Figure';
import { inRange, poseAt, resolveKeyframes } from './interpolate';

/**
 * 検査のアニメ：ループ再生、図をタップで一時停止、0.5倍／1倍の切り替え
 */
export default function AnimationPlayer({ animation }: { animation: Animation }) {
  const frames = useMemo(() => resolveKeyframes(animation.keyframes), [animation]);
  const ready = animation.status === '作成済み' && frames.length > 0;
  const duration = animation.duration_ms ?? 3000;
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [playing, setPlaying] = useState(!reduced);
  const [speed, setSpeed] = useState<0.5 | 1>(1);
  const [t, setT] = useState(0);
  const tRef = useRef(0);

  useEffect(() => {
    if (!ready || !playing) return;
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = now - last;
      last = now;
      tRef.current = (tRef.current + (dt * speed) / duration) % 1;
      setT(tRef.current);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [ready, playing, speed, duration]);

  if (!ready) {
    return (
      <div className="anim anim-empty">
        <p>アニメ未作成</p>
      </div>
    );
  }

  const pose = poseAt(frames, t);
  const caption = animation.captions?.find((c) => inRange(c.t, t))?.text ?? '';
  const labels = (animation.highlight ?? []).filter((h) => inRange(h.t, t)).map((h) => h.label);

  return (
    <div className="anim">
      <button
        className="anim-stage"
        onClick={() => setPlaying((p) => !p)}
        aria-label={playing ? '一時停止' : '再生'}
      >
        <Figure pose={pose} t={t} anim={animation} />
        {!playing && (
          <span className="anim-paused glass">
            <IconPlay size={22} />
          </span>
        )}
        {labels.length > 0 && <span className="anim-label">{labels.join('・')}</span>}
      </button>
      <div className="anim-bar">
        <button className="anim-btn" onClick={() => setPlaying((p) => !p)} aria-label={playing ? '一時停止' : '再生'}>
          {playing ? <IconPause size={16} /> : <IconPlay size={16} />}
        </button>
        <div className="anim-caption">
          <span>{caption}</span>
          <div className="anim-progress">
            <span style={{ width: `${t * 100}%` }} />
          </div>
        </div>
        <button className="anim-speed" onClick={() => setSpeed((s) => (s === 1 ? 0.5 : 1))} aria-label="再生速度">
          {speed === 1 ? '1×' : '0.5×'}
        </button>
      </div>
      <div className="anim-legend">
        <span>
          <i className="lg-fix" />
          固定
        </span>
        <span>
          <i className="lg-resist" />
          抵抗
        </span>
        <span>
          <i className="lg-pull" />
          牽引
        </span>
        <span>
          <i className="lg-hl" />
          症状
        </span>
        <span>
          <i className="lg-thumb" />
          母指
        </span>
      </div>
    </div>
  );
}
