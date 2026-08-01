"use client";

import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { getSchedules, saveSchedule, getOffices } from '@/lib/storage';
import { ScheduleEvent, Office } from '@/lib/types';
import Modal from '@/components/Modal';
import Badge from '@/components/Badge';

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [schedules, setSchedules] = useState<ScheduleEvent[]>([]);
  const [offices, setOffices] = useState<Office[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [officeFilter, setOfficeFilter] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');

  useEffect(() => {
    setSchedules(getSchedules());
    const fetchedOffices = getOffices();
    setOffices(fetchedOffices);
    if (fetchedOffices.length > 0) {
      setOfficeFilter(fetchedOffices[0].name);
    }
  }, []);

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const blanks = Array.from({ length: firstDay }, (_, i) => i);

  const filteredSchedules = schedules.filter(s => s.office === officeFilter);

  const handleDateClick = (day: number) => {
    const formattedDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDate(formattedDate);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newEvent: ScheduleEvent = {
      id: Date.now().toString(),
      office: officeFilter,
      date: formData.get('date') as string,
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      isHospitalVisit: formData.get('isHospitalVisit') === 'on',
    };
    saveSchedule(newEvent);
    setSchedules(getSchedules());
    setIsModalOpen(false);
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="heading-1" style={{ marginBottom: 0 }}>スケジュールカレンダー</h1>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <select 
            className="form-select"
            value={officeFilter}
            onChange={(e) => setOfficeFilter(e.target.value)}
            style={{ fontWeight: 'bold' }}
          >
            {offices.length === 0 ? (
              <option value="" disabled>設定画面で事業所を追加してください</option>
            ) : (
              offices.map(o => (
                <option key={o.id} value={o.name}>{o.name}</option>
              ))
            )}
          </select>
          <button className="btn btn-primary" onClick={() => {
            setSelectedDate(new Date().toISOString().split('T')[0]);
            setIsModalOpen(true);
          }}>
            <Plus size={20} />
            予定追加
          </button>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface-hover)' }}>
          <button className="btn btn-outline" onClick={handlePrevMonth} style={{ padding: '0.25rem' }}>
            <ChevronLeft size={24} />
          </button>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>
            {year}年 {month + 1}月
          </h2>
          <button className="btn btn-outline" onClick={handleNextMonth} style={{ padding: '0.25rem' }}>
            <ChevronRight size={24} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-surface)' }}>
          {['日', '月', '火', '水', '木', '金', '土'].map((d, i) => (
            <div key={d} style={{ padding: '0.75rem', textAlign: 'center', fontWeight: 'bold', color: i === 0 ? 'var(--color-danger)' : i === 6 ? 'var(--color-primary)' : 'var(--color-text)' }}>
              {d}
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gridAutoRows: 'minmax(120px, auto)' }}>
          {blanks.map(b => (
            <div key={`blank-${b}`} style={{ borderRight: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)', backgroundColor: 'var(--color-background)' }}></div>
          ))}
          {days.map(day => {
            const formattedDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayEvents = filteredSchedules.filter(s => s.date === formattedDate);
            const isToday = formattedDate === new Date().toISOString().split('T')[0];

            return (
              <div 
                key={day} 
                onClick={() => handleDateClick(day)}
                style={{ 
                  borderRight: '1px solid var(--color-border)', 
                  borderBottom: '1px solid var(--color-border)', 
                  padding: '0.5rem',
                  cursor: 'pointer',
                  backgroundColor: isToday ? 'var(--color-primary-light)' : 'var(--color-surface)',
                  transition: 'background-color var(--transition-fast)'
                }}
                onMouseEnter={(e) => {
                  if(!isToday) e.currentTarget.style.backgroundColor = 'var(--color-surface-hover)';
                }}
                onMouseLeave={(e) => {
                  if(!isToday) e.currentTarget.style.backgroundColor = 'var(--color-surface)';
                }}
              >
                <div style={{ fontWeight: 'bold', marginBottom: '0.5rem', color: isToday ? 'var(--color-primary-hover)' : 'inherit' }}>
                  {day}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  {dayEvents.map(ev => (
                    <div 
                      key={ev.id} 
                      style={{ 
                        fontSize: '0.75rem', 
                        padding: '0.25rem 0.5rem', 
                        backgroundColor: ev.isHospitalVisit ? 'var(--color-danger-light)' : 'var(--color-surface-hover)', 
                        color: ev.isHospitalVisit ? '#b91c1c' : 'var(--color-text)',
                        borderRadius: 'var(--radius-sm)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        border: '1px solid',
                        borderColor: ev.isHospitalVisit ? '#fca5a5' : 'var(--color-border)'
                      }}
                      title={ev.title}
                    >
                      {ev.isHospitalVisit && '🏥 '}{ev.title}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="予定の追加">
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          <div className="form-group">
            <label className="form-label">日付 <span style={{ color: 'var(--color-danger)' }}>*</span></label>
            <input type="date" name="date" className="form-input" required defaultValue={selectedDate} />
          </div>

          <div className="form-group">
            <label className="form-label">タイトル <span style={{ color: 'var(--color-danger)' }}>*</span></label>
            <input type="text" name="title" className="form-input" required placeholder="例：鈴木様 診察、夏祭りイベント" />
          </div>

          <div className="form-group">
            <label className="form-label">詳細</label>
            <textarea name="description" className="form-textarea" rows={3} placeholder="詳細なメモ等"></textarea>
          </div>

          <div style={{ padding: '1rem', backgroundColor: 'var(--color-surface-hover)', borderRadius: 'var(--radius-sm)' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input type="checkbox" name="isHospitalVisit" style={{ width: '1.25rem', height: '1.25rem' }} />
              <span style={{ fontWeight: 500, color: 'var(--color-danger)' }}>病院の予定として登録する</span>
            </label>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
            <button type="button" className="btn btn-outline" onClick={() => setIsModalOpen(false)}>キャンセル</button>
            <button type="submit" className="btn btn-primary">保存する</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
