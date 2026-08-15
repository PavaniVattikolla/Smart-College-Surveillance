export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: string;
}

export interface Camera {
  id: number;
  name: string;
  location: string;
  source: string;
  status: 'ONLINE' | 'OFFLINE';
  created_at: string;
  updated_at: string;
}

export interface EventItem {
  id: number;
  event_type: 'ENTRY_DETECTED' | 'EXIT_DETECTED' | 'OVERCROWDING_DETECTED' | 'RESTRICTED_AREA_ENTRY';
  camera_id: number;
  location: string;
  tracking_id?: number | null;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  description: string;
  timestamp: string;
  status: 'NEW' | 'ACKNOWLEDGED' | 'RESOLVED';
}

export interface AnalyticsSummary {
  current_occupancy: number;
  total_entries_today: number;
  total_exits_today: number;
  active_alerts_count: number;
  total_events_today: number;
  cameras_online: number;
  total_cameras: number;
}

export interface HourlyTrend {
  hour: string;
  entries: number;
  exits: number;
  alerts: number;
}

export interface RestrictedZone {
  id: number;
  camera_id: number;
  name: string;
  coordinates: string;
  enabled: boolean;
  created_at: string;
}

export interface SystemSetting {
  id: number;
  camera_id?: number;
  crowd_threshold: number;
  entry_line_coords: string;
  enabled: boolean;
  updated_at: string;
}
