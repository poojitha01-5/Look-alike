// Cartoon Sound Effects Synthesizer using Web Audio API
// This allows the app to have rich sound effects without downloading large audio files.

let audioCtx = null;
let isMuted = false;
let elevatorInterval = null;

function getAudioContext() {
  if (isMuted) return null;
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export const setMutedState = (mute) => {
  isMuted = mute;
  if (mute && audioCtx) {
    if (audioCtx.state === 'running') {
      audioCtx.suspend();
    }
    stopElevatorMusic();
  } else if (!mute && audioCtx) {
    audioCtx.resume();
  }
};

export const getMutedState = () => isMuted;

// 1. Camera Click: Shutter snap (white noise burst + high frequency pop)
export const playCameraClick = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  
  // Noise buffer for the shutter snap
  const bufferSize = ctx.sampleRate * 0.1; // 100ms
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  
  const noiseNode = ctx.createBufferSource();
  noiseNode.buffer = buffer;
  
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1000, now);
  filter.Q.setValueAtTime(2, now);
  
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.3, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
  
  noiseNode.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  
  noiseNode.start(now);
  noiseNode.stop(now + 0.1);

  // Add a metallic click
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(4000, now);
  osc.frequency.exponentialRampToValueAtTime(200, now + 0.04);
  
  oscGain.gain.setValueAtTime(0.15, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
  
  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.05);
};

// 2. Boing: Classic cartoon upward swept spring
export const playBoing = () => {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  
  osc.type = 'triangle';
  // Sweep frequency from 130Hz to 600Hz
  osc.frequency.setValueAtTime(130, now);
  osc.frequency.quadraticRampToValueAtTime(650, now + 0.4);
  
  // Fast volume envelope
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.3, now + 0.05);
  gain.gain.setValueAtTime(0.3, now + 0.1);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
  
  // Subtle vibrato
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.value = 16; // 16Hz wobble
  lfoGain.gain.value = 15; // frequency range wobble
  
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);
  
  osc.connect(gain);
  gain.connect(ctx.destination);
  
  lfo.start(now);
  osc.start(now);
  
  lfo.stop(now + 0.4);
  osc.stop(now + 0.4);
};

// 3. Pop: Quick bubble pop
export const playPop = () => {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, now);
  osc.frequency.exponentialRampToValueAtTime(1500, now + 0.08);

  gain.gain.setValueAtTime(0.4, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.09);
};

// 4. Air Horn: Detuned sawtooth synthesis
export const playAirHorn = () => {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const duration = 0.8;

  const frequencies = [200, 203, 398, 403, 600];
  const oscillators = [];
  const masterGain = ctx.createGain();
  
  masterGain.gain.setValueAtTime(0, now);
  masterGain.gain.linearRampToValueAtTime(0.25, now + 0.05);
  masterGain.gain.setValueAtTime(0.25, now + duration - 0.15);
  masterGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  frequencies.forEach(freq => {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = freq;
    
    // Slight pitch bend down at the end
    osc.frequency.setValueAtTime(freq, now + duration - 0.3);
    osc.frequency.linearRampToValueAtTime(freq * 0.9, now + duration);
    
    osc.connect(masterGain);
    osc.start(now);
    osc.stop(now + duration);
    oscillators.push(osc);
  });

  // Filter out harsh highs
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 2500;
  
  masterGain.connect(filter);
  filter.connect(ctx.destination);
};

// 5. Duck Quack: Nasal wah-wah quack
export const playDuckQuack = () => {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const duration = 0.25;

  const osc = ctx.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(220, now); // A3 pitch

  // Bandpass filter to create nasal tone
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  // Sweep filter frequency to create the "quack/wah"
  filter.frequency.setValueAtTime(400, now);
  filter.frequency.exponentialRampToValueAtTime(1800, now + 0.08);
  filter.frequency.exponentialRampToValueAtTime(500, now + duration);
  filter.Q.setValueAtTime(3, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.3, now + 0.03);
  gain.gain.setValueAtTime(0.3, now + duration - 0.05);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration);
};

// 6. Monkey Chatter: Quick chirping sounds
export const playMonkeyChatter = () => {
  const ctx = getAudioContext();
  if (!ctx) return;
  
  let now = ctx.currentTime;
  const chirps = 4;
  
  for (let i = 0; i < chirps; i++) {
    const start = now + i * 0.12;
    const dur = 0.08;
    
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(600, start);
    osc.frequency.exponentialRampToValueAtTime(1800, start + dur);
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.25, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + dur);
  }
};

// 7. Magic Sparkle: Scaling rapid clean tones
export const playMagicSparkle = () => {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  
  const scale = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98, 2093.00]; // C5, E5, G5, C6, E6, G6, C7
  
  scale.forEach((freq, index) => {
    const time = now + index * 0.06;
    const dur = 0.2;
    
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.12, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    
    // Add subtle panning for extra magic
    const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.value = (index / (scale.length - 1)) * 2 - 1; // Pan left to right
      osc.connect(panner);
      panner.connect(gain);
    } else {
      osc.connect(gain);
    }
    
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + dur);
  });
};

