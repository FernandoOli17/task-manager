import { Task, CATEGORY_CONFIG, PRIORITY_CONFIG } from '../types';
import { formatDate, isToday, isOverdue } from '../utils';

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

export function TaskCard({ task, onToggle, onEdit, onDelete }: TaskCardProps) {
  const catCfg = CATEGORY_CONFIG[task.category];
  const priCfg = PRIORITY_CONFIG[task.priority];
  const overdue = !task.completed && isOverdue(task.date);
  const today = isToday(task.date);

  return (
    <div
      className={`task-card ${task.completed ? 'completed' : ''} ${overdue ? 'overdue' : ''} ${
        today && !task.completed ? 'today' : ''
      }`}
    >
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
