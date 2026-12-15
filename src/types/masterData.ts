export interface MasterWeek {
  id: string;
  year: number;
  week: number;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface MasterStorage {
  id: string;
  name: string;
  volume: string;
  warning: number;
  critical: number;
  description: string;
  isActive: boolean;
}