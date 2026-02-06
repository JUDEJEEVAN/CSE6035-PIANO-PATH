import React, { useEffect, useState } from 'react';
import { useMIDIConnection } from '@/presentation/hooks';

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

  const cardStyle: React.CSSProperties = {
    background: 'white',
    border: '1px solid #F2ECFF',
    boxShadow: '0px 2px 40px 0px #7A42FE14',
    borderRadius: '16px',
  };

  return (
    <div style={cardStyle} className="p-6">
      <div className="mb-5">
        <h2 className="text-base font-semibold mb-1" style={{ color: '#37363D' }}>MIDI Devices</h2>
        <p className="text-sm" style={{ color: '#9D99A8' }}>
          {selectedDeviceId ? 'Device selected — ready to practice!' : 'Select a MIDI device to begin'}
        </p>
      </div>

      <div className="space-y-4">
        {error && (
          <div className="px-4 py-3 rounded-xl text-sm"
               style={{ background: '#FFF0F0', border: '1px solid #FFD5D5', color: '#C0392B' }}>
            <strong>Error:</strong> {error}
          </div>
        )}

        {!isConnected ? (
          <div className="text-center py-10 rounded-xl" style={{ border: '1px dashed #D6C4FF' }}>
            <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin mx-auto mb-3"
                 style={{ borderColor: '#7A42FE', borderTopColor: 'transparent' }} />
            <p className="text-sm" style={{ color: '#9D99A8' }}>Checking for MIDI devices...</p>
          </div>
        ) : devices.length === 0 ? (
          <div className="text-center py-10 rounded-xl" style={{ border: '1px dashed #D6C4FF' }}>
            <div className="w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3"
                 style={{ background: '#F9F5FF' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M9 18V5l12-2v13" stroke="#7A42FE" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="6" cy="18" r="3" stroke="#7A42FE" strokeWidth="2"/>
                <circle cx="18" cy="16" r="3" stroke="#7A42FE" strokeWidth="2"/>
              </svg>
            </div>
            <p className="text-sm font-medium" style={{ color: '#37363D' }}>No MIDI devices found</p>
            <p className="text-xs mt-1" style={{ color: '#9D99A8' }}>Please connect a MIDI keyboard and try again</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: '#9D99A8' }}>
                Connected Devices
              </p>
              {devices.map((device) => (
                <div
                  key={device.id}
                  onClick={() => handleDeviceSelect(device.id)}
                  className="flex items-center justify-between p-4 rounded-xl cursor-pointer transition-all duration-200"
                  style={
                    selectedDeviceId === device.id
                      ? { background: '#F9F5FF', border: '1px solid #7A42FE' }
                      : { background: '#FDFCFF', border: '1px solid #F2ECFF' }
                  }
                  onMouseEnter={e => {
                    if (selectedDeviceId !== device.id) {
                      (e.currentTarget as HTMLDivElement).style.border = '1px solid #D6C4FF';
                    }
                  }}
                  onMouseLeave={e => {
                    if (selectedDeviceId !== device.id) {
                      (e.currentTarget as HTMLDivElement).style.border = '1px solid #F2ECFF';
                    }
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                         style={{ background: selectedDeviceId === device.id ? '#7A42FE' : '#F2ECFF' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path d="M9 18V5l12-2v13" stroke={selectedDeviceId === device.id ? 'white' : '#7A42FE'}
                              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <circle cx="6" cy="18" r="3" stroke={selectedDeviceId === device.id ? 'white' : '#7A42FE'} strokeWidth="2"/>
                        <circle cx="18" cy="16" r="3" stroke={selectedDeviceId === device.id ? 'white' : '#7A42FE'} strokeWidth="2"/>
                      </svg>
                    </div>
                    <div>
                      <div className="text-sm font-medium" style={{ color: '#37363D' }}>{device.name}</div>
                      <div className="text-xs" style={{ color: '#9D99A8' }}>{device.manufacturer}</div>
                    </div>
                  </div>
                  {selectedDeviceId === device.id && (
                    <span className="text-xs font-semibold px-3 py-1 rounded-full"
                          style={{ background: '#7A42FE', color: 'white' }}>
                      Selected
                    </span>
                  )}
                </div>
              ))}
            </div>

            {selectedDevice && (
              <button
                onClick={onStartExercise}
                className="w-full py-3 rounded-xl text-sm font-semibold text-white transition-all duration-200"
                style={{ background: '#7A42FE' }}
                onMouseEnter={e => (e.currentTarget.style.background = '#6F3CE7')}
                onMouseLeave={e => (e.currentTarget.style.background = '#7A42FE')}
              >
                Start Exercise
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
