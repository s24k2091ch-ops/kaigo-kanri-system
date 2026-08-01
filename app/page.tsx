"use client";

import { useEffect, useState } from 'react';
import { ClipboardList, Calendar, Users } from 'lucide-react';
import { getHandoffs, getSchedules, getConferences } from '@/lib/storage';
import { HandoffRecord, ScheduleEvent, ConferenceRecord } from '@/lib/types';
import Link from 'next/link';

export default function Dashboard() {
  const [handoffs, setHandoffs] = useState<HandoffRecord[]>([]);
  const [schedules, setSchedules] = useState<ScheduleEvent[]>([]);
  const [conferences, setConferences] = useState<ConferenceRecord[]>([]);
  
  useEffect(() => {
    setHandoffs(getHandoffs());
    setSchedules(getSchedules());
    setConferences(getConferences());
  }, []);

  const today = new Date().toISOString().split('T')[0];
  
  const todayHandoffs = handoffs.filter(h => h.date === today);
  const todaySchedules = schedules.filter(s => s.date === today);
  
  return (
    <div className="animate-fade-in">
      <h1 className="heading-1">ダッシュボード</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* Handoff Summary */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-primary-light)', color: 'var(--color-primary-hover)', borderRadius: 'var(--radius-md)' }}>
              <ClipboardList size={24} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>今日の申し送り</h3>
              <p className="text-muted" style={{ fontSize: '0.875rem' }}>{todayHandoffs.length} 件</p>
            </div>
          </div>
          <Link href="/handoff" className="btn btn-outline" style={{ width: '100%' }}>申し送りをみる</Link>
        </div>

        {/* Schedule Summary */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{ padding: '0.75rem', backgroundColor: '#fef3c7', color: '#b45309', borderRadius: 'var(--radius-md)' }}>
              <Calendar size={24} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>今日の予定</h3>
              <p className="text-muted" style={{ fontSize: '0.875rem' }}>{todaySchedules.length} 件</p>
            </div>
          </div>
          <Link href="/calendar" className="btn btn-outline" style={{ width: '100%' }}>カレンダーをみる</Link>
        </div>

        {/* Conference Summary */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{ padding: '0.75rem', backgroundColor: 'var(--color-success-light)', color: '#047857', borderRadius: 'var(--radius-md)' }}>
              <Users size={24} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>カンファレンス記録</h3>
              <p className="text-muted" style={{ fontSize: '0.875rem' }}>総計 {conferences.length} 件</p>
            </div>
          </div>
          <Link href="/conference" className="btn btn-outline" style={{ width: '100%' }}>記録をみる</Link>
        </div>
      </div>
      
      <h2 className="heading-2">最近の申し送り</h2>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {handoffs.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
            まだデータがありません
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {handoffs.slice(0, 5).map(record => (
              <div key={record.id} style={{ padding: '1rem 1.5rem', borderBottom: '1px solid var(--color-border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 600 }}>{record.userName} 様</span>
                  <span className="text-muted" style={{ fontSize: '0.875rem' }}>{record.date} {record.time}</span>
                </div>
                <p style={{ fontSize: '0.875rem', color: 'var(--color-text)', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {record.caseDetail}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
