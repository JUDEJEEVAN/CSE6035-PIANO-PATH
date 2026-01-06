export const IPC_CHANNELS = {
  // User management
  USER_CREATE: 'db:user:create',
  USER_GET_ALL: 'db:user:get-all',
  USER_GET_BY_ID: 'db:user:get-by-id',
  USER_UPDATE: 'db:user:update',
  USER_DELETE: 'db:user:delete',

  // Session management
  SESSION_START: 'db:session:start',
  SESSION_END: 'db:session:end',
  SESSION_GET_CURRENT: 'db:session:get-current',
  SESSION_GET_ALL: 'db:session:get-all',

  // Mistakes
  MISTAKE_CREATE: 'db:mistake:create',
  MISTAKE_GET_BY_SESSION: 'db:mistake:get-by-session',
  MISTAKE_GET_MOST_CONFUSED: 'db:mistake:get-most-confused',
  MISTAKE_GET_ALL_COUNTS: 'db:mistake:get-all-counts',

  // Notes played
  NOTE_CREATE: 'db:note:create',
  NOTE_GET_BY_SESSION: 'db:note:get-by-session',

  // Statistics
  STATS_UPDATE: 'db:stats:update',
  STATS_GET_BY_NOTE: 'db:stats:get-by-note',
  STATS_GET_ALL: 'db:stats:get-all',
  STATS_GET_WEAKEST: 'db:stats:get-weakest',

  // Songs
  SONG_GET_ALL: 'db:song:get-all',
  SONG_GET_NOTES: 'db:song:get-notes',

  // Insights
  INSIGHT_GET_LATEST: 'db:insight:get-latest',
  INSIGHT_ANALYZE: 'db:insight:analyze',

  // Migration
  MIGRATE_FROM_LOCALSTORAGE: 'db:migrate:from-localstorage'
} as const;
