import { MIDINote, MIDIDevice, MIDIMessage } from '@/shared/types';
import { MIDIParser } from '../parsers/MIDIParser';

type NoteCallback = (note: MIDINote) => void;
type ConnectionCallback = (connected: boolean) => void;

export class MIDIService {
  private static instance: MIDIService;
  private midiAccess: MIDIAccess | null = null;
  private noteOnCallbacks: Set<NoteCallback> = new Set();
  private noteOffCallbacks: Set<NoteCallback> = new Set();
  private connectionCallbacks: Set<ConnectionCallback> = new Set();

  private constructor() {}

  static getInstance(): MIDIService {
    if (!MIDIService.instance) {
      MIDIService.instance = new MIDIService();
    }
    return MIDIService.instance;
  }

  async connect(): Promise<void> {
    try {
      if (!this.isWebMIDISupported()) {
        throw new Error('Web MIDI API not supported in this browser');
      }

      this.midiAccess = await navigator.requestMIDIAccess();
      this.setupListeners();
      this.notifyConnection(true);

      console.log('[MIDI] Access granted');
      console.log(`[MIDI] Found ${this.midiAccess.inputs.size} input device(s)`);
    } catch (error) {
      console.error('[MIDI] Connection failed:', error);
      throw new Error(`Failed to connect to MIDI: ${(error as Error).message}`);
    }
  }

  disconnect(): void {
    if (!this.midiAccess) return;

    this.removeAllListeners();
    this.midiAccess = null;
    this.notifyConnection(false);

    console.log('[MIDI] Disconnected');
  }

  isConnected(): boolean {
    return this.midiAccess !== null && this.midiAccess.inputs.size > 0;
  }

  getDevices(): MIDIDevice[] {
    if (!this.midiAccess) return [];

    const devices: MIDIDevice[] = [];

    for (const input of this.midiAccess.inputs.values()) {
      devices.push({
        id: input.id || 'unknown',
        name: input.name || 'Unknown Device',
        manufacturer: input.manufacturer || 'Unknown',
        state: input.state === 'connected' ? 'connected' : 'disconnected'
      });
    }

    return devices;
  }

  onNoteOn(callback: NoteCallback): () => void {
    this.noteOnCallbacks.add(callback);
    return () => this.noteOnCallbacks.delete(callback);
  }

  onNoteOff(callback: NoteCallback): () => void {
    this.noteOffCallbacks.add(callback);
    return () => this.noteOffCallbacks.delete(callback);
  }

  onConnectionChange(callback: ConnectionCallback): () => void {
    this.connectionCallbacks.add(callback);
    return () => this.connectionCallbacks.delete(callback);
  }

  private isWebMIDISupported(): boolean {
    return typeof navigator !== 'undefined' &&
           typeof navigator.requestMIDIAccess === 'function';
  }

  private setupListeners(): void {
    if (!this.midiAccess) return;

    for (const input of this.midiAccess.inputs.values()) {
      input.onmidimessage = (event: MIDIMessageEvent) => {
        this.handleMIDIMessage(event);
      };
    }

    this.midiAccess.onstatechange = (event: MIDIConnectionEvent) => {
      console.log('[MIDI] Device state changed:', event.port.state);
      this.notifyConnection(this.isConnected());
    };
  }

  private removeAllListeners(): void {
    if (!this.midiAccess) return;

    for (const input of this.midiAccess.inputs.values()) {
      input.onmidimessage = null;
    }

    this.noteOnCallbacks.clear();
    this.noteOffCallbacks.clear();
  }

  private handleMIDIMessage(event: MIDIMessageEvent): void {
    try {
      const parsed: MIDIMessage = MIDIParser.parse(event.data);

      if (parsed.type === 'noteOn' && parsed.note) {
        console.log('[MIDI] Note ON:', parsed.note.noteName + parsed.note.octave,
                    'velocity:', parsed.note.velocity);
        this.noteOnCallbacks.forEach(callback => callback(parsed.note!));
      } else if (parsed.type === 'noteOff' && parsed.note) {
        console.log('[MIDI] Note OFF:', parsed.note.noteName + parsed.note.octave);
        this.noteOffCallbacks.forEach(callback => callback(parsed.note!));
      }
    } catch (error) {
      console.error('[MIDI] Error parsing message:', error);
    }
  }

  private notifyConnection(connected: boolean): void {
    this.connectionCallbacks.forEach(callback => callback(connected));
  }
}

export const midiService = MIDIService.getInstance();
