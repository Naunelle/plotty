import type { Tone } from "../../model/staveScore.ts";

/** Leaves time to set everything up before the first tone. */
const LEAD = 0.1;
const FADE_IN = 0.03;
const TAIL = 0.05;
const NEARLY_SILENT = 0.001;

export interface Performance {
  /** How long ago the first tone started. */
  seconds: () => number;
  /** Silences these threads, and lets the others sound. */
  mute: (threads: string[]) => void;
  stop: () => void;
}

/** Plays tones with the browser's own synthesiser. */
export function playTones(tones: Tone[]): Performance {
  const audio = new AudioContext();
  void audio.resume();
  const zero = audio.currentTime + LEAD;
  const outputs = new Map<string, GainNode>();
  const outputOf = (thread: string) => {
    const output = outputs.get(thread) ?? new GainNode(audio);
    if (!outputs.has(thread)) output.connect(audio.destination);
    outputs.set(thread, output);
    return output;
  };
  for (const { thread, wave, frequency, volume, start, length } of tones) {
    const from = zero + start;
    const tone = new OscillatorNode(audio, { type: wave, frequency });
    const loudness = new GainNode(audio, { gain: 0 });
    loudness.gain.setValueAtTime(0, from);
    loudness.gain.linearRampToValueAtTime(volume, from + FADE_IN);
    loudness.gain.exponentialRampToValueAtTime(NEARLY_SILENT, from + length);
    tone.connect(loudness).connect(outputOf(thread));
    tone.start(from);
    tone.stop(from + length + TAIL);
  }
  return {
    seconds: () => audio.currentTime - zero,
    mute: (threads) => {
      for (const [thread, { gain }] of outputs) gain.value = threads.includes(thread) ? 0 : 1;
    },
    // Silences everything that still sounds or waits for its turn.
    stop: () => void audio.close(),
  };
}
