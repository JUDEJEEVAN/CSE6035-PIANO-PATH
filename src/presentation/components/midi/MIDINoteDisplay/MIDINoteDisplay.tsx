import React, { useState, useEffect, useRef } from 'react';
import { useMIDINoteInput } from '@/presentation/hooks';
import { NoteFormatter } from '@/shared/utils';
import { midiService } from '@/infrastructure/midi';
import { databaseClient } from '@/presentation/services/DatabaseClient';
import { patternDetector } from '@/presentation/services/PatternDetector';
import type { DrillConfig } from '@/presentation/views/DrillSelectionView';
import type { UserInsight } from '@/shared/types/database';

const isBlackKey = (noteNumber: number) => {
  const noteInOctave = noteNumber % 12;
  return [1, 3, 6, 8, 10].includes(noteInOctave);
};

const getNoteDisplay = (noteNumber: number, previousNoteNumber: number | null) => {
  if (!isBlackKey(noteNumber)) {
    const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    return { noteName: names[noteNumber % 12], accidental: null };
  }

  const noteInOctave = noteNumber % 12;
  const isAscending = previousNoteNumber !== null && previousNoteNumber < noteNumber;

  const sharpNames = {
    1: { noteName: 'C', accidental: 'sharp' },
    3: { noteName: 'D', accidental: 'sharp' },
    6: { noteName: 'F', accidental: 'sharp' },
    8: { noteName: 'G', accidental: 'sharp' },
    10: { noteName: 'A', accidental: 'sharp' }
  };

  const flatNames = {
    1: { noteName: 'D', accidental: 'flat' },
    3: { noteName: 'E', accidental: 'flat' },
    6: { noteName: 'G', accidental: 'flat' },
    8: { noteName: 'A', accidental: 'flat' },
    10: { noteName: 'B', accidental: 'flat' }
  };

  return isAscending
    ? flatNames[noteInOctave as keyof typeof flatNames]
    : sharpNames[noteInOctave as keyof typeof sharpNames];
};

const WHITE_KEYS = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77];

const LEVEL_KEYS = {
  1: [60, 62, 64, 65, 67],
  2: [67, 69, 71, 72, 74],
  3: [71, 72, 74, 76, 77],
  4: [60, 62, 64, 65, 67, 69],
  5: [71, 72, 74, 76, 77],
  6: WHITE_KEYS
};

// y-coordinates for each note on the treble staff SVG
const NOTE_Y: Record<number, number> = {
  60: 207, 62: 193.5, 64: 180, 65: 165, 67: 150,
  69: 135, 71: 120,  72: 105, 74: 90,  76: 75, 77: 60
};

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

interface MIDINoteDisplayProps {
  drillConfig: DrillConfig;
}

