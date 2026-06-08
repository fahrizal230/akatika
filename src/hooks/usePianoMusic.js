import { useCallback, useEffect, useRef, useState } from "react";

const MELODY = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46];

export function usePianoMusic() {
  const [enabled, setEnabled] = useState(false);
  const audioRef = useRef(null);
  const loopRef = useRef(null);
  const noteIndexRef = useRef(0);

  const getAudioContext = useCallback(() => {
    if (typeof window === "undefined") return null;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    if (!audioRef.current) {
      audioRef.current = new AudioContext();
    }
    if (audioRef.current.state === "suspended") {
      audioRef.current.resume();
    }
    return audioRef.current;
  }, []);

  const playTone = useCallback(
    (frequency, duration = 0.28, delay = 0, volume = 0.055) => {
      const ctx = getAudioContext();
      if (!ctx) return;

      const start = ctx.currentTime + delay;
      const oscillator = ctx.createOscillator();
      const harmonics = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      oscillator.type = "triangle";
      harmonics.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, start);
      harmonics.frequency.setValueAtTime(frequency * 2, start);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1800, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      oscillator.connect(filter);
      harmonics.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      oscillator.start(start);
      harmonics.start(start);
      oscillator.stop(start + duration + 0.04);
      harmonics.stop(start + duration + 0.04);
    },
    [getAudioContext],
  );

  const playClick = useCallback(() => {
    playTone(880, 0.08, 0, 0.035);
  }, [playTone]);

  const playCorrect = useCallback(() => {
    playTone(659.25, 0.12, 0, 0.06);
    playTone(783.99, 0.14, 0.1, 0.06);
    playTone(1046.5, 0.22, 0.2, 0.07);
  }, [playTone]);

  const playWrong = useCallback(() => {
    playTone(392, 0.16, 0, 0.045);
    playTone(329.63, 0.2, 0.13, 0.045);
  }, [playTone]);

  const stopLoop = useCallback(() => {
    if (loopRef.current) {
      clearInterval(loopRef.current);
      loopRef.current = null;
    }
  }, []);

  const startLoop = useCallback(() => {
    getAudioContext();
    if (loopRef.current) return;

    loopRef.current = setInterval(() => {
      const note = MELODY[noteIndexRef.current % MELODY.length];
      const isBass = noteIndexRef.current % 4 === 0;
      playTone(note, 0.35, 0, 0.035);
      if (isBass) playTone(note / 2, 0.45, 0.02, 0.025);
      noteIndexRef.current += 1;
    }, 460);
  }, [getAudioContext, playTone]);

  const toggleMusic = useCallback(() => {
    getAudioContext();
    setEnabled((value) => !value);
  }, [getAudioContext]);

  useEffect(() => {
    if (enabled) {
      startLoop();
    } else {
      stopLoop();
    }

    return stopLoop;
  }, [enabled, startLoop, stopLoop]);

  return {
    enabled,
    toggleMusic,
    playClick,
    playCorrect,
    playWrong,
  };
}
