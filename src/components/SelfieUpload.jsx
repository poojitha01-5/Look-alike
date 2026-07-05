import React, { useState, useRef, useEffect } from 'react';
import { playCameraClick, playBoing, playPop } from '../utils/soundEffects';

export default function SelfieUpload({ onImageSelected }) {
  const [dragActive, setDragActive] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  // Stop camera stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
      e.target.value = ''; // Reset file input value so selecting the same file works again
    }
  };

  const processFile = (file) => {
    if (!file.type.startsWith('image/')) {
      alert("Whoops! That doesn't look like a selfie. Emojis only accept images! 🐵");
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (event) => {
      playBoing();
      onImageSelected(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const startCamera = async () => {
    setCameraActive(true);
    setCameraError('');
    playPop();
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 640, height: 480 },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access failed: ", err);
      setCameraError("Camera blocked! Let us look at your goofy face by enabling camera permissions, or upload a file. 📸");
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      
      // Draw mirror image
      context.translate(canvas.width, 0);
      context.scale(-1, 1);
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      context.setTransform(1, 0, 0, 1, 0, 0); // Reset transform
      
      const dataUrl = canvas.toDataURL('image/jpeg');
      
      // Play Sound Shutter
      playCameraClick();
      
      // Flash animation trigger
      const flashEl = document.getElementById('camera-flash-overlay');
      if (flashEl) {
        flashEl.classList.add('flash-active');
        setTimeout(() => flashEl.classList.remove('flash-active'), 500);
      }
      
      setTimeout(() => {
        stopCamera();
        onImageSelected(dataUrl);
      }, 400);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="upload-wrapper">
      <div 
        className={`upload-card pop-in ${dragActive ? 'drag-active' : ''}`}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
      >
        {cameraActive ? (
          <div className="webcam-container">
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              className="webcam-feed"
              style={{ transform: 'scaleX(-1)' }} // Mirror view
            />
            <div className="webcam-controls">
              <button 
                type="button" 
                className="btn btn-primary btn-bounce" 
                onClick={capturePhoto}
              >
                📸 SNAP IT!
              </button>
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={stopCamera}
              >
                ❌ Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="upload-inner">
            <span className="upload-emoji animate-wiggle">📸</span>
            <h3 className="upload-title">DROP YOUR SELFIE HERE</h3>
            <p className="upload-subtitle">Or select a file from your device</p>
            
            <input 
              ref={fileInputRef}
              type="file" 
              className="file-input-hidden" 
              accept="image/*"
              onChange={handleChange}
            />
            
            <div className="button-group">
              <button 
                type="button" 
                className="btn btn-primary btn-bounce"
                onClick={onButtonClick}
              >
                📁 Choose File
              </button>
              <button 
                type="button" 
                className="btn btn-accent btn-bounce"
                onClick={startCamera}
              >
                🎥 Use Camera
              </button>
            </div>
            
            {cameraError && <p className="camera-error-msg">{cameraError}</p>}
            
            <p className="upload-legal">
              🤖 Not Scientific — Just Hilarious! Just For Fun 😂
            </p>
          </div>
        )}
      </div>
      
      {/* Offscreen Canvas for Snapshot */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
}
