import React, { useState, useEffect } from 'react';
import { databaseClient } from '@/presentation/services/DatabaseClient';
import type { User, NoteStatistic } from '@/shared/types/database';

interface UserDashboardViewProps {
  userId: number;
  onStartPractice: () => void;
  onLogout: () => void;
}

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const getNoteNameFromNumber = (noteNumber: number): string => {
  const octave = Math.floor(noteNumber / 12) - 1;
  const noteName = NOTE_NAMES[noteNumber % 12];
  return `${noteName}${octave}`;
};

const cardStyle: React.CSSProperties = {
  background: 'white',
  border: '1px solid #F2ECFF',
  boxShadow: '0px 2px 40px 0px #7A42FE14',
  borderRadius: '16px',
};

export const UserDashboardView: React.FC<UserDashboardViewProps> = ({
  userId,
  onStartPractice,
  onLogout
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [statistics, setStatistics] = useState<NoteStatistic[]>([]);
  const [confusedNotes, setConfusedNotes] = useState<Array<{ target_note: number; count: number }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [userId]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [userData, allStats, confused] = await Promise.all([
        databaseClient.getUserById(userId),
        databaseClient.getAllStatistics(),
        databaseClient.getMostConfusedNotes(10)
      ]);

      setUser(userData);
      setStatistics(allStats);
      setConfusedNotes(confused);
    } catch (err) {
      console.error('[UserDashboardView] Error loading data:', err);
    } finally {
      setLoading(false);
    }
  };

  const totalAttempts = statistics.reduce((sum, s) => sum + s.total_attempts, 0);
  const totalCorrect = statistics.reduce((sum, s) => sum + s.correct_attempts, 0);
  const totalWrong = statistics.reduce((sum, s) => sum + s.wrong_attempts, 0);
  const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;

  const weakestNotes = [...statistics]
    .filter(s => s.wrong_attempts > 0)
    .sort((a, b) => b.wrong_attempts - a.wrong_attempts)
    .slice(0, 5);

  const strongestNotes = [...statistics]
    .filter(s => s.total_attempts >= 5)
    .sort((a, b) => {
      const accA = a.correct_attempts / a.total_attempts;
      const accB = b.correct_attempts / b.total_attempts;
      return accB - accA;
    })
    .slice(0, 5);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
               style={{ borderColor: '#7A42FE', borderTopColor: 'transparent' }} />
          <span className="text-sm font-medium" style={{ color: '#9D99A8' }}>Loading your data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-semibold"
                   style={{ background: 'linear-gradient(135deg, #7A42FE, #9162FF)' }}>
                {user?.name.charAt(0).toUpperCase()}
              </div>
              <h1 className="text-2xl font-semibold" style={{ color: '#37363D' }}>
                Welcome back, {user?.name}
              </h1>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onStartPractice}
              className="px-5 py-2.5 rounded-xl text-sm font-medium text-white transition-all duration-200"
              style={{ background: '#7A42FE' }}
              onMouseEnter={e => (e.currentTarget.style.background = '#6F3CE7')}
              onMouseLeave={e => (e.currentTarget.style.background = '#7A42FE')}
            >
              Start Practice
            </button>
            <button
              onClick={onLogout}
              className="px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200"
              style={{ border: '1px solid #F2ECFF', color: '#9D99A8', background: 'white' }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.color = '#37363D';
                (e.currentTarget as HTMLButtonElement).style.border = '1px solid #D9D8DD';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.color = '#9D99A8';
                (e.currentTarget as HTMLButtonElement).style.border = '1px solid #F2ECFF';
              }}
            >
              Logout
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { value: totalAttempts, label: 'Total Notes Played', accent: false },
            { value: totalCorrect, label: 'Correct Notes', accent: false },
            { value: totalWrong, label: 'Wrong Notes', accent: false },
            { value: `${accuracy}%`, label: 'Accuracy', accent: true },
          ].map((stat, i) => (
            <div key={i} className="p-5 text-center" style={cardStyle}>
              <div className="text-3xl font-semibold mb-1"
                   style={{ color: stat.accent ? '#7A42FE' : '#37363D' }}>
                {stat.value}
              </div>
              <div className="text-xs font-medium" style={{ color: '#9D99A8' }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Detailed Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          {/* Most Confused Notes */}
          <div className="p-6" style={cardStyle}>
            <div className="flex items-center gap-2 mb-5">
              <h2 className="text-base font-semibold" style={{ color: '#37363D' }}>Most Confused Notes</h2>
            </div>
            {confusedNotes.length === 0 ? (
              <p className="text-sm text-center py-6" style={{ color: '#9D99A8' }}>
                No mistakes yet! Keep practicing.
              </p>
            ) : (
              <div className="space-y-3">
                {confusedNotes.map((note, index) => (
                  <div key={note.target_note} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold"
                            style={{ background: '#7A42FE', color: 'white' }}>
                        {index + 1}
                      </span>
                      <span className="text-sm font-medium" style={{ color: '#37363D' }}>
                        {getNoteNameFromNumber(note.target_note)}
                      </span>
                    </div>
                    <span className="text-xs px-3 py-1 rounded-full font-medium"
                          style={{ background: 'white', color: '#EF4444', border: '1px solid #EF4444' }}>
                      {note.count} mistakes
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Weakest Notes */}
          <div className="p-6" style={cardStyle}>
            <div className="flex items-center gap-2 mb-5">
              <h2 className="text-base font-semibold" style={{ color: '#37363D' }}>Notes to Practice</h2>
            </div>
            {weakestNotes.length === 0 ? (
              <p className="text-sm text-center py-6" style={{ color: '#9D99A8' }}>
                Start practicing to see your weak spots!
              </p>
            ) : (
              <div className="space-y-3">
                {weakestNotes.map((stat, index) => {
                  const noteAccuracy = stat.total_attempts > 0
                    ? Math.round((stat.correct_attempts / stat.total_attempts) * 100)
                    : 0;
                  const barWidth = `${100 - noteAccuracy}%`;
                  return (
                    <div key={stat.note_number}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold"
                                style={{ background: '#7A42FE', color: 'white' }}>
                            {index + 1}
                          </span>
                          <span className="text-sm font-medium" style={{ color: '#37363D' }}>
                            {getNoteNameFromNumber(stat.note_number)}
                          </span>
                        </div>
                        <span className="text-xs font-medium" style={{ color: '#9D99A8' }}>
                          {noteAccuracy}% · {stat.wrong_attempts} wrong
                        </span>
                      </div>
                      <div className="h-1 rounded-full ml-9" style={{ background: '#F2ECFF' }}>
                        <div className="h-1 rounded-full transition-all"
                             style={{ width: barWidth, background: '#7A42FE' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Strongest Notes */}
          <div className="p-6" style={cardStyle}>
            <div className="flex items-center gap-2 mb-5">
              <h2 className="text-base font-semibold" style={{ color: '#37363D' }}>Your Strongest Notes</h2>
            </div>
            {strongestNotes.length === 0 ? (
              <p className="text-sm text-center py-6" style={{ color: '#9D99A8' }}>
                Practice more to build your strengths!
              </p>
            ) : (
              <div className="space-y-3">
                {strongestNotes.map((stat, index) => {
                  const noteAccuracy = stat.total_attempts > 0
                    ? Math.round((stat.correct_attempts / stat.total_attempts) * 100)
                    : 0;
                  const barWidth = `${noteAccuracy}%`;
                  return (
                    <div key={stat.note_number}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold"
                                style={{ background: '#7A42FE', color: 'white' }}>
                            {index + 1}
                          </span>
                          <span className="text-sm font-medium" style={{ color: '#37363D' }}>
                            {getNoteNameFromNumber(stat.note_number)}
                          </span>
                        </div>
                        <span className="text-xs font-medium" style={{ color: '#9D99A8' }}>
                          {noteAccuracy}% · {stat.total_attempts} attempts
                        </span>
                      </div>
                      <div className="h-1 rounded-full ml-9" style={{ background: '#F2ECFF' }}>
                        <div className="h-1 rounded-full transition-all"
                             style={{ width: barWidth, background: '#7A42FE' }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Performance Metrics */}
          <div className="p-6" style={cardStyle}>
            <div className="flex items-center gap-2 mb-5">
              <h2 className="text-base font-semibold" style={{ color: '#37363D' }}>Performance Metrics</h2>
            </div>
            {statistics.length === 0 ? (
              <p className="text-sm text-center py-6" style={{ color: '#9D99A8' }}>
                No data yet. Start practicing!
              </p>
            ) : (
              <div className="space-y-4">
                {(() => {
                  const timesWithData = statistics.filter(s => s.average_time !== null && s.average_time > 0);
                  const avgTime = timesWithData.length > 0
                    ? Math.round(timesWithData.reduce((sum, s) => sum + (s.average_time || 0), 0) / timesWithData.length)
                    : null;
                  const fastestTime = statistics.reduce((min, s) =>
                    s.fastest_time !== null && s.fastest_time > 0 && (min === null || s.fastest_time < min)
                      ? s.fastest_time : min, null as number | null);

                  const uniqueNotes = statistics.filter(s => s.total_attempts > 0).length;
                  const mastered = statistics.filter(s =>
                    s.total_attempts >= 5 && (s.correct_attempts / s.total_attempts) >= 0.9
                  ).length;

                  const metrics = [
                    { label: 'Avg Response Time', value: avgTime !== null ? `${avgTime}ms` : 'N/A' },
                    { label: 'Fastest Response', value: fastestTime !== null ? `${fastestTime}ms` : 'N/A' },
                    { label: 'Unique Notes Practiced', value: uniqueNotes },
                    { label: 'Notes Mastered (90%+)', value: mastered },
                  ];

                  return metrics.map((m, i) => (
                    <div key={i} className="flex justify-between items-center py-2"
                         style={{ borderBottom: i < metrics.length - 1 ? '1px solid #F2ECFF' : 'none' }}>
                      <span className="text-sm" style={{ color: '#9D99A8' }}>{m.label}</span>
                      <span className="text-sm font-semibold" style={{ color: '#37363D' }}>{m.value}</span>
                    </div>
                  ));
                })()}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
