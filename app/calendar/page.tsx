'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  ChevronLeft, ChevronRight, Plus, X, CheckCircle2, Trash2, Calendar,
} from 'lucide-react';
import { eventsStorage } from '@/lib/storage';
import { ScheduleEvent, Office, OFFICES } from '@/lib/types';

const DAYS = ['日', '月', '火', '水', '木', '金', '土'];
const CATEGORIES = [
  { value: 'general',  label: '一般',   color: '#6b7280' },
  { value: 'hospital', label: '病院',   color: '#ef4444' },
  { value: 'meeting',  label: '会議',   color: '#f59e0b' },
  { value: 'outing',   label: '外出',   color: '#10b981' },
];

function officeClass(office: string) {
  if (office === '向南台デイサービス') return 'badge-mukominami';
  if (office === 'ふたばデイサービス') return 'badge-futaba';
  return 'badge-yutori';
}

const EMPTY_FORM = {
  title: '', date: '', startTime: '', endTime: '',
  category: 'general' as ScheduleEvent['category'],
  note: '', office: '向南台デイサービス' as Office,
};

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedOffice, setSelectedOffice] = useState<Office>('向南台デイサービス');
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState<string | null>(null);
  const [detailDate, setDetailDate] = useState<string | null>(null);

  const reload = useCallback(() => {
    setEvents(eventsStorage.getByOffice(selectedOffice));
  }, [selectedOffice]);

  useEffect(() => { reload(); }, [reload]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevDays = new Date(year, month, 0).getDate();

  const cells: { date: string; day: number; isOther: boolean }[] = [];
  // Previous month padding
  for (let i = firstDay - 1; i >= 0; i--) {
    const d = new Date(year, month - 1, prevDays - i);
    cells.push({ date: d.toISOString().slice(0, 10), day: prevDays - i, isOther: true });
  }
  // Current month
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(year, month, d);
    cells.push({ date: dt.toISOString().slice(0, 10), day: d, isOther: false });
  }
  // Next month padding
  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) {
    const dt = new Date(year, month + 1, d);
    cells.push({ date: dt.toISOString().slice(0, 10), day: d, isOther: true });
  }

  const todayStr = new Date().toISOString().slice(0, 10);

  const handleCellClick = (date: string, isOther: boolean) => {
    if (isOther) return;
    setDetailDate(date === detailDate ? null : date);
  };

  const openAdd = (date: string) => {
    setForm({ ...EMPTY_FORM, date, office: selectedOffice });
    setEditId(null);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editId) {
      eventsStorage.update(editId, { ...form, office: selectedOffice });
    } else {
      eventsStorage.add({ ...form, office: selectedOffice });
    }
    reload();
    setShowForm(false);
    setEditId(null);
    setForm(EMPTY_FORM);
  };

  const handleEdit = (ev: ScheduleEvent) => {
    setForm({
      title: ev.title, date: ev.date,
      startTime: ev.startTime ?? '', endTime: ev.endTime ?? '',
      category: ev.category, note: ev.note ?? '', office: ev.office,
    });
    setEditId(ev.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('この予定を削除しますか？')) {
      eventsStorage.delete(id);
      reload();
    }
  };

  const set = (field: keyof typeof form, value: unknown) =>
    setForm(prev => ({ ...prev, [field]: value }));

  const detailEvents = detailDate ? events.filter(e => e.date === detailDate) : [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">スケジュールカレンダー</h1>
          <p className="page-subtitle">事業所別の予定を管理します</p>
        </div>
        <button className="btn btn-primary" onClick={() => {
          const d = detailDate || new Date().toISOString().slice(0, 10);
          openAdd(d);
        }}>
          <Plus size={16} /> 予定を追加
        </button>
      </div>

      {/* Office tabs */}
      <div className="tab-bar" style={{ marginBottom: 'var(--spacing-lg)' }}>
        {OFFICES.map(o => (
          <button
            key={o}
            className={`tab-btn${selectedOffice === o ? ' active' : ''}`}
            onClick={() => setSelectedOffice(o)}
          >
            {o}
          </button>
        ))}
      </div>

      {/* Calendar navigation */}
      <div className="card" style={{ marginBottom: 'var(--spacing-md)' }}>
        <div className="card-header">
          <div className="calendar-nav">
            <button className="btn-icon" onClick={() => setCurrentDate(new Date(year, month - 1, 1))}>
              <ChevronLeft size={18} />
            </button>
            <span className="calendar-month-label">{year}年 {month + 1}月</span>
            <button className="btn-icon" onClick={() => setCurrentDate(new Date(year, month + 1, 1))}>
              <ChevronRight size={18} />
            </button>
          </div>
          <button className="btn btn-sm btn-secondary" onClick={() => setCurrentDate(new Date())}>
            今月
          </button>
        </div>

        {/* Calendar grid */}
        <div className="calendar-grid">
          {DAYS.map((d, i) => (
            <div
              key={d}
              className={`calendar-day-header${i === 0 ? ' sunday' : i === 6 ? ' saturday' : ''}`}
            >
              {d}
            </div>
          ))}
          {cells.map((cell, i) => {
            const dayOfWeek = i % 7;
            const cellEvents = events.filter(e => e.date === cell.date);
            const isToday = cell.date === todayStr;
            const isSelected = cell.date === detailDate;

            return (
              <div
                key={`${cell.date}-${i}`}
                className={[
                  'calendar-cell',
                  cell.isOther ? 'other-month' : '',
                  isToday ? 'today' : '',
                  dayOfWeek === 0 ? 'sunday' : dayOfWeek === 6 ? 'saturday' : '',
                ].filter(Boolean).join(' ')}
                style={isSelected ? { background: 'var(--color-primary-light)', outline: '2px solid var(--color-primary)' } : {}}
                onClick={() => handleCellClick(cell.date, cell.isOther)}
              >
                <span className="cell-number">{cell.day}</span>
                <div className="cell-events">
                  {cellEvents.slice(0, 3).map(ev => (
                    <div key={ev.id} className={`cell-event ${ev.category}`} title={ev.title}>
                      {ev.startTime ? `${ev.startTime} ` : ''}{ev.title}
                    </div>
                  ))}
                  {cellEvents.length > 3 && (
                    <div style={{ fontSize: '11px', color: 'var(--color-text-3)', paddingLeft: '6px' }}>
                      +{cellEvents.length - 3}件
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Category legend */}
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginTop: 'var(--spacing-md)', padding: '0 var(--spacing-sm)' }}>
          {CATEGORIES.map(c => (
            <div key={c.value} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--color-text-2)' }}>
              <span style={{ width: 12, height: 12, borderRadius: 3, background: c.color, opacity: 0.7, display: 'inline-block' }} />
              {c.label}
            </div>
          ))}
        </div>
      </div>

      {/* Day detail panel */}
      {detailDate && (
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Calendar size={18} color="var(--color-primary)" />
              {detailDate} の予定
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn btn-sm btn-primary" onClick={() => openAdd(detailDate)}>
                <Plus size={14} /> 追加
              </button>
              <button className="btn-icon" onClick={() => setDetailDate(null)}><X size={16} /></button>
            </div>
          </div>
          {detailEvents.length === 0 ? (
            <div className="empty-state" style={{ padding: 'var(--spacing-lg) 0' }}>
              <p className="empty-title">この日の予定はありません</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {detailEvents.sort((a, b) => (a.startTime ?? '').localeCompare(b.startTime ?? '')).map(ev => (
                <div key={ev.id} style={{
                  display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
                  padding: '12px 16px', borderRadius: 'var(--radius-md)',
                  background: 'var(--color-surface-2)', border: '1px solid var(--color-border)',
                  gap: '12px',
                }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px', flexWrap: 'wrap' }}>
                      <span className={`cell-event ${ev.category}`}>
                        {CATEGORIES.find(c => c.value === ev.category)?.label}
                      </span>
                      <span style={{ fontWeight: 600, fontSize: '15px' }}>{ev.title}</span>
                    </div>
                    {(ev.startTime || ev.endTime) && (
                      <div style={{ fontSize: '13px', color: 'var(--color-text-3)', marginBottom: '4px' }}>
                        ⏰ {ev.startTime}{ev.endTime ? ` 〜 ${ev.endTime}` : ''}
                      </div>
                    )}
                    {ev.note && <p style={{ fontSize: '13px', color: 'var(--color-text-2)' }}>{ev.note}</p>}
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                    <button className="btn-icon" title="編集" onClick={() => handleEdit(ev)}>✏️</button>
                    <button className="btn-icon btn-danger" title="削除" onClick={() => handleDelete(ev.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                <Calendar size={20} color="var(--color-primary)" />
                {editId ? '予定を編集' : '予定を追加'}
              </h2>
              <button className="btn-icon" onClick={() => setShowForm(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">日付 <span className="required">*</span></label>
                    <input type="date" className="form-input" required value={form.date}
                      onChange={e => set('date', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">カテゴリー <span className="required">*</span></label>
                    <select className="form-select" value={form.category}
                      onChange={e => set('category', e.target.value)}>
                      {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">タイトル <span className="required">*</span></label>
                  <input type="text" className="form-input" required placeholder="例：通院（内科）、スタッフ会議"
                    value={form.title} onChange={e => set('title', e.target.value)} />
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">開始時間</label>
                    <input type="time" className="form-input" value={form.startTime}
                      onChange={e => set('startTime', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">終了時間</label>
                    <input type="time" className="form-input" value={form.endTime}
                      onChange={e => set('endTime', e.target.value)} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">メモ</label>
                  <textarea className="form-textarea" rows={3} placeholder="補足事項があれば記入してください"
                    value={form.note} onChange={e => set('note', e.target.value)} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>キャンセル</button>
                <button type="submit" className="btn btn-primary">
                  <CheckCircle2 size={16} /> {editId ? '更新する' : '追加する'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
