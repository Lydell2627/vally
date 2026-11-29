
import React, { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { Howl } from 'howler';

interface AudioConfig {
  backgroundUrl?: string;
  backgroundVolume?: number;
  reelUrl?: string;
  reelVolume?: number;
}

interface AudioContextType {
  isPlaying: boolean;
  reelActive: boolean;
  togglePlay: () => void;
  pauseBg: () => void;
  resumeBg: () => void;
  playReel: () => void;
  stopReel: () => void;
  playSfx: (url: string, volume?: number) => void;
}

const AudioContext = createContext<AudioContextType | null>(null);

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudio must be used within an AudioProvider');
  }
  return context;
};

const DEFAULT_BG_VOLUME = 0.3;

export const AudioProvider: React.FC<{ children: React.ReactNode; audioConfig?: AudioConfig }> = ({
  children,
  audioConfig,
}) => {
  const bgUrl = audioConfig?.backgroundUrl;
  const bgVolume = audioConfig?.backgroundVolume ?? DEFAULT_BG_VOLUME;
  const reelUrl = audioConfig?.reelUrl;
  const reelVolume = audioConfig?.reelVolume ?? 0.8;

  const [isPlaying, setIsPlaying] = useState(false);
  const [reelActive, setReelActive] = useState(false);
  const bgHowlRef = useRef<Howl | null>(null);
  const reelHowlRef = useRef<Howl | null>(null);
  const isPlayingRef = useRef(false);
  const userPausedRef = useRef(false);

  // Keep ref in sync
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // Initialize background Howl when URL is available
  useEffect(() => {
    if (!bgUrl) return;

    // Clean up any previous instance first
    if (bgHowlRef.current) {
      bgHowlRef.current.stop();
      bgHowlRef.current.unload();
      bgHowlRef.current = null;
    }

    const bgHowl = new Howl({
      src: [bgUrl],
      html5: true,   // Stream instead of downloading entire file
      loop: true,
      volume: bgVolume,
      preload: true,
      onloaderror: (_id, err) => {
        console.error('Audio: bg load error', err);
      },
    });

    bgHowlRef.current = bgHowl;

    // If already playing (URL changed while music was on), resume
    if (isPlayingRef.current && !userPausedRef.current) {
      bgHowl.play();
    }

    return () => {
      bgHowl.stop();
      bgHowl.unload();
    };
  }, [bgUrl, bgVolume]);

  // Toggle play/pause — called by AudioPlayer button (requires user gesture)
  const togglePlay = useCallback(() => {
    const bg = bgHowlRef.current;
    if (!bg) return;

    if (isPlayingRef.current) {
      bg.fade(bg.volume(), 0, 400);
      bg.once('fade', () => bg.pause());
      setIsPlaying(false);
      userPausedRef.current = true;
    } else {
      bg.volume(0);
      bg.play();
      bg.fade(0, bgVolume, 900);
      setIsPlaying(true);
      userPausedRef.current = false;
    }
  }, [bgVolume]);

  // Pause background (for reel)
  const pauseBg = useCallback(() => {
    const bg = bgHowlRef.current;
    if (bg && isPlayingRef.current) {
      bg.fade(bg.volume(), 0, 500);
      bg.once('fade', () => bg.pause());
      setIsPlaying(false);
    }
  }, []);

  // Resume background after reel
  const resumeBg = useCallback(() => {
    const bg = bgHowlRef.current;
    if (bg && !isPlayingRef.current && !userPausedRef.current) {
      bg.volume(0);
      bg.play();
      bg.fade(0, bgVolume, 900);
      setIsPlaying(true);
    }
  }, [bgVolume]);

  // Play reel audio — lazy-load on demand (not preloaded at page load)
  const playReel = useCallback(() => {
    if (!reelUrl) return;

    // Stop existing reel if any
    if (reelHowlRef.current) {
      reelHowlRef.current.stop();
      reelHowlRef.current.unload();
    }

    const reel = new Howl({
      src: [reelUrl],
      html5: true,
      loop: false,
      volume: 0,
    });
    reelHowlRef.current = reel;
    reel.play();
    reel.fade(0, reelVolume, 700);
    setReelActive(true);
  }, [reelUrl, reelVolume]);

  // Stop reel audio
  const stopReel = useCallback(() => {
    const reel = reelHowlRef.current;
    if (reel) {
      reel.fade(reel.volume(), 0, 400);
      reel.once('fade', () => {
        reel.stop();
        reel.unload();
      });
      reelHowlRef.current = null;
    }
    setReelActive(false);
  }, []);

  // Play a one-shot SFX
  const playSfx = useCallback((url: string, volume: number = 0.4) => {
    const sfx = new Howl({
      src: [url],
      html5: true,
      volume,
      loop: false,
    });
    sfx.play();
    sfx.on('end', () => sfx.unload());
  }, []);

  return (
    <AudioContext.Provider value={{ isPlaying, reelActive, togglePlay, pauseBg, resumeBg, playReel, stopReel, playSfx }}>
      {children}
    </AudioContext.Provider>
  );
};
