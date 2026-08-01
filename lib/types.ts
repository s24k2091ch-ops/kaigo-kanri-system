export type Office = '向南台デイサービス' | 'ふたばデイサービス' | 'ゆとりデイサービス';

export interface HandoffRecord {
  id: string;
  date: string;
  time: string;
  office: Office;
  location: string;
  staffName: string;
  userName: string;
  caseDetail: string;
  hospitalContact: boolean;
  familyContact: boolean;
  createdAt: number;
}

export interface ScheduleEvent {
  id: string;
  office: Office;
  date: string; // YYYY-MM-DD
  title: string;
  description?: string;
  isHospitalVisit: boolean;
}

export interface Hospital {
  id: string;
  name: string;
  phone: string;
  businessHours: string;
  closedDays: string;
  url: string;
}

export interface ConferenceRecord {
  id: string;
  date: string;
  time: string;
  location: string;
  staffNames: string[];
  content: string;
  createdAt: number;
}
