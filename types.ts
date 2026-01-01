
export enum RiskLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface User {
  email: string;
  name: string;
  location?: {
    lat: number;
    lng: number;
    city?: string;
  };
}

export interface ClimateRisk {
  type: string;
  level: RiskLevel;
  description: string;
  probability: number; // 0 to 100
  lastOccurrence?: string;
  recommendations: string[];
}

export interface DashboardStats {
  location: string;
  overallSafetyScore: number;
  activeRisks: ClimateRisk[];
  historicalEvents: {
    year: number;
    event: string;
    impact: string;
  }[];
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'alert';
  timestamp: Date;
}