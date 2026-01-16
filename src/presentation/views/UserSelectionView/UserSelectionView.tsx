import React, { useState, useEffect } from 'react';
import { databaseClient } from '@/presentation/services/DatabaseClient';
import type { User } from '@/shared/types/database';

interface UserSelectionViewProps {
  onUserSelected: (userId: number) => void;
}

export const UserSelectionView: React.FC<UserSelectionViewProps> = ({ onUserSelected }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const allUsers = await databaseClient.getAllUsers();
      setUsers(allUsers);
    } catch (err) {
      setError('Failed to load users');
      console.error('[UserSelectionView] Error loading users:', err);
    }
  };

  const handleSelectUser = (userId: number) => {
    databaseClient.setCurrentUser(userId);
    onUserSelected(userId);
  };

  const handleCreateUser = async () => {
    if (!newUserName.trim()) {
      setError('Please enter a name');
      return;
    }

    try {
      const userId = await databaseClient.createUser(newUserName.trim());
      setNewUserName('');
      setIsCreating(false);
      setError('');
      await loadUsers();
      handleSelectUser(userId);
    } catch (err) {
      setError('Failed to create user. Name might already exist.');
      console.error('[UserSelectionView] Error creating user:', err);
    }
  };

  const handleDeleteUser = async (userId: number, userName: string) => {
    if (users.length === 1) {
      setError('Cannot delete the last user');
      return;
    }

    if (confirm(`Delete user "${userName}"? All their practice data will be lost.`)) {
      try {
        await databaseClient.deleteUser(userId);
        await loadUsers();
        setError('');
      } catch (err) {
        setError('Failed to delete user');
        console.error('[UserSelectionView] Error deleting user:', err);
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        {/* Logo / Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
               style={{ background: 'linear-gradient(135deg, #7A42FE, #9162FF)' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 18V5l12-2v13" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="6" cy="18" r="3" stroke="white" strokeWidth="2"/>
              <circle cx="18" cy="16" r="3" stroke="white" strokeWidth="2"/>
            </svg>
          </div>
          <h1 className="text-3xl font-light" style={{ color: '#37363D' }}>
            Piano <span className="font-semibold" style={{ color: '#7A42FE' }}>Path</span>
          </h1>
          <p className="mt-2 text-sm font-normal" style={{ color: '#9D99A8' }}>
            Select your profile to continue
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl p-8"
             style={{ border: '1px solid #F2ECFF', boxShadow: '0px 2px 40px 0px #7A42FE14' }}>

          {error && (
            <div className="mb-6 px-4 py-3 rounded-xl text-sm font-medium"
                 style={{ background: '#fff0f0', border: '1px solid #ffd5d5', color: '#c0392b' }}>
              {error}
            </div>
          )}

          {!isCreating ? (
            <>
              {users.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                  {users.map(user => (
                    <div
                      key={user.id}
                      className="group relative rounded-xl p-5 cursor-pointer transition-all duration-200"
                      style={{ border: '1px solid #F2ECFF', background: '#FDFCFF' }}
                      onMouseEnter={e => {
                        (e.currentTarget as HTMLDivElement).style.border = '1px solid #7A42FE';
                        (e.currentTarget as HTMLDivElement).style.background = '#F9F5FF';
                      }}
                      onMouseLeave={e => {
                        (e.currentTarget as HTMLDivElement).style.border = '1px solid #F2ECFF';
                        (e.currentTarget as HTMLDivElement).style.background = '#FDFCFF';
                      }}
                      onClick={() => handleSelectUser(user.id)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0"
                             style={{ background: 'linear-gradient(135deg, #7A42FE, #9162FF)' }}>
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="text-base font-semibold" style={{ color: '#37363D' }}>{user.name}</div>
                          <div className="text-xs" style={{ color: '#9D99A8' }}>
                            Since {new Date(user.created_at).toLocaleDateString()}
                          </div>
                        </div>
                      </div>

                      {users.length > 1 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteUser(user.id, user.name);
                          }}
                          className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 rounded-full flex items-center justify-center text-xs"
                          style={{ color: '#9D99A8', background: '#F2ECFF' }}
                          title="Delete user"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 mb-6" style={{ color: '#9D99A8' }}>
                  <p className="text-sm">No profiles yet. Create one to get started.</p>
                </div>
              )}

              <button
                onClick={() => setIsCreating(true)}
                className="w-full py-3 px-6 rounded-xl text-sm font-medium transition-all duration-200"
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
                + Create New Profile
              </button>
            </>
          ) : (
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: '#37363D' }}>
                  Your name
                </label>
                <input
                  type="text"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleCreateUser()}
                  placeholder="e.g. Jude"
                  className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all duration-200"
                  style={{
                    border: '1px solid #D9D8DD',
                    color: '#37363D',
                    background: 'white',
                  }}
                  onFocus={e => (e.currentTarget.style.border = '1px solid #7A42FE')}
                  onBlur={e => (e.currentTarget.style.border = '1px solid #D9D8DD')}
                  autoFocus
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleCreateUser}
                  className="flex-1 py-3 px-6 rounded-xl text-sm font-medium text-white transition-all duration-200"
                  style={{ background: '#7A42FE' }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#6F3CE7')}
                  onMouseLeave={e => (e.currentTarget.style.background = '#7A42FE')}
                >
                  Create Profile
                </button>
                <button
                  onClick={() => {
                    setIsCreating(false);
                    setNewUserName('');
                    setError('');
                  }}
                  className="flex-1 py-3 px-6 rounded-xl text-sm font-medium transition-all duration-200"
                  style={{ border: '1px solid #F2ECFF', color: '#9D99A8', background: 'white' }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLButtonElement).style.background = '#F9F5FF';
                    (e.currentTarget as HTMLButtonElement).style.color = '#37363D';
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLButtonElement).style.background = 'white';
                    (e.currentTarget as HTMLButtonElement).style.color = '#9D99A8';
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
