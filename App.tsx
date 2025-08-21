
import React, { useState, useCallback } from 'react';
import ChatWindow from './components/ChatWindow';
import AdminPanel from './components/AdminPanel';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import { useConversation } from './hooks/useConversation';
import type { Persona } from './types';
import { SouthAfricaFlag, ZuluFlag } from './components/icons';
import { businessConfig } from './config';

export default function App() {
  const [showDashboard, setShowDashboard] = useState(false);
  const conversationHook = useConversation();

  const handleToggleView = useCallback(() => {
    setShowDashboard(prev => !prev);
  }, []);

  const handleLoadPersona = useCallback((persona: Persona) => {
    conversationHook.loadPersona(persona);
    setShowDashboard(false);
  }, [conversationHook]);

  const handleReset = useCallback(() => {
    conversationHook.reset();
    setShowDashboard(false);
  }, [conversationHook]);

  return (
    <main className="bg-whatsapp-bg min-h-screen flex flex-col items-center justify-center font-sans p-4 relative bg-cover" style={{backgroundImage: "url('https://picsum.photos/seed/bg/1920/1080')"}}>
      <div className="absolute inset-0 bg-black bg-opacity-50"></div>
      <div className="relative w-full max-w-7xl flex flex-col lg:flex-row gap-4 z-10">
        <div className="flex-grow flex flex-col h-[90vh] max-h-[900px]">
          <header className="bg-whatsapp-green text-white p-3 rounded-t-lg flex justify-between items-center shadow-md">
            <div className="flex items-center gap-3">
              <img src={businessConfig.logoUrl} alt={`${businessConfig.name} Logo`} className="w-10 h-10 rounded-full" />
              <div>
                <h1 className="text-lg font-bold">{businessConfig.name} AI</h1>
                <p className="text-xs text-gray-200">Online</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
                {conversationHook.state.userLanguage === 'zu' ? <ZuluFlag /> : <SouthAfricaFlag />}
            </div>
          </header>
          
          {showDashboard ? (
            <AnalyticsDashboard />
          ) : (
            <ChatWindow conversationHook={conversationHook} />
          )}

        </div>
        
        <aside className="w-full lg:w-80 flex-shrink-0">
          <AdminPanel
            onToggleView={handleToggleView}
            isDashboardVisible={showDashboard}
            onLoadPersona={handleLoadPersona}
            onReset={handleReset}
          />
        </aside>
      </div>
       <footer className="relative text-white text-center mt-4 text-xs z-10">
        <p>This is a functional MVP demonstration. All data is session-based and not stored.</p>
      </footer>
    </main>
  );
}
