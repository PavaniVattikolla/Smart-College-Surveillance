import axios from 'axios';
import { Camera, EventItem, AnalyticsSummary, HourlyTrend, RestrictedZone, SystemSetting } from '../types';

const API_BASE = '/api';

export const api = {
  // Auth
  login: async (email: string, password: string) => {
    const res = await axios.post(`${API_BASE}/auth/login`, { email, password });
    return res.data;
  },

  getMe: async () => {
    const res = await axios.get(`${API_BASE}/auth/me`);
    return res.data;
  },

  // Cameras
  getCameras: async (): Promise<Camera[]> => {
    const res = await axios.get(`${API_BASE}/cameras`);
    return res.data;
  },

  createCamera: async (data: Partial<Camera>): Promise<Camera> => {
    const res = await axios.post(`${API_BASE}/cameras`, data);
    return res.data;
  },

  updateCamera: async (id: number, data: Partial<Camera>): Promise<Camera> => {
    const res = await axios.put(`${API_BASE}/cameras/${id}`, data);
    return res.data;
  },

  // Events
  getEvents: async (params?: { severity?: string; event_type?: string; status?: string; search?: string; limit?: number }): Promise<EventItem[]> => {
    const res = await axios.get(`${API_BASE}/events`, { params });
    return res.data;
  },

  updateEventStatus: async (id: number, status: 'ACKNOWLEDGED' | 'RESOLVED'): Promise<EventItem> => {
    const res = await axios.put(`${API_BASE}/events/${id}`, { status });
    return res.data;
  },

  // Analytics
  getAnalyticsSummary: async (): Promise<AnalyticsSummary> => {
    const res = await axios.get(`${API_BASE}/analytics/summary`);
    return res.data;
  },

  getHourlyTrends: async (): Promise<HourlyTrend[]> => {
    const res = await axios.get(`${API_BASE}/analytics/hourly`);
    return res.data;
  },

  // Settings
  getSettings: async (): Promise<SystemSetting> => {
    const res = await axios.get(`${API_BASE}/settings`);
    return res.data;
  },

  updateSettings: async (data: Partial<SystemSetting>): Promise<SystemSetting> => {
    const res = await axios.put(`${API_BASE}/settings`, data);
    return res.data;
  },

  // Restricted Zones
  getRestrictedZones: async (): Promise<RestrictedZone[]> => {
    const res = await axios.get(`${API_BASE}/restricted-zones`);
    return res.data;
  },

  createRestrictedZone: async (data: Partial<RestrictedZone>): Promise<RestrictedZone> => {
    const res = await axios.post(`${API_BASE}/restricted-zones`, data);
    return res.data;
  },

  deleteRestrictedZone: async (id: number): Promise<void> => {
    await axios.delete(`${API_BASE}/restricted-zones/${id}`);
  }
};

// WebSocket Alert Subscription Helper
export function subscribeAlerts(onEventReceived: (event: EventItem) => void) {
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  const wsUrl = `${protocol}//${window.location.host}/ws/alerts`;

  let ws: WebSocket | null = null;

  try {
    ws = new WebSocket(wsUrl);

    ws.onmessage = (message) => {
      try {
        const payload = JSON.parse(message.data);
        if (payload.type === 'SECURITY_ALERT' && payload.event) {
          onEventReceived(payload.event);
        }
      } catch (err) {
        console.error('Failed to parse WebSocket message', err);
      }
    };

    ws.onerror = (err) => {
      console.warn('WebSocket alert connection error:', err);
    };
  } catch (e) {
    console.warn('WebSocket initialization failed:', e);
  }

  return () => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.close();
    }
  };
}
