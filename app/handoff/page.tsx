"use client";

import { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import { getHandoffs, saveHandoff, getOffices, updateHandoff, deleteHandoff } from '@/lib/storage';
import { HandoffRecord, Office } from '@/lib/types';
import Modal from '@/components/Modal';
import Badge from '@/components/Badge';

export default function HandoffPage() {
  const [handoffs, setHandoffs] = useState<HandoffRecord[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<HandoffRecord | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [offices, setOffices] = useState<Office[]>([]);

  useEffect(() => {
    setHandoffs(getHandoffs());
    setOffices(getOffices());
  }, []);

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newRecord: HandoffRecord = {
      id: editingRecord ? editingRecord.id : Date.now().toString(),
      date: formData.get('date') as string,
      time: formData.get('time') as string,
      office: formData.get('office') as string,
      location: formData.get('location') as string,
      staffName: formData.get('staffName') as string,
      userName: formData.get('userName') as string,
      caseDetail: formData.get('caseDetail') as string,
      hospitalContact: formData.get('hospitalContact') === 'on',
      familyContact: formData.get('familyContact') === 'on',
      createdAt: editingRecord ? editingRecord.createdAt : Date.now(),
    };
    
    if (editingRecord) {
      updateHandoff(newRecord);
    } else {
      saveHandoff(newRecord);
    }
    
    setHandoffs(getHandoffs());
    setIsModalOpen(false);
    setEditingRecord(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('この申し送りを削除してもよろしいですか？')) {
      deleteHandoff(id);
      setHandoffs(getHandoffs());
    }
  };

  const openNewModal = () => {
    setEditingRecord(null);
    setIsModalOpen(true);
  };

  const openEditModal = (record: HandoffRecord) => {
    setEditingRecord(record);
    setIsModalOpen(true);
  };

  const [officeFilter, setOfficeFilter] = useState<string>('すべて');

  const filteredHandoffs = handoffs.filter(h => {
    const matchesSearch = h.userName.includes(searchTerm) || h.staffName.includes(searchTerm) || h.caseDetail.includes(searchTerm);
    const matchesOffice = officeFilter === 'すべて' || h.office === officeFilter;
    return matchesSearch && matchesOffice;
  });

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="heading-1" style={{ marginBottom: 0 }}>申し送り</h1>
        <button className="btn btn-primary" onClick={openNewModal}>
          <Plus size={20} />
          新規作成
        </button>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 300px', position: 'relative' }}>
            <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
            <input 
              type="text" 
              className="form-input" 
              placeholder="利用者名、職員名、内容で検索..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '100%', paddingLeft: '2.5rem' }}
            />
          </div>
          <select 
            className="form-select"
            value={officeFilter}
            onChange={(e) => setOfficeFilter(e.target.value)}
            style={{ flex: '0 0 200px' }}
          >
            <option value="すべて">すべての事業所</option>
            {offices.map(o => (
              <option key={o.id} value={o.name}>{o.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {filteredHandoffs.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
            該当する申し送りはありません
          </div>
        ) : (
          filteredHandoffs.map(record => (
            <div key={record.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: 'bold', fontSize: '1.125rem' }}>{record.userName} 様</span>
                    <Badge variant="primary">{record.office}</Badge>
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.875rem' }}>
                    {record.date} {record.time} | 場所: {record.location} | 記入者: {record.staffName}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'flex-end', marginBottom: '0.5rem' }}>
                    {record.hospitalContact && <Badge variant="danger">病院連絡済</Badge>}
                    {record.familyContact && <Badge variant="success">家族連絡済</Badge>}
                  </div>
                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <button 
                      onClick={() => openEditModal(record)} 
                      style={{ background: 'none', border: 'none', color: 'var(--color-primary)', cursor: 'pointer', padding: '0.25rem' }}
                      title="編集"
                    >
                      <Edit size={18} />
                    </button>
                    <button 
                      onClick={() => handleDelete(record.id)} 
                      style={{ background: 'none', border: 'none', color: 'var(--color-danger)', cursor: 'pointer', padding: '0.25rem' }}
                      title="削除"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
              <div style={{ padding: '1rem', backgroundColor: 'var(--color-surface-hover)', borderRadius: 'var(--radius-sm)', whiteSpace: 'pre-wrap' }}>
                {record.caseDetail}
              </div>
            </div>
          ))
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingRecord ? "申し送りの編集" : "新規申し送り作成"}>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">日付 <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <input type="date" name="date" className="form-input" required defaultValue={editingRecord ? editingRecord.date : new Date().toISOString().split('T')[0]} />
            </div>
            <div className="form-group">
              <label className="form-label">時間 <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <input type="time" name="time" className="form-input" required defaultValue={editingRecord ? editingRecord.time : new Date().toLocaleTimeString('ja-JP', {hour: '2-digit', minute:'2-digit'})} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">事業所 <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <select name="office" className="form-select" required defaultValue={editingRecord?.office || ''}>
                {offices.length === 0 ? (
                  <option value="" disabled selected>設定画面で事業所を追加してください</option>
                ) : (
                  offices.map(o => (
                    <option key={o.id} value={o.name}>{o.name}</option>
                  ))
                )}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">場所 <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <input type="text" name="location" className="form-input" required placeholder="例：デイルーム" defaultValue={editingRecord?.location || ''} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">職員名 <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <input type="text" name="staffName" className="form-input" required placeholder="山田 太郎" defaultValue={editingRecord?.staffName || ''} />
            </div>
            <div className="form-group">
              <label className="form-label">利用者名 <span style={{ color: 'var(--color-danger)' }}>*</span></label>
              <input type="text" name="userName" className="form-input" required placeholder="佐藤 花子" defaultValue={editingRecord?.userName || ''} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">事例（詳細） <span style={{ color: 'var(--color-danger)' }}>*</span></label>
            <textarea name="caseDetail" className="form-textarea" rows={4} required placeholder="トラブルや引き継ぎ事項の詳細を記入してください" defaultValue={editingRecord?.caseDetail || ''}></textarea>
          </div>

          <div style={{ display: 'flex', gap: '2rem', padding: '1rem', backgroundColor: 'var(--color-surface-hover)', borderRadius: 'var(--radius-sm)' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input type="checkbox" name="hospitalContact" style={{ width: '1.25rem', height: '1.25rem' }} defaultChecked={editingRecord?.hospitalContact} />
              <span style={{ fontWeight: 500 }}>病院へ連絡済み</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input type="checkbox" name="familyContact" style={{ width: '1.25rem', height: '1.25rem' }} defaultChecked={editingRecord?.familyContact} />
              <span style={{ fontWeight: 500 }}>ご家族へ連絡済み</span>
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
