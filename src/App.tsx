import React, { useState, useEffect } from 'react';
import { ScreenState, PlayerProfile, StudentRecord } from './types';
import { HomeScreen } from './components/HomeScreen';
import { RegisterScreen } from './components/RegisterScreen';
import { InstructionsScreen } from './components/InstructionsScreen';
import { GameplayScreen } from './components/GameplayScreen';
import { ResultScreen } from './components/ResultScreen';
import { DashboardScreen } from './components/DashboardScreen';
import { soundManager } from './utils/audio';
import { getSavedProgress } from './utils/storage';

export default function App() {
  const [screen, setScreen] = useState<ScreenState>('home');
  const [playerProfile, setPlayerProfile] = useState<PlayerProfile | null>(null);
  const [activeRecord, setActiveRecord] = useState<StudentRecord | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [savedProgress, setSavedProgress] = useState<any | null>(null);

  useEffect(() => {
    const saved = getSavedProgress();
    if (saved && saved.player) {
      setSavedProgress(saved);
    }
  }, [screen]);

  const handleToggleMute = () => {
    const newMute = !isMuted;
    setIsMuted(newMute);
    soundManager.setMuted(newMute);
  };

  const handleRegisterProfile = (profile: PlayerProfile) => {
    setPlayerProfile(profile);
    setScreen('instructions');
  };

  const handleStartGameplay = () => {
    setScreen('gameplay');
  };

  const handleResumeGame = () => {
    if (savedProgress && savedProgress.player) {
      setPlayerProfile(savedProgress.player);
      setScreen('gameplay');
    }
  };

  const handleFinishGame = (record: StudentRecord) => {
    setActiveRecord(record);
    setScreen('result');
  };

  return (
    <div className="w-full min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-slate-950">
      {screen === 'home' && (
        <HomeScreen
          onStart={() => setScreen('register')}
          onViewInstructions={() => setScreen('instructions')}
          onViewDashboard={() => setScreen('dashboard')}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          savedProgress={!!savedProgress}
          onResumeGame={handleResumeGame}
        />
      )}

      {screen === 'register' && (
        <RegisterScreen
          onRegister={handleRegisterProfile}
          onBack={() => setScreen('home')}
          initialProfile={playerProfile}
        />
      )}

      {screen === 'instructions' && (
        <InstructionsScreen
          playerProfile={
            playerProfile || {
              fullName: 'ผู้เรียนทั่วไป',
              studentId: 'STD-001',
              classroom: 'กลุ่มเรียน 1',
              nickname: 'CyberAgent',
              avatarId: 'agent_cyber',
              mode: 'normal',
            }
          }
          onStartGameplay={handleStartGameplay}
          onBackToRegister={() => setScreen('register')}
        />
      )}

      {screen === 'gameplay' && playerProfile && (
        <GameplayScreen
          playerProfile={playerProfile}
          onFinishGame={handleFinishGame}
          onExitToMenu={() => setScreen('home')}
          savedState={savedProgress}
        />
      )}

      {screen === 'result' && activeRecord && (
        <ResultScreen
          record={activeRecord}
          onPlayAgain={() => setScreen('register')}
          onViewDashboard={() => setScreen('dashboard')}
        />
      )}

      {screen === 'dashboard' && (
        <DashboardScreen
          onBackToMenu={() => setScreen('home')}
          onStartNewGame={() => setScreen('register')}
        />
      )}
    </div>
  );
}
