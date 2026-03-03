import { useState, useEffect, useCallback } from 'react';
import { Task, ViewType, FilterType, Category, SortType } from './types';
import { loadTheme, saveTheme } from './utils';
import { useTasks } from './hooks/useTasks';
import { useToast } from './hooks/useToast';
import { Sidebar } from './components/Sidebar';
import { TaskForm } from './components/TaskForm';
import { TaskCard } from './components/TaskCard';
import { CalendarView } from './components/CalendarView';
import { ToastContainer } from './components/ToastContainer';
import { ConfirmDialog } from './components/ConfirmDialog';

const FILTER_TITLES: Record<FilterType, string> = {
  all: 'Todas as Tarefas',
  today: 'Tarefas de Hoje',
  week: 'Tarefas da Semana',
  overdue: 'Tarefas Atrasadas',
  completed: 'Tarefas Concluídas',
};

export default function App() {
  // Theme
  const [theme, setTheme] = useState<'light' | 'dark'>(loadTheme);
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  // Tasks
  const {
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
    toggleSubtask,
    reorderTasks,
    getTasksForDate,
  } = useTasks();

  // Toast
  const { toasts, showToast, removeToast } = useToast();

  // UI state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [view, setView] = useState<ViewType>('list');
  const [formOpen, setFormOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Handlers
  const handleAdd = useCallback(
    (task: Omit<Task, 'id' | 'createdAt' | 'completed'>) => {
      addTask(task);
      showToast('Tarefa criada com sucesso!', 'success');
    },
    [addTask, showToast]
  );

  const handleUpdate = useCallback(
    (id: string, updates: Partial<Task>) => {
      updateTask(id, updates);
      showToast('Tarefa atualizada!', 'info');
    },
    [updateTask, showToast]
  );

  const handleToggle = useCallback(
    (id: string) => {
      toggleComplete(id);
      showToast('Status atualizado!', 'success');
    },
    [toggleComplete, showToast]
  );

  const handleDeleteConfirm = useCallback(() => {
    if (deleteId) {
      deleteTask(deleteId);
      setDeleteId(null);
      showToast('Tarefa excluída!', 'error');
    }
  }, [deleteId, deleteTask, showToast]);

  const handleEdit = useCallback((task: Task) => {
    setEditTask(task);
    setFormOpen(true);
  }, []);

  const handleFormClose = useCallback(() => {
    setFormOpen(false);
    setEditTask(null);
  }, []);

  // Drag & Drop
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const handleDragStart = useCallback((_e: React.DragEvent, taskId: string) => {
    setDraggedId(taskId);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (draggedId && draggedId !== targetId) {
      reorderTasks(draggedId, targetId);
      setSortBy('manual');
      showToast('Tarefa reordenada!', 'info');
    }
    setDraggedId(null);
  }, [draggedId, reorderTasks, setSortBy, showToast]);

  const handleDragEnd = useCallback(() => {
    setDraggedId(null);
  }, []);

  const handleDateClick = useCallback((dateStr: string) => {
    setEditTask(null);
    setFormOpen(true);
    // The form will use today's date by default; we could pre-fill
    // For now, switch to list view filtered by today if it matches
  }, []);

  const handleFilterChange = useCallback((f: FilterType) => {
    setFilter(f);
  }, [setFilter]);

  const handleCategoryChange = useCallback((c: Category | null) => {
    setCategoryFilter(c);
  }, [setCategoryFilter]);

  const pageTitle = categoryFilter
    ? `Categoria: ${categoryFilter.charAt(0).toUpperCase() + categoryFilter.slice(1)}`
    : FILTER_TITLES[filter];

  return (
    <div className="app">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        filter={filter}
        onFilterChange={handleFilterChange}
        categoryFilter={categoryFilter}
        onCategoryChange={handleCategoryChange}
        counts={counts}
      />

      <main className="main-content">
        {/* Top Bar */}
        <header className="top-bar">
          <div className="top-bar-left">
            <button className="btn-icon menu-btn" onClick={() => setSidebarOpen(true)}>
              ☰
            </button>
            <h1 className="page-title">{pageTitle}</h1>
          </div>
          <div className="top-bar-right">
            <div className="search-box">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Buscar tarefas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="view-toggle">
              <button
                className={`view-btn ${view === 'list' ? 'active' : ''}`}
                onClick={() => setView('list')}
                title="Lista"
              >
                ☰
              </button>
              <button
                className={`view-btn ${view === 'calendar' ? 'active' : ''}`}
                onClick={() => setView('calendar')}
                title="Calendário"
              >
                📅
              </button>
            </div>
            <button
              className="btn-icon theme-btn"
              onClick={() => setTheme(t => (t === 'light' ? 'dark' : 'light'))}
              title="Alternar tema"
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
          </div>
        </header>

        {/* FAB */}
        <button className="fab" onClick={() => { setEditTask(null); setFormOpen(true); }} title="Nova Tarefa">
          ＋
        </button>

        {/* Content */}
        <div className="content-area">
          {view === 'list' ? (
            <>
              <div className="task-list-header">
                <span className="task-count">{filteredTasks.length} tarefa(s)</span>
                <div className="sort-options">
                  <label>Ordenar:</label>
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortType)}>
                    <option value="date">Data</option>
                    <option value="priority">Prioridade</option>
                    <option value="title">Título</option>
                    <option value="created">Criação</option>
                    <option value="manual">Manual ↕</option>
                  </select>
                </div>
              </div>

              {filteredTasks.length > 0 ? (
                <div className="task-list">
                  {filteredTasks.map(task => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onToggle={handleToggle}
                      onEdit={handleEdit}
                      onDelete={(id) => setDeleteId(id)}
                      onToggleSubtask={toggleSubtask}
                      onDragStart={handleDragStart}
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                      onDragEnd={handleDragEnd}
                      isDragging={draggedId === task.id}
                    />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">📋</div>
                  <h3>Nenhuma tarefa encontrada</h3>
                  <p>Clique no botão <strong>＋</strong> para adicionar sua primeira tarefa!</p>
                </div>
              )}
            </>
          ) : (
            <CalendarView
              getTasksForDate={getTasksForDate}
              onDateClick={handleDateClick}
            />
          )}
        </div>
      </main>

      {/* Modals */}
      <TaskForm
        isOpen={formOpen}
        onClose={handleFormClose}
        onSave={handleAdd}
        onUpdate={handleUpdate}
        editTask={editTask}
      />

      <ConfirmDialog
        isOpen={deleteId !== null}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteId(null)}
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}
