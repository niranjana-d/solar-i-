import React, { useState, useEffect } from 'react';
import Dock from './components/Dock';
import AuthModal from './components/AuthModal';
import Home from './views/Home';
import BookingPanel from './views/BookingPanel';
import Configurator from './views/Configurator';
import Dashboard from './views/Dashboard';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [targetDestination, setTargetDestination] = useState(null); // Passing orbit selections from landing
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Sync user state on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('solari_user');
    const savedToken = localStorage.getItem('solari_token');
    
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
    }
  }, []);

  const handleAuthSuccess = (authUser, authToken) => {
    setUser(authUser);
    setToken(authToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('solari_token');
    localStorage.removeItem('solari_user');
    setUser(null);
    setToken(null);
    setActiveTab('home');
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <Dock 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={user} 
        onLogout={handleLogout} 
        onOpenAuth={() => setIsAuthOpen(true)} 
      />

      {/* Main Workspace Frame */}
      <main className="main-content">
        {activeTab === 'home' && (
          <Home 
            setActiveTab={setActiveTab} 
            setTargetDestination={setTargetDestination} 
          />
        )}
        
        {activeTab === 'booking' && (
          <BookingPanel 
            user={user} 
            onOpenAuth={() => setIsAuthOpen(true)}
            activeTab={activeTab}
            setTargetDestination={setTargetDestination}
            targetDestination={targetDestination}
          />
        )}

        {activeTab === 'builder' && (
          <Configurator 
            user={user} 
            onOpenAuth={() => setIsAuthOpen(true)} 
          />
        )}

        {activeTab === 'dashboard' && (
          <Dashboard 
            user={user} 
            onOpenAuth={() => setIsAuthOpen(true)} 
          />
        )}
      </main>

      {/* Authentication overlay */}
      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        onAuthSuccess={handleAuthSuccess} 
      />
    </div>
  );
}
