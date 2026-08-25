import React, { useState, useEffect, useRef } from 'react';
import App from './App';

export default function StartupContainer() {
  const [showVideo, setShowVideo] = useState<boolean>(true);
  const [showApp, setShowApp] = useState<boolean>(false);
  const [fadeVideoOut, setFadeVideoOut] = useState<boolean>(false);
  const [hasStarted, setHasStarted] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    // Check if Entry Animation is disabled in settings
    try {
      const savedSettings = localStorage.getItem('gemini_agent_settings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings);
        if (parsed.entryAnimation === false) {
          setShowVideo(false);
          setShowApp(true);
          return;
        }
      }
    } catch {
      // Ignore
    }

    // Wait approximately 1 second before starting video
    const timer = setTimeout(() => {
      setHasStarted(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  // Ensure autoplay with audio on launch
  useEffect(() => {
    if (hasStarted && videoRef.current) {
      const video = videoRef.current;
      video.muted = false;
      video.volume = 1.0;

      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // If browser policy restricts unmuted autoplay before user interaction,
          // play with mute first and unmute on the first interaction
          video.muted = true;
          video.play().catch(() => {});
        });
      }
    }
  }, [hasStarted]);

  // Unmute on first user touch/click anywhere during startup
  const handleInteraction = () => {
    if (videoRef.current) {
      videoRef.current.muted = false;
      videoRef.current.volume = 1.0;
      videoRef.current.play().catch(() => {});
    }
  };

  const handleVideoEnd = () => {
    setFadeVideoOut(true);
    setTimeout(() => {
      setShowVideo(false);
      setShowApp(true);
    }, 500);
  };

  if (showApp) {
    return <App />;
  }

  return (
    <>
      {showVideo && (
        <div
          onClick={handleInteraction}
          onTouchStart={handleInteraction}
          className={`fixed inset-0 bg-black overflow-hidden transition-opacity duration-500 z-[99999] cursor-pointer ${
            fadeVideoOut ? 'opacity-0' : 'opacity-100'
          }`}
          style={{
            position: 'fixed',
            inset: 0,
            width: '100vw',
            height: '100dvh',
            zIndex: 99999,
          }}
        >
          {hasStarted && (
            <video
              ref={videoRef}
              src="/jarvis_startup.mp4"
              autoPlay
              playsInline
              onEnded={handleVideoEnd}
              onError={handleVideoEnd}
              style={{
                position: 'fixed',
                inset: 0,
                width: '100vw',
                height: '100dvh',
                objectFit: 'cover',
                objectPosition: 'center',
                zIndex: 99999,
                border: 'none',
                margin: 0,
                padding: 0,
              }}
            />
          )}
        </div>
      )}

      {!showApp && !showVideo && <div className="h-full w-full bg-black" />}
    </>
  );
}
