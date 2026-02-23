import { useState, useCallback, useMemo } from 'react';
import { Task, FilterType, SortType, Category } from '../types';
import { loadTasks, saveTasks, generateId, isToday, isThisWeek, isOverdue } from '../utils';

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [filter, setFilter] = useState<FilterType>('all');
  const [categoryFilter, setCategoryFilter] = useState<Category | null>(null);
  const [sortBy, setSortBy] = useState<SortType>('date');
  const [searchQuery, setSearchQuery] = useState('');

  const persist = useCallback((updated: Task[]) => {
    setTasks(updated);
    saveTasks(updated);
  }, []);

  const addTask = useCallback((task: Omit<Task, 'id' | 'createdAt' | 'completed'>) => {
    const newTask: Task = {
      ...task,
      id: generateId(),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    persist([...tasks, newTask]);
    return newTask;
  }, [tasks, persist]);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    persist(tasks.map(t => (t.id === id ? { ...t, ...updates } : t)));
  }, [tasks, persist]);

  const deleteTask = useCallback((id: string) => {
    persist(tasks.filter(t => t.id !== id));
  }, [tasks, persist]);

  const toggleComplete = useCallback((id: string) => {
    persist(tasks.map(t => (t.id === id ? { ...t, completed: !t.completed } : t)));
  }, [tasks, persist]);

  // ─── Derived data ──────────────────────
  const counts = useMemo(() => {
    const all = tasks.filter(t => !t.completed).length;
    const today = tasks.filter(t => !t.completed && isToday(t.date)).length;
    const week = tasks.filter(t => !t.completed && isThisWeek(t.date)).length;
    const overdue = tasks.filter(t => !t.completed && isOverdue(t.date)).length;
    const completed = tasks.filter(t => t.completed).length;
    return { all, today, week, overdue, completed, total: tasks.length };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    let result = [...tasks];

    // Category filter
    if (categoryFilter) {
      result = result.filter(t => t.category === categoryFilter);
    }

    // View filter
    switch (filter) {
      case 'today':
        result = result.filter(t => !t.completed && isToday(t.date));
        break;
      case 'week':
        result = result.filter(t => !t.completed && isThisWeek(t.date));
        break;
      case 'overdue':
        result = result.filter(t => !t.completed && isOverdue(t.date));
        break;
      case 'completed':
        result = result.filter(t => t.completed);
        break;
      default:
        // 'all' — show everything
        break;
    }

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        t =>
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
      );
    }

    // Sort
    const priorityOrder = { alta: 0, media: 1, baixa: 2 };
    result.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return a.date.localeCompare(b.date) || a.time.localeCompare(b.time);
        case 'priority':
          return priorityOrder[a.priority] - priorityOrder[b.priority];
        case 'title':
          return a.title.localeCompare(b.title, 'pt-BR');
        case 'created':
          return b.createdAt.localeCompare(a.createdAt);
        default:
          return 0;
      }
    });

    return result;
  }, [tasks, filter, categoryFilter, sortBy, searchQuery]);

  const getTasksForDate = useCallback(
    (dateStr: string) => tasks.filter(t => t.date === dateStr),
    [tasks]
  );

  return {
    tasks,
    filteredTasks,
    counts,
    filter,
    setFilter,
    categoryFilter,
    setCategoryFilter,
    sortBy,
    setSortBy,
    searchQuery,
    setSearchQuery,
    addTask,
    updateTask,
    deleteTask,
    toggleComplete,
    getTasksForDate,
  };
}
