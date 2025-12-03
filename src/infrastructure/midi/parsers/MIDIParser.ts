import { MIDINote, MIDIMessage, MIDIMessageType } from '@/shared/types';
import { MIDI_CONSTANTS } from '@/shared/constants';

export class MIDIParser {
  static parse(data: Uint8Array): MIDIMessage {
    const [status, noteNumber, velocity] = data;
    const command = status & 0xf0;

    if (command === MIDI_CONSTANTS.NOTE_ON && velocity > 0) {
      return {
        type: 'noteOn' as MIDIMessageType,
        note: this.midiNumberToNote(noteNumber, velocity),
        rawData: data
      };
    }

    if (command === MIDI_CONSTANTS.NOTE_OFF ||
        (command === MIDI_CONSTANTS.NOTE_ON && velocity === 0)) {
      return {
        type: 'noteOff' as MIDIMessageType,
        note: this.midiNumberToNote(noteNumber, 0),
        rawData: data
      };
    }

    return {
      type: 'unknown' as MIDIMessageType,
      rawData: data
    };
  }

  private static midiNumberToNote(noteNumber: number, velocity: number): MIDINote {
    this.validateNoteNumber(noteNumber);
    this.validateVelocity(velocity);

    const octave = Math.floor(noteNumber / 12) + MIDI_CONSTANTS.OCTAVE_OFFSET;
    const noteName = MIDI_CONSTANTS.NOTE_NAMES[noteNumber % 12];

    return {
      noteName,
      octave,
      noteNumber,
      velocity,
      timestamp: Date.now()
    };
  }

  private static validateNoteNumber(noteNumber: number): void {
    if (noteNumber < MIDI_CONSTANTS.MIN_NOTE_NUMBER ||
        noteNumber > MIDI_CONSTANTS.MAX_NOTE_NUMBER) {
      throw new Error(`Invalid MIDI note number: ${noteNumber}`);
    }
  }

  private static validateVelocity(velocity: number): void {
    if (velocity < MIDI_CONSTANTS.MIN_VELOCITY ||
        velocity > MIDI_CONSTANTS.MAX_VELOCITY) {
      throw new Error(`Invalid MIDI velocity: ${velocity}`);
    }
  }
}
