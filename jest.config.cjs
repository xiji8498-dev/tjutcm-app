const expoPreset = require('jest-expo/jest-preset');

module.exports = {
  preset: 'jest-expo',
  testMatch: ['<rootDir>/__tests__/**/*.test.[jt]s?(x)'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  clearMocks: true,
  // HTML 解析器及其依赖为 ESM，在保留 Expo 默认配置的基础上交给 Babel 转换。
  transformIgnorePatterns: expoPreset.transformIgnorePatterns.map((pattern, index) => index === 0
    ? pattern.replace('standard-navigation', 'standard-navigation|htmlparser2|domhandler|domutils|dom-serializer|domelementtype|entities|@kayahr/text-encoding')
    : pattern),
};
