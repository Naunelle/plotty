import type { Tone } from "../../model/staveScore.ts";

/** Leaves time to set everything up before the first tone. */
const LEAD = 0.1;
const FADE_IN = 0.03;
const TAIL = 0.05;
const NEARLY_SILENT = 0.001;

export interface Performance {
  /** How long ago the first tone started. */
  seconds: () => number;
  stop: () => void;
}

/** Plays tones with the browser's own synthesiser. */
export function playTones(tones: Tone[]): Performance {
  const audio = new AudioContext();
  void audio.resume();
  const zero = audio.currentTime + LEAD;
  for (const { wave, frequency, volume, start, length } of tones) {
    const from = zero + start;
    const tone = new OscillatorNode(audio, { type: wave, frequency });
    const loudness = new GainNode(audio, { gain: 0 });
    loudness.gain.setValueAtTime(0, from);
    loudness.gain.linearRampToValueAtTime(volume, from + FADE_IN);
    loudness.gain.exponentialRampToValueAtTime(NEARLY_SILENT, from + length);
    tone.connect(loudness).connect(audio.destination);
    tone.start(from);
    tone.stop(from + length + TAIL);
  }
  return {
    seconds: () => audio.currentTime - zero,
    // Silences everything that still sounds or waits for its turn.
    stop: () => void audio.close(),
  };
}
