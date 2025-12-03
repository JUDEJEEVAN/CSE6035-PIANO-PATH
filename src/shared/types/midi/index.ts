export interface MIDINote {
  noteName: string;
  octave: number;
  noteNumber: number;
  velocity: number;
  timestamp: number;
}

export interface MIDIDevice {
  id: string;
  name: string;
  manufacturer: string;
  state: MIDIDeviceState;
}

export type MIDIDeviceState = 'connected' | 'disconnected';

export interface MIDIMessage {
  type: MIDIMessageType;
  note?: MIDINote;
  rawData: Uint8Array;
}

export type MIDIMessageType = 'noteOn' | 'noteOff' | 'unknown';

export interface MIDIConnectionState {
  isConnected: boolean;
  deviceCount: number;
  error: Error | null;
}
