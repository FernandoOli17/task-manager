export interface Subtask {
  id: string;
  text: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  date: string;       // ISO date string YYYY-MM-DD
  time: string;       // HH:mm or empty
  priority: 'baixa' | 'media' | 'alta';
  category: Category;
  completed: boolean;
  repeat: 'none' | 'daily' | 'weekly' | 'monthly';
  createdAt: string;  // ISO date-time
  subtasks: Subtask[];
  tags: string[];
}

export type Category = 'trabalho' | 'pessoal' | 'estudos' | 'saude' | 'outros';

export type FilterType = 'all' | 'today' | 'week' | 'overdue' | 'completed';

export type SortType = 'date' | 'priority' | 'title' | 'created' | 'manual';

export type ViewType = 'list' | 'calendar';

export const CATEGORY_CONFIG: Record<Category, { label: string; emoji: string; color: string }> = {
  trabalho: { label: 'Trabalho', emoji: '💼', color: '#3b82f6' },
  pessoal:  { label: 'Pessoal',  emoji: '🏠', color: '#10b981' },
  estudos:  { label: 'Estudos',  emoji: '📚', color: '#f59e0b' },
  saude:    { label: 'Saúde',    emoji: '❤️', color: '#ef4444' },
  outros:   { label: 'Outros',   emoji: '📌', color: '#8b5cf6' },
};

export const PRIORITY_CONFIG: Record<Task['priority'], { label: string; emoji: string; color: string }> = {
  baixa: { label: 'Baixa', emoji: '🟢', color: '#10b981' },
  media:  { label: 'Média', emoji: '🟡', color: '#f59e0b' },
  alta:   { label: 'Alta',  emoji: '🔴', color: '#ef4444' },
};

export const TAG_COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6',
  '#ec4899', '#06b6d4', '#f97316', '#14b8a6', '#6366f1',
];

export function getTagColor(tag: string): string {
  let hash = 0;
  for (let i = 0; i < tag.length; i++) {
    hash = tag.charCodeAt(i) + ((hash << 5) - hash);
  }
  return TAG_COLORS[Math.abs(hash) % TAG_COLORS.length];
}
