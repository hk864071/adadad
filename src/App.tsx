/**
 * LISA Social Voice Game - Main App (Web Desktop Version)
 */
import { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';

// Stores
import { useUserStore, useAppStore, useRoomStore } from './stores';

// Lib
import { supabase, getProfile } from './lib/supabase';
import { setUserPresence, removeUserPresence } from './lib/firebase';

// Services
import { calculateLevel, calculateStage } from './services/evolutionService';

// Layout
import WebLayout from './components/WebLayout';

// Pages
import LoginPage from './pages/LoginPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import LobbyPage from './pages/LobbyPage';
import SpeakingRoomPage from './pages/SpeakingRoomPage';
import EvolutionChoicePage from './pages/EvolutionChoicePage';
import LeaderboardPage from './pages/LeaderboardPage';
import SkillsPage from './pages/SkillsPage';
import SettingsPage from './pages/SettingsPage';

// Components
import LevelUpModal from './components/LevelUpModal';

import './App.css';

function App() {
  // Stores
  const { user, setUser, isLoading, setLoading } = useUserStore();
  const { currentView, setView, activeTab, setActiveTab, showLevelUpModal, levelUpData, hideLevelUp } = useAppStore();
  const { currentRoom, leaveRoom: clearRoomState } = useRoomStore();

  // ==========================================
  // AUTH LISTENER
  // ==========================================
  useEffect(() => {
    // Check initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        const { data } = await getProfile(session.user.id);
        if (data) {
          setUser(data);
          setView('dashboard');
          setUserPresence(data.id, data.name, data.level);
        } else {
          setView('onboarding');
        }
      } else {
        setView('onboarding');
      }
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_IN' && session?.user) {
          const { data } = await getProfile(session.user.id);
          if (data) {
            setUser(data);
            setView('dashboard');
            setUserPresence(data.id, data.name, data.level);
          } else {
            setView('onboarding');
          }
        } else if (event === 'SIGNED_OUT') {
          if (user) {
            removeUserPresence(user.id);
          }
          setUser(null);
          setView('onboarding');
        }
      }
    );

    return () => {
      subscription.unsubscribe();
      if (user) {
        removeUserPresence(user.id);
      }
    };
  }, []);

  // ==========================================
  // HANDLERS
  // ==========================================



  // Enter room (go to lobby)
  const handleEnterRoom = () => {
    setView('lobby');
    setActiveTab('rooms');
  };

  // Join specific room
  const handleJoinRoom = (roomId: string) => {
    console.log('Joining room:', roomId);
    // Should ideally fetch room details here
    useRoomStore.getState().setRoom({ id: roomId, name: 'Room ' + roomId, topic: 'Free Conversation' });
    setView('room');
  };

  // Leave room
  const handleLeaveRoom = () => {
    clearRoomState();
    setView('lobby');
  };

  // Handle speaking time update (demo mode)
  const handleSpeakingTimeUpdate = (seconds: number) => {
    if (!user) return;

    const newTotalSeconds = user.total_seconds + seconds;
    const newLevel = calculateLevel(newTotalSeconds);
    const newStage = calculateStage(newLevel);

    // Check for level up
    if (newLevel > user.level) {
      useAppStore.getState().showLevelUp({
        previousLevel: user.level,
        newLevel,
        previousStage: user.stage,
        newStage,
      });

      // Check for stage 4 evolution choice
      if (newLevel >= 100 && user.level < 100 && !user.avatar_mode) {
        useUserStore.getState().updateStats({
          total_seconds: newTotalSeconds,
          level: newLevel,
          stage: newStage,
        });
        setView('evolution-choice');
        return;
      }
    }

    useUserStore.getState().updateStats({
      total_seconds: newTotalSeconds,
      level: newLevel,
      stage: newStage,
    });
  };

  // Evolution choice
  const handleEvolutionChoice = (mode: 'light' | 'dark') => {
    if (user) {
      useUserStore.getState().updateStats({ avatar_mode: mode });
    }
    setView('dashboard');
  };

  // Handle profile update
  const handleUpdateProfile = (data: { name?: string }) => {
    if (user && data.name) {
      useUserStore.getState().updateStats({ name: data.name });
      if (user.id) {
        // Also update in Firebase if connected
        setUserPresence(user.id, data.name, user.level);
      }
    }
  };

  // Handle logout
  const handleLogout = async () => {
    if (user) {
      removeUserPresence(user.id);
    }
    await supabase.auth.signOut();
    setUser(null);
    setView('onboarding');
  };

  // Tab change from WebLayout sidebar
  const handleWebTabChange = (tab: 'dashboard' | 'rooms' | 'leaderboard' | 'skills' | 'settings') => {
    setActiveTab(tab as typeof activeTab);
    switch (tab) {
      case 'dashboard':
        setView('dashboard');
        break;
      case 'rooms':
        setView('lobby');
        break;
      case 'leaderboard':
        setView('leaderboard');
        break;
      case 'skills':
        setView('skills');
        break;
      case 'settings':
        setView('settings');
        break;
      default:
        break;
    }
  };

  // Level up continue
  const handleLevelUpContinue = () => {
    hideLevelUp();
  };

  // ==========================================
  // DEMO CONTROLS
  // ==========================================


  // ==========================================
  // RENDER
  // ==========================================

  // Loading state
  if (isLoading) {
    return (
      <div className="app loading">
        <div className="loading-spinner">
          <div className="spinner" />
          <p>Loading LISA...</p>
        </div>
      </div>
    );
  }

  // Convert store user to component-compatible type
  const componentUser = user ? {
    id: user.id,
    name: user.name,
    totalSeconds: user.total_seconds,
    level: user.level,
    stage: user.stage,
    stars: user.stars,
    avatarMode: user.avatar_mode,
    streakDays: user.streak_days,
    role: user.role, // Add role here
    createdAt: new Date(user.created_at),
  } : null;

  // Get header title based on view
  const getHeaderTitle = () => {
    switch (currentView) {
      case 'dashboard': return 'Dashboard';
      case 'lobby': return 'Voice Rooms';
      case 'room': return currentRoom?.name || 'Speaking Room';
      default: return 'LISA';
    }
  };

  // Get active tab for WebLayout
  const getActiveWebTab = (): 'dashboard' | 'rooms' | 'leaderboard' | 'skills' | 'settings' => {
    if (currentView === 'dashboard') return 'dashboard';
    if (currentView === 'lobby' || currentView === 'room') return 'rooms';
    return 'dashboard';
  };

  return (
    <div className="app">
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: 'rgba(26, 26, 46, 0.95)',
            color: '#fff',
            border: '1px solid rgba(139, 92, 246, 0.3)',
          },
        }}
      />

      {/* Login / Auth (Replaces Onboarding) */}
      {currentView === 'onboarding' && !user && (
        <LoginPage />
      )}

      {/* Character Selection - After Login, Before Dashboard */}
      {currentView === 'character-selection' && user && (
        <OnboardingPage
          onEnterWorld={(name: string, role: 'student' | 'teacher', characterId?: string, tribeId?: string) => {
            // Update user with character selection
            if (characterId) {
              useUserStore.getState().updateStats({
                name,
                role,
                character_id: characterId,
                tribe_id: tribeId,
              });
            }
            setView('dashboard');
          }}
        />
      )}

      {/* Evolution Choice (no WebLayout) */}
      {currentView === 'evolution-choice' && (
        <EvolutionChoicePage onChoose={handleEvolutionChoice} />
      )}

      {/* Main App with WebLayout */}
      {user && currentView !== 'onboarding' && currentView !== 'evolution-choice' && currentView !== 'room' && (
        <WebLayout
          activeTab={getActiveWebTab()}
          onTabChange={handleWebTabChange}
          user={{ name: user.name, level: user.level, stage: user.stage }}
          headerTitle={getHeaderTitle()}
          onlineCount={1}
        >
          {currentView === 'dashboard' && componentUser && (
            <DashboardPage user={componentUser} onEnterRoom={handleEnterRoom} />
          )}

          {currentView === 'lobby' && componentUser && (
            <LobbyPage user={componentUser} onJoinRoom={handleJoinRoom} onBack={() => setView('dashboard')} />
          )}

          {currentView === 'leaderboard' && (
            <LeaderboardPage currentUserId={user.id} />
          )}

          {currentView === 'skills' && (
            <SkillsPage userLevel={user.level} totalMinutes={Math.floor(user.total_seconds / 60)} />
          )}

          {currentView === 'settings' && (
            <SettingsPage
              user={{ name: user.name, email: user.email, avatarMode: user.avatar_mode }}
              onLogout={handleLogout}
              onUpdateProfile={handleUpdateProfile}
            />
          )}
        </WebLayout>
      )}

      {/* Speaking Room (full screen, no WebLayout) */}
      {currentView === 'room' && (
        <SpeakingRoomPage
          roomName={currentRoom?.name || "The Alchemist's Tavern"}
          onLeave={handleLeaveRoom}
          onSpeakingTimeUpdate={handleSpeakingTimeUpdate}
        />
      )}

      {/* Level Up Modal */}
      {showLevelUpModal && levelUpData && (
        <LevelUpModal
          isOpen={showLevelUpModal}
          previousLevel={levelUpData.previousLevel}
          newLevel={levelUpData.newLevel}
          previousStage={levelUpData.previousStage}
          newStage={levelUpData.newStage}
          onContinue={handleLevelUpContinue}
        />
      )}


    </div>
  );
}

export default App;
