/* What Staves sounds like. Each scene is a beat, and a higher note is more intense. */
import { INTENSITY } from "./intensity.ts";
import type { StaveChart } from "./staves.ts";
import { THREAD_ROLES } from "./thread.ts";

export interface Scale {
  id: string;
  label: string;
  /** The note of each intensity, in semitones above middle C. */
  semitones: number[];
}

export const SCALES: Scale[] = [
  { id: "maj", label: "Major", semitones: [0, 2, 4, 5, 7, 9, 11, 12, 14] },
  { id: "min", label: "Minor", semitones: [0, 2, 3, 5, 7, 8, 10, 12, 14] },
];

/** In beats a minute. */
export const TEMPO = { slowest: 60, fastest: 180, start: 100 };

const MIDDLE_C = 261.63;

/** Threads take turns with these. The rougher ones are quieter, to sound as loud. */
const VOICES = [
  { wave: "triangle", loudness: 1 },
  { wave: "sine", loudness: 1 },
  { wave: "square", loudness: 0.5 },
  { wave: "sawtooth", loudness: 0.5 },
] as const;

/** The end of a thread is louder, and rings on. */
const END = { beats: 2, volume: 0.2 };
const OTHER = { beats: 0.9, volume: 0.12 };

export interface Tone {
  wave: (typeof VOICES)[number]["wave"];
  /** In hertz. */
  frequency: number;
  volume: number;
  /** In seconds. */
  start: number;
  length: number;
}

export interface Score {
  tones: Tone[];
  /** The length of a beat in seconds, and how many there are until the last tone ends. */
  beat: number;
  beats: number;
}

interface Playing {
  scale: Scale;
  /** Beats in a minute. */
  tempo: number;
  isMuted: (thread: string) => boolean;
}

export function staveScore(
  { staves, columns }: Pick<StaveChart, "staves" | "columns">,
  { scale, tempo, isMuted }: Playing,
): Score {
  const beat = 60 / tempo;
  const { lowest, step, unset } = INTENSITY;
  return {
    beat,
    beats: columns.length + 1,
    tones: staves.flatMap(({ name, notes }, i) => {
      if (isMuted(name)) return [];
      const { wave, loudness } = VOICES[i % VOICES.length];
      return notes.map(({ intensity, role, column }) => {
        const { beats, volume } = role === THREAD_ROLES.last ? END : OTHER;
        const semitones = scale.semitones[((intensity ?? unset) - lowest) / step];
        return {
          wave,
          frequency: MIDDLE_C * 2 ** (semitones / 12),
          volume: volume * loudness,
          start: column * beat,
          length: beats * beat,
        };
      });
    }),
  };
}
