import React, { useState, useEffect, useRef } from 'react';
import { startElevatorMusic, stopElevatorMusic, playPop } from '../utils/soundEffects';

const GOOFY_MESSAGES = [
  '🐵 Asking the Monkey Council...',
  '🍌 Measuring Banana Energy...',
  '🦍 Contacting the Jungle CEO...',
  '🐧 Calling Madagascar...',
  '😂 Loading Memes...',
  '🎭 Summoning Cartoon Experts...',
  '🤖 AI is laughing uncontrollably...',
  '🍕 Feeding Pizza to the Algorithm...',
  '🦆 Interviewing Ducks...',
  '🐸 Asking Frogs for Approval...',
  '🦥 Waiting for the Sloth...',
  '🎪 Hiring Circus Judges...',
  '🍌 Calculating Banana IQ...',
  '🤣 Looking for Maximum Goofiness...'
];

const BANANA_STEPS = [10, 25, 50, 75, 100];

export default function Scanner({ image, onScanComplete }) {
  const [currentMessage, setCurrentMessage] = useState(GOOFY_MESSAGES[0]);
  const [progressIndex, setProgressIndex] = useState(0);
  
  const messageIntervalRef = useRef(null);
  const progressIntervalRef = useRef(null);

  useEffect(() => {
    // Start cartoon background elevator music when scanning begins
    startElevatorMusic();

    // Rotate funny scanning messages
    messageIntervalRef.current = setInterval(() => {
      const randomMsg = GOOFY_MESSAGES[Math.floor(Math.random() * GOOFY_MESSAGES.length)];
      setCurrentMessage(randomMsg);
      playPop();
    }, 900);

    // Step through the Banana progress
    progressIntervalRef.current = setInterval(() => {
      setProgressIndex((prev) => {
        if (prev < BANANA_STEPS.length - 1) {
          return prev + 1;
        } else {
          // Progress is 100%, scan is finished!
          clearInterval(progressIntervalRef.current);
          clearInterval(messageIntervalRef.current);
          stopElevatorMusic();
          onScanComplete();
          return prev;
        }
      });
    }, 1000);

    return () => {
      clearInterval(messageIntervalRef.current);
      clearInterval(progressIntervalRef.current);
      stopElevatorMusic();
    };
  }, [onScanComplete]);

  const currentProgress = BANANA_STEPS[progressIndex];

  return (
    <div className="scanner-container pop-in">
      <h2 className="scanner-header animate-wiggle">🤖 AI COMEDY SCANNER ACTIVE</h2>
      
      <div className="scanner-image-wrapper">
        <img src={image} alt="Selfie upload" className="scanner-selfie" />
        <div className="scanner-line"></div>
        <div className="scanner-grid"></div>
        <div className="scanner-laughing-emoji">😂</div>
      </div>
      
      <div className="scanner-status-box">
        <p className="scanner-msg">{currentMessage}</p>
        
        <div className="banana-progress-container">
          <div 
            className="banana-progress-bar" 
            style={{ width: `${currentProgress}%` }}
          />
          <span className="banana-progress-text">
            🍌 {currentProgress} Bananas Loaded
          </span>
        </div>
      </div>

      <div className="scanner-decorations">
        <span className="sc-emoji item-1">🐵</span>
        <span className="sc-emoji item-2">🍌</span>
        <span className="sc-emoji item-3">🤣</span>
        <span className="sc-emoji item-4">🍕</span>
      </div>
    </div>
  );
}
