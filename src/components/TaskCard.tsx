import { Task, CATEGORY_CONFIG, PRIORITY_CONFIG, getTagColor } from '../types';
import { formatDate, isToday, isOverdue } from '../utils';

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onDragStart: (e: React.DragEvent, taskId: string) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, taskId: string) => void;
  onDragEnd: () => void;
  isDragging?: boolean;
}

export function TaskCard({
  task,
  onToggle,
  onEdit,
  onDelete,
  onToggleSubtask,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  isDragging,
}: TaskCardProps) {
  const catCfg = CATEGORY_CONFIG[task.category];
  const priCfg = PRIORITY_CONFIG[task.priority];
  const overdue = !task.completed && isOverdue(task.date);
  const today = isToday(task.date);

  const completedSubs = task.subtasks.filter(s => s.completed).length;
  const totalSubs = task.subtasks.length;
  const subProgress = totalSubs > 0 ? (completedSubs / totalSubs) * 100 : 0;

  return (
    <div
      className={`task-card ${task.completed ? 'completed' : ''} ${overdue ? 'overdue' : ''} ${
        today && !task.completed ? 'today' : ''
      } ${isDragging ? 'dragging' : ''}`}
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      onDragOver={onDragOver}
      onDrop={(e) => onDrop(e, task.id)}
      onDragEnd={onDragEnd}
    >
      <div className="drag-handle" title="Arrastar para reordenar">⠿</div>

      <div className="task-card-left">
        <button
          className={`check-btn ${task.completed ? 'checked' : ''}`}
          onClick={() => onToggle(task.id)}
          aria-label={task.completed ? 'Desmarcar' : 'Marcar como concluída'}
          style={{ borderColor: task.completed ? '#10b981' : priCfg.color }}
        >
          {task.completed && (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </button>

        <div className="task-info">
          <div className="task-title-row">
            <h3 className="task-title">{task.title}</h3>
            {task.repeat !== 'none' && <span className="repeat-badge">🔁</span>}
          </div>

          {task.description && (
            <p className="task-description">{task.description}</p>
          )}

          {/* Tags */}
          {task.tags.length > 0 && (
            <div className="task-tags">
              {task.tags.map(tag => (
                <span
                  key={tag}
                  className="tag-chip"
                  style={{
                    background: getTagColor(tag) + '20',
                    color: getTagColor(tag),
                    borderColor: getTagColor(tag) + '40',
                  }}
                >
                  🏷️ {tag}
                </span>
              ))}
            </div>
          )}

          {/* Subtasks */}
          {totalSubs > 0 && (
            <div className="subtask-section">
              <div className="subtask-header">
                <div className="subtask-progress-bar">
                  <div
                    className="subtask-progress-fill"
                    style={{ width: `${subProgress}%` }}
                  />
                </div>
                <span className="subtask-count">
                  {completedSubs}/{totalSubs} subtarefas
                </span>
              </div>
              <div className="subtask-list">
                {task.subtasks.map(sub => (
                  <label key={sub.id} className="subtask-item">
                    <input
                      type="checkbox"
                      checked={sub.completed}
                      onChange={() => onToggleSubtask(task.id, sub.id)}
                    />
                    <span className={sub.completed ? 'subtask-done' : ''}>{sub.text}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="task-meta">
            <span className="task-date" title={task.date}>
              📅 {formatDate(task.date)}
              {task.time && ` às ${task.time}`}
            </span>
            <span
              className="task-category"
              style={{ background: catCfg.color + '20', color: catCfg.color }}
            >
              {catCfg.emoji} {catCfg.label}
            </span>
            <span
              className="task-priority"
              style={{ background: priCfg.color + '20', color: priCfg.color }}
            >
              {priCfg.emoji} {priCfg.label}
            </span>
            {overdue && <span className="overdue-badge">⚠️ Atrasada</span>}
          </div>
        </div>
      </div>

      <div className="task-card-actions">
        <button
          className="action-btn edit-btn"
          onClick={() => onEdit(task)}
          title="Editar"
        >
          ✏️
        </button>
        <button
          className="action-btn delete-btn"
          onClick={() => onDelete(task.id)}
          title="Excluir"
        >
          🗑️
        </button>
      </div>
    </div>
  );
}
