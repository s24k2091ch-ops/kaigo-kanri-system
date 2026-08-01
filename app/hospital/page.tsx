'use client';

import { useState, useEffect } from 'react';
import {
  Search, Plus, X, CheckCircle2, Trash2, ExternalLink,
  Phone, Clock, Calendar, MapPin, Hospital as HospitalIcon,
  Edit2,
} from 'lucide-react';
import { hospitalStorage } from '@/lib/storage';
import { Hospital } from '@/lib/types';

const EMPTY_FORM: Omit<Hospital, 'id' | 'createdAt'> = {
  name: '', phone: '', address: '', hours: '',
  closedDays: '', url: '', department: '', note: '',
};

export default function HospitalPage() {
  const [list, setList] = useState<Hospital[]>([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState<string | null>(null);

  useEffect(() => { setList(hospitalStorage.getAll()); }, []);

  const reload = () => setList(hospitalStorage.getAll());

  const displayed = search.trim()
    ? hospitalStorage.search(search)
    : list;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editId) {
      hospitalStorage.update(editId, form);
    } else {
      hospitalStorage.add(form);
    }
    reload();
    handleClose();
  };

  const handleEdit = (h: Hospital) => {
    setForm({
      name: h.name, phone: h.phone, address: h.address ?? '',
      hours: h.hours, closedDays: h.closedDays, url: h.url ?? '',
      department: h.department ?? '', note: h.note ?? '',
    });
    setEditId(h.id);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('この病院情報を削除しますか？')) {
      hospitalStorage.delete(id);
      reload();
    }
  };

  const handleClose = () => {
    setShowForm(false);
    setEditId(null);
    setForm(EMPTY_FORM);
  };

  const set = (field: keyof typeof form, value: string) =>
    setForm(prev => ({ ...prev, [field]: value }));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">病院情報</h1>
          <p className="page-subtitle">通院先の情報を検索・管理します</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> 病院を登録
        </button>
      </div>

      {/* Search */}
      <div className="card" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <div className="search-box">
          <Search size={18} color="var(--color-primary)" />
          <input
            placeholder="病院名・診療科・住所で検索..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            autoFocus
          />
          {search && (
            <button className="btn-icon" style={{ border: 'none', padding: '2px' }} onClick={() => setSearch('')}>
              <X size={16} />
            </button>
          )}
        </div>
        {search && (
          <p style={{ marginTop: '8px', fontSize: '13px', color: 'var(--color-text-3)' }}>
            「{search}」の検索結果：{displayed.length} 件
          </p>
        )}
      </div>

      {/* Hospital list */}
      {displayed.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">
              <HospitalIcon size={28} color="var(--color-text-3)" />
            </div>
            <p className="empty-title">
              {search ? '該当する病院が見つかりません' : '病院情報がまだ登録されていません'}
            </p>
            <p className="empty-desc">
              {search ? '別のキーワードで検索してみてください' : '「病院を登録」ボタンから追加してください'}
            </p>
            {!search && (
              <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                <Plus size={16} /> 最初の病院を登録
              </button>
            )}
          </div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--spacing-md)' }}>
          {displayed.map(h => (
            <div key={h.id} className="hospital-card">
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
                <div>
                  <div className="hospital-name">{h.name}</div>
                  {h.department && (
                    <span className="badge badge-primary" style={{ marginTop: '4px' }}>{h.department}</span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                  <button className="btn-icon" title="編集" onClick={() => handleEdit(h)}>
                    <Edit2 size={15} />
                  </button>
                  <button className="btn-icon" title="削除" onClick={() => handleDelete(h.id)}>
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              <div className="hospital-meta">
                {h.phone && (
                  <div className="hospital-meta-item">
                    <Phone size={14} color="var(--color-primary)" />
                    <a href={`tel:${h.phone}`} style={{ color: 'var(--color-primary)', textDecoration: 'none', fontWeight: 600 }}>
                      {h.phone}
                    </a>
                  </div>
                )}
                {h.address && (
                  <div className="hospital-meta-item" style={{ width: '100%' }}>
                    <MapPin size={14} color="var(--color-text-3)" />
                    {h.address}
                  </div>
                )}
              </div>

              <div className="divider" style={{ margin: '8px 0' }} />

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {h.hours && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '13px' }}>
                    <Clock size={14} color="var(--color-warning)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <span style={{ fontWeight: 600, color: 'var(--color-text-2)', display: 'block', marginBottom: '2px' }}>
                        営業時間
                      </span>
                      <span style={{ color: 'var(--color-text)', whiteSpace: 'pre-line' }}>{h.hours}</span>
                    </div>
                  </div>
                )}
                {h.closedDays && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '13px' }}>
                    <Calendar size={14} color="var(--color-danger)" style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div>
                      <span style={{ fontWeight: 600, color: 'var(--color-text-2)', display: 'block', marginBottom: '2px' }}>
                        定休日
                      </span>
                      <span style={{ color: 'var(--color-danger)', fontWeight: 500 }}>{h.closedDays}</span>
                    </div>
                  </div>
                )}
                {h.note && (
                  <div style={{ padding: '8px 10px', background: 'var(--color-surface-2)', borderRadius: 'var(--radius-sm)', fontSize: '13px', color: 'var(--color-text-2)' }}>
                    {h.note}
                  </div>
                )}
              </div>

              {h.url && (
                <a
                  href={h.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  style={{ width: '100%', justifyContent: 'center', marginTop: 'var(--spacing-xs)' }}
                >
                  <ExternalLink size={14} /> ホームページを開く
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={handleClose}>
          <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                <HospitalIcon size={20} color="var(--color-primary)" />
                {editId ? '病院情報を編集' : '病院を登録'}
              </h2>
              <button className="btn-icon" onClick={handleClose}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="form-group form-full">
                    <label className="form-label">病院名 <span className="required">*</span></label>
                    <input type="text" className="form-input" required placeholder="例：〇〇クリニック"
                      value={form.name} onChange={e => set('name', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">診療科</label>
                    <input type="text" className="form-input" placeholder="例：内科、整形外科"
                      value={form.department} onChange={e => set('department', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">電話番号</label>
                    <input type="tel" className="form-input" placeholder="例：0120-000-000"
                      value={form.phone} onChange={e => set('phone', e.target.value)} />
                  </div>
                  <div className="form-group form-full">
                    <label className="form-label">住所</label>
                    <input type="text" className="form-input" placeholder="例：〇〇市△△町1-2-3"
                      value={form.address} onChange={e => set('address', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">営業時間</label>
                    <textarea className="form-textarea" rows={3}
                      placeholder="例：月〜金 8:30〜17:30&#10;土 8:30〜12:00"
                      value={form.hours} onChange={e => set('hours', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">定休日</label>
                    <textarea className="form-textarea" rows={3}
                      placeholder="例：日曜・祝日&#10;第2・4土曜日"
                      value={form.closedDays} onChange={e => set('closedDays', e.target.value)} />
                  </div>
                  <div className="form-group form-full">
                    <label className="form-label">ホームページURL</label>
                    <input type="url" className="form-input"
                      placeholder="https://example.com"
                      value={form.url} onChange={e => set('url', e.target.value)} />
                  </div>
                  <div className="form-group form-full">
                    <label className="form-label">メモ</label>
                    <textarea className="form-textarea" rows={3}
                      placeholder="担当医、駐車場情報、注意事項など"
                      value={form.note} onChange={e => set('note', e.target.value)} />
                  </div>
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
