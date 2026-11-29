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

export function TabsNav<T extends string>({ tabs, active, onChange, label }: TabsNavProps<T>) {
  return (
    <div className="tabs-nav" role="tablist" aria-label={label}>
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={t.id === active}
          className={`tab-btn ${t.id === active ? 'active' : ''}`}
          onClick={() => onChange(t.id)}
        >
          {t.label}
          {t.count !== undefined && <span className="tab-count"> ({t.count})</span>}
        </button>
      ))}
    </div>
  );
}
