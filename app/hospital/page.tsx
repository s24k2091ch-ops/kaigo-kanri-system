"use client";

import { useState, useEffect } from 'react';
import { Plus, Search, ExternalLink, Phone, Clock, CalendarX } from 'lucide-react';
import { getHospitals, saveHospital } from '@/lib/storage';
import { Hospital } from '@/lib/types';
import Modal from '@/components/Modal';

export default function HospitalPage() {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    setHospitals(getHospitals());
  }, []);

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newHospital: Hospital = {
      id: Date.now().toString(),
      name: formData.get('name') as string,
      phone: formData.get('phone') as string,
      businessHours: formData.get('businessHours') as string,
      closedDays: formData.get('closedDays') as string,
      url: formData.get('url') as string,
    };
    saveHospital(newHospital);
    setHospitals(getHospitals());
    setIsModalOpen(false);
  };

  const filteredHospitals = hospitals.filter(h => 
    h.name.includes(searchTerm) || 
    h.phone.includes(searchTerm)
  );

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="heading-1" style={{ marginBottom: 0 }}>病院情報</h1>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>
          <Plus size={20} />
          病院を追加
        </button>
      </div>

      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ position: 'relative' }}>
          <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
          <input 
            type="text" 
            className="form-input" 
            placeholder="病院名や電話番号で検索..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', paddingLeft: '2.5rem' }}
          />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
        {filteredHospitals.length === 0 ? (
          <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)', backgroundColor: 'var(--color-surface)', borderRadius: 'var(--radius-lg)' }}>
            登録されている病院情報はありません
          </div>
        ) : (
          filteredHospitals.map(hospital => (
            <div key={hospital.id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '1rem', color: 'var(--color-primary)' }}>
                {hospital.name}
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <Phone size={18} style={{ color: 'var(--color-text-muted)', marginTop: '0.125rem' }} />
                  <span>{hospital.phone}</span>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <Clock size={18} style={{ color: 'var(--color-text-muted)', marginTop: '0.125rem' }} />
                  <span>{hospital.businessHours}</span>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <CalendarX size={18} style={{ color: 'var(--color-danger)', marginTop: '0.125rem' }} />
                  <span style={{ color: 'var(--color-danger)' }}>休診日: {hospital.closedDays}</span>
                </div>
              </div>
              
              {hospital.url && (
                <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--color-border)' }}>
                  <a 
                    href={hospital.url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="btn btn-outline" 
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
                    公式サイトを開く
                    <ExternalLink size={16} />
                  </a>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="病院情報の追加">
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          
          <div className="form-group">
            <label className="form-label">病院名 <span style={{ color: 'var(--color-danger)' }}>*</span></label>
            <input type="text" name="name" className="form-input" required placeholder="例：〇〇総合病院" />
          </div>

          <div className="form-group">
            <label className="form-label">電話番号 <span style={{ color: 'var(--color-danger)' }}>*</span></label>
            <input type="tel" name="phone" className="form-input" required placeholder="例：03-1234-5678" />
          </div>

          <div className="form-group">
            <label className="form-label">営業時間・受付時間 <span style={{ color: 'var(--color-danger)' }}>*</span></label>
            <textarea name="businessHours" className="form-textarea" rows={2} required placeholder="例：午前 9:00〜12:00 / 午後 14:00〜18:00"></textarea>
          </div>

          <div className="form-group">
            <label className="form-label">休診日 <span style={{ color: 'var(--color-danger)' }}>*</span></label>
            <input type="text" name="closedDays" className="form-input" required placeholder="例：木曜・日曜・祝日" />
          </div>

          <div className="form-group">
            <label className="form-label">公式サイトURL</label>
            <input type="url" name="url" className="form-input" placeholder="例：https://example-hospital.com" />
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
