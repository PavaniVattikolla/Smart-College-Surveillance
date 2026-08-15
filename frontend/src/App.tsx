import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { LiveSurveillance } from './pages/LiveSurveillance';
import { CamerasPage } from './pages/CamerasPage';
import { EventsPage } from './pages/EventsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { SettingsPage } from './pages/SettingsPage';

import { api, subscribeAlerts } from './services/api';
import { Camera, EventItem, AnalyticsSummary, HourlyTrend, RestrictedZone, SystemSetting } from './types';

export const App: React.FC = () => {
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [userEmail, setUserEmail] = useState<string>('admin@college.edu');

  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [hourlyTrends, setHourlyTrends] = useState<HourlyTrend[]>([]);
  const [settings, setSettings] = useState<SystemSetting | null>(null);
  const [restrictedZones, setRestrictedZones] = useState<RestrictedZone[]>([]);

  // Load Data function
  const loadData = async () => {
    try {
      const [sumRes, evRes, camRes, hourRes, setRes, zoneRes] = await Promise.allSettled([
        api.getAnalyticsSummary(),
        api.getEvents({ limit: 100 }),
        api.getCameras(),
        api.getHourlyTrends(),
        api.getSettings(),
        api.getRestrictedZones(),
      ]);

      if (sumRes.status === 'fulfilled') setSummary(sumRes.value);
      if (evRes.status === 'fulfilled') setEvents(evRes.value);
      if (camRes.status === 'fulfilled') setCameras(camRes.value);
      if (hourRes.status === 'fulfilled') setHourlyTrends(hourRes.value);
      if (setRes.status === 'fulfilled') setSettings(setRes.value);
      if (zoneRes.status === 'fulfilled') setRestrictedZones(zoneRes.value);
    } catch (err) {
      console.error('Error loading initial surveillance data', err);
    }
  };

  useEffect(() => {
    if (token) {
      loadData();

      // Subscribe to real-time WebSocket alert stream
      const unsubscribe = subscribeAlerts((newEvent) => {
        setEvents((prev) => [newEvent, ...prev]);
        setSummary((prev) =>
          prev
            ? {
                ...prev,
                active_alerts_count: prev.active_alerts_count + (newEvent.severity !== 'LOW' ? 1 : 0)
              }
            : null
        );
      });

      return () => unsubscribe();
    }
  }, [token]);

  const handleLoginSuccess = (newToken: string) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
  };

  const handleAcknowledgeEvent = async (id: number) => {
    try {
      const updated = await api.updateEventStatus(id, 'ACKNOWLEDGED');
      setEvents((prev) => prev.map((e) => (e.id === id ? updated : e)));
    } catch (err) {
      console.error('Failed to acknowledge event', err);
    }
  };

  const handleStatusChange = async (id: number, status: 'ACKNOWLEDGED' | 'RESOLVED') => {
    try {
      const updated = await api.updateEventStatus(id, status);
      setEvents((prev) => prev.map((e) => (e.id === id ? updated : e)));
    } catch (err) {
      console.error('Failed to update event status', err);
    }
  };

  const handleCreateCamera = async (data: Partial<Camera>) => {
    try {
      const created = await api.createCamera(data);
      setCameras((prev) => [...prev, created]);
    } catch (err) {
      console.error('Failed to create camera', err);
    }
  };

  const handleUpdateSettings = async (data: Partial<SystemSetting>) => {
    try {
      const updated = await api.updateSettings(data);
      setSettings(updated);
    } catch (err) {
      console.error('Failed to update settings', err);
    }
  };

  const handleCreateZone = async (data: Partial<RestrictedZone>) => {
    try {
      const created = await api.createRestrictedZone(data);
      setRestrictedZones((prev) => [...prev, created]);
    } catch (err) {
      console.error('Failed to create restricted zone', err);
    }
  };

  const handleDeleteZone = async (id: number) => {
    try {
      await api.deleteRestrictedZone(id);
      setRestrictedZones((prev) => prev.filter((z) => z.id !== id));
    } catch (err) {
      console.error('Failed to delete zone', err);
    }
  };

  if (!token) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  const activeAlertsCount = summary?.active_alerts_count ?? events.filter((e) => e.severity !== 'LOW' && e.status === 'NEW').length;

  return (
    <BrowserRouter>
      <div className="flex min-h-screen bg-[#090d16] text-slate-100">
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Navbar
            activeAlertsCount={activeAlertsCount}
            userEmail={userEmail}
            onLogout={handleLogout}
          />
          <main className="flex-1 p-6 overflow-y-auto">
            <Routes>
              <Route
                path="/"
                element={
                  <Dashboard
                    summary={summary}
                    events={events}
                    cameras={cameras}
                    onAcknowledgeEvent={handleAcknowledgeEvent}
                  />
                }
              />
              <Route path="/surveillance" element={<LiveSurveillance cameras={cameras} />} />
              <Route path="/cameras" element={<CamerasPage cameras={cameras} onCreateCamera={handleCreateCamera} />} />
              <Route
                path="/events"
                element={<EventsPage events={events} onStatusChange={handleStatusChange} />}
              />
              <Route path="/analytics" element={<AnalyticsPage hourlyTrends={hourlyTrends} />} />
              <Route
                path="/settings"
                element={
                  <SettingsPage
                    settings={settings}
                    restrictedZones={restrictedZones}
                    onUpdateSettings={handleUpdateSettings}
                    onCreateZone={handleCreateZone}
                    onDeleteZone={handleDeleteZone}
                  />
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
};
