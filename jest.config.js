module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  clearMocks: true,
  restoreMocks: true,
  maxWorkers: 1,
  testTimeout: 20000,
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'server/**/*.js'
  ],
  coverageThreshold: {
    global: {
      statements: 95,
      branches: 85,
      functions: 95,
      lines: 95
    }
  }
};
