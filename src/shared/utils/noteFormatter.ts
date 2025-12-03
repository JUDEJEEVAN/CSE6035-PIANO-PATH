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
}
