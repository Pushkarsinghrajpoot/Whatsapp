'use client';

import { useState } from 'react';
import { useAuth } from './context/AuthContext';
import LoginPage from './components/LoginPage';
import ChatInterfaceEnhanced from './components/ChatInterfaceEnhanced';
import AdminPanel from './components/AdminPanel';

export default function Home() {
  const { isAuthenticated, user } = useAuth();
  const [adminView, setAdminView] = useState<'panel' | 'chat'>('panel');

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  // Admin can switch between Admin Panel and Chat
  if (user?.role === 'admin') {
    if (adminView === 'chat') {
      return <ChatInterfaceEnhanced onSwitchToPanel={() => setAdminView('panel')} />;
    }
    return <AdminPanel onSwitchToChat={() => setAdminView('chat')} />;
  }

  return <ChatInterfaceEnhanced />;
}
