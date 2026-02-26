import React, { useState } from 'react';
import { MIDIDeviceSelector, MIDINoteDisplay } from '@/presentation/components/midi';
import { DrillSelectionView } from '@/presentation/views/DrillSelectionView';
import type { DrillConfig } from '@/presentation/views/DrillSelectionView';
import { midiService } from '@/infrastructure/midi';

type AppState = 'device_select' | 'drill_select' | 'exercise';

interface MIDITestViewProps {
  onLogout?: () => void;
  onBackToDashboard?: () => void;
}

export const MIDITestView: React.FC<MIDITestViewProps> = ({ onLogout, onBackToDashboard }) => {
  const [selectedDevice, setSelectedDevice] = useState(() => midiService.isConnected());
  const [appState, setAppState] = useState<AppState>(() =>
    midiService.isConnected() ? 'drill_select' : 'device_select'
  );
  const [drillConfig, setDrillConfig] = useState<DrillConfig>({ type: 'standard' });
  const [songKey, setSongKey] = useState(0);

  const handleStartExercise = () => {
    setAppState('drill_select');
  };

  const handleDrillSelected = (config: DrillConfig) => {
    setDrillConfig(config);
    setSongKey(k => k + 1);
    setAppState('exercise');
  };

  const handleNextSong = (config: DrillConfig) => {
    setDrillConfig(config);
    setSongKey(k => k + 1); // force MIDINoteDisplay remount with fresh state
  };

  const navBar = (
    <div className="flex items-center justify-between mb-8">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
             style={{ background: 'linear-gradient(135deg, #7A42FE, #9162FF)' }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M9 18V5l12-2v13" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="6" cy="18" r="3" stroke="white" strokeWidth="2"/>
            <circle cx="18" cy="16" r="3" stroke="white" strokeWidth="2"/>
          </svg>
        </div>
        <span className="text-sm font-semibold" style={{ color: '#37363D' }}>Piano Path</span>
      </div>
      <div className="flex items-center gap-3">
        {onBackToDashboard && (
          <button
            onClick={onBackToDashboard}
            className="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200"
            style={{ border: '1px solid #F2ECFF', color: '#7A42FE', background: 'white' }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.background = '#F9F5FF';
              (e.currentTarget as HTMLButtonElement).style.border = '1px solid #7A42FE';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.background = 'white';
              (e.currentTarget as HTMLButtonElement).style.border = '1px solid #F2ECFF';
            }}
          >
            ← Dashboard
          </button>
        )}
        {onLogout && (
          <button
            onClick={onLogout}
            className="px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200"
            style={{ color: '#9D99A8' }}
            onMouseEnter={e => (e.currentTarget.style.color = '#37363D')}
            onMouseLeave={e => (e.currentTarget.style.color = '#9D99A8')}
          >
            Logout
          </button>
        )}
      </div>
    </div>
  );

  if (appState === 'exercise') {
    return (
      <div className="min-h-screen p-6">
        <div className="max-w-6xl mx-auto">
          {navBar}
          <div className="text-center mb-8">
            <h1 className="text-2xl font-semibold mb-1" style={{ color: '#37363D' }}>
              {drillConfig.type === 'song'
                ? drillConfig.title
                : drillConfig.type === 'mistake_focused'
                ? 'Mistake Drill'
                : 'Exercise Session'}
            </h1>
            <p className="text-sm" style={{ color: '#9D99A8' }}>
              {drillConfig.type === 'song'
                ? 'Play each note of the melody in order'
                : drillConfig.type === 'mistake_focused'
                ? 'Focusing on your most confused notes'
                : 'Play the notes shown on the staff with your MIDI keyboard'}
            </p>
          </div>
          <MIDINoteDisplay key={songKey} drillConfig={drillConfig} onNextSong={handleNextSong} />
        </div>
      </div>
    );
  }

  if (appState === 'drill_select') {
    return (
      <div className="min-h-screen p-6">
        <div className="max-w-6xl mx-auto">
          {navBar}
          <DrillSelectionView
            onStart={handleDrillSelected}
            onBack={() => setAppState('device_select')}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        {navBar}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold mb-1" style={{ color: '#37363D' }}>
            MIDI Setup
          </h1>
          <p className="text-sm" style={{ color: '#9D99A8' }}>
            Connect your MIDI keyboard and start practicing
          </p>
        </div>
        <MIDIDeviceSelector
          onDeviceSelected={setSelectedDevice}
          selectedDevice={selectedDevice}
          onStartExercise={handleStartExercise}
        />
      </div>
    </div>
  );
};
