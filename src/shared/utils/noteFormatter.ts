import { MIDINote } from '../types';

export class NoteFormatter {
  static formatNote(note: MIDINote): string {
    return `${note.noteName}${note.octave}`;
  }

  static formatVelocity(velocity: number): string {
    return `${Math.round((velocity / 127) * 100)}%`;
  }

  static getVelocityLevel(velocity: number): 'soft' | 'medium' | 'hard' {
    if (velocity < 43) return 'soft';
    if (velocity < 85) return 'medium';
    return 'hard';
  }

  static formatTimestamp(timestamp: number): string {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  }

  static getDisplayName(note: MIDINote, previousNote?: MIDINote): string {
    const hasSharp = note.noteName.includes('#');

    if (!hasSharp) {
      return note.noteName;
    }

    if (!previousNote) {
      return note.noteName;
    }

    const sharpToFlat: { [key: string]: string } = {
      'C#': 'Db',
      'D#': 'Eb',
      'F#': 'Gb',
      'G#': 'Ab',
      'A#': 'Bb'
    };

    if (previousNote.noteNumber > note.noteNumber) {
      return sharpToFlat[note.noteName] || note.noteName;
    }

    return note.noteName;
  }

  static isBlackKey(noteNumber: number): boolean {
    const noteInOctave = noteNumber % 12;
    return [1, 3, 6, 8, 10].includes(noteInOctave);
  }
}
