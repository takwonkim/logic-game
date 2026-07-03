// 엔진은 순수 TS(RN 의존 없음)이므로 ts-jest + node 환경으로만 테스트한다.
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/src/**/__tests__/**/*.test.ts'],
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      { tsconfig: { strict: true, esModuleInterop: true, types: ['jest'] } },
    ],
  },
};
