const VALID_STACKS = ['backend', 'frontend'];
const VALID_LEVELS = ['debug', 'info', 'warn', 'error', 'fatal'];
const VALID_PACKAGES = {
  frontend: ['api', 'component', 'hook', 'page', 'state', 'style'],
  backend: ['auth', 'config', 'middleware', 'utils', 'handler', 'db', 'service'],
  common: ['auth', 'config', 'middleware', 'utils']
};

const LOG_API_ENDPOINT = 'http://4.224.186.213/evaluation-service/logs';

function isValidValue(value, allowedValues) {
  return allowedValues.includes(value);
}

function isValidPackage(stack, packageName) {
  const stackPackages = VALID_PACKAGES[stack] || [];
  const commonPackages = VALID_PACKAGES.common || [];
  return stackPackages.includes(packageName) || commonPackages.includes(packageName);
}

async function Log(stack, level, packageName, message) {
  try {
    if (!isValidValue(stack, VALID_STACKS)) {
      throw new Error(
        `Invalid stack: "${stack}". Must be one of: ${VALID_STACKS.join(', ')}`
      );
    }
    if (!isValidValue(level, VALID_LEVELS)) {
      throw new Error(
        `Invalid level: "${level}". Must be one of: ${VALID_LEVELS.join(', ')}`
      );
    }
    if (!isValidPackage(stack, packageName)) {
      const allowedPackages = [
        ...new Set([
          ...(VALID_PACKAGES[stack] || []),
          ...(VALID_PACKAGES.common || [])
        ])
      ].join(', ');
      throw new Error(
        `Invalid package "${packageName}" for stack "${stack}". Allowed: ${allowedPackages}`
      );
    }
    if (!message || typeof message !== 'string' || message.trim() === '') {
      throw new Error('Message must be a non-empty string');
    }
    const requestBody = {
      stack: stack.toLowerCase(),
      level: level.toLowerCase(),
      package: packageName.toLowerCase(),
      message: message.trim()
    };

    let fetchFn;
    if (typeof window !== 'undefined') {
      fetchFn = window.fetch;
    } else {
      const { fetch } = await import('node-fetch');
      fetchFn = fetch;
    }

    const response = await fetchFn(LOG_API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(
        `API Error (${response.status}): ${responseData.message || 'Unknown error'}`
      );
    }

    if (typeof window === 'undefined' && process.env.NODE_ENV === 'development') {
      console.log(`[LOG] ${stack.toUpperCase()} | ${level.toUpperCase()} | ${packageName} | ${message}`);
    }

    return responseData;
  } catch (error) {
    if (typeof window === 'undefined') {
      console.error('[LOG ERROR]', error.message);
    } else {
      console.error('[LOG ERROR]', error.message);
    }
    throw error;
  }
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { Log };
}

export { Log };
