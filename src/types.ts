export interface UserProfile {
  uid: string;
  email: string;
  sovereigntyDate: string;
  createdAt: string;
}

export interface CravingEvent {
  id?: string;
  uid: string;
  timestamp: string;
  heldSovereignty: boolean;
  duration?: number;
}

export interface DailyAudit {
  id?: string;
  uid: string;
  timestamp: string;
  jawTension: number;
  breathDepth: 'Shallow' | 'Diaphragmatic';
  mentalVelocity: 'Sluggish' | 'Normal' | 'Racing';
}

export type AppState = 'onboarding' | 'dashboard' | 'craving' | 'audit' | 'library';
