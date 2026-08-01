"use client";

import { useState, useEffect } from 'react';
import { Plus, Users } from 'lucide-react';
import { getConferences, saveConference } from '@/lib/storage';
import { ConferenceRecord } from '@/lib/types';
import Modal from '@/components/Modal';
import Badge from '@/components/Badge';

export default function ConferencePage() {
  const [conferences, setConferences] = useState<ConferenceRecord[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    setConferences(getConferences());
  }, []);

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const staffNamesString = formData.get('staffNames') as string;
    const staffNames = staffNamesString.split(',').map(name => name.trim()).filter(name => name);
    
    const newRecord: ConferenceRecord = {
      id: Date.now().toString(),
      date: formData.get('date') as string,
      time: formData.get('time') as string,
      location: formData.get('location') as string,
      staffNames: staffNames,
      content: formData.get('content') as string,
      createdAt: Date.now(),
    };
    saveConference(newRecord);
    setConferences(getConferences());
    setIsModalOpen(false);
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="heading-1" style={{ marginBottom: 0 }}>カンファレンス記録</h1>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={20} />
          記録を追加
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {conferences.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
            カンファレンス記録はまだありません
          </div>
        ) : (
          conferences.map(record => (
            <div key={record.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <Users size={20} style={{ color: 'var(--color-primary)' }} />
                    <span style={{ fontWeight: 'bold', fontSize: '1.125rem' }}>
                      {record.date} {record.time}
                    </span>
                    <Badge variant="primary">{record.location}</Badge>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span className="text-muted" style={{ fontSize: '0.875rem' }}>参加者:</span>
                    {record.staffNames.map((name, i) => (
                      <span key={i} style={{ 
                        fontSize: '0.75rem', 
                        backgroundColor: 'var(--color-surface-hover)', 
                        padding: '0.125rem 0.5rem', 
                        borderRadius: 'var(--radius-sm)' 
                      }}>
                        {name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div style={{ padding: '1rem', backgroundColor: 'var(--color-surface-hover)', borderRadius: 'var(--radius-sm)', whiteSpace: 'pre-wrap' }}>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 'bold', marginBottom: '0.5rem', color: 'var(--color-text-muted)' }}>内容:</h4>
                {record.content}
              </div>
            </div>
          ))
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="新規カンファレンス記録">
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">日付 <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <input type="date" name="date" className="form-input" required defaultValue={new Date().toISOString().split('T')[0]} />
            </div>
            <div className="form-group">
              <label className="form-label">時間 <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <input type="time" name="time" className="form-input" required defaultValue={new Date().toLocaleTimeString('ja-JP', {hour: '2-digit', minute:'2-digit'})} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">場所 <span style={{ color: 'var(--color-danger)' }}>*</span></label>
            <input type="text" name="location" className="form-input" required placeholder="例：第1会議室、オンライン 等" />
          </div>

          <div className="form-group">
            <label className="form-label">参加職員名（カンマ区切り） <span style={{ color: 'var(--color-danger)' }}>*</span></label>
            <input type="text" name="staffNames" className="form-input" required placeholder="例：山田太郎, 佐藤花子, 鈴木一郎" />
          </div>

          <div className="form-group">
            <label className="form-label">内容 <span style={{ color: 'var(--color-danger)' }}>*</span></label>
            <textarea name="content" className="form-textarea" rows={6} required placeholder="カンファレンスで話し合った内容、決定事項などを記入してください"></textarea>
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
