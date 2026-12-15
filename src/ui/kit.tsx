import { useEffect, useRef, useState, type ReactNode } from 'react';
import { goBack, markForward, type Route } from '../router';
import { IconChevronDown, IconChevronLeft, IconChevronRight } from './icons';

/**
 * iOS の大きな見出しの画面。上にスクロールすると、すりガラスのバーに小さな見出しが出る
 */
export function Screen({
  title,
  subtitle,
  back,
  trailing,
  children,
  hidden,
}: {
  title: string;
  subtitle?: string;
  back?: { label: string; fallback: Route };
  trailing?: ReactNode;
  children: ReactNode;
  hidden?: boolean;
}) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    if (hidden) return;
    const el = titleRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setCompact(!e.isIntersecting), {
      rootMargin: '-52px 0px 0px 0px',
    });
    io.observe(el);
    return () => io.disconnect();
  }, [hidden]);

  return (
    <div className="screen" hidden={hidden}>
      <header className={`navbar${compact ? ' compact' : ''}${back ? ' has-back' : ''}`}>
        {back ? (
          <button className="nav-back" onClick={() => goBack(back.fallback)}>
            <IconChevronLeft />
            <span>{back.label}</span>
          </button>
        ) : (
          <span />
        )}
        <span className="nav-title">{title}</span>
        <span className="nav-trailing">{trailing}</span>
      </header>
      <div className="large-title">
        <h1 ref={titleRef}>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <main className="content">{children}</main>
    </div>
  );
}

/** iOS のセグメンテッドコントロール */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  const i = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  return (
    <div className="segmented" role="radiogroup" aria-label={label} style={{ ['--n' as string]: options.length }}>
      <span className="segmented-thumb" style={{ transform: `translateX(${i * 100}%)` }} />
      {options.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={o.value === value}
          className={o.value === value ? 'on' : ''}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** iOS のポップアップボタン（中身はネイティブの select なので、iPhone では標準のピッカーが出る） */
export function PopupButton({
  value,
  display,
  onChange,
  children,
  label,
  active,
}: {
  value: string;
  display: string;
  onChange: (v: string) => void;
  children: ReactNode;
  label: string;
  active?: boolean;
}) {
  return (
    <label className={`popup${active ? ' active' : ''}`}>
      <span className="popup-text">{display}</span>
      <IconChevronDown />
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>
        {children}
      </select>
    </label>
  );
}

/** 角丸のグループ（inset grouped） */
export function Group({ header, footer, children }: { header?: ReactNode; footer?: ReactNode; children: ReactNode }) {
  return (
    <section className="group">
      {header && <h2 className="group-header">{header}</h2>}
      <div className="group-body">{children}</div>
      {footer && <p className="group-footer">{footer}</p>}
    </section>
  );
}

/** グループの中の行。href があればタップで進む */
export function Row({
  href,
  children,
  trailing,
  chevron = !!href,
}: {
  href?: string;
  children: ReactNode;
  trailing?: ReactNode;
  chevron?: boolean;
}) {
  const inner = (
    <>
      <div className="row-main">{children}</div>
      {trailing && <div className="row-trailing">{trailing}</div>}
      {chevron && (
        <span className="row-chevron">
          <IconChevronRight />
        </span>
      )}
    </>
  );
  return href ? (
    <a className="row" href={href} onClick={markForward}>
      {inner}
    </a>
  ) : (
    <div className="row">{inner}</div>
  );
}

/** 進むリンク（スクロールを先頭にする印を付ける） */
export function Link({ to, className, children }: { to: string; className?: string; children: ReactNode }) {
  return (
    <a href={to} className={className} onClick={markForward}>
      {children}
    </a>
  );
}
