import React, { useState, useEffect } from 'react';
import { MIDITestView } from '@/presentation/views/MIDITestView';
import { UserSelectionView } from '@/presentation/views/UserSelectionView';
import { UserDashboardView } from '@/presentation/views/UserDashboardView';
import { databaseClient } from '@/presentation/services/DatabaseClient';

type AppView = 'login' | 'dashboard' | 'practice';

const App: React.FC = () => {
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [currentView, setCurrentView] = useState<AppView>('login');

  useEffect(() => {
    // Check if a user is already selected in localStorage
    const userId = databaseClient.getCurrentUserId();
    if (userId) {
      setSelectedUserId(userId);
      setCurrentView('dashboard');
    }
  }, []);

  const handleUserSelected = (userId: number) => {
    setSelectedUserId(userId);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    databaseClient.clearCurrentUser();
    setSelectedUserId(null);
    setCurrentView('login');
  };

  const handleStartPractice = () => {
    setCurrentView('practice');
  };

  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
  };

  if (currentView === 'login' || !selectedUserId) {
    return <UserSelectionView onUserSelected={handleUserSelected} />;
  }

  if (currentView === 'dashboard') {
    return (
      <UserDashboardView
        userId={selectedUserId}
        onStartPractice={handleStartPractice}
        onLogout={handleLogout}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <MIDITestView onLogout={handleLogout} onBackToDashboard={handleBackToDashboard} />
    </div>
  );
};

export default App;
