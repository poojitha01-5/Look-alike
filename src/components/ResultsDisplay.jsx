import React, { useState, useEffect, useRef } from 'react';
import { 
  playDrumRoll, playKidsCheering, playMonkeyChatter, 
  playMagicSparkle, playCrowdLaugh, playAirHorn, 
  playSlideWhistle, playSqueakyToy, playBoing
} from '../utils/soundEffects';
import { ANIMALS, CHARACTERS, ROASTS } from '../utils/database';

// Typewriter component for writing out roasts
function TypeWriter({ text, speed = 30, onComplete }) {
  const [displayedText, setDisplayedText] = useState('');
  
  useEffect(() => {
    setDisplayedText('');
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        // Safe updates
        setDisplayedText(prev => prev + text.charAt(i));
        i++;
      } else {
        clearInterval(interval);
        if (onComplete) onComplete();
      }
    }, speed);
    
    return () => clearInterval(interval);
  }, [text, speed]);

  return <span>{displayedText}</span>;
}

export default function ResultsDisplay({ image, onReset, chaosLevel, setChaosLevel }) {
  const [isRevealing, setIsRevealing] = useState(true);
  const [revealStep, setRevealStep] = useState(0); // 0: Drumroll, 1: Flash, 2: Cards Visible

  const [animal, setAnimal] = useState(null);
  const [character, setCharacter] = useState(null);
  const [animalSimilarity, setAnimalSimilarity] = useState(90);
  const [characterSimilarity, setCharacterSimilarity] = useState(90);
  const [roasts, setRoasts] = useState([]);
  
  // Custom stats
  const [bananaEnergy, setBananaEnergy] = useState(300);
  const [dramaLevel, setDramaLevel] = useState(999);

  const canvasRef = useRef(null);
  const confettiParticles = useRef([]);

  // Generate random data on mount
  useEffect(() => {
    rollNewResults();
  }, []);

  const rollNewResults = () => {
    const randomAnimal = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
    const randomCharacter = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
    
    setAnimal(randomAnimal);
    setCharacter(randomCharacter);
    
    setAnimalSimilarity(Math.floor(80 + Math.random() * 20));
    setCharacterSimilarity(Math.floor(80 + Math.random() * 20));
    
    // Select 10-12 random unique roasts
    const shuffled = [...ROASTS].sort(() => 0.5 - Math.random());
    setRoasts(shuffled.slice(0, 11));

    // Randomize scores
    setBananaEnergy(Math.floor(500 + Math.random() * 1500));
    setDramaLevel(Math.floor(1000 + Math.random() * 9000));
  };

  // Game show reveal trigger sequence
  useEffect(() => {
    if (isRevealing) {
      setRevealStep(0);
      playDrumRoll();
      
      // Shake screen body
      document.body.classList.add('screen-shake-active');

      // 1s Drum Roll -> Shutter Flash
      const timer1 = setTimeout(() => {
        document.body.classList.remove('screen-shake-active');
        setRevealStep(1); // flash
        
        // Trigger Flash
        const flashOverlay = document.getElementById('camera-flash-overlay');
        if (flashOverlay) {
          flashOverlay.classList.add('flash-active');
          setTimeout(() => flashOverlay.classList.remove('flash-active'), 500);
        }
        
        playKidsCheering();
        initConfetti();
        
        // Final Reveal
        const timer2 = setTimeout(() => {
          setRevealStep(2);
          setIsRevealing(false);
          playMagicSparkle();
          setTimeout(() => playMonkeyChatter(), 400);
          setTimeout(() => playCrowdLaugh(), 1200);
        }, 300);
        
        return () => clearTimeout(timer2);
      }, 1200);

      return () => {
        clearTimeout(timer1);
        document.body.classList.remove('screen-shake-active');
      };
    }
  }, [isRevealing]);

  // Confetti Physics engine
  const initConfetti = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const colors = ['#ffd214', '#ff6b35', '#9c27b0', '#00bbf9', '#00f5d4', '#ff477e'];
    const shapes = ['circle', 'star', 'banana'];
    const particles = [];
    
    // Create 150 particles shooting up from the bottom
    for (let i = 0; i < 150; i++) {
      particles.push({
        x: canvas.width / 2 + (Math.random() - 0.5) * 100,
        y: canvas.height + 20,
        vx: (Math.random() - 0.5) * 20,
        vy: -15 - Math.random() * 20,
        size: 5 + Math.random() * 15,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        gravity: 0.4,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10,
        opacity: 1
      });
    }
    
    confettiParticles.current = particles;
  };

  useEffect(() => {
    let animationId;
    const canvas = canvasRef.current;
    
    const updateConfetti = () => {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const particles = confettiParticles.current;
      
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        
        if (p.vy > 0) {
          p.opacity -= 0.01;
        }
        
        if (p.opacity <= 0 || p.x < 0 || p.x > canvas.width || p.y > canvas.height) {
          particles.splice(i, 1);
          continue;
        }
        
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'banana') {
          // Draw a cartoon crescent banana
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size / 2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0.2 * Math.PI, 0.8 * Math.PI);
          ctx.stroke();
          // Draw banana ends
          ctx.fillStyle = '#4a2f0f';
          ctx.beginPath();
          ctx.arc(p.size * Math.cos(0.2 * Math.PI), p.size * Math.sin(0.2 * Math.PI), 2, 0, Math.PI*2);
          ctx.arc(p.size * Math.cos(0.8 * Math.PI), p.size * Math.sin(0.8 * Math.PI), 2, 0, Math.PI*2);
          ctx.fill();
        } else {
          // Star
          ctx.beginPath();
          for (let j = 0; j < 5; j++) {
            ctx.lineTo(Math.cos(((18 + j * 72) * Math.PI) / 180) * p.size, -Math.sin(((18 + j * 72) * Math.PI) / 180) * p.size);
            ctx.lineTo(Math.cos(((54 + j * 72) * Math.PI) / 180) * (p.size / 2), -Math.sin(((54 + j * 72) * Math.PI) / 180) * (p.size / 2));
          }
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      
      if (particles.length > 0) {
        animationId = requestAnimationFrame(updateConfetti);
      }
    };
    
    if (revealStep === 2) {
      updateConfetti();
    }
    
    return () => cancelAnimationFrame(animationId);
  }, [revealStep]);

  // Button interaction handlers
  const handleRerollRoasts = () => {
    playSlideWhistle(true);
    const shuffled = [...ROASTS].sort(() => 0.5 - Math.random());
    setRoasts(shuffled.slice(0, 11));
  };

  const handleRerollAnimal = () => {
    playMonkeyChatter();
    const randomAnimal = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
    setAnimal(randomAnimal);
    setAnimalSimilarity(Math.floor(80 + Math.random() * 20));
  };

  const handleRerollCharacter = () => {
    playMagicSparkle();
    const randomCharacter = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
    setCharacter(randomCharacter);
    setCharacterSimilarity(Math.floor(80 + Math.random() * 20));
  };

  const handleRerollAll = () => {
    playAirHorn();
    rollNewResults();
    initConfetti();
  };

  const handleIncreaseChaos = () => {
    playSqueakyToy();
    setChaosLevel(prev => Math.min(prev + 1, 5));
    document.body.classList.add('screen-shake-active');
    setTimeout(() => document.body.classList.remove('screen-shake-active'), 500);
  };

  const handleMaxChaos = () => {
    playAirHorn();
    playMonkeyChatter();
    setChaosLevel(5);
    // Huge screen shake
    document.body.classList.add('screen-shake-active');
    setTimeout(() => document.body.classList.remove('screen-shake-active'), 1500);
  };

  if (revealStep < 2) {
    return (
      <div className="reveal-loading-screen">
        <h1 className="reveal-roll-text animate-wiggle">🥁 DRUM ROLL PLEASE... 🥁</h1>
        <div className="game-reveal-box">
          <div className="reveal-scanner-circle">
            <img src={image} alt="Target face" className="reveal-avatar" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="results-container pop-in">
      <canvas ref={canvasRef} className="confetti-canvas" />
      
      <div className="results-header-box">
        <h1 className="results-main-title animate-bounce">👑 THE RESULTS ARE IN! 👑</h1>
        <p className="results-banner-tag">😂 AI Comedy Match — Just For Fun 🍌</p>
      </div>

      <div className="results-grid">
        {/* User image card */}
        <div className="card user-photo-card animate-float">
          <div className="card-header border-orange">📸 THE GOOFY TARGET</div>
          <div className="card-body">
            <img src={image} alt="Selfie" className="results-selfie" />
            <div className="badge bg-orange">CERTIFIED GOOFBALL</div>
          </div>
        </div>

        {/* Animal Twin Card */}
        {animal && (
          <div className="card twin-card animate-float" style={{ animationDelay: '0.2s' }}>
            <div className="card-header border-yellow">🐵 YOUR ANIMAL TWIN</div>
            <div className="card-body">
              <span className="twin-emoji animate-wiggle">{animal.emoji}</span>
              <h2 className="twin-name">{animal.name}</h2>
              <div className="badge bg-yellow">{animal.badge}</div>
              <p className="twin-desc">{animal.desc}</p>
              <div className="similarity-meter">
                <span className="similarity-label">Similarity:</span>
                <span className="similarity-value">{animalSimilarity}%</span>
              </div>
            </div>
          </div>
        )}

        {/* Character Twin Card */}
        {character && (
          <div className="card twin-card animate-float" style={{ animationDelay: '0.4s' }}>
            <div className="card-header border-purple">🎭 FICTIONAL CHARACTER TWIN</div>
            <div className="card-body">
              <span className="twin-emoji animate-wiggle">{character.emoji}</span>
              <h2 className="twin-name">{character.name}</h2>
              <div className="badge bg-purple">{character.badge}</div>
              <p className="twin-desc">{character.desc}</p>
              <div className="similarity-meter">
                <span className="similarity-label">Similarity:</span>
                <span className="similarity-value">{characterSimilarity}%</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Goofiness dashboard */}
      <div className="card stats-card pop-in">
        <div className="card-header border-blue">🍌 GOOFINESS REPORT CARD</div>
        <div className="card-body grid-stats">
          <div className="stat-item">
            <span className="stat-emoji">🍌</span>
            <span className="stat-val">{bananaEnergy}%</span>
            <span className="stat-lbl">Banana Energy</span>
          </div>
          <div className="stat-item">
            <span className="stat-emoji">🔥</span>
            <span className="stat-val">{chaosLevel * 200}%</span>
            <span className="stat-lbl">Chaos Level</span>
          </div>
          <div className="stat-item">
            <span className="stat-emoji">📈</span>
            <span className="stat-val">MAXIMUM</span>
            <span className="stat-lbl">Goofy Meter</span>
          </div>
          <div className="stat-item">
            <span className="stat-emoji">👽</span>
            <span className="stat-val">∞</span>
            <span className="stat-lbl">NPC Energy</span>
          </div>
          <div className="stat-item">
            <span className="stat-emoji">🎟️</span>
            <span className="stat-val">APPROVED</span>
            <span className="stat-lbl">Zoo Membership</span>
          </div>
          <div className="stat-item">
            <span className="stat-emoji">⚡</span>
            <span className="stat-val">LEGENDARY</span>
            <span className="stat-lbl">Cartoon Power</span>
          </div>
          <div className="stat-item">
            <span className="stat-emoji">🔥</span>
            <span className="stat-val">{dramaLevel}%</span>
            <span className="stat-lbl">Drama Level</span>
          </div>
          <div className="stat-item">
            <span className="stat-emoji">🐒</span>
            <span className="stat-val">YES</span>
            <span className="stat-lbl">Main Character</span>
          </div>
        </div>
      </div>

      {/* Roast Report Board */}
      <div className="card roasts-card pop-in">
        <div className="card-header border-green">🔥 THE WHOLESOME ROAST REPORT</div>
        <div className="card-body roasts-list">
          {roasts.map((roast, index) => (
            <div key={index} className="roast-bubble">
              <span className="roast-number">🔥 #{index + 1}</span>
              <p className="roast-text">
                <TypeWriter text={roast} speed={25} />
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Action Controls */}
      <div className="controls-box">
        <h3 className="controls-title">🎮 INTERACTIVE CHAOS CONTROLS</h3>
        <div className="button-grid">
          <button 
            type="button" 
            className="btn btn-primary btn-bounce" 
            onClick={handleRerollRoasts}
          >
            🍌 Roast Me Again
          </button>
          <button 
            type="button" 
            className="btn btn-accent btn-bounce" 
            onClick={handleRerollAnimal}
          >
            🐵 New Animal Twin
          </button>
          <button 
            type="button" 
            className="btn btn-purple btn-bounce" 
            onClick={handleRerollCharacter}
          >
            🎭 New Character Twin
          </button>
          <button 
            type="button" 
            className="btn btn-green btn-bounce" 
            onClick={handleRerollAll}
          >
            🎲 Random Everything
          </button>
          <button 
            type="button" 
            className="btn btn-orange btn-bounce" 
            onClick={handleIncreaseChaos}
          >
            🤣 Increase Chaos
          </button>
          <button 
            type="button" 
            className="btn btn-red btn-bounce btn-glow" 
            onClick={handleMaxChaos}
          >
            💥 MAXIMUM CHAOS MODE
          </button>
          <button 
            type="button" 
            className="btn btn-secondary" 
            onClick={() => {
              playBoing();
              onReset();
            }}
          >
            📸 Upload Another Selfie
          </button>
        </div>
      </div>
    </div>
  );
}
