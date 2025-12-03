export const MIDI_CONSTANTS = {
  MIN_NOTE_NUMBER: 0,
  MAX_NOTE_NUMBER: 127,
  MIDDLE_C_NOTE_NUMBER: 60,
  MIN_VELOCITY: 0,
  MAX_VELOCITY: 127,
  NOTE_ON: 0x90,
  NOTE_OFF: 0x80,
  NOTE_NAMES: ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const,
  OCTAVE_OFFSET: -1,
  MAX_NOTE_HISTORY: 10
} as const;

export type NoteName = typeof MIDI_CONSTANTS.NOTE_NAMES[number];
