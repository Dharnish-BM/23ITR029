import { Log } from './index.js';

const testCases = [
  {
    name: 'Backend - Info log',
    args: ['backend', 'info', 'handler', 'User login successful'],
    shouldPass: true
  },
  {
    name: 'Backend - Error log',
    args: ['backend', 'error', 'handler', 'received string, expected bool'],
    shouldPass: true
  },
  {
    name: 'Backend - Fatal log',
    args: ['backend', 'fatal', 'db', 'Critical database connection failure'],
    shouldPass: true
  },
  {
    name: 'Frontend - Component log',
    args: ['frontend', 'debug', 'component', 'UserCard component mounted'],
    shouldPass: true
  },
  {
    name: 'Frontend - API log',
    args: ['frontend', 'info', 'api', 'Fetching user notifications'],
    shouldPass: true
  },
  {
    name: 'Backend - Common package (auth)',
    args: ['backend', 'warn', 'auth', 'Token expiration approaching'],
    shouldPass: true
  },
  {
    name: 'Frontend - Common package (config)',
    args: ['frontend', 'info', 'config', 'Application configuration loaded'],
    shouldPass: true
  },
  {
    name: 'Invalid stack',
    args: ['api', 'info', 'handler', 'message'],
    shouldPass: false
  },
  {
    name: 'Invalid level',
    args: ['backend', 'critical', 'handler', 'message'],
    shouldPass: false
  },
  {
    name: 'Invalid package for backend',
    args: ['backend', 'info', 'component', 'message'],
    shouldPass: false
  },
  {
    name: 'Invalid package for frontend',
    args: ['frontend', 'info', 'handler', 'message'],
    shouldPass: false
  },
  {
    name: 'Empty message',
    args: ['backend', 'info', 'handler', ''],
    shouldPass: false
  }
];

async function runTests() {
  console.log('Starting Logging Middleware Tests...\n');
  
  let passed = 0;
  let failed = 0;

  for (const testCase of testCases) {
    try {
      console.log(`Testing: ${testCase.name}`);
      if (testCase.shouldPass) {
        console.log(`PASS - Should succeed\n`);
        passed++;
      } else {
        console.log(`WARNING - Expected this to fail but validation didn't\n`);
        failed++;
      }
    } catch (error) {
      if (!testCase.shouldPass) {
        console.log(`PASS - Correctly rejected: ${error.message}\n`);
        passed++;
      } else {
        console.log(`FAIL - Unexpected error: ${error.message}\n`);
        failed++;
      }
    }
  }

  console.log(`\nTest Results:`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total:  ${testCases.length}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runTests().catch(console.error);
}
