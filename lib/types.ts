// 事業所
export type Office = '向南台デイサービス' | 'ふたばデイサービス' | 'ゆとりデイサービス';
export const OFFICES: Office[] = ['向南台デイサービス', 'ふたばデイサービス', 'ゆとりデイサービス'];

// 申し送り（トラブル記録）
export interface Moshiokuri {
  id: string;
  date: string;          // YYYY-MM-DD
  time: string;          // HH:mm
  location: string;      // 場所
  staffName: string;     // 職員名
  userName: string;      // 利用者名
  office: Office;        // 事業所
  content: string;       // 事例・内容
  hospitalContact: boolean;   // 病院連絡有無
  familyContact: boolean;     // ご家族連絡有無
  hospitalContactNote: string; // 連絡先メモ
  familyContactNote: string;   // 家族連絡メモ
  createdAt: string;
}

// カレンダー予定
export interface ScheduleEvent {
  id: string;
  office: Office;
  date: string;          // YYYY-MM-DD
  title: string;
  startTime?: string;    // HH:mm
  endTime?: string;      // HH:mm
  category: 'general' | 'hospital' | 'meeting' | 'outing';
  note?: string;
  createdAt: string;
}

// 病院情報
export interface Hospital {
  id: string;
  name: string;
  phone: string;
  address?: string;
  hours: string;         // 営業時間テキスト
  closedDays: string;    // 定休日テキスト
  url?: string;
  department?: string;   // 診療科
  note?: string;
  createdAt: string;
}

// カンファレンス記録
export interface Conference {
  id: string;
  date: string;          // YYYY-MM-DD
  time: string;          // HH:mm
  location: string;
  office: Office;
  participants: string;  // 参加職員名（カンマ区切り）
  content: string;
  createdAt: string;
}