// 8. Drum Roll & Crash
export const playDrumRoll = () => {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  
  // 1. Roll: Rapid low-freq pulses
  const rollDuration = 1.0;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(80, now);
  
  // AM modulation for the roll speed
  const mod = ctx.createOscillator();
  const modGain = ctx.createGain();
  mod.frequency.value = 18; // 18 hits per second
  modGain.gain.value = 40;
  
  mod.connect(modGain);
  modGain.connect(osc.frequency);
  
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.2, now + 0.2);
  gain.gain.linearRampToValueAtTime(0.2, now + rollDuration - 0.1);
  gain.gain.exponentialRampToValueAtTime(0.001, now + rollDuration);
  
  osc.connect(gain);
  gain.connect(ctx.destination);
  
  mod.start(now);
  osc.start(now);
  
  mod.stop(now + rollDuration);
  osc.stop(now + rollDuration);
  
  // 2. Crash at the end
  const crashTime = now + rollDuration - 0.05;
  const bufferSize = ctx.sampleRate * 0.5; // 500ms crash
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  
  const crashSource = ctx.createBufferSource();
  crashSource.buffer = buffer;
  
  const crashFilter = ctx.createBiquadFilter();
  crashFilter.type = 'highpass';
  crashFilter.frequency.value = 1200;
  
  const crashGain = ctx.createGain();
  crashGain.gain.setValueAtTime(0.25, crashTime);
  crashGain.gain.exponentialRampToValueAtTime(0.001, crashTime + 0.45);
  
  crashSource.connect(crashFilter);
  crashFilter.connect(crashGain);
  crashGain.connect(ctx.destination);
  
  crashSource.start(crashTime);
  crashSource.stop(crashTime + 0.5);
};

// 9. Kids Cheering: Group of bright swept chords
export const playKidsCheering = () => {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const duration = 1.5;
  
  // White noise for crowd wash
  const bufferSize = ctx.sampleRate * duration;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(800, now);
  filter.frequency.linearRampToValueAtTime(1500, now + duration);
  filter.Q.value = 1.5;
  
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0, now);
  noiseGain.gain.linearRampToValueAtTime(0.15, now + 0.2);
  noiseGain.gain.setValueAtTime(0.15, now + duration - 0.5);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  
  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + duration);
  
  // Whistles/Squeals in the background
  const whistleFreqs = [880, 1046.5, 1318.5];
  whistleFreqs.forEach((freq, idx) => {
    const delay = now + idx * 0.15;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, delay);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.5, delay + 0.5);
    
    const wGain = ctx.createGain();
    wGain.gain.setValueAtTime(0, delay);
    wGain.gain.linearRampToValueAtTime(0.08, delay + 0.05);
    wGain.gain.exponentialRampToValueAtTime(0.001, delay + 0.5);
    
    osc.connect(wGain);
    wGain.connect(ctx.destination);
    osc.start(delay);
    osc.stop(delay + 0.5);
  });
};

// 10. Crowd Laughing: Funny laughing bursts
export const playCrowdLaugh = () => {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  
  // Laughing bursts (e.g. 5 fast chuckles)
  const chuckles = [
    { start: 0, pitch: 220 },
    { start: 0.12, pitch: 240 },
    { start: 0.24, pitch: 230 },
    { start: 0.36, pitch: 260 },
    { start: 0.48, pitch: 210 }
  ];
  
  chuckles.forEach(c => {
    const time = now + c.start;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(c.pitch, time);
    osc.frequency.exponentialRampToValueAtTime(c.pitch * 0.6, time + 0.1);
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.15, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(time);
    osc.stop(time + 0.12);
  });
};

// 11. Slide Whistle
export const playSlideWhistle = (up = true) => {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const dur = 0.5;
  
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  
  osc.type = 'sine';
  if (up) {
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(900, now + dur);
  } else {
    osc.frequency.setValueAtTime(900, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + dur);
  }
  
  gain.gain.setValueAtTime(0.2, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
  
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur);
};

// 12. Squeaky Toy
export const playSqueakyToy = () => {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  
  // Toy squeak is short and high-pitched
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1000, now);
  osc.frequency.linearRampToValueAtTime(1200, now + 0.08);
  osc.frequency.linearRampToValueAtTime(900, now + 0.15);
  
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.25, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
  
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.16);
};

// 13. Background Elevator Music: A simple synthesizer loop playing a cartoon theme
export const startElevatorMusic = () => {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  
  stopElevatorMusic(); // prevent duplicates
  
  let beatIndex = 0;
  
  // Cheerful, goofy melody notes (frequency values)
  // C4, E4, G4, A4, G4, E4, C4...
  const melody = [
    261.63, 0, 329.63, 0, 392.00, 392.00, 440.00, 392.00,
    349.23, 0, 329.63, 0, 293.66, 0, 261.63, 0
  ];
  
  const bass = [
    130.81, 130.81, 164.81, 164.81, 196.00, 196.00, 220.00, 196.00,
    174.61, 174.61, 164.81, 164.81, 146.83, 146.83, 130.81, 130.81
  ];

  const playStep = () => {
    const now = ctx.currentTime;
    
    // Play melody note
    const melFreq = melody[beatIndex % melody.length];
    if (melFreq > 0) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(melFreq, now);
      
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.25);
    }
    
    // Play bass note on even beats
    if (beatIndex % 2 === 0) {
      const bassFreq = bass[beatIndex % bass.length];
      const oscB = ctx.createOscillator();
      const gainB = ctx.createGain();
      oscB.type = 'sine';
      oscB.frequency.setValueAtTime(bassFreq, now);
      
      gainB.gain.setValueAtTime(0.08, now);
      gainB.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      
      oscB.connect(gainB);
      gainB.connect(ctx.destination);
      oscB.start(now);
      oscB.stop(now + 0.4);
    }
    
    // Soft high-hat sound (short noise click)
    if (beatIndex % 4 === 2) {
      const noise = ctx.createBufferSource();
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.015, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      noise.buffer = buffer;
      
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 8000;
      
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.012, now);
      nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.012);
      
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.015);
    }
    
    beatIndex++;
  };

  // Run the sequencer loop every 250ms (120 BPM)
  elevatorInterval = setInterval(playStep, 250);
};

export const stopElevatorMusic = () => {
  if (elevatorInterval) {
    clearInterval(elevatorInterval);
    elevatorInterval = null;
  }
};
