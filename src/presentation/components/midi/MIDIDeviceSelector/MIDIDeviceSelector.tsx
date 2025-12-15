import React, { useEffect, useState } from 'react';
import { useMIDIConnection } from '@/presentation/hooks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface MIDIDeviceSelectorProps {
  onDeviceSelected?: (selected: boolean) => void;
  selectedDevice?: boolean;
  onStartExercise?: () => void;
}

export const MIDIDeviceSelector: React.FC<MIDIDeviceSelectorProps> = ({
  onDeviceSelected,
  selectedDevice,
  onStartExercise
}) => {
  const { isConnected, devices, error, connect } = useMIDIConnection();
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);

  useEffect(() => {
    connect();
  }, []);

  const handleDeviceSelect = (deviceId: string) => {
    setSelectedDeviceId(deviceId);
    onDeviceSelected?.(true);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>MIDI Devices</CardTitle>
        <CardDescription>
          {selectedDeviceId ? 'Device selected' : 'Select a MIDI device to begin'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            <strong>Error:</strong> {error}
          </div>
        )}

        {!isConnected ? (
          <div className="text-center py-8 px-6 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-sm text-gray-600">Checking for MIDI devices...</p>
          </div>
        ) : devices.length === 0 ? (
          <div className="text-center py-8 px-6 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-sm text-gray-600">No MIDI devices found. Please connect a MIDI keyboard.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-3">
              <h3 className="font-semibold text-sm text-gray-900">Connected Devices</h3>
              <div className="space-y-2">
                {devices.map((device) => (
                  <div
                    key={device.id}
                    onClick={() => handleDeviceSelect(device.id)}
                    className={`flex items-center justify-between p-4 rounded-lg border transition-all cursor-pointer ${
                      selectedDeviceId === device.id
                        ? 'bg-blue-50 border-blue-500 shadow-sm'
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex-1">
                      <div className="font-medium text-sm text-gray-900">{device.name}</div>
                      <div className="text-xs text-gray-600">{device.manufacturer}</div>
                    </div>
                    {selectedDeviceId === device.id && (
                      <Badge className="bg-blue-600 text-white">Selected</Badge>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {selectedDevice && (
              <div className="pt-4 border-t">
                <Button
                  onClick={onStartExercise}
                  size="lg"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  Start Exercise
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
