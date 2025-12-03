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
          <div className="text-center py-12">
            <div className="text-6xl mb-4 opacity-60">🎹</div>
            <p className="text-muted-foreground">Connect a MIDI device to see note input</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Currently Pressed Keys</CardTitle>
        </CardHeader>
        <CardContent>
          {activeNotes.size === 0 ? (
            <div className="text-center py-12 bg-muted/30 rounded-lg border-2 border-dashed">
              <div className="text-5xl mb-3 opacity-50">🎵</div>
              <p className="text-sm text-muted-foreground">Press any key on your MIDI keyboard</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from(activeNotes.values()).map((note) => {
                const noteKey = NoteFormatter.formatNote(note);
                const velocityPercent = (note.velocity / 127) * 100;

                return (
                  <div
                    key={noteKey}
                    className="bg-primary text-primary-foreground p-6 rounded-lg shadow-lg animate-in fade-in zoom-in duration-300"
                    role="listitem"
                    aria-label={`Note ${noteKey} with velocity ${note.velocity}`}
                  >
                    <div className="text-5xl font-bold mb-3">{noteKey}</div>
                    <div className="flex justify-between items-center text-xs mb-2 opacity-90">
                      <span>Velocity: {note.velocity}</span>
                      <span className="font-mono">#{note.noteNumber}</span>
                    </div>
                    <div className="h-1.5 bg-primary-foreground/20 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-foreground transition-all duration-150"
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
            <div className="text-center py-8 bg-muted/30 rounded-lg">
              <p className="text-sm text-muted-foreground">No notes played yet</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {noteHistory.map((note, index) => (
                <div
                  key={`${note.timestamp}-${index}`}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg border hover:bg-muted/70 transition-colors animate-in slide-in-from-left duration-300"
                  role="listitem"
                >
                  <span className="text-lg font-semibold min-w-[60px]">
                    {NoteFormatter.formatNote(note)}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    vel: {note.velocity}
                  </span>
                  <span className="text-xs text-muted-foreground font-mono">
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
