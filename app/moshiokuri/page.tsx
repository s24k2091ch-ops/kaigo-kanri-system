'use client';

import { useState, useEffect } from 'react';
import {
  Plus, Search, Clock, MapPin, User, Phone, AlertTriangle,
  CheckCircle2, X, Trash2, ChevronDown, ChevronUp, Filter,
} from 'lucide-react';
import { moshiokuriStorage } from '@/lib/storage';
import { Moshiokuri, Office, OFFICES } from '@/lib/types';

const INITIAL_FORM: Omit<Moshiokuri, 'id' | 'createdAt'> = {
  date: '',
  time: '',
  location: '',
  staffName: '',
  userName: '',
  office: '向南台デイサービス',
  content: '',
  hospitalContact: false,
  familyContact: false,
  hospitalContactNote: '',
  familyContactNote: '',
};

function officeClass(office: string) {
  if (office === '向南台デイサービス') return 'badge-mukominami';
  if (office === 'ふたばデイサービス') return 'badge-futaba';
  return 'badge-yutori';
}

export default function MoshiokuriPage() {
  const [list, setList] = useState<Moshiokuri[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [search, setSearch] = useState('');
  const [filterOffice, setFilterOffice] = useState<string>('all');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);

  useEffect(() => {
    setList(moshiokuriStorage.getAll());
    // Set today's date and current time as defaults
    const now = new Date();
    setForm(prev => ({
      ...prev,
      date: now.toISOString().slice(0, 10),
      time: now.toTimeString().slice(0, 5),
    }));
  }, []);

  const reload = () => setList(moshiokuriStorage.getAll());

  const filtered = list.filter(m => {
    const q = search.toLowerCase();
    const matchSearch = !q || m.staffName.includes(q) || m.userName.includes(q) ||
      m.content.includes(q) || m.location.includes(q);
    const matchOffice = filterOffice === 'all' || m.office === filterOffice;
    return matchSearch && matchOffice;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editId) {
      moshiokuriStorage.update(editId, form);
    } else {
      moshiokuriStorage.add(form);
    }
    reload();
    handleCloseForm();
  };

  const handleEdit = (m: Moshiokuri) => {
    setForm({
      date: m.date, time: m.time, location: m.location,
      staffName: m.staffName, userName: m.userName, office: m.office,
      content: m.content, hospitalContact: m.hospitalContact,
      familyContact: m.familyContact, hospitalContactNote: m.hospitalContactNote,
      familyContactNote: m.familyContactNote,
    });
    setEditId(m.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('この申し送りを削除しますか？')) {
      moshiokuriStorage.delete(id);
      reload();
    }
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditId(null);
    const now = new Date();
    setForm({
      ...INITIAL_FORM,
      date: now.toISOString().slice(0, 10),
      time: now.toTimeString().slice(0, 5),
    });
  };

  const set = (field: keyof typeof form, value: unknown) =>
    setForm(prev => ({ ...prev, [field]: value }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">申し送り</h1>
          <p className="page-subtitle">トラブル記録・引継ぎ情報を管理します</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> 新規登録
        </button>
      </div>

      {/* Filter / Search */}
      <div className="card" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="search-box" style={{ flex: '1', minWidth: '220px' }}>
            <Search size={16} color="var(--color-text-3)" />
            <input
              placeholder="職員名・利用者名・内容で検索..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && <button className="btn-icon" style={{ border: 'none', padding: '2px' }} onClick={() => setSearch('')}><X size={14} /></button>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Filter size={14} color="var(--color-text-3)" />
            <select className="form-select" style={{ width: 'auto' }} value={filterOffice} onChange={e => setFilterOffice(e.target.value)}>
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
            <div className="empty-icon"><AlertTriangle size={28} color="var(--color-text-3)" /></div>
            <p className="empty-title">申し送りはありません</p>
            <p className="empty-desc">「新規登録」ボタンから記録を追加してください</p>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
          {filtered.map(m => (
            <div
              key={m.id}
              className="record-item"
              onClick={() => setExpanded(expanded === m.id ? null : m.id)}
            >
              <div className="record-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span className={`badge ${officeClass(m.office)}`}>{m.office}</span>
                  {m.hospitalContact && (
                    <span className="badge badge-danger"><Phone size={11} /> 病院連絡済</span>
                  )}
                  {m.familyContact && (
                    <span className="badge badge-warning"><Phone size={11} /> 家族連絡済</span>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="record-meta">
                    <Clock size={13} /> {m.date} {m.time}
                  </span>
                  {expanded === m.id ? <ChevronUp size={16} color="var(--color-text-3)" /> : <ChevronDown size={16} color="var(--color-text-3)" />}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', fontSize: '13px', color: 'var(--color-text-2)', marginBottom: '8px', flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <User size={13} /> 職員：{m.staffName}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <User size={13} /> 利用者：{m.userName}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MapPin size={13} /> {m.location}
                </span>
              </div>

              <p className="record-content">{m.content}</p>

              {expanded === m.id && (
                <div onClick={e => e.stopPropagation()}>
                  <div className="divider" />
                  {(m.hospitalContact || m.familyContact) && (
                    <div style={{ marginBottom: 'var(--spacing-md)' }}>
                      {m.hospitalContact && (
                        <div style={{ padding: '10px 14px', background: 'var(--color-danger-light)', borderRadius: 'var(--radius-md)', marginBottom: '8px' }}>
                          <div style={{ fontWeight: 600, fontSize: '13px', color: 'var(--color-danger)', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Phone size={13} /> 病院への連絡
                          </div>
                          <p style={{ fontSize: '13px', color: 'var(--color-text)' }}>{m.hospitalContactNote || '（メモなし）'}</p>
                        </div>
                      )}
                      {m.familyContact && (
                        <div style={{ padding: '10px 14px', background: 'var(--color-warning-light)', borderRadius: 'var(--radius-md)' }}>
                          <div style={{ fontWeight: 600, fontSize: '13px', color: '#92400e', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Phone size={13} /> ご家族への連絡
                          </div>
                          <p style={{ fontSize: '13px', color: 'var(--color-text)' }}>{m.familyContactNote || '（メモなし）'}</p>
                        </div>
                      )}
                    </div>
                  )}
                  <div style={{ display: 'flex', gap: 'var(--spacing-sm)', justifyContent: 'flex-end' }}>
                    <button className="btn btn-sm btn-secondary" onClick={() => handleEdit(m)}>
                      編集
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(m.id)}>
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
        <div className="modal-overlay" onClick={handleCloseForm}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                <AlertTriangle size={20} color="var(--color-primary)" />
                {editId ? '申し送りを編集' : '申し送りを登録'}
              </h2>
              <button className="btn-icon" onClick={handleCloseForm}><X size={18} /></button>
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
                  <label className="form-label">場所 <span className="required">*</span></label>
                  <input type="text" className="form-input" required placeholder="例：食堂、浴室、居室など"
                    value={form.location} onChange={e => set('location', e.target.value)} />
                </div>

                {/* Staff / User */}
                <div className="form-grid">
                  <div className="form-group">
                    <label className="form-label">職員名 <span className="required">*</span></label>
                    <input type="text" className="form-input" required placeholder="記録担当者名"
                      value={form.staffName} onChange={e => set('staffName', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">利用者名 <span className="required">*</span></label>
                    <input type="text" className="form-input" required placeholder="利用者のお名前"
                      value={form.userName} onChange={e => set('userName', e.target.value)} />
                  </div>
                </div>

                {/* Content */}
                <div className="form-group">
                  <label className="form-label">事例・内容 <span className="required">*</span></label>
                  <textarea className="form-textarea" required rows={5}
                    placeholder="何が起きたか、状況、対応内容などを詳しく記入してください"
                    value={form.content} onChange={e => set('content', e.target.value)} />
                </div>

                {/* Contact */}
                <div>
                  <label className="form-label" style={{ marginBottom: '8px', display: 'block' }}>
                    連絡状況
                  </label>
                  <div className="form-grid">
                    <div>
                      <div className="checkbox-group" onClick={() => set('hospitalContact', !form.hospitalContact)}>
                        <input type="checkbox" id="hospitalContact"
                          checked={form.hospitalContact}
                          onChange={() => set('hospitalContact', !form.hospitalContact)}
                          onClick={e => e.stopPropagation()}
                        />
                        <label htmlFor="hospitalContact">
                          <Phone size={14} style={{ display: 'inline', marginRight: '4px' }} />
                          病院へ連絡した
                        </label>
                      </div>
                      {form.hospitalContact && (
                        <textarea className="form-textarea" rows={2} placeholder="連絡先、内容のメモ"
                          style={{ marginTop: '8px' }}
                          value={form.hospitalContactNote}
                          onChange={e => set('hospitalContactNote', e.target.value)} />
                      )}
                    </div>
                    <div>
                      <div className="checkbox-group" onClick={() => set('familyContact', !form.familyContact)}>
                        <input type="checkbox" id="familyContact"
                          checked={form.familyContact}
                          onChange={() => set('familyContact', !form.familyContact)}
                          onClick={e => e.stopPropagation()}
                        />
                        <label htmlFor="familyContact">
                          <Phone size={14} style={{ display: 'inline', marginRight: '4px' }} />
                          ご家族へ連絡した
                        </label>
                      </div>
                      {form.familyContact && (
                        <textarea className="form-textarea" rows={2} placeholder="連絡先、内容のメモ"
                          style={{ marginTop: '8px' }}
                          value={form.familyContactNote}
                          onChange={e => set('familyContactNote', e.target.value)} />
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={handleCloseForm}>キャンセル</button>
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
