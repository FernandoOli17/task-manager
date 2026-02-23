import { FilterType, Category, CATEGORY_CONFIG } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  filter: FilterType;
  onFilterChange: (f: FilterType) => void;
  categoryFilter: Category | null;
  onCategoryChange: (c: Category | null) => void;
  counts: {
    all: number;
    today: number;
    week: number;
    overdue: number;
    completed: number;
    total: number;
  };
}

export function Sidebar({
  isOpen,
  onClose,
  filter,
  onFilterChange,
  categoryFilter,
  onCategoryChange,
  counts,
}: SidebarProps) {
  const handleFilter = (f: FilterType) => {
    onFilterChange(f);
    onCategoryChange(null);
    onClose();
  };

  const handleCategory = (c: Category) => {
    onCategoryChange(categoryFilter === c ? null : c);
    onFilterChange('all');
    onClose();
  };

  const done = counts.completed;
  const pending = counts.total - done;

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="logo">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
              <path d="M9 16l2 2 4-4" />
            </svg>
            <span>TaskFlow</span>
          </div>
          <button className="sidebar-close" onClick={onClose} aria-label="Fechar menu">
            ✕
          </button>
        </div>

        <nav className="sidebar-nav">
          {([
            { key: 'all', icon: '📥', label: 'Todas as Tarefas', count: counts.all },
            { key: 'today', icon: '☀️', label: 'Hoje', count: counts.today },
            { key: 'week', icon: '📅', label: 'Esta Semana', count: counts.week },
            { key: 'overdue', icon: '⚠️', label: 'Atrasadas', count: counts.overdue, danger: true },
            { key: 'completed', icon: '✅', label: 'Concluídas', count: counts.completed, success: true },
          ] as const).map(item => (
            <button
              key={item.key}
              className={`nav-item ${filter === item.key && !categoryFilter ? 'active' : ''}`}
              onClick={() => handleFilter(item.key)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
              <span
                className={`badge ${
                  'danger' in item && item.danger
                    ? 'badge-danger'
                    : 'success' in item && item.success
                    ? 'badge-success'
                    : ''
                }`}
              >
                {item.count}
              </span>
            </button>
          ))}
        </nav>

        <div className="sidebar-section">
          <h3>Categorias</h3>
          {(Object.entries(CATEGORY_CONFIG) as [Category, typeof CATEGORY_CONFIG[Category]][]).map(
            ([key, cfg]) => (
              <button
                key={key}
                className={`nav-item ${categoryFilter === key ? 'active' : ''}`}
                onClick={() => handleCategory(key)}
              >
                <span className="category-dot" style={{ background: cfg.color }} />
                <span className="nav-label">{cfg.label}</span>
              </button>
            )
          )}
        </div>

        <div className="sidebar-footer">
          <div className="stats">
            <div className="stat">
              <span className="stat-number">{counts.total}</span>
              <span className="stat-label">Total</span>
            </div>
            <div className="stat">
              <span className="stat-number">{done}</span>
              <span className="stat-label">Feitas</span>
            </div>
            <div className="stat">
              <span className="stat-number">{pending}</span>
              <span className="stat-label">Pendentes</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
