import React, { useState, useEffect } from 'react';
import FloatingBackground from './components/FloatingBackground';
import SelfieUpload from './components/SelfieUpload';
import Scanner from './components/Scanner';
import ResultsDisplay from './components/ResultsDisplay';
import EasterEggs from './components/EasterEggs';
import { setMutedState, getMutedState, playPop, playBoing, playSqueakyToy } from './utils/soundEffects';
import './App.css';

export default function App() {
  const [appState, setAppState] = useState('landing'); // 'landing', 'scanning', 'results'
  const [selfie, setSelfie] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [chaosLevel, setChaosLevel] = useState(1);

  // Initialize audio and theme settings from storage
  useEffect(() => {
    const savedMute = localStorage.getItem('cartoon-mute') === 'true';
    setIsMuted(savedMute);
    setMutedState(savedMute);

    const savedTheme = localStorage.getItem('cartoon-theme') === 'dark';
    setDarkMode(savedTheme);
    if (savedTheme) {
      document.body.classList.add('dark-mode');
    }
  }, []);

  const toggleMute = () => {
    const newMute = !isMuted;
    setIsMuted(newMute);
    setMutedState(newMute);
    localStorage.setItem('cartoon-mute', newMute.toString());
    
    // Play a tiny confirmation sound if unmuting
    if (!newMute) {
      setTimeout(() => playSqueakyToy(), 100);
    }
  };

  const toggleDarkMode = () => {
    const newTheme = !darkMode;
    setDarkMode(newTheme);
    playPop();
    if (newTheme) {
      document.body.classList.add('dark-mode');
      localStorage.setItem('cartoon-theme', 'dark');
    } else {
      document.body.classList.remove('dark-mode');
      localStorage.setItem('cartoon-theme', 'light');
    }
  };

  const handleImageSelected = (imageData) => {
    setSelfie(imageData);
    setAppState('scanning');
  };

  const handleScanFinished = () => {
    setAppState('results');
  };

  const handleReset = () => {
    setSelfie(null);
    setAppState('landing');
    setChaosLevel(1);
  };

  const triggerSurprise = () => {
    playBoing();
    // Dispatch custom event to trigger manual easter egg
    window.dispatchEvent(new CustomEvent('trigger-surprise'));
  };

  return (
    <div className="app-container">
      {/* Background Animated Floating Emojis */}
      <FloatingBackground chaosLevel={chaosLevel} />
      
      {/* Background Easter Eggs Manager */}
      <EasterEggs chaosLevel={chaosLevel} />

      {/* Screen flash overlay for webcam snaps */}
      <div id="camera-flash-overlay" className="flash-overlay" />

      {/* Comic Book Header */}
      <header className="app-header">
        <div className="logo-section" onClick={handleReset} style={{ cursor: 'pointer' }}>
          <span className="logo-icon animate-wiggle">😂</span>
          <span className="logo-text">CARTOON TWIN!</span>
        </div>
        
        <div className="header-controls">
          <button 
            type="button" 
            className="btn-icon-only" 
            title="Surprise Me!" 
            onClick={triggerSurprise}
          >
            🎉
          </button>
          <button 
            type="button" 
            className="btn-icon-only" 
            title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"} 
            onClick={toggleDarkMode}
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
          <button 
            type="button" 
            className="btn-icon-only" 
            title={isMuted ? "Unmute Sounds" : "Mute Sounds"} 
            onClick={toggleMute}
          >
            {isMuted ? '🔇' : '🔊'}
          </button>
        </div>
      </header>

      {/* Main Area */}
      <main className="app-main">
        {appState === 'landing' && (
          <>
            <div className="landing-hero animate-float">
              <div className="hero-emojis-cluster">
                <span>🍌</span>
                <span>🐵</span>
                <span>🤣</span>
              </div>
              <h1 className="hero-title">WHO'S YOUR CARTOON TWIN?</h1>
              <p className="hero-subtitle">
                Upload your selfie... We'll find your animal cousin, your cartoon sibling,
                and roast you harder than your best friend! 😂
              </p>
            </div>
            
            <SelfieUpload onImageSelected={handleImageSelected} />
          </>
        )}

        {appState === 'scanning' && (
          <Scanner image={selfie} onScanComplete={handleScanFinished} />
        )}

        {appState === 'results' && (
          <ResultsDisplay 
            image={selfie} 
            onReset={handleReset}
            chaosLevel={chaosLevel}
            setChaosLevel={setChaosLevel}
          />
        )}
      </main>

      {/* Comic Book Footer */}
      <footer className="app-footer">
        🍌 Just For Fun — Not Scientific — Just Hilarious! 😂
      </footer>
    </div>
  );
}
