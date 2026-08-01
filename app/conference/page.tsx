'use client';

import { useState, useEffect } from 'react';
import {
  Plus, Search, X, CheckCircle2, Trash2,
  Clock, MapPin, Users, Filter, FileText, Edit2,
} from 'lucide-react';
import { conferenceStorage } from '@/lib/storage';
import { Conference, Office, OFFICES } from '@/lib/types';

const INITIAL_FORM: Omit<Conference, 'id' | 'createdAt'> = {
  date: '', time: '', location: '',
  office: '向南台デイサービス', participants: '', content: '',
};

function officeClass(office: string) {
  if (office === '向南台デイサービス') return 'badge-mukominami';
  if (office === 'ふたばデイサービス') return 'badge-futaba';
  return 'badge-yutori';
}

export default function ConferencePage() {
  const [list, setList] = useState<Conference[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [editId, setEditId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filterOffice, setFilterOffice] = useState<string>('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    setList(conferenceStorage.getAll());
    const now = new Date();
    setForm(prev => ({
      ...prev,
      date: now.toISOString().slice(0, 10),
      time: now.toTimeString().slice(0, 5),
    }));
  }, []);

  const reload = () => setList(conferenceStorage.getAll());

  const filtered = list.filter(c => {
    const q = search.toLowerCase();
    const matchSearch = !q || c.participants.toLowerCase().includes(q) ||
      c.content.toLowerCase().includes(q) || c.location.toLowerCase().includes(q);
    const matchOffice = filterOffice === 'all' || c.office === filterOffice;
    return matchSearch && matchOffice;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editId) {
      conferenceStorage.update(editId, form);
    } else {
      conferenceStorage.add(form);
    }
    reload();
    handleClose();
  };

  const handleEdit = (c: Conference) => {
    setForm({
      date: c.date, time: c.time, location: c.location,
      office: c.office, participants: c.participants, content: c.content,
    });
    setEditId(c.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('このカンファレンス記録を削除しますか？')) {
      conferenceStorage.delete(id);
      reload();
    }
  };

  const handleClose = () => {
    setShowForm(false);
    setEditId(null);
    const now = new Date();
    setForm({
      ...INITIAL_FORM,
      date: now.toISOString().slice(0, 10),
      time: now.toTimeString().slice(0, 5),
    });
  };

  const set = (field: keyof typeof form, value: string) =>
    setForm(prev => ({ ...prev, [field]: value }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">カンファレンス記録</h1>
          <p className="page-subtitle">会議・カンファレンスの記録を管理します</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> 新規記録
        </button>
      </div>

      {/* Filter / Search */}
      <div className="card" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="search-box" style={{ flex: '1', minWidth: '220px' }}>
            <Search size={16} color="var(--color-text-3)" />
            <input
              placeholder="参加職員・内容・場所で検索..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="btn-icon" style={{ border: 'none', padding: '2px' }} onClick={() => setSearch('')}>
                <X size={14} />
              </button>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Filter size={14} color="var(--color-text-3)" />
            <select className="form-select" style={{ width: 'auto' }} value={filterOffice}
              onChange={e => setFilterOffice(e.target.value)}>
              <option value="all">全事業所</option>
              {OFFICES.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
          <span className="badge badge-neutral">{filtered.length} 件</span>
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><FileText size={28} color="var(--color-text-3)" /></div>
            <p className="empty-title">カンファレンス記録はありません</p>
            <p className="empty-desc">「新規記録」ボタンから記録を追加してください</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
          {filtered.map(c => (
            <div
              key={c.id}
              className="record-item"
              onClick={() => setExpanded(expanded === c.id ? null : c.id)}
            >
              <div className="record-header">
                <span className={`badge ${officeClass(c.office)}`}>{c.office}</span>
                <span className="record-meta">
                  <Clock size={13} /> {c.date} {c.time}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: 'var(--color-text-2)', marginBottom: '8px', flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin size={13} /> {c.location}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Users size={13} />
                  {c.participants.length > 40 ? c.participants.slice(0, 40) + '…' : c.participants}
                </span>
              </div>

              <p className="record-content">
                {c.content.slice(0, 100)}{c.content.length > 100 ? '…' : ''}
              </p>

              {expanded === c.id && (
                <div onClick={e => e.stopPropagation()}>
                  <div className="divider" />
                  <div style={{ padding: '12px 16px', background: 'var(--color-surface-2)', borderRadius: 'var(--radius-md)', marginBottom: '12px' }}>
                    <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--color-text-2)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Users size={13} /> 参加職員
                    </div>
                    <p style={{ fontSize: '14px' }}>{c.participants}</p>
                  </div>
                  <div style={{ padding: '12px 16px', background: 'var(--color-surface-2)', borderRadius: 'var(--radius-md)', marginBottom: '12px' }}>
                    <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--color-text-2)', marginBottom: '6px' }}>
                      📋 内容・議事録
                    </div>
                    <p style={{ fontSize: '14px', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>{c.content}</p>
                  </div>
                  <div style={{ display: 'flex', gap: 'var(--spacing-sm)', justifyContent: 'flex-end' }}>
                    <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(c)}>
                      <Edit2 size={13} /> 編集
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(c.id)}>
                      <Trash2 size={13} /> 削除
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal Form */}
      {showForm && (
        <div className="modal-overlay" onClick={handleClose}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                <FileText size={20} color="#a855f7" />
                {editId ? 'カンファレンス記録を編集' : 'カンファレンス記録を登録'}
              </h2>
              <button className="btn-icon" onClick={handleClose}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {/* Date / Time / Office */}
                <div className="form-grid-3">
                  <div className="form-group">
                    <label className="form-label">日付 <span className="required">*</span></label>
                    <input type="date" className="form-input" required value={form.date}
                      onChange={e => set('date', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">時間 <span className="required">*</span></label>
                    <input type="time" className="form-input" required value={form.time}
                      onChange={e => set('time', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">事業所 <span className="required">*</span></label>
                    <select className="form-select" required value={form.office}
                      onChange={e => set('office', e.target.value as Office)}>
                      {OFFICES.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                </div>

                {/* Location */}
                <div className="form-group">
                  <label className="form-label">開催場所 <span className="required">*</span></label>
                  <input type="text" className="form-input" required placeholder="例：会議室、〇〇デイサービス"
                    value={form.location} onChange={e => set('location', e.target.value)} />
                </div>

                {/* Participants */}
                <div className="form-group">
                  <label className="form-label">参加職員名 <span className="required">*</span></label>
                  <input type="text" className="form-input" required
                    placeholder="例：田中、鈴木、山田（カンマ区切りで複数入力可）"
                    value={form.participants} onChange={e => set('participants', e.target.value)} />
                  <span style={{ fontSize: '12px', color: 'var(--color-text-3)', marginTop: '4px' }}>
                    複数の場合はカンマ（、）区切りで入力してください
                  </span>
                </div>

                {/* Content */}
                <div className="form-group">
                  <label className="form-label">内容・議事録 <span className="required">*</span></label>
                  <textarea className="form-textarea" required rows={8}
                    placeholder="話し合った内容、決定事項、次回の課題などを記入してください"
                    value={form.content} onChange={e => set('content', e.target.value)} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleClose}>キャンセル</button>
                <button type="submit" className="btn btn-primary">
                  <CheckCircle2 size={16} /> {editId ? '更新する' : '登録する'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
