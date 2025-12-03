import React from 'react';
import { MIDITestView } from '@/presentation/views/MIDITestView';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <MIDITestView />
    </div>
  );
};

export default App;
