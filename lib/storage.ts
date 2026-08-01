import { HandoffRecord, ScheduleEvent, Hospital, ConferenceRecord, Office } from './types';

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
export const updateHandoff = (updatedRecord: HandoffRecord) => {
  const data = getHandoffs();
  setData('kaigo_handoffs', data.map(r => r.id === updatedRecord.id ? updatedRecord : r));
};
export const deleteHandoff = (id: string) => {
  const data = getHandoffs();
  setData('kaigo_handoffs', data.filter(r => r.id !== id));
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

// --- Offices ---
export const getOffices = () => getData<Office>('kaigo_offices');
export const saveOffice = (office: Office) => {
  const data = getOffices();
  setData('kaigo_offices', [...data, office]);
};
export const deleteOffice = (id: string) => {
  const data = getOffices();
  setData('kaigo_offices', data.filter(o => o.id !== id));
};

