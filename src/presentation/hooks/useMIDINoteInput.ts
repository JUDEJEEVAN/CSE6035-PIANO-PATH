import { useState, useEffect, useCallback, useRef } from 'react';
import { MIDINote } from '@/shared/types';
import { midiService } from '@/infrastructure/midi';
import { MIDI_CONSTANTS } from '@/shared/constants';
import { NoteFormatter } from '@/shared/utils';

interface EnrichedMIDINote extends MIDINote {
  displayName?: string;
}

interface UseMIDINoteInputReturn {
  activeNotes: Map<string, EnrichedMIDINote>;
  noteHistory: EnrichedMIDINote[];
  clearHistory: () => void;
  previousNote: MIDINote | null;
}

export function useMIDINoteInput(): UseMIDINoteInputReturn {
  const [activeNotes, setActiveNotes] = useState<Map<string, EnrichedMIDINote>>(new Map());
  const [noteHistory, setNoteHistory] = useState<EnrichedMIDINote[]>([]);
  const previousNoteRef = useRef<MIDINote | null>(null);

  useEffect(() => {
    if (!midiService.isConnected()) {
      setActiveNotes(new Map());
      setNoteHistory([]);
      previousNoteRef.current = null;
      return;
    }

    const unsubscribeNoteOn = midiService.onNoteOn((note) => {
      const noteKey = NoteFormatter.formatNote(note);
      const displayName = NoteFormatter.getDisplayName(note, previousNoteRef.current || undefined);

      const enrichedNote: EnrichedMIDINote = {
        ...note,
        displayName
      };

      setActiveNotes(prev => {
        const newMap = new Map(prev);
        newMap.set(noteKey, enrichedNote);
        return newMap;
      });

      setNoteHistory(prev => [
        enrichedNote,
        ...prev.slice(0, MIDI_CONSTANTS.MAX_NOTE_HISTORY - 1)
      ]);

      previousNoteRef.current = note;
    });

    const unsubscribeNoteOff = midiService.onNoteOff((note) => {
      const noteKey = NoteFormatter.formatNote(note);

      setActiveNotes(prev => {
        const newMap = new Map(prev);
        newMap.delete(noteKey);
        return newMap;
      });
    });

    return () => {
      unsubscribeNoteOn();
      unsubscribeNoteOff();
    };
  }, []);

  const clearHistory = useCallback(() => {
    setNoteHistory([]);
    previousNoteRef.current = null;
  }, []);

  return {
    activeNotes,
    noteHistory,
    clearHistory,
    previousNote: previousNoteRef.current
  };
}
