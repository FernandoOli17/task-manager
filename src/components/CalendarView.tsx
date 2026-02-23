import { useState } from 'react';
import { Task, PRIORITY_CONFIG } from '../types';
import { getMonthName, getDaysInMonth, getFirstDayOfMonth, todayStr } from '../utils';

interface CalendarViewProps {
  getTasksForDate: (dateStr: string) => Task[];
  onDateClick: (dateStr: string) => void;
}

export function CalendarView({ getTasksForDate, onDateClick }: CalendarViewProps) {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const today = todayStr();

  const goToday = () => {
    setYear(now.getFullYear());
    setMonth(now.getMonth());
  };

  const prev = () => {
    if (month === 0) {
      setMonth(11);
      setYear(y => y - 1);
    } else {
      setMonth(m => m - 1);
    }
  };

  const next = () => {
    if (month === 11) {
      setMonth(0);
      setYear(y => y + 1);
    } else {
      setMonth(m => m + 1);
    }
  };

  const days: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) days.push(null);
  for (let d = 1; d <= daysInMonth; d++) days.push(d);

  return (
    <div className="calendar-container">
      <div className="calendar-header">
        <button className="btn-icon" onClick={prev}>◀</button>
        <h2 className="calendar-title">{getMonthName(year, month)}</h2>
        <button className="btn-icon" onClick={next}>▶</button>
        <button className="btn btn-small" onClick={goToday}>Hoje</button>
      </div>

      <div className="calendar-grid">
        <div className="calendar-weekdays">
          {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => (
            <span key={d}>{d}</span>
          ))}
        </div>

        <div className="calendar-days">
          {days.map((day, i) => {
            if (day === null) return <div key={`empty-${i}`} className="calendar-day empty" />;

            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayTasks = getTasksForDate(dateStr);
            const isToday = dateStr === today;
            const hasTasks = dayTasks.length > 0;

            return (
              <div
                key={dateStr}
                className={`calendar-day ${isToday ? 'today' : ''} ${hasTasks ? 'has-tasks' : ''}`}
                onClick={() => onDateClick(dateStr)}
              >
                <span className="day-number">{day}</span>
                {hasTasks && (
                  <div className="day-tasks">
                    {dayTasks.slice(0, 3).map(t => (
                      <div
                        key={t.id}
                        className={`day-task-dot ${t.completed ? 'done' : ''}`}
                        style={{ background: PRIORITY_CONFIG[t.priority].color }}
                        title={t.title}
                      />
                    ))}
                    {dayTasks.length > 3 && (
                      <span className="day-tasks-more">+{dayTasks.length - 3}</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
