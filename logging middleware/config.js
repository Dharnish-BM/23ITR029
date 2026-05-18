export const LOG_CONFIG = {
  API_ENDPOINT: 'http://4.224.186.213/evaluation-service/logs',
  REQUEST_TIMEOUT: 5000,

  STACKS: {
    BACKEND: 'backend',
    FRONTEND: 'frontend'
  },
  
  LEVELS: {
    DEBUG: 'debug',
    INFO: 'info',
    WARN: 'warn',
    ERROR: 'error',
    FATAL: 'fatal'
  },

  PACKAGES: {
    FRONTEND_ONLY: ['api', 'component', 'hook', 'page', 'state', 'style'],
    BACKEND_ONLY: ['handler', 'db', 'service'],
    COMMON: ['auth', 'config', 'middleware', 'utils']
  }
};

export const LOG_LEVEL_HIERARCHY = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  fatal: 4
};

export const DEFAULT_OPTIONS = {
  enableLocalLogging: true,
  enableRemoteLogging: true,
  batchLogs: false,
  batchSize: 10,
  flushInterval: 5000
};
