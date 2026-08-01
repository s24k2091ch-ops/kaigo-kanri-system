'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ClipboardList, CalendarDays, Hospital, FileText,
  ArrowRight, Clock, MapPin, User, AlertTriangle,
} from 'lucide-react';
import { moshiokuriStorage, eventsStorage, hospitalStorage, conferenceStorage } from '@/lib/storage';
import { Moshiokuri, ScheduleEvent, Conference } from '@/lib/types';

function officeClass(office: string) {
  if (office === '向南台デイサービス') return 'badge-mukominami';
  if (office === 'ふたばデイサービス') return 'badge-futaba';
  return 'badge-yutori';
}

export default function Dashboard() {
  const [moshiokuriList, setMoshiokuriList] = useState<Moshiokuri[]>([]);
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [hospitalCount, setHospitalCount] = useState(0);
  const [conferenceList, setConferenceList] = useState<Conference[]>([]);
  const [today, setToday] = useState('');

  useEffect(() => {
    const t = new Date();
    const todayStr = t.toISOString().slice(0, 10);
    setToday(todayStr);
    setMoshiokuriList(moshiokuriStorage.getAll());
    setEvents(eventsStorage.getAll());
    setHospitalCount(hospitalStorage.getAll().length);
    setConferenceList(conferenceStorage.getAll());
  }, []);

  const todayMoshi = moshiokuriList.filter(m => m.date === today);
  const todayEvents = events.filter(e => e.date === today);
  const recentMoshi = moshiokuriList.slice(0, 5);
  const recentConfs = conferenceList.slice(0, 3);

  const thisMonth = new Date().toISOString().slice(0, 7);
  const monthEvents = events.filter(e => e.date.startsWith(thisMonth)).length;

  const now = new Date();
  const dateLabel = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日（${['日','月','火','水','木','金','土'][now.getDay()]}）`;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">ダッシュボード</h1>
          <p className="page-subtitle">{dateLabel}</p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="stat-grid" style={{ marginBottom: 'var(--spacing-xl)' }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--color-primary-light)' }}>
            <ClipboardList size={22} color="var(--color-primary)" />
          </div>
          <div className="stat-value">{todayMoshi.length}</div>
          <div className="stat-label">本日の申し送り</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--color-warning-light)' }}>
            <CalendarDays size={22} color="var(--color-warning)" />
          </div>
          <div className="stat-value">{todayEvents.length}</div>
          <div className="stat-label">本日の予定</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--color-success-light)' }}>
            <Hospital size={22} color="var(--color-success)" />
          </div>
          <div className="stat-value">{hospitalCount}</div>
          <div className="stat-label">登録病院数</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'rgba(168,85,247,0.12)' }}>
            <CalendarDays size={22} color="#a855f7" />
          </div>
          <div className="stat-value">{monthEvents}</div>
          <div className="stat-label">今月の予定数</div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Recent moshiokuri */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <ClipboardList size={18} color="var(--color-primary)" />
              最近の申し送り
            </div>
            <Link href="/moshiokuri" className="btn btn-sm btn-secondary">
              すべて見る <ArrowRight size={14} />
            </Link>
          </div>
          {recentMoshi.length === 0 ? (
            <div className="empty-state" style={{ padding: 'var(--spacing-xl) 0' }}>
              <div className="empty-icon"><ClipboardList size={28} color="var(--color-text-3)" /></div>
              <p className="empty-title">申し送りはまだありません</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
              {recentMoshi.map(m => (
                <div key={m.id} className="record-item" style={{ cursor: 'default' }}>
                  <div className="record-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span className={`badge ${officeClass(m.office)}`}>{m.office}</span>
                      {(m.hospitalContact || m.familyContact) && (
                        <span className="badge badge-danger" style={{ gap: '4px' }}>
                          <AlertTriangle size={11} /> 連絡あり
                        </span>
                      )}
                    </div>
                    <span className="record-meta">
                      <Clock size={13} /> {m.date} {m.time}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '12px', fontSize: '13px', color: 'var(--color-text-2)', marginBottom: '6px', flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <User size={13} /> {m.staffName}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={13} /> {m.location}
                    </span>
                  </div>
                  <p className="record-content" style={{ fontSize: '13px' }}>
                    利用者：{m.userName}　{m.content.slice(0, 60)}{m.content.length > 60 ? '…' : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent conferences */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <FileText size={18} color="#a855f7" />
              最近のカンファレンス
            </div>
            <Link href="/conference" className="btn btn-sm btn-secondary">
              すべて見る <ArrowRight size={14} />
            </Link>
          </div>
          {recentConfs.length === 0 ? (
            <div className="empty-state" style={{ padding: 'var(--spacing-xl) 0' }}>
              <div className="empty-icon"><FileText size={28} color="var(--color-text-3)" /></div>
              <p className="empty-title">記録はまだありません</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-sm)' }}>
              {recentConfs.map(c => (
                <div key={c.id} className="record-item" style={{ cursor: 'default' }}>
                  <div className="record-header">
                    <span className={`badge ${officeClass(c.office)}`}>{c.office}</span>
                    <span className="record-meta">
                      <Clock size={13} /> {c.date} {c.time}
                    </span>
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--color-text-2)', marginBottom: '6px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <MapPin size={13} /> {c.location}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <User size={13} /> {c.participants.slice(0, 30)}{c.participants.length > 30 ? '…' : ''}
                    </span>
                  </div>
                  <p className="record-content" style={{ fontSize: '13px' }}>
                    {c.content.slice(0, 80)}{c.content.length > 80 ? '…' : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Today's schedule */}
        <div className="card dashboard-full">
          <div className="card-header">
            <div className="card-title">
              <CalendarDays size={18} color="var(--color-warning)" />
              本日の予定
            </div>
            <Link href="/calendar" className="btn btn-sm btn-secondary">
              カレンダーを開く <ArrowRight size={14} />
            </Link>
          </div>
          {todayEvents.length === 0 ? (
            <div className="empty-state" style={{ padding: 'var(--spacing-lg) 0' }}>
              <div className="empty-icon"><CalendarDays size={28} color="var(--color-text-3)" /></div>
              <p className="empty-title">本日の予定はありません</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--spacing-sm)' }}>
              {todayEvents.map(e => (
                <div
                  key={e.id}
                  style={{
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--color-border)',
                    background: 'var(--color-surface-2)',
                    minWidth: '200px',
                    flex: '1',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                    <span className={`cell-event ${e.category}`} style={{ fontSize: '12px' }}>
                      {e.category === 'general' ? '一般' : e.category === 'hospital' ? '病院' : e.category === 'meeting' ? '会議' : '外出'}
                    </span>
                    <span className={`badge ${officeClass(e.office)}`} style={{ fontSize: '11px' }}>{e.office}</span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>{e.title}</div>
                  {(e.startTime || e.endTime) && (
                    <div style={{ fontSize: '13px', color: 'var(--color-text-3)', marginTop: '2px' }}>
                      {e.startTime}{e.endTime ? ` 〜 ${e.endTime}` : ''}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
