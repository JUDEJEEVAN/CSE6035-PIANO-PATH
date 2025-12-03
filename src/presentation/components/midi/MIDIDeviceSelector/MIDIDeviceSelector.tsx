import React from 'react';
import { useMIDIConnection } from '@/presentation/hooks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface MIDIDeviceSelectorProps {
  onConnectionChange?: (connected: boolean) => void;
}

export const MIDIDeviceSelector: React.FC<MIDIDeviceSelectorProps> = ({
  onConnectionChange
}) => {
  const { isConnected, devices, error, connect, disconnect } = useMIDIConnection();

  const handleConnect = async () => {
    await connect();
    onConnectionChange?.(true);
  };

  const handleDisconnect = () => {
    disconnect();
    onConnectionChange?.(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>MIDI Device Connection</CardTitle>
        <CardDescription>
          {isConnected ? 'Manage your connected MIDI devices' : 'Connect your MIDI keyboard to get started'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <div className="bg-destructive/10 border border-destructive/20 text-destructive px-4 py-3 rounded-lg text-sm">
            <strong>Error:</strong> {error}
          </div>
        )}

        {!isConnected ? (
          <div className="space-y-4">
            <Button onClick={handleConnect} size="lg" className="w-full sm:w-auto">
              Connect MIDI Device
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <Badge variant="success">Connected</Badge>
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-sm">Available Devices</h3>
              {devices.length === 0 ? (
                <p className="text-sm text-muted-foreground italic">No MIDI devices found</p>
              ) : (
                <div className="space-y-2">
                  {devices.map((device) => (
                    <div
                      key={device.id}
                      className="flex items-center justify-between p-4 bg-muted/50 rounded-lg border hover:bg-muted/70 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="font-medium text-sm">{device.name}</div>
                        <div className="text-xs text-muted-foreground">{device.manufacturer}</div>
                      </div>
                      <Badge variant={device.state === 'connected' ? 'success' : 'secondary'}>
                        {device.state}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Button onClick={handleDisconnect} variant="outline" className="w-full sm:w-auto">
              Disconnect
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
