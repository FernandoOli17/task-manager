import { useState, useEffect, FormEvent } from 'react';
import { Task, Category } from '../types';
import { todayStr } from '../utils';

interface TaskFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Omit<Task, 'id' | 'createdAt' | 'completed'>) => void;
  onUpdate: (id: string, updates: Partial<Task>) => void;
  editTask: Task | null;
}

export function TaskForm({ isOpen, onClose, onSave, onUpdate, editTask }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(todayStr());
  const [time, setTime] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('media');
  const [category, setCategory] = useState<Category>('trabalho');
  const [repeat, setRepeat] = useState<Task['repeat']>('none');

  useEffect(() => {
    if (editTask) {
      setTitle(editTask.title);
      setDescription(editTask.description);
      setDate(editTask.date);
      setTime(editTask.time);
      setPriority(editTask.priority);
      setCategory(editTask.category);
      setRepeat(editTask.repeat);
    } else {
      resetForm();
    }
  }, [editTask, isOpen]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setDate(todayStr());
    setTime('');
    setPriority('media');
    setCategory('trabalho');
    setRepeat('none');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !date) return;

    if (editTask) {
      onUpdate(editTask.id, { title, description, date, time, priority, category, repeat });
    } else {
      onSave({ title, description, date, time, priority, category, repeat });
    }
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{editTask ? '✏️ Editar Tarefa' : '➕ Nova Tarefa'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form className="task-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="taskTitle">📝 Título *</label>
            <input
              id="taskTitle"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Reunião com equipe"
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="taskDesc">📄 Descrição</label>
            <textarea
              id="taskDesc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descreva os detalhes da tarefa..."
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="taskDate">📅 Data *</label>
              <input
                id="taskDate"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="taskTime">🕐 Horário</label>
              <input
                id="taskTime"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="taskPriority">🚩 Prioridade</label>
              <select
                id="taskPriority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Task['priority'])}
              >
                <option value="baixa">🟢 Baixa</option>
                <option value="media">🟡 Média</option>
                <option value="alta">🔴 Alta</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="taskCategory">🏷️ Categoria</label>
              <select
                id="taskCategory"
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
              >
                <option value="trabalho">💼 Trabalho</option>
                <option value="pessoal">🏠 Pessoal</option>
                <option value="estudos">📚 Estudos</option>
                <option value="saude">❤️ Saúde</option>
                <option value="outros">📌 Outros</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="taskRepeat">🔁 Repetir</label>
            <select
              id="taskRepeat"
              value={repeat}
              onChange={(e) => setRepeat(e.target.value as Task['repeat'])}
            >
              <option value="none">Não repetir</option>
              <option value="daily">Diariamente</option>
              <option value="weekly">Semanalmente</option>
              <option value="monthly">Mensalmente</option>
            </select>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-cancel" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary">
              {editTask ? '💾 Atualizar' : '💾 Salvar Tarefa'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
