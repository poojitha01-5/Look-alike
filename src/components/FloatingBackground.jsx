import React, { useMemo } from 'react';

const FLOATING_EMOJIS = ['🍌', '🐵', '✨', '🤣', '☁️', '🎈', '👀', '🍕', '🐥', '🎉'];

export default function FloatingBackground({ chaosLevel = 1 }) {
  // Generate a list of items once to avoid changing positions on re-renders
  const items = useMemo(() => {
    const arr = [];
    const count = 30; // Number of floating items
    for (let i = 0; i < count; i++) {
      const emoji = FLOATING_EMOJIS[Math.floor(Math.random() * FLOATING_EMOJIS.length)];
      const startLeft = Math.random() * 100; // 0 to 100%
      const duration = 10 + Math.random() * 20; // 10s to 30s
      const delay = -Math.random() * 25; // Negative delay so they start at different heights immediately
      const size = 1.2 + Math.random() * 2.5; // 1.2rem to 3.7rem
      const opacity = 0.2 + Math.random() * 0.4; // 20% to 60% opacity
      const rotateDir = Math.random() > 0.5 ? 360 : -360;
      
      arr.push({
        id: i,
        emoji,
        style: {
          left: `${startLeft}%`,
          animationDuration: `${duration / chaosLevel}s`, // moves faster when chaos increases!
          animationDelay: `${delay}s`,
          fontSize: `${size}rem`,
          opacity: opacity,
          '--rotate-deg': `${rotateDir}deg`,
        }
      });
    }
    return arr;
  }, [chaosLevel]);

  return (
    <div className="floating-bg-container">
      {items.map(item => (
        <span 
          key={item.id} 
          className="floating-emoji" 
          style={item.style}
        >
          {item.emoji}
        </span>
      ))}
    </div>
  );
}
