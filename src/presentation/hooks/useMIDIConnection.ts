import { useState, useEffect, useCallback } from 'react';
import { MIDIDevice } from '@/shared/types';
import { midiService } from '@/infrastructure/midi';

interface UseMIDIConnectionReturn {
  isConnected: boolean;
  devices: MIDIDevice[];
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
}

export function useMIDIConnection(): UseMIDIConnectionReturn {
  const [isConnected, setIsConnected] = useState(false);
  const [devices, setDevices] = useState<MIDIDevice[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = midiService.onConnectionChange((connected) => {
      setIsConnected(connected);
      if (connected) {
        setDevices(midiService.getDevices());
        setError(null);
      } else {
        setDevices([]);
      }
    });

    return unsubscribe;
  }, []);

  const connect = useCallback(async () => {
    try {
      setError(null);
      await midiService.connect();
      setDevices(midiService.getDevices());
    } catch (err) {
      const errorMessage = (err as Error).message;
      setError(errorMessage);
      console.error('[useMIDIConnection] Connection error:', err);
    }
  }, []);

  const disconnect = useCallback(() => {
    midiService.disconnect();
    setDevices([]);
    setError(null);
  }, []);

  return {
    isConnected,
    devices,
    error,
    connect,
    disconnect
  };
}
