// SF Symbols に近い形の簡単なアイコン（線の太さ・角の丸みをそろえる）
type P = { size?: number };

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
});

export const IconList = ({ size = 24 }: P) => (
  <svg {...base(size)}>
    <circle cx="4.5" cy="6" r="1.3" fill="currentColor" stroke="none" />
    <circle cx="4.5" cy="12" r="1.3" fill="currentColor" stroke="none" />
    <circle cx="4.5" cy="18" r="1.3" fill="currentColor" stroke="none" />
    <path d="M9 6h11M9 12h11M9 18h11" />
  </svg>
);

export const IconGrid = ({ size = 24 }: P) => (
  <svg {...base(size)}>
    <rect x="3.5" y="3.5" width="7" height="7" rx="2" fill="currentColor" stroke="none" />
    <rect x="13.5" y="3.5" width="7" height="7" rx="2" fill="currentColor" stroke="none" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="2" fill="currentColor" stroke="none" />
    <rect x="13.5" y="13.5" width="7" height="7" rx="2" fill="currentColor" stroke="none" />
  </svg>
);

export const IconSearch = ({ size = 24 }: P) => (
  <svg {...base(size)} strokeWidth={2.2}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="M15.5 15.5 20 20" />
  </svg>
);

export const IconChevronLeft = ({ size = 22 }: P) => (
  <svg {...base(size)} strokeWidth={2.6}>
    <path d="M15 4 7 12l8 8" />
  </svg>
);

export const IconChevronRight = ({ size = 14 }: P) => (
  <svg {...base(size)} strokeWidth={2.6}>
    <path d="M9 4l8 8-8 8" />
  </svg>
);

export const IconChevronDown = ({ size = 12 }: P) => (
  <svg {...base(size)} strokeWidth={3}>
    <path d="M5 9l7 7 7-7" />
  </svg>
);

export const IconXCircle = ({ size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
    <circle cx="12" cy="12" r="10" fill="currentColor" />
    <path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="var(--bg-elevated)" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const IconCheck = ({ size = 14 }: P) => (
  <svg {...base(size)} strokeWidth={3.2}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const IconPlay = ({ size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
    <path d="M7 4.5v15a1 1 0 0 0 1.5.9l12-7.5a1 1 0 0 0 0-1.8l-12-7.5A1 1 0 0 0 7 4.5z" fill="currentColor" />
  </svg>
);

export const IconPause = ({ size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
    <rect x="5.5" y="4" width="4.5" height="16" rx="1.2" fill="currentColor" />
    <rect x="14" y="4" width="4.5" height="16" rx="1.2" fill="currentColor" />
  </svg>
);
