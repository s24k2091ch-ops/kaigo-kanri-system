"use client";

import { useState, useEffect } from 'react';
import { Plus, Trash2, Building2 } from 'lucide-react';
import { getOffices, saveOffice, deleteOffice } from '@/lib/storage';
import { Office } from '@/lib/types';
import Modal from '@/components/Modal';

export default function SettingsPage() {
  const [offices, setOffices] = useState<Office[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    setOffices(getOffices());
  }, []);

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newOffice: Office = {
      id: Date.now().toString(),
      name: formData.get('name') as string,
    };
    saveOffice(newOffice);
    setOffices(getOffices());
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('この事業所を削除してもよろしいですか？（すでに登録されている申し送りなどのデータには影響しません）')) {
      deleteOffice(id);
      setOffices(getOffices());
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="heading-1" style={{ marginBottom: 0 }}>事業所設定</h1>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={20} />
          事業所を追加
        </button>
      </div>

      <div className="card">
        <h2 className="heading-2" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Building2 size={24} style={{ color: 'var(--color-primary)' }} />
          登録済みの事業所一覧
        </h2>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
          {offices.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)', backgroundColor: 'var(--color-surface-hover)', borderRadius: 'var(--radius-md)' }}>
              事業所が登録されていません。「事業所を追加」ボタンから追加してください。
            </div>
          ) : (
            offices.map(office => (
              <div key={office.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', backgroundColor: 'var(--color-surface-hover)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                <span style={{ fontWeight: 600, fontSize: '1.125rem' }}>{office.name}</span>
                <button 
                  className="btn btn-outline" 
                  style={{ color: 'var(--color-danger)', borderColor: 'var(--color-danger-light)' }}
                  onClick={() => handleDelete(office.id)}
                >
                  <Trash2 size={18} />
                  削除
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="事業所の追加">
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          <div className="form-group">
            <label className="form-label">事業所名 <span style={{ color: 'var(--color-danger)' }}>*</span></label>
            <input type="text" name="name" className="form-input" required placeholder="例：向南台デイサービス" />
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
