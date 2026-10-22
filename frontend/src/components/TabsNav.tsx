import React, { useLayoutEffect, useRef, useState } from 'react';

export interface TabItem<T extends string> {
  id: T;
  label: string;
  icon?: string;
  count?: number;
}

interface TabsNavProps<T extends string> {
  tabs: TabItem<T>[];
  active: T;
  onChange: (id: T) => void;
  label: string;
  variant?: 'green' | 'purple';
}

export function TabsNav<T extends string>({ tabs, active, onChange, label, variant = 'green' }: TabsNavProps<T>) {
  const navRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState({ x: 0, w: 0 });

  useLayoutEffect(() => {
    const update = () => {
      const btn = navRef.current?.querySelector<HTMLButtonElement>(`[data-tab="${active}"]`);
      if (btn) setIndicator({ x: btn.offsetLeft, w: btn.offsetWidth });
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [active, tabs]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const idx = tabs.findIndex((t) => t.id === active);
    const next = tabs[(idx + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    onChange(next.id);
    navRef.current?.querySelector<HTMLButtonElement>(`[data-tab="${next.id}"]`)?.focus();
  };

  return (
    <div
      ref={navRef}
      className={`tabs-nav${variant === 'purple' ? ' tabs-nav--purple' : ''}`}
      role="tablist"
      aria-label={label}
      onKeyDown={handleKeyDown}
    >
      <span
        className="tabs-indicator"
        aria-hidden="true"
        style={{ '--x': `${indicator.x}px`, '--w': `${indicator.w}px` } as React.CSSProperties}
      />
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          data-tab={t.id}
          aria-selected={t.id === active}
          tabIndex={t.id === active ? 0 : -1}
          className={`tab-btn${t.id === active ? ' active' : ''}`}
          onClick={() => onChange(t.id)}
        >
          {t.icon && <span aria-hidden="true">{t.icon}</span>}
          {t.label}
          {t.count !== undefined && <span className="tab-count">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}
