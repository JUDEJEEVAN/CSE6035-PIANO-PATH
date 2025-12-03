import React, { useState } from 'react';
import { MIDIDeviceSelector, MIDINoteDisplay } from '@/presentation/components/midi';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const MIDITestView: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);

  return (
    <div className="min-h-screen bg-muted/30 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <span className="text-6xl" aria-hidden="true">🎹</span>
            <h1 className="text-5xl font-semibold tracking-tight">
              MIDI Input Test
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Test your MIDI keyboard connection and see real-time note input
          </p>
        </header>

        <main className="space-y-6">
          <MIDIDeviceSelector onConnectionChange={setIsConnected} />
          {isConnected && <MIDINoteDisplay />}
        </main>

        <footer>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Instructions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Connect your MIDI keyboard using the button above, then play some keys to see them displayed in real-time.
              </p>
              <p className="text-xs text-muted-foreground">
                <strong>Supported Browsers:</strong> Chrome, Edge, Opera (Desktop only)
              </p>
            </CardContent>
          </Card>
        </footer>
      </div>
    </div>
  );
};
