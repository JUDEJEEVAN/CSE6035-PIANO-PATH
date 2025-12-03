import { useState, useEffect, useCallback } from 'react';
import { MIDINote } from '@/shared/types';
import { midiService } from '@/infrastructure/midi';
import { MIDI_CONSTANTS } from '@/shared/constants';
import { NoteFormatter } from '@/shared/utils';

interface UseMIDINoteInputReturn {
  activeNotes: Map<string, MIDINote>;
  noteHistory: MIDINote[];
  clearHistory: () => void;
}

export function useMIDINoteInput(): UseMIDINoteInputReturn {
  const [activeNotes, setActiveNotes] = useState<Map<string, MIDINote>>(new Map());
  const [noteHistory, setNoteHistory] = useState<MIDINote[]>([]);

  useEffect(() => {
    if (!midiService.isConnected()) {
      setActiveNotes(new Map());
      setNoteHistory([]);
      return;
    }

    const unsubscribeNoteOn = midiService.onNoteOn((note) => {
      const noteKey = NoteFormatter.formatNote(note);

      setActiveNotes(prev => {
        const newMap = new Map(prev);
        newMap.set(noteKey, note);
        return newMap;
      });

      setNoteHistory(prev => [
        note,
        ...prev.slice(0, MIDI_CONSTANTS.MAX_NOTE_HISTORY - 1)
      ]);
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
  }, []);

  return {
    activeNotes,
    noteHistory,
    clearHistory
  };
}
