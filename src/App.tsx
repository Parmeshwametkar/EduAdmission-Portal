/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import PublicPortal from './pages/PublicPortal';
import AuthPage from './pages/AuthPage';
import StudentDashboard from './pages/StudentDashboard';
import OfficerDashboard from './pages/OfficerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import SmartAiAssistant from './components/SmartAiAssistant';
import { MessageSquare, Sparkles } from 'lucide-react';

type RouteState = 'home' | 'auth' | 'dashboard';

export default function App() {
  const [route, setRoute] = useState<RouteState>('home');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authToken, setAuthToken] = useState<string>('');
  const [isAiOpen, setIsAiOpen] = useState(false);

  // Load persistent user session on boot
  useEffect(() => {
    const savedUser = localStorage.getItem('edu_user');
    const savedToken = localStorage.getItem('edu_token');
    if (savedUser && savedToken) {
      try {
        const parsed = JSON.parse(savedUser);
        setCurrentUser(parsed);
        setAuthToken(savedToken);
        setRoute('dashboard');
      } catch (error) {
        localStorage.removeItem('edu_user');
        localStorage.removeItem('edu_token');
      }
    }
  }, []);

  // Login session trigger
  const handleAuthSuccess = (user: any, token: string) => {
    setCurrentUser(user);
    setAuthToken(token);
    localStorage.setItem('edu_user', JSON.stringify(user));
    localStorage.setItem('edu_token', token);
    setRoute('dashboard');
  };

  // Sign out session trigger
  const handleLogout = () => {
    setCurrentUser(null);
    setAuthToken('');
    localStorage.removeItem('edu_user');
    localStorage.removeItem('edu_token');
    setRoute('home');
  };

  return (
    <div className="relative min-h-screen bg-gray-50 flex flex-col font-sans">
      
      {/* Dynamic Route Rendering */}
      {route === 'home' && (
        <PublicPortal onNavigate={(tgt) => setRoute(tgt as RouteState)} />
      )}

      {route === 'auth' && (
        <AuthPage 
          onAuthSuccess={handleAuthSuccess} 
          onBackToHome={() => setRoute('home')} 
        />
      )}

      {route === 'dashboard' && currentUser && (
        <>
          {currentUser.role === 'student' && (
            <StudentDashboard user={currentUser} onLogout={handleLogout} />
          )}
          {currentUser.role === 'officer' && (
            <OfficerDashboard user={currentUser} onLogout={handleLogout} />
          )}
          {currentUser.role === 'admin' && (
            <AdminDashboard user={currentUser} onLogout={handleLogout} />
          )}
        </>
      )}

      {/* Floating Smart AI Admissions Counselor Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsAiOpen(!isAiOpen)}
          className="p-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-2xl flex items-center space-x-2 border border-indigo-400 group cursor-pointer transition-all hover:scale-105"
          title="Consult AI Admissions Counselor"
          id="ai-counselor-fab"
        >
          <MessageSquare className="w-6 h-6 shrink-0 group-hover:rotate-12 transition-transform" />
          <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 font-bold text-xs whitespace-nowrap tracking-wide">
            Consult AI Counselor
          </span>
          <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping absolute top-0 right-0 border border-indigo-600" />
        </button>
      </div>

      {/* Slide-out smart counselor drawer */}
      <SmartAiAssistant isOpen={isAiOpen} onClose={() => setIsAiOpen(false)} />

    </div>
  );
}