export const MIDINoteDisplay: React.FC<MIDINoteDisplayProps> = ({ drillConfig }) => {
  const { activeNotes, noteHistory, clearHistory } = useMIDINoteInput();
  const isListening = midiService.isConnected();
  const [lastPlayedNote, setLastPlayedNote] = useState<number | null>(null);
  const [directionInfo, setDirectionInfo] = useState<{ from: number; to: number; isUp: boolean } | null>(null);
  const prevActiveNotesRef = useRef<Map<string, any>>(new Map());

  const [mistakeHistory, setMistakeHistory] = useState<Array<{ targetNote: number; wrongNote: number; timestamp: number }>>(() => {
    const saved = localStorage.getItem('mistakeHistory');
    return saved ? JSON.parse(saved) : [];
  });

  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(10);
  const [showLevelUpDialog, setShowLevelUpDialog] = useState(false);
  const [levelUpMessage, setLevelUpMessage] = useState('');

  const [songIndex, setSongIndex] = useState(0);
  const [showSongComplete, setShowSongComplete] = useState(false);
  const [songCorrectCount, setSongCorrectCount] = useState(0);
  const [isShaking, setIsShaking] = useState(false);

  const [activeHint, setActiveHint] = useState<UserInsight | null>(null);
  const [hintDismissed, setHintDismissed] = useState(false);

  const [sessionStats, setSessionStats] = useState({ totalNotes: 0, correctNotes: 0, wrongNotes: 0 });
  const sessionStatsRef = useRef(sessionStats);
  const levelRef = useRef(level);
  const scoreRef = useRef(score);

  useEffect(() => { sessionStatsRef.current = sessionStats; }, [sessionStats]);
  useEffect(() => { levelRef.current = level; }, [level]);
  useEffect(() => { scoreRef.current = score; }, [score]);

  const [targetShownTime, setTargetShownTime] = useState<number>(Date.now());
  const [mostConfusedNotes, setMostConfusedNotes] = useState<Array<{ target_note: number; count: number }>>([]);

  const getCurrentLevelKeys = async () => {
    if (level === 6) {
      const mistakeCounts = await databaseClient.getAllMistakeCounts();
      const sorted = Object.entries(mistakeCounts).sort((a, b) => b[1] - a[1]);

      if (sorted.length > 0) {
        const pool: number[] = [];
        sorted.forEach(([noteNum, count]) => {
          for (let i = 0; i < count; i++) pool.push(parseInt(noteNum));
        });
        WHITE_KEYS.forEach(key => { if (!pool.includes(key)) pool.push(key); });
        return pool;
      }
      return WHITE_KEYS;
    }
    return LEVEL_KEYS[level as keyof typeof LEVEL_KEYS] || WHITE_KEYS;
  };

  const getMistakeFocusedKeys = async (): Promise<number[]> => {
    const mistakeCounts = await databaseClient.getAllMistakeCounts();
    const top = Object.entries(mistakeCounts)
      .filter(([n]) => WHITE_KEYS.includes(parseInt(n)))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    if (top.length > 0) {
      const pool: number[] = [];
      top.forEach(([n, count]) => {
        const times = Math.min(count as number, 5);
        for (let i = 0; i < times; i++) pool.push(parseInt(n));
      });
      WHITE_KEYS.forEach(key => { if (!pool.includes(key)) pool.push(key); });
      return pool;
    }
    return WHITE_KEYS;
  };

  const getNextPool = async (): Promise<number[]> => {
    if (drillConfig.type === 'mistake_focused') return getMistakeFocusedKeys();
    return getCurrentLevelKeys();
  };

  const getInitialTarget = (): number => {
    if (drillConfig.type === 'song') return drillConfig.notes[0];
    if (drillConfig.type === 'mistake_focused') return WHITE_KEYS[Math.floor(Math.random() * WHITE_KEYS.length)];
    return LEVEL_KEYS[1][Math.floor(Math.random() * LEVEL_KEYS[1].length)];
  };

  const [targetNote, setTargetNote] = useState<number>(() => {
    const initial = getInitialTarget();
    console.log('GAME INITIALIZED - Initial target note:', initial);
    return initial;
  });
  const [hasPlayedWrong, setHasPlayedWrong] = useState(false);
  const [correctDelay, setCorrectDelay] = useState(1000);
  const [showingCorrect, setShowingCorrect] = useState(false);
  const [wrongPresses, setWrongPresses] = useState<number[]>([]);

  const wrongNotesRef = useRef<Set<number>>(new Set());
  const gamePrevNotesRef = useRef<Map<string, any>>(new Map());
  const songIndexRef = useRef(songIndex);
  useEffect(() => { songIndexRef.current = songIndex; }, [songIndex]);

  useEffect(() => {
    localStorage.setItem('mistakeHistory', JSON.stringify(mistakeHistory));
  }, [mistakeHistory]);

  useEffect(() => {
    const init = async () => {
      await databaseClient.loadCurrentSession();
      if (!databaseClient.getCurrentSessionId()) {
        await databaseClient.startSession(levelRef.current, scoreRef.current);
      }
      const userId = databaseClient.getCurrentUserId();
      if (userId) {
        const hints = await databaseClient.getLatestInsights(userId, 1);
        if (hints.length > 0) setActiveHint(hints[0]);
      }
    };

    init();

    return () => {
      if (databaseClient.getCurrentSessionId()) {
        databaseClient.endSession(levelRef.current, scoreRef.current, sessionStatsRef.current);
        const userId = databaseClient.getCurrentUserId();
        if (userId) patternDetector.analyzeAndSave(userId).catch(console.error);
      }
    };
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem('mistakeHistory');
    if (stored && stored !== '[]') {
      databaseClient.migrateFromLocalStorage(stored).then(r => {
        if (r.success && r.migratedCount) {
          console.log(`[Migration] Migrated ${r.migratedCount} mistakes from localStorage`);
        }
      });
    }
  }, []);

  useEffect(() => {
    const load = async () => {
      const notes = await databaseClient.getMostConfusedNotes(6);
      setMostConfusedNotes(notes);
    };
    load();
    const interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const current = Array.from(activeNotes.values());
    const prev = Array.from(prevActiveNotesRef.current.values());

    if (current.length > prev.length) {
      const newNote = current.find(n => !prev.some(p => p.noteNumber === n.noteNumber));
      if (newNote) {
        if (lastPlayedNote !== null && newNote.noteNumber !== lastPlayedNote) {
          setDirectionInfo({ from: lastPlayedNote, to: newNote.noteNumber, isUp: newNote.noteNumber > lastPlayedNote });
        }
        setLastPlayedNote(newNote.noteNumber);
      }
    }

    prevActiveNotesRef.current = new Map(activeNotes);
  }, [activeNotes, lastPlayedNote]);

  useEffect(() => {
    console.log('=== GAME LOGIC useEffect ===');
    const current = Array.from(activeNotes.values());
    const prev = Array.from(gamePrevNotesRef.current.values());

    console.log('Current notes count:', current.length);
    console.log('Target note:', targetNote);
    console.log('Showing correct:', showingCorrect);

    if (current.length > prev.length && !showingCorrect) {
      console.log('NEW NOTE PRESSED!');
      const newNote = current.find(n => !prev.some(p => p.noteNumber === n.noteNumber));

      if (newNote) {
        const played = newNote.noteNumber;
        console.log('Played note number:', played);

        if (played === targetNote) {
          console.log('CORRECT NOTE!');
          setShowingCorrect(true);

          const timeToPress = Date.now() - targetShownTime;
          databaseClient.logNotePlayed(played, newNote.velocity, true, true, timeToPress, level);
          setSessionStats(prev => ({ ...prev, totalNotes: prev.totalNotes + 1, correctNotes: prev.correctNotes + 1 }));

          if (drillConfig.type === 'song') {
            setSongCorrectCount(prev => prev + 1);
            const nextIndex = songIndexRef.current + 1;

            setTimeout(() => {
              setShowingCorrect(false);
              setHasPlayedWrong(false);
              setWrongPresses([]);
              wrongNotesRef.current.clear();

              if (nextIndex >= drillConfig.notes.length) {
                setShowSongComplete(true);
              } else {
                setSongIndex(nextIndex);
                setTargetNote(drillConfig.notes[nextIndex]);
                setTargetShownTime(Date.now());
              }
            }, correctDelay);
          } else {
            if (!hasPlayedWrong) {
              console.log('First try! Adding 1 point');
              setScore(prev => {
                const next = prev + 1;
                if (next >= 15) {
                  setTimeout(() => {
                    if (level === 1) { setLevelUpMessage('Great job! Level 2: Now practice G4 to D5'); setLevel(2); }
                    else if (level === 2) { setLevelUpMessage('Excellent! Level 3: Now practice B4 to F5'); setLevel(3); }
                    else if (level === 3) { setLevelUpMessage('Amazing! Level 4 Part 1: Practice C4 to A4'); setLevel(4); }
                    else if (level === 4) { setLevelUpMessage('Well done! Level 4 Part 2: Practice B4 to F5'); setLevel(5); }
                    else if (level === 5) { setLevelUpMessage('Congratulations! Final Level: Focus on your weak notes'); setLevel(6); }
                    setShowLevelUpDialog(true);
                    setScore(10);
                  }, correctDelay);
                }
                return next;
              });
            }

            setTimeout(async () => {
              setShowingCorrect(false);
              setHasPlayedWrong(false);
              setWrongPresses([]);
              wrongNotesRef.current.clear();
              const pool = await getNextPool();
              setTargetNote(pool[Math.floor(Math.random() * pool.length)]);
              setTargetShownTime(Date.now());
              setCorrectDelay(prev => Math.max(0, prev - 50));
            }, correctDelay);
          }
        } else {
          console.log('WRONG NOTE! Target was:', targetNote, 'but played:', played);

          setWrongPresses(prev => [...prev, played]);
          databaseClient.logMistake(targetNote, played, level, score);
          databaseClient.logNotePlayed(played, newNote.velocity, false, false, null, level);

          setSessionStats(prev => ({ ...prev, totalNotes: prev.totalNotes + 1, wrongNotes: prev.wrongNotes + 1 }));
          setMistakeHistory(prev => [...prev, { targetNote, wrongNote: played, timestamp: Date.now() }]);

          if (!hasPlayedWrong) {
            setHasPlayedWrong(true);
            setScore(prev => Math.max(0, prev - 1));
          }

          wrongNotesRef.current.add(played);

          if (drillConfig.type === 'song') {
            setIsShaking(true);
            setTimeout(() => setIsShaking(false), 500);
          }
        }
      }
    }

    if (current.length < prev.length) {
      const released = prev.find(n => !current.some(c => c.noteNumber === n.noteNumber));
      if (released && wrongNotesRef.current.has(released.noteNumber)) {
        wrongNotesRef.current.delete(released.noteNumber);
      }
    }

    gamePrevNotesRef.current = new Map(activeNotes);
    console.log('=========================');
  }, [activeNotes, targetNote, hasPlayedWrong, correctDelay, showingCorrect, score, songIndex]);

  if (!isListening) {
    return (
      <div className="p-8 text-center rounded-2xl"
           style={{ background: 'white', border: '1px solid #F2ECFF', boxShadow: '0px 2px 40px 0px #7A42FE14' }}>
        <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: '#F9F5FF' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M9 18V5l12-2v13" stroke="#7A42FE" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="6" cy="18" r="3" stroke="#7A42FE" strokeWidth="2"/>
            <circle cx="18" cy="16" r="3" stroke="#7A42FE" strokeWidth="2"/>
          </svg>
        </div>
        <p className="text-sm font-medium" style={{ color: '#9D99A8' }}>Connect a MIDI device to begin</p>
      </div>
    );
  }

  const card: React.CSSProperties = {
    background: 'white',
    border: '1px solid #F2ECFF',
    boxShadow: '0px 2px 40px 0px #7A42FE14',
    borderRadius: '16px',
  };

  const trebleClef = (
    <g transform="translate(30, 55) scale(0.35)">
      <path d="M-85 145c0 24.853 20.147 45 45 45h5c27.614 0 50-22.386 50-50v-296.67"
            fill="none" stroke="#121331" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round"
            transform="translate(204.5 215)" />
      <path d="M15 115h-27.156c-38.219 0-72.828-30.375-72.828-72.906 0-1.724-.016-3.594-.016-5.844 0-21.5 7.245-56.427 41.5-81.247 36.75-26.628 110.075-79.701 110.075-79.701A36.077 36.077 0 0 0 81.5-153.924v-2.826c0-18.363-14.887-33.25-33.25-33.25S15-175.113 15-156.75"
            fill="none" stroke="#121331" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round"
            transform="translate(204.5 215)" />
      <path d="M15 115c38.66 0 70-31.34 70-70V35c0-33.137-26.863-60-60-60-3.407 0-7.042-.187-10.312.517C-21.25-16.75-34.75 14.812-34.75 30.687c0 6.75-.125 19.938-.125 19.938"
            fill="none" stroke="#121331" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round"
            transform="translate(204.5 215)" />
    </g>
  );

  const staffLines = [0, 1, 2, 3, 4].map(line => (
    <line key={line} x1="50" y1={60 + line * 30} x2="750" y2={60 + line * 30} stroke="#1A1A1A" strokeWidth="2" />
  ));

  const renderSongStaff = () => {
    if (drillConfig.type !== 'song') return null;
    const notes = drillConfig.notes;
    const total = notes.length;
    const startX = 100;
    const endX = 750;
    const spacing = total > 1 ? (endX - startX) / (total - 1) : 0;

    return (
      <svg viewBox="0 0 800 240" className="w-full">
        {staffLines}
        {trebleClef}
        {notes.map((midi, idx) => {
          const x = total === 1 ? (startX + endX) / 2 : startX + idx * spacing;
          const y = NOTE_Y[midi] ?? 150;
          const isCurrent = idx === songIndex;
          const done = idx < songIndex;
          const name = NOTE_NAMES[midi % 12];

          let fill = '#D6C4FF';
          if (done) fill = '#22c55e';
          if (isCurrent && showingCorrect) fill = '#22c55e';
          else if (isCurrent) fill = '#7A42FE';

          const stroke = done ? '#16a34a' : isCurrent ? '#5B2FD4' : '#9D99A8';

          return (
            <g key={idx}>
              {midi === 60 && (
                <line x1={x - 16} y1={207} x2={x + 16} y2={207} stroke="#1A1A1A" strokeWidth="2" />
              )}
              <circle cx={x} cy={y} r={isCurrent ? 13 : 10} fill={fill} stroke={stroke} strokeWidth={isCurrent ? 2.5 : 1.5} />
              <text x={x} y={y + 4} textAnchor="middle" fontSize={isCurrent ? 12 : 10}
                    fill={isCurrent || done ? 'white' : '#5B2FD4'} fontWeight="600">
                {name}
              </text>
            </g>
          );
        })}
      </svg>
    );
  };

  const renderStandardStaff = () => (
    <svg viewBox="0 0 800 240" className="w-full">
      {staffLines}
      {trebleClef}
      <g>
        <line x1="130" y1="207" x2="190" y2="207" stroke="#1A1A1A" strokeWidth="2" />
        {[
          { midi: 60, x: 160, y: 207, name: 'C' },
          { midi: 62, x: 220, y: 193.5, name: 'D' },
          { midi: 64, x: 280, y: 180, name: 'E' },
          { midi: 65, x: 340, y: 165, name: 'F' },
          { midi: 67, x: 400, y: 150, name: 'G' },
          { midi: 69, x: 460, y: 135, name: 'A' },
          { midi: 71, x: 520, y: 120, name: 'B' },
          { midi: 72, x: 580, y: 105, name: 'C' },
          { midi: 74, x: 640, y: 90, name: 'D' },
          { midi: 76, x: 700, y: 75, name: 'E' },
          { midi: 77, x: 740, y: 60, name: 'F' }
        ].map(note => {
          const isActive = Array.from(activeNotes.values()).some(n => n.noteNumber === note.midi);
          const isTarget = note.midi === targetNote;
          const isWrong = wrongNotesRef.current.has(note.midi) && isActive;

          let fill = 'white';
          if (isTarget && showingCorrect) fill = '#22c55e';
          else if (isTarget) fill = '#3b82f6';
          else if (isWrong) fill = '#ef4444';

          return (
            <g key={note.midi}>
              <circle cx={note.x} cy={note.y} r="12" fill={fill} stroke="#1A1A1A" strokeWidth="2" />
              <text x={note.x} y={note.y + 5} textAnchor="middle" fontSize="14" fill="#1A1A1A" fontWeight="600">
                {note.name}
              </text>
            </g>
          );
        })}

        {[
          { midi: 61, sharpX: 160, sharpY: 207, flatX: 220, flatY: 193.5 },
          { midi: 63, sharpX: 220, sharpY: 193.5, flatX: 280, flatY: 180 },
          { midi: 66, sharpX: 340, sharpY: 165, flatX: 400, flatY: 150 },
          { midi: 68, sharpX: 400, sharpY: 150, flatX: 460, flatY: 135 },
          { midi: 70, sharpX: 460, sharpY: 135, flatX: 520, flatY: 120 },
          { midi: 73, sharpX: 580, sharpY: 105, flatX: 640, flatY: 90 },
          { midi: 75, sharpX: 640, sharpY: 90, flatX: 700, flatY: 75 }
        ].map(blackNote => {
          const isActive = Array.from(activeNotes.values()).some(n => n.noteNumber === blackNote.midi);
          if (!isActive) return null;

          const prevNote = directionInfo?.to === blackNote.midi ? directionInfo.from : lastPlayedNote;
          const display = getNoteDisplay(blackNote.midi, prevNote);
          const useSharp = display.accidental === 'sharp';
          const x = useSharp ? blackNote.sharpX : blackNote.flatX;
          const y = useSharp ? blackNote.sharpY : blackNote.flatY;

          return (
            <g key={blackNote.midi}>
              <circle cx={x} cy={y} r="12" fill="#22c55e" stroke="#1A1A1A" strokeWidth="2" />
              {display.accidental === 'sharp' && <text x={x - 15} y={y + 4} fontSize="16" fill="#1A1A1A" fontWeight="700">#</text>}
              {display.accidental === 'flat' && <text x={x - 15} y={y + 4} fontSize="16" fill="#1A1A1A" fontWeight="700">b</text>}
              <text x={x} y={y + 5} textAnchor="middle" fontSize="13" fill="#1A1A1A" fontWeight="600">
                {display.noteName}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );

  const isSong = drillConfig.type === 'song';

  return (
    <div className="space-y-5">
      {activeHint && !hintDismissed && (
        <div className="flex items-center justify-between px-4 py-3 rounded-xl"
             style={{ background: '#F9F5FF', border: '1px solid #D6C4FF' }}>
          <div className="flex items-center gap-2">
            <span className="text-base">💡</span>
            <span className="text-sm" style={{ color: '#5B2FD4' }}>{activeHint.detail_text}</span>
          </div>
          <button onClick={() => setHintDismissed(true)} className="ml-4 text-xs flex-shrink-0" style={{ color: '#9D99A8' }}>
            ✕
          </button>
        </div>
      )}

      <div style={card} className="p-6">
        <h3 className="text-base font-semibold mb-4" style={{ color: '#37363D' }}>Piano Reference</h3>
        <div className="flex justify-center bg-white p-4 rounded-xl">
          <svg viewBox="0 0 1000 160" className="w-full">
            <rect x="10" y="10" width="980" height="140" fill="white" stroke="#000" strokeWidth="2"/>
            {Array.from({ length: 3 }).flatMap((_, octave) =>
              ['C', 'D', 'E', 'F', 'G', 'A', 'B'].map((note, i) => {
                const keyWidth = 46.67;
                const x = 10 + (octave * 7 + i) * keyWidth;
                return (
                  <g key={`${octave}-${i}`}>
                    <rect x={x} y="10" width={keyWidth} height="140" fill="white" stroke="#000" strokeWidth="1.5"/>
                    <text x={x + keyWidth / 2} y="138" textAnchor="middle" fontSize="14" fill="#000" fontWeight="600">
                      {note}
                    </text>
                  </g>
                );
              })
            )}
            {Array.from({ length: 3 }).flatMap((_, octave) => {
              const kw = 46.67;
              const bw = 28;
              const baseX = 10 + octave * 7 * kw;
              return [
                { x: baseX + kw * 0.7, label: ['C♯', 'D♭'] },
                { x: baseX + kw * 1.7, label: ['D♯', 'E♭'] },
                { x: baseX + kw * 3.7, label: ['F♯', 'G♭'] },
                { x: baseX + kw * 4.7, label: ['G♯', 'A♭'] },
                { x: baseX + kw * 5.7, label: ['A♯', 'B♭'] }
              ].filter((_, i) => octave < 2 || i < 5).map((key, i) => (
                <g key={`${octave}-b${i}`}>
                  <rect x={key.x} y="10" width={bw} height="85" fill="#000"/>
                  <text x={key.x + bw / 2} y="55" textAnchor="middle" fontSize="8" fill="white" fontWeight="500">{key.label[0]}</text>
                  <text x={key.x + bw / 2} y="67" textAnchor="middle" fontSize="8" fill="white" fontWeight="500">{key.label[1]}</text>
                </g>
              ));
            })}
          </svg>
        </div>
      </div>

      {showLevelUpDialog && (
        <div className="fixed inset-0 flex items-center justify-center z-50"
             style={{ background: 'rgba(55, 54, 61, 0.4)', backdropFilter: 'blur(4px)' }}>
          <div className="rounded-2xl p-8 max-w-md mx-4"
               style={{ background: 'white', border: '1px solid #F2ECFF', boxShadow: '0px 20px 60px 0px #7A42FE20' }}>
            <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                 style={{ background: 'linear-gradient(135deg, #7A42FE, #9162FF)' }}>
              <span className="text-xl">🎉</span>
            </div>
            <h2 className="text-xl font-semibold mb-2" style={{ color: '#37363D' }}>Level Up!</h2>
            <p className="text-sm mb-6" style={{ color: '#9D99A8' }}>{levelUpMessage}</p>
            <button onClick={() => setShowLevelUpDialog(false)}
                    className="w-full py-3 rounded-xl text-sm font-semibold text-white transition-all duration-200"
                    style={{ background: '#7A42FE' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#6F3CE7')}
                    onMouseLeave={e => (e.currentTarget.style.background = '#7A42FE')}>
              Continue
            </button>
          </div>
        </div>
      )}

      {showSongComplete && (
        <div className="fixed inset-0 flex items-center justify-center z-50"
             style={{ background: 'rgba(55, 54, 61, 0.4)', backdropFilter: 'blur(4px)' }}>
          <div className="rounded-2xl p-8 max-w-md mx-4"
               style={{ background: 'white', border: '1px solid #F2ECFF', boxShadow: '0px 20px 60px 0px #7A42FE20' }}>
            <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                 style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)' }}>
              <span className="text-xl">🎵</span>
            </div>
            <h2 className="text-xl font-semibold mb-2" style={{ color: '#37363D' }}>Song Complete!</h2>
            {isSong && (
              <p className="text-sm mb-2" style={{ color: '#9D99A8' }}>You played {drillConfig.title}</p>
            )}
            <p className="text-sm mb-6" style={{ color: '#9D99A8' }}>
              {songCorrectCount}/{isSong ? drillConfig.notes.length : 0} notes correct
            </p>
            <button
              onClick={() => {
                setShowSongComplete(false);
                setSongIndex(0);
                setSongCorrectCount(0);
                if (drillConfig.type === 'song') setTargetNote(drillConfig.notes[0]);
                setTargetShownTime(Date.now());
              }}
              className="w-full py-3 rounded-xl text-sm font-semibold text-white transition-all duration-200"
              style={{ background: '#22c55e' }}
              onMouseEnter={e => (e.currentTarget.style.background = '#16a34a')}
              onMouseLeave={e => (e.currentTarget.style.background = '#22c55e')}>
              Play Again
            </button>
          </div>
        </div>
      )}

      <div style={card} className="p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-semibold" style={{ color: '#37363D' }}>
            {isSong ? 'Song Sequence' : 'Musical Staff'}
          </h3>
          <div className="flex items-center gap-4">
            {!isSong && (
              <span className="text-xs font-medium px-3 py-1 rounded-full" style={{ background: '#F9F5FF', color: '#7A42FE' }}>
                {drillConfig.type === 'mistake_focused' ? 'Mistake Drill' : `Level ${level}`}
              </span>
            )}
            {isSong ? (
              <span className="text-lg font-bold" style={{ color: '#22c55e' }}>
                {songCorrectCount}/{drillConfig.notes.length}
              </span>
            ) : (
              <span className="text-lg font-bold" style={{ color: '#7A42FE' }}>Score: {score}</span>
            )}
          </div>
        </div>

        <div className={`bg-white py-10 px-6 rounded-xl ${isShaking ? 'staff-shake' : ''}`}
             style={{ border: '1px solid #F2ECFF' }}>
          {isSong ? renderSongStaff() : renderStandardStaff()}
        </div>

        {isSong && (
          <div className="mt-3 text-center text-xs" style={{ color: '#9D99A8' }}>
            Note {songIndex + 1} of {drillConfig.notes.length}
          </div>
        )}

        {wrongPresses.length > 0 && (
          <div className="mt-4 p-4 rounded-xl" style={{ background: '#FFF0F8', border: '1px solid #FFD6F0' }}>
            <div className="text-xs font-semibold mb-2" style={{ color: '#FF4DC4' }}>Wrong Presses for Current Target:</div>
            <div className="flex flex-wrap gap-2">
              {wrongPresses.map((n, idx) => {
                const octave = Math.floor(n / 12) - 1;
                return (
                  <span key={idx} className="px-3 py-1 rounded-full text-xs font-semibold"
                        style={{ background: '#FFD6F0', color: '#C4006A' }}>
                    {NOTE_NAMES[n % 12]}{octave}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div style={card} className="p-6">
        <h3 className="text-base font-semibold mb-4" style={{ color: '#37363D' }}>Currently Pressed Keys</h3>
        {activeNotes.size === 0 ? (
          <div className="text-center py-10 rounded-xl" style={{ border: '1px dashed #D6C4FF' }}>
            <p className="text-sm" style={{ color: '#9D99A8' }}>Press any key on your MIDI keyboard</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {Array.from(activeNotes.values()).map(note => {
              const label = NoteFormatter.formatNote(note);
              const pct = (note.velocity / 127) * 100;
              return (
                <div key={label} className="p-5 rounded-xl text-white"
                     style={{ background: 'linear-gradient(135deg, #7A42FE, #9162FF)' }}
                     role="listitem" aria-label={`Note ${label} velocity ${note.velocity}`}>
                  <div className="text-3xl font-semibold mb-2">{label}</div>
                  <div className="flex justify-between items-center text-xs mb-2 opacity-80">
                    <span>Velocity: {note.velocity}</span>
                    <span className="font-mono">#{note.noteNumber}</span>
                  </div>
                  <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.25)' }}>
                    <div className="h-full rounded-full transition-all duration-150"
                         style={{ width: `${pct}%`, background: 'white' }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div style={card} className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold" style={{ color: '#37363D' }}>Mistake Analysis</h3>
          {mistakeHistory.length > 0 && (
            <button
              onClick={() => { setMistakeHistory([]); localStorage.removeItem('mistakeHistory'); }}
              className="text-xs px-3 py-1.5 rounded-lg transition-all duration-200"
              style={{ border: '1px solid #F2ECFF', color: '#9D99A8' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#37363D')}
              onMouseLeave={e => (e.currentTarget.style.color = '#9D99A8')}>
              Clear All
            </button>
          )}
        </div>
        {mistakeHistory.length === 0 ? (
          <div className="text-center py-8 rounded-xl" style={{ border: '1px dashed #D6C4FF' }}>
            <p className="text-sm" style={{ color: '#9D99A8' }}>No mistakes yet — keep practicing!</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-sm" style={{ color: '#9D99A8' }}>
              Total mistakes: <span className="font-semibold" style={{ color: '#37363D' }}>{mistakeHistory.length}</span>
            </div>
            <div className="space-y-2">
              <div className="text-xs font-semibold mb-2" style={{ color: '#37363D' }}>Most Confused Notes:</div>
              <div className="grid grid-cols-2 gap-2">
                {mostConfusedNotes.length === 0 ? (
                  <div className="col-span-2 text-sm" style={{ color: '#9D99A8' }}>No data yet</div>
                ) : (
                  mostConfusedNotes.map(({ target_note, count }) => {
                    const octave = Math.floor(target_note / 12) - 1;
                    return (
                      <div key={target_note} className="flex items-center justify-between p-3 rounded-xl"
                           style={{ background: '#FFF0F8', border: '1px solid #FFD6F0' }}>
                        <span className="text-sm font-semibold" style={{ color: '#37363D' }}>
                          {NOTE_NAMES[target_note % 12]}{octave}
                        </span>
                        <span className="text-xs font-medium" style={{ color: '#FF4DC4' }}>{count} mistakes</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <div style={card} className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold" style={{ color: '#37363D' }}>Note History</h3>
          {noteHistory.length > 0 && (
            <button onClick={clearHistory}
                    className="text-xs px-3 py-1.5 rounded-lg transition-all duration-200"
                    style={{ border: '1px solid #F2ECFF', color: '#9D99A8' }}
                    onMouseEnter={e => (e.currentTarget.style.color = '#37363D')}
                    onMouseLeave={e => (e.currentTarget.style.color = '#9D99A8')}>
              Clear
            </button>
          )}
        </div>
        {noteHistory.length === 0 ? (
          <div className="text-center py-8 rounded-xl" style={{ border: '1px dashed #D6C4FF' }}>
            <p className="text-sm" style={{ color: '#9D99A8' }}>No notes played yet</p>
          </div>
        ) : (
          <div className="space-y-1.5 max-h-96 overflow-y-auto">
            {noteHistory.map((note, index) => (
              <div key={`${note.timestamp}-${index}`}
                   className="flex items-center justify-between p-3 rounded-xl"
                   style={{ background: '#FDFCFF', border: '1px solid #F2ECFF' }}
                   role="listitem">
                <span className="text-sm font-semibold min-w-[60px]" style={{ color: '#37363D' }}>
                  {NoteFormatter.formatNote(note)}
                </span>
                <span className="text-xs" style={{ color: '#9D99A8' }}>vel: {note.velocity}</span>
                <span className="text-xs font-mono" style={{ color: '#9D99A8' }}>#{note.noteNumber}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
