import React from 'react';
import { useMIDINoteInput } from '@/presentation/hooks';
import { NoteFormatter } from '@/shared/utils';
import { midiService } from '@/infrastructure/midi';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export const MIDINoteDisplay: React.FC = () => {
  const { activeNotes, noteHistory, clearHistory } = useMIDINoteInput();
  const isListening = midiService.isConnected();

  if (!isListening) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center py-12 px-6">
            <p className="text-gray-600">Connect a MIDI device to see note input</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Piano Reference</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center bg-white p-6 rounded-lg">
            <svg viewBox="0 0 1000 160" className="w-full">
              <rect x="10" y="10" width="980" height="140" fill="white" stroke="#000" strokeWidth="2"/>
              {/* White keys - 2.5 octaves (C to B, repeated) */}
              {Array.from({ length: 3 }).flatMap((_, octave) =>
                ['C', 'D', 'E', 'F', 'G', 'A', 'B'].slice(0, octave === 2 ? 7 : 7).map((note, i) => {
                  const keyWidth = 46.67;
                  const x = 10 + (octave * 7 + i) * keyWidth;
                  return (
                    <g key={`${octave}-${i}`}>
                      <rect x={x} y="10" width={keyWidth} height="140" fill="white" stroke="#000" strokeWidth="1.5"/>
                      <text x={x + keyWidth/2} y="138" textAnchor="middle" fontSize="14" fill="#000" fontWeight="600">
                        {note}
                      </text>
                    </g>
                  );
                })
              )}
              {/* Black keys with sharp/flat labels */}
              {Array.from({ length: 3 }).flatMap((_, octave) => {
                const keyWidth = 46.67;
                const blackKeyWidth = 28;
                const blackKeyHeight = 85;
                const baseX = 10 + octave * 7 * keyWidth;

                return [
                  {x: baseX + keyWidth * 0.7, label: ['C♯', 'D♭']},
                  {x: baseX + keyWidth * 1.7, label: ['D♯', 'E♭']},
                  {x: baseX + keyWidth * 3.7, label: ['F♯', 'G♭']},
                  {x: baseX + keyWidth * 4.7, label: ['G♯', 'A♭']},
                  {x: baseX + keyWidth * 5.7, label: ['A♯', 'B♭']}
                ].filter((_, i) => octave < 2 || i < 5).map((key, i) => (
                  <g key={`${octave}-black-${i}`}>
                    <rect x={key.x} y="10" width={blackKeyWidth} height={blackKeyHeight} fill="#000"/>
                    <text x={key.x + blackKeyWidth/2} y="55" textAnchor="middle" fontSize="8" fill="white" fontWeight="500">
                      {key.label[0]}
                    </text>
                    <text x={key.x + blackKeyWidth/2} y="67" textAnchor="middle" fontSize="8" fill="white" fontWeight="500">
                      {key.label[1]}
                    </text>
                  </g>
                ));
              })}
            </svg>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Musical Staff</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-white py-12 px-8 rounded-lg">
            <svg viewBox="0 0 800 240" className="w-full">
              {[0, 1, 2, 3, 4].map((line) => (
                <line
                  key={line}
                  x1="50"
                  y1={60 + line * 30}
                  x2="750"
                  y2={60 + line * 30}
                  stroke="#1A1A1A"
                  strokeWidth="2"
                />
              ))}
              <g transform="translate(30, 55) scale(0.35)">
                <path
                  d="M-85 145c0 24.853 20.147 45 45 45h5c27.614 0 50-22.386 50-50v-296.67"
                  fill="none"
                  stroke="#121331"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  transform="translate(204.5 215)"
                />
                <path
                  d="M15 115h-27.156c-38.219 0-72.828-30.375-72.828-72.906 0-1.724-.016-3.594-.016-5.844 0-21.5 7.245-56.427 41.5-81.247 36.75-26.628 110.075-79.701 110.075-79.701A36.077 36.077 0 0 0 81.5-153.924v-2.826c0-18.363-14.887-33.25-33.25-33.25S15-175.113 15-156.75"
                  fill="none"
                  stroke="#121331"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  transform="translate(204.5 215)"
                />
                <path
                  d="M15 115c38.66 0 70-31.34 70-70V35c0-33.137-26.863-60-60-60-3.407 0-7.042-.187-10.312.517C-21.25-16.75-34.75 14.812-34.75 30.687c0 6.75-.125 19.938-.125 19.938"
                  fill="none"
                  stroke="#121331"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  transform="translate(204.5 215)"
                />
              </g>
            </svg>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Currently Pressed Keys</CardTitle>
        </CardHeader>
        <CardContent>
          {activeNotes.size === 0 ? (
            <div className="text-center py-12 px-6 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
              <p className="text-sm text-gray-600">Press any key on your MIDI keyboard</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from(activeNotes.values()).map((note) => {
                const noteKey = NoteFormatter.formatNote(note);
                const velocityPercent = (note.velocity / 127) * 100;

                return (
                  <div
                    key={noteKey}
                    className="bg-blue-600 text-white p-6 rounded-lg shadow-sm border border-blue-700"
                    role="listitem"
                    aria-label={`Note ${noteKey} with velocity ${note.velocity}`}
                  >
                    <div className="text-4xl font-semibold mb-3">{noteKey}</div>
                    <div className="flex justify-between items-center text-xs mb-2 opacity-95">
                      <span>Velocity: {note.velocity}</span>
                      <span className="font-mono">#{note.noteNumber}</span>
                    </div>
                    <div className="h-1.5 bg-blue-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-white transition-all duration-150"
                        style={{ width: `${velocityPercent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Note History</CardTitle>
            {noteHistory.length > 0 && (
              <Button onClick={clearHistory} variant="outline" size="sm">
                Clear
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {noteHistory.length === 0 ? (
            <div className="text-center py-8 px-6 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-sm text-gray-600">No notes played yet</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {noteHistory.map((note, index) => (
                <div
                  key={`${note.timestamp}-${index}`}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                  role="listitem"
                >
                  <span className="text-base font-semibold min-w-[60px] text-gray-900">
                    {NoteFormatter.formatNote(note)}
                  </span>
                  <span className="text-sm text-gray-600">
                    vel: {note.velocity}
                  </span>
                  <span className="text-xs text-gray-500 font-mono">
                    #{note.noteNumber}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
