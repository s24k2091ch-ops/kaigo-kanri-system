'use client';

import { Moshiokuri, ScheduleEvent, Hospital, Conference } from './types';

const KEYS = {
  moshiokuri: 'kaigo_moshiokuri',
  events: 'kaigo_events',
  hospitals: 'kaigo_hospitals',
  conferences: 'kaigo_conferences',
};

function getAll<T>(key: string): T[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveAll<T>(key: string, data: T[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(data));
}

function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ─── 申し送り ────────────────────────────────────────────────────────────────
export const moshiokuriStorage = {
  getAll: (): Moshiokuri[] => getAll<Moshiokuri>(KEYS.moshiokuri),
  add: (item: Omit<Moshiokuri, 'id' | 'createdAt'>): Moshiokuri => {
    const newItem: Moshiokuri = { ...item, id: genId(), createdAt: new Date().toISOString() };
    const list = getAll<Moshiokuri>(KEYS.moshiokuri);
    saveAll(KEYS.moshiokuri, [newItem, ...list]);
    return newItem;
  },
  update: (id: string, item: Partial<Moshiokuri>): void => {
    const list = getAll<Moshiokuri>(KEYS.moshiokuri).map(m => m.id === id ? { ...m, ...item } : m);
    saveAll(KEYS.moshiokuri, list);
  },
  delete: (id: string): void => {
    saveAll(KEYS.moshiokuri, getAll<Moshiokuri>(KEYS.moshiokuri).filter(m => m.id !== id));
  },
};

// ─── カレンダー予定 ───────────────────────────────────────────────────────────
export const eventsStorage = {
  getAll: (): ScheduleEvent[] => getAll<ScheduleEvent>(KEYS.events),
  getByOffice: (office: string): ScheduleEvent[] =>
    getAll<ScheduleEvent>(KEYS.events).filter(e => e.office === office),
  add: (item: Omit<ScheduleEvent, 'id' | 'createdAt'>): ScheduleEvent => {
    const newItem: ScheduleEvent = { ...item, id: genId(), createdAt: new Date().toISOString() };
    const list = getAll<ScheduleEvent>(KEYS.events);
    saveAll(KEYS.events, [newItem, ...list]);
    return newItem;
  },
  update: (id: string, item: Partial<ScheduleEvent>): void => {
    const list = getAll<ScheduleEvent>(KEYS.events).map(e => e.id === id ? { ...e, ...item } : e);
    saveAll(KEYS.events, list);
  },
  delete: (id: string): void => {
    saveAll(KEYS.events, getAll<ScheduleEvent>(KEYS.events).filter(e => e.id !== id));
  },
};

// ─── 病院情報 ─────────────────────────────────────────────────────────────────
export const hospitalStorage = {
  getAll: (): Hospital[] => getAll<Hospital>(KEYS.hospitals),
  search: (query: string): Hospital[] => {
    const q = query.toLowerCase();
    return getAll<Hospital>(KEYS.hospitals).filter(
      h => h.name.toLowerCase().includes(q) ||
           (h.department && h.department.toLowerCase().includes(q)) ||
           (h.address && h.address.toLowerCase().includes(q))
    );
  },
  add: (item: Omit<Hospital, 'id' | 'createdAt'>): Hospital => {
    const newItem: Hospital = { ...item, id: genId(), createdAt: new Date().toISOString() };
    const list = getAll<Hospital>(KEYS.hospitals);
    saveAll(KEYS.hospitals, [newItem, ...list]);
    return newItem;
  },
  update: (id: string, item: Partial<Hospital>): void => {
    const list = getAll<Hospital>(KEYS.hospitals).map(h => h.id === id ? { ...h, ...item } : h);
    saveAll(KEYS.hospitals, list);
  },
  delete: (id: string): void => {
    saveAll(KEYS.hospitals, getAll<Hospital>(KEYS.hospitals).filter(h => h.id !== id));
  },
};

// ─── カンファレンス記録 ────────────────────────────────────────────────────────
export const conferenceStorage = {
  getAll: (): Conference[] => getAll<Conference>(KEYS.conferences),
  add: (item: Omit<Conference, 'id' | 'createdAt'>): Conference => {
    const newItem: Conference = { ...item, id: genId(), createdAt: new Date().toISOString() };
    const list = getAll<Conference>(KEYS.conferences);
    saveAll(KEYS.conferences, [newItem, ...list]);
    return newItem;
  },
  update: (id: string, item: Partial<Conference>): void => {
    const list = getAll<Conference>(KEYS.conferences).map(c => c.id === id ? { ...c, ...item } : c);
    saveAll(KEYS.conferences, list);
  },
  delete: (id: string): void => {
    saveAll(KEYS.conferences, getAll<Conference>(KEYS.conferences).filter(c => c.id !== id));
  },
};
