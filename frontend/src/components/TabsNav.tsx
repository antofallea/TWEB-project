export interface TabItem<T extends string> {
  id: T;
  label: string;
  count?: number;
}

interface TabsNavProps<T extends string> {
  tabs: TabItem<T>[];
  active: T;
  onChange: (id: T) => void;
}

export function TabsNav<T extends string>({ tabs, active, onChange }: TabsNavProps<T>) {
  return (
    <div className="tabs-nav">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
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
