import React, { useState, useEffect } from 'react';
import { databaseClient } from '@/presentation/services/DatabaseClient';
import type { Song } from '@/shared/types/database';

export type DrillConfig =
  | { type: 'standard' }
  | { type: 'mistake_focused' }
  | { type: 'song'; songId: number; title: string; notes: number[] };

interface DrillSelectionViewProps {
  onStart: (config: DrillConfig) => void;
  onBack: () => void;
}

const card: React.CSSProperties = {
  background: 'white',
  border: '1px solid #F2ECFF',
  boxShadow: '0px 2px 40px 0px #7A42FE14',
  borderRadius: '16px',
};

export const DrillSelectionView: React.FC<DrillSelectionViewProps> = ({ onStart, onBack }) => {
  const [songs, setSongs] = useState<Song[]>([]);
  const [selectedType, setSelectedType] = useState<'standard' | 'mistake_focused' | 'song'>('standard');
  const [selectedSongId, setSelectedSongId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    databaseClient.getAllSongs().then(setSongs).catch(console.error);
  }, []);

  const handleStart = async () => {
    setLoading(true);
    try {
      if (selectedType === 'song' && selectedSongId !== null) {
        const song = songs.find(s => s.id === selectedSongId);
        if (!song) {
          setLoading(false);
          return;
        }
        const notes = await databaseClient.getSongNotes(selectedSongId);
        onStart({ type: 'song', songId: selectedSongId, title: song.title, notes: notes.map(n => n.note_number) });
      } else if (selectedType === 'mistake_focused') {
        onStart({ type: 'mistake_focused' });
      } else {
        onStart({ type: 'standard' });
      }
    } finally {
      setLoading(false);
    }
  };

  const canStart = selectedType !== 'song' || selectedSongId !== null;

  const baseOption: React.CSSProperties = {
    border: '1.5px solid #F2ECFF',
    borderRadius: '12px',
    padding: '14px 16px',
    cursor: 'pointer',
    transition: 'all 0.15s',
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    background: 'white'
  };

  const selectedOption: React.CSSProperties = {
    ...baseOption,
    border: '1.5px solid #7A42FE',
    background: '#F9F5FF'
  };

  const radio = (active: boolean) => (
    <div className="mt-0.5 w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center"
         style={{ borderColor: active ? '#7A42FE' : '#D6C4FF' }}>
      {active && <div className="w-2 h-2 rounded-full" style={{ background: '#7A42FE' }} />}
    </div>
  );

  return (
    <div className="flex items-center justify-center py-8">
      <div className="w-full max-w-lg">
        <div style={card} className="p-8">
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-1" style={{ color: '#37363D' }}>Choose your practice mode</h2>
            <p className="text-sm" style={{ color: '#9D99A8' }}>Pick how you want to practice today</p>
          </div>

          <div className="space-y-3 mb-8">
            <div style={selectedType === 'standard' ? selectedOption : baseOption}
                 onClick={() => { setSelectedType('standard'); setSelectedSongId(null); }}>
              {radio(selectedType === 'standard')}
              <div>
                <div className="text-sm font-semibold" style={{ color: '#37363D' }}>Standard</div>
                <div className="text-xs mt-0.5" style={{ color: '#9D99A8' }}>Random notes from your level</div>
              </div>
            </div>

            <div style={selectedType === 'mistake_focused' ? selectedOption : baseOption}
                 onClick={() => { setSelectedType('mistake_focused'); setSelectedSongId(null); }}>
              {radio(selectedType === 'mistake_focused')}
              <div>
                <div className="text-sm font-semibold" style={{ color: '#37363D' }}>Mistake Drill</div>
                <div className="text-xs mt-0.5" style={{ color: '#9D99A8' }}>Focus on your most confused notes</div>
              </div>
            </div>

            {songs.map(song => {
              const active = selectedType === 'song' && selectedSongId === song.id;
              return (
                <div key={song.id} style={active ? selectedOption : baseOption}
                     onClick={() => { setSelectedType('song'); setSelectedSongId(song.id); }}>
                  {radio(active)}
                  <div className="flex-1 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold" style={{ color: '#37363D' }}>Song: {song.title}</div>
                      <div className="text-xs mt-0.5" style={{ color: '#9D99A8' }}>Play the melody note by note</div>
                    </div>
                    <span className="text-xs px-2 py-0.5 rounded-full ml-3 flex-shrink-0"
                          style={{ background: '#F0FDF4', color: '#22C55E', border: '1px solid #BBF7D0' }}>
                      {song.difficulty}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex gap-3">
            <button onClick={onBack}
                    className="px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200"
                    style={{ border: '1px solid #F2ECFF', color: '#9D99A8', background: 'white' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#37363D'; (e.currentTarget as HTMLButtonElement).style.border = '1px solid #D9D8DD'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#9D99A8'; (e.currentTarget as HTMLButtonElement).style.border = '1px solid #F2ECFF'; }}>
              Back
            </button>
            <button onClick={handleStart} disabled={!canStart || loading}
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200"
                    style={{ background: canStart && !loading ? '#7A42FE' : '#C4B5FF', cursor: canStart && !loading ? 'pointer' : 'not-allowed' }}
                    onMouseEnter={e => { if (canStart && !loading) (e.currentTarget as HTMLButtonElement).style.background = '#6F3CE7'; }}
                    onMouseLeave={e => { if (canStart && !loading) (e.currentTarget as HTMLButtonElement).style.background = '#7A42FE'; }}>
              {loading ? 'Loading...' : 'Start Practice'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
