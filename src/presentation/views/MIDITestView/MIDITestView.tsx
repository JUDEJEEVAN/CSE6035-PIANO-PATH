import React, { useState } from 'react';
import { MIDIDeviceSelector, MIDINoteDisplay } from '@/presentation/components/midi';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export const MIDITestView: React.FC = () => {
  const [selectedDevice, setSelectedDevice] = useState(false);
  const [exerciseStarted, setExerciseStarted] = useState(false);

  const handleStartExercise = () => {
    setExerciseStarted(true);
  };

  if (exerciseStarted) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <header className="text-center space-y-3">
            <h1 className="text-4xl font-semibold tracking-tight text-gray-900">
              Exercise Session
            </h1>
            <p className="text-base text-gray-600 max-w-2xl mx-auto">
              Play the notes on your MIDI keyboard
            </p>
          </header>
          <main className="space-y-6">
            <MIDINoteDisplay />
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="text-center space-y-3">
          <h1 className="text-4xl font-semibold tracking-tight text-gray-900">
            MIDI Input Test
          </h1>
          <p className="text-base text-gray-600 max-w-2xl mx-auto">
            Test your MIDI keyboard connection and see real-time note input
          </p>
        </header>

        <main className="space-y-6">
          <MIDIDeviceSelector
            onDeviceSelected={setSelectedDevice}
            selectedDevice={selectedDevice}
            onStartExercise={handleStartExercise}
          />
        </main>
      </div>
    </div>
  );
};
