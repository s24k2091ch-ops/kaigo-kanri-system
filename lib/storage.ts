import { HandoffRecord, ScheduleEvent, Hospital, ConferenceRecord } from './types';

// Generic helper to get data
function getData<T>(key: string): T[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
}

// Generic helper to set data
function setData<T>(key: string, data: T[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(data));
}

// --- Handoffs ---
export const getHandoffs = () => getData<HandoffRecord>('kaigo_handoffs');
export const saveHandoff = (record: HandoffRecord) => {
  const data = getHandoffs();
  setData('kaigo_handoffs', [record, ...data]);
};

// --- Schedules ---
export const getSchedules = () => getData<ScheduleEvent>('kaigo_schedules');
export const saveSchedule = (event: ScheduleEvent) => {
  const data = getSchedules();
  setData('kaigo_schedules', [...data, event]);
};

// --- Hospitals ---
export const getHospitals = () => getData<Hospital>('kaigo_hospitals');
export const saveHospital = (hospital: Hospital) => {
  const data = getHospitals();
  setData('kaigo_hospitals', [...data, hospital]);
};

// --- Conferences ---
export const getConferences = () => getData<ConferenceRecord>('kaigo_conferences');
export const saveConference = (record: ConferenceRecord) => {
  const data = getConferences();
  setData('kaigo_conferences', [record, ...data]);
};
