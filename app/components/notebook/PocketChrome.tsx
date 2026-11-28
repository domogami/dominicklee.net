import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Crane, NavTrail } from '@domlee/ui';

/** Respond to the available window, including Duo split windows, without device sniffing. */
export function useWideWeatherLayout() {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const media = matchMedia('(min-width: 800px)');
    const update = () => setWide(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return wide;
}

export function SketchHome() {
  const [replay, setReplay] = useState(0);
  return (
    <a
      className='pocket-home'
      href='/'
      aria-label='Back to Dom’s notebook'
      title='Back to the notebook'
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') setReplay((v) => v + 1);
      }}
    >
      <Crane replayKey={replay} animate />
    </a>
  );
}

/** Measure the chrome above today's page, without locking the document. */
export function usePocketFrame() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const frame = ref.current;
    if (!frame) return;
    const measure = () => {
      const body = frame.querySelector('.pocket-body');
      if (!body) return;
      const top = Math.ceil(body.getBoundingClientRect().top + window.scrollY);
      const value = `${top}px`;
      if (frame.style.getPropertyValue('--pocket-chrome-height') !== value)
        frame.style.setProperty('--pocket-chrome-height', value);
    };
    const observer = new ResizeObserver(measure);
    const observeChrome = () => {
      observer.disconnect();
      observer.observe(frame);
      for (const child of frame.children) {
        if (child.classList.contains('pocket-body')) break;
        observer.observe(child);
      }
      measure();
    };
    observeChrome();
    const children = new MutationObserver(observeChrome);
    children.observe(frame, { childList: true });
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      children.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);
  return ref;
}

export function SettingsGlyph() {
  return (
    <svg
      viewBox='0 0 24 24'
      aria-hidden='true'
      fill='none'
      stroke='currentColor'
      strokeWidth='1.5'
      strokeLinecap='round'
    >
      <path d='M3 6q9-1 18 0M3 12h18M3 18q9 1 18 0' />
      <path d='M7 3v6M16 9v6M9 15v6' strokeWidth='3' />
    </svg>
  );
}

const symbols: Record<string, string> = {
  now: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM12 1v2m0 18v2M1 12h2m18 0h2',
  hours: 'M12 2C6 2 2 6 2 12s4 10 10 10 10-4 10-10S18 2 12 2Zm0 4v7l5 2',
  week: 'M4 5h16l1 16H3ZM7 2v6m10-6v6M4 10h16M7 14h3m4 0h3M7 18h3',
  details: 'M5 3h14l1 18H4ZM8 8h8M8 12h8M8 16h5',
  calculate:
    'M4 4h16v16H4ZM7 8h4m-2-2v4M14 8h3M7 14l4 4m-4 0 4-4M14 15h3m-3 3h3',
  convert: 'M3 7h17m-4-4 4 4-4 4M21 17H4m4-4-4 4 4 4',
  history: 'M5 5C12-1 23 4 22 13s-13 13-18 5M5 1v5H1M12 6v7l5 2',
};

export function AppTabs<T extends string>({
  tabs,
  active,
  select,
  label,
  prefix,
  vertical = false,
}: {
  tabs: { id: T; label: string; icon?: string }[];
  active: T;
  select: (tab: T) => void;
  label: string;
  prefix: string;
  vertical?: boolean;
}) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const trail = useRef<HTMLDivElement>(null);
  const [touchFocus, setTouchFocus] = useState(false);
  useEffect(() => {
    const keyboard = () => setTouchFocus(false);
    document.addEventListener('keydown', keyboard, true);
    return () => document.removeEventListener('keydown', keyboard, true);
  }, []);
  return (
    <nav
      className='pocket-nav'
      aria-label={label}
      data-touch-focus={touchFocus ? 'true' : undefined}
      onPointerDownCapture={(event) =>
        setTouchFocus(
          event.pointerType === 'touch' || event.pointerType === 'pen'
        )
      }
    >
      <div
        className='dm-nav-trail-host'
        ref={trail}
        role='tablist'
        aria-label={label}
        aria-orientation={vertical ? 'vertical' : 'horizontal'}
      >
        <NavTrail
          containerRef={trail}
          activeKey={active}
          activeSelector='[aria-selected="true"]'
          itemSelector='[role="tab"]'
          iconSelector='svg'
        />
        {tabs.map((tab, i) => (
          <button
            key={tab.id}
            type='button'
            role='tab'
            data-haptic='selection'
            ref={(el) => {
              buttons.current[i] = el;
            }}
            id={`${prefix}-tab-${tab.id}`}
            aria-selected={active === tab.id}
            aria-controls={`${prefix}-panel-${tab.id}`}
            tabIndex={active === tab.id ? 0 : -1}
            onClick={() => select(tab.id)}
            onKeyDown={(e) => {
              const step =
                e.key === (vertical ? 'ArrowDown' : 'ArrowRight')
                  ? 1
                  : e.key === (vertical ? 'ArrowUp' : 'ArrowLeft')
                    ? -1
                    : 0;
              if (!step && e.key !== 'Home' && e.key !== 'End') return;
              e.preventDefault();
              const next =
                e.key === 'Home'
                  ? 0
                  : e.key === 'End'
                    ? tabs.length - 1
                    : (i + step + tabs.length) % tabs.length;
              select(tabs[next].id);
              buttons.current[next]?.focus();
            }}
          >
            <svg
              key={`${tab.id}-${active === tab.id}`}
              viewBox='0 0 24 24'
              aria-hidden='true'
            >
              <path pathLength='1' d={symbols[tab.icon ?? tab.id]} />
            </svg>
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}

export function AppPanel({
  id,
  active,
  prefix,
  children,
  className = '',
}: {
  id: string;
  active: string;
  prefix: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={`${prefix}-panel-${id}`}
      role='tabpanel'
      aria-labelledby={`${prefix}-tab-${id}`}
      hidden={id !== active}
      className={`pocket-panel ${className}`}
      tabIndex={0}
    >
      {children}
    </section>
  );
}
