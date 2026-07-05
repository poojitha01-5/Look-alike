import React, { useState, useEffect } from 'react';
import { playDuckQuack, playMonkeyChatter, playSqueakyToy } from '../utils/soundEffects';

export default function EasterEggs({ chaosLevel }) {
  const [activeEgg, setActiveEgg] = useState(null); // 'banana', 'sloth', 'duck', 'monkey', 'error'
  
  useEffect(() => {
    // Determine interval based on chaosLevel (faster chaos = more frequent easter eggs!)
    const baseInterval = 12000 / chaosLevel; 
    
    const triggerRandomEgg = () => {
      const eggs = ['banana', 'sloth', 'duck', 'monkey', 'error'];
      const randomEgg = eggs[Math.floor(Math.random() * eggs.length)];
      
      setActiveEgg(randomEgg);
      
      // Play associated funny cartoon sound
      if (randomEgg === 'duck') {
        playDuckQuack();
      } else if (randomEgg === 'monkey') {
        playMonkeyChatter();
      } else {
        playSqueakyToy();
      }

      // Automatically hide the easter egg after its animation finishes
      const duration = randomEgg === 'sloth' ? 8000 : 3000;
      setTimeout(() => {
        setActiveEgg(null);
      }, duration);
    };

    // Initial delay so it doesn't trigger immediately on load
    const timer = setInterval(triggerRandomEgg, baseInterval + Math.random() * 8000);

    return () => clearInterval(timer);
  }, [chaosLevel]);

  // Support manual surprise triggers via custom event listener
  useEffect(() => {
    const handleManualSurprise = () => {
      const eggs = ['banana', 'sloth', 'duck', 'monkey', 'error'];
      const randomEgg = eggs[Math.floor(Math.random() * eggs.length)];
      setActiveEgg(randomEgg);
      if (randomEgg === 'duck') playDuckQuack();
      else if (randomEgg === 'monkey') playMonkeyChatter();
      else playSqueakyToy();
      
      const duration = randomEgg === 'sloth' ? 8000 : 3000;
      setTimeout(() => setActiveEgg(null), duration);
    };

    window.addEventListener('trigger-surprise', handleManualSurprise);
    return () => window.removeEventListener('trigger-surprise', handleManualSurprise);
  }, []);

  return (
    <div className="easter-eggs-overlay-container">
      {/* 1. Dancing Banana */}
      {activeEgg === 'banana' && (
        <div className="egg-banana-walk animate-bounce">
          🍌
          <div className="speech-bubble-egg">LOOK AT ME GO!</div>
        </div>
      )}

      {/* 2. Slow Sloth */}
      {activeEgg === 'sloth' && (
        <div className="egg-sloth-crawl">
          🦥
          <div className="speech-bubble-egg sloth-bubble">Just... passing... through...</div>
        </div>
      )}

      {/* 3. Quack Approved Duck */}
      {activeEgg === 'duck' && (
        <div className="egg-duck-popup">
          🦆
          <div className="speech-bubble-egg duck-bubble">QUACK APPROVED!</div>
        </div>
      )}

      {/* 4. Monkey Hand Card Thief */}
      {activeEgg === 'monkey' && (
        <div className="egg-monkey-hand">
          🐵
          <div className="speech-bubble-egg monkey-bubble">GIMME THAT!</div>
        </div>
      )}

      {/* 5. Fake 404 Error */}
      {activeEgg === 'error' && (
        <div className="egg-error-popup pop-in">
          <div className="error-header">⚠️ WARNING: SYSTEM ERROR</div>
          <div className="error-body">
            <h3>ERROR 404</h3>
            <p>Too Much Goofiness Detected!</p>
            <div className="error-bar">RECALIBRATING BANANAS...</div>
          </div>
        </div>
      )}
    </div>
  );
}
